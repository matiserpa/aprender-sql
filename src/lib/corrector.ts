import type { Resultado, Valor } from './motor';

export interface OpcionesCorreccion {
  /** Las filas tienen que venir en el mismo orden que la solución. */
  ordenImporta?: boolean;
  /** Los nombres de las columnas tienen que coincidir (sin importar mayúsculas). */
  nombresImportan?: boolean;
}

/**
 * El corrector compara RESULTADOS, no texto: acepta cualquier consulta que devuelva lo mismo
 * que la solución. Devuelve un código y datos; la interfaz arma el mensaje en el idioma elegido.
 */
export type Veredicto =
  | { correcto: true }
  | { correcto: false; motivo: 'sin-resultado' }
  | { correcto: false; motivo: 'columnas'; tiene: number; esperadas: number }
  | { correcto: false; motivo: 'nombres'; tiene: string[]; esperados: string[] }
  | { correcto: false; motivo: 'orden-columnas'; esperados: string[] }
  | { correcto: false; motivo: 'filas'; tiene: number; esperadas: number }
  | { correcto: false; motivo: 'orden' }
  | { correcto: false; motivo: 'valores' };

/** Normaliza un valor para comparar: 5 y 5.0 son iguales, y los decimales se redondean. */
export function normalizar(v: Valor): string {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') {
    const r = Math.round(v * 1e6) / 1e6;
    return `n:${Object.is(r, -0) ? 0 : r}`;
  }
  if (v instanceof Uint8Array) return `b:${Array.from(v).join(',')}`;
  return `s:${v}`;
}

const clave = (fila: Valor[]): string => JSON.stringify(fila.map(normalizar));

function mismasFilas(a: Valor[][], b: Valor[][], ordenImporta: boolean): boolean {
  if (a.length !== b.length) return false;
  const ka = a.map(clave);
  const kb = b.map(clave);
  if (ordenImporta) return ka.every((k, i) => k === kb[i]);
  ka.sort();
  kb.sort();
  return ka.every((k, i) => k === kb[i]);
}

/** Reordena las columnas del usuario según los nombres esperados, si coinciden como conjunto. */
function reordenarPorNombre(usuario: Resultado, esperados: string[]): Valor[][] | null {
  const nombres = usuario.columnas.map((c) => c.toLowerCase());
  const indices = esperados.map((n) => nombres.indexOf(n.toLowerCase()));
  if (indices.some((i) => i < 0) || new Set(indices).size !== indices.length) return null;
  return usuario.filas.map((f) => indices.map((i) => f[i] ?? null));
}

export function corregir(
  usuario: Resultado | null,
  esperado: Resultado | null,
  opciones: OpcionesCorreccion = {},
): Veredicto {
  const ordenImporta = opciones.ordenImporta ?? false;
  const esp: Resultado = esperado ?? { columnas: [], filas: [] };
  if (!usuario) {
    return esp.columnas.length === 0
      ? { correcto: true }
      : { correcto: false, motivo: 'sin-resultado' };
  }
  if (usuario.columnas.length !== esp.columnas.length) {
    return {
      correcto: false,
      motivo: 'columnas',
      tiene: usuario.columnas.length,
      esperadas: esp.columnas.length,
    };
  }
  if (opciones.nombresImportan) {
    const iguales = usuario.columnas.every(
      (c, i) => c.toLowerCase() === (esp.columnas[i] ?? '').toLowerCase(),
    );
    if (!iguales) {
      const reordenadas = reordenarPorNombre(usuario, esp.columnas);
      if (reordenadas)
        return { correcto: false, motivo: 'orden-columnas', esperados: esp.columnas };
      return {
        correcto: false,
        motivo: 'nombres',
        tiene: usuario.columnas,
        esperados: esp.columnas,
      };
    }
  }
  if (mismasFilas(usuario.filas, esp.filas, ordenImporta)) return { correcto: true };

  const reordenadas = reordenarPorNombre(usuario, esp.columnas);
  if (reordenadas && mismasFilas(reordenadas, esp.filas, ordenImporta)) {
    return { correcto: false, motivo: 'orden-columnas', esperados: esp.columnas };
  }
  if (usuario.filas.length !== esp.filas.length) {
    return {
      correcto: false,
      motivo: 'filas',
      tiene: usuario.filas.length,
      esperadas: esp.filas.length,
    };
  }
  if (ordenImporta && mismasFilas(usuario.filas, esp.filas, false)) {
    return { correcto: false, motivo: 'orden' };
  }
  return { correcto: false, motivo: 'valores' };
}

export type MarcaFila = 'sobra' | 'falta' | null;

export interface Comparacion {
  /** Una marca por fila del usuario: 'sobra' si no está en el resultado esperado. */
  usuario: MarcaFila[];
  /** Una marca por fila esperada: 'falta' si el usuario no la devolvió. */
  esperado: MarcaFila[];
  sobran: number;
  faltan: number;
}

/**
 * Compara fila por fila sin importar el orden (cada fila cuenta una vez, como un multiconjunto).
 * Devuelve null si las columnas no coinciden en cantidad: ahí comparar filas no tiene sentido.
 */
export function compararFilas(usuario: Resultado, esperado: Resultado): Comparacion | null {
  if (usuario.columnas.length !== esperado.columnas.length) return null;
  const filasUsuario = reordenarPorNombre(usuario, esperado.columnas) ?? usuario.filas;
  const disponibles = new Map<string, number[]>();
  esperado.filas.forEach((f, i) => {
    const k = clave(f);
    const lista = disponibles.get(k);
    if (lista) lista.push(i);
    else disponibles.set(k, [i]);
  });
  const marcasEsperado: MarcaFila[] = esperado.filas.map(() => 'falta');
  const marcasUsuario: MarcaFila[] = filasUsuario.map((f) => {
    const i = disponibles.get(clave(f))?.shift();
    if (i === undefined) return 'sobra';
    marcasEsperado[i] = null;
    return null;
  });
  return {
    usuario: marcasUsuario,
    esperado: marcasEsperado,
    sobran: marcasUsuario.filter(Boolean).length,
    faltan: marcasEsperado.filter(Boolean).length,
  };
}
