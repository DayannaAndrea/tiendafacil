// Protege rutas: exige sesión iniciada y, si se indica, un rol permitido
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext.jsx';

export default function RutaProtegida({ roles, children }) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace state={{ sinPermiso: true }} />;
  return children;
}
