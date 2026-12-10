/**
 * Rutas del servicio web.
 *  POST /api/registro -> crea un usuario nuevo
 *  POST /api/login    -> valida usuario y contraseña
 */
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { buscarUsuario, guardarUsuario } from './repositorioUsuarios.js';

const router = Router();

// Reglas de validación de los datos de entrada
const PATRON_USUARIO = /^[a-zA-Z0-9._]{4,20}$/;
const LONGITUD_MINIMA_CONTRASENA = 8;
const RONDAS_CIFRADO = 10;

/**
 * Revisa que el usuario y la contraseña lleguen y cumplan las reglas.
 * Devuelve un mensaje de error o null si todo está bien.
 */
function validarDatos(usuario, contrasena) {
  if (typeof usuario !== 'string' || typeof contrasena !== 'string' || !usuario || !contrasena) {
    return 'Debe enviar el usuario y la contraseña como texto.';
  }
  if (!PATRON_USUARIO.test(usuario)) {
    return 'El usuario debe tener entre 4 y 20 caracteres (letras, números, punto o guion bajo).';
  }
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    return `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`;
  }
  return null;
}

// ---------- Registro ----------
router.post('/registro', async (req, res) => {
  const { usuario, contrasena } = req.body ?? {};

  const error = validarDatos(usuario, contrasena);
  if (error) {
    return res.status(400).json({ ok: false, mensaje: error });
  }

  // No se permiten dos usuarios con el mismo nombre
  if (await buscarUsuario(usuario)) {
    return res.status(409).json({ ok: false, mensaje: 'El usuario ya está registrado.' });
  }

  // La contraseña nunca se guarda en texto plano: se guarda su hash
  const hash = await bcrypt.hash(contrasena, RONDAS_CIFRADO);
  await guardarUsuario({ usuario, contrasena: hash, fechaRegistro: new Date().toISOString() });

  return res.status(201).json({ ok: true, mensaje: 'Usuario registrado correctamente.', usuario });
});

// ---------- Inicio de sesión ----------
router.post('/login', async (req, res) => {
  const { usuario, contrasena } = req.body ?? {};

  if (typeof usuario !== 'string' || typeof contrasena !== 'string' || !usuario || !contrasena) {
    return res.status(400).json({ ok: false, mensaje: 'Debe enviar el usuario y la contraseña.' });
  }

  const encontrado = await buscarUsuario(usuario);
  // Se compara la contraseña recibida con el hash guardado
  const coincide = encontrado ? await bcrypt.compare(contrasena, encontrado.contrasena) : false;

  if (!coincide) {
    // Mismo mensaje si el usuario no existe o la contraseña es incorrecta,
    // para no revelar qué usuarios están registrados
    return res.status(401).json({ ok: false, mensaje: 'Error en la autenticación.' });
  }

  return res.status(200).json({ ok: true, mensaje: 'Autenticación satisfactoria.', usuario });
});

export default router;
