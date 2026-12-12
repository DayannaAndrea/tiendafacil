// Inicio de sesión con validación de correo y contraseña
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexto/AuthContext.jsx';

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LONGITUD_MINIMA_CLAVE = 8;

export default function PaginaLogin() {
  const { usuario, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  function validar() {
    const nuevosErrores = {};
    if (!PATRON_CORREO.test(correo.trim())) nuevosErrores.correo = 'Escribe un correo válido, por ejemplo usuario@correo.com.';
    if (clave.length < LONGITUD_MINIMA_CLAVE) nuevosErrores.clave = `La contraseña debe tener al menos ${LONGITUD_MINIMA_CLAVE} caracteres.`;
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    if (!validar()) return;
    setEnviando(true);
    try {
      await iniciarSesion(correo, clave);
      navegar('/');
    } catch (error) {
      setErrores({ general: error.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="tf-login d-flex align-items-center justify-content-center p-3">
      <form className="tf-tarjeta-login" onSubmit={manejarEnvio} noValidate>
        <div className="tf-login-cabecera"><img src="/logo.svg" alt="" width="36" height="36" /> TiendaFácil</div>
        <div className="p-4">
          <h1 className="h4 fw-bold mb-1">Iniciar sesión</h1>
          <p className="text-secondary small mb-4">Ingresa para gestionar el inventario y las ventas.</p>

          <label htmlFor="correo" className="form-label small fw-bold">Correo electrónico</label>
          <input id="correo" type="email" className={`form-control ${errores.correo ? 'is-invalid' : ''}`}
                 value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" />
          <div className="invalid-feedback">{errores.correo}</div>

          <label htmlFor="clave" className="form-label small fw-bold mt-3">Contraseña</label>
          <div className="input-group has-validation">
            <input id="clave" type={verClave ? 'text' : 'password'} className={`form-control ${errores.clave ? 'is-invalid' : ''}`}
                   value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" />
            <button type="button" className="btn btn-outline-secondary" onClick={() => setVerClave(!verClave)}
                    aria-pressed={verClave}>{verClave ? 'Ocultar' : 'Mostrar'}</button>
            <div className="invalid-feedback">{errores.clave}</div>
          </div>

          {errores.general && <div className="alert alert-danger small mt-3 mb-0" role="alert">{errores.general}</div>}

          <button type="submit" className="btn btn-primary w-100 mt-4 py-2" disabled={enviando}>
            {enviando ? 'Ingresando...' : 'Ingresar'}
          </button>
          <p className="small text-secondary text-center mt-3 mb-0">
            Usuarios de prueba: <strong>admin@tiendafacil.com</strong> (Admin1234) · <strong>vendedor@tiendafacil.com</strong> (Vendedor1234)
          </p>
        </div>
      </form>
    </main>
  );
}
