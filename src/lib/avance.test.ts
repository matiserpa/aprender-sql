import { describe, expect, it } from 'vitest';
import { curso } from '../contenido/es';
import { moduloAbierto, notaParcial, parcialAbierto, siguientePaso } from './avance';
import { progresoNuevo, type Progreso } from './progreso';

const m1 = curso.modulos[0]!;
const resolverTodo = (p: Progreso): Progreso => ({
  ...p,
  ejercicios: Object.fromEntries(
    m1.ejercicios.map((e) => [
      e.id,
      { resuelto: true, intentos: 1, pistas: 0, vioSolucion: false, ultimo: '2026-12-09' },
    ]),
  ),
});

describe('bloqueo de módulos y siguiente paso', () => {
  it('al empezar, el siguiente paso es el ejercicio 1 del módulo 1', () => {
    expect(siguientePaso(progresoNuevo(), curso.modulos)).toMatchObject({
      tipo: 'ejercicio',
      indice: 0,
    });
  });

  it('el parcial se abre al resolver todos los ejercicios', () => {
    expect(parcialAbierto(progresoNuevo(), m1)).toBe(false);
    const p = resolverTodo(progresoNuevo());
    expect(parcialAbierto(p, m1)).toBe(true);
    expect(siguientePaso(p, curso.modulos)).toMatchObject({ tipo: 'parcial' });
  });

  it('el módulo 2 sigue cerrado mientras no esté disponible', () => {
    const p = resolverTodo(progresoNuevo());
    p.parciales.m1 = { nota: 10, mejor: 10, aprobado: true, fecha: '2026-12-09' };
    expect(moduloAbierto(p, curso.modulos, 0)).toBe(true);
    expect(moduloAbierto(p, curso.modulos, 1)).toBe(curso.modulos[1]?.disponible === true);
  });

  it('calcula la nota sobre 10 con un decimal', () => {
    expect(notaParcial(4, 5)).toBe(8);
    expect(notaParcial(2, 3)).toBe(6.7);
    expect(notaParcial(0, 0)).toBe(0);
  });
});
