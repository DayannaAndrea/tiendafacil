// Pruebas del módulo de autenticación
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { cargarApp, cerrarConexiones, prepararBaseDePruebas } from '../apoyo.js';

let app;
before(async () => { await prepararBaseDePruebas(); app = await cargarApp(); });
after(cerrarConexiones);

describe('Módulo de autenticación', () => {
  it('inicia sesión con datos correctos y devuelve un token', async () => {
    const r = await request(app).post('/api/auth/login').send({ correo: 'admin@tiendafacil.com', contrasena: 'Admin1234' });
    assert.equal(r.status, 200);
    assert.equal(r.body.mensaje, 'Autenticación satisfactoria.');
    assert.equal(typeof r.body.token, 'string');
  });
  it('responde 401 con contraseña incorrecta', async () => {
    const r = await request(app).post('/api/auth/login').send({ correo: 'admin@tiendafacil.com', contrasena: 'otra' });
    assert.equal(r.status, 401);
  });
  it('responde 400 si faltan datos', async () => {
    const r = await request(app).post('/api/auth/login').send({});
    assert.equal(r.status, 400);
  });
  it('protege los servicios: sin token responde 401', async () => {
    const r = await request(app).get('/api/productos');
    assert.equal(r.status, 401);
  });
});
