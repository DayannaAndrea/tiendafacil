// Pruebas unitarias de las funciones de validación (no usan base de datos)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validarCliente, validarProducto, validarProveedor, validarVenta, verificar } from '../../src/utilidades/validar.js';

const productoValido = { codigo: 'GAL01', nombre: 'Galletas', precio_venta: 3200, stock: 10, stock_minimo: 2, id_categoria: 1, id_proveedor: 1 };

describe('validarProducto', () => {
  it('acepta un producto con todos los datos correctos', () => {
    assert.deepEqual(validarProducto(productoValido), {});
  });
  it('rechaza precio negativo, nombre corto y código con símbolos', () => {
    const errores = validarProducto({ ...productoValido, codigo: 'GAL-01', nombre: 'G', precio_venta: -1 });
    assert.ok(errores.codigo && errores.nombre && errores.precio_venta);
  });
  it('no exige el código cuando se está editando', () => {
    assert.deepEqual(validarProducto({ ...productoValido, codigo: undefined }, false), {});
  });
  it('rechaza stock decimal', () => {
    assert.ok(validarProducto({ ...productoValido, stock: 2.5 }).stock);
  });
});

describe('validarProveedor y validarCliente', () => {
  it('acepta NIT con dígito de verificación', () => {
    assert.deepEqual(validarProveedor({ nit: '900123456-1', nombre: 'Distribuidora' }), {});
  });
  it('rechaza NIT con letras', () => {
    assert.ok(validarProveedor({ nit: 'ABC', nombre: 'Distribuidora' }).nit);
  });
  it('rechaza documento de cliente con letras y teléfono corto', () => {
    const errores = validarCliente({ documento: '10A', nombre: 'Ana María', telefono: '123' });
    assert.ok(errores.documento && errores.telefono);
  });
});

describe('validarVenta', () => {
  it('acepta una venta en efectivo', () => {
    assert.deepEqual(validarVenta({ metodo_pago: 'efectivo', items: [{ codigo: 'ARR01', cantidad: 2 }] }), {});
  });
  it('exige cliente cuando la venta es fiada', () => {
    assert.ok(validarVenta({ metodo_pago: 'fiado', items: [{ codigo: 'ARR01', cantidad: 1 }] }).documento_cliente);
  });
  it('rechaza ventas sin productos o con productos repetidos', () => {
    assert.ok(validarVenta({ metodo_pago: 'efectivo', items: [] }).items);
    assert.ok(validarVenta({ metodo_pago: 'efectivo', items: [{ codigo: 'ARR01', cantidad: 1 }, { codigo: 'arr01', cantidad: 1 }] }).items);
  });
});

describe('verificar', () => {
  it('lanza un error 400 cuando hay errores', () => {
    assert.throws(() => verificar({ nombre: 'Obligatorio' }), (e) => e.estado === 400);
  });
  it('no hace nada cuando no hay errores', () => {
    assert.doesNotThrow(() => verificar({}));
  });
});
