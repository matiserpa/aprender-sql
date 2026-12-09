import { useRef, useState } from 'react';
import { useEstado } from '../estado';
import { moduloCompleto, resueltosDe } from '../lib/avance';
import { hoy } from '../lib/fecha';
import { exportar, importar, rachaVigente } from '../lib/progreso';
import { pendientes } from '../lib/repaso';
import { calcularLogros, cursoTerminado } from '../lib/logros';
import { formatoNota, t } from '../i18n';
import { Icono } from '../componentes/Iconos';
import { TarjetaCurso } from '../componentes/TarjetaCurso';

export function Progreso() {
  const { progreso, curso, reemplazarProgreso, borrarProgreso } = useEstado();
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'mal'; texto: string } | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);
  const dia = hoy();
  const disponibles = curso.modulos.filter((m) => m.disponible);
  const completos = disponibles.filter((m) => moduloCompleto(progreso, m)).length;
  const resueltos = Object.values(progreso.ejercicios).filter((e) => e.resuelto).length;
  const logros = calcularLogros(progreso, curso);
  const totalEj = disponibles.reduce((s, m) => s + m.ejercicios.length, 0);

  const descargar = () => {
    const blob = new Blob([exportar(progreso)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sequelo-progreso-${dia}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const cargarArchivo = async (f: File) => {
    const r = importar(await f.text());
    if (r.ok) {
      reemplazarProgreso(r.progreso);
      setAviso({ tipo: 'ok', texto: t('progreso.importado') });
    } else {
      setAviso({ tipo: 'mal', texto: t(`progreso.err.${r.error}`) });
    }
    if (archivo.current) archivo.current.value = '';
  };

  return (
    <div className="pila">
      <div className="pila-8">
        <p className="comentario">{t('progreso.comentario')}</p>
        <h1>{t('progreso.titulo')}</h1>
      </div>
      <dl className="cifras">
        <div>
          <dt>{t('progreso.modulos')}</dt>
          <dd data-testid="cifra-modulos">
            {completos} / {curso.modulos.length}
          </dd>
        </div>
        <div>
          <dt>{t('progreso.ejercicios')}</dt>
          <dd data-testid="cifra-ejercicios">
            {resueltos} / {totalEj}
          </dd>
        </div>
        <div>
          <dt>{t('progreso.racha')}</dt>
          <dd>
            {rachaVigente(progreso, dia)}
            <span className="ayuda">{t('progreso.mejorRacha', { n: progreso.racha.mejor })}</span>
          </dd>
        </div>
        <div>
          <dt>{t('progreso.repaso')}</dt>
          <dd>{pendientes(progreso.repaso, dia).length}</dd>
        </div>
      </dl>

      <section className="pila-16" aria-labelledby="lg" data-testid="logros">
        <div className="pila-8">
          <h2 id="lg">{t('logros.titulo')}</h2>
          <p className="ayuda">
            {t('logros.intro', { n: logros.filter((l) => l.logrado).length, total: logros.length })}
          </p>
        </div>
        {(['curso', 'habito'] as const).map((g) => (
          <div key={g} className="pila-8">
            <h3 className="comentario">{t(`logros.grupo.${g}`)}</h3>
            <ul className="logros">
              {logros
                .filter((l) => l.grupo === g)
                .map((l) => (
                  <li
                    key={l.id}
                    className={`logro ${l.logrado ? 'logrado' : ''}`}
                    data-testid={`logro-${l.id}`}
                    data-logrado={l.logrado}
                  >
                    <span className="logro-ico" aria-hidden="true">
                      <Icono nombre={l.logrado ? l.icono : 'candado'} />
                    </span>
                    <span className="pila-4">
                      <strong>{t(`logros.${l.id}.titulo`)}</strong>
                      <span className="ayuda">{t(`logros.${l.id}.como`)}</span>
                      <span className="sr">
                        {l.logrado ? t('logros.conseguido') : t('logros.pendiente')}
                      </span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      <TarjetaCurso terminado={cursoTerminado(progreso, curso)} modulos={disponibles.length} />

      <section className="pila-16" aria-labelledby="pm">
        <h2 id="pm">{t('progreso.porModulo')}</h2>
        <ul className="por-modulo">
          {disponibles.map((m) => {
            const hechos = resueltosDe(progreso, m);
            const nota = progreso.parciales[m.id];
            return (
              <li key={m.id} className="panel panel-cuerpo pila-16">
                <div className="fila-entre">
                  <strong>
                    {t('aprender.modulo', { n: m.numero })} · {m.titulo}
                  </strong>
                  {nota && (
                    <span className="etiqueta etiqueta-ok">
                      {t('modulo.parcialNota', { nota: formatoNota(nota.mejor) })}
                    </span>
                  )}
                </div>
                <div
                  className="barra-avance"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={m.ejercicios.length}
                  aria-valuenow={hechos}
                  aria-label={t('aprender.avance', { hechos, total: m.ejercicios.length })}
                >
                  <span style={{ width: `${(hechos / m.ejercicios.length) * 100}%` }} />
                </div>
                <span className="ayuda">
                  {t('aprender.avance', { hechos, total: m.ejercicios.length })}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel panel-cuerpo pila-16" aria-labelledby="gp">
        <h2 id="gp" className="h3">
          {t('progreso.guardar')}
        </h2>
        <p>{t('progreso.guardarTexto')}</p>
        <div className="acciones">
          <button
            type="button"
            className="boton boton-secundario"
            onClick={descargar}
            data-testid="exportar"
          >
            {t('progreso.exportar')}
          </button>
          <label className="boton boton-secundario archivo">
            {t('progreso.importar')}
            <input
              ref={archivo}
              type="file"
              accept="application/json,.json"
              className="sr"
              data-testid="importar"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void cargarArchivo(f);
              }}
            />
          </label>
        </div>
        <div aria-live="polite">
          {aviso && (
            <div
              className={`aviso ${aviso.tipo === 'ok' ? 'aviso-ok' : 'aviso-mal'}`}
              data-testid="aviso-progreso"
            >
              <p>{aviso.texto}</p>
            </div>
          )}
        </div>
      </section>

      <section className="pila-16" aria-labelledby="bp">
        <h2 id="bp" className="h3">
          {t('progreso.borrar')}
        </h2>
        <p className="ayuda">{t('progreso.borrarAviso')}</p>
        {confirmar ? (
          <div className="acciones">
            <button
              type="button"
              className="boton boton-peligro"
              onClick={() => {
                borrarProgreso();
                setConfirmar(false);
                setAviso({ tipo: 'ok', texto: t('progreso.borrado') });
              }}
            >
              {t('progreso.borrarConfirmar')}
            </button>
            <button type="button" className="boton boton-texto" onClick={() => setConfirmar(false)}>
              {t('progreso.borrarCancelar')}
            </button>
          </div>
        ) : (
          <div>
            <button type="button" className="boton boton-texto" onClick={() => setConfirmar(true)}>
              {t('progreso.borrar')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
