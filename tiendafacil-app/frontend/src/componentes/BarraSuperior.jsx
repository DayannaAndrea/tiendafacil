// Barra superior: título de la página, usuario y botón del menú en celular
export default function BarraSuperior({ titulo, usuario, alAbrirMenu }) {
  const iniciales = usuario.nombre.slice(0, 2).toUpperCase();

  return (
    <header className="tf-barra d-flex align-items-center justify-content-between px-3 px-md-4">
      <div className="d-flex align-items-center gap-2">
        <button type="button" className="btn btn-outline-primary d-lg-none" onClick={alAbrirMenu} aria-label="Abrir menú">
          <i className="bi bi-list" aria-hidden="true" />
        </button>
        <span className="fw-bold">{titulo}</span>
      </div>
      <div className="d-flex align-items-center gap-2 small">
        <span className="badge tf-insignia">{usuario.rol === 'administrador' ? 'Administrador' : 'Vendedor'}</span>
        <span className="tf-avatar" aria-hidden="true">{iniciales}</span>
      </div>
    </header>
  );
}
