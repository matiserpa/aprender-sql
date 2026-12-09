import { useMemo } from 'react';
import { useEstado } from '../estado';
import { medicionDisponible } from '../lib/medicion';
import { ejercicioResuelto, moduloCompleto, siguientePaso } from '../lib/avance';
import { archivoEjercicio, carpetaModulo } from '../lib/archivos';
import { hoy } from '../lib/fecha';
import { correrSobreBaseLimpia } from '../lib/motor';
import { rachaVigente, semanaRacha } from '../lib/progreso';
import { pendientes } from '../lib/repaso';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { Icono } from '../componentes/Iconos';
import { TablaResultado } from '../componentes/TablaResultado';

const CONSULTA_PORTADA = 'SELECT nombre, precio\nFROM productos\nLIMIT 4;';

/** La portada muestra una consulta real ejecutada sobre la base de práctica: lo que vas a hacer. */
function VentanaEjemplo() {
  const { SQL, curso } = useEstado();
  const r = useMemo(
    () => (SQL ? correrSobreBaseLimpia(SQL, curso.bases.tienda, CONSULTA_PORTADA) : null),
    [SQL, curso],
  );
  return (
    <figure
      className="panel vista-editor"
      style={{ margin: 0 }}
      aria-label={t('inicio.ejemploAria')}
    >
      <div className="panel-cab">
        <span className="titulo">
          <Icono nombre="archivo" /> primera_consulta.sql
        </span>
        <span>tienda.db</span>
      </div>
      <pre className="codigo-vista">
        <span className="c">-- {t('inicio.ejemploComentario')}</span>
        {'\n'}
        <span className="k">SELECT</span> nombre, precio{'\n'}
        <span className="k">FROM</span> productos{'\n'}
        <span className="k">LIMIT</span> <span className="n">4</span>;
      </pre>
      {r?.ok && r.resultado && <TablaResultado resultado={r.resultado} titulo={t('res.titulo')} />}
    </figure>
  );
}

