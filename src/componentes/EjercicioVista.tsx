import { useMemo, useState, type ReactNode } from 'react';
import type { Ejercicio } from '../contenido/tipos';
import { useEstado } from '../estado';
import { evaluar, type Evaluacion } from '../lib/evaluar';
import { t } from '../i18n';
import { EditorSQL } from './EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from './PanelEsquema';
import { Respuesta } from './Respuesta';
import { Texto } from './Texto';
import { Icono } from './Iconos';

interface Props {
  ejercicio: Ejercicio;
  encabezado: ReactNode;
  /** Nombre que se muestra en la pestaña del editor. */
  archivo?: string;
  alCorregir: (
    correcto: boolean,
    datos: { pistas: number; vioSolucion: boolean; huboFallo: boolean },
  ) => void;
  pie?: ReactNode;
  textoCorrecto?: (vioSolucion: boolean) => string | undefined;
}

/** Atajo de teclado según el sistema: Cmd en Mac, Ctrl en el resto. */
export const teclaMod = () =>
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';

export function BotonEjecutar({
  onClick,
  texto,
  principal,
}: {
  onClick: () => void;
  texto: string;
  principal: boolean;
}) {
  return (
    <button
      type="button"
      className={`boton ${principal ? 'boton-principal' : 'boton-secundario'}`}
      onClick={onClick}
      data-testid="ejecutar"
      aria-keyshortcuts="Control+Enter Meta+Enter"
    >
      <Icono nombre="play" /> {texto}{' '}
      <span aria-hidden="true">
        <kbd>{teclaMod()}</kbd> <kbd>↵</kbd>
      </span>
    </button>
  );
}

export function Salida({
  evaluacion,
  children,
}: {
  evaluacion: Evaluacion | null;
  children?: ReactNode;
}) {
  const ms = evaluacion?.tipo === 'corregido' ? evaluacion.ms : null;
  return (
    <section className="panel" aria-labelledby="salida-tit">
      <header className="panel-cab">
        <span className="titulo" id="salida-tit">
          <Icono nombre="terminal" /> {t('salida.titulo')}
        </span>
        {ms !== null && <span>{t('salida.tiempo', { ms: ms < 1 ? '<1' : Math.round(ms) })}</span>}
      </header>
      {children ?? <p className="salida-vacia comentario">{t('salida.vacia')}</p>}
    </section>
  );
}

export function EjercicioVista({
  ejercicio,
  encabezado,
  archivo,
  alCorregir,
  pie,
  textoCorrecto,
}: Props) {
  const { SQL, curso } = useEstado();
  const base = curso.bases[ejercicio.base];
  const tablas = useEsquema(SQL, base);
  const esquema = useMemo(
    () => Object.fromEntries(tablas.map((tb) => [tb.nombre, tb.columnas.map((c) => c.nombre)])),
    [tablas],
  );
  const [codigo, setCodigo] = useState(ejercicio.inicial ?? '');
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [pistas, setPistas] = useState(0);
  const [huboFallo, setHuboFallo] = useState(false);
  const [resuelto, setResuelto] = useState(false);

  const ejecutarConsulta = () => {
    const ev = evaluar(SQL, base, ejercicio, codigo);
    setEvaluacion(ev);
    if (ev.tipo === 'corregido') {
      const ok = ev.veredicto.correcto;
      if (!ok) setHuboFallo(true);
      if (ok) setResuelto(true);
      alCorregir(ok, { pistas, vioSolucion: pistas >= 3, huboFallo: huboFallo || !ok });
    }
  };

  const nombresPista = [t('ej.pista'), t('ej.pistaFuerte'), t('ej.solucion')];
  const botonesPista = [t('ej.pedirPista'), t('ej.pedirPistaFuerte'), t('ej.pedirSolucion')];
  const textosPista = [ejercicio.pistas[0], ejercicio.pistas[1], ejercicio.solucion];

  return (
    <div className="ejercicio">
      <div className="ejercicio-principal">
        {encabezado}

        <section className="panel" aria-labelledby="tarea-tit">
          <header className="panel-cab">
            <span className="titulo" id="tarea-tit">
              <Icono nombre="tarea" /> {t('ej.tarea')}
            </span>
          </header>
          <div className="panel-cuerpo">
            <p className="enunciado" data-testid="enunciado">
              <Texto>{ejercicio.enunciado}</Texto>
            </p>
          </div>
        </section>

        <section className="panel" aria-labelledby="editor-tit">
          <header className="panel-cab">
            <span className="titulo" id="editor-tit">
              <Icono nombre="archivo" /> {archivo ?? 'consulta.sql'}
            </span>
            <BotonEjecutar
              onClick={ejecutarConsulta}
              texto={t('ej.ejecutar')}
              principal={!resuelto}
            />
          </header>
          <EditorSQL
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={ejecutarConsulta}
            esquema={esquema}
            etiqueta={t('ej.editor')}
            textoVacio={t('ej.placeholder')}
          />
        </section>

        <Salida evaluacion={evaluacion}>
          {evaluacion && (
            <Respuesta
              evaluacion={evaluacion}
              {...(textoCorrecto ? { textoCorrecto: textoCorrecto(pistas >= 3) } : {})}
            />
          )}
        </Salida>

        {resuelto && pie}

        <section className="panel" aria-labelledby="pistas-tit">
          <header className="panel-cab">
            <span className="titulo" id="pistas-tit">
              <Icono nombre="bombilla" /> {t('ej.pistasTitulo', { n: pistas })}
            </span>
          </header>
          {textosPista.slice(0, pistas).map((txt, i) => (
            <div key={i} className="pista" data-testid={`pista-${i + 1}`}>
              <p className="pista-nombre">{nombresPista[i]}</p>
              {i === 2 ? (
                <>
                  <pre className="codigo">{txt}</pre>
                  <button
                    type="button"
                    className="boton boton-texto"
                    onClick={() => setCodigo(ejercicio.solucion)}
                  >
                    {t('ej.usarSolucion')}
                  </button>
                </>
              ) : (
                <p>
                  <Texto>{txt ?? ''}</Texto>
                </p>
              )}
            </div>
          ))}
          {pistas < 3 && (
            <div className="pistas-pie">
              <button
                type="button"
                className="boton boton-secundario"
                onClick={() => setPistas((p) => p + 1)}
                data-testid="pedir-pista"
              >
                {botonesPista[pistas]}
              </button>
            </div>
          )}
        </section>
      </div>

      <aside className="ejercicio-lateral">
        <details className="esquema-plegable panel" open={pantallaAncha()}>
          <summary>
            <Icono nombre="base" /> {base.id}.db
          </summary>
          <PanelEsquema SQL={SQL} base={base} tablas={tablas} />
        </details>
      </aside>
    </div>
  );
}
