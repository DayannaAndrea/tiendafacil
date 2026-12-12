// Pruebas unitarias de los middlewares de seguridad (se simulan req, res y next)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { autenticar, permitirRoles, SECRETO } from '../../src/middlewares/autenticacion.js';

/** Ejecuta un middleware y devuelve lo que recibió next() */
function ejecutar(middleware, req) {
  let recibido = 'sin llamar';
  middleware(req, {}, (error) => { recibido = error; });
  return recibido;
}

describe('autenticar', () => {
  it('rechaza peticiones sin encabezado Authorization', () => {
    assert.equal(ejecutar(autenticar, { headers: {} }).estado, 401);
  });
  it('rechaza un token falso', () => {
    assert.equal(ejecutar(autenticar, { headers: { authorization: 'Bearer token-falso' } }).estado, 401);
  });
  it('acepta un token válido y guarda el usuario en la petición', () => {
    const token = jwt.sign({ id: 1, nombre: 'Admin', rol: 'administrador' }, SECRETO);
    const req = { headers: { authorization: `Bearer ${token}` } };
    assert.equal(ejecutar(autenticar, req), undefined);
    assert.equal(req.usuario.rol, 'administrador');
  });
  it('rechaza un token vencido', () => {
    const token = jwt.sign({ id: 1, rol: 'vendedor' }, SECRETO, { expiresIn: -10 });
    assert.equal(ejecutar(autenticar, { headers: { authorization: `Bearer ${token}` } }).estado, 401);
  });
});

describe('permitirRoles', () => {
  it('deja pasar al rol permitido', () => {
    assert.equal(ejecutar(permitirRoles('administrador'), { usuario: { rol: 'administrador' } }), undefined);
  });
  it('responde 403 a un rol no permitido', () => {
    assert.equal(ejecutar(permitirRoles('administrador'), { usuario: { rol: 'vendedor' } }).estado, 403);
  });
});
