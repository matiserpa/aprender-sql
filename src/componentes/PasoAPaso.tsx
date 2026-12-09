import { useMemo, useState } from 'react';
import type { Base, Paso } from '../contenido/tipos';
import { useEstado } from '../estado';
import { correrSobreBaseLimpia } from '../lib/motor';
import { t } from '../i18n';
import { Icono } from './Iconos';
import { TablaResultado } from './TablaResultado';

/**
 * Muestra cómo se ejecuta una consulta, etapa por etapa (FROM, WHERE, GROUP BY, SELECT…).
 * Respaldo: Akhuseyinoglu y otros (ITiCSE 2022), ver la ejecución paso a paso de un SELECT
 * se asoció con más aciertos y menos abandono.
 */
export function PasoAPaso({ base, pasos }: { base: Base; pasos: Paso[] }) {
  const { SQL } = useEstado();
  const [abierto, setAbierto] = useState(false);
  const [i, setI] = useState(0);
  const paso = pasos[i]!;
  const r = useMemo(
    () => (abierto ? correrSobreBaseLimpia(SQL, base, paso.sql) : null),
    [SQL, base, paso.sql, abierto],
  );

  return (
    <section className="panel" aria-labelledby="pasos-tit" data-testid="paso-a-paso">
      <header className="panel-cab">
        <span className="titulo" id="pasos-tit">
          <Icono nombre="pasos" /> {t('pasos.titulo')}
        </span>
        {!abierto && (
          <button
            type="button"
            className="boton boton-secundario"
            onClick={() => setAbierto(true)}
            data-testid="ver-pasos"
          >
            {t('pasos.ver')}
          </button>
        )}
      </header>
      {abierto && (
        <div className="pasos">
          <ol className="pasos-lista" aria-label={t('pasos.titulo')}>
            {pasos.map((p, k) => (
              <li key={k}>
                <button
                  type="button"
                  className={`paso-chip${k === i ? ' activo' : ''}`}
                  aria-current={k === i ? 'step' : undefined}
                  onClick={() => setI(k)}
                >
                  {k + 1}. {p.titulo}
                </button>
              </li>
            ))}
          </ol>
          <pre className="codigo pasos-sql">{paso.sql}</pre>
          <div aria-live="polite" data-testid="paso-resultado">
            {r?.ok && r.resultado && (
              <TablaResultado
                resultado={r.resultado}
                titulo={t('pasos.resultado', { n: i + 1, total: pasos.length })}
              />
            )}
          </div>
          <div className="acciones pasos-pie">
            <button
              type="button"
              className="boton boton-texto"
              onClick={() => setI(i - 1)}
              disabled={i === 0}
            >
              {t('pasos.anterior')}
            </button>
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() => setI(i + 1)}
              disabled={i === pasos.length - 1}
              data-testid="paso-siguiente"
            >
              {t('pasos.siguiente')} <Icono nombre="flecha" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
