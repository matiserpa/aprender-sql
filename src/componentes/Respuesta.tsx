import type { Evaluacion } from '../lib/evaluar';
import { mensajeError, mensajeVeredicto } from '../i18n/mensajes';
import { t } from '../i18n';
import { TablaResultado } from './TablaResultado';
import { Icono } from './Iconos';

/** Muestra la corrección en el momento: error traducido, o resultado con su veredicto. */
export function Respuesta({
  evaluacion,
  textoCorrecto,
  mostrarEsperado = true,
}: {
  evaluacion: Evaluacion;
  textoCorrecto?: string;
  mostrarEsperado?: boolean;
}) {
  if (evaluacion.tipo === 'error') {
    const m = mensajeError(evaluacion.error);
    return (
      <div className="aviso aviso-mal" role="alert" data-testid="respuesta-error">
        <p className="aviso-titulo">{t('err.titulo')}</p>
        <p>{m.principal}</p>
        {m.sugerencia && <p className="sugerencia">{m.sugerencia}</p>}
        {(evaluacion.error.codigo === 'columna' || evaluacion.error.codigo === 'tabla') && (
          <p className="ayuda">{t('err.mirarEsquema')}</p>
        )}
        {evaluacion.error.original && (
          <details className="original">
            <summary>SQLite</summary>
            <p className="mono">{t('err.original', { original: evaluacion.error.original })}</p>
          </details>
        )}
      </div>
    );
  }
  const { veredicto, usuario, esperado, cambios } = evaluacion;
  return (
    <div className="pila-16">
      {veredicto.correcto ? (
        <div className="aviso aviso-ok" role="status" data-testid="respuesta-ok">
          <p className="aviso-titulo">
            <Icono nombre="check" /> {t('ej.correcto')}
          </p>
          <p>{textoCorrecto ?? mensajeVeredicto(veredicto)}</p>
        </div>
      ) : (
        <div className="aviso aviso-mal" role="alert" data-testid="respuesta-mal">
          <p className="aviso-titulo">{t('ej.casi')}</p>
          <p>{mensajeVeredicto(veredicto)}</p>
        </div>
      )}
      {cambios > 0 && !usuario && <p className="ayuda">{t('res.cambios', { n: cambios })}</p>}
      {usuario && (
        <TablaResultado resultado={usuario} titulo={t('res.tuyo')} testid="resultado-usuario" />
      )}
      {!veredicto.correcto && mostrarEsperado && esperado && (
        <details className="esperado">
          <summary>{t('res.esperado')}</summary>
          <TablaResultado resultado={esperado} titulo={t('res.esperado')} />
        </details>
      )}
    </div>
  );
}
