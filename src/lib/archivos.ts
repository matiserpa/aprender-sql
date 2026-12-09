import type { Ejercicio, Modulo } from '../contenido/tipos';

/** Convierte un título en un nombre de archivo: "Mira toda la tabla" → "mira_toda_la_tabla". */
export function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/** Nombre de "archivo" que la interfaz muestra para cada ejercicio, como en un editor de código. */
export const archivoEjercicio = (e: Ejercicio, indice: number) =>
  `${String(indice + 1).padStart(2, '0')}_${slug(e.titulo)}.sql`;

export const carpetaModulo = (m: Modulo) => `m${m.numero}_${slug(m.titulo)}`;
