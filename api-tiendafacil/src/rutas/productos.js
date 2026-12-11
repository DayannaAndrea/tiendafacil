/**
 * Servicio de productos (inventario).
 *  GET    /api/productos          -> lista con filtros ?buscar= ?categoria= ?stockBajo=true
 *  GET    /api/productos/:codigo  -> consulta un producto
 *  POST   /api/productos          -> crea un producto (solo administrador)
 *  PUT    /api/productos/:codigo  -> actualiza un producto (solo administrador)
 *  DELETE /api/productos/:codigo  -> elimina un producto (solo administrador)
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { permitirRoles } from '../middlewares/autenticacion.js';
import { ErrorApi, manejar } from '../utilidades/errores.js';
import { validarProducto, verificar } from '../utilidades/validar.js';

const router = Router();

const CONSULTA_BASE = `
  SELECT p.id_producto, p.codigo, p.nombre, p.precio_venta, p.stock, p.stock_minimo,
         p.id_categoria, c.nombre AS categoria, p.id_proveedor, pv.nombre AS proveedor,
         (p.stock <= p.stock_minimo) AS stock_bajo
    FROM producto p
    JOIN categoria c ON c.id_categoria = p.id_categoria
    JOIN proveedor pv ON pv.id_proveedor = p.id_proveedor`;

// Convierte el campo stock_bajo (0/1 de MySQL) en true/false
const formatear = (p) => ({ ...p, stock_bajo: Boolean(p.stock_bajo) });

async function buscarPorCodigo(codigo) {
  const [filas] = await pool.query(`${CONSULTA_BASE} WHERE p.codigo = ?`, [codigo]);
  if (!filas[0]) throw new ErrorApi(404, `No existe un producto con el código ${codigo}.`);
  return formatear(filas[0]);
}

router.get('/', manejar(async (req, res) => {
  const condiciones = [];
  const valores = [];
  if (req.query.buscar) {
    condiciones.push('(p.nombre LIKE ? OR p.codigo LIKE ?)');
    valores.push(`%${req.query.buscar}%`, `%${req.query.buscar}%`);
  }
  if (req.query.categoria) {
    condiciones.push('p.id_categoria = ?');
    valores.push(Number(req.query.categoria));
  }
  if (req.query.stockBajo === 'true') condiciones.push('p.stock <= p.stock_minimo');
  const where = condiciones.length ? ` WHERE ${condiciones.join(' AND ')}` : '';
  const [filas] = await pool.query(`${CONSULTA_BASE}${where} ORDER BY p.nombre`, valores);
  res.json({ ok: true, total: filas.length, datos: filas.map(formatear) });
}));

router.get('/:codigo', manejar(async (req, res) => {
  res.json({ ok: true, datos: await buscarPorCodigo(req.params.codigo) });
}));

router.post('/', permitirRoles('administrador'), manejar(async (req, res) => {
  const p = req.body ?? {};
  verificar(validarProducto(p, true));
  await pool.query(
    `INSERT INTO producto (codigo, nombre, precio_venta, stock, stock_minimo, id_categoria, id_proveedor)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [p.codigo.toUpperCase(), p.nombre.trim(), p.precio_venta, p.stock ?? 0, p.stock_minimo ?? 5, p.id_categoria, p.id_proveedor]);
  res.status(201).json({ ok: true, mensaje: 'Producto creado.', datos: await buscarPorCodigo(p.codigo.toUpperCase()) });
}));

router.put('/:codigo', permitirRoles('administrador'), manejar(async (req, res) => {
  const actual = await buscarPorCodigo(req.params.codigo);
  // Se combinan los datos actuales con los enviados, así se pueden actualizar solo algunos campos
  const p = { ...actual, ...req.body };
  verificar(validarProducto(p, false));
  await pool.query(
    `UPDATE producto SET nombre = ?, precio_venta = ?, stock = ?, stock_minimo = ?, id_categoria = ?, id_proveedor = ?
      WHERE codigo = ?`,
    [p.nombre.trim(), p.precio_venta, p.stock, p.stock_minimo, p.id_categoria, p.id_proveedor, actual.codigo]);
  res.json({ ok: true, mensaje: 'Producto actualizado.', datos: await buscarPorCodigo(actual.codigo) });
}));

router.delete('/:codigo', permitirRoles('administrador'), manejar(async (req, res) => {
  const actual = await buscarPorCodigo(req.params.codigo);
  await pool.query('DELETE FROM producto WHERE id_producto = ?', [actual.id_producto]);
  res.json({ ok: true, mensaje: `Producto ${actual.nombre} eliminado.` });
}));

export default router;
