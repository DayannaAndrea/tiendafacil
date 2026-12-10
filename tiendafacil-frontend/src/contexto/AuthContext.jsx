// Contexto de autenticación: comparte el usuario y su rol con toda la aplicación
import { createContext, useContext, useState } from 'react';
import { iniciarSesion as iniciarSesionApi } from '../servicios/api.js';

const AuthContext = createContext(null);
const CLAVE_SESION = 'tiendafacil-sesion';

function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesion);

  async function iniciarSesion(correo) {
    const encontrado = await iniciarSesionApi(correo);
    setUsuario(encontrado);
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(encontrado)); } catch { /* sin almacenamiento */ }
    return encontrado;
  }

  function cerrarSesion() {
    setUsuario(null);
    try { sessionStorage.removeItem(CLAVE_SESION); } catch { /* sin almacenamiento */ }
  }

  const esAdministrador = usuario?.rol === 'administrador';

  return (
    <AuthContext.Provider value={{ usuario, esAdministrador, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook para leer la sesión desde cualquier componente */
export function useAuth() {
  return useContext(AuthContext);
}
