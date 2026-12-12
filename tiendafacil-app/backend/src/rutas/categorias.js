/**
 * Servicio de categorías.
 *  GET  /api/categorias -> lista las categorías
 *  POST /api/categorias -> crea una categoría (solo administrador)
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { permitirRoles } from '../middlewares/autenticacion.js';
import { manejar } from '../utilidades/errores.js';
import { verificar } from '../utilidades/validar.js';

const router = Router();

router.get('/', manejar(async (req, res) => {
  const [filas] = await pool.query('SELECT id_categoria, nombre FROM categoria ORDER BY nombre');
  res.json({ ok: true, datos: filas });
}));

router.post('/', permitirRoles('administrador'), manejar(async (req, res) => {
  const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
  verificar(nombre.length < 3 || nombre.length > 50 ? { nombre: 'Obligatorio, entre 3 y 50 caracteres.' } : {});
  const [r] = await pool.query('INSERT INTO categoria (nombre) VALUES (?)', [nombre]);
  res.status(201).json({ ok: true, mensaje: 'Categoría creada.', datos: { id_categoria: r.insertId, nombre } });
}));

export default router;
