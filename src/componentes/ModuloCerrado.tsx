import type { Modulo } from '../contenido/tipos';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { Icono } from './Iconos';

/** Pantalla para un módulo que todavía no se abrió. Se usa también si se entra por la URL. */
export function ModuloCerrado({ modulo }: { modulo: Modulo }) {
  return (
    <div className="pila" data-testid="modulo-cerrado">
      <div className="pila-16">
        <p className="comentario">{t('aprender.modulo', { n: modulo.numero })}</p>
        <h1>{modulo.titulo}</h1>
        <p className="destacado">
          {modulo.disponible
            ? t('aprender.bloqueado', { n: modulo.numero - 1 })
            : t('modulo.noDisponible')}
        </p>
      </div>
      <div className="acciones">
        <a className="boton boton-principal" href={enlace('aprender')}>
          <Icono nombre="candado" /> {t('modulo.volver')}
        </a>
      </div>
    </div>
  );
}
