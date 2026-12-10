// Panel de inicio: indicadores del día, últimas ventas y alertas de stock bajo
import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useApi from '../hooks/useApi.js';
import { listarProductos, listarVentas } from '../servicios/api.js';
import { fechaCorta, fechaISO, formatearPesos, totalVenta } from '../utilidades/formato.js';
import TarjetaIndicador from '../componentes/TarjetaIndicador.jsx';
import TablaDatos from '../componentes/TablaDatos.jsx';
import Cargando from '../componentes/Cargando.jsx';

export default function PaginaInicio() {
  const { state } = useLocation();
  const productos = useApi(listarProductos);
  const ventas = useApi(listarVentas);

  const resumen = useMemo(() => {
    if (!productos.datos || !ventas.datos) return null;
    const hoy = fechaISO();
    const ventasHoy = ventas.datos.filter((v) => v.fecha === hoy);
    return {
      totalHoy: ventasHoy.reduce((suma, v) => suma + totalVenta(v), 0),
      cantidadHoy: ventasHoy.length,
      stockBajo: productos.datos.filter((p) => p.stock <= p.minimo),
      ultimas: [...ventas.datos].reverse().slice(0, 5),
    };
  }, [productos.datos, ventas.datos]);

  if (!resumen) return <Cargando />;

  const columnas = [
    { titulo: 'N.º', render: (v) => `#${String(v.numero).padStart(3, '0')}` },
    { titulo: 'Fecha', render: (v) => `${fechaCorta(v.fecha)} ${v.hora}` },
    { titulo: 'Pago', campo: 'pago' },
    { titulo: 'Total', alinear: 'derecha', render: (v) => formatearPesos(totalVenta(v)) },
  ];

  return (
    <>
      {state?.sinPermiso && <div className="alert alert-warning">Tu rol no tiene acceso a esa pantalla.</div>}
      <h1 className="h3 fw-bold mb-3">Panel de inicio</h1>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><TarjetaIndicador titulo="Ventas de hoy" valor={formatearPesos(resumen.totalHoy)} icono="bi-cash-coin" /></div>
        <div className="col-6 col-xl-3"><TarjetaIndicador titulo="N.º de ventas hoy" valor={resumen.cantidadHoy} icono="bi-receipt" /></div>
        <div className="col-6 col-xl-3"><TarjetaIndicador titulo="Productos con stock bajo" valor={resumen.stockBajo.length} icono="bi-exclamation-triangle" alerta /></div>
        <div className="col-6 col-xl-3"><TarjetaIndicador titulo="Productos registrados" valor={productos.datos.length} icono="bi-box-seam" /></div>
      </div>
      <div className="row g-3">
        <section className="col-lg-7">
          <div className="tf-panel">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="h6 fw-bold mb-0">Últimas ventas</h2>
              <Link to="/venta" className="btn btn-primary btn-sm"><i className="bi bi-plus-lg" /> Registrar venta</Link>
            </div>
            <TablaDatos columnas={columnas} filas={resumen.ultimas} claveFila="numero" />
          </div>
        </section>
        <section className="col-lg-5">
          <div className="tf-panel">
            <h2 className="h6 fw-bold text-danger"><i className="bi bi-exclamation-triangle" /> Stock bajo</h2>
            {resumen.stockBajo.length === 0 && <p className="text-secondary small">No hay productos con stock bajo.</p>}
            <ul className="list-unstyled mb-0">
              {resumen.stockBajo.map((p) => (
                <li key={p.codigo} className="tf-alerta-item">
                  {p.nombre} <span className="float-end">{p.stock} / {p.minimo}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
