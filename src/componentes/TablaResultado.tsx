import type { Resultado, Valor } from '../lib/motor';
import { t } from '../i18n';

const MAX_FILAS = 200;

function celda(v: Valor) {
  if (v === null) return <span className="nulo">{t('res.nulo')}</span>;
  if (v instanceof Uint8Array) return `[${v.length} bytes]`;
  return String(v);
}

export function TablaResultado({
  resultado,
  titulo,
  testid,
}: {
  resultado: Resultado;
  titulo: string;
  testid?: string;
}) {
  const n = resultado.filas.length;
  const cuenta = n === 1 ? t('res.fila') : t('res.filas', { n });
  return (
    <div
      className="tabla-caja"
      role="region"
      aria-label={`${titulo}: ${cuenta}`}
      tabIndex={0}
      data-testid={testid}
    >
      <table className="tabla">
        <caption>
          {titulo} <span className="tabla-cuenta">· {cuenta}</span>
        </caption>
        <thead>
          <tr>
            {resultado.columnas.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resultado.filas.slice(0, MAX_FILAS).map((f, i) => (
            <tr key={i}>
              {f.map((v, j) => (
                <td key={j} className={typeof v === 'number' ? 'num' : undefined}>
                  {celda(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {n === 0 && <p className="ayuda tabla-vacia">{t('res.sinFilas')}</p>}
    </div>
  );
}
