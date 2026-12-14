/**
 * Servicio de proveedores.
 *  GET  /api/proveedores -> lista los proveedores (filtro opcional ?buscar=)
 *  POST /api/proveedores -> crea un proveedor (solo administrador)
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { permitirRoles } from '../middlewares/autenticacion.js';
import { manejar } from '../utilidades/errores.js';
import { validarProveedor, verificar } from '../utilidades/validar.js';

const router = Router();

router.get('/', manejar(async (req, res) => {
  const buscar = `%${req.query.buscar ?? ''}%`;
  const [filas] = await pool.query(
    `SELECT p.id_proveedor, p.nit, p.nombre, p.telefono, COUNT(pr.id_producto) AS productos
       FROM proveedor p LEFT JOIN producto pr ON pr.id_proveedor = p.id_proveedor
      WHERE p.nombre LIKE ? OR p.nit LIKE ?
      GROUP BY p.id_proveedor ORDER BY p.nombre`, [buscar, buscar]);
  res.json({ ok: true, datos: filas });
}));

router.post('/', permitirRoles('administrador'), manejar(async (req, res) => {
  const proveedor = req.body ?? {};
  verificar(validarProveedor(proveedor));
  const datos = [proveedor.nit, proveedor.nombre.trim(), proveedor.telefono || null];
  const [r] = await pool.query('INSERT INTO proveedor (nit, nombre, telefono) VALUES (?, ?, ?)', datos);
  res.status(201).json({ ok: true, mensaje: 'Proveedor creado.', datos: { id_proveedor: r.insertId, nit: datos[0], nombre: datos[1], telefono: datos[2] } });
}));

export default router;
