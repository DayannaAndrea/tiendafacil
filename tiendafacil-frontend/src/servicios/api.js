// Capa de servicios: todas las operaciones de datos del front-end pasan por aquí.
// En este prototipo los datos se guardan en el navegador (localStorage) y se simula
// la demora de una API REST. Para conectar el backend real solo se cambia este archivo
// por llamadas fetch(`${URL_API}/productos`, ...) sin tocar los componentes.
import { DATOS_INICIALES } from './datosIniciales.js';
import { fechaISO } from '../utilidades/formato.js';

const CLAVE_ALMACEN = 'tiendafacil-react';
const DEMORA_MS = 150;

function leerDatos() {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACEN);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // Si el almacenamiento no está disponible se usan los datos iniciales
  }
  return structuredClone(DATOS_INICIALES);
}

let datos = leerDatos();

function guardarDatos() {
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(datos));
  } catch {
    // Sin almacenamiento: los cambios duran mientras la página esté abierta
  }
}

/** Simula una respuesta asíncrona de la API y devuelve una copia de los datos */
function responder(valor) {
  return new Promise((resolver) => setTimeout(() => resolver(structuredClone(valor)), DEMORA_MS));
}

/** Simula un error de la API (por ejemplo, un 400 o 409) */
function rechazar(mensaje) {
  return new Promise((_, rechazarPromesa) => setTimeout(() => rechazarPromesa(new Error(mensaje)), DEMORA_MS));
}

// ---------- Autenticación ----------
export function iniciarSesion(correo) {
  const usuario = datos.usuarios.find((u) => u.correo === correo.trim().toLowerCase());
  return usuario ? responder(usuario) : rechazar('El correo no está registrado.');
}

// ---------- Catálogos ----------
export const listarCategorias = () => responder(datos.categorias);
export const listarProveedores = () => responder(datos.proveedores);

export function crearProveedor(proveedor) {
  if (datos.proveedores.some((p) => p.nit === proveedor.nit)) {
    return rechazar('Ya existe un proveedor con ese NIT.');
  }
  datos.proveedores.push(proveedor);
  guardarDatos();
  return responder(proveedor);
}

// ---------- Productos ----------
export const listarProductos = () => responder(datos.productos);

export function obtenerProducto(codigo) {
  const producto = datos.productos.find((p) => p.codigo === codigo);
  return producto ? responder(producto) : rechazar('El producto no existe.');
}

export function guardarProducto(producto, esNuevo) {
  const indice = datos.productos.findIndex((p) => p.codigo === producto.codigo);
  if (esNuevo && indice >= 0) return rechazar('Ya existe un producto con ese código.');
  if (esNuevo) datos.productos.push(producto);
  else datos.productos[indice] = producto;
  guardarDatos();
  return responder(producto);
}

export function eliminarProducto(codigo) {
  const tieneVentas = datos.ventas.some((v) => v.items.some((i) => i.codigo === codigo));
  if (tieneVentas) return rechazar('No se puede eliminar: el producto ya tiene ventas registradas.');
  datos.productos = datos.productos.filter((p) => p.codigo !== codigo);
  guardarDatos();
  return responder(true);
}

// ---------- Clientes ----------
export const listarClientes = () => responder(datos.clientes);

export function crearCliente(cliente) {
  if (datos.clientes.some((c) => c.documento === cliente.documento)) {
    return rechazar('Ya existe un cliente con ese documento.');
  }
  datos.clientes.push({ ...cliente, saldo: 0 });
  guardarDatos();
  return responder(cliente);
}

export function registrarAbono(documento, valor) {
  const cliente = datos.clientes.find((c) => c.documento === documento);
  if (!cliente) return rechazar('El cliente no existe.');
  if (valor > cliente.saldo) return rechazar('El abono no puede ser mayor que el saldo pendiente.');
  cliente.saldo -= valor;
  guardarDatos();
  return responder(cliente);
}

// ---------- Ventas ----------
export const listarVentas = () => responder(datos.ventas);

export function registrarVenta({ items, pago, cliente }) {
  for (const item of items) {
    const producto = datos.productos.find((p) => p.codigo === item.codigo);
    if (!producto || producto.stock < item.cantidad) {
      return rechazar(`No hay stock suficiente de ${producto ? producto.nombre : item.codigo}.`);
    }
  }
  if (pago === 'Fiado' && !cliente) return rechazar('Una venta fiada debe tener cliente.');

  items.forEach((item) => {
    datos.productos.find((p) => p.codigo === item.codigo).stock -= item.cantidad;
  });
  const total = items.reduce((suma, i) => suma + i.cantidad * i.precio, 0);
  if (pago === 'Fiado') datos.clientes.find((c) => c.documento === cliente).saldo += total;

  const venta = {
    numero: Math.max(0, ...datos.ventas.map((v) => v.numero)) + 1,
    fecha: fechaISO(),
    hora: new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }),
    pago,
    cliente: pago === 'Fiado' ? cliente : '',
    items,
  };
  datos.ventas.push(venta);
  guardarDatos();
  return responder(venta);
}

/** Vuelve a los datos iniciales (útil para demostraciones) */
export function restablecerDatos() {
  datos = structuredClone(DATOS_INICIALES);
  guardarDatos();
  return responder(true);
}
