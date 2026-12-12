// Proveedores: listado, búsqueda y registro de nuevos proveedores
import { useCallback, useMemo, useState } from 'react';
import useApi from '../hooks/useApi.js';
import { crearProveedor, listarProductos, listarProveedores } from '../servicios/api.js';
import Buscador from '../componentes/Buscador.jsx';
import TablaDatos from '../componentes/TablaDatos.jsx';
import CampoFormulario from '../componentes/CampoFormulario.jsx';
import Aviso from '../componentes/Aviso.jsx';
import Cargando from '../componentes/Cargando.jsx';

const PROVEEDOR_VACIO = { nit: '', nombre: '', telefono: '' };

export default function PaginaProveedores() {
  const proveedores = useApi(listarProveedores);
  const productos = useApi(listarProductos);
  const [busqueda, setBusqueda] = useState('');
  const [nuevo, setNuevo] = useState(PROVEEDOR_VACIO);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState({ mensaje: '' });
  const cerrarAviso = useCallback(() => setAviso({ mensaje: '' }), []);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (proveedores.datos ?? []).filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || p.nit.includes(texto));
  }, [proveedores.datos, busqueda]);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    const encontrados = {};
    if (!/^\d{6,12}-?\d?$/.test(nuevo.nit)) encontrados.nit = 'Escribe un NIT válido, por ejemplo 900123456-1.';
    if (nuevo.nombre.trim().length < 3) encontrados.nombre = 'El nombre debe tener al menos 3 caracteres.';
    if (nuevo.telefono && !/^\d{7,10}$/.test(nuevo.telefono)) encontrados.telefono = 'Solo números, entre 7 y 10 dígitos.';
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    try {
      await crearProveedor({ ...nuevo, nombre: nuevo.nombre.trim() });
      setAviso({ mensaje: 'Proveedor guardado correctamente.', tipo: 'exito' });
      setNuevo(PROVEEDOR_VACIO);
      proveedores.recargar();
    } catch (error) {
      setErrores({ nit: error.message });
    }
  }

  if (!proveedores.datos) return <Cargando />;

  const columnas = [
    { titulo: 'NIT', campo: 'nit' },
    { titulo: 'Nombre', campo: 'nombre' },
    { titulo: 'Teléfono', render: (p) => p.telefono || '—' },
    { titulo: 'Productos', alinear: 'derecha', render: (p) => (productos.datos ?? []).filter((x) => x.proveedor === p.nit).length },
  ];

  return (
    <>
      <h1 className="h3 fw-bold mb-3">Proveedores</h1>
      <div className="row g-3">
        <section className="col-lg-8">
          <div className="tf-panel">
            <div className="mb-3"><Buscador valor={busqueda} alCambiar={setBusqueda} placeholder="Buscar por NIT o nombre..." /></div>
            <TablaDatos columnas={columnas} filas={filtrados} claveFila="nit" mensajeVacio="No se encontraron proveedores." />
          </div>
        </section>
        <section className="col-lg-4">
          <form className="tf-panel" onSubmit={manejarEnvio} noValidate>
            <h2 className="h6 fw-bold">Nuevo proveedor</h2>
            <CampoFormulario etiqueta="NIT" nombre="nit" valor={nuevo.nit} error={errores.nit} obligatorio alCambiar={(e) => setNuevo({ ...nuevo, nit: e.target.value })} />
            <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={nuevo.nombre} error={errores.nombre} obligatorio alCambiar={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
            <CampoFormulario etiqueta="Teléfono" nombre="telefono" valor={nuevo.telefono} error={errores.telefono} alCambiar={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} />
            <button type="submit" className="btn btn-primary w-100">Guardar proveedor</button>
          </form>
        </section>
      </div>
      <Aviso mensaje={aviso.mensaje} tipo={aviso.tipo} alCerrar={cerrarAviso} />
    </>
  );
}
