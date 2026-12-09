import type { ReactNode } from 'react';
import { useEstado } from '../estado';
import { ejercicioResuelto, moduloAbierto, moduloCompleto, resueltosDe } from '../lib/avance';
import { carpetaModulo } from '../lib/archivos';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { Icono } from '../componentes/Iconos';

type EstadoEstacion = 'hecho' | 'actual' | 'abierto' | 'cerrado';

/** Una parada del camino: el nodo sobre la línea y la tarjeta con el módulo o el caso. */
function Estacion({
  estado,
  tipo,
  href,
  testid,
  icono,
  children,
}: {
  estado: EstadoEstacion;
  tipo: 'modulo' | 'caso' | 'meta';
  href: string | null;
  testid: string;
  icono: string;
  children: ReactNode;
}) {
  return (
    <li className={`estacion est-${estado} estacion-${tipo}`}>
      <span className="nodo" aria-hidden="true">
        <Icono nombre={estado === 'hecho' ? 'check' : estado === 'cerrado' ? 'candado' : icono} />
      </span>
      {href ? (
        <a className="modulo" href={href} data-testid={testid}>
          {children}
        </a>
      ) : (
        <div className="modulo modulo-cerrado" aria-disabled="true" data-testid={testid}>
          {children}
        </div>
      )}
    </li>
  );
}

export function Aprender() {
  const { curso, progreso } = useEstado();
  const disponibles = curso.modulos.filter((m) => m.disponible);
  const completos = disponibles.filter((m) => moduloCompleto(progreso, m)).length;
  // "Estás aquí": el primer módulo abierto que todavía no está completo.
  const actual = curso.modulos.findIndex(
    (m, i) =>
      m.disponible && moduloAbierto(progreso, curso.modulos, i) && !moduloCompleto(progreso, m),
  );
  const ultimo = curso.modulos.length - 1;

  return (
    <div className="pila">
      <div className="pila-16">
        <p className="comentario">{t('aprender.comentario')}</p>
        <h1>{t('aprender.titulo')}</h1>
        <p className="destacado">{t('aprender.intro')}</p>
      </div>

      <section className="panel meta-curso" aria-labelledby="meta-tit" data-testid="meta-curso">
        <Icono nombre="trofeo" className="meta-ico" />
        <div className="pila-8">
          <h2 className="h3" id="meta-tit">
            {t('aprender.metaTitulo')}
          </h2>
          <p className="ayuda">{t('aprender.metaTexto')}</p>
          <div
            className="barra-avance"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={disponibles.length}
            aria-valuenow={completos}
            aria-label={t('inicio.avanceCurso', { n: completos, total: disponibles.length })}
          >
            <span style={{ width: `${(completos / Math.max(1, disponibles.length)) * 100}%` }} />
          </div>
          <p className="ayuda mono">
            {t('inicio.avanceCurso', { n: completos, total: disponibles.length })}
          </p>
        </div>
      </section>

      <ol className="camino" data-testid="lista-modulos" aria-label={t('aprender.camino')}>
        {curso.modulos.flatMap((m, i) => {
          const abierto = moduloAbierto(progreso, curso.modulos, i);
          const completo = m.disponible && moduloCompleto(progreso, m);
          const estado: EstadoEstacion = completo
            ? 'hecho'
            : i === actual
              ? 'actual'
              : abierto && m.disponible
                ? 'abierto'
                : 'cerrado';
          const etiqueta = !m.disponible
            ? t('aprender.enPreparacion')
            : completo
              ? t('aprender.completo')
              : abierto
                ? t('aprender.avance', {
                    hechos: resueltosDe(progreso, m),
                    total: m.ejercicios.length,
                  })
                : t('aprender.bloqueado', { n: m.numero - 1 });
          const esMeta = i === ultimo;
          const items = [
            <Estacion
              key={m.id}
              estado={estado}
              tipo={esMeta ? 'meta' : 'modulo'}
              href={abierto && m.disponible ? enlace('modulo', m.id) : null}
              testid={`modulo-${m.id}`}
              icono={esMeta ? 'trofeo' : 'carpeta'}
            >
              <span className="modulo-texto">
                {estado === 'actual' && <span className="aqui">{t('aprender.aqui')}</span>}
                {esMeta && <span className="aqui aqui-meta">{t('aprender.meta')}</span>}
                <span className="modulo-titulo">
                  {carpetaModulo(m)}/ <span className="sr">· {m.titulo}</span>
                </span>
                <span className="ayuda">{m.resumen}</span>
              </span>
              <span className={`etiqueta ${completo ? 'etiqueta-ok' : ''}`}>{etiqueta}</span>
            </Estacion>,
          ];
          // Los casos prácticos aparecen en el camino justo después del módulo que piden.
          for (const c of curso.casos.filter((c) => c.requiere === m.id)) {
            const cAbierto = progreso.parciales[m.id]?.aprobado === true;
            const hechos = c.pasos.filter((p) =>
              ejercicioResuelto(progreso, p.ejercicio.id),
            ).length;
            const listo = hechos === c.pasos.length;
            items.push(
              <Estacion
                key={c.id}
                estado={listo ? 'hecho' : cAbierto ? 'abierto' : 'cerrado'}
                tipo="caso"
                href={cAbierto ? enlace('caso', c.id) : null}
                testid={`caso-${c.id}`}
                icono="lupa"
              >
                <span className="modulo-texto">
                  <span className="aqui aqui-caso">{t('aprender.casoEtiqueta')}</span>
                  <span className="modulo-titulo">{c.titulo}</span>
                  <span className="ayuda">{c.resumen}</span>
                </span>
                <span className={`etiqueta ${listo ? 'etiqueta-ok' : ''}`}>
                  {!cAbierto
                    ? t('aprender.bloqueado', { n: m.numero })
                    : listo
                      ? t('caso.listo')
                      : hechos > 0
                        ? t('caso.avance', { n: hechos, total: c.pasos.length })
                        : t('caso.abierto')}
                </span>
              </Estacion>,
            );
          }
          return items;
        })}
      </ol>

      <div>
        <a className="boton boton-secundario" href={enlace('glosario')}>
          <Icono nombre="glosario" /> {t('aprender.verGlosario')}
        </a>
      </div>
    </div>
  );
}
