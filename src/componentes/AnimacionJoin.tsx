import { useEffect, useMemo, useRef, useState } from 'react';
import type { TablaMini, VisualJoin } from '../contenido/tipos';
import { t } from '../i18n';
import { Icono } from './Iconos';

type Celda = string | number | null;

interface Paso {
  izq: number;
  parejas: number[];
}

function TablaChica({
  tabla,
  activas,
  clave,
  tono,
  testid,
}: {
  tabla: TablaMini;
  activas: number[];
  clave: string;
  tono: 'actual' | 'pareja' | 'nada';
  testid: string;
}) {
  const ic = tabla.columnas.indexOf(clave);
  return (
    <div className="join-tabla" data-testid={testid}>
      <table className="tabla">
        <caption>{tabla.nombre}</caption>
        <thead>
          <tr>
            {tabla.columnas.map((c, j) => (
              <th key={c} scope="col" className={j === ic ? 'join-clave' : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.filas.map((f, i) => {
            const activa = activas.includes(i);
            return (
              <tr
                key={i}
                className={activa ? `join-${tono}` : undefined}
                aria-current={activa ? 'true' : undefined}
              >
                {f.map((v, j) => (
                  <td key={j} className={typeof v === 'number' ? 'num' : undefined}>
                    {v}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Muestra, fila por fila, cómo JOIN o LEFT JOIN busca la pareja de cada fila. */
export function AnimacionJoin({ visual }: { visual: VisualJoin }) {
  const { izquierda: izq, derecha: der, claves, tipo } = visual;
  const pasos: Paso[] = useMemo(() => {
    const ci = izq.columnas.indexOf(claves[0]);
    const cd = der.columnas.indexOf(claves[1]);
    return izq.filas.map((f, i) => ({
      izq: i,
      parejas: der.filas.flatMap((g, k) => (g[cd] === f[ci] ? [k] : [])),
    }));
  }, [izq, der, claves]);

  const [hecho, setHecho] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const temporizador = useRef<number | undefined>(undefined);
  const total = pasos.length;
  const actual = hecho > 0 ? pasos[hecho - 1] : undefined;

  const enMarcha = reproduciendo && hecho < total;
  useEffect(() => {
    if (!enMarcha) return;
    temporizador.current = window.setTimeout(() => setHecho((h) => h + 1), 1400);
    return () => window.clearTimeout(temporizador.current);
  }, [enMarcha, hecho]);

  const columnas = [
    ...izq.columnas.map((c) => `${izq.nombre}.${c}`),
    ...der.columnas.map((c) => `${der.nombre}.${c}`),
  ];
  const filas: { celdas: Celda[]; nueva: boolean }[] = pasos.slice(0, hecho).flatMap((p, n) => {
    const base = izq.filas[p.izq] ?? [];
    const nueva = n === hecho - 1;
    if (p.parejas.length > 0)
      return p.parejas.map((k) => ({ celdas: [...base, ...(der.filas[k] ?? [])], nueva }));
    if (tipo === 'left') return [{ celdas: [...base, ...der.columnas.map(() => null)], nueva }];
    return [];
  });

  let explicacion = t('join.inicio');
  if (actual) {
    const valor = String(izq.filas[actual.izq]?.[izq.columnas.indexOf(claves[0])] ?? '');
    const datos = { tabla: izq.nombre, col: claves[0], valor, otra: der.nombre };
    const n = actual.parejas.length;
    explicacion =
      n === 1
        ? t('join.coincide1', datos)
        : n > 1
          ? t('join.coincideN', { ...datos, n })
          : t(tipo === 'left' ? 'join.sinParejaLeft' : 'join.sinParejaJoin', datos);
    if (hecho === total) explicacion += ` ${t('join.fin', { n: filas.length })}`;
  }

  return (
    <figure className="join-visual" data-testid="animacion-join">
      <figcaption className="comentario">
        {t(tipo === 'left' ? 'join.tituloLeft' : 'join.titulo', {
          izq: izq.nombre,
          der: der.nombre,
          on: `${izq.nombre}.${claves[0]} = ${der.nombre}.${claves[1]}`,
        })}
      </figcaption>
      <div className="join-tablas">
        <TablaChica
          tabla={izq}
          activas={actual ? [actual.izq] : []}
          clave={claves[0]}
          tono="actual"
          testid="join-izquierda"
        />
        <span className="join-flecha" aria-hidden="true">
          ⇄
        </span>
        <TablaChica
          tabla={der}
          activas={actual?.parejas ?? []}
          clave={claves[1]}
          tono="pareja"
          testid="join-derecha"
        />
      </div>
      <p className="join-explicacion" aria-live="polite" data-testid="join-explicacion">
        {explicacion}
      </p>
      <div className="join-resultado tabla-caja">
        <table className="tabla">
          <caption>
            {t('res.titulo')}{' '}
            <span className="tabla-cuenta">
              · {filas.length === 1 ? t('res.fila') : t('res.filas', { n: filas.length })}
            </span>
          </caption>
          <thead>
            <tr>
              {columnas.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody data-testid="join-filas">
            {filas.map((f, i) => (
              <tr key={i} className={f.nueva ? 'join-nueva' : undefined}>
                {f.celdas.map((v, j) => (
                  <td key={j} className={typeof v === 'number' ? 'num' : undefined}>
                    {v === null ? <span className="nulo">{t('res.nulo')}</span> : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="join-botones">
        {hecho < total ? (
          <>
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() => {
                setReproduciendo(false);
                setHecho((h) => Math.min(total, h + 1));
              }}
              data-testid="join-siguiente"
            >
              <Icono nombre="play" /> {t('join.siguiente')}
            </button>
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() => setReproduciendo(!enMarcha)}
              aria-pressed={enMarcha}
            >
              {enMarcha ? t('join.pausa') : t('join.reproducir')}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="boton boton-secundario"
            onClick={() => {
              setReproduciendo(false);
              setHecho(0);
            }}
            data-testid="join-reiniciar"
          >
            {t('join.reiniciar')}
          </button>
        )}
        <span className="comentario">{t('join.progreso', { n: hecho, total })}</span>
      </div>
    </figure>
  );
}
