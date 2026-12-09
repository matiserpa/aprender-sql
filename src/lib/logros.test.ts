import { describe, expect, it } from 'vitest';
import { curso } from '../contenido/es';
import { calcularLogros, cursoTerminado } from './logros';
import { progresoNuevo, type Progreso } from './progreso';

const logrados = (p: Progreso) =>
  calcularLogros(p, curso)
    .filter((l) => l.logrado)
    .map((l) => l.id);

const resolver = (p: Progreso, id: string, pistas = 0) => {
  p.ejercicios[id] = {
    resuelto: true,
    intentos: 1,
    pistas,
    vioSolucion: false,
    ultimo: '2026-12-09',
  };
};

describe('logros', () => {
  it('un progreso nuevo no tiene ninguno', () => {
    expect(logrados(progresoNuevo())).toEqual([]);
  });
  it('la primera consulta y la racha se reconocen', () => {
    const p = progresoNuevo();
    resolver(p, curso.modulos[0]!.ejercicios[0]!.id);
    p.racha.mejor = 3;
    expect(logrados(p)).toEqual(['primera', 'racha3']);
  });
  it('10 ejercicios sin pistas dan la insignia; con pistas no cuentan', () => {
    const p = progresoNuevo();
    curso.modulos[0]!.ejercicios.slice(0, 9).forEach((e) => resolver(p, e.id));
    resolver(p, curso.modulos[0]!.ejercicios[9]!.id, 1);
    expect(logrados(p)).not.toContain('sinAyuda');
    resolver(p, curso.modulos[0]!.ejercicios[10]!.id);
    expect(logrados(p)).toContain('sinAyuda');
  });
  it('el curso terminado pide todos los módulos completos', () => {
    const p = progresoNuevo();
    for (const m of curso.modulos) {
      m.ejercicios.forEach((e) => resolver(p, e.id));
      p.parciales[m.id] = { nota: 9, mejor: 9, aprobado: true, fecha: '2026-12-09' };
    }
    expect(cursoTerminado(p, curso)).toBe(true);
    expect(logrados(p)).toEqual(expect.arrayContaining(['parcial', 'mitad', 'final']));
    delete p.parciales[curso.modulos.at(-1)!.id];
    expect(cursoTerminado(p, curso)).toBe(false);
  });
});
