import { es, type Clave, type Textos } from './es';

export type { Clave };

/** Idiomas disponibles. Para sumar uno: crear el archivo de textos y agregarlo acá. */
const idiomas: Record<string, Textos> = { es };
let actual: Textos = es;

export function usarIdioma(codigo: string): void {
  actual = idiomas[codigo] ?? es;
}

/** Devuelve el texto de la clave, reemplazando {variables}. */
export function t(clave: Clave, vars: Record<string, string | number> = {}): string {
  return actual[clave].replace(/\{(\w+)\}/g, (_, k: string) =>
    k in vars ? String(vars[k]) : `{${k}}`,
  );
}

/** Formatea notas con coma decimal, como se usa en español. */
export function formatoNota(n: number): string {
  return n.toLocaleString('es', { maximumFractionDigits: 1 });
}
