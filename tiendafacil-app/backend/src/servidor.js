/**
 * Punto de entrada de la API TiendaFácil.
 * Evidencia GA8-220501096-AA1-EV01 - Dayanna Andrea García Giraldo.
 */
import 'dotenv/config';
import app from './app.js';
import pool from './config/bd.js';

const PUERTO = process.env.PUERTO || 3000;

app.listen(PUERTO, async () => {
  console.log(`API TiendaFácil escuchando en http://localhost:${PUERTO}/api`);
  console.log(`Aplicación (si el front-end está compilado): http://localhost:${PUERTO}`);
  // Se prueba la conexión a MySQL al iniciar para avisar si hay un problema
  try {
    await pool.query('SELECT 1');
    console.log('Conexión con MySQL correcta.');
  } catch (error) {
    console.error('No se pudo conectar a MySQL:', error.message);
    console.error('Revise el archivo .env (usuario y contraseña) y que el servicio MySQL esté iniciado.');
  }
});
