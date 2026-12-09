import { useEstado } from '../estado';
import { ejercicioResuelto, moduloAbierto, moduloCompleto, resueltosDe } from '../lib/avance';
import { carpetaModulo } from '../lib/archivos';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { Icono } from '../componentes/Iconos';

export function Aprender() {
  const { curso, progreso } = useEstado();
  return (
    <div className="pila">
      <div className="pila-16">
        <h1>{t('aprender.titulo')}</h1>
        <p className="destacado">{t('aprender.intro')}</p>
      </div>
      <ol className="modulos" data-testid="lista-modulos">
        {curso.modulos.map((m, i) => {
          const abierto = moduloAbierto(progreso, curso.modulos, i);
          const completo = m.disponible && moduloCompleto(progreso, m);
          const estado = !m.disponible
            ? t('aprender.enPreparacion')
            : completo
              ? t('aprender.completo')
              : abierto
                ? t('aprender.avance', {
                    hechos: resueltosDe(progreso, m),
                    total: m.ejercicios.length,
                  })
                : t('aprender.bloqueado', { n: m.numero - 1 });
          const contenido = (
            <>
              <Icono nombre={abierto ? 'carpeta' : 'candado'} className="ico-carpeta" />
              <span className="modulo-texto">
                <span className="modulo-titulo">
                  {carpetaModulo(m)}/ <span className="sr">· {m.titulo}</span>
                </span>
                <span className="ayuda">{m.resumen}</span>
              </span>
              <span className={`etiqueta ${completo ? 'etiqueta-ok' : ''}`}>{estado}</span>
            </>
          );
          return (
            <li key={m.id}>
              {abierto ? (
                <a className="modulo" href={enlace('modulo', m.id)} data-testid={`modulo-${m.id}`}>
                  {contenido}
                </a>
              ) : (
                <div
                  className="modulo modulo-cerrado"
                  aria-disabled="true"
                  data-testid={`modulo-${m.id}`}
                >
                  {contenido}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <section className="pila-16" aria-labelledby="casos-tit">
        <div className="pila-8">
          <h2 id="casos-tit">{t('caso.titulo')}</h2>
          <p className="ayuda">{t('caso.intro')}</p>
        </div>
        <ol className="modulos" data-testid="lista-casos">
          {curso.casos.map((c) => {
            const requiere = curso.modulos.find((m) => m.id === c.requiere);
            const abierto = !requiere || progreso.parciales[requiere.id]?.aprobado === true;
            const hechos = c.pasos.filter((p) =>
              ejercicioResuelto(progreso, p.ejercicio.id),
            ).length;
            const listo = hechos === c.pasos.length;
            const estado = !abierto
              ? t('aprender.bloqueado', { n: requiere?.numero ?? 0 })
              : listo
                ? t('caso.listo')
                : hechos > 0
                  ? t('caso.avance', { n: hechos, total: c.pasos.length })
                  : t('caso.abierto');
            const contenido = (
              <>
                <Icono nombre={abierto ? 'tarea' : 'candado'} className="ico-carpeta" />
                <span className="modulo-texto">
                  <span className="modulo-titulo">{c.titulo}</span>
                  <span className="ayuda">{c.resumen}</span>
                </span>
                <span className={`etiqueta ${listo ? 'etiqueta-ok' : ''}`}>{estado}</span>
              </>
            );
            return (
              <li key={c.id}>
                {abierto ? (
                  <a className="modulo" href={enlace('caso', c.id)} data-testid={`caso-${c.id}`}>
                    {contenido}
                  </a>
                ) : (
                  <div
                    className="modulo modulo-cerrado"
                    aria-disabled="true"
                    data-testid={`caso-${c.id}`}
                  >
                    {contenido}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      <div>
        <a className="boton boton-secundario" href={enlace('glosario')}>
          <Icono nombre="glosario" /> {t('aprender.verGlosario')}
        </a>
      </div>
    </div>
  );
}
