/**
 * Traduce los errores de SQLite a un código y datos simples. La interfaz arma el mensaje
 * en el idioma elegido y sugiere el nombre más parecido cuando hay un error de tipeo.
 */
export type CodigoError =
  | 'vacia'
  | 'columna'
  | 'tabla'
  | 'sintaxis'
  | 'incompleta'
  | 'ambigua'
  | 'funcion'
  | 'agregado'
  | 'unico'
  | 'no-nulo'
  | 'clave-foranea'
  | 'otro';

export interface ErrorTraducido {
  codigo: CodigoError;
  /** El nombre o la palabra que causó el error, si SQLite lo informa. */
  detalle?: string;
  /** El nombre correcto más parecido, si hay uno cerca. */
  sugerencia?: string;
  /** El mensaje original de SQLite, para quien quiera verlo. */
  original: string;
}

export const PALABRAS_CLAVE = [
  'SELECT',
  'FROM',
  'WHERE',
  'AND',
  'OR',
  'NOT',
  'IN',
  'BETWEEN',
  'LIKE',
  'IS',
  'NULL',
  'ORDER',
  'BY',
  'ASC',
  'DESC',
  'LIMIT',
  'OFFSET',
  'DISTINCT',
  'AS',
  'GROUP',
  'HAVING',
  'JOIN',
  'INNER',
  'LEFT',
  'ON',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'COUNT',
  'SUM',
  'AVG',
  'MIN',
  'MAX',
];

/** Distancia de edición (Levenshtein): cuántas letras hay que cambiar para pasar de a a b. */
export function distancia(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  let previa = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const actual = [i];
    for (let j = 1; j <= y.length; j++) {
      const costo = x[i - 1] === y[j - 1] ? 0 : 1;
      actual[j] = Math.min(
        (previa[j] ?? 0) + 1,
        (actual[j - 1] ?? 0) + 1,
        (previa[j - 1] ?? 0) + costo,
      );
    }
    previa = actual;
  }
  return previa[y.length] ?? 0;
}

export function masParecido(palabra: string, candidatos: string[]): string | undefined {
  const limite = Math.max(1, Math.floor(palabra.length / 3));
  let mejor: string | undefined;
  let mejorD = Infinity;
  for (const c of candidatos) {
    const d = distancia(palabra, c);
    if (d > 0 && d <= limite && d < mejorD) {
      mejor = c;
      mejorD = d;
    }
  }
  return mejor;
}

export interface Nombres {
  tablas: string[];
  columnas: string[];
}

export function traducirError(original: string, nombres: Nombres): ErrorTraducido {
  const m = (re: RegExp) => original.match(re)?.[1];
  let detalle: string | undefined;

  if ((detalle = m(/no such column: "?([^"\s]+)"?/i))) {
    const sinPrefijo = detalle.includes('.') ? (detalle.split('.').pop() ?? detalle) : detalle;
    const sugerencia = masParecido(sinPrefijo, nombres.columnas);
    return { codigo: 'columna', detalle, ...(sugerencia ? { sugerencia } : {}), original };
  }
  if ((detalle = m(/no such table: (?:main\.)?"?([^"\s]+)"?/i))) {
    const sugerencia = masParecido(detalle, nombres.tablas);
    return { codigo: 'tabla', detalle, ...(sugerencia ? { sugerencia } : {}), original };
  }
  if ((detalle = m(/near "([^"]+)": syntax error/i))) {
    const sugerencia = masParecido(detalle, PALABRAS_CLAVE);
    return { codigo: 'sintaxis', detalle, ...(sugerencia ? { sugerencia } : {}), original };
  }
  if (/incomplete input/i.test(original)) return { codigo: 'incompleta', original };
  if ((detalle = m(/ambiguous column name: (\S+)/i)))
    return { codigo: 'ambigua', detalle, original };
  if ((detalle = m(/no such function: (\S+)/i))) {
    const sugerencia = masParecido(detalle, PALABRAS_CLAVE);
    return { codigo: 'funcion', detalle, ...(sugerencia ? { sugerencia } : {}), original };
  }
  if (/misuse of aggregate/i.test(original)) return { codigo: 'agregado', original };
  if ((detalle = m(/UNIQUE constraint failed: (\S+)/i)))
    return { codigo: 'unico', detalle, original };
  if ((detalle = m(/NOT NULL constraint failed: (\S+)/i)))
    return { codigo: 'no-nulo', detalle, original };
  if (/FOREIGN KEY constraint failed/i.test(original)) return { codigo: 'clave-foranea', original };
  return { codigo: 'otro', original };
}
