// Pruebas del módulo de clientes y fiados
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { cargarApp, cerrarConexiones, obtenerToken, prepararBaseDePruebas } from '../apoyo.js';

let app;
let token;
before(async () => { await prepararBaseDePruebas(); app = await cargarApp(); token = await obtenerToken(app, 'vendedor'); });
after(cerrarConexiones);

describe('Módulo de clientes', () => {
  it('calcula el saldo como total fiado menos abonos', async () => {
    const r = await request(app).get('/api/clientes/1082000001').set('Authorization', `Bearer ${token}`);
    assert.equal(r.status, 200);
    assert.equal(r.body.datos.saldo, r.body.datos.total_fiado - r.body.datos.total_abonos);
  });
  it('crea un cliente y no permite repetir el documento', async () => {
    const cliente = { documento: '1082345678', nombre: 'María Fernanda Ruiz', telefono: '3005556677' };
    assert.equal((await request(app).post('/api/clientes').set('Authorization', `Bearer ${token}`).send(cliente)).status, 201);
    assert.equal((await request(app).post('/api/clientes').set('Authorization', `Bearer ${token}`).send(cliente)).status, 409);
  });
  it('registra un abono y descuenta el saldo', async () => {
    const antes = (await request(app).get('/api/clientes/1082000001').set('Authorization', `Bearer ${token}`)).body.datos.saldo;
    const r = await request(app).post('/api/clientes/1082000001/abonos').set('Authorization', `Bearer ${token}`).send({ valor: 1000 });
    assert.equal(r.status, 201);
    assert.equal(r.body.datos.saldo, antes - 1000);
  });
  it('no acepta un abono mayor que el saldo', async () => {
    const r = await request(app).post('/api/clientes/1082000001/abonos').set('Authorization', `Bearer ${token}`).send({ valor: 99999999 });
    assert.equal(r.status, 409);
  });
});
