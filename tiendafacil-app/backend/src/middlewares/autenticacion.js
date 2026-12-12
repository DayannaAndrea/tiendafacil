/**
 * Middlewares de seguridad.
 *  - autenticar: exige un token JWT válido en el encabezado Authorization.
 *  - permitirRoles: deja pasar solo a los roles indicados.
 */
import jwt from 'jsonwebtoken';
import { ErrorApi } from '../utilidades/errores.js';

export const SECRETO = process.env.JWT_SECRETO || 'tiendafacil-clave-secreta-2026';

export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new ErrorApi(401, 'Debe iniciar sesión. Envíe el token en el encabezado Authorization: Bearer <token>.'));
  }
  try {
    // Si el token es válido, se guardan los datos del usuario para las siguientes funciones
    req.usuario = jwt.verify(token, SECRETO);
    return next();
  } catch {
    return next(new ErrorApi(401, 'El token no es válido o ya expiró. Inicie sesión de nuevo.'));
  }
}

export const permitirRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    return next(new ErrorApi(403, 'Su rol no tiene permiso para realizar esta acción.'));
  }
  return next();
};
