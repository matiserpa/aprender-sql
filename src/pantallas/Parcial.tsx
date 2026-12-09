import { useMemo, useState } from 'react';
import { useEstado } from '../estado';
import { NOTA_APROBACION, notaParcial, parcialAbierto } from '../lib/avance';
import { evaluar, type Evaluacion } from '../lib/evaluar';
import { enlace } from '../ruta';
import { formatoNota, t } from '../i18n';
import { EditorSQL } from '../componentes/EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from '../componentes/PanelEsquema';
import { Respuesta } from '../componentes/Respuesta';
import { Texto } from '../componentes/Texto';
import { Icono } from '../componentes/Iconos';
import { NoEncontrado } from './NoEncontrado';

export function Parcial({ moduloId }: { moduloId: string }) {
  const { curso, progreso } = useEstado();
  const modulo = curso.modulos.find((m) => m.id === moduloId);
  const [intento, setIntento] = useState(0);
  if (!modulo || !modulo.disponible || modulo.parcial.length === 0) return <NoEncontrado />;
  if (!parcialAbierto(progreso, modulo)) {
    return (
      <div className="pila">
        <h1>{t('parcial.titulo', { n: modulo.numero })}</h1>
        <p>{t('parcial.bloqueado')}</p>
        <p>
          <a href={enlace('modulo', modulo.id)}>{t('ej.volverModulo')}</a>
        </p>
      </div>
    );
  }
  return (
    <ParcialEnCurso
      key={intento}
      moduloId={modulo.id}
      alReintentar={() => setIntento((n) => n + 1)}
    />
  );
}

function ParcialEnCurso({
  moduloId,
  alReintentar,
}: {
  moduloId: string;
  alReintentar: () => void;
}) {
  const { curso, SQL, registrarParcial } = useEstado();
  const modulo = curso.modulos.find((m) => m.id === moduloId)!;
  const preguntas = modulo.parcial;
  const [i, setI] = useState(0);
  const [codigo, setCodigo] = useState('');
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [respuestas, setRespuestas] = useState<boolean[]>([]);
  const [final, setFinal] = useState<{ nota: number; aprobado: boolean } | null>(null);

  const pregunta = preguntas[i]!;
  const base = curso.bases[pregunta.base];
  const tablas = useEsquema(SQL, base);
  const esquema = useMemo(
    () => Object.fromEntries(tablas.map((tb) => [tb.nombre, tb.columnas.map((c) => c.nombre)])),
    [tablas],
  );
  const respondida = respuestas.length > i;
  const esUltima = i === preguntas.length - 1;
  const esUltimoModulo = curso.modulos[curso.modulos.indexOf(modulo) + 1]?.disponible !== true;

  const responder = () => {
    if (respondida) return;
    const ev = evaluar(SQL, base, pregunta, codigo);
    setEvaluacion(ev);
    if (ev.tipo === 'corregido') setRespuestas((r) => [...r, ev.veredicto.correcto]);
  };

  const seguir = () => {
    if (!esUltima) {
      setI(i + 1);
      setCodigo('');
      setEvaluacion(null);
      return;
    }
    const aciertos = respuestas.filter(Boolean).length;
    const nota = notaParcial(aciertos, preguntas.length);
    const aprobado = nota >= NOTA_APROBACION;
    const fallados = preguntas.filter((_, k) => !respuestas[k]).map((p) => p.id);
    registrarParcial(modulo, nota, aprobado, fallados);
    setFinal({ nota, aprobado });
  };

  if (final) {
    const aciertos = respuestas.filter(Boolean).length;
    return (
      <div className="pila parcial-final" data-testid="parcial-final">
        <p className="sobre">{t('parcial.titulo', { n: modulo.numero })}</p>
        <h1 data-testid="nota">{t('parcial.nota', { nota: formatoNota(final.nota) })}</h1>
        <p className="destacado">{t('parcial.aciertos', { aciertos, total: preguntas.length })}</p>
        <div className={`aviso ${final.aprobado ? 'aviso-ok' : 'aviso-mal'}`} role="status">
          <p>
            {final.aprobado
              ? esUltimoModulo
                ? t('parcial.aprobadoUltimo')
                : t('parcial.aprobado')
              : t('parcial.desaprobado', { nota: NOTA_APROBACION })}
          </p>
        </div>
        <div className="acciones">
          {final.aprobado ? (
            <a className="boton boton-principal" href={enlace('aprender')}>
              {t('aprender.titulo')} <Icono nombre="flecha" />
            </a>
          ) : (
            <button type="button" className="boton boton-principal" onClick={alReintentar}>
              {t('parcial.reintentar')}
            </button>
          )}
          <a className="boton boton-texto" href={enlace('modulo', modulo.id)}>
            {t('ej.volverModulo')}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="ejercicio">
      <div className="ejercicio-principal pila">
        <div className="pila-16">
          <a className="volver" href={enlace('modulo', modulo.id)}>
            ← {modulo.titulo}
          </a>
          <p className="sobre">{t('parcial.titulo', { n: modulo.numero })}</p>
          <h1 className="h2">{t('parcial.pregunta', { n: i + 1, total: preguntas.length })}</h1>
          {i === 0 && !evaluacion && (
            <p className="ayuda">{t('parcial.intro', { n: preguntas.length })}</p>
          )}
          <div
            className="barra-avance"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={preguntas.length}
            aria-valuenow={i + 1}
            aria-label={t('parcial.pregunta', { n: i + 1, total: preguntas.length })}
          >
            <span style={{ width: `${((i + 1) / preguntas.length) * 100}%` }} />
          </div>
        </div>
        <p className="enunciado" data-testid="enunciado">
          <Texto>{pregunta.enunciado}</Texto>
        </p>
        <div className="pila-16">
          <EditorSQL
            key={pregunta.id}
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={responder}
            esquema={esquema}
            etiqueta={t('ej.editor')}
            textoVacio="SELECT …"
          />
          {!respondida && (
            <div className="acciones">
              <button
                type="button"
                className="boton boton-principal"
                onClick={responder}
                data-testid="ejecutar"
              >
                {t('parcial.responder')}
              </button>
              <span className="ayuda atajo" aria-hidden="true">
                {t('ej.atajo')}
              </span>
            </div>
          )}
        </div>
        <div aria-live="polite" className="pila-16">
          {evaluacion && evaluacion.tipo === 'corregido' && !evaluacion.veredicto.correcto && (
            <div className="pila-16">
              <Respuesta evaluacion={evaluacion} mostrarEsperado={false} />
              <div className="pista pista-solucion">
                <p>{t('parcial.mal')}</p>
                <pre className="mono codigo">{pregunta.solucion}</pre>
              </div>
            </div>
          )}
          {evaluacion && (evaluacion.tipo === 'error' || evaluacion.veredicto.correcto) && (
            <Respuesta evaluacion={evaluacion} textoCorrecto={t('parcial.bien')} />
          )}
        </div>
        {respondida && (
          <div className="acciones">
            <button
              type="button"
              className="boton boton-principal"
              onClick={seguir}
              data-testid="siguiente"
            >
              {esUltima ? t('parcial.verNota') : t('parcial.siguiente')} <Icono nombre="flecha" />
            </button>
          </div>
        )}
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
