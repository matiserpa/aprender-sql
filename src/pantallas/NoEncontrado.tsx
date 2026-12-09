import { enlace } from '../ruta';
import { t } from '../i18n';

export function NoEncontrado({ texto }: { texto?: string }) {
  return (
    <div className="pila">
      <h1>{texto ?? t('noEncontrado.titulo')}</h1>
      <p>
        <a href={enlace()}>{t('noEncontrado.volver')}</a>
      </p>
    </div>
  );
}
