import { useMemo, useState, type CSSProperties } from 'react';
import { useEstado, useMotor } from '../estado';
import { NOTA_APROBACION, moduloAbierto, notaParcial, parcialAbierto } from '../lib/avance';
import { ModuloCerrado } from '../componentes/ModuloCerrado';
import { evaluar, type Evaluacion } from '../lib/evaluar';
import { enlace } from '../ruta';
import { formatoNota, t } from '../i18n';
import { EditorSQL } from '../componentes/EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from '../componentes/PanelEsquema';
import { Respuesta } from '../componentes/Respuesta';
import { Texto } from '../componentes/Texto';
import { Icono } from '../componentes/Iconos';
import { BotonEjecutar, Salida } from '../componentes/EjercicioVista';
import { NoEncontrado } from './NoEncontrado';

export function Parcial({ moduloId }: { moduloId: string }) {
  const { curso, progreso } = useEstado();
  const modulo = curso.modulos.find((m) => m.id === moduloId);
  const [intento, setIntento] = useState(0);
  if (!modulo || !modulo.disponible || modulo.parcial.length === 0) return <NoEncontrado />;
  if (!moduloAbierto(progreso, curso.modulos, curso.modulos.indexOf(modulo)))
    return <ModuloCerrado modulo={modulo} />;
  if (!parcialAbierto(progreso, modulo)) {
    return (
      <div className="pila">
        <h1>{t('parcial.titulo', { n: modulo.numero })}</h1>
        <div className="panel panel-cuerpo pila-16">
          <p className="comentario">{t('parcial.bloqueado')}</p>
          <div>
            <a className="boton boton-secundario" href={enlace('modulo', modulo.id)}>
              {t('ej.volverModulo')}
            </a>
          </div>
        </div>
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
  const { curso, registrarParcial } = useEstado();
  const SQL = useMotor();
  const modulo = curso.modulos.find((m) => m.id === moduloId)!;
  const preguntas = modulo.parcial;
  const [i, setI] = useState(0);
  const [codigo, setCodigo] = useState(preguntas[0]?.inicial ?? '');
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
  const siguiente = curso.modulos[curso.modulos.indexOf(modulo) + 1];
  const esUltimoModulo = siguiente?.disponible !== true;

  const responder = () => {
    if (respondida) return;
    const ev = evaluar(SQL, base, pregunta, codigo);
    setEvaluacion(ev);
    if (ev.tipo === 'corregido') setRespuestas((r) => [...r, ev.veredicto.correcto]);
  };

  const seguir = () => {
    if (!esUltima) {
      setI(i + 1);
      setCodigo(preguntas[i + 1]?.inicial ?? '');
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
        <p className="comentario">{t('parcial.titulo', { n: modulo.numero })}</p>
        {final.aprobado && (
          <div className="celebracion" data-testid="celebracion">
            <div className="confeti" aria-hidden="true">
              {Array.from({ length: 14 }, (_, k) => (
                <span key={k} style={{ '--k': k } as CSSProperties} />
              ))}
            </div>
            <p className="sello">
              <Icono nombre="check" /> {t('parcial.sello', { n: modulo.numero })}
            </p>
          </div>
        )}
        <h1 data-testid="nota">{t('parcial.nota', { nota: formatoNota(final.nota) })}</h1>
        <p className="destacado">{t('parcial.aciertos', { aciertos, total: preguntas.length })}</p>
        <div className={`aviso ${final.aprobado ? 'aviso-ok' : 'aviso-mal'}`} role="status">
          <p>
            {final.aprobado
              ? esUltimoModulo || !siguiente
                ? t('parcial.aprobadoUltimo')
                : t('parcial.abierto', { n: siguiente.numero, titulo: siguiente.titulo })
              : t('parcial.desaprobado', { nota: NOTA_APROBACION })}
          </p>
        </div>
        <div className="acciones">
          {final.aprobado ? (
            <a
              className="boton boton-principal"
              href={
                !esUltimoModulo && siguiente ? enlace('modulo', siguiente.id) : enlace('aprender')
              }
            >
              {!esUltimoModulo && siguiente
                ? t('parcial.irModulo', { n: siguiente.numero })
                : t('aprender.titulo')}{' '}
              <Icono nombre="flecha" />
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
      <div className="ejercicio-principal">
        <div className="pila-8">
          <p className="comentario">{t('parcial.titulo', { n: modulo.numero })}</p>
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

        <section className="panel" aria-labelledby="tarea-tit">
          <header className="panel-cab">
            <span className="titulo" id="tarea-tit">
              <Icono nombre="tarea" /> {t('ej.tarea')}
            </span>
          </header>
          <div className="panel-cuerpo">
            <p className="enunciado" data-testid="enunciado">
              <Texto>{pregunta.enunciado}</Texto>
            </p>
          </div>
        </section>

        <section className="panel" aria-labelledby="editor-tit">
          <header className="panel-cab">
            <span className="titulo" id="editor-tit">
              <Icono nombre="archivo" /> {`parcial_${String(i + 1).padStart(2, '0')}.sql`}
            </span>
            {!respondida && (
              <BotonEjecutar onClick={responder} texto={t('parcial.responder')} principal />
            )}
          </header>
          <EditorSQL
            key={pregunta.id}
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={responder}
            esquema={esquema}
            etiqueta={t('ej.editor')}
            textoVacio={t('ej.placeholder')}
          />
        </section>

        <Salida evaluacion={evaluacion}>
          {evaluacion && evaluacion.tipo === 'corregido' && !evaluacion.veredicto.correcto && (
            <>
              <Respuesta evaluacion={evaluacion} mostrarEsperado={false} />
              <div className="pista pista-solucion">
                <p className="pista-nombre">{t('parcial.mal')}</p>
                <pre className="codigo">{pregunta.solucion}</pre>
              </div>
            </>
          )}
          {evaluacion && (evaluacion.tipo === 'error' || evaluacion.veredicto.correcto) && (
            <Respuesta evaluacion={evaluacion} textoCorrecto={t('parcial.bien')} />
          )}
        </Salida>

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
