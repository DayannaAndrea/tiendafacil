// Mensaje emergente que desaparece solo a los 3 segundos
import { useEffect } from 'react';

export default function Aviso({ mensaje, tipo = 'exito', alCerrar }) {
  useEffect(() => {
    if (!mensaje) return undefined;
    const temporizador = setTimeout(alCerrar, 3000);
    return () => clearTimeout(temporizador); // limpia el temporizador si el aviso cambia
  }, [mensaje, alCerrar]);

  if (!mensaje) return null;
  return (
    <div className={`tf-aviso ${tipo}`} role="status" aria-live="polite">
      <i className={`bi ${tipo === 'exito' ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`} aria-hidden="true" />
      {mensaje}
      <button type="button" className="btn-close btn-close-white ms-3" onClick={alCerrar} aria-label="Cerrar" />
    </div>
  );
}
