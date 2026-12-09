import { useState } from 'react';
import { useEstado } from '../estado';
import { t } from '../i18n';

const sinTildes = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function Glosario() {
  const { curso } = useEstado();
  const [q, setQ] = useState('');
  const filtro = sinTildes(q.trim());
  const terminos = curso.glosario
    .filter((g) => !filtro || sinTildes(`${g.termino} ${g.definicion}`).includes(filtro))
    .sort((a, b) => a.termino.localeCompare(b.termino, 'es'));

  return (
    <div className="pila">
      <div className="pila-8">
        <p className="comentario">{t('glosario.comentario', { n: curso.glosario.length })}</p>
        <h1>{t('glosario.titulo')}</h1>
        <p className="destacado">{t('glosario.intro')}</p>
      </div>
      <div className="campo">
        <label htmlFor="buscar-glosario">{t('glosario.buscar')}</label>
        <input
          id="buscar-glosario"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div aria-live="polite">
        {terminos.length === 0 && <p>{t('glosario.sinResultados', { q })}</p>}
      </div>
      <dl className="glosario">
        {terminos.map((g) => {
          const fuente = curso.fuentes[g.fuente];
          return (
            <div key={g.termino} className="glosario-item">
              <dt>{g.termino}</dt>
              <dd className="pila-16">
                <p>{g.definicion}</p>
                {g.ejemplo && <code className="mono">{g.ejemplo}</code>}
                {fuente && (
                  <a
                    className="boton boton-texto boton-fuente"
                    href={fuente.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('glosario.fuente')}: {fuente.titulo} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
