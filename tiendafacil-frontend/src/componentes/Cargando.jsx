// Indicador mientras se esperan los datos del servicio
export default function Cargando() {
  return (
    <div className="text-center py-5 text-secondary">
      <div className="spinner-border text-primary" role="status" aria-hidden="true" />
      <div className="mt-2">Cargando...</div>
    </div>
  );
}
