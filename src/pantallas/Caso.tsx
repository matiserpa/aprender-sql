import { useState, type CSSProperties } from 'react';
import { useEstado } from '../estado';
import { ejercicioResuelto } from '../lib/avance';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { EjercicioVista } from '../componentes/EjercicioVista';
import { Icono } from '../componentes/Iconos';
import { Texto } from '../componentes/Texto';
import { DiagramaBase } from '../componentes/DiagramaBase';
import { NoEncontrado } from './NoEncontrado';

/** Caso práctico: una historia en pasos. Cada consulta correcta revela una pista. */
export function Caso({ id }: { id: string }) {
  const { curso, progreso, registrarEjercicio } = useEstado();
  const caso = curso.casos.find((c) => c.id === id);
  // Paso que se está mirando. Arranca en el primero sin resolver.
  const primeroPendiente = caso
    ? caso.pasos.findIndex((p) => !ejercicioResuelto(progreso, p.ejercicio.id))
    : -1;
  const [indice, setIndice] = useState(() =>
    primeroPendiente === -1 ? (caso?.pasos.length ?? 0) : primeroPendiente,
  );
  if (!caso) return <NoEncontrado />;

  const requiere = curso.modulos.find((m) => m.id === caso.requiere);
  if (requiere && !progreso.parciales[requiere.id]?.aprobado) {
    return (
      <div className="pila">
        <h1>{caso.titulo}</h1>
        <p className="destacado">{t('caso.bloqueado', { n: requiere.numero })}</p>
        <div className="acciones">
          <a className="boton boton-principal" href={enlace('modulo', requiere.id)}>
            {t('caso.irModulo', { n: requiere.numero })} <Icono nombre="flecha" />
          </a>
        </div>
      </div>
    );
  }

  const resueltos = caso.pasos.filter((p) => ejercicioResuelto(progreso, p.ejercicio.id));
  const paso = caso.pasos[indice];

  const libreta = (
    <section className="panel libreta" aria-labelledby="libreta-tit" data-testid="libreta">
      <header className="panel-cab">
        <span className="titulo" id="libreta-tit">
          <Icono nombre="tarea" /> {t('caso.libreta')}
        </span>
        <span>{t('caso.avance', { n: resueltos.length, total: caso.pasos.length })}</span>
      </header>
      <div className="panel-cuerpo">
        {resueltos.length === 0 ? (
          <p className="comentario">{t('caso.libretaVacia')}</p>
        ) : (
          <ol className="pistas-caso">
            {caso.pasos.map((p, i) =>
              ejercicioResuelto(progreso, p.ejercicio.id) ? (
                <li key={p.ejercicio.id}>
                  <Texto>{p.hallazgo}</Texto>
                  {i !== indice && (
                    <button
                      type="button"
                      className="boton boton-texto"
                      onClick={() => setIndice(i)}
                    >
                      {t('caso.verPaso', { n: i + 1 })}
                    </button>
                  )}
                </li>
              ) : null,
            )}
          </ol>
        )}
      </div>
    </section>
  );

  if (!paso) {
    return (
      <div className="pila caso-final" data-testid="caso-final">
        <div className="celebracion">
          <div className="confeti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, k) => (
              <span key={k} style={{ '--k': k } as CSSProperties} />
            ))}
          </div>
          <p className="sello">
            <Icono nombre="check" /> {t('caso.resuelto')}
          </p>
        </div>
        <h1>{caso.titulo}</h1>
        {caso.cierre.map((p) => (
          <p key={p} className="destacado">
            <Texto>{p}</Texto>
          </p>
        ))}
        {libreta}
        <div className="acciones">
          <a className="boton boton-principal" href={enlace('aprender')}>
            {t('aprender.titulo')} <Icono nombre="flecha" />
          </a>
        </div>
      </div>
    );
  }

  const siguiente = () => {
    setIndice(primeroPendiente === -1 ? caso.pasos.length : primeroPendiente);
    window.scrollTo({ top: 0 });
  };

  return (
    <EjercicioVista
      key={paso.ejercicio.id}
      ejercicio={paso.ejercicio}
      archivo={`caso/paso_${String(indice + 1).padStart(2, '0')}.sql`}
      encabezado={
        <div className="pila-16">
          <p className="comentario">
            {t('caso.etiqueta')} · {t('caso.paso', { n: indice + 1, total: caso.pasos.length })}
          </p>
          <h1 className="h2">{caso.titulo}</h1>
          {indice === 0 &&
            caso.intro.map((p) => (
              <p key={p}>
                <Texto>{p}</Texto>
              </p>
            ))}
          {indice === 0 && <DiagramaBase base={curso.bases[caso.base]} />}
          <p className="relato">
            <Texto>{paso.relato}</Texto>
          </p>
          {libreta}
        </div>
      }
      alCorregir={(correcto, d) =>
        registrarEjercicio(paso.ejercicio.id, {
          resuelto: correcto,
          pistas: d.pistas,
          vioSolucion: d.vioSolucion,
          fallo: d.huboFallo,
        })
      }
      textoCorrecto={() => paso.hallazgo}
      pie={
        <div className="acciones">
          <button
            type="button"
            className="boton boton-principal"
            onClick={siguiente}
            data-testid="siguiente"
          >
            {indice === caso.pasos.length - 1 ? t('caso.cerrar') : t('caso.siguiente')}{' '}
            <Icono nombre="flecha" />
          </button>
        </div>
      }
    />
  );
}
