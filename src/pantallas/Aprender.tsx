import { useEstado } from '../estado';
import { moduloAbierto, moduloCompleto, resueltosDe } from '../lib/avance';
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
      <p>
        <a href={enlace('glosario')}>{t('aprender.verGlosario')}</a>
      </p>
    </div>
  );
}
