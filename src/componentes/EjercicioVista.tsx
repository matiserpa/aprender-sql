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
  /** Se llama después de cada ejecución que corre sin errores. */
  alCorregir: (
    correcto: boolean,
    datos: { pistas: number; vioSolucion: boolean; huboFallo: boolean },
  ) => void;
  /** Botones para seguir (aparecen cuando está resuelto). */
  pie?: ReactNode;
  textoCorrecto?: (vioSolucion: boolean) => string | undefined;
}

export function EjercicioVista({ ejercicio, encabezado, alCorregir, pie, textoCorrecto }: Props) {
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
      <div className="ejercicio-principal pila">
        {encabezado}
        <p className="enunciado" data-testid="enunciado">
          <Texto>{ejercicio.enunciado}</Texto>
        </p>

        <div className="pila-16">
          <EditorSQL
            id={`ed-${ejercicio.id}`}
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={ejecutarConsulta}
            esquema={esquema}
            etiqueta={t('ej.editor')}
            textoVacio="SELECT …"
          />
          <div className="acciones">
            <button
              type="button"
              className={`boton ${resuelto ? 'boton-secundario' : 'boton-principal'}`}
              onClick={ejecutarConsulta}
              data-testid="ejecutar"
            >
              {t('ej.ejecutar')}
            </button>
            <span className="ayuda atajo" aria-hidden="true">
              {t('ej.atajo')}
            </span>
          </div>
        </div>

        <div aria-live="polite" className="pila-16">
          {evaluacion && (
            <Respuesta
              evaluacion={evaluacion}
              {...(textoCorrecto ? { textoCorrecto: textoCorrecto(pistas >= 3) } : {})}
            />
          )}
        </div>

        {resuelto && pie}

        <section className="pistas pila-16" aria-label={t('ej.pista')}>
          {textosPista.slice(0, pistas).map((txt, i) => (
            <div
              key={i}
              className={`pista ${i === 2 ? 'pista-solucion' : ''}`}
              data-testid={`pista-${i + 1}`}
            >
              <p className="pista-nombre">
                <Icono nombre="bombilla" /> {nombresPista[i]}
              </p>
              {i === 2 ? (
                <>
                  <pre className="mono codigo">{txt}</pre>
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
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() => setPistas((p) => p + 1)}
              data-testid="pedir-pista"
            >
              {botonesPista[pistas]}
            </button>
          )}
        </section>
      </div>

      <aside className="ejercicio-lateral">
        <details className="esquema-plegable" open={pantallaAncha()}>
          <summary>{t('esquema.titulo')}</summary>
          <PanelEsquema SQL={SQL} base={base} tablas={tablas} />
        </details>
      </aside>
    </div>
  );
}
