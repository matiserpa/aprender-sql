/**
 * Tipos del contenido. Todo el contenido (módulos, ejercicios, bases, glosario)
 * vive en archivos de datos dentro de src/contenido/<idioma>/ y se valida con
 * pruebas automáticas: para sumar un ejercicio no hace falta tocar componentes.
 */

export type IdBase = 'tienda' | 'eventos' | 'bugs' | 'torneo' | 'coworking';

export interface Base {
  id: IdBase;
  nombre: string;
  descripcion: string;
  /** SQL que crea las tablas y carga los datos inventados. */
  sql: string;
}

export interface Fuente {
  id: string;
  titulo: string;
  url: string;
}

/**
 * Tipos de ejercicio (respaldo: ver docs/respaldo-academico.md):
 * - escribir: escribir la consulta desde cero (por defecto).
 * - corregir: la consulta de `inicial` corre pero da mal; hay que encontrar el error.
 * - ordenar: armar la consulta con los `bloques` desordenados (problema de Parsons).
 * - predecir: leer la consulta `solucion` y elegir qué devuelve entre `opciones`.
 */
export type TipoEjercicio = 'escribir' | 'corregir' | 'ordenar' | 'predecir';

/** Un paso de la ejecución: la consulta muestra cómo queda la tabla en esa etapa. */
export interface Paso {
  titulo: string;
  sql: string;
}

export interface Ejercicio {
  /** Único en todo el curso, por ejemplo "m1-e03". Se usa para guardar el progreso. */
  id: string;
  titulo: string;
  enunciado: string;
  base: IdBase;
  /** Una consulta correcta. El corrector compara RESULTADOS, no el texto. */
  solucion: string;
  /** Si es true, las filas tienen que venir en el mismo orden que la solución. */
  ordenImporta?: boolean;
  /** Si es true, los nombres de las columnas también tienen que coincidir (ejercicios de alias). */
  nombresImportan?: boolean;
  /**
   * Para ejercicios que modifican datos (INSERT, UPDATE, DELETE): consulta que se corre
   * después de la del usuario y de la solución para comparar cómo quedó la base.
   */
  verificar?: string;
  /** Texto inicial del editor (opcional). */
  inicial?: string;
  /** Pista y pista fuerte. La solución es el tercer nivel. */
  pistas: [string, string];
  tipo?: TipoEjercicio;
  /** ordenar: partes de la solución EN ORDEN. Se muestran mezcladas. */
  bloques?: string[];
  /** predecir: respuestas posibles e índice de la correcta. */
  opciones?: string[];
  correcta?: number;
  /** Ejecución paso a paso que se muestra al resolver el ejercicio. */
  pasos?: Paso[];
}

/** Tabla chica, escrita a mano, para las animaciones de la teoría. */
export interface TablaMini {
  nombre: string;
  columnas: string[];
  filas: (string | number)[][];
}

/** Animación de un JOIN: recorre la tabla izquierda fila por fila y busca su pareja. */
export interface VisualJoin {
  tipo: 'join' | 'left';
  izquierda: TablaMini;
  derecha: TablaMini;
  /** Columna de cada tabla que se compara en el ON. */
  claves: [string, string];
}

export interface Seccion {
  titulo: string;
  /** Párrafos cortos. Se admite `código` entre comillas invertidas. */
  texto: string[];
  visual?: VisualJoin;
  ejemplo?: { sql: string; base: IdBase; explicacion: string; pasos?: Paso[] };
}

export interface Modulo {
  id: string;
  numero: number;
  titulo: string;
  resumen: string;
  /** Lo que vas a poder hacer al terminar (máximo 4). */
  objetivos: string[];
  teoria: Seccion[];
  ejercicios: Ejercicio[];
  parcial: Ejercicio[];
  /** Ids de fuentes oficiales que respaldan el contenido. */
  fuentes: string[];
  /** Módulos que todavía no están cargados se muestran como "En preparación". */
  disponible: boolean;
}

/** Un paso del caso: el relato, la consulta que hay que escribir y lo que se descubre. */
export interface PasoCaso {
  relato: string;
  ejercicio: Ejercicio;
  hallazgo: string;
}

/** Caso práctico: una historia que se resuelve con varias consultas seguidas. */
export interface Caso {
  id: string;
  titulo: string;
  resumen: string;
  base: IdBase;
  /** Módulo que hay que aprobar para abrir el caso. */
  requiere: string;
  intro: string[];
  pasos: PasoCaso[];
  cierre: string[];
}

export interface TerminoGlosario {
  termino: string;
  definicion: string;
  ejemplo?: string;
  fuente: string;
}

export interface Curso {
  modulos: Modulo[];
  casos: Caso[];
  bases: Record<IdBase, Base>;
  fuentes: Record<string, Fuente>;
  glosario: TerminoGlosario[];
}
