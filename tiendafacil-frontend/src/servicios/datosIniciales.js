// Datos de ejemplo con los que arranca el prototipo (los mismos de la base de datos tiendafacil)
import { fechaISO } from '../utilidades/formato.js';

const haceDias = (n) => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - n);
  return fechaISO(fecha);
};

export const DATOS_INICIALES = {
  usuarios: [
    { nombre: 'Administrador', correo: 'admin@tiendafacil.com', rol: 'administrador' },
    { nombre: 'Vendedor', correo: 'vendedor@tiendafacil.com', rol: 'vendedor' },
  ],
  categorias: ['Granos', 'Bebidas', 'Lácteos', 'Aseo', 'Panadería'],
  proveedores: [
    { nit: '900123456-1', nombre: 'Distribuidora Costa', telefono: '6054301122' },
    { nit: '800987654-3', nombre: 'Bebidas del Caribe', telefono: '6054217788' },
    { nit: '901456789-2', nombre: 'Lácteos La Sierra', telefono: '3014567890' },
  ],
  productos: [
    { codigo: 'ARR01', nombre: 'Arroz 500 g', categoria: 'Granos', proveedor: '900123456-1', precio: 2500, stock: 40, minimo: 10 },
    { codigo: 'FRI01', nombre: 'Fríjol 500 g', categoria: 'Granos', proveedor: '900123456-1', precio: 4800, stock: 25, minimo: 8 },
    { codigo: 'GAS01', nombre: 'Gaseosa 1,5 L', categoria: 'Bebidas', proveedor: '800987654-3', precio: 4000, stock: 30, minimo: 10 },
    { codigo: 'AGU01', nombre: 'Agua 600 ml', categoria: 'Bebidas', proveedor: '800987654-3', precio: 1500, stock: 50, minimo: 12 },
    { codigo: 'LEC01', nombre: 'Leche entera 1 L', categoria: 'Lácteos', proveedor: '901456789-2', precio: 4200, stock: 20, minimo: 8 },
    { codigo: 'QUE01', nombre: 'Queso costeño 250 g', categoria: 'Lácteos', proveedor: '901456789-2', precio: 6500, stock: 4, minimo: 5 },
    { codigo: 'JAB01', nombre: 'Jabón de barra', categoria: 'Aseo', proveedor: '900123456-1', precio: 2800, stock: 4, minimo: 5 },
    { codigo: 'PAN01', nombre: 'Pan tajado', categoria: 'Panadería', proveedor: '900123456-1', precio: 5200, stock: 3, minimo: 4 },
  ],
  clientes: [
    { documento: '1082000001', nombre: 'Cliente de prueba uno', telefono: '3001112233', saldo: 14100 },
    { documento: '1082000002', nombre: 'Cliente de prueba dos', telefono: '', saldo: 0 },
  ],
  ventas: [
    { numero: 1, fecha: haceDias(3), hora: '9:10 a. m.', pago: 'Efectivo', cliente: '', items: [{ codigo: 'ARR01', cantidad: 4, precio: 2500 }, { codigo: 'GAS01', cantidad: 2, precio: 4000 }] },
    { numero: 2, fecha: haceDias(2), hora: '6:20 p. m.', pago: 'Transferencia', cliente: '', items: [{ codigo: 'LEC01', cantidad: 3, precio: 4200 }, { codigo: 'PAN01', cantidad: 2, precio: 5200 }] },
    { numero: 3, fecha: haceDias(1), hora: '7:40 a. m.', pago: 'Efectivo', cliente: '', items: [{ codigo: 'GAS01', cantidad: 4, precio: 4000 }, { codigo: 'AGU01', cantidad: 2, precio: 1500 }] },
    { numero: 4, fecha: haceDias(0), hora: '1:50 p. m.', pago: 'Efectivo', cliente: '', items: [{ codigo: 'ARR01', cantidad: 2, precio: 2500 }] },
    { numero: 5, fecha: haceDias(0), hora: '5:05 p. m.', pago: 'Fiado', cliente: '1082000001', items: [{ codigo: 'QUE01', cantidad: 1, precio: 6500 }, { codigo: 'JAB01', cantidad: 1, precio: 2800 }, { codigo: 'FRI01', cantidad: 1, precio: 4800 }] },
  ],
};
