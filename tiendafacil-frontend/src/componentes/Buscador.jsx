// Campo de búsqueda con ícono; avisa al padre cada vez que cambia el texto
export default function Buscador({ valor, alCambiar, placeholder = 'Buscar...' }) {
  return (
    <div className="input-group">
      <span className="input-group-text bg-white"><i className="bi bi-search" aria-hidden="true" /></span>
      <input
        type="search"
        className="form-control"
        value={valor}
        onChange={(evento) => alCambiar(evento.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
