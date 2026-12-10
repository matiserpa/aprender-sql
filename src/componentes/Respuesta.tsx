import { useState } from 'react';
import type { Evaluacion } from '../lib/evaluar';
import { mensajeError, mensajeVeredicto } from '../i18n/mensajes';
import { t } from '../i18n';
import { TablaResultado } from './TablaResultado';
import { compararFilas } from '../lib/corrector';

/** La salida de una ejecución, como una consola: veredicto arriba y la tabla debajo. */
export function Respuesta({
  evaluacion,
  textoCorrecto,
  mostrarEsperado = true,
  alUsarSugerencia,
}: {
  evaluacion: Evaluacion;
  textoCorrecto?: string;
  mostrarEsperado?: boolean;
  /** Si viene, la sugerencia ("¿Quisiste decir…?") se aplica al editor con un botón. */
  alUsarSugerencia?: (de: string, a: string) => void;
}) {
  const [solapa, setSolapa] = useState<'tuyo' | 'esperado'>('tuyo');

  if (evaluacion.tipo === 'error') {
    const m = mensajeError(evaluacion.error);
    const nombres = evaluacion.error.codigo === 'columna' || evaluacion.error.codigo === 'tabla';
    return (
      <div className="consola consola-mal" role="alert" data-testid="respuesta-error">
        <p>
          <span className="sig" aria-hidden="true">
            ✗
          </span>
          <span>
            <span className="linea-titulo">{t('err.titulo')}.</span> {m.principal}
          </span>
        </p>
        {m.sugerencia && (
          <p>
            <span className="sig" aria-hidden="true">
              →
            </span>
            <span className="sugerencia">{m.sugerencia}</span>
          </p>
        )}
        {alUsarSugerencia && evaluacion.error.sugerencia && evaluacion.error.detalle && (
          <p>
            <button
              type="button"
              className="boton boton-secundario"
              data-testid="usar-sugerencia"
              onClick={() =>
                alUsarSugerencia(
                  evaluacion.error.detalle!.split('.').pop()!,
                  evaluacion.error.sugerencia!,
                )
              }
            >
              {t('err.usarSugerencia', { sugerencia: evaluacion.error.sugerencia })}
            </button>
          </p>
        )}
        {nombres && (
          <p className="ayuda">
            <span className="sig" aria-hidden="true">
              ·
            </span>
            <span>{t('err.mirarEsquema')}</span>
          </p>
        )}
        {evaluacion.error.original && (
          <details className="original">
            <summary>{t('err.verOriginal')}</summary>
            <p>{evaluacion.error.original}</p>
          </details>
        )}
      </div>
    );
  }

  const { veredicto, usuario, esperado, cambios } = evaluacion;
  const conSolapas = !veredicto.correcto && mostrarEsperado && esperado && usuario;
  const comparacion = conSolapas ? compararFilas(usuario, esperado) : null;
  return (
    <>
      {veredicto.correcto ? (
        <div className="consola consola-ok" role="status" data-testid="respuesta-ok">
          <p>
            <span className="sig" aria-hidden="true">
              ✓
            </span>
            <span>
              <span className="linea-titulo">{t('ej.correcto')}</span>{' '}
              {textoCorrecto ?? mensajeVeredicto(veredicto)}
            </span>
          </p>
        </div>
      ) : (
        <div className="consola consola-mal" role="alert" data-testid="respuesta-mal">
          <p>
            <span className="sig" aria-hidden="true">
              ✗
            </span>
            <span>
              <span className="linea-titulo">{t('ej.casi')}.</span> {mensajeVeredicto(veredicto)}
            </span>
          </p>
        </div>
      )}
      {cambios > 0 && !usuario && (
        <p className="salida-vacia">{t('res.cambios', { n: cambios })}</p>
      )}
      {conSolapas && comparacion ? (
        <section className="comparar" aria-labelledby="comp-tit" data-testid="comparar">
          <p className="comparar-resumen" id="comp-tit">
            <span className="linea-titulo">{t('comp.titulo')}.</span>{' '}
            {comparacion.sobran + comparacion.faltan > 0
              ? t('comp.resumen', {
                  sobran:
                    comparacion.sobran === 1
                      ? t('res.fila')
                      : t('res.filas', { n: comparacion.sobran }),
                  faltan:
                    comparacion.faltan === 1
                      ? t('res.fila')
                      : t('res.filas', { n: comparacion.faltan }),
                })
              : t('comp.soloOrden')}
          </p>
          <div className="comparar-tablas">
            <TablaResultado
              resultado={usuario}
              titulo={t('res.tuyo')}
              testid="resultado-usuario"
              marcas={comparacion.usuario}
            />
            <TablaResultado
              resultado={esperado}
              titulo={t('res.esperado')}
              testid="resultado-esperado"
              marcas={comparacion.esperado}
            />
          </div>
        </section>
      ) : conSolapas ? (
        <>
          <div className="solapas" role="tablist" aria-label={t('res.titulo')}>
            <button
              type="button"
              role="tab"
              id="sol-tuyo"
              className="solapa"
              aria-selected={solapa === 'tuyo'}
              aria-controls="pan-resultado"
              onClick={() => setSolapa('tuyo')}
            >
              {t('res.tuyo')}
            </button>
            <button
              type="button"
              role="tab"
              id="sol-esperado"
              className="solapa"
              aria-selected={solapa === 'esperado'}
              aria-controls="pan-resultado"
              onClick={() => setSolapa('esperado')}
              data-testid="ver-esperado"
            >
              {t('res.esperado')}
            </button>
          </div>
          <div
            role="tabpanel"
            id="pan-resultado"
            aria-labelledby={solapa === 'tuyo' ? 'sol-tuyo' : 'sol-esperado'}
          >
            {solapa === 'tuyo' ? (
              <TablaResultado
                resultado={usuario}
                titulo={t('res.tuyo')}
                testid="resultado-usuario"
              />
            ) : (
              <TablaResultado
                resultado={esperado}
                titulo={t('res.esperado')}
                testid="resultado-esperado"
              />
            )}
          </div>
        </>
      ) : (
        usuario && (
          <TablaResultado resultado={usuario} titulo={t('res.tuyo')} testid="resultado-usuario" />
        )
      )}
    </>
  );
}
