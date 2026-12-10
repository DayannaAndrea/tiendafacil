// Estructura común de las pantallas internas: menú lateral, barra superior y contenido
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MenuLateral from './MenuLateral.jsx';
import BarraSuperior from './BarraSuperior.jsx';
import { useAuth } from '../contexto/AuthContext.jsx';

const TITULOS = {
  '/': 'Inicio',
  '/productos': 'Productos',
  '/productos/nuevo': 'Nuevo producto',
  '/venta': 'Registrar venta',
  '/clientes': 'Clientes y fiados',
  '/proveedores': 'Proveedores',
  '/reportes': 'Reportes',
};

export default function LayoutPrincipal() {
  const { usuario } = useAuth();
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const titulo = TITULOS[pathname] ?? 'Editar producto';

  return (
    <div className="d-flex min-vh-100">
      <MenuLateral rol={usuario.rol} abierto={menuAbierto} alCerrar={() => setMenuAbierto(false)} />
      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <BarraSuperior titulo={titulo} usuario={usuario} alAbrirMenu={() => setMenuAbierto(true)} />
        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
        <footer className="text-center text-secondary small py-3">
          TiendaFácil · Front-end en React · Dayanna Andrea García Giraldo · SENA
        </footer>
      </div>
    </div>
  );
}
