import { useState } from 'react';
import type { Modulo as TModulo, Seccion } from '../contenido/tipos';
import { useEstado } from '../estado';
import {
  NOTA_APROBACION,
  ejercicioAbierto,
  ejercicioResuelto,
  moduloAbierto,
  parcialAbierto,
} from '../lib/avance';
import { correrSobreBaseLimpia, type Resultado } from '../lib/motor';
import { enlace } from '../ruta';
import { formatoNota, t } from '../i18n';
import { Texto } from '../componentes/Texto';
import { TablaResultado } from '../componentes/TablaResultado';
import { Icono } from '../componentes/Iconos';
import { NoEncontrado } from './NoEncontrado';

function Ejemplo({ ejemplo }: { ejemplo: NonNullable<Seccion['ejemplo']> }) {
  const { SQL, curso } = useEstado();
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const ver = () => {
    const r = correrSobreBaseLimpia(SQL, curso.bases[ejemplo.base], ejemplo.sql);
    if (r.ok) setResultado(r.resultado);
  };
  return (
    <div className="ejemplo pila-16">
      <p className="sobre">{t('modulo.ejemplo')}</p>
      <pre className="mono codigo">{ejemplo.sql}</pre>
      <p className="ayuda">{ejemplo.explicacion}</p>
      {resultado ? (
        <TablaResultado resultado={resultado} titulo={t('res.titulo')} />
      ) : (
        <div>
          <button type="button" className="boton boton-secundario" onClick={ver}>
            {t('modulo.probarEjemplo')}
          </button>
        </div>
      )}
    </div>
  );
}

export function Modulo({ id }: { id: string }) {
  const { curso, progreso } = useEstado();
  const indice = curso.modulos.findIndex((m) => m.id === id);
  const modulo: TModulo | undefined = curso.modulos[indice];
  if (!modulo) return <NoEncontrado />;
  if (!modulo.disponible || !moduloAbierto(progreso, curso.modulos, indice)) {
    return (
      <div className="pila">
        <h1>{modulo.titulo}</h1>
        <p>
          {modulo.disponible
            ? t('aprender.bloqueado', { n: modulo.numero - 1 })
            : t('modulo.noDisponible')}
        </p>
        <p>
          <a href={enlace('aprender')}>{t('modulo.volver')}</a>
        </p>
      </div>
    );
  }
  const parcial = progreso.parciales[modulo.id];
  const puedeParcial = parcialAbierto(progreso, modulo);

  return (
    <div className="pila modulo-pagina">
      <div className="pila-16">
        <a className="volver" href={enlace('aprender')}>
          ← {t('modulo.volver')}
        </a>
        <p className="sobre">{t('aprender.modulo', { n: modulo.numero })}</p>
        <h1>{modulo.titulo}</h1>
        <p className="destacado">{modulo.resumen}</p>
      </div>

      <section className="tarjeta pila-16" aria-labelledby="obj">
        <h2 id="obj" className="h3">
          {t('modulo.objetivos')}
        </h2>
        <ul className="lista-check">
          {modulo.objetivos.map((o) => (
            <li key={o}>
              <Icono nombre="check" /> {o}
            </li>
          ))}
        </ul>
      </section>

      <section className="pila-16" aria-labelledby="teo">
        <h2 id="teo">{t('modulo.teoria')}</h2>
        {modulo.teoria.map((s, i) => (
          <details key={s.titulo} className="teoria" open={i === 0}>
            <summary>{s.titulo}</summary>
            <div className="pila-16 teoria-cuerpo">
              {s.texto.map((p) => (
                <p key={p}>
                  <Texto>{p}</Texto>
                </p>
              ))}
              {s.ejemplo && <Ejemplo ejemplo={s.ejemplo} />}
            </div>
          </details>
        ))}
      </section>

      <section className="pila-16" aria-labelledby="ejs">
        <h2 id="ejs">{t('modulo.ejercicios')}</h2>
        <ol className="ejercicios-lista">
          {modulo.ejercicios.map((e, i) => {
            const abierto = ejercicioAbierto(progreso, modulo, i);
            const hecho = ejercicioResuelto(progreso, e.id);
            const cuerpo = (
              <>
                <span className={`ej-num ${hecho ? 'ej-hecho' : ''}`} aria-hidden="true">
                  {hecho ? <Icono nombre="check" /> : abierto ? i + 1 : <Icono nombre="candado" />}
                </span>
                <span className="ej-texto">
                  <span>{e.titulo}</span>
                  <span className="ayuda">
                    {hecho ? t('modulo.resuelto') : abierto ? '' : t('modulo.ejercicioBloqueado')}
                  </span>
                </span>
              </>
            );
            return (
              <li key={e.id}>
                {abierto ? (
                  <a
                    className="ej-fila"
                    href={enlace('ejercicio', modulo.id, i + 1)}
                    data-testid={`ej-${e.id}`}
                  >
                    {cuerpo}
                  </a>
                ) : (
                  <div className="ej-fila ej-cerrado" aria-disabled="true">
                    {cuerpo}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="tarjeta pila-16" aria-labelledby="par">
        <h2 id="par" className="h3">
          {t('modulo.parcial')}
        </h2>
        <p>{t('modulo.parcialTexto', { n: modulo.parcial.length, nota: NOTA_APROBACION })}</p>
        {parcial && (
          <p className="etiqueta etiqueta-ok">
            {t('modulo.parcialNota', { nota: formatoNota(parcial.mejor) })}
          </p>
        )}
        {puedeParcial ? (
          <div>
            <a
              className="boton boton-secundario"
              href={enlace('parcial', modulo.id)}
              data-testid="ir-parcial"
            >
              {parcial ? t('modulo.repetirParcial') : t('modulo.empezarParcial')}
            </a>
          </div>
        ) : (
          <p className="ayuda">
            <Icono nombre="candado" /> {t('modulo.parcialBloqueado')}
          </p>
        )}
      </section>

      <section className="pila-16 fuentes" aria-labelledby="fue">
        <h2 id="fue" className="h3">
          {t('modulo.fuentes')}
        </h2>
        <ul>
          {modulo.fuentes.map((f) => {
            const fuente = curso.fuentes[f];
            return fuente ? (
              <li key={f}>
                <a href={fuente.url} target="_blank" rel="noopener noreferrer">
                  {fuente.titulo}
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
}
