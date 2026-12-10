// Tabla reutilizable: recibe la definición de columnas y las filas a mostrar
export default function TablaDatos({ columnas, filas, claveFila, mensajeVacio = 'No hay datos para mostrar.' }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna.titulo} scope="col" className={columna.alinear === 'derecha' ? 'text-end' : ''}>
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 && (
            <tr><td colSpan={columnas.length} className="text-center text-secondary py-4">{mensajeVacio}</td></tr>
          )}
          {filas.map((fila) => (
            <tr key={fila[claveFila]}>
              {columnas.map((columna) => (
                <td key={columna.titulo} className={columna.alinear === 'derecha' ? 'text-end' : ''}>
                  {columna.render ? columna.render(fila) : fila[columna.campo]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
