import { describe, expect, it } from 'vitest';
import { archivoEjercicio, carpetaModulo, slug } from './archivos';
import { curso } from '../contenido/es';

describe('nombres de archivo de la interfaz', () => {
  it('quita tildes, espacios y signos', () => {
    expect(slug('¿Qué es una base de datos?')).toBe('que_es_una_base_de_datos');
  });
  it('numera los ejercicios con dos cifras', () => {
    const e = curso.modulos[0]!.ejercicios[0]!;
    expect(archivoEjercicio(e, 0)).toBe('01_mira_toda_la_tabla.sql');
  });
  it('arma la carpeta del módulo', () => {
    expect(carpetaModulo(curso.modulos[0]!)).toBe('m1_primeros_pasos');
  });
  it('no repite nombres de archivo dentro de un módulo', () => {
    for (const m of curso.modulos) {
      const nombres = m.ejercicios.map(archivoEjercicio);
      expect(new Set(nombres).size).toBe(nombres.length);
    }
  });
});
