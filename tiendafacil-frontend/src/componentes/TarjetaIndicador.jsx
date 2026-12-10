// Tarjeta que muestra un dato clave (ventas del día, stock bajo, etc.)
export default function TarjetaIndicador({ titulo, valor, icono, alerta = false }) {
  return (
    <div className={`tf-tarjeta h-100 ${alerta ? 'alerta' : ''}`}>
      <div className="small text-secondary">{titulo}</div>
      <div className="tf-valor">{valor}</div>
      {icono && <i className={`bi ${icono} tf-icono`} aria-hidden="true" />}
    </div>
  );
}
