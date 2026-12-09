/** Resaltado mínimo de SQL para vistas de solo lectura (portada). No reemplaza al editor. */
export type Trozo = { tipo: 'k' | 'c' | 'n' | 's' | 't'; texto: string };

const CLAVES = new Set(
  (
    'select from where and or not in like is null limit order by asc desc group having count sum avg ' +
    'min max distinct join left inner on as case when then else end with insert into values update set ' +
    'delete create table between union all exists offset'
  ).split(' '),
);

const TOKEN = /(--[^\n]*)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g;

export function resaltar(sql: string): Trozo[] {
  const trozos: Trozo[] = [];
  const sumar = (tipo: Trozo['tipo'], texto: string) => {
    const ult = trozos[trozos.length - 1];
    if (ult && ult.tipo === tipo) ult.texto += texto;
    else trozos.push({ tipo, texto });
  };
  for (const m of sql.matchAll(TOKEN)) {
    if (m[1]) sumar('c', m[1]);
    else if (m[2]) sumar('s', m[2]);
    else if (m[3]) sumar('n', m[3]);
    else if (m[4]) sumar(CLAVES.has(m[4].toLowerCase()) ? 'k' : 't', m[4]);
    else sumar('t', m[0]);
  }
  return trozos;
}
