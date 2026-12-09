import type { Modulo } from '../../tipos';

/** Módulos que se cargan en las próximas etapas. Se muestran como "En preparación". */
const proximo = (numero: number, titulo: string, resumen: string): Modulo => ({
  id: `m${numero}`,
  numero,
  titulo,
  resumen,
  disponible: false,
  objetivos: [],
  teoria: [],
  ejercicios: [],
  parcial: [],
  fuentes: [],
});

export const proximos: Modulo[] = [
  proximo(5, 'Combinar tablas', 'Unir tablas relacionadas con JOIN y entender las claves.'),
  proximo(
    6,
    'Subconsultas y CASE',
    'Consultas dentro de consultas y decisiones dentro del resultado.',
  ),
  proximo(7, 'Modificar datos', 'Agregar, cambiar y borrar filas con INSERT, UPDATE y DELETE.'),
  proximo(
    8,
    'SQL en casos reales',
    'Encontrar duplicados, datos sin dueño y cruzar tablas como en el trabajo.',
  ),
];
