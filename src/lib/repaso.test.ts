import { describe, expect, it } from 'vitest';
import { CAJAS, pendientes, registrarAcierto, registrarFallo, type EstadoRepaso } from './repaso';

describe('repaso espaciado', () => {
  it('un fallo vuelve al día siguiente', () => {
    const e = registrarFallo({}, 'm1-e01', '2026-12-09');
    expect(e['m1-e01']).toEqual({ caja: 0, proxima: '2026-12-10' });
    expect(pendientes(e, '2026-12-09')).toEqual([]);
    expect(pendientes(e, '2026-12-10')).toEqual(['m1-e01']);
  });

  it('cada acierto lo manda más lejos: 3, 7, 21 y 60 días', () => {
    let e = registrarFallo({}, 'x', '2026-01-01');
    const esperadas = ['2026-01-05', '2026-01-12', '2026-02-02', '2026-04-03'];
    esperadas.forEach((fecha, i) => {
      e = registrarAcierto(e, 'x', i === 0 ? '2026-01-02' : (Object.values(e)[0]?.proxima ?? ''));
      expect(e.x?.proxima).toBe(fecha);
    });
    expect(CAJAS).toEqual([1, 3, 7, 21, 60]);
  });

  it('después de la última caja sale del repaso', () => {
    let e: EstadoRepaso = { x: { caja: CAJAS.length - 1, proxima: '2026-01-01' } };
    e = registrarAcierto(e, 'x', '2026-01-01');
    expect(e).toEqual({});
  });

  it('un fallo en cualquier caja lo devuelve al principio', () => {
    const e = registrarFallo({ x: { caja: 3, proxima: '2026-01-01' } }, 'x', '2026-01-01');
    expect(e.x).toEqual({ caja: 0, proxima: '2026-01-02' });
  });

  it('cruza fin de mes y de año', () => {
    expect(registrarFallo({}, 'x', '2026-12-31').x?.proxima).toBe('2027-01-01');
  });

  it('ordena los pendientes por fecha', () => {
    const e = { b: { caja: 0, proxima: '2026-01-02' }, a: { caja: 0, proxima: '2026-01-01' } };
    expect(pendientes(e, '2026-01-05')).toEqual(['a', 'b']);
  });

  it('acertar algo que no está en repaso no cambia nada', () => {
    expect(registrarAcierto({}, 'x', '2026-01-01')).toEqual({});
  });
});
