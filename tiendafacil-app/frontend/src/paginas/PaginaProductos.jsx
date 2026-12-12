// Listado de productos con búsqueda, filtros, edición y eliminación
import { useCallback, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useApi from '../hooks/useApi.js';
import { eliminarProducto, listarCategorias, listarProductos } from '../servicios/api.js';
import { useAuth } from '../contexto/AuthContext.jsx';
import { formatearPesos } from '../utilidades/formato.js';
import Buscador from '../componentes/Buscador.jsx';
import TablaDatos from '../componentes/TablaDatos.jsx';
import ModalConfirmacion from '../componentes/ModalConfirmacion.jsx';
import Aviso from '../componentes/Aviso.jsx';
import Cargando from '../componentes/Cargando.jsx';

export default function PaginaProductos() {
  const { esAdministrador } = useAuth();
  const { state } = useLocation();
  const productos = useApi(listarProductos);
  const categorias = useApi(listarCategorias);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);
  const [aviso, setAviso] = useState({ mensaje: state?.mensaje ?? '', tipo: 'exito' });
  const cerrarAviso = useCallback(() => setAviso({ mensaje: '' }), []);

  // Filtra la lista solo cuando cambian los productos o los filtros
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (productos.datos ?? []).filter((p) =>
      (!texto || p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto))
      && (!categoria || p.categoria === categoria)
      && (!soloStockBajo || p.stock <= p.minimo));
  }, [productos.datos, busqueda, categoria, soloStockBajo]);

  async function confirmarEliminacion() {
    try {
      await eliminarProducto(aEliminar.codigo);
      setAviso({ mensaje: `Producto ${aEliminar.nombre} eliminado.`, tipo: 'exito' });
      productos.recargar();
    } catch (error) {
      setAviso({ mensaje: error.message, tipo: 'error' });
    }
    setAEliminar(null);
  }

  if (productos.cargando && !productos.datos) return <Cargando />;

  const columnas = [
    { titulo: 'Código', campo: 'codigo' },
    { titulo: 'Producto', campo: 'nombre' },
    { titulo: 'Categoría', campo: 'categoria' },
    { titulo: 'Precio', alinear: 'derecha', render: (p) => formatearPesos(p.precio) },
    {
      titulo: 'Stock',
      render: (p) => (
        <span className={`badge ${p.stock <= p.minimo ? 'tf-bajo' : 'tf-ok'}`}>
          {p.stock}{p.stock <= p.minimo ? ' · Bajo' : ''}
        </span>
      ),
    },
    {
      titulo: 'Acciones',
      alinear: 'derecha',
      render: (p) => (esAdministrador ? (
        <div className="d-flex gap-1 justify-content-end">
          <Link to={`/productos/${p.codigo}`} className="btn btn-sm btn-outline-primary" aria-label={`Editar ${p.nombre}`}><i className="bi bi-pencil" /></Link>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setAEliminar(p)} aria-label={`Eliminar ${p.nombre}`}><i className="bi bi-trash" /></button>
        </div>
      ) : <span className="small text-secondary">Solo consulta</span>),
    },
  ];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 fw-bold mb-0">Productos</h1>
        {esAdministrador && <Link to="/productos/nuevo" className="btn btn-primary"><i className="bi bi-plus-lg" /> Nuevo producto</Link>}
      </div>
      <div className="tf-panel">
        <div className="row g-2 mb-3">
          <div className="col-md-6"><Buscador valor={busqueda} alCambiar={setBusqueda} placeholder="Buscar por nombre o código..." /></div>
          <div className="col-6 col-md-3">
            <select className="form-select" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Filtrar por categoría">
              <option value="">Todas las categorías</option>
              {(categorias.datos ?? []).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3 d-flex align-items-center">
            <div className="form-check form-switch">
              <input id="soloBajo" className="form-check-input" type="checkbox" checked={soloStockBajo} onChange={(e) => setSoloStockBajo(e.target.checked)} />
              <label htmlFor="soloBajo" className="form-check-label small">Solo stock bajo</label>
            </div>
          </div>
        </div>
        <TablaDatos columnas={columnas} filas={filtrados} claveFila="codigo" mensajeVacio="No se encontraron productos." />
        <p className="small text-secondary mt-3 mb-0">Mostrando {filtrados.length} de {productos.datos.length} productos</p>
      </div>
      <ModalConfirmacion abierto={Boolean(aEliminar)} titulo="Eliminar producto"
        mensaje={`¿Seguro que deseas eliminar ${aEliminar?.nombre}? Esta acción no se puede deshacer.`}
        alConfirmar={confirmarEliminacion} alCancelar={() => setAEliminar(null)} />
      <Aviso mensaje={aviso.mensaje} tipo={aviso.tipo} alCerrar={cerrarAviso} />
    </>
  );
}
