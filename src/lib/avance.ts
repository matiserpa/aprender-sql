import type { Modulo } from '../contenido/tipos';
import type { Progreso } from './progreso';

/** Nota mínima para aprobar un parcial (sobre 10). */
export const NOTA_APROBACION = 7;

export const ejercicioResuelto = (p: Progreso, id: string) => p.ejercicios[id]?.resuelto === true;

export function parcialAprobado(p: Progreso, modulo: Modulo): boolean {
  return p.parciales[modulo.id]?.aprobado === true;
}

export function moduloCompleto(p: Progreso, modulo: Modulo): boolean {
  return modulo.ejercicios.every((e) => ejercicioResuelto(p, e.id)) && parcialAprobado(p, modulo);
}

/** Un módulo se abre cuando el anterior está completo (ejercicios + parcial aprobado). */
export function moduloAbierto(p: Progreso, modulos: Modulo[], indice: number): boolean {
  const m = modulos[indice];
  if (!m?.disponible) return false;
  if (indice === 0) return true;
  const anterior = modulos[indice - 1];
  return anterior ? moduloCompleto(p, anterior) : false;
}

/** Los ejercicios van en orden: cada uno se abre al resolver el anterior. */
export function ejercicioAbierto(p: Progreso, modulo: Modulo, indice: number): boolean {
  if (indice === 0) return true;
  const anterior = modulo.ejercicios[indice - 1];
  return anterior
    ? ejercicioResuelto(p, anterior.id) || ejercicioResuelto(p, modulo.ejercicios[indice]?.id ?? '')
    : false;
}

export function parcialAbierto(p: Progreso, modulo: Modulo): boolean {
  return modulo.ejercicios.every((e) => ejercicioResuelto(p, e.id));
}

export function resueltosDe(p: Progreso, modulo: Modulo): number {
  return modulo.ejercicios.filter((e) => ejercicioResuelto(p, e.id)).length;
}

/** El próximo paso sugerido: primer ejercicio sin resolver, o el parcial, del primer módulo abierto sin completar. */
export function siguientePaso(
  p: Progreso,
  modulos: Modulo[],
):
  | { tipo: 'ejercicio'; modulo: Modulo; indice: number }
  | { tipo: 'parcial'; modulo: Modulo }
  | null {
  for (let i = 0; i < modulos.length; i++) {
    const m = modulos[i];
    if (!m || !moduloAbierto(p, modulos, i)) continue;
    if (moduloCompleto(p, m)) continue;
    const indice = m.ejercicios.findIndex((e) => !ejercicioResuelto(p, e.id));
    if (indice >= 0) return { tipo: 'ejercicio', modulo: m, indice };
    return { tipo: 'parcial', modulo: m };
  }
  return null;
}

export function notaParcial(aciertos: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((aciertos / total) * 100) / 10;
}
