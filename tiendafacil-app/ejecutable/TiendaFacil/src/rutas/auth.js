/**
 * Servicio de autenticación.
 *  POST /api/auth/login  -> valida correo y contraseña y devuelve un token JWT
 *  GET  /api/auth/perfil -> devuelve los datos del usuario del token
 */
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/bd.js';
import { autenticar, SECRETO } from '../middlewares/autenticacion.js';
import { ErrorApi, manejar } from '../utilidades/errores.js';

const router = Router();

router.post('/login', manejar(async (req, res) => {
  const { correo, contrasena } = req.body ?? {};
  if (typeof correo !== 'string' || typeof contrasena !== 'string' || !correo || !contrasena) {
    throw new ErrorApi(400, 'Debe enviar el correo y la contraseña.');
  }
  const [filas] = await pool.query('SELECT id_usuario, nombre, correo, contrasena, rol FROM usuario WHERE correo = ?', [correo.trim()]);
  const usuario = filas[0];
  const coincide = usuario ? await bcrypt.compare(contrasena, usuario.contrasena) : false;
  if (!coincide) throw new ErrorApi(401, 'Error en la autenticación: correo o contraseña incorrectos.');

  // El token guarda el id, el nombre y el rol; dura el tiempo configurado en JWT_EXPIRA
  const datos = { id: usuario.id_usuario, nombre: usuario.nombre, rol: usuario.rol };
  const token = jwt.sign(datos, SECRETO, { expiresIn: process.env.JWT_EXPIRA || '8h' });
  res.json({ ok: true, mensaje: 'Autenticación satisfactoria.', token, usuario: datos });
}));

router.get('/perfil', autenticar, (req, res) => {
  res.json({ ok: true, usuario: req.usuario });
});

export default router;
