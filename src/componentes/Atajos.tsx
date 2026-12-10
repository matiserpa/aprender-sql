import { t } from '../i18n';
import { teclaMod } from './EjercicioVista';

/** Ayuda plegable con los atajos del editor. Se abre como un botón y no ocupa lugar. */
export function Atajos() {
  const mod = teclaMod();
  const filas: [string[], string][] = [
    [[mod, '↵'], t('atajos.ejecutar')],
    [['Tab'], t('atajos.completar')],
    [[mod, '/'], t('atajos.comentar')],
    [['Esc'], t('atajos.salir')],
  ];
  return (
    <details className="atajos" data-testid="atajos">
      <summary className="boton boton-texto">
        <span aria-hidden="true">⌨</span> {t('atajos.titulo')}
      </summary>
      <dl className="atajos-lista">
        {filas.map(([teclas, que]) => (
          <div key={que}>
            <dt>
              {teclas.map((k, i) => (
                <span key={k}>
                  {i > 0 && ' + '}
                  <kbd>{k}</kbd>
                </span>
              ))}
            </dt>
            <dd>{que}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
