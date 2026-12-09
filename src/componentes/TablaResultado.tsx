import type { Resultado, Valor } from '../lib/motor';
import type { MarcaFila } from '../lib/corrector';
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
  marcas,
}: {
  resultado: Resultado;
  titulo: string;
  testid?: string;
  /** Si viene, suma una columna que dice qué filas sobran o faltan. */
  marcas?: MarcaFila[];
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
            {marcas && (
              <th scope="col" className="col-marca">
                <span className="sr">{t('comp.estado')}</span>
              </th>
            )}
            {resultado.columnas.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resultado.filas.slice(0, MAX_FILAS).map((f, i) => (
            <tr key={i} className={marcas?.[i] ? `fila-${marcas[i]}` : undefined}>
              {marcas && (
                <td className="col-marca">
                  {marcas[i] && (
                    <span className={`marca marca-${marcas[i]}`}>{t(`comp.${marcas[i]}`)}</span>
                  )}
                </td>
              )}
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
      {n > MAX_FILAS && (
        <p className="ayuda tabla-vacia" data-testid="filas-recortadas">
          {t('res.recortado', { max: MAX_FILAS, n })}
        </p>
      )}
    </div>
  );
}
