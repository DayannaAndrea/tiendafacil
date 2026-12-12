// Pruebas unitarias de la capa de servicios: se simula fetch para no depender del servidor
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adaptarProducto, adaptarVenta, iniciarSesion, listarClientes, peticion, separarFechaHora, URL_API } from '../servicios/api.js';

/** Crea una respuesta falsa de fetch */
const respuesta = (status, cuerpo) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(cuerpo) });

beforeEach(() => { sessionStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); });

describe('adaptadores de datos', () => {
  it('separa la fecha y la hora de la API', () => {
    expect(separarFechaHora('2026-12-10 17:05:00')).toEqual({ fecha: '2026-12-10', hora: '5:05 p. m.' });
    expect(separarFechaHora('2026-12-10 00:30:00').hora).toBe('12:30 a. m.');
  });
  it('convierte un producto de la API al formato de las pantallas', () => {
    const producto = adaptarProducto(
      { codigo: 'ARR01', nombre: 'Arroz', categoria: 'Granos', id_categoria: 1, id_proveedor: 2, precio_venta: 2500, stock: 40, stock_minimo: 10 },
      [{ id_proveedor: 2, nit: '800987654-3' }],
    );
    expect(producto).toMatchObject({ codigo: 'ARR01', precio: 2500, minimo: 10, proveedor: '800987654-3' });
  });
  it('convierte una venta y su método de pago', () => {
    const venta = adaptarVenta({ id_venta: 7, fecha: '2026-12-10 08:00:00', metodo_pago: 'fiado', documento_cliente: '1082', items: [{ codigo: 'ARR01', cantidad: 2, precio_unitario: 2500 }] });
    expect(venta).toMatchObject({ numero: 7, pago: 'Fiado', cliente: '1082', items: [{ codigo: 'ARR01', cantidad: 2, precio: 2500 }] });
  });
});

describe('peticion', () => {
  it('envía el token guardado en el encabezado Authorization', async () => {
    sessionStorage.setItem('tiendafacil-token', 'abc123');
    const fetchFalso = vi.spyOn(globalThis, 'fetch').mockReturnValue(respuesta(200, { ok: true, datos: [] }));
    await peticion('/productos');
    expect(fetchFalso).toHaveBeenCalledWith(`${URL_API}/productos`, expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer abc123' }),
    }));
  });
  it('lanza el mensaje de error que envía la API', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(respuesta(409, { ok: false, mensaje: 'Ya existe un registro con ese valor único.' }));
    await expect(peticion('/clientes', { metodo: 'POST', cuerpo: {} })).rejects.toThrow('Ya existe un registro');
  });
  it('avisa cuando el servidor no está disponible', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(peticion('/productos')).rejects.toThrow('No hay conexión con el servidor');
  });
});

describe('servicios', () => {
  it('iniciarSesion guarda el token y devuelve el usuario', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(respuesta(200, { ok: true, token: 'tok', usuario: { nombre: 'Admin', rol: 'administrador' } }));
    const usuario = await iniciarSesion(' ADMIN@tiendafacil.com ', 'Admin1234');
    expect(usuario.rol).toBe('administrador');
    expect(sessionStorage.getItem('tiendafacil-token')).toBe('tok');
  });
  it('listarClientes devuelve el saldo de cada cliente', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(respuesta(200, { ok: true, datos: [{ documento: '1', nombre: 'Ana', telefono: null, saldo: 5000 }] }));
    expect(await listarClientes()).toEqual([{ documento: '1', nombre: 'Ana', telefono: '', saldo: 5000 }]);
  });
});
