/**
 * Servicio web de registro e inicio de sesión.
 * Evidencia GA7-220501096-AA5-EV01 - Dayanna Andrea García Giraldo.
 *
 * Arranca un servidor Express en el puerto 3000 y publica las rutas
 * definidas en rutas.js bajo el prefijo /api.
 */
import express from 'express';
import rutas from './rutas.js';

const PUERTO = process.env.PUERTO || 3000;
const app = express();

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Rutas del servicio (registro e inicio de sesión)
app.use('/api', rutas);

// Si el cliente envía un JSON mal escrito, se responde con un error claro
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido.' });
  }
  console.error(error);
  return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor.' });
});

// Cualquier ruta que no exista devuelve 404
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: `La ruta ${req.method} ${req.originalUrl} no existe.` });
});

app.listen(PUERTO, () => {
  console.log(`Servicio de autenticación escuchando en http://localhost:${PUERTO}/api`);
});
