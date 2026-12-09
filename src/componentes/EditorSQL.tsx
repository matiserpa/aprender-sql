import { lazy, Suspense } from 'react';
import type { Props } from './EditorCodeMirror';

/**
 * El editor (CodeMirror) pesa bastante: se carga recién cuando una pantalla lo necesita.
 * Así el inicio, el glosario y el progreso abren más rápido.
 */
const EditorCodeMirror = lazy(() =>
  import('./EditorCodeMirror').then((m) => ({ default: m.EditorSQL })),
);

export function EditorSQL(props: Props) {
  return (
    <Suspense fallback={<div className="editor editor-cargando" aria-busy="true" />}>
      <EditorCodeMirror {...props} />
    </Suspense>
  );
}
