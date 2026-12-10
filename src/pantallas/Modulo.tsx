import { useState } from 'react';
import type { IdBase, Modulo as TModulo, Seccion } from '../contenido/tipos';
import { useEstado, useMotor } from '../estado';
import {
  NOTA_APROBACION,
  ejercicioAbierto,
  ejercicioResuelto,
  moduloAbierto,
  parcialAbierto,
} from '../lib/avance';
import { archivoEjercicio } from '../lib/archivos';
import { correrSobreBaseLimpia, type Resultado } from '../lib/motor';
import { enlace } from '../ruta';
import { formatoNota, t } from '../i18n';
import { Texto } from '../componentes/Texto';
import { TablaResultado } from '../componentes/TablaResultado';
import { Icono } from '../componentes/Iconos';
import { PasoAPaso } from '../componentes/PasoAPaso';
import { AnimacionJoin } from '../componentes/AnimacionJoin';
import { DiagramaBase } from '../componentes/DiagramaBase';
import { NoEncontrado } from './NoEncontrado';
import { guardarBorrador } from '../lib/borradores';
import { ModuloCerrado } from '../componentes/ModuloCerrado';

function Ejemplo({ ejemplo }: { ejemplo: NonNullable<Seccion['ejemplo']> }) {
  const { curso } = useEstado();
  const SQL = useMotor();
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const ver = () => {
    const r = correrSobreBaseLimpia(SQL, curso.bases[ejemplo.base], ejemplo.sql);
    if (r.ok) setResultado(r.resultado);
  };
  return (
    <div className="panel">
      <div className="panel-cab">
        <span className="titulo">
          <Icono nombre="archivo" /> {t('modulo.ejemplo')}.sql
        </span>
        {!resultado && (
          <button type="button" className="boton boton-secundario" onClick={ver}>
            <Icono nombre="play" /> {t('modulo.probarEjemplo')}
          </button>
        )}
      </div>
      <pre
        className="codigo-vista vista-editor"
        style={{
          margin: 0,
          padding: '14px 18px',
          font: '400 15px/1.6 var(--mono)',
          whiteSpace: 'pre-wrap',
          background: 'var(--fondo-editor)',
        }}
      >
        <span className="c">-- {ejemplo.explicacion}</span>
        {'\n'}
        {ejemplo.sql}
      </pre>
      {resultado && <TablaResultado resultado={resultado} titulo={t('res.titulo')} />}
      <div className="ejemplo-acciones">
        <a
          className="boton boton-texto"
          href={enlace('libre')}
          data-testid="abrir-libre"
          onClick={() => guardarBorrador('libre', ejemplo.sql, ejemplo.base)}
        >
          <Icono nombre="libre" /> {t('modulo.abrirLibre')}
        </a>
      </div>
      {ejemplo.pasos && (
        <div className="ejemplo-pasos">
          <PasoAPaso base={curso.bases[ejemplo.base]} pasos={ejemplo.pasos} />
        </div>
      )}
    </div>
  );
}

/** La base que más usan los ejercicios del módulo. */
function baseDelModulo(m: TModulo) {
  const cuenta = new Map<string, number>();
  for (const e of m.ejercicios) cuenta.set(e.base, (cuenta.get(e.base) ?? 0) + 1);
  return [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] as IdBase;
}

