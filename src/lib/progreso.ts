import { diferenciaDias, sumarDias, type Dia } from './fecha';
import type { EstadoRepaso } from './repaso';

export const VERSION_PROGRESO = 1;
export const CLAVE_STORAGE = 'aprender-sql:progreso';

export interface EstadoEjercicio {
  resuelto: boolean;
  intentos: number;
  pistas: number;
  vioSolucion: boolean;
  ultimo: Dia;
}

export interface EstadoParcial {
  nota: number;
  mejor: number;
  aprobado: boolean;
  fecha: Dia;
}

export type Tema = 'auto' | 'claro' | 'oscuro';

export interface Progreso {
  version: number;
  ejercicios: Record<string, EstadoEjercicio>;
  parciales: Record<string, EstadoParcial>;
  repaso: EstadoRepaso;
  racha: { actual: number; mejor: number; ultimoDia: Dia | null };
  tema: Tema;
  bienvenidaVista: boolean;
  /** Medición de uso: null mientras no eligió, 'si' o 'no' después. */
  medir: 'si' | 'no' | null;
}

export function progresoNuevo(): Progreso {
  return {
    version: VERSION_PROGRESO,
    ejercicios: {},
    parciales: {},
    repaso: {},
    racha: { actual: 0, mejor: 0, ultimoDia: null },
    tema: 'oscuro',
    bienvenidaVista: false,
    medir: null,
  };
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const esDia = (v: unknown): v is Dia => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Valida y completa un progreso leído de afuera. Devuelve null si no tiene la forma esperada. */
export function validar(dato: unknown): Progreso | null {
  if (!esObjeto(dato)) return null;
  if (typeof dato.version !== 'number' || dato.version > VERSION_PROGRESO) return null;
  if (!esObjeto(dato.ejercicios) || !esObjeto(dato.parciales) || !esObjeto(dato.repaso))
    return null;
  const base = progresoNuevo();

  for (const [id, e] of Object.entries(dato.ejercicios)) {
    if (!esObjeto(e) || typeof e.resuelto !== 'boolean' || !esDia(e.ultimo)) return null;
    base.ejercicios[id] = {
      resuelto: e.resuelto,
      intentos: Number(e.intentos) || 0,
      pistas: Math.min(3, Number(e.pistas) || 0),
      vioSolucion: e.vioSolucion === true,
      ultimo: e.ultimo,
    };
  }
  for (const [id, p] of Object.entries(dato.parciales)) {
    if (!esObjeto(p) || typeof p.nota !== 'number' || !esDia(p.fecha)) return null;
    base.parciales[id] = {
      nota: p.nota,
      mejor: typeof p.mejor === 'number' ? p.mejor : p.nota,
      aprobado: p.aprobado === true,
      fecha: p.fecha,
    };
  }
  for (const [id, t] of Object.entries(dato.repaso)) {
    if (!esObjeto(t) || typeof t.caja !== 'number' || !esDia(t.proxima)) return null;
    base.repaso[id] = { caja: t.caja, proxima: t.proxima };
  }
  if (esObjeto(dato.racha)) {
    base.racha = {
      actual: Number(dato.racha.actual) || 0,
      mejor: Number(dato.racha.mejor) || 0,
      ultimoDia: esDia(dato.racha.ultimoDia) ? dato.racha.ultimoDia : null,
    };
  }
  if (dato.tema === 'claro' || dato.tema === 'oscuro' || dato.tema === 'auto')
    base.tema = dato.tema;
  base.bienvenidaVista = dato.bienvenidaVista === true;
  if (dato.medir === 'si' || dato.medir === 'no') base.medir = dato.medir;
  return base;
}

/** Lee el progreso guardado. Si no hay o está dañado, empieza de cero sin romper la app. */
export function cargar(storage: Pick<Storage, 'getItem'>): Progreso {
  try {
    const texto = storage.getItem(CLAVE_STORAGE);
    if (!texto) return progresoNuevo();
    return validar(JSON.parse(texto)) ?? progresoNuevo();
  } catch {
    return progresoNuevo();
  }
}

export function guardar(storage: Pick<Storage, 'setItem'>, progreso: Progreso): boolean {
  try {
    storage.setItem(CLAVE_STORAGE, JSON.stringify(progreso));
    return true;
  } catch {
    return false;
  }
}

export function exportar(progreso: Progreso, ahora: Date = new Date()): string {
  return JSON.stringify(
    { app: 'aprender-sql', exportado: ahora.toISOString(), ...progreso },
    null,
    2,
  );
}

export type Importacion =
  { ok: true; progreso: Progreso } | { ok: false; error: 'json' | 'app' | 'formato' };

export function importar(texto: string): Importacion {
  let dato: unknown;
  try {
    dato = JSON.parse(texto);
  } catch {
    return { ok: false, error: 'json' };
  }
  if (!esObjeto(dato) || dato.app !== 'aprender-sql') return { ok: false, error: 'app' };
  const progreso = validar(dato);
  return progreso ? { ok: true, progreso } : { ok: false, error: 'formato' };
}

/** Suma un día a la racha si hoy es el día siguiente al último con actividad. */
export function marcarActividad(progreso: Progreso, dia: Dia): Progreso {
  const { ultimoDia, actual, mejor } = progreso.racha;
  if (ultimoDia === dia) return progreso;
  const nueva = ultimoDia && diferenciaDias(ultimoDia, dia) === 1 ? actual + 1 : 1;
  return { ...progreso, racha: { actual: nueva, mejor: Math.max(mejor, nueva), ultimoDia: dia } };
}

/** La racha mostrada se corta si pasó más de un día sin practicar. */
export function rachaVigente(progreso: Progreso, dia: Dia): number {
  const { ultimoDia, actual } = progreso.racha;
  if (!ultimoDia) return 0;
  return diferenciaDias(ultimoDia, dia) <= 1 ? actual : 0;
}

/** Los últimos 7 días, de más viejo a hoy, marcando los que forman parte de la racha vigente. */
export function semanaRacha(progreso: Progreso, dia: Dia): { dia: Dia; activo: boolean }[] {
  const vigente = rachaVigente(progreso, dia);
  const fin = progreso.racha.ultimoDia;
  return Array.from({ length: 7 }, (_, k) => {
    const d = sumarDias(dia, k - 6);
    const activo =
      vigente > 0 &&
      fin !== null &&
      diferenciaDias(d, fin) >= 0 &&
      diferenciaDias(d, fin) < vigente;
    return { dia: d, activo };
  });
}
