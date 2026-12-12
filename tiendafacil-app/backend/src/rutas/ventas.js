/**
 * Servicio de ventas.
 *  GET  /api/ventas      -> lista las ventas con sus productos (filtro opcional ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD)
 *  GET  /api/ventas/:id  -> consulta una venta con su detalle
 *  POST /api/ventas      -> registra una venta y descuenta el stock (transacción)
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { ErrorApi, manejar } from '../utilidades/errores.js';
import { validarVenta, verificar } from '../utilidades/validar.js';

const router = Router();

async function obtenerVenta(id) {
  const [ventas] = await pool.query(
    `SELECT v.id_venta, v.fecha, v.metodo_pago, u.nombre AS vendedor, c.documento AS documento_cliente, c.nombre AS cliente
       FROM venta v JOIN usuario u ON u.id_usuario = v.id_usuario
       LEFT JOIN cliente c ON c.id_cliente = v.id_cliente
      WHERE v.id_venta = ?`, [id]);
  if (!ventas[0]) throw new ErrorApi(404, `No existe la venta número ${id}.`);
  const [items] = await pool.query(
    `SELECT p.codigo, p.nombre, d.cantidad, d.precio_unitario, d.cantidad * d.precio_unitario AS subtotal
       FROM detalle_venta d JOIN producto p ON p.id_producto = d.id_producto
      WHERE d.id_venta = ?`, [id]);
  return { ...ventas[0], items, total: items.reduce((s, i) => s + i.subtotal, 0) };
}

router.get('/', manejar(async (req, res) => {
  const desde = req.query.desde || '2000-01-01';
  const hasta = req.query.hasta || '2999-12-31';
  const [filas] = await pool.query(
    `SELECT v.id_venta, v.fecha, v.metodo_pago, u.nombre AS vendedor, c.documento AS documento_cliente,
            SUM(d.cantidad * d.precio_unitario) AS total
       FROM venta v JOIN usuario u ON u.id_usuario = v.id_usuario
       LEFT JOIN cliente c ON c.id_cliente = v.id_cliente
       JOIN detalle_venta d ON d.id_venta = v.id_venta
      WHERE DATE(v.fecha) BETWEEN ? AND ?
      GROUP BY v.id_venta ORDER BY v.fecha DESC, v.id_venta DESC`, [desde, hasta]);

  // Se traen los productos de todas las ventas en una sola consulta y se agrupan por venta
  const ids = filas.map((v) => v.id_venta);
  const [items] = ids.length
    ? await pool.query(
      `SELECT d.id_venta, p.codigo, d.cantidad, d.precio_unitario
         FROM detalle_venta d JOIN producto p ON p.id_producto = d.id_producto
        WHERE d.id_venta IN (?)`, [ids])
    : [[]];
  const datos = filas.map((v) => ({
    ...v,
    items: items.filter((i) => i.id_venta === v.id_venta).map(({ id_venta, ...i }) => i),
  }));
  res.json({ ok: true, total: datos.length, datos });
}));

router.get('/:id', manejar(async (req, res) => {
  res.json({ ok: true, datos: await obtenerVenta(Number(req.params.id)) });
}));

router.post('/', manejar(async (req, res) => {
  const venta = req.body ?? {};
  verificar(validarVenta(venta));

  // Todo se hace en una transacción: si algo falla, no se guarda nada
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();

    let idCliente = null;
    if (venta.documento_cliente) {
      const [clientes] = await conexion.query('SELECT id_cliente FROM cliente WHERE documento = ?', [venta.documento_cliente]);
      if (!clientes[0]) throw new ErrorApi(404, `No existe un cliente con el documento ${venta.documento_cliente}.`);
      idCliente = clientes[0].id_cliente;
    }

    // Se bloquean las filas de los productos (FOR UPDATE) para que nadie cambie el stock mientras tanto
    const productos = [];
    for (const item of venta.items) {
      const [filas] = await conexion.query('SELECT id_producto, nombre, precio_venta, stock FROM producto WHERE codigo = ? FOR UPDATE', [item.codigo]);
      if (!filas[0]) throw new ErrorApi(404, `No existe un producto con el código ${item.codigo}.`);
      if (filas[0].stock < item.cantidad) throw new ErrorApi(409, `Stock insuficiente de ${filas[0].nombre}: hay ${filas[0].stock} unidades.`);
      productos.push({ ...filas[0], cantidad: item.cantidad });
    }

    const [r] = await conexion.query('INSERT INTO venta (metodo_pago, id_usuario, id_cliente) VALUES (?, ?, ?)', [venta.metodo_pago, req.usuario.id, idCliente]);
    for (const p of productos) {
      await conexion.query('INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)', [r.insertId, p.id_producto, p.cantidad, p.precio_venta]);
      await conexion.query('UPDATE producto SET stock = stock - ? WHERE id_producto = ?', [p.cantidad, p.id_producto]);
    }

    await conexion.commit();
    res.status(201).json({ ok: true, mensaje: 'Venta registrada.', datos: await obtenerVenta(r.insertId) });
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}));

export default router;
