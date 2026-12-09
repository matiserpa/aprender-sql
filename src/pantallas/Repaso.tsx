import { useState } from 'react';
import { buscarEjercicio, useEstado } from '../estado';
import { hoy } from '../lib/fecha';
import { CAJAS, pendientes } from '../lib/repaso';
import { t } from '../i18n';
import { EjercicioVista } from '../componentes/EjercicioVista';
import { Icono } from '../componentes/Iconos';

export function Repaso() {
  const { progreso, curso, registrarRepaso } = useEstado();
  const dia = hoy();
  const lista = pendientes(progreso.repaso, dia).filter((id) => buscarEjercicio(curso, id));
  const [actual, setActual] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);
  const [hechos, setHechos] = useState(0);

  const enCurso = actual ? buscarEjercicio(curso, actual) : null;
  const totalProximos = Object.keys(progreso.repaso).length;

  if (enCurso && actual) {
    return (
      <EjercicioVista
        key={actual}
        ejercicio={enCurso.ejercicio}
        encabezado={
          <div className="pila-8">
            <p className="comentario">
              {t('repaso.titulo')} · {t('aprender.modulo', { n: enCurso.modulo.numero })}
            </p>
            <h1 className="h2">
              {enCurso.ejercicio.titulo.startsWith('Pregunta')
                ? enCurso.modulo.titulo
                : enCurso.ejercicio.titulo}
            </h1>
          </div>
        }
        textoCorrecto={() => resultado ?? undefined}
        alCorregir={(correcto) => {
          if (resultado !== null) return;
          const caja = progreso.repaso[actual]?.caja ?? 0;
          registrarRepaso(actual, correcto);
          if (!correcto) {
            setResultado(t('repaso.fallo'));
            return;
          }
          setResultado(
            caja + 1 >= CAJAS.length
              ? t('repaso.dominado')
              : t('repaso.acierto', { dias: CAJAS[caja + 1] ?? 60 }),
          );
        }}
        pie={
          <div className="acciones">
            <button
              type="button"
              className="boton boton-principal"
              onClick={() => {
                setHechos((h) => h + 1);
                setResultado(null);
                const siguiente = lista.find((id) => id !== actual);
                setActual(siguiente ?? null);
              }}
              data-testid="siguiente"
            >
              {t('repaso.siguiente')} <Icono nombre="flecha" />
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="pila">
      <div className="pila-8">
        <h1>{t('repaso.titulo')}</h1>
        <p className="destacado">{t('repaso.intro')}</p>
      </div>
      {hechos > 0 && lista.length === 0 && (
        <div className="aviso aviso-ok" role="status">
          <p>{t('repaso.fin')}</p>
        </div>
      )}
      {lista.length === 0 ? (
        <div className="panel panel-cuerpo pila-16">
          <p>{t('repaso.nada')}</p>
          {totalProximos > 0 && (
            <p className="ayuda">{t('repaso.proximos', { n: totalProximos })}</p>
          )}
        </div>
      ) : (
        <div className="panel panel-cuerpo pila-16">
          <p data-testid="repaso-pendientes">{t('repaso.pendientes', { n: lista.length })}</p>
          <div>
            <button
              type="button"
              className="boton boton-principal"
              onClick={() => setActual(lista[0] ?? null)}
            >
              {t('repaso.empezar')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
