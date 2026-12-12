// Contexto de autenticación: comparte el usuario, su rol y el token con toda la aplicación
import { createContext, useContext, useEffect, useState } from 'react';
import { borrarToken, iniciarSesion as iniciarSesionApi } from '../servicios/api.js';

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

  async function iniciarSesion(correo, contrasena) {
    const encontrado = await iniciarSesionApi(correo, contrasena);
    setUsuario(encontrado);
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(encontrado)); } catch { /* sin almacenamiento */ }
    return encontrado;
  }

  function cerrarSesion() {
    setUsuario(null);
    borrarToken();
    try { sessionStorage.removeItem(CLAVE_SESION); } catch { /* sin almacenamiento */ }
  }

  // Si la API responde que el token venció, se cierra la sesión automáticamente
  useEffect(() => {
    window.addEventListener('tiendafacil:sesion-vencida', cerrarSesion);
    return () => window.removeEventListener('tiendafacil:sesion-vencida', cerrarSesion);
  }, []);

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
