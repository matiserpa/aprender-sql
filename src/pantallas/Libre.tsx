import { useMemo, useState } from 'react';
import type { IdBase } from '../contenido/tipos';
import { useEstado } from '../estado';
import { nombresDeBase } from '../lib/evaluar';
import { traducirError } from '../lib/errores';
import { correrSobreBaseLimpia } from '../lib/motor';
import type { Evaluacion } from '../lib/evaluar';
import { t } from '../i18n';
import { EditorSQL } from '../componentes/EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from '../componentes/PanelEsquema';
import { Respuesta } from '../componentes/Respuesta';
import { TablaResultado } from '../componentes/TablaResultado';

export function Libre() {
  const { SQL, curso } = useEstado();
  const [idBase, setIdBase] = useState<IdBase>('tienda');
  const base = curso.bases[idBase];
  const tablas = useEsquema(SQL, base);
  const esquema = useMemo(
    () => Object.fromEntries(tablas.map((tb) => [tb.nombre, tb.columnas.map((c) => c.nombre)])),
    [tablas],
  );
  const [codigo, setCodigo] = useState('SELECT * FROM clientes;');
  const [error, setError] = useState<Evaluacion | null>(null);
  const [salida, setSalida] = useState<ReturnType<typeof correrSobreBaseLimpia> | null>(null);

  const ejecutar = () => {
    const r = correrSobreBaseLimpia(SQL, base, codigo);
    setSalida(r);
    setError(
      r.ok ? null : { tipo: 'error', error: traducirError(r.error, nombresDeBase(SQL, base)) },
    );
  };

  return (
    <div className="ejercicio">
      <div className="ejercicio-principal pila">
        <div className="pila-16">
          <h1>{t('libre.titulo')}</h1>
          <p className="destacado">{t('libre.intro')}</p>
        </div>
        <div className="campo">
          <label htmlFor="base-libre">{t('libre.base')}</label>
          <select
            id="base-libre"
            value={idBase}
            onChange={(e) => {
              setIdBase(e.target.value as IdBase);
              setSalida(null);
              setError(null);
            }}
          >
            {Object.values(curso.bases).map((b) => (
              <option key={b.id} value={b.id}>
                {b.nombre}
              </option>
            ))}
          </select>
          <p className="ayuda">{base.descripcion}</p>
        </div>
        <div className="pila-16">
          <EditorSQL
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={ejecutar}
            esquema={esquema}
            etiqueta={t('ej.editor')}
          />
          <div className="acciones">
            <button
              type="button"
              className="boton boton-principal"
              onClick={ejecutar}
              data-testid="ejecutar"
            >
              {t('ej.ejecutar')}
            </button>
            <span className="ayuda atajo" aria-hidden="true">
              {t('ej.atajo')}
            </span>
          </div>
        </div>
        <div aria-live="polite" className="pila-16">
          {error && <Respuesta evaluacion={error} />}
          {salida?.ok && salida.resultado && (
            <TablaResultado
              resultado={salida.resultado}
              titulo={t('res.titulo')}
              testid="resultado-usuario"
            />
          )}
          {salida?.ok && !salida.resultado && (
            <p className="ayuda">
              {salida.cambios > 0 ? t('res.cambios', { n: salida.cambios }) : t('res.sinFilas')}
            </p>
          )}
        </div>
      </div>
      <aside className="ejercicio-lateral">
        <details className="esquema-plegable" open={pantallaAncha()}>
          <summary>{t('esquema.titulo')}</summary>
          <PanelEsquema SQL={SQL} base={base} tablas={tablas} />
        </details>
      </aside>
    </div>
  );
}
