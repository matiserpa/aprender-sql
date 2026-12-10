import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { EditorView, keymap, placeholder } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { acceptCompletion } from '@codemirror/autocomplete';
import { sql, SQLite } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

export interface Props {
  valor: string;
  alCambiar: (v: string) => void;
  alEjecutar: () => void;
  /** Tablas y columnas para el autocompletado. */
  esquema: Record<string, string[]>;
  etiqueta: string;
  textoVacio?: string;
  id?: string;
  /** Pone el cursor en el editor al abrir (solo con mouse y pantalla ancha: en el celular abriría el teclado). */
  enfocar?: boolean;
}

/** Colores con variables CSS: el resaltado se adapta solo al modo claro y oscuro. */
const resaltado = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--cod-clave)', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--cod-texto)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--cod-numero)' },
  { tag: tags.comment, color: 'var(--cod-comentario)', fontStyle: 'italic' },
  { tag: [tags.operator, tags.punctuation], color: 'var(--texto-2)' },
  { tag: [tags.typeName, tags.standard(tags.name)], color: 'var(--cod-funcion)' },
]);

const tema = EditorView.theme({
  '&': {
    fontSize: '16px',
    backgroundColor: 'var(--fondo-editor)',
    color: 'var(--texto)',
    borderRadius: 'var(--r-md)',
    border: '1px solid var(--borde-fuerte)',
  },
  '&.cm-focused': { outline: '3px solid var(--foco)', outlineOffset: '2px' },
  '.cm-content': {
    fontFamily: 'var(--mono)',
    padding: '12px 0',
    minHeight: '120px',
    caretColor: 'var(--texto)',
  },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--texto-2)', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'var(--linea-activa)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent' },
  '.cm-cursor': { borderLeftColor: 'var(--texto)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'var(--seleccion) !important',
  },
  '.cm-placeholder': { color: 'var(--texto-2)' },
  '.cm-tooltip': {
    backgroundColor: 'var(--fondo-superficie)',
    border: '1px solid var(--borde)',
    color: 'var(--texto)',
  },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    backgroundColor: 'var(--marca)',
    color: 'var(--sobre-marca)',
  },
});

export function EditorSQL({
  valor,
  alCambiar,
  alEjecutar,
  esquema,
  etiqueta,
  textoVacio,
  id,
  enfocar,
}: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const vista = useRef<EditorView | null>(null);
  const llamadas = useRef({ alCambiar, alEjecutar });
  useEffect(() => {
    llamadas.current = { alCambiar, alEjecutar };
  });
  const claveEsquema = JSON.stringify(esquema);

  useEffect(() => {
    if (!caja.current) return;
    const v = new EditorView({
      parent: caja.current,
      state: EditorState.create({
        doc: valor,
        extensions: [
          Prec.highest(
            keymap.of([
              { key: 'Mod-Enter', run: () => (llamadas.current.alEjecutar(), true) },
              // Tab completa la sugerencia abierta. Sin sugerencia, Tab sigue moviendo el foco
              // (así el teclado nunca queda atrapado dentro del editor).
              { key: 'Tab', run: acceptCompletion },
            ]),
          ),
          basicSetup,
          sql({
            dialect: SQLite,
            schema: JSON.parse(claveEsquema) as Record<string, string[]>,
            upperCaseKeywords: true,
          }),
          syntaxHighlighting(resaltado),
          tema,
          EditorView.lineWrapping,
          placeholder(textoVacio ?? ''),
          EditorView.contentAttributes.of({
            'aria-label': etiqueta,
            'aria-multiline': 'true',
            role: 'textbox',
            spellcheck: 'false',
            autocapitalize: 'off',
            autocorrect: 'off',
            ...(id ? { id } : {}),
            'data-testid': 'editor-sql',
          }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) llamadas.current.alCambiar(u.state.doc.toString());
          }),
        ],
      }),
    });
    vista.current = v;
    if (
      enfocar &&
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine) and (min-width: 900px)').matches
    ) {
      v.focus();
      v.dispatch({ selection: { anchor: v.state.doc.length } });
    }
    return () => {
      v.destroy();
      vista.current = null;
    };
    // El editor se crea una vez por esquema; el texto se sincroniza en el efecto de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveEsquema, etiqueta]);

  useEffect(() => {
    const v = vista.current;
    if (v && v.state.doc.toString() !== valor) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: valor } });
    }
  }, [valor]);

  // data-clarity-mask: si la persona acepta la medición, Clarity no ve lo que escribe en el editor.
  return <div ref={caja} className="editor" data-clarity-mask="True" />;
}
