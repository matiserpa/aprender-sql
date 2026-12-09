import { describe, expect, it } from 'vitest';
import {
  CLAVE_STORAGE,
  cargar,
  exportar,
  guardar,
  importar,
  marcarActividad,
  progresoNuevo,
  rachaVigente,
  semanaRacha,
  validar,
} from './progreso';

function storageFalso(inicial: Record<string, string> = {}) {
  const datos = { ...inicial };
  return {
    datos,
    getItem: (k: string) => datos[k] ?? null,
    setItem: (k: string, v: string) => {
      datos[k] = v;
    },
  };
}

const conAvance = () => ({
  ...progresoNuevo(),
  ejercicios: {
    'm1-e01': { resuelto: true, intentos: 2, pistas: 1, vioSolucion: false, ultimo: '2026-12-09' },
  },
  parciales: { m1: { nota: 8, mejor: 8, aprobado: true, fecha: '2026-12-09' } },
  repaso: { 'm1-e02': { caja: 0, proxima: '2026-12-10' } },
});

describe('carga y guardado del progreso', () => {
  it('empieza de cero si no hay nada guardado', () => {
    expect(cargar(storageFalso())).toEqual(progresoNuevo());
  });

  it('guarda y vuelve a cargar lo mismo', () => {
    const s = storageFalso();
    const p = conAvance();
    expect(guardar(s, p)).toBe(true);
    expect(cargar(s)).toEqual(p);
  });

  it('no se rompe con datos dañados', () => {
    expect(cargar(storageFalso({ [CLAVE_STORAGE]: '{esto no es json' }))).toEqual(progresoNuevo());
    expect(cargar(storageFalso({ [CLAVE_STORAGE]: '{"version":1}' }))).toEqual(progresoNuevo());
  });

  it('ignora progresos de una versión futura', () => {
    const futuro = JSON.stringify({ ...progresoNuevo(), version: 99 });
    expect(cargar(storageFalso({ [CLAVE_STORAGE]: futuro }))).toEqual(progresoNuevo());
  });

  it('devuelve false si el navegador no deja guardar', () => {
    const lleno = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(guardar(lleno, progresoNuevo())).toBe(false);
  });
});

describe('exportar e importar', () => {
  it('lo exportado se importa igual', () => {
    const p = conAvance();
    const r = importar(exportar(p, new Date('2026-12-09T12:00:00Z')));
    expect(r).toEqual({ ok: true, progreso: p });
  });

  it('rechaza archivos que no son JSON', () => {
    expect(importar('hola')).toEqual({ ok: false, error: 'json' });
  });

  it('rechaza JSON de otra app', () => {
    expect(importar('{"version":1}')).toEqual({ ok: false, error: 'app' });
  });

  it('rechaza un progreso con forma incorrecta', () => {
    const malo = JSON.stringify({
      app: 'aprender-sql',
      version: 1,
      ejercicios: { x: { resuelto: 'sí' } },
      parciales: {},
      repaso: {},
    });
    expect(importar(malo)).toEqual({ ok: false, error: 'formato' });
  });
});

describe('racha de días', () => {
  it('suma un día si practicas días seguidos', () => {
    let p = marcarActividad(progresoNuevo(), '2026-12-08');
    p = marcarActividad(p, '2026-12-09');
    expect(p.racha).toEqual({ actual: 2, mejor: 2, ultimoDia: '2026-12-09' });
  });

  it('practicar dos veces el mismo día no suma', () => {
    const p = marcarActividad(marcarActividad(progresoNuevo(), '2026-12-09'), '2026-12-09');
    expect(p.racha.actual).toBe(1);
  });

  it('se reinicia si salteas un día, pero guarda la mejor', () => {
    let p = marcarActividad(progresoNuevo(), '2026-12-01');
    p = marcarActividad(p, '2026-12-02');
    p = marcarActividad(p, '2026-12-05');
    expect(p.racha).toEqual({ actual: 1, mejor: 2, ultimoDia: '2026-12-05' });
  });

  it('la racha mostrada se corta si pasó más de un día', () => {
    const p = marcarActividad(progresoNuevo(), '2026-12-01');
    expect(rachaVigente(p, '2026-12-02')).toBe(1);
    expect(rachaVigente(p, '2026-12-03')).toBe(0);
  });
});

describe('elección de medición', () => {
  it('empieza sin elegir y conserva solo valores válidos', () => {
    expect(progresoNuevo().medir).toBeNull();
    const base = { version: 1, ejercicios: {}, parciales: {}, repaso: {} };
    expect(validar({ ...base, medir: 'si' })?.medir).toBe('si');
    expect(validar({ ...base, medir: 'no' })?.medir).toBe('no');
    expect(validar({ ...base, medir: 'quizas' })?.medir).toBeNull();
  });
});

describe('semana de la racha', () => {
  it('marca los días seguidos que terminan en el último día con actividad', () => {
    const p = progresoNuevo();
    p.racha = { actual: 3, mejor: 3, ultimoDia: '2026-12-08' };
    const semana = semanaRacha(p, '2026-12-09');
    expect(semana.map((d) => d.activo)).toEqual([false, false, false, true, true, true, false]);
    expect(semana[6]?.dia).toBe('2026-12-09');
  });

  it('no marca nada si la racha se cortó', () => {
    const p = progresoNuevo();
    p.racha = { actual: 4, mejor: 4, ultimoDia: '2026-12-01' };
    expect(semanaRacha(p, '2026-12-09').some((d) => d.activo)).toBe(false);
  });
});
