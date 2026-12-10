// Clientes y fiados: lista con saldo pendiente, nuevo cliente y registro de abonos
import { useCallback, useMemo, useState } from 'react';
import useApi from '../hooks/useApi.js';
import { crearCliente, listarClientes, registrarAbono } from '../servicios/api.js';
import { formatearPesos } from '../utilidades/formato.js';
import Buscador from '../componentes/Buscador.jsx';
import TablaDatos from '../componentes/TablaDatos.jsx';
import TarjetaIndicador from '../componentes/TarjetaIndicador.jsx';
import CampoFormulario from '../componentes/CampoFormulario.jsx';
import Aviso from '../componentes/Aviso.jsx';
import Cargando from '../componentes/Cargando.jsx';

const CLIENTE_VACIO = { documento: '', nombre: '', telefono: '' };

function validarCliente(cliente) {
  const errores = {};
  if (!/^\d{6,12}$/.test(cliente.documento)) errores.documento = 'Solo números, entre 6 y 12 dígitos.';
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]{3,80}$/.test(cliente.nombre.trim())) errores.nombre = 'Solo letras y espacios, entre 3 y 80 caracteres.';
  if (cliente.telefono && !/^\d{7,10}$/.test(cliente.telefono)) errores.telefono = 'Solo números, entre 7 y 10 dígitos.';
  return errores;
}

export default function PaginaClientes() {
  const clientes = useApi(listarClientes);
  const [busqueda, setBusqueda] = useState('');
  const [nuevo, setNuevo] = useState(CLIENTE_VACIO);
  const [errores, setErrores] = useState({});
  const [abonando, setAbonando] = useState(null);
  const [valorAbono, setValorAbono] = useState('');
  const [errorAbono, setErrorAbono] = useState('');
  const [aviso, setAviso] = useState({ mensaje: '' });
  const cerrarAviso = useCallback(() => setAviso({ mensaje: '' }), []);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (clientes.datos ?? []).filter((c) => !texto || c.nombre.toLowerCase().includes(texto) || c.documento.includes(texto));
  }, [clientes.datos, busqueda]);

  const totalPorCobrar = (clientes.datos ?? []).reduce((suma, c) => suma + c.saldo, 0);

  async function manejarNuevoCliente(evento) {
    evento.preventDefault();
    const encontrados = validarCliente(nuevo);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    try {
      await crearCliente({ ...nuevo, nombre: nuevo.nombre.trim() });
      setAviso({ mensaje: 'Cliente guardado correctamente.', tipo: 'exito' });
      setNuevo(CLIENTE_VACIO);
      clientes.recargar();
    } catch (error) {
      setErrores({ documento: error.message });
    }
  }

  async function manejarAbono(evento) {
    evento.preventDefault();
    const valor = Number(valorAbono);
    if (!(valor > 0)) { setErrorAbono('El abono debe ser un número mayor que cero.'); return; }
    try {
      const actualizado = await registrarAbono(abonando.documento, valor);
      setAviso({ mensaje: actualizado.saldo === 0 ? `${actualizado.nombre} quedó a paz y salvo.` : `Abono registrado. Saldo: ${formatearPesos(actualizado.saldo)}.`, tipo: 'exito' });
      setAbonando(null);
      setValorAbono('');
      clientes.recargar();
    } catch (error) {
      setErrorAbono(error.message);
    }
  }

  if (!clientes.datos) return <Cargando />;

  const columnas = [
    { titulo: 'Documento', campo: 'documento' },
    { titulo: 'Nombre', campo: 'nombre' },
    { titulo: 'Teléfono', render: (c) => c.telefono || '—' },
    { titulo: 'Saldo', alinear: 'derecha', render: (c) => <span className={c.saldo > 0 ? 'text-danger fw-bold' : ''}>{formatearPesos(c.saldo)}</span> },
    {
      titulo: 'Acciones', alinear: 'derecha',
      render: (c) => <button type="button" className="btn btn-sm btn-primary" disabled={c.saldo === 0} onClick={() => { setAbonando(c); setErrorAbono(''); }}>Abonar</button>,
    },
  ];

  return (
    <>
      <h1 className="h3 fw-bold mb-3">Clientes y fiados</h1>
      <div className="row g-3 mb-3">
        <div className="col-6"><TarjetaIndicador titulo="Total por cobrar" valor={formatearPesos(totalPorCobrar)} alerta /></div>
        <div className="col-6"><TarjetaIndicador titulo="Clientes con saldo" valor={clientes.datos.filter((c) => c.saldo > 0).length} /></div>
      </div>
      <div className="row g-3">
        <section className="col-lg-8">
          <div className="tf-panel">
            <div className="mb-3"><Buscador valor={busqueda} alCambiar={setBusqueda} placeholder="Buscar por nombre o documento..." /></div>
            <TablaDatos columnas={columnas} filas={filtrados} claveFila="documento" mensajeVacio="No se encontraron clientes." />
            {abonando && (
              <form className="tf-abono mt-3" onSubmit={manejarAbono} noValidate>
                <div className="fw-bold mb-2">Abono de {abonando.nombre} · Debe {formatearPesos(abonando.saldo)}</div>
                <div className="d-flex gap-2">
                  <input type="number" min="1" className={`form-control ${errorAbono ? 'is-invalid' : ''}`} value={valorAbono}
                         onChange={(e) => setValorAbono(e.target.value)} placeholder="Valor del abono" aria-label="Valor del abono" />
                  <button type="submit" className="btn btn-primary">Registrar</button>
                  <button type="button" className="btn btn-outline-primary" onClick={() => setAbonando(null)}>Cancelar</button>
                </div>
                {errorAbono && <div className="text-danger small mt-1">{errorAbono}</div>}
              </form>
            )}
          </div>
        </section>
        <section className="col-lg-4">
          <form className="tf-panel" onSubmit={manejarNuevoCliente} noValidate>
            <h2 className="h6 fw-bold">Nuevo cliente</h2>
            <CampoFormulario etiqueta="Documento" nombre="documento" valor={nuevo.documento} error={errores.documento} obligatorio
              alCambiar={(e) => setNuevo({ ...nuevo, documento: e.target.value })} inputMode="numeric" />
            <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={nuevo.nombre} error={errores.nombre} obligatorio
              alCambiar={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
            <CampoFormulario etiqueta="Teléfono" nombre="telefono" valor={nuevo.telefono} error={errores.telefono}
              alCambiar={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} inputMode="numeric" />
            <button type="submit" className="btn btn-primary w-100">Guardar cliente</button>
          </form>
        </section>
      </div>
      <Aviso mensaje={aviso.mensaje} tipo={aviso.tipo} alCerrar={cerrarAviso} />
    </>
  );
}
