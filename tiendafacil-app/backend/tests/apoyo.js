/**
 * Utilidades para las pruebas.
 * Crean una base de datos aparte (tiendafacil_pruebas) a partir del script del proyecto,
 * para que las pruebas nunca modifiquen los datos reales.
 */
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import request from 'supertest';

process.env.BD_NOMBRE = 'tiendafacil_pruebas';

/** Borra y vuelve a crear la base de pruebas con los datos iniciales */
export async function prepararBaseDePruebas() {
  const script = (await readFile(new URL('../bd/tiendafacil_api.sql', import.meta.url), 'utf-8'))
    .replaceAll('tiendafacil', 'tiendafacil_pruebas')
    .replaceAll('@tiendafacil_pruebas.com', '@tiendafacil.com'); // los correos no cambian
  const conexion = await mysql.createConnection({
    host: process.env.BD_HOST || 'localhost',
    port: Number(process.env.BD_PUERTO || 3306),
    user: process.env.BD_USUARIO || 'root',
    password: process.env.BD_CONTRASENA || '',
    multipleStatements: true,
  });
  await conexion.query(script);
  await conexion.end();
}

/** Carga la aplicación Express después de fijar la base de pruebas */
export async function cargarApp() {
  return (await import('../src/app.js')).default;
}

/** Inicia sesión y devuelve el token del usuario indicado */
export async function obtenerToken(app, rol = 'administrador') {
  const credenciales = rol === 'administrador'
    ? { correo: 'admin@tiendafacil.com', contrasena: 'Admin1234' }
    : { correo: 'vendedor@tiendafacil.com', contrasena: 'Vendedor1234' };
  const respuesta = await request(app).post('/api/auth/login').send(credenciales);
  return respuesta.body.token;
}

/** Cierra el pool de conexiones al terminar las pruebas */
export async function cerrarConexiones() {
  (await import('../src/config/bd.js')).default.end();
}
