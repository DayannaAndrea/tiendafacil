// Menú principal: muestra las opciones según el rol y resalta la página actual
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext.jsx';

const OPCIONES = [
  { ruta: '/', icono: 'bi-house', texto: 'Inicio', soloAdmin: false },
  { ruta: '/venta', icono: 'bi-cart-plus', texto: 'Registrar venta', soloAdmin: false },
  { ruta: '/productos', icono: 'bi-box-seam', texto: 'Productos', soloAdmin: false },
  { ruta: '/clientes', icono: 'bi-people', texto: 'Clientes y fiados', soloAdmin: false },
  { ruta: '/proveedores', icono: 'bi-truck', texto: 'Proveedores', soloAdmin: true },
  { ruta: '/reportes', icono: 'bi-bar-chart', texto: 'Reportes', soloAdmin: true },
];

export default function MenuLateral({ rol, abierto, alCerrar }) {
  const { cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const opcionesVisibles = OPCIONES.filter((o) => !o.soloAdmin || rol === 'administrador');

  function manejarCerrarSesion() {
    cerrarSesion();
    navegar('/login');
  }

  return (
    <>
      {abierto && <div className="tf-fondo-menu d-lg-none" onClick={alCerrar} aria-hidden="true" />}
      <nav className={`tf-menu ${abierto ? 'abierto' : ''}`} aria-label="Menú principal">
        <div className="tf-marca">
          <img src="/logo.svg" alt="" width="32" height="32" /> TiendaFácil
        </div>
        <ul className="nav flex-column">
          {opcionesVisibles.map((opcion) => (
            <li className="nav-item" key={opcion.ruta}>
              <NavLink to={opcion.ruta} end={opcion.ruta === '/'} className="nav-link" onClick={alCerrar}>
                <i className={`bi ${opcion.icono} me-2`} aria-hidden="true" />{opcion.texto}
              </NavLink>
            </li>
          ))}
        </ul>
        <button type="button" className="nav-link tf-salir mt-auto" onClick={manejarCerrarSesion}>
          <i className="bi bi-box-arrow-left me-2" aria-hidden="true" />Cerrar sesión
        </button>
      </nav>
    </>
  );
}
