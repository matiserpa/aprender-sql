import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { Ejercicio } from '../contenido/tipos';
import { useEstado, useMotor } from '../estado';
import { evaluar, type Evaluacion } from '../lib/evaluar';
import { t } from '../i18n';
import { EditorSQL } from './EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from './PanelEsquema';
import { Respuesta } from './Respuesta';
import { Texto } from './Texto';
import { Icono } from './Iconos';
import { PasoAPaso } from './PasoAPaso';
import { TablaResultado } from './TablaResultado';
import { correrSobreBaseLimpia } from '../lib/motor';
import { mezclar } from '../lib/mezclar';
import { guardarBorrador, leerBorrador } from '../lib/borradores';
import { Atajos } from './Atajos';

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

/** Cambia una palabra suelta (tabla, columna o palabra clave) por la sugerida. */
export function reemplazarPalabra(codigo: string, de: string, a: string): string {
  const seguro = de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return codigo.replace(new RegExp(`(?<![\\w])${seguro}(?![\\w])`, 'gi'), a);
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
  const { curso } = useEstado();
  const SQL = useMotor();
  const base = curso.bases[ejercicio.base];
  const tablas = useEsquema(SQL, base);
  const esquema = useMemo(
    () => Object.fromEntries(tablas.map((tb) => [tb.nombre, tb.columnas.map((c) => c.nombre)])),
    [tablas],
  );
  const tipo = ejercicio.tipo ?? 'escribir';
  // Lo que escribiste queda guardado: si sales o recargas, sigue ahí.
  const [codigo, setCodigoBase] = useState(
    () => leerBorrador(ejercicio.id)?.codigo ?? ejercicio.inicial ?? '',
  );
  const setCodigo = (v: string) => {
    setCodigoBase(v);
    guardarBorrador(ejercicio.id, v);
  };
  // Tras acertar, Ctrl + Enter sobre la misma consulta lleva al paso siguiente.
  const ultimoAcierto = useRef<string | null>(null);
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const bloquesMezclados = useMemo(
    () => mezclar(ejercicio.bloques ?? [], ejercicio.id),
    [ejercicio.bloques, ejercicio.id],
  );
  const [elegidos, setElegidos] = useState<number[]>([]);
  const [opcion, setOpcion] = useState<number | null>(null);
  const [prediccion, setPrediccion] = useState<boolean | null>(null);
  const [pistas, setPistas] = useState(0);
  const [huboFallo, setHuboFallo] = useState(false);
  const [resuelto, setResuelto] = useState(false);

  const consultaArmada = elegidos.map((k) => bloquesMezclados[k]).join('\n');

  const comprobarPrediccion = () => {
    if (opcion === null) return;
    const ok = opcion === ejercicio.correcta;
    setPrediccion(ok);
    if (!ok) setHuboFallo(true);
    if (ok) setResuelto(true);
    alCorregir(ok, { pistas, vioSolucion: pistas >= 3, huboFallo: huboFallo || !ok });
  };

  const ejecutarConsulta = () => {
    if (tipo === 'predecir') return comprobarPrediccion();
    const consulta = tipo === 'ordenar' ? consultaArmada : codigo;
    if (resuelto && ultimoAcierto.current === consulta) {
      const siguiente = document.querySelector<HTMLElement>('[data-testid="siguiente"]');
      if (siguiente) return siguiente.click();
    }
    const ev = evaluar(SQL, base, ejercicio, consulta);
    setEvaluacion(ev);
    if (ev.tipo === 'corregido') {
      const ok = ev.veredicto.correcto;
      if (ok) ultimoAcierto.current = consulta;
      if (!ok) setHuboFallo(true);
      if (ok) setResuelto(true);
      alCorregir(ok, { pistas, vioSolucion: pistas >= 3, huboFallo: huboFallo || !ok });
    }
  };

  const nombresPista = [t('ej.pista'), t('ej.pistaFuerte'), t('ej.solucion')];
  const botonesPista = [t('ej.pedirPista'), t('ej.pedirPistaFuerte'), t('ej.pedirSolucion')];
  const textosPista = [
    ejercicio.pistas[0],
    ejercicio.pistas[1],
    tipo === 'predecir'
      ? (ejercicio.opciones?.[ejercicio.correcta ?? 0] ?? '')
      : ejercicio.solucion,
  ];
  const resultadoReal = useMemo(
    () =>
      tipo === 'predecir' && prediccion !== null
        ? correrSobreBaseLimpia(SQL, base, ejercicio.solucion)
        : null,
    [tipo, prediccion, SQL, base, ejercicio.solucion],
  );
  const nombreBoton = tipo === 'predecir' ? t('ej.comprobar') : t('ej.ejecutar');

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
              {tipo !== 'escribir' && (
                <span className="etiqueta etiqueta-tipo" data-testid="tipo-ejercicio">
                  {t(`tipo.${tipo}`)}
                </span>
              )}
            </span>
            <BotonEjecutar onClick={ejecutarConsulta} texto={nombreBoton} principal={!resuelto} />
          </header>
          {tipo === 'predecir' ? (
            <>
              <pre className="codigo-vista vista-lectura" data-testid="consulta-predecir">
                {ejercicio.solucion}
              </pre>
              <fieldset className="opciones" data-testid="opciones">
                <legend className="comentario">{t('ej.elige')}</legend>
                {(ejercicio.opciones ?? []).map((o, k) => (
                  <label key={k} className="opcion">
                    <input
                      type="radio"
                      name={`op-${ejercicio.id}`}
                      checked={opcion === k}
                      onChange={() => setOpcion(k)}
                      disabled={resuelto}
                    />
                    <span>
                      <Texto>{o}</Texto>
                    </span>
                  </label>
                ))}
              </fieldset>
            </>
          ) : tipo === 'ordenar' ? (
            <div className="ordenar" data-testid="ordenar">
              <p className="comentario">{t('ej.ordenarAyuda')}</p>
              <div className="armado" aria-label={t('ej.armado')} data-testid="armado">
                {elegidos.length === 0 && <span className="comentario">{t('ej.armadoVacio')}</span>}
                {elegidos.map((k, pos) => (
                  <button
                    key={k}
                    type="button"
                    className="bloque bloque-puesto"
                    onClick={() => setElegidos(elegidos.filter((_, j) => j !== pos))}
                    aria-label={t('ej.quitarBloque', { bloque: bloquesMezclados[k] ?? '' })}
                  >
                    {bloquesMezclados[k]}
                  </button>
                ))}
              </div>
              <div className="bloques" aria-label={t('ej.bloquesDisponibles')}>
                {bloquesMezclados.map((b, k) =>
                  elegidos.includes(k) ? null : (
                    <button
                      key={k}
                      type="button"
                      className="bloque"
                      onClick={() => setElegidos([...elegidos, k])}
                      data-testid="bloque"
                    >
                      {b}
                    </button>
                  ),
                )}
              </div>
            </div>
          ) : (
            <EditorSQL
              valor={codigo}
              alCambiar={setCodigo}
              alEjecutar={ejecutarConsulta}
              esquema={esquema}
              etiqueta={t('ej.editor')}
              textoVacio={t('ej.placeholder')}
              enfocar
            />
          )}
          {tipo === 'corregir' &&
            ejercicio.inicial &&
            codigo !== ejercicio.inicial &&
            !resuelto && (
              <div className="pistas-pie">
                <button
                  type="button"
                  className="boton boton-texto"
                  onClick={() => setCodigo(ejercicio.inicial ?? '')}
                >
                  {t('ej.restaurar')}
                </button>
              </div>
            )}
          {(tipo === 'escribir' || tipo === 'corregir') && <Atajos />}
        </section>

        <Salida evaluacion={evaluacion}>
          {prediccion === null && !evaluacion ? undefined : (
            <>
              {prediccion !== null && (
                <>
                  <div
                    className={`consola ${prediccion ? 'consola-ok' : 'consola-mal'}`}
                    role={prediccion ? 'status' : 'alert'}
                    data-testid={prediccion ? 'respuesta-ok' : 'respuesta-mal'}
                  >
                    <p>
                      <span className="sig" aria-hidden="true">
                        {prediccion ? '✓' : '✗'}
                      </span>
                      <span>
                        <span className="linea-titulo">
                          {prediccion ? t('ej.correcto') : `${t('ej.casi')}.`}
                        </span>{' '}
                        {prediccion
                          ? (textoCorrecto?.(pistas >= 3) ?? t('ej.prediccionOk'))
                          : t('ej.prediccionMal')}
                      </span>
                    </p>
                  </div>
                  {prediccion && resultadoReal?.ok && resultadoReal.resultado && (
                    <TablaResultado resultado={resultadoReal.resultado} titulo={t('res.titulo')} />
                  )}
                </>
              )}
              {evaluacion && (
                <Respuesta
                  evaluacion={evaluacion}
                  alUsarSugerencia={(de, a) => setCodigo(reemplazarPalabra(codigo, de, a))}
                  {...(textoCorrecto ? { textoCorrecto: textoCorrecto(pistas >= 3) } : {})}
                />
              )}
            </>
          )}
        </Salida>

        {resuelto && ejercicio.pasos && <PasoAPaso base={base} pasos={ejercicio.pasos} />}

        {resuelto && pie}
        {resuelto && (tipo === 'escribir' || tipo === 'corregir') && (
          <p className="ayuda atajo-seguir" data-testid="atajo-seguir">
            {t('ej.atajoSeguir', { tecla: teclaMod() })}
          </p>
        )}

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
                  {(tipo === 'escribir' || tipo === 'corregir') && (
                    <button
                      type="button"
                      className="boton boton-texto"
                      onClick={() => setCodigo(ejercicio.solucion)}
                    >
                      {t('ej.usarSolucion')}
                    </button>
                  )}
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

      <aside className="ejercicio-lateral" aria-label={t('esquema.titulo')}>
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
