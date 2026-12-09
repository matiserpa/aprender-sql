import { sumarDias, type Dia } from './fecha';

/**
 * Repaso espaciado con cajas (sistema Leitner), igual que en Pontexo: un ejercicio fallado
 * vuelve al día siguiente; cada acierto lo pasa a una caja con más días de espera.
 * Después de la última caja, el ejercicio se da por dominado y sale del repaso.
 */
export const CAJAS = [1, 3, 7, 21, 60] as const;

export interface Tarjeta {
  caja: number;
  proxima: Dia;
}

export type EstadoRepaso = Record<string, Tarjeta>;

export function registrarFallo(estado: EstadoRepaso, id: string, dia: Dia): EstadoRepaso {
  return { ...estado, [id]: { caja: 0, proxima: sumarDias(dia, CAJAS[0]) } };
}

export function registrarAcierto(estado: EstadoRepaso, id: string, dia: Dia): EstadoRepaso {
  const actual = estado[id];
  if (!actual) return estado;
  const caja = actual.caja + 1;
  const copia = { ...estado };
  if (caja >= CAJAS.length) {
    delete copia[id];
    return copia;
  }
  copia[id] = { caja, proxima: sumarDias(dia, CAJAS[caja] ?? 60) };
  return copia;
}

export function pendientes(estado: EstadoRepaso, dia: Dia): string[] {
  return Object.entries(estado)
    .filter(([, t]) => t.proxima <= dia)
    .sort((a, b) => a[1].proxima.localeCompare(b[1].proxima) || a[0].localeCompare(b[0]))
    .map(([id]) => id);
}
