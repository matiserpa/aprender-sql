import { enlace } from '../ruta';
import { t } from '../i18n';

export function NoEncontrado({ texto }: { texto?: string }) {
  return (
    <div className="pila">
      <div className="pila-8">
        <p className="comentario">404</p>
        <h1>{texto ?? t('noEncontrado.titulo')}</h1>
      </div>
      <div>
        <a className="boton boton-secundario" href={enlace()}>
          {t('noEncontrado.volver')}
        </a>
      </div>
    </div>
  );
}
