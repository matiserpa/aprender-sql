/**
 * Tipos del contenido. Todo el contenido (módulos, ejercicios, bases, glosario)
 * vive en archivos de datos dentro de src/contenido/<idioma>/ y se valida con
 * pruebas automáticas: para sumar un ejercicio no hace falta tocar componentes.
 */

export type IdBase = 'tienda' | 'eventos' | 'bugs';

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
}

export interface Seccion {
  titulo: string;
  /** Párrafos cortos. Se admite `código` entre comillas invertidas. */
  texto: string[];
  ejemplo?: { sql: string; base: IdBase; explicacion: string };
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

export interface TerminoGlosario {
  termino: string;
  definicion: string;
  ejemplo?: string;
  fuente: string;
}

export interface Curso {
  modulos: Modulo[];
  bases: Record<IdBase, Base>;
  fuentes: Record<string, Fuente>;
  glosario: TerminoGlosario[];
}
