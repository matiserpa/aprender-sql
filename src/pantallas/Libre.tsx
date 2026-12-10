import { useMemo, useState } from 'react';
import type { IdBase } from '../contenido/tipos';
import { useEstado, useMotor } from '../estado';
import { nombresDeBase } from '../lib/evaluar';
import { traducirError } from '../lib/errores';
import { correrSobreBaseLimpia } from '../lib/motor';
import type { Evaluacion } from '../lib/evaluar';
import { t } from '../i18n';
import { EditorSQL } from '../componentes/EditorSQL';
import { PanelEsquema, pantallaAncha, useEsquema } from '../componentes/PanelEsquema';
import { Respuesta } from '../componentes/Respuesta';
import { TablaResultado } from '../componentes/TablaResultado';
import { BotonEjecutar, Salida, reemplazarPalabra } from '../componentes/EjercicioVista';
import { Icono } from '../componentes/Iconos';
import { Atajos } from '../componentes/Atajos';
import { guardarBorrador, leerBorrador } from '../lib/borradores';

export function Libre() {
  const { curso } = useEstado();
  const SQL = useMotor();
  // La práctica libre recuerda tu última consulta y la base elegida.
  const [guardado] = useState(() => leerBorrador('libre'));
  const [idBase, setIdBase] = useState<IdBase>(() =>
    guardado?.base && guardado.base in curso.bases ? (guardado.base as IdBase) : 'tienda',
  );
  const base = curso.bases[idBase];
  const tablas = useEsquema(SQL, base);
  const esquema = useMemo(
    () => Object.fromEntries(tablas.map((tb) => [tb.nombre, tb.columnas.map((c) => c.nombre)])),
    [tablas],
  );
  const [codigo, setCodigoBase] = useState(guardado?.codigo ?? 'SELECT * FROM clientes;');
  const setCodigo = (v: string) => {
    setCodigoBase(v);
    guardarBorrador('libre', v, idBase);
  };
  const [error, setError] = useState<Evaluacion | null>(null);
  const [salida, setSalida] = useState<ReturnType<typeof correrSobreBaseLimpia> | null>(null);

  const ejecutar = () => {
    if (!codigo.replace(/--.*$/gm, '').trim()) {
      setSalida(null);
      setError({ tipo: 'error', error: { codigo: 'vacia', original: '' } });
      return;
    }
    const r = correrSobreBaseLimpia(SQL, base, codigo);
    setSalida(r);
    setError(
      r.ok ? null : { tipo: 'error', error: traducirError(r.error, nombresDeBase(SQL, base)) },
    );
  };

  return (
    <div className="ejercicio">
      <div className="ejercicio-principal">
        <div className="pila-8">
          <p className="comentario">{t('libre.comentario')}</p>
          <h1 className="h2">{t('libre.titulo')}</h1>
          <p className="ayuda">{t('libre.intro')}</p>
        </div>
        <div className="campo">
          <label htmlFor="base-libre">{t('libre.base')}</label>
          <select
            id="base-libre"
            value={idBase}
            onChange={(e) => {
              setIdBase(e.target.value as IdBase);
              guardarBorrador('libre', codigo, e.target.value);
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
        <section className="panel" aria-labelledby="editor-tit">
          <header className="panel-cab">
            <span className="titulo" id="editor-tit">
              <Icono nombre="archivo" /> practica_libre.sql
            </span>
            <BotonEjecutar onClick={ejecutar} texto={t('ej.ejecutar')} principal />
          </header>
          <EditorSQL
            valor={codigo}
            alCambiar={setCodigo}
            alEjecutar={ejecutar}
            esquema={esquema}
            etiqueta={t('ej.editor')}
            enfocar
          />
          <Atajos />
        </section>
        <Salida evaluacion={null}>
          {error ? (
            <Respuesta
              evaluacion={error}
              alUsarSugerencia={(de, a) => setCodigo(reemplazarPalabra(codigo, de, a))}
            />
          ) : salida?.ok && salida.resultado ? (
            <>
              {(salida.tablas ?? 1) > 1 && (
                <p className="salida-vacia" role="status" data-testid="varias-consultas">
                  {t('libre.varias', { n: salida.tablas ?? 1 })}
                </p>
              )}
              <TablaResultado
                resultado={salida.resultado}
                titulo={t('res.titulo')}
                testid="resultado-usuario"
              />
            </>
          ) : salida?.ok ? (
            <p className="salida-vacia" role="status">
              {salida.cambios > 0 ? t('res.cambios', { n: salida.cambios }) : t('res.sinFilas')}
            </p>
          ) : undefined}
        </Salida>
      </div>
      <aside className="ejercicio-lateral" aria-label={t('esquema.titulo')}>
        <details className="esquema-plegable panel" open={pantallaAncha()}>
          <summary>
            <Icono nombre="base" /> {base.id}.db
          </summary>
          <PanelEsquema SQL={SQL} base={base} tablas={tablas} />
        </details>
      </aside>
    </div>
  );
}
