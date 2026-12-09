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
    // La vista previa en claude.ai no permite WebAssembly: ahí se usa la versión en JavaScript puro.
    const motor: Promise<SqlJsStatic> = import.meta.env.VITE_SIN_WASM
      ? import('sql.js/dist/sql-asm.js').then((m) => (m.default as typeof initSqlJs)())
      : initSqlJs({ locateFile: () => urlWasm });
    motor.then(setSQL, () => setFallo(true));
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
