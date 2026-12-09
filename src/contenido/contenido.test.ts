/**
 * Prueba de contenido: ejecuta la solución de CADA ejercicio contra su base y confirma que el
 * corrector la aprueba. Así ningún ejercicio queda roto al sumar o editar contenido.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { curso } from './es';
import { evaluar } from '../lib/evaluar';
import { correrSobreBaseLimpia } from '../lib/motor';
import { es } from '../i18n/es';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs();
});

const disponibles = curso.modulos.filter((m) => m.disponible);
const todos = disponibles.flatMap((m) => [...m.ejercicios, ...m.parcial]);

describe('contenido del curso', () => {
  it.each(todos.map((e) => [e.id, e] as const))(
    'la solución de %s aprueba y devuelve filas',
    (_id, e) => {
      const r = evaluar(SQL, curso.bases[e.base], e, e.solucion);
      expect(r.tipo).toBe('corregido');
      if (r.tipo === 'corregido') {
        expect(r.veredicto).toEqual({ correcto: true });
        expect(r.esperado?.filas.length ?? 0).toBeGreaterThan(0);
      }
    },
  );

  it('un SELECT * no aprueba ejercicios que piden columnas puntuales', () => {
    for (const e of todos) {
      if (/^SELECT \*/i.test(e.solucion.trim())) continue;
      const tabla = e.solucion.match(/FROM\s+(\w+)/i)?.[1];
      const r = evaluar(SQL, curso.bases[e.base], e, `SELECT * FROM ${tabla};`);
      expect(r.tipo === 'corregido' && r.veredicto.correcto, e.id).toBe(false);
    }
  });

  it('los ids de ejercicios son únicos', () => {
    const ids = curso.modulos.flatMap((m) => [...m.ejercicios, ...m.parcial].map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(disponibles.map((m) => [m.id, m] as const))(
    '%s tiene entre 8 y 12 ejercicios, teoría y parcial',
    (_id, m) => {
      expect(m.ejercicios.length).toBeGreaterThanOrEqual(8);
      expect(m.ejercicios.length).toBeLessThanOrEqual(12);
      expect(m.parcial.length).toBeGreaterThanOrEqual(5);
      expect(m.teoria.length).toBeGreaterThan(0);
      expect(m.objetivos.length).toBeLessThanOrEqual(4);
    },
  );

  it('cada ejercicio de práctica tiene sus dos pistas', () => {
    for (const m of disponibles)
      for (const e of m.ejercicios) {
        expect(e.pistas[0].trim(), e.id).not.toBe('');
        expect(e.pistas[1].trim(), e.id).not.toBe('');
      }
  });

  it('cada módulo y término del glosario cita una fuente oficial que existe', () => {
    for (const m of disponibles) {
      expect(m.fuentes.length, m.id).toBeGreaterThan(0);
      for (const f of m.fuentes) expect(curso.fuentes[f], `${m.id}: ${f}`).toBeDefined();
    }
    for (const g of curso.glosario) expect(curso.fuentes[g.fuente], g.termino).toBeDefined();
    for (const f of Object.values(curso.fuentes))
      expect(f.url).toMatch(/^https:\/\/(www\.)?(sqlite|postgresql)\.org\//);
  });

  it('los ejemplos de la teoría se ejecutan sin errores', () => {
    for (const m of disponibles)
      for (const s of m.teoria)
        if (s.ejemplo)
          expect(
            correrSobreBaseLimpia(SQL, curso.bases[s.ejemplo.base], s.ejemplo.sql).ok,
            s.titulo,
          ).toBe(true);
  });

  it('las bases de práctica usan solo correos de un dominio reservado (example.com)', () => {
    for (const b of Object.values(curso.bases)) {
      for (const c of b.sql.match(/[\w.]+@[\w.]+/g) ?? [])
        expect(c, b.id).toMatch(/@example\.com$/);
    }
  });

  it('los textos de la interfaz y del curso usan tú, sin voseo', () => {
    const voseo =
      /\b(tenés|querés|podés|sabés|escribí|elegí|probá|mirá|aprobá|resolvé|empezá|usá|fijate|sumá)\b/i;
    for (const [clave, texto] of Object.entries(es)) expect(texto, clave).not.toMatch(voseo);
    expect(JSON.stringify(curso.modulos)).not.toMatch(voseo);
  });
});
