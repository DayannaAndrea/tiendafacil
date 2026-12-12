// Pruebas de los componentes reutilizables
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import TablaDatos from '../componentes/TablaDatos.jsx';
import CampoFormulario from '../componentes/CampoFormulario.jsx';
import ModalConfirmacion from '../componentes/ModalConfirmacion.jsx';
import TarjetaIndicador from '../componentes/TarjetaIndicador.jsx';
import { completarDias } from '../paginas/PaginaReportes.jsx';

afterEach(cleanup);

describe('TablaDatos', () => {
  const columnas = [{ titulo: 'Código', campo: 'codigo' }, { titulo: 'Precio', render: (f) => `$ ${f.precio}` }];
  it('muestra una fila por cada registro', () => {
    render(<TablaDatos columnas={columnas} filas={[{ codigo: 'A1', precio: 10 }, { codigo: 'B2', precio: 20 }]} claveFila="codigo" />);
    expect(screen.getAllByRole('row')).toHaveLength(3); // encabezado + 2 filas
    expect(screen.getByText('$ 20')).toBeTruthy();
  });
  it('muestra el mensaje cuando no hay datos', () => {
    render(<TablaDatos columnas={columnas} filas={[]} claveFila="codigo" mensajeVacio="Sin productos" />);
    expect(screen.getByText('Sin productos')).toBeTruthy();
  });
});

describe('CampoFormulario', () => {
  it('asocia la etiqueta con el campo y muestra el error', () => {
    render(<CampoFormulario etiqueta="Nombre" nombre="nombre" valor="" alCambiar={() => {}} error="Obligatorio" obligatorio />);
    expect(screen.getByLabelText(/Nombre/).className).toContain('is-invalid');
    expect(screen.getByText('Obligatorio')).toBeTruthy();
  });
});

describe('ModalConfirmacion', () => {
  it('no se muestra si está cerrado', () => {
    const { container } = render(<ModalConfirmacion abierto={false} titulo="Eliminar" mensaje="¿Seguro?" />);
    expect(container.innerHTML).toBe('');
  });
  it('ejecuta las acciones de confirmar y cancelar', () => {
    const alConfirmar = vi.fn();
    const alCancelar = vi.fn();
    render(<ModalConfirmacion abierto titulo="Eliminar producto" mensaje="¿Seguro?" alConfirmar={alConfirmar} alCancelar={alCancelar} />);
    fireEvent.click(screen.getByText('Eliminar'));
    fireEvent.click(screen.getByText('Cancelar'));
    expect(alConfirmar).toHaveBeenCalledOnce();
    expect(alCancelar).toHaveBeenCalledOnce();
  });
});

describe('TarjetaIndicador', () => {
  it('muestra el título y el valor', () => {
    render(<TarjetaIndicador titulo="Ventas de hoy" valor="$ 9.000" />);
    expect(screen.getByText('Ventas de hoy')).toBeTruthy();
    expect(screen.getByText('$ 9.000')).toBeTruthy();
  });
});

describe('completarDias (reportes)', () => {
  it('rellena con cero los días sin ventas', () => {
    const dias = completarDias('2026-12-01', '2026-12-03', [{ dia: '2026-12-02', total: 5000 }]);
    expect(dias.map((d) => d.total)).toEqual([0, 5000, 0]);
  });
});
