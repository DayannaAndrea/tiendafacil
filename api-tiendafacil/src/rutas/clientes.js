/**
 * Servicio de clientes.
 *  GET  /api/clientes             -> lista los clientes con el total que deben en ventas fiadas
 *  GET  /api/clientes/:documento  -> consulta un cliente y sus ventas fiadas
 *  POST /api/clientes             -> crea un cliente
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { ErrorApi, manejar } from '../utilidades/errores.js';
import { validarCliente, verificar } from '../utilidades/validar.js';

const router = Router();

const CONSULTA_BASE = `
  SELECT c.id_cliente, c.documento, c.nombre, c.telefono,
         COALESCE(SUM(CASE WHEN v.metodo_pago = 'fiado' THEN d.cantidad * d.precio_unitario END), 0) AS total_fiado
    FROM cliente c
    LEFT JOIN venta v ON v.id_cliente = c.id_cliente
    LEFT JOIN detalle_venta d ON d.id_venta = v.id_venta`;

router.get('/', manejar(async (req, res) => {
  const buscar = `%${req.query.buscar ?? ''}%`;
  const [filas] = await pool.query(`${CONSULTA_BASE} WHERE c.nombre LIKE ? OR c.documento LIKE ? GROUP BY c.id_cliente ORDER BY c.nombre`, [buscar, buscar]);
  res.json({ ok: true, datos: filas });
}));

router.get('/:documento', manejar(async (req, res) => {
  const [filas] = await pool.query(`${CONSULTA_BASE} WHERE c.documento = ? GROUP BY c.id_cliente`, [req.params.documento]);
  if (!filas[0]) throw new ErrorApi(404, `No existe un cliente con el documento ${req.params.documento}.`);
  const [fiados] = await pool.query(
    `SELECT v.id_venta, v.fecha, SUM(d.cantidad * d.precio_unitario) AS total
       FROM venta v JOIN detalle_venta d ON d.id_venta = v.id_venta
      WHERE v.id_cliente = ? AND v.metodo_pago = 'fiado'
      GROUP BY v.id_venta ORDER BY v.fecha DESC`, [filas[0].id_cliente]);
  res.json({ ok: true, datos: { ...filas[0], ventas_fiadas: fiados } });
}));

router.post('/', manejar(async (req, res) => {
  const c = req.body ?? {};
  verificar(validarCliente(c));
  const datos = [c.documento, c.nombre.trim(), c.telefono || null];
  const [r] = await pool.query('INSERT INTO cliente (documento, nombre, telefono) VALUES (?, ?, ?)', datos);
  res.status(201).json({ ok: true, mensaje: 'Cliente creado.', datos: { id_cliente: r.insertId, documento: datos[0], nombre: datos[1], telefono: datos[2] } });
}));

export default router;
