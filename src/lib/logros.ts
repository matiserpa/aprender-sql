import type { Curso } from '../contenido/tipos';
import { moduloCompleto } from './avance';
import type { Progreso } from './progreso';

/** Insignias: marcas de avance dentro de la app. No son títulos ni certificaciones. */
export type IdLogro =
  'primera' | 'parcial' | 'mitad' | 'final' | 'racha3' | 'racha7' | 'detective' | 'sinAyuda';

export interface Logro {
  id: IdLogro;
  grupo: 'curso' | 'habito';
  icono: string;
  logrado: boolean;
}

export function cursoTerminado(p: Progreso, curso: Curso): boolean {
  const disponibles = curso.modulos.filter((m) => m.disponible);
  return disponibles.length > 0 && disponibles.every((m) => moduloCompleto(p, m));
}

export function calcularLogros(p: Progreso, curso: Curso): Logro[] {
  const ejercicios = Object.values(p.ejercicios);
  const disponibles = curso.modulos.filter((m) => m.disponible);
  const completos = disponibles.filter((m) => moduloCompleto(p, m)).length;
  const sinAyuda = ejercicios.filter((e) => e.resuelto && e.pistas === 0 && !e.vioSolucion).length;
  const casoResuelto = curso.casos.some((c) =>
    c.pasos.every((paso) => p.ejercicios[paso.ejercicio.id]?.resuelto === true),
  );
  return [
    { id: 'primera', grupo: 'curso', icono: 'play', logrado: ejercicios.some((e) => e.resuelto) },
    {
      id: 'parcial',
      grupo: 'curso',
      icono: 'check',
      logrado: Object.values(p.parciales).some((x) => x.aprobado),
    },
    {
      id: 'mitad',
      grupo: 'curso',
      icono: 'pasos',
      logrado: completos >= Math.ceil(disponibles.length / 2) && completos > 0,
    },
    { id: 'final', grupo: 'curso', icono: 'trofeo', logrado: cursoTerminado(p, curso) },
    { id: 'racha3', grupo: 'habito', icono: 'fuego', logrado: p.racha.mejor >= 3 },
    { id: 'racha7', grupo: 'habito', icono: 'fuego', logrado: p.racha.mejor >= 7 },
    { id: 'detective', grupo: 'habito', icono: 'lupa', logrado: casoResuelto },
    { id: 'sinAyuda', grupo: 'habito', icono: 'bombilla', logrado: sinAyuda >= 10 },
  ];
}
