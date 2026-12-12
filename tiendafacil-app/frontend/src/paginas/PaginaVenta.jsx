// Punto de venta: catálogo, carrito, método de pago y registro de la venta
import { useCallback, useMemo, useState } from 'react';
import useApi from '../hooks/useApi.js';
import { listarClientes, listarProductos, registrarVenta } from '../servicios/api.js';
import { formatearPesos } from '../utilidades/formato.js';
import Buscador from '../componentes/Buscador.jsx';
import Aviso from '../componentes/Aviso.jsx';
import Cargando from '../componentes/Cargando.jsx';

const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Fiado'];

export default function PaginaVenta() {
  const productos = useApi(listarProductos);
  const clientes = useApi(listarClientes);
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState([]);           // [{ codigo, nombre, precio, cantidad }]
  const [pago, setPago] = useState('Efectivo');
  const [cliente, setCliente] = useState('');
  const [recibido, setRecibido] = useState('');
  const [errorCliente, setErrorCliente] = useState('');
  const [aviso, setAviso] = useState({ mensaje: '' });
  const cerrarAviso = useCallback(() => setAviso({ mensaje: '' }), []);

  const total = useMemo(() => carrito.reduce((suma, i) => suma + i.precio * i.cantidad, 0), [carrito]);
  const cambio = Number(recibido || 0) - total;

  const catalogo = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (productos.datos ?? []).filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto));
  }, [productos.datos, busqueda]);

  /** Suma o resta unidades de un producto sin superar el stock */
  function cambiarCantidad(producto, diferencia) {
    const enCarrito = carrito.find((i) => i.codigo === producto.codigo);
    const nuevaCantidad = (enCarrito?.cantidad ?? 0) + diferencia;
    if (nuevaCantidad > producto.stock) {
      setAviso({ mensaje: `Solo hay ${producto.stock} unidades de ${producto.nombre}.`, tipo: 'error' });
      return;
    }
    if (nuevaCantidad <= 0) {
      setCarrito(carrito.filter((i) => i.codigo !== producto.codigo));
    } else if (enCarrito) {
      setCarrito(carrito.map((i) => (i.codigo === producto.codigo ? { ...i, cantidad: nuevaCantidad } : i)));
    } else {
      setCarrito([...carrito, { codigo: producto.codigo, nombre: producto.nombre, precio: producto.precio, cantidad: 1 }]);
    }
  }

  async function manejarRegistro() {
    if (pago === 'Fiado' && !cliente) {
      setErrorCliente('Para una venta fiada debes elegir el cliente.');
      return;
    }
    if (pago === 'Efectivo' && recibido && cambio < 0) {
      setAviso({ mensaje: 'El dinero recibido es menor que el total.', tipo: 'error' });
      return;
    }
    try {
      const venta = await registrarVenta({
        items: carrito.map(({ codigo, cantidad, precio }) => ({ codigo, cantidad, precio })),
        pago,
        cliente,
      });
      setAviso({ mensaje: `Venta #${String(venta.numero).padStart(3, '0')} registrada por ${formatearPesos(total)}.`, tipo: 'exito' });
      setCarrito([]);
      setRecibido('');
      setCliente('');
      setPago('Efectivo');
      productos.recargar();
      clientes.recargar();
    } catch (error) {
      setAviso({ mensaje: error.message, tipo: 'error' });
    }
  }

  if (!productos.datos) return <Cargando />;

  return (
    <>
      <h1 className="h3 fw-bold mb-3">Registrar venta</h1>
      <div className="row g-3">
        {/* Catálogo de productos */}
        <section className="col-lg-6" aria-label="Productos disponibles">
          <div className="tf-panel h-100">
            <div className="mb-3"><Buscador valor={busqueda} alCambiar={setBusqueda} placeholder="Buscar por nombre o código..." /></div>
            <ul className="list-group list-group-flush">
              {catalogo.map((p) => (
                <li key={p.codigo} className="list-group-item d-flex align-items-center gap-2 px-0">
                  <div className="flex-grow-1">
                    <div className="fw-bold">{p.nombre}</div>
                    <div className={`small ${p.stock <= p.minimo ? 'text-danger' : 'text-secondary'}`}>{formatearPesos(p.precio)} · Stock {p.stock}</div>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" disabled={p.stock < 1} onClick={() => cambiarCantidad(p, 1)}>
                    {p.stock < 1 ? 'Agotado' : 'Agregar'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Venta actual */}
        <section className="col-lg-6" aria-label="Venta actual">
          <div className="tf-panel h-100">
            <h2 className="h6 fw-bold">Venta actual</h2>
            {carrito.length === 0 && <p className="text-secondary small">Agrega productos desde la lista.</p>}
            {carrito.length > 0 && (
              <table className="table align-middle">
                <thead><tr><th>Producto</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr></thead>
                <tbody>
                  {carrito.map((item) => {
                    const producto = productos.datos.find((p) => p.codigo === item.codigo);
                    return (
                      <tr key={item.codigo}>
                        <td>{item.nombre}<div className="small text-secondary">{formatearPesos(item.precio)}</div></td>
                        <td className="text-center text-nowrap">
                          <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => cambiarCantidad(producto, -1)} aria-label="Quitar una unidad">−</button>
                          <span className="mx-2">{item.cantidad}</span>
                          <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => cambiarCantidad(producto, 1)} aria-label="Agregar una unidad">+</button>
                        </td>
                        <td className="text-end">{formatearPesos(item.precio * item.cantidad)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <div className="d-flex justify-content-between align-items-center border-top pt-2 mb-3">
              <span className="fw-bold fs-5">TOTAL</span><span className="fw-bold fs-4 text-primary">{formatearPesos(total)}</span>
            </div>

            <fieldset className="mb-3">
              <legend className="small fw-bold">Método de pago</legend>
              <div className="btn-group w-100" role="group">
                {METODOS_PAGO.map((metodo) => (
                  <button key={metodo} type="button" className={`btn ${pago === metodo ? 'btn-primary' : 'btn-outline-primary'}`}
                          aria-pressed={pago === metodo} onClick={() => { setPago(metodo); setErrorCliente(''); }}>{metodo}</button>
                ))}
              </div>
            </fieldset>

            {pago === 'Efectivo' && (
              <div className="mb-3">
                <label htmlFor="recibido" className="form-label small fw-bold">Dinero recibido</label>
                <input id="recibido" type="number" min="0" className="form-control" value={recibido} onChange={(e) => setRecibido(e.target.value)} />
                <div className="small mt-1">Cambio: <strong>{recibido ? (cambio >= 0 ? formatearPesos(cambio) : 'Falta dinero') : '$ 0'}</strong></div>
              </div>
            )}

            {pago === 'Fiado' && (
              <div className="mb-3">
                <label htmlFor="cliente" className="form-label small fw-bold">Cliente <span className="text-danger">*</span></label>
                <select id="cliente" className={`form-select ${errorCliente ? 'is-invalid' : ''}`} value={cliente}
                        onChange={(e) => { setCliente(e.target.value); setErrorCliente(''); }}>
                  <option value="">Seleccione cliente...</option>
                  {(clientes.datos ?? []).map((c) => <option key={c.documento} value={c.documento}>{c.nombre} ({c.documento})</option>)}
                </select>
                <div className="invalid-feedback">{errorCliente}</div>
              </div>
            )}

            <button type="button" className="btn btn-primary w-100 py-2" disabled={carrito.length === 0} onClick={manejarRegistro}>
              <i className="bi bi-check2-circle" /> Registrar venta
            </button>
            <p className="small text-secondary mt-2 mb-0">Al registrar, el stock se descuenta automáticamente.</p>
          </div>
        </section>
      </div>
      <Aviso mensaje={aviso.mensaje} tipo={aviso.tipo} alCerrar={cerrarAviso} />
    </>
  );
}
