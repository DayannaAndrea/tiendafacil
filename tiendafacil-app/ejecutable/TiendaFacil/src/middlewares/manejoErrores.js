/**
 * Convierte cualquier error en una respuesta JSON con el código HTTP adecuado.
 */
import { ErrorApi } from '../utilidades/errores.js';

// eslint-disable-next-line no-unused-vars
export function manejoErrores(error, req, res, next) {
  if (error instanceof ErrorApi) {
    return res.status(error.estado).json({ ok: false, mensaje: error.message, ...(error.detalles && { errores: error.detalles }) });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido.' });
  }
  // Errores de MySQL que se pueden explicar al usuario
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ ok: false, mensaje: 'Ya existe un registro con ese valor único.' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ ok: false, mensaje: 'La categoría, el proveedor o el cliente indicado no existe.' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ ok: false, mensaje: 'No se puede eliminar porque tiene registros relacionados (por ejemplo, ventas).' });
  }
  if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ER_BAD_DB_ERROR') {
    console.error('Error de conexión con MySQL:', error.message);
    return res.status(500).json({ ok: false, mensaje: 'No hay conexión con la base de datos. Revise el archivo .env y que MySQL esté iniciado.' });
  }
  console.error(error);
  return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor.' });
}

/** Respuesta para las rutas que no existen */
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ ok: false, mensaje: `La ruta ${req.method} ${req.originalUrl} no existe.` });
}
