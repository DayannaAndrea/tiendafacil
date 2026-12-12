/**
 * Funciones de validación de los datos que llegan en el cuerpo de las peticiones.
 * Cada función devuelve un objeto con los errores encontrados (vacío si todo está bien).
 */
import { ErrorApi } from './errores.js';

const esTexto = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const esEntero = (v, min = 0) => Number.isInteger(v) && v >= min;

/** Lanza un error 400 si se encontraron errores de validación */
export function verificar(errores) {
  if (Object.keys(errores).length > 0) {
    throw new ErrorApi(400, 'Los datos enviados no son válidos.', errores);
  }
}

export function validarProducto(p, esNuevo = true) {
  const e = {};
  if (esNuevo && !/^[A-Za-z0-9]{1,30}$/.test(p.codigo ?? '')) e.codigo = 'Solo letras y números, máximo 30 caracteres.';
  if (!esTexto(p.nombre, 3, 100)) e.nombre = 'Obligatorio, entre 3 y 100 caracteres.';
  if (!(typeof p.precio_venta === 'number' && p.precio_venta > 0)) e.precio_venta = 'Debe ser un número mayor que cero.';
  if (p.stock !== undefined && !esEntero(p.stock)) e.stock = 'Debe ser un entero mayor o igual a cero.';
  if (p.stock_minimo !== undefined && !esEntero(p.stock_minimo)) e.stock_minimo = 'Debe ser un entero mayor o igual a cero.';
  if (!esEntero(p.id_categoria, 1)) e.id_categoria = 'Debe indicar una categoría válida.';
  if (!esEntero(p.id_proveedor, 1)) e.id_proveedor = 'Debe indicar un proveedor válido.';
  return e;
}

export function validarProveedor(p) {
  const e = {};
  if (!/^\d{6,12}-?\d?$/.test(p.nit ?? '')) e.nit = 'NIT no válido. Ejemplo: 900123456-1.';
  if (!esTexto(p.nombre, 3, 100)) e.nombre = 'Obligatorio, entre 3 y 100 caracteres.';
  if (p.telefono && !/^\d{7,10}$/.test(p.telefono)) e.telefono = 'Solo números, entre 7 y 10 dígitos.';
  return e;
}

export function validarCliente(c) {
  const e = {};
  if (!/^\d{6,12}$/.test(c.documento ?? '')) e.documento = 'Solo números, entre 6 y 12 dígitos.';
  if (!esTexto(c.nombre, 3, 100)) e.nombre = 'Obligatorio, entre 3 y 100 caracteres.';
  if (c.telefono && !/^\d{7,10}$/.test(c.telefono)) e.telefono = 'Solo números, entre 7 y 10 dígitos.';
  return e;
}

export function validarVenta(v) {
  const e = {};
  if (!['efectivo', 'transferencia', 'fiado'].includes(v.metodo_pago)) e.metodo_pago = 'Use efectivo, transferencia o fiado.';
  if (v.metodo_pago === 'fiado' && !v.documento_cliente) e.documento_cliente = 'Una venta fiada necesita el documento del cliente.';
  if (!Array.isArray(v.items) || v.items.length === 0) {
    e.items = 'La venta debe tener al menos un producto.';
  } else if (v.items.some((i) => typeof i.codigo !== 'string' || !esEntero(i.cantidad, 1))) {
    e.items = 'Cada producto necesita un código y una cantidad entera mayor que cero.';
  } else if (new Set(v.items.map((i) => i.codigo.toUpperCase())).size !== v.items.length) {
    e.items = 'No repita productos: agrupe la cantidad en un solo ítem.';
  }
  return e;
}
