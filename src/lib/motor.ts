import type { Database, SqlJsStatic, SqlValue } from 'sql.js';
import type { Base } from '../contenido/tipos';

export type Valor = SqlValue;

export interface Resultado {
  columnas: string[];
  filas: Valor[][];
}

export type Ejecucion =
  | {
      ok: true;
      resultado: Resultado | null;
      cambios: number;
      /** Cuántas consultas devolvieron una tabla. Se muestra solo la última. */
      tablas?: number;
    }
  | { ok: false; error: string };

const plantillas = new WeakMap<SqlJsStatic, Map<string, Uint8Array>>();

/**
 * Devuelve una base nueva y limpia. La primera vez se arma con el SQL de la base y se guarda
 * una copia binaria: las siguientes se crean al instante. Cada ejecución parte de cero,
 * así un DELETE de un ejercicio nunca afecta al siguiente.
 */
export function abrirBase(SQL: SqlJsStatic, base: Base): Database {
  let porMotor = plantillas.get(SQL);
  if (!porMotor) {
    porMotor = new Map();
    plantillas.set(SQL, porMotor);
  }
  let bytes = porMotor.get(base.id);
  if (!bytes) {
    const db = new SQL.Database();
    db.exec(base.sql);
    bytes = db.export();
    db.close();
    porMotor.set(base.id, bytes);
  }
  return new SQL.Database(bytes);
}

/** Ejecuta una o varias sentencias y devuelve el resultado de la última que trajo filas. */
export function ejecutar(db: Database, sql: string): Ejecucion {
  try {
    const resultados = db.exec(sql);
    const cambios = db.getRowsModified();
    const ultimo = resultados[resultados.length - 1];
    return {
      ok: true,
      resultado: ultimo ? { columnas: ultimo.columns, filas: ultimo.values } : null,
      cambios,
      tablas: resultados.length,
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export interface Columna {
  nombre: string;
  tipo: string;
  clavePrimaria: boolean;
  referencia?: string;
}

export interface Tabla {
  nombre: string;
  columnas: Columna[];
  filas: number;
}

/** Lee el esquema real de la base (tablas, columnas, tipos y claves). */
export function leerEsquema(db: Database): Tabla[] {
  const tablas = db.exec(
    "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
  );
  const nombres = (tablas[0]?.values ?? []).map((f) => String(f[0]));
  return nombres.map((nombre) => {
    const info = db.exec(`PRAGMA table_info("${nombre}")`)[0];
    const fks = db.exec(`PRAGMA foreign_key_list("${nombre}")`)[0];
    const refs = new Map<string, string>();
    for (const f of fks?.values ?? []) refs.set(String(f[3]), `${String(f[2])}.${String(f[4])}`);
    const columnas: Columna[] = (info?.values ?? []).map((f) => {
      const col: Columna = {
        nombre: String(f[1]),
        tipo: String(f[2]),
        clavePrimaria: Number(f[5]) > 0,
      };
      const ref = refs.get(String(f[1]));
      if (ref) col.referencia = ref;
      return col;
    });
    const cuenta = db.exec(`SELECT COUNT(*) FROM "${nombre}"`)[0]?.values[0]?.[0];
    return { nombre, columnas, filas: Number(cuenta ?? 0) };
  });
}

/** Corre la consulta del usuario sobre una base limpia (y la de verificación, si hay). */
export function correrSobreBaseLimpia(
  SQL: SqlJsStatic,
  base: Base,
  sql: string,
  verificar?: string,
): Ejecucion {
  const db = abrirBase(SQL, base);
  try {
    const r = ejecutar(db, sql);
    if (!r.ok || !verificar) return r;
    const v = ejecutar(db, verificar);
    return v.ok ? { ok: true, resultado: v.resultado, cambios: r.cambios } : v;
  } finally {
    db.close();
  }
}
