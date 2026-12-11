/**
 * Servicio de reportes (solo administrador).
 *  GET /api/reportes/resumen?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
 *      -> total vendido, número de ventas, ventas por día y productos más vendidos
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { manejar } from '../utilidades/errores.js';
import { verificar } from '../utilidades/validar.js';

const router = Router();
const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;

router.get('/resumen', manejar(async (req, res) => {
  const { desde, hasta } = req.query;
  const errores = {};
  if (!PATRON_FECHA.test(desde ?? '')) errores.desde = 'Use el formato AAAA-MM-DD.';
  if (!PATRON_FECHA.test(hasta ?? '')) errores.hasta = 'Use el formato AAAA-MM-DD.';
  if (!errores.desde && !errores.hasta && desde > hasta) errores.desde = 'No puede ser mayor que la fecha hasta.';
  verificar(errores);

  const [porDia] = await pool.query(
    `SELECT DATE_FORMAT(v.fecha, '%Y-%m-%d') AS dia, COUNT(DISTINCT v.id_venta) AS ventas,
            SUM(d.cantidad * d.precio_unitario) AS total
       FROM venta v JOIN detalle_venta d ON d.id_venta = v.id_venta
      WHERE DATE(v.fecha) BETWEEN ? AND ?
      GROUP BY dia ORDER BY dia`, [desde, hasta]);
  const [masVendidos] = await pool.query(
    `SELECT p.codigo, p.nombre, SUM(d.cantidad) AS unidades, SUM(d.cantidad * d.precio_unitario) AS total
       FROM detalle_venta d JOIN venta v ON v.id_venta = d.id_venta
       JOIN producto p ON p.id_producto = d.id_producto
      WHERE DATE(v.fecha) BETWEEN ? AND ?
      GROUP BY p.id_producto ORDER BY total DESC LIMIT 5`, [desde, hasta]);

  res.json({
    ok: true,
    datos: {
      desde,
      hasta,
      total_vendido: porDia.reduce((s, d) => s + Number(d.total), 0),
      numero_ventas: porDia.reduce((s, d) => s + d.ventas, 0),
      ventas_por_dia: porDia.map((d) => ({ ...d, total: Number(d.total) })),
      productos_mas_vendidos: masVendidos.map((p) => ({ ...p, unidades: Number(p.unidades), total: Number(p.total) })),
    },
  });
}));

export default router;
