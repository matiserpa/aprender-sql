/**
 * Borradores: lo que escribiste en cada editor, para no perderlo al salir o recargar.
 * Se guardan solo en este navegador, aparte del progreso, y no se envían a ningún lado.
 */
const CLAVE = 'aprender-sql:borradores';
const MAXIMO = 300;

type Mapa = Record<string, { codigo: string; base?: string; t: number }>;

function leerTodo(): Mapa {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Mapa) : {};
  } catch {
    return {};
  }
}

export function leerBorrador(id: string): { codigo: string; base?: string } | null {
  const b = leerTodo()[id];
  return b && typeof b.codigo === 'string' ? b : null;
}

export function guardarBorrador(id: string, codigo: string, base?: string) {
  try {
    const todo = leerTodo();
    todo[id] = { codigo, ...(base ? { base } : {}), t: Date.now() };
    // Se queda con los más recientes para no crecer sin límite.
    const ids = Object.keys(todo).sort((a, b) => todo[b]!.t - todo[a]!.t);
    for (const viejo of ids.slice(MAXIMO)) delete todo[viejo];
    localStorage.setItem(CLAVE, JSON.stringify(todo));
  } catch {
    // Sin almacenamiento (modo privado estricto): el editor sigue andando igual.
  }
}

export function borrarBorradores() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada */
  }
}
