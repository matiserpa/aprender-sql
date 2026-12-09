import type { SqlJsStatic } from 'sql.js';
import type { Base, Ejercicio } from '../contenido/tipos';
import { corregir, type Veredicto } from './corrector';
import { traducirError, type ErrorTraducido } from './errores';
import { abrirBase, correrSobreBaseLimpia, leerEsquema, type Resultado } from './motor';

export type Evaluacion =
  | { tipo: 'error'; error: ErrorTraducido }
  | {
      tipo: 'corregido';
      veredicto: Veredicto;
      usuario: Resultado | null;
      esperado: Resultado | null;
      cambios: number;
      /** Milisegundos que tardó la consulta del usuario. */
      ms: number;
    };

const nombresCache = new WeakMap<Base, { tablas: string[]; columnas: string[] }>();

export function nombresDeBase(SQL: SqlJsStatic, base: Base) {
  let n = nombresCache.get(base);
  if (!n) {
    const db = abrirBase(SQL, base);
    const esquema = leerEsquema(db);
    db.close();
    n = {
      tablas: esquema.map((t) => t.nombre),
      columnas: [...new Set(esquema.flatMap((t) => t.columnas.map((c) => c.nombre)))],
    };
    nombresCache.set(base, n);
  }
  return n;
}

/** Ejecuta la consulta del usuario y la de la solución sobre bases limpias y compara resultados. */
export function evaluar(
  SQL: SqlJsStatic,
  base: Base,
  ejercicio: Ejercicio,
  codigo: string,
): Evaluacion {
  const limpio = codigo.replace(/--.*$/gm, '').trim();
  if (!limpio) return { tipo: 'error', error: { codigo: 'vacia', original: '' } };

  const inicio = performance.now();
  const usuario = correrSobreBaseLimpia(SQL, base, codigo, ejercicio.verificar);
  const ms = performance.now() - inicio;
  if (!usuario.ok)
    return { tipo: 'error', error: traducirError(usuario.error, nombresDeBase(SQL, base)) };

  const esperado = correrSobreBaseLimpia(SQL, base, ejercicio.solucion, ejercicio.verificar);
  if (!esperado.ok) throw new Error(`La solución de ${ejercicio.id} falla: ${esperado.error}`);

  const opciones = {
    ...(ejercicio.ordenImporta !== undefined ? { ordenImporta: ejercicio.ordenImporta } : {}),
    ...(ejercicio.nombresImportan !== undefined
      ? { nombresImportan: ejercicio.nombresImportan }
      : {}),
  };
  return {
    tipo: 'corregido',
    veredicto: corregir(usuario.resultado, esperado.resultado, opciones),
    usuario: usuario.resultado,
    esperado: esperado.resultado,
    cambios: usuario.cambios,
    ms,
  };
}
