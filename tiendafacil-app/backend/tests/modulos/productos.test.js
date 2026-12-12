// Pruebas del módulo de productos (inventario)
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { cargarApp, cerrarConexiones, obtenerToken, prepararBaseDePruebas } from '../apoyo.js';

let app;
let admin;
let vendedor;
before(async () => {
  await prepararBaseDePruebas();
  app = await cargarApp();
  admin = await obtenerToken(app, 'administrador');
  vendedor = await obtenerToken(app, 'vendedor');
});
after(cerrarConexiones);

const nuevo = { codigo: 'GAL01', nombre: 'Galletas de soda', precio_venta: 3200, stock: 30, stock_minimo: 6, id_categoria: 5, id_proveedor: 1 };

describe('Módulo de productos', () => {
  it('lista los 8 productos iniciales', async () => {
    const r = await request(app).get('/api/productos').set('Authorization', `Bearer ${vendedor}`);
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 8);
  });
  it('filtra los productos con stock bajo', async () => {
    const r = await request(app).get('/api/productos?stockBajo=true').set('Authorization', `Bearer ${admin}`);
    assert.ok(r.body.datos.every((p) => p.stock_bajo));
  });
  it('el administrador crea un producto', async () => {
    const r = await request(app).post('/api/productos').set('Authorization', `Bearer ${admin}`).send(nuevo);
    assert.equal(r.status, 201);
    assert.equal(r.body.datos.codigo, 'GAL01');
  });
  it('no permite repetir el código', async () => {
    const r = await request(app).post('/api/productos').set('Authorization', `Bearer ${admin}`).send(nuevo);
    assert.equal(r.status, 409);
  });
  it('el vendedor no puede crear productos (403)', async () => {
    const r = await request(app).post('/api/productos').set('Authorization', `Bearer ${vendedor}`).send({ ...nuevo, codigo: 'VEN01' });
    assert.equal(r.status, 403);
  });
  it('actualiza solo los campos enviados', async () => {
    const r = await request(app).put('/api/productos/GAL01').set('Authorization', `Bearer ${admin}`).send({ precio_venta: 3500 });
    assert.equal(r.status, 200);
    assert.equal(r.body.datos.precio_venta, 3500);
    assert.equal(r.body.datos.stock, 30);
  });
  it('elimina un producto sin ventas', async () => {
    const r = await request(app).delete('/api/productos/GAL01').set('Authorization', `Bearer ${admin}`);
    assert.equal(r.status, 200);
  });
  it('no elimina un producto que ya tiene ventas (409)', async () => {
    const r = await request(app).delete('/api/productos/ARR01').set('Authorization', `Bearer ${admin}`);
    assert.equal(r.status, 409);
  });
});