export function Modulo({ id }: { id: string }) {
  const { curso, progreso } = useEstado();
  const indice = curso.modulos.findIndex((m) => m.id === id);
  const modulo: TModulo | undefined = curso.modulos[indice];
  if (!modulo) return <NoEncontrado />;
  if (!modulo.disponible || !moduloAbierto(progreso, curso.modulos, indice))
    return <ModuloCerrado modulo={modulo} />;
  const parcial = progreso.parciales[modulo.id];
  const puedeParcial = parcialAbierto(progreso, modulo);

  return (
    <div className="pila modulo-pagina">
      <div className="pila-16">
        <p className="comentario">{t('aprender.modulo', { n: modulo.numero })}</p>
        <h1>{modulo.titulo}</h1>
        <p className="destacado">{modulo.resumen}</p>
      </div>

      <section className="panel" aria-labelledby="obj">
        <header className="panel-cab">
          <span className="titulo" id="obj">
            <Icono nombre="tarea" /> {t('modulo.objetivos')}
          </span>
        </header>
        <div className="panel-cuerpo">
          <ul className="lista-check">
            {modulo.objetivos.map((o) => (
              <li key={o}>
                <Icono nombre="check" /> {o}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DiagramaBase base={curso.bases[baseDelModulo(modulo)]} />

      <section className="panel" aria-labelledby="teo">
        <header className="panel-cab">
          <h2 className="titulo h3" id="teo" style={{ font: 'inherit' }}>
            <Icono nombre="glosario" /> {t('modulo.teoria')}
          </h2>
        </header>
        {modulo.teoria.map((s, i) => (
          <details key={s.titulo} className="teoria" open={i === 0}>
            <summary>{s.titulo}</summary>
            <div className="pila-16 teoria-cuerpo">
              {s.texto.map((p) => (
                <p key={p}>
                  <Texto>{p}</Texto>
                </p>
              ))}
              {s.visual && <AnimacionJoin visual={s.visual} />}
              {s.ejemplo && <Ejemplo ejemplo={s.ejemplo} />}
            </div>
          </details>
        ))}
      </section>

      <section className="panel" aria-labelledby="ejs">
        <header className="panel-cab">
          <h2 className="titulo" id="ejs" style={{ font: 'inherit' }}>
            <Icono nombre="carpeta" /> {t('modulo.ejercicios')}
          </h2>
          <span>
            {t('aprender.avance', {
              hechos: modulo.ejercicios.filter((e) => ejercicioResuelto(progreso, e.id)).length,
              total: modulo.ejercicios.length,
            })}
          </span>
        </header>
        <ol className="archivos">
          {modulo.ejercicios.map((e, i) => {
            const abierto = ejercicioAbierto(progreso, modulo, i);
            const hecho = ejercicioResuelto(progreso, e.id);
            const cuerpo = (
              <>
                <span
                  className={`marca-estado ${hecho ? 'ok' : abierto ? 'pend' : 'cerrado'}`}
                  aria-hidden="true"
                >
                  {hecho ? <Icono nombre="check" /> : abierto ? null : <Icono nombre="candado" />}
                </span>
                <span>{archivoEjercicio(e, i)}</span>
                <span className="sr">· {e.titulo}</span>
                <span className={`lado ${hecho ? 'ok' : ''}`}>
                  {hecho ? t('modulo.resuelto') : abierto ? '' : t('modulo.ejercicioBloqueado')}
                </span>
              </>
            );
            return (
              <li key={e.id}>
                {abierto ? (
                  <a
                    className="archivo-fila"
                    href={enlace('ejercicio', modulo.id, i + 1)}
                    data-testid={`ej-${e.id}`}
                  >
                    {cuerpo}
                  </a>
                ) : (
                  <div className="archivo-fila archivo-cerrado" aria-disabled="true">
                    {cuerpo}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className={`panel ${puedeParcial ? 'panel-destacado' : ''}`} aria-labelledby="par">
        <header className="panel-cab">
          <h2 className="titulo" id="par" style={{ font: 'inherit' }}>
            <Icono nombre="archivo" /> parcial.sql
          </h2>
          {parcial && (
            <span className="etiqueta etiqueta-ok">
              {t('modulo.parcialNota', { nota: formatoNota(parcial.mejor) })}
            </span>
          )}
        </header>
        <div className="panel-cuerpo pila-16">
          <p>{t('modulo.parcialTexto', { n: modulo.parcial.length, nota: NOTA_APROBACION })}</p>
          {puedeParcial ? (
            <div>
              <a
                className="boton boton-principal"
                href={enlace('parcial', modulo.id)}
                data-testid="ir-parcial"
              >
                {parcial ? t('modulo.repetirParcial') : t('modulo.empezarParcial')}{' '}
                <Icono nombre="flecha" />
              </a>
            </div>
          ) : (
            <p className="ayuda">
              <Icono nombre="candado" /> {t('modulo.parcialBloqueado')}
            </p>
          )}
        </div>
      </section>

      <section className="pila-8 fuentes" aria-labelledby="fue">
        <h2 id="fue" className="comentario" style={{ fontWeight: 400 }}>
          {t('modulo.fuentes')}
        </h2>
        <ul>
          {modulo.fuentes.map((f) => {
            const fuente = curso.fuentes[f];
            return fuente ? (
              <li key={f}>
                <a
                  className="boton boton-texto boton-fuente"
                  href={fuente.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {fuente.titulo} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
}
