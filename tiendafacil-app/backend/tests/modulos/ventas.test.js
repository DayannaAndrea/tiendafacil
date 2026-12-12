// Pruebas del módulo de ventas
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { cargarApp, cerrarConexiones, obtenerToken, prepararBaseDePruebas } from '../apoyo.js';

let app;
let token;
const stockDe = async (codigo) => (await request(app).get(`/api/productos/${codigo}`).set('Authorization', `Bearer ${token}`)).body.datos.stock;

before(async () => { await prepararBaseDePruebas(); app = await cargarApp(); token = await obtenerToken(app, 'vendedor'); });
after(cerrarConexiones);

describe('Módulo de ventas', () => {
  it('registra una venta, calcula el total y descuenta el stock', async () => {
    const stockAntes = await stockDe('ARR01');
    const r = await request(app).post('/api/ventas').set('Authorization', `Bearer ${token}`)
      .send({ metodo_pago: 'efectivo', items: [{ codigo: 'ARR01', cantidad: 2 }, { codigo: 'GAS01', cantidad: 1 }] });
    assert.equal(r.status, 201);
    assert.equal(r.body.datos.total, 9000);
    assert.equal(await stockDe('ARR01'), stockAntes - 2);
  });
  it('si un producto no tiene stock no guarda nada (transacción)', async () => {
    const stockArroz = await stockDe('ARR01');
    const r = await request(app).post('/api/ventas').set('Authorization', `Bearer ${token}`)
      .send({ metodo_pago: 'efectivo', items: [{ codigo: 'ARR01', cantidad: 1 }, { codigo: 'QUE01', cantidad: 999 }] });
    assert.equal(r.status, 409);
    assert.equal(await stockDe('ARR01'), stockArroz);
  });
  it('una venta fiada exige cliente', async () => {
    const r = await request(app).post('/api/ventas').set('Authorization', `Bearer ${token}`)
      .send({ metodo_pago: 'fiado', items: [{ codigo: 'LEC01', cantidad: 1 }] });
    assert.equal(r.status, 400);
  });
  it('el listado incluye los productos de cada venta', async () => {
    const r = await request(app).get('/api/ventas').set('Authorization', `Bearer ${token}`);
    assert.equal(r.status, 200);
    assert.ok(r.body.datos.every((v) => Array.isArray(v.items) && v.items.length > 0));
  });
});
