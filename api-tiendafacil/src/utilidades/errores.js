/**
 * Error con código HTTP. Las rutas lo lanzan y el middleware de errores
 * lo convierte en una respuesta JSON.
 */
export class ErrorApi extends Error {
  constructor(estado, mensaje, detalles) {
    super(mensaje);
    this.estado = estado;
    this.detalles = detalles;
  }
}

/** Envuelve una ruta async para que sus errores lleguen al middleware de errores */
export const manejar = (fn) => (req, res, next) => fn(req, res, next).catch(next);
