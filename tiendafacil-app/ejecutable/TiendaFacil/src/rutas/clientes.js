/**
 * Servicio de clientes.
 *  GET  /api/clientes             -> lista los clientes con el total que deben en ventas fiadas
 *  GET  /api/clientes/:documento  -> consulta un cliente y sus ventas fiadas
 *  POST /api/clientes             -> crea un cliente
 *  POST /api/clientes/:documento/abonos -> registra un abono a la deuda de fiado
 */
import { Router } from 'express';
import pool from '../config/bd.js';
import { ErrorApi, manejar } from '../utilidades/errores.js';
import { validarCliente, verificar } from '../utilidades/validar.js';

const router = Router();

// Saldo = total comprado fiado - total abonado (se calculan en subconsultas para no duplicar sumas)
const CONSULTA_BASE = `
  SELECT c.id_cliente, c.documento, c.nombre, c.telefono,
         COALESCE(f.total_fiado, 0) AS total_fiado,
         COALESCE(a.total_abonos, 0) AS total_abonos,
         COALESCE(f.total_fiado, 0) - COALESCE(a.total_abonos, 0) AS saldo
    FROM cliente c
    LEFT JOIN (SELECT v.id_cliente, SUM(d.cantidad * d.precio_unitario) AS total_fiado
                 FROM venta v JOIN detalle_venta d ON d.id_venta = v.id_venta
                WHERE v.metodo_pago = 'fiado' GROUP BY v.id_cliente) f ON f.id_cliente = c.id_cliente
    LEFT JOIN (SELECT id_cliente, SUM(valor) AS total_abonos FROM abono GROUP BY id_cliente) a ON a.id_cliente = c.id_cliente`;

async function buscarCliente(documento) {
  const [filas] = await pool.query(`${CONSULTA_BASE} WHERE c.documento = ?`, [documento]);
  if (!filas[0]) throw new ErrorApi(404, `No existe un cliente con el documento ${documento}.`);
  return filas[0];
}

router.get('/', manejar(async (req, res) => {
  const buscar = `%${req.query.buscar ?? ''}%`;
  const [filas] = await pool.query(`${CONSULTA_BASE} WHERE c.nombre LIKE ? OR c.documento LIKE ? ORDER BY c.nombre`, [buscar, buscar]);
  res.json({ ok: true, datos: filas });
}));

router.get('/:documento', manejar(async (req, res) => {
  const cliente = await buscarCliente(req.params.documento);
  const [fiados] = await pool.query(
    `SELECT v.id_venta, v.fecha, SUM(d.cantidad * d.precio_unitario) AS total
       FROM venta v JOIN detalle_venta d ON d.id_venta = v.id_venta
      WHERE v.id_cliente = ? AND v.metodo_pago = 'fiado'
      GROUP BY v.id_venta ORDER BY v.fecha DESC`, [cliente.id_cliente]);
  const [abonos] = await pool.query('SELECT id_abono, fecha, valor FROM abono WHERE id_cliente = ? ORDER BY fecha DESC', [cliente.id_cliente]);
  res.json({ ok: true, datos: { ...cliente, ventas_fiadas: fiados, abonos } });
}));

router.post('/', manejar(async (req, res) => {
  const c = req.body ?? {};
  verificar(validarCliente(c));
  const datos = [c.documento, c.nombre.trim(), c.telefono || null];
  const [r] = await pool.query('INSERT INTO cliente (documento, nombre, telefono) VALUES (?, ?, ?)', datos);
  res.status(201).json({ ok: true, mensaje: 'Cliente creado.', datos: { id_cliente: r.insertId, documento: datos[0], nombre: datos[1], telefono: datos[2] } });
}));

router.post('/:documento/abonos', manejar(async (req, res) => {
  const cliente = await buscarCliente(req.params.documento);
  const valor = req.body?.valor;
  verificar(typeof valor === 'number' && valor > 0 ? {} : { valor: 'Debe ser un número mayor que cero.' });
  if (valor > cliente.saldo) {
    throw new ErrorApi(409, `El abono no puede ser mayor que el saldo pendiente (${cliente.saldo}).`);
  }
  await pool.query('INSERT INTO abono (id_cliente, valor, id_usuario) VALUES (?, ?, ?)', [cliente.id_cliente, valor, req.usuario.id]);
  res.status(201).json({ ok: true, mensaje: 'Abono registrado.', datos: await buscarCliente(cliente.documento) });
}));

export default router;
