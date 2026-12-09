import { useEstado } from '../estado';
import { siguientePaso } from '../lib/avance';
import { hoy } from '../lib/fecha';
import { rachaVigente } from '../lib/progreso';
import { pendientes } from '../lib/repaso';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { Icono } from '../componentes/Iconos';

export function Inicio() {
  const { progreso, curso, marcarBienvenida } = useEstado();
  const dia = hoy();
  const paso = siguientePaso(progreso, curso.modulos);
  const porRepasar = pendientes(progreso.repaso, dia).length;
  const racha = rachaVigente(progreso, dia);

  if (!progreso.bienvenidaVista) {
    return (
      <div className="pila bienvenida">
        <p className="sobre">{t('app.lema')}</p>
        <h1>{t('inicio.bienvenida.titulo')}</h1>
        <p className="destacado">{t('inicio.bienvenida.texto')}</p>
        <ol className="pasos">
          <li>{t('inicio.paso1')}</li>
          <li>{t('inicio.paso2')}</li>
          <li>{t('inicio.paso3')}</li>
        </ol>
        <div>
          <a
            className="boton boton-principal"
            href={enlace('modulo', 'm1')}
            onClick={marcarBienvenida}
          >
            {t('inicio.empezar')} <Icono nombre="flecha" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="pila">
      <h1>{t('inicio.hoy')}</h1>
      <div className="tarjetas">
        <section className="tarjeta tarjeta-destacada pila-16" aria-labelledby="sig">
          <h2 id="sig" className="h3">
            {t('inicio.continuar')}
          </h2>
          {paso ? (
            <>
              <p>
                {paso.tipo === 'ejercicio'
                  ? t('inicio.siguienteEjercicio', {
                      modulo: paso.modulo.numero,
                      n: paso.indice + 1,
                      titulo: paso.modulo.ejercicios[paso.indice]?.titulo ?? '',
                    })
                  : t('inicio.siguienteParcial', { modulo: paso.modulo.numero })}
              </p>
              <div>
                <a
                  className="boton boton-principal"
                  href={
                    paso.tipo === 'ejercicio'
                      ? enlace('ejercicio', paso.modulo.id, paso.indice + 1)
                      : enlace('parcial', paso.modulo.id)
                  }
                >
                  {t('inicio.continuar')} <Icono nombre="flecha" />
                </a>
              </div>
            </>
          ) : (
            <p>{t('inicio.todoHecho')}</p>
          )}
        </section>

        <section className="tarjeta pila-16" aria-labelledby="rep">
          <h2 id="rep" className="h3">
            {t('nav.repaso')}
          </h2>
          <p>
            {porRepasar === 0
              ? t('inicio.repasoNada')
              : porRepasar === 1
                ? t('inicio.repasoUno')
                : t('inicio.repasoPendiente', { n: porRepasar })}
          </p>
          {porRepasar > 0 && (
            <div>
              <a className="boton boton-secundario" href={enlace('repaso')}>
                {t('repaso.empezar')}
              </a>
            </div>
          )}
        </section>

        <section className="tarjeta pila-16" aria-labelledby="racha">
          <h2 id="racha" className="h3">
            {t('inicio.racha')}
          </h2>
          <p className="racha" data-testid="racha">
            <Icono nombre="fuego" />{' '}
            {racha === 1 ? t('inicio.dia') : t('inicio.dias', { n: racha })}
          </p>
        </section>
      </div>
    </div>
  );
}
