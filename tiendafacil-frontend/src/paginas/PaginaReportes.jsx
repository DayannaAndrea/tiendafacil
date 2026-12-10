// Reportes: ventas por día y productos más vendidos en un periodo
import { useMemo, useState } from 'react';
import useApi from '../hooks/useApi.js';
import { listarProductos, listarVentas } from '../servicios/api.js';
import { fechaCorta, fechaISO, formatearPesos, totalVenta } from '../utilidades/formato.js';
import TarjetaIndicador from '../componentes/TarjetaIndicador.jsx';
import TablaDatos from '../componentes/TablaDatos.jsx';
import Cargando from '../componentes/Cargando.jsx';

const DIAS_POR_DEFECTO = 6;

function haceDias(n) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - n);
  return fechaISO(fecha);
}

export default function PaginaReportes() {
  const ventas = useApi(listarVentas);
  const productos = useApi(listarProductos);
  const [desde, setDesde] = useState(haceDias(DIAS_POR_DEFECTO));
  const [hasta, setHasta] = useState(fechaISO());

  const reporte = useMemo(() => {
    if (!ventas.datos || !productos.datos || desde > hasta) return null;
    const enPeriodo = ventas.datos.filter((v) => v.fecha >= desde && v.fecha <= hasta);
    // Ventas por día
    const dias = [];
    for (let d = new Date(`${desde}T12:00`); d <= new Date(`${hasta}T12:00`) && dias.length < 31; d.setDate(d.getDate() + 1)) {
      const iso = fechaISO(d);
      dias.push({ fecha: iso, total: enPeriodo.filter((v) => v.fecha === iso).reduce((s, v) => s + totalVenta(v), 0) });
    }
    // Productos más vendidos
    const acumulado = {};
    enPeriodo.forEach((v) => v.items.forEach((i) => {
      acumulado[i.codigo] = acumulado[i.codigo] ?? { codigo: i.codigo, unidades: 0, total: 0 };
      acumulado[i.codigo].unidades += i.cantidad;
      acumulado[i.codigo].total += i.cantidad * i.precio;
    }));
    const masVendidos = Object.values(acumulado).sort((a, b) => b.total - a.total).slice(0, 5)
      .map((p) => ({ ...p, nombre: productos.datos.find((x) => x.codigo === p.codigo)?.nombre ?? p.codigo }));
    return { dias, masVendidos, total: enPeriodo.reduce((s, v) => s + totalVenta(v), 0), cantidad: enPeriodo.length };
  }, [ventas.datos, productos.datos, desde, hasta]);

  if (!ventas.datos) return <Cargando />;
  const maximo = Math.max(1, ...(reporte?.dias ?? []).map((d) => d.total));

  return (
    <>
      <h1 className="h3 fw-bold mb-3">Reportes de ventas</h1>
      <div className="tf-panel mb-3 row g-2 align-items-end mx-0">
        <div className="col-6 col-md-3"><label htmlFor="desde" className="form-label small fw-bold">Desde</label>
          <input id="desde" type="date" className="form-control" value={desde} max={hasta} onChange={(e) => setDesde(e.target.value)} /></div>
        <div className="col-6 col-md-3"><label htmlFor="hasta" className="form-label small fw-bold">Hasta</label>
          <input id="hasta" type="date" className="form-control" value={hasta} max={fechaISO()} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="col-md-6 text-md-end"><button type="button" className="btn btn-outline-primary" onClick={() => window.print()}><i className="bi bi-printer" /> Imprimir / PDF</button></div>
      </div>
      {!reporte && <div className="alert alert-warning">La fecha "Desde" no puede ser mayor que "Hasta".</div>}
      {reporte && (
        <div className="row g-3">
          <section className="col-lg-7">
            <div className="tf-panel h-100">
              <h2 className="h6 fw-bold">Ventas por día</h2>
              <div className="tf-barras" role="img" aria-label="Gráfica de ventas por día">
                {reporte.dias.map((d) => (
                  <div key={d.fecha} className="tf-barra-dia" title={`${fechaCorta(d.fecha)}: ${formatearPesos(d.total)}`}>
                    <div className="tf-barra-valor" style={{ height: `${(d.total / maximo) * 100}%` }}>
                      {d.total > 0 && <span>{Math.round(d.total / 1000)}k</span>}
                    </div>
                    <small>{d.fecha.slice(8)}</small>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="col-lg-5">
            <div className="mb-3"><TarjetaIndicador titulo={`Total del periodo · ${reporte.cantidad} ventas`} valor={formatearPesos(reporte.total)} /></div>
            <div className="tf-panel">
              <h2 className="h6 fw-bold">Productos más vendidos</h2>
              <TablaDatos claveFila="codigo" filas={reporte.masVendidos} mensajeVacio="Sin ventas en el periodo."
                columnas={[{ titulo: 'Producto', campo: 'nombre' }, { titulo: 'Und.', campo: 'unidades' }, { titulo: 'Total', alinear: 'derecha', render: (p) => formatearPesos(p.total) }]} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
