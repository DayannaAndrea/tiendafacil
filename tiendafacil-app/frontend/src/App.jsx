// Componente raíz: define las rutas de la aplicación y el contexto de autenticación
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexto/AuthContext.jsx';
import RutaProtegida from './componentes/RutaProtegida.jsx';
import LayoutPrincipal from './componentes/LayoutPrincipal.jsx';
import PaginaLogin from './paginas/PaginaLogin.jsx';
import PaginaInicio from './paginas/PaginaInicio.jsx';
import PaginaProductos from './paginas/PaginaProductos.jsx';
import PaginaFormularioProducto from './paginas/PaginaFormularioProducto.jsx';
import PaginaVenta from './paginas/PaginaVenta.jsx';
import PaginaClientes from './paginas/PaginaClientes.jsx';
import PaginaProveedores from './paginas/PaginaProveedores.jsx';
import PaginaReportes from './paginas/PaginaReportes.jsx';

const ROL_ADMIN = ['administrador'];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<PaginaLogin />} />

          {/* Rutas internas: solo con sesión iniciada */}
          <Route element={<RutaProtegida><LayoutPrincipal /></RutaProtegida>}>
            <Route index element={<PaginaInicio />} />
            <Route path="productos" element={<PaginaProductos />} />
            <Route path="productos/nuevo" element={<RutaProtegida roles={ROL_ADMIN}><PaginaFormularioProducto /></RutaProtegida>} />
            <Route path="productos/:codigo" element={<RutaProtegida roles={ROL_ADMIN}><PaginaFormularioProducto /></RutaProtegida>} />
            <Route path="venta" element={<PaginaVenta />} />
            <Route path="clientes" element={<PaginaClientes />} />
            <Route path="proveedores" element={<RutaProtegida roles={ROL_ADMIN}><PaginaProveedores /></RutaProtegida>} />
            <Route path="reportes" element={<RutaProtegida roles={ROL_ADMIN}><PaginaReportes /></RutaProtegida>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