export function Inicio() {
  const { progreso, curso, marcarBienvenida, elegirMedir } = useEstado();
  const preguntarMedicion = medicionDisponible() && progreso.medir === null;
  const dia = hoy();
  const paso = siguientePaso(progreso, curso.modulos);
  const porRepasar = pendientes(progreso.repaso, dia).length;
  const racha = rachaVigente(progreso, dia);
  const semana = semanaRacha(progreso, dia);
  const hoyHecho = progreso.racha.ultimoDia === dia;

  if (!progreso.bienvenidaVista) {
    return (
      <div className="portada">
        <div className="pila">
          <div className="pila-16">
            <p className="comentario">{t('app.lema')}</p>
            <h1>{t('inicio.bienvenida.titulo')}</h1>
            <p className="destacado">{t('inicio.bienvenida.texto')}</p>
          </div>
          <ol className="pasos">
            <li>
              <span aria-hidden="true">01</span>
              <span>{t('inicio.paso1')}</span>
            </li>
            <li>
              <span aria-hidden="true">02</span>
              <span>{t('inicio.paso2')}</span>
            </li>
            <li>
              <span aria-hidden="true">03</span>
              <span>{t('inicio.paso3')}</span>
            </li>
          </ol>
          {preguntarMedicion ? (
            <section
              className="panel pregunta-medir panel-cuerpo"
              aria-labelledby="medir-tit"
              data-testid="pregunta-medir"
            >
              <h2 className="h3" id="medir-tit">
                {t('medir.titulo')}
              </h2>
              <p>
                {t('medir.texto')} <a href={enlace('legal')}>{t('medir.mas')}</a>
              </p>
              <div className="pregunta-medir-botones">
                <button
                  type="button"
                  className="boton boton-secundario"
                  onClick={() => elegirMedir('si')}
                  data-testid="medir-si"
                >
                  {t('medir.si')}
                </button>
                <button
                  type="button"
                  className="boton boton-secundario"
                  onClick={() => elegirMedir('no')}
                  data-testid="medir-no"
                >
                  {t('medir.no')}
                </button>
              </div>
            </section>
          ) : (
            <div className="acciones">
              <a
                className="boton boton-principal"
                href={enlace('modulo', 'm1')}
                onClick={marcarBienvenida}
              >
                {t('inicio.empezar')} <Icono nombre="flecha" />
              </a>
              <span className="ayuda">{t('inicio.sinCuenta')}</span>
            </div>
          )}
        </div>
        <VentanaEjemplo />
      </div>
    );
  }

  const disponibles = curso.modulos.filter((m) => m.disponible);
  const completos = disponibles.filter((m) => moduloCompleto(progreso, m)).length;
  const caso = curso.casos.find((c) => {
    const req = curso.modulos.find((m) => m.id === c.requiere);
    const abierto = !req || progreso.parciales[req.id]?.aprobado === true;
    return abierto && c.pasos.some((p) => !ejercicioResuelto(progreso, p.ejercicio.id));
  });

  const destino = paso
    ? paso.tipo === 'ejercicio'
      ? enlace('ejercicio', paso.modulo.id, paso.indice + 1)
      : enlace('parcial', paso.modulo.id)
    : null;
  const archivo = paso
    ? `${carpetaModulo(paso.modulo)}/${
        paso.tipo === 'ejercicio'
          ? archivoEjercicio(paso.modulo.ejercicios[paso.indice]!, paso.indice)
          : 'parcial.sql'
      }`
    : '';

  return (
    <div className="pila">
      <h1>{t('inicio.hoy')}</h1>
      <div className="tarjetas">
        <section className="panel panel-destacado" aria-labelledby="sig">
          <header className="panel-cab">
            <span className="titulo" id="sig">
              <Icono nombre="play" /> {t('inicio.continuar')}
            </span>
          </header>
          <div className="panel-cuerpo pila-16">
            {paso ? (
              <>
                <p className="mono">{archivo}</p>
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
                  <a className="boton boton-principal" href={destino ?? '#'}>
                    {t('inicio.continuar')} <Icono nombre="flecha" />
                  </a>
                </div>
              </>
            ) : (
              <p>{t('inicio.todoHecho')}</p>
            )}
            <div className="pila-8 avance-curso" data-testid="avance-curso">
              <p className="ayuda">
                {t('inicio.avanceCurso', { n: completos, total: disponibles.length })}
              </p>
              <div
                className="barra-avance"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={disponibles.length}
                aria-valuenow={completos}
                aria-label={t('inicio.avanceCurso', { n: completos, total: disponibles.length })}
              >
                <span
                  style={{ width: `${(completos / Math.max(1, disponibles.length)) * 100}%` }}
                />
              </div>
            </div>
            {caso && (
              <a className="caso-aviso" href={enlace('caso', caso.id)} data-testid="caso-aviso">
                <Icono nombre="tarea" />
                <span>
                  <strong>{t('inicio.casoAbierto')}</strong> {caso.titulo}
                </span>
                <Icono nombre="flecha" />
              </a>
            )}
          </div>
        </section>

        <div className="pila-16">
          <section className="panel" aria-labelledby="racha-tit">
            <header className="panel-cab">
              <span className="titulo" id="racha-tit">
                {t('inicio.racha')}
              </span>
            </header>
            <div className="panel-cuerpo pila-16">
              <p className={`cifra ${racha > 0 ? 'cifra-viva' : ''}`} data-testid="racha">
                <Icono nombre="fuego" />{' '}
                {racha === 1 ? t('inicio.dia') : t('inicio.dias', { n: racha })}
              </p>
              <ol className="semana" aria-label={t('inicio.semana')} data-testid="semana">
                {semana.map((d) => {
                  const fecha = new Date(`${d.dia}T12:00:00`);
                  return (
                    <li key={d.dia} className={d.activo ? 'activo' : undefined}>
                      <span aria-hidden="true">
                        {fecha.toLocaleDateString('es', { weekday: 'narrow' })}
                      </span>
                      <span className="sr">
                        {fecha.toLocaleDateString('es', { weekday: 'long', day: 'numeric' })}:{' '}
                        {d.activo ? t('inicio.diaHecho') : t('inicio.diaVacio')}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="ayuda">
                {hoyHecho
                  ? t('inicio.rachaHoy', { n: progreso.racha.mejor })
                  : racha > 0
                    ? t('inicio.rachaSeguir')
                    : t('inicio.rachaEmpezar')}
              </p>
            </div>
          </section>
          <section className="panel" aria-labelledby="rep">
            <header className="panel-cab">
              <span className="titulo" id="rep">
                {t('nav.repaso')}
              </span>
            </header>
            <div className="panel-cuerpo pila-16">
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
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
