import { useEffect, useMemo, useRef, useState } from 'react';
import { useEstado } from '../estado';
import { nombresDeBase } from '../lib/evaluar';
import { traducirError } from '../lib/errores';
import { correrSobreBaseLimpia, type Ejecucion } from '../lib/motor';
import { resaltar } from '../lib/resaltar';
import { t } from '../i18n';
import { Icono } from './Iconos';
import { Respuesta } from './Respuesta';
import { TablaResultado } from './TablaResultado';

/** Consultas para probar desde la portada, todas sobre la base de la tienda. */
const CONSULTAS = [
  {
    id: 'primeros',
    sql: '-- trae el nombre y el precio de 4 productos\nSELECT nombre, precio\nFROM productos\nLIMIT 4;',
  },
  {
    id: 'caros',
    sql: '-- los 3 productos más caros\nSELECT nombre, precio\nFROM productos\nORDER BY precio DESC\nLIMIT 3;',
  },
  {
    id: 'categorias',
    sql: '-- cuántos productos hay por categoría\nSELECT categoria, COUNT(*) AS productos\nFROM productos\nGROUP BY categoria;',
  },
] as const;

const conMovimiento = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Portada viva: la consulta se escribe sola, se ejecuta y las filas aparecen una a una.
 * Después puedes editarla y ejecutarla ahí mismo: el primer logro, antes de entrar al curso.
 */
export function PortadaViva() {
  const { SQL, curso } = useEstado();
  const base = curso.bases.tienda;
  const [codigo, setCodigo] = useState('');
  const [objetivo, setObjetivo] = useState<string>(CONSULTAS[0].sql);
  const [elegida, setElegida] = useState<string>(CONSULTAS[0].id);
  const [salida, setSalida] = useState<Ejecucion | null>(null);
  const [vuelta, setVuelta] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const escribiendo = codigo !== objetivo;

  // Escribe la consulta letra por letra. Sin movimiento, aparece entera.
  useEffect(() => {
    if (!escribiendo) return;
    const paso = conMovimiento() ? 1 : objetivo.length;
    const id = window.setTimeout(
      () => setCodigo(objetivo.slice(0, codigo.length + paso)),
      codigo.length === 0 ? 350 : 28,
    );
    return () => window.clearTimeout(id);
  }, [codigo, objetivo, escribiendo]);

  const ejecutar = (sql: string) => {
    if (!SQL) return;
    setSalida(correrSobreBaseLimpia(SQL, base, sql));
    setVuelta((v) => v + 1);
  };

  // Al terminar de escribir, se ejecuta sola.
  const listo = !escribiendo && codigo.length > 0;
  const yaCorrio = useRef('');
  useEffect(() => {
    if (listo && SQL && yaCorrio.current !== objetivo) {
      yaCorrio.current = objetivo;
      const id = window.setTimeout(() => {
        setSalida(correrSobreBaseLimpia(SQL, base, objetivo));
        setVuelta((v) => v + 1);
      }, 250);
      return () => window.clearTimeout(id);
    }
  }, [listo, SQL, base, objetivo]);

  const probar = (c: (typeof CONSULTAS)[number]) => {
    setElegida(c.id);
    setSalida(null);
    setCodigo('');
    setObjetivo(c.sql);
  };

  const error = useMemo(
    () =>
      salida && !salida.ok && SQL ? traducirError(salida.error, nombresDeBase(SQL, base)) : null,
    [salida, SQL, base],
  );

  const editar = (v: string) => {
    setCodigo(v);
    setObjetivo(v);
    yaCorrio.current = v;
    setElegida('');
  };

  return (
    <figure className="panel vista-editor portada-viva" aria-label={t('inicio.ejemploAria')}>
      <div className="panel-cab">
        <span className="titulo">
          <Icono nombre="archivo" /> primera_consulta.sql
        </span>
        <button
          type="button"
          className="boton boton-secundario"
          onClick={() => ejecutar(codigo)}
          disabled={!SQL || escribiendo}
          data-testid="portada-ejecutar"
        >
          <Icono nombre="play" /> {t('ej.ejecutar')}
        </button>
      </div>
      <div className="codigo-capas">
        <pre className="codigo-vista" aria-hidden="true">
          {resaltar(codigo).map((p, i) =>
            p.tipo === 't' ? (
              p.texto
            ) : (
              <span key={i} className={p.tipo}>
                {p.texto}
              </span>
            ),
          )}
          {escribiendo && <span className="cursor-escribe" />}
          {'\n'}
        </pre>
        <textarea
          ref={area}
          className="codigo-editable"
          value={codigo}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={t('inicio.editarAria')}
          readOnly={escribiendo}
          onChange={(e) => editar(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              ejecutar(codigo);
            }
          }}
          data-testid="portada-editor"
        />
      </div>
      <div className="portada-probar" role="group" aria-label={t('inicio.probarAria')}>
        <span className="ayuda">{t('inicio.probar')}</span>
        {CONSULTAS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="boton boton-texto"
            aria-pressed={elegida === c.id}
            onClick={() => probar(c)}
            data-testid={`portada-${c.id}`}
          >
            {t(`inicio.consulta.${c.id}`)}
          </button>
        ))}
      </div>
      <div className="portada-salida" aria-live="polite" data-testid="portada-salida">
        {error ? (
          <Respuesta evaluacion={{ tipo: 'error', error }} />
        ) : salida?.ok && salida.resultado ? (
          <div key={vuelta} className="filas-entran">
            <TablaResultado resultado={salida.resultado} titulo={t('res.titulo')} />
          </div>
        ) : salida?.ok ? (
          <p className="salida-vacia">{t('res.sinFilas')}</p>
        ) : (
          <p className="salida-vacia portada-espera">{t('inicio.esperando')}</p>
        )}
      </div>
    </figure>
  );
}
