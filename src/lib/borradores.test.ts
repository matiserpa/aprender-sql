// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { borrarBorradores, guardarBorrador, leerBorrador } from './borradores';

describe('borradores', () => {
  beforeEach(() => localStorage.clear());
  it('guarda y lee por ejercicio', () => {
    guardarBorrador('m1-e01', 'SELECT 1');
    expect(leerBorrador('m1-e01')?.codigo).toBe('SELECT 1');
    expect(leerBorrador('m1-e02')).toBeNull();
  });
  it('la práctica libre recuerda también la base', () => {
    guardarBorrador('libre', 'SELECT 2', 'torneo');
    expect(leerBorrador('libre')).toMatchObject({ codigo: 'SELECT 2', base: 'torneo' });
  });
  it('un dato roto no rompe nada', () => {
    localStorage.setItem('aprender-sql:borradores', '{roto');
    expect(leerBorrador('x')).toBeNull();
    guardarBorrador('x', 'SELECT 3');
    expect(leerBorrador('x')?.codigo).toBe('SELECT 3');
  });
  it('se pueden borrar todos', () => {
    guardarBorrador('a', '1');
    borrarBorradores();
    expect(leerBorrador('a')).toBeNull();
  });
});
