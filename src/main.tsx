import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import urlWasm from 'sql.js/dist/sql-wasm.wasm?url';
import { App } from './App';
import { ProveedorEstado } from './estado';
import { t } from './i18n';
import './fuentes.css';
import './estilos.css';

function Arranque() {
  const [SQL, setSQL] = useState<SqlJsStatic | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    initSqlJs({ locateFile: () => urlWasm }).then(setSQL, () => setFallo(true));
  }, []);
  if (fallo)
    return (
      <p className="cargando" role="alert">
        {t('app.errorMotor')}
      </p>
    );
  if (!SQL)
    return (
      <p className="cargando" role="status">
        {t('app.cargando')}
      </p>
    );
  return (
    <ProveedorEstado SQL={SQL}>
      <App />
    </ProveedorEstado>
  );
}

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <Arranque />
  </StrictMode>,
);
