import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { Base } from '../contenido/tipos';
import { useMotor } from '../estado';
import { t } from '../i18n';
import { useEsquema } from './PanelEsquema';

interface Linea {
  id: string;
  d: string;
  desde: string;
  hacia: string;
}

/**
 * Diagrama de la base: cada tabla es una tarjeta y cada clave foránea, una línea
 * que va de la columna a la tabla que referencia. Es la firma visual de Sequelo.
 * El texto (tablas y columnas) es real y legible; las líneas son decorativas.
 */
export function DiagramaBase({ base, titulo }: { base: Base; titulo?: string }) {
  const SQL = useMotor();
  const tablas = useEsquema(SQL, base);
  const caja = useRef<HTMLDivElement>(null);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [tam, setTam] = useState({ w: 0, h: 0 });
  const [activa, setActiva] = useState<string | null>(null);

  const medir = useCallback(() => {
    const raiz = caja.current;
    if (!raiz) return;
    const r0 = raiz.getBoundingClientRect();
    const nuevas: Linea[] = [];
    for (const tb of tablas) {
      for (const c of tb.columnas) {
        if (!c.referencia) continue;
        const [destino, colDestino] = c.referencia.split('.');
        const a = raiz.querySelector<HTMLElement>(`[data-col="${tb.nombre}.${c.nombre}"]`);
        const b =
          raiz.querySelector<HTMLElement>(`[data-col="${destino}.${colDestino}"]`) ??
          raiz.querySelector<HTMLElement>(`[data-tabla="${destino}"]`);
        if (!a || !b) continue;
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        const ya = ra.top + ra.height / 2 - r0.top;
        const yb = rb.top + rb.height / 2 - r0.top;
        const ta = a.closest('[data-tabla]')!.getBoundingClientRect();
        const tb2 = b.closest('[data-tabla]')!.getBoundingClientRect();
        const x = (v: number) => v - r0.left;
        const y = (v: number) => v - r0.top;
        const k = nuevas.length % 4;
        let d: string;
        if (Math.abs(ta.left - tb2.left) < 40) {
          // Tablas una debajo de la otra: la línea sale por la izquierda y vuelve.
          const xi = x(Math.min(ta.left, tb2.left)) - 14 - k * 3;
          d = `M ${x(ra.left)} ${ya} H ${xi} V ${yb} H ${x(rb.left)}`;
        } else {
          const derecha = tb2.left > ta.left;
          const xa = x(derecha ? ta.right : ta.left);
          const xb = x(derecha ? tb2.left : tb2.right);
          const lo = Math.min(ya, yb) - 2;
          const hi = Math.max(ya, yb) + 2;
          // ¿Hay otra tabla en el medio? Entonces la línea pasa por arriba de la fila.
          const tapa = [...raiz.querySelectorAll<HTMLElement>('[data-tabla]')].some((el) => {
            const r = el.getBoundingClientRect();
            const rx1 = x(r.left);
            const rx2 = x(r.right);
            return (
              rx1 > Math.min(xa, xb) - 1 &&
              rx2 < Math.max(xa, xb) + 1 &&
              y(r.top) < hi &&
              y(r.bottom) > lo
            );
          });
          const sa = derecha ? 14 : -14;
          if (tapa) {
            const yt = y(Math.min(ta.top, tb2.top)) - 8 - k * 3;
            d = `M ${xa} ${ya} H ${xa + sa} V ${yt} H ${xb - sa} V ${yb} H ${xb}`;
          } else {
            const m = (xa + xb) / 2 + (k - 1.5) * 3;
            d = `M ${xa} ${ya} H ${m} V ${yb} H ${xb}`;
          }
        }
        nuevas.push({ id: `${tb.nombre}.${c.nombre}`, d, desde: tb.nombre, hacia: destino ?? '' });
      }
    }
    setLineas(nuevas);
    setTam({ w: raiz.scrollWidth, h: raiz.scrollHeight });
  }, [tablas]);

  useLayoutEffect(() => {
    medir();
    const raiz = caja.current;
    if (!raiz || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => medir());
    ro.observe(raiz);
    return () => ro.disconnect();
  }, [medir]);

  const relacionada = (nombre: string) =>
    activa !== null &&
    (nombre === activa ||
      lineas.some(
        (l) =>
          (l.desde === activa && l.hacia === nombre) || (l.hacia === activa && l.desde === nombre),
      ));

  return (
    <figure className="diagrama" data-testid="diagrama-base">
      <figcaption className="diagrama-titulo">
        <span className="comentario">{titulo ?? t('diagrama.titulo')}</span>
        <span className="ayuda">{t('diagrama.ayuda', { base: `${base.id}.db` })}</span>
      </figcaption>
      <div className="diagrama-lienzo" ref={caja}>
        <svg
          className="diagrama-lineas"
          width={tam.w}
          height={tam.h}
          aria-hidden="true"
          focusable="false"
        >
          {lineas.map((l) => (
            <path
              key={l.id}
              d={l.d}
              pathLength={1}
              className={
                activa && (l.desde === activa || l.hacia === activa) ? 'linea activa' : 'linea'
              }
            />
          ))}
        </svg>
        <ul className="diagrama-tablas">
          {tablas.map((tb) => (
            <li
              key={tb.nombre}
              className={`diagrama-tabla ${relacionada(tb.nombre) ? 'resaltada' : ''}`}
              data-tabla={tb.nombre}
              onMouseEnter={() => setActiva(tb.nombre)}
              onMouseLeave={() => setActiva(null)}
            >
              <p className="diagrama-cab">
                <strong className="mono">{tb.nombre}</strong>
                <span className="ayuda">{t('esquema.filas', { n: tb.filas })}</span>
              </p>
              <ul className="diagrama-columnas">
                {tb.columnas.map((c) => (
                  <li key={c.nombre} data-col={`${tb.nombre}.${c.nombre}`}>
                    <span className="mono">
                      {c.clavePrimaria && (
                        <span className="pk" title={t('esquema.clave')}>
                          PK{' '}
                        </span>
                      )}
                      {c.referencia && (
                        <span className="fk" title={t('esquema.ref', { ref: c.referencia })}>
                          FK{' '}
                        </span>
                      )}
                      {c.nombre}
                    </span>
                    <span className="tipo">{c.tipo.toLowerCase()}</span>
                    {c.referencia && (
                      <span className="sr"> {t('esquema.ref', { ref: c.referencia })}</span>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
