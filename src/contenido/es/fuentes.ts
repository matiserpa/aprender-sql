import type { Fuente } from '../tipos';

/**
 * Fuentes oficiales que respaldan el contenido (mismo criterio que Pontexo: todo tema se apoya
 * en documentación oficial y se cita). La app usa SQLite, así que la referencia principal es su
 * documentación; los conceptos generales se apoyan en el tutorial oficial de PostgreSQL.
 */
export const fuentes: Record<string, Fuente> = {
  pgConceptos: {
    id: 'pgConceptos',
    titulo: 'PostgreSQL Documentation · Tutorial: Concepts',
    url: 'https://www.postgresql.org/docs/current/tutorial-concepts.html',
  },
  pgSelect: {
    id: 'pgSelect',
    titulo: 'PostgreSQL Documentation · Tutorial: Querying a Table',
    url: 'https://www.postgresql.org/docs/current/tutorial-select.html',
  },
  sqliteSelect: {
    id: 'sqliteSelect',
    titulo: 'SQLite Documentation · SELECT',
    url: 'https://www.sqlite.org/lang_select.html',
  },
  sqliteExpr: {
    id: 'sqliteExpr',
    titulo: 'SQLite Documentation · SQL Language Expressions',
    url: 'https://www.sqlite.org/lang_expr.html',
  },
  sqliteTipos: {
    id: 'sqliteTipos',
    titulo: 'SQLite Documentation · Datatypes In SQLite',
    url: 'https://www.sqlite.org/datatype3.html',
  },
  sqliteCreate: {
    id: 'sqliteCreate',
    titulo: 'SQLite Documentation · CREATE TABLE',
    url: 'https://www.sqlite.org/lang_createtable.html',
  },
  sqliteComentarios: {
    id: 'sqliteComentarios',
    titulo: 'SQLite Documentation · Comments',
    url: 'https://www.sqlite.org/lang_comment.html',
  },
  sqliteClaves: {
    id: 'sqliteClaves',
    titulo: 'SQLite Documentation · SQLite Keywords',
    url: 'https://www.sqlite.org/lang_keywords.html',
  },
  sqliteFk: {
    id: 'sqliteFk',
    titulo: 'SQLite Documentation · SQLite Foreign Key Support',
    url: 'https://www.sqlite.org/foreignkeys.html',
  },
  sqliteAgregados: {
    id: 'sqliteAgregados',
    titulo: 'SQLite Documentation · Built-in Aggregate Functions',
    url: 'https://www.sqlite.org/lang_aggfunc.html',
  },
  sqliteFunciones: {
    id: 'sqliteFunciones',
    titulo: 'SQLite Documentation · Built-In Scalar SQL Functions',
    url: 'https://www.sqlite.org/lang_corefunc.html',
  },
  sqliteNull: {
    id: 'sqliteNull',
    titulo: 'SQLite Documentation · NULL Handling in SQLite',
    url: 'https://www.sqlite.org/nulls.html',
  },
  pgAgregados: {
    id: 'pgAgregados',
    titulo: 'PostgreSQL Documentation · Tutorial: Aggregate Functions',
    url: 'https://www.postgresql.org/docs/current/tutorial-agg.html',
  },
};
