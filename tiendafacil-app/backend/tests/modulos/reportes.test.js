// Pruebas del módulo de reportes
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

describe('Módulo de reportes', () => {
  it('calcula el resumen de un periodo', async () => {
    const r = await request(app).get('/api/reportes/resumen?desde=2026-11-20&hasta=2026-11-20').set('Authorization', `Bearer ${admin}`);
    assert.equal(r.status, 200);
    assert.equal(r.body.datos.numero_ventas, 3);
    assert.equal(r.body.datos.total_vendido, 35800);
  });
  it('valida las fechas', async () => {
    const r = await request(app).get('/api/reportes/resumen?desde=2026-12-31&hasta=2026-11-01').set('Authorization', `Bearer ${admin}`);
    assert.equal(r.status, 400);
  });
  it('solo el administrador puede ver reportes', async () => {
    const r = await request(app).get('/api/reportes/resumen?desde=2026-11-01&hasta=2026-11-30').set('Authorization', `Bearer ${vendedor}`);
    assert.equal(r.status, 403);
  });
});
