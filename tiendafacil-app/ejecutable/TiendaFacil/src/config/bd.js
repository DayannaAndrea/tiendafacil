/**
 * Conexión a la base de datos MySQL.
 * Se usa un pool de conexiones para atender varias peticiones a la vez.
 */
import mysql from 'mysql2/promise';
import 'dotenv/config';

const pool = mysql.createPool({
  host: process.env.BD_HOST || 'localhost',
  port: Number(process.env.BD_PUERTO || 3306),
  user: process.env.BD_USUARIO || 'root',
  password: process.env.BD_CONTRASENA || '',
  database: process.env.BD_NOMBRE || 'tiendafacil',
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // devuelve los DECIMAL como número y no como texto
  dateStrings: true,    // devuelve las fechas como texto 'AAAA-MM-DD HH:MM:SS'
});

export default pool;
