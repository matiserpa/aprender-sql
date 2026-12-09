import { useEstado } from '../estado';
import { t } from '../i18n';
import { medicionDisponible } from '../lib/medicion';
import { enlace } from '../ruta';

/** Aviso de medición: aparece una sola vez, con Aceptar y Rechazar del mismo tamaño y estilo. */
export function AvisoMedir() {
  const { progreso, elegirMedir } = useEstado();
  if (!medicionDisponible() || progreso.medir !== null || !progreso.bienvenidaVista) return null;
  return (
    <section className="aviso-medir" aria-labelledby="aviso-medir-tit" data-testid="aviso-medir">
      <p>
        <strong id="aviso-medir-tit">{t('medir.titulo')}</strong> {t('medir.texto')}{' '}
        <a className="boton boton-texto" href={enlace('legal')}>
          {t('medir.mas')}
        </a>
      </p>
      <div className="aviso-medir-botones">
        <button
          type="button"
          className="boton boton-secundario"
          onClick={() => elegirMedir('no')}
          data-testid="medir-no"
        >
          {t('medir.rechazar')}
        </button>
        <button
          type="button"
          className="boton boton-secundario"
          onClick={() => elegirMedir('si')}
          data-testid="medir-si"
        >
          {t('medir.aceptar')}
        </button>
      </div>
    </section>
  );
}
