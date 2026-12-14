// Capa de servicios: conecta el front-end con la API REST de TiendaFácil.
// Los componentes no conocen las URL ni el formato de la API: este archivo hace las
// peticiones con fetch, agrega el token y adapta los datos al formato que usan las pantallas.
import { fechaISO } from '../utilidades/formato.js';

// En desarrollo la API está en otro puerto; en la versión compilada la publica el mismo servidor
export const URL_API = import.meta.env.VITE_URL_API || (import.meta.env.DEV ? 'http://localhost:3000/api' : '/api');
const CLAVE_TOKEN = 'tiendafacil-token';

// ---------- Token de sesión ----------
export function guardarToken(token) {
  try { sessionStorage.setItem(CLAVE_TOKEN, token); } catch { /* sin almacenamiento */ }
}
export function borrarToken() {
  try { sessionStorage.removeItem(CLAVE_TOKEN); } catch { /* sin almacenamiento */ }
}
function leerToken() {
  try { return sessionStorage.getItem(CLAVE_TOKEN); } catch { return null; }
}

/**
 * Hace una petición a la API y devuelve el campo "datos" de la respuesta.
 * Si la API responde con error, lanza un Error con el mensaje que envió el servidor.
 */
export async function peticion(ruta, { metodo = 'GET', cuerpo } = {}) {
  const encabezados = { 'Content-Type': 'application/json' };
  const token = leerToken();
  if (token) encabezados.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error('No hay conexión con el servidor. Verifique que la API esté iniciada.');
  }

  const json = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    // Si el token venció, se avisa a la aplicación para que cierre la sesión
    if (respuesta.status === 401 && token) window.dispatchEvent(new Event('tiendafacil:sesion-vencida'));
    const detalle = json.errores ? ` ${Object.values(json.errores).join(' ')}` : '';
    throw new Error((json.mensaje || `Error ${respuesta.status}`) + detalle);
  }
  return json.datos ?? json;
}

// ---------- Adaptadores entre la API y las pantallas ----------
const PAGOS = { efectivo: 'Efectivo', transferencia: 'Transferencia', fiado: 'Fiado' };

/** Convierte "2026-12-10 17:05:00" en { fecha: "2026-12-10", hora: "5:05 p. m." } */
export function separarFechaHora(fechaApi) {
  const [fecha, tiempo = '00:00'] = fechaApi.split(' ');
  const [h, m] = tiempo.split(':').map(Number);
  const sufijo = h < 12 ? 'a. m.' : 'p. m.';
  return { fecha, hora: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${sufijo}` };
}

export const adaptarProducto = (p, proveedores = []) => ({
  codigo: p.codigo,
  nombre: p.nombre,
  categoria: p.categoria,
  idCategoria: p.id_categoria,
  proveedor: proveedores.find((pv) => pv.id_proveedor === p.id_proveedor)?.nit ?? '',
  idProveedor: p.id_proveedor,
  precio: p.precio_venta,
  stock: p.stock,
  minimo: p.stock_minimo,
});

export const adaptarVenta = (v) => ({
  numero: v.id_venta,
  ...separarFechaHora(v.fecha),
  pago: PAGOS[v.metodo_pago] ?? v.metodo_pago,
  cliente: v.documento_cliente ?? '',
  items: (v.items ?? []).map((i) => ({ codigo: i.codigo, cantidad: i.cantidad, precio: i.precio_unitario })),
});

const adaptarCliente = (c) => ({ documento: c.documento, nombre: c.nombre, telefono: c.telefono ?? '', saldo: c.saldo ?? 0 });

// ---------- Autenticación ----------
export async function iniciarSesion(correo, contrasena) {
  const respuesta = await peticion('/auth/login', { metodo: 'POST', cuerpo: { correo: correo.trim().toLowerCase(), contrasena } });
  guardarToken(respuesta.token);
  return respuesta.usuario;
}

// ---------- Catálogos ----------
let cacheCategorias = [];
let cacheProveedores = [];

export async function listarCategorias() {
  cacheCategorias = await peticion('/categorias');
  return cacheCategorias.map((c) => c.nombre);
}

export async function listarProveedores() {
  cacheProveedores = await peticion('/proveedores');
  return cacheProveedores.map((p) => ({ nit: p.nit, nombre: p.nombre, telefono: p.telefono ?? '' }));
}

export const crearProveedor = (proveedor) => peticion('/proveedores', { metodo: 'POST', cuerpo: proveedor });

// ---------- Productos ----------
export async function listarProductos() {
  const [productos, proveedores] = await Promise.all([peticion('/productos'), peticion('/proveedores')]);
  cacheProveedores = proveedores;
  return productos.map((p) => adaptarProducto(p, proveedores));
}

export async function obtenerProducto(codigo) {
  const [producto, proveedores] = await Promise.all([peticion(`/productos/${encodeURIComponent(codigo)}`), peticion('/proveedores')]);
  return adaptarProducto(producto, proveedores);
}

/** El formulario trabaja con el nombre de la categoría y el NIT del proveedor; la API pide sus id */
export async function guardarProducto(producto, esNuevo) {
  if (!cacheCategorias.length) await listarCategorias();
  if (!cacheProveedores.length) await listarProveedores();
  const cuerpo = {
    nombre: producto.nombre,
    precio_venta: producto.precio,
    stock: producto.stock,
    stock_minimo: producto.minimo,
    id_categoria: cacheCategorias.find((c) => c.nombre === producto.categoria)?.id_categoria,
    id_proveedor: cacheProveedores.find((p) => p.nit === producto.proveedor)?.id_proveedor,
  };
  if (esNuevo) {
    return peticion('/productos', { metodo: 'POST', cuerpo: { codigo: producto.codigo, ...cuerpo } });
  }
  return peticion(`/productos/${encodeURIComponent(producto.codigo)}`, { metodo: 'PUT', cuerpo });
}

export const eliminarProducto = (codigo) => peticion(`/productos/${encodeURIComponent(codigo)}`, { metodo: 'DELETE' });

// ---------- Clientes ----------
export async function listarClientes() {
  return (await peticion('/clientes')).map(adaptarCliente);
}

export const crearCliente = (cliente) => peticion('/clientes', { metodo: 'POST', cuerpo: cliente });

export async function registrarAbono(documento, valor) {
  return adaptarCliente(await peticion(`/clientes/${documento}/abonos`, { metodo: 'POST', cuerpo: { valor } }));
}

// ---------- Ventas ----------
/** Devuelve las ventas de la más antigua a la más reciente */
export async function listarVentas() {
  return (await peticion('/ventas')).map(adaptarVenta).reverse();
}

export async function registrarVenta({ items, pago, cliente }) {
  const venta = await peticion('/ventas', {
    metodo: 'POST',
    cuerpo: {
      metodo_pago: pago.toLowerCase(),
      ...(pago === 'Fiado' && { documento_cliente: cliente }),
      items: items.map(({ codigo, cantidad }) => ({ codigo, cantidad })),
    },
  });
  return adaptarVenta(venta);
}

// ---------- Reportes ----------
export const resumenVentas = (desde, hasta = fechaISO()) => peticion(`/reportes/resumen?desde=${desde}&hasta=${hasta}`);
