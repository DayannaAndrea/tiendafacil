// Funciones de formato reutilizables

/** Convierte un número a pesos colombianos: 2500 -> "$ 2.500" */
export function formatearPesos(valor) {
  return '$ ' + Math.round(Number(valor) || 0).toLocaleString('es-CO');
}

/** Devuelve la fecha local en formato AAAA-MM-DD */
export function fechaISO(fecha = new Date()) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Convierte "2026-12-07" en "07/12/2026" */
export function fechaCorta(iso) {
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}

/** Suma cantidad × precio de los ítems de una venta */
export function totalVenta(venta) {
  return venta.items.reduce((suma, item) => suma + item.cantidad * item.precio, 0);
}
