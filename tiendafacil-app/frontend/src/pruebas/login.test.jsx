// Pruebas de la pantalla de inicio de sesión
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PaginaLogin from '../paginas/PaginaLogin.jsx';

// Se reemplaza el contexto de autenticación por uno simulado
const iniciarSesion = vi.fn();
vi.mock('../contexto/AuthContext.jsx', () => ({ useAuth: () => ({ usuario: null, iniciarSesion }) }));

afterEach(() => { cleanup(); iniciarSesion.mockReset(); });

const pantalla = () => render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><PaginaLogin /></MemoryRouter>);

describe('PaginaLogin', () => {
  it('valida el correo y la contraseña antes de enviar', () => {
    pantalla();
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByText(/Escribe un correo válido/)).toBeTruthy();
    expect(screen.getByText(/al menos 8 caracteres/)).toBeTruthy();
    expect(iniciarSesion).not.toHaveBeenCalled();
  });
  it('envía el correo y la contraseña al servicio', async () => {
    iniciarSesion.mockResolvedValue({ rol: 'administrador' });
    pantalla();
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'admin@tiendafacil.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Admin1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    await waitFor(() => expect(iniciarSesion).toHaveBeenCalledWith('admin@tiendafacil.com', 'Admin1234'));
  });
  it('muestra el error que devuelve la API', async () => {
    iniciarSesion.mockRejectedValue(new Error('Error en la autenticación: correo o contraseña incorrectos.'));
    pantalla();
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'admin@tiendafacil.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'otraclave1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
