// Pruebas unitarias de las funciones de formato
import { describe, expect, it } from 'vitest';
import { fechaCorta, fechaISO, formatearPesos, totalVenta } from '../utilidades/formato.js';

describe('utilidades de formato', () => {
  it('formatea pesos colombianos con separador de miles', () => {
    expect(formatearPesos(2500)).toBe('$ 2.500');
    expect(formatearPesos(1234567)).toBe('$ 1.234.567');
  });
  it('usa cero cuando el valor no es un número', () => {
    expect(formatearPesos(undefined)).toBe('$ 0');
  });
  it('devuelve la fecha local en formato AAAA-MM-DD', () => {
    expect(fechaISO(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('convierte la fecha a formato corto', () => {
    expect(fechaCorta('2026-12-07')).toBe('07/12/2026');
  });
  it('calcula el total de una venta', () => {
    expect(totalVenta({ items: [{ cantidad: 2, precio: 2500 }, { cantidad: 1, precio: 4000 }] })).toBe(9000);
  });
});
