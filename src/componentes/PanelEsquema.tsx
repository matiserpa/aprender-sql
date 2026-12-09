import { useMemo, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import type { Base } from '../contenido/tipos';
import { abrirBase, ejecutar, leerEsquema, type Resultado, type Tabla } from '../lib/motor';
import { t } from '../i18n';
import { TablaResultado } from './TablaResultado';

export function useEsquema(SQL: SqlJsStatic, base: Base): Tabla[] {
  return useMemo(() => {
    const db = abrirBase(SQL, base);
    try {
      return leerEsquema(db);
    } finally {
      db.close();
    }
  }, [SQL, base]);
}

const VISTA_PREVIA = 5;

/** En escritorio el panel de tablas arranca abierto; en el celular, cerrado para no alargar la pantalla. */
export const pantallaAncha = () =>
  typeof window !== 'undefined' && window.matchMedia('(min-width: 1200px)').matches;

export function PanelEsquema({
  SQL,
  base,
  tablas,
}: {
  SQL: SqlJsStatic;
  base: Base;
  tablas: Tabla[];
}) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const [datos, setDatos] = useState<Resultado | null>(null);

  const alternar = (nombre: string) => {
    if (abierta === nombre) {
      setAbierta(null);
      return;
    }
    const db = abrirBase(SQL, base);
    const r = ejecutar(db, `SELECT * FROM "${nombre}" LIMIT ${VISTA_PREVIA}`);
    db.close();
    setDatos(r.ok ? r.resultado : null);
    setAbierta(nombre);
  };

  return (
    <section className="esquema" aria-label={base.nombre}>
      <p className="esquema-titulo">
        <strong>{base.nombre}.</strong> {base.descripcion}
      </p>
      <ul className="esquema-lista">
        {tablas.map((tabla) => (
          <li key={tabla.nombre} className="esquema-tabla">
            <div className="esquema-cabeza">
              <strong className="mono">{tabla.nombre}</strong>
              <span className="ayuda">{t('esquema.filas', { n: tabla.filas })}</span>
            </div>
            <ul className="esquema-columnas">
              {tabla.columnas.map((c) => (
                <li key={c.nombre}>
                  <span className="mono">{c.nombre}</span> <span className="tipo">{c.tipo}</span>
                  {c.clavePrimaria && <span className="marca-clave"> · {t('esquema.clave')}</span>}
                  {c.referencia && (
                    <span className="ref-fk"> · {t('esquema.ref', { ref: c.referencia })}</span>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="boton boton-texto"
              aria-expanded={abierta === tabla.nombre}
              onClick={() => alternar(tabla.nombre)}
            >
              {abierta === tabla.nombre
                ? t('esquema.ocultarDatos')
                : t('esquema.verDatos', { tabla: tabla.nombre })}
            </button>
            {abierta === tabla.nombre && datos && (
              <TablaResultado
                resultado={datos}
                titulo={t('esquema.primeras', { n: VISTA_PREVIA, tabla: tabla.nombre })}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
