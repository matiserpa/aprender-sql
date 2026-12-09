import type { Modulo } from '../../tipos';

export const m3: Modulo = {
  id: 'm3',
  numero: 3,
  titulo: 'Ordenar y limitar',
  resumen: 'Ordenar resultados, traer los primeros y quitar repetidos.',
  disponible: true,
  objetivos: [
    'Ordenar resultados con ORDER BY, de menor a mayor y al revés.',
    'Desempatar ordenando por más de una columna.',
    'Traer solo los primeros resultados con LIMIT y paginar con OFFSET.',
    'Quitar filas repetidas con DISTINCT.',
  ],
  fuentes: ['pgSelect', 'sqliteSelect'],
  teoria: [
    {
      titulo: 'ORDER BY ordena',
      texto: [
        'Sin `ORDER BY`, la base devuelve las filas en el orden que le resulte cómodo. Si el orden te importa, pídelo.',
        '`ORDER BY precio` ordena de menor a mayor (`ASC`, el valor por defecto). `ORDER BY precio DESC` ordena de mayor a menor.',
        '`ORDER BY` va al final, después de `WHERE`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, precio\nFROM productos\nORDER BY precio DESC;',
        explicacion: 'Productos del más caro al más barato.',
      },
    },
    {
      titulo: 'Desempatar con varias columnas',
      texto: [
        'Puedes ordenar por varias columnas separadas por comas. La segunda solo decide cuando la primera empata.',
        'Cada columna lleva su propio sentido: `ORDER BY monto DESC, fecha ASC`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, apellido, ciudad\nFROM clientes\nWHERE ciudad IS NOT NULL\nORDER BY ciudad, apellido;',
        explicacion: 'Clientes agrupados por ciudad y, dentro de cada ciudad, por apellido.',
      },
    },
    {
      titulo: 'LIMIT y OFFSET',
      texto: [
        '`LIMIT 3` devuelve como máximo 3 filas. Junto con `ORDER BY` sirve para armar un ranking: "los 3 más caros".',
        '`OFFSET 5` saltea las primeras 5 filas. Así se arman las páginas: `LIMIT 5 OFFSET 5` es la página 2.',
        'Un `LIMIT` sin `ORDER BY` trae filas cualquiera: casi siempre es un error.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, precio\nFROM productos\nORDER BY precio DESC\nLIMIT 3;',
        explicacion: 'Los 3 productos más caros.',
        pasos: [
          { titulo: 'FROM: toda la tabla', sql: 'SELECT * FROM productos;' },
          {
            titulo: 'ORDER BY: del más caro al más barato',
            sql: 'SELECT * FROM productos ORDER BY precio DESC;',
          },
          {
            titulo: 'LIMIT: solo los 3 primeros',
            sql: 'SELECT * FROM productos ORDER BY precio DESC LIMIT 3;',
          },
          {
            titulo: 'SELECT: nombre y precio',
            sql: 'SELECT nombre, precio FROM productos ORDER BY precio DESC LIMIT 3;',
          },
        ],
      },
    },
    {
      titulo: 'DISTINCT quita repetidos',
      texto: [
        '`SELECT DISTINCT categoria` muestra cada categoría una sola vez.',
        'Si pides varias columnas, `DISTINCT` quita las filas que se repiten completas, no cada columna por separado.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT DISTINCT categoria\nFROM productos;',
        explicacion: 'Las 4 categorías de la tienda, sin repetir.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm3-e01',
      titulo: 'Del más barato al más caro',
      enunciado:
        'Muestra el `nombre` y el `precio` de todos los productos, **del más barato al más caro**.',
      base: 'tienda',
      solucion: 'SELECT nombre, precio FROM productos ORDER BY precio;',
      ordenImporta: true,
      pistas: ['ORDER BY va al final de la consulta.', '... ORDER BY precio;'],
    },
    {
      id: 'm3-e02',
      titulo: 'Los más grandes primero',
      enunciado:
        'Muestra el `nombre` y la `capacidad` de los eventos, **de mayor a menor capacidad**.',
      base: 'eventos',
      solucion: 'SELECT nombre, capacidad FROM eventos ORDER BY capacidad DESC;',
      ordenImporta: true,
      pistas: ['Para ordenar de mayor a menor se agrega DESC.', '... ORDER BY capacidad DESC;'],
    },
    {
      id: 'm3-e03',
      titulo: '¿Cuál sale primero?',
      tipo: 'predecir',
      enunciado: 'Lee la consulta y elige qué devuelve.',
      base: 'tienda',
      solucion: 'SELECT nombre FROM productos ORDER BY precio DESC LIMIT 1;',
      opciones: ['Silla de oficina', 'Monitor 24 pulgadas', 'Cable USB-C'],
      correcta: 0,
      pistas: [
        'DESC ordena de mayor a menor y LIMIT 1 se queda con la primera fila.',
        'Busca el producto con el precio más alto.',
      ],
    },
    {
      id: 'm3-e04',
      titulo: 'Los 3 con más stock',
      enunciado:
        'Muestra el `nombre` y el `stock` de los **3 productos con más unidades** en stock, del que tiene más al que tiene menos.',
      base: 'tienda',
      solucion: 'SELECT nombre, stock FROM productos ORDER BY stock DESC LIMIT 3;',
      ordenImporta: true,
      pistas: [
        'Primero ordena de mayor a menor y después limita.',
        '... ORDER BY stock DESC LIMIT 3;',
      ],
    },
    {
      id: 'm3-e05',
      titulo: 'Arma el orden',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra `nombre`, `apellido` y `ciudad` de los clientes **con ciudad**, ordenados por ciudad y, dentro de cada ciudad, por apellido.',
      base: 'tienda',
      solucion:
        'SELECT nombre, apellido, ciudad FROM clientes WHERE ciudad IS NOT NULL ORDER BY ciudad, apellido;',
      ordenImporta: true,
      bloques: [
        'SELECT nombre, apellido, ciudad',
        'FROM clientes',
        'WHERE ciudad IS NOT NULL',
        'ORDER BY ciudad, apellido;',
      ],
      pistas: [
        'El orden de las cláusulas es siempre: SELECT, FROM, WHERE, ORDER BY.',
        'El filtro va antes que el orden.',
      ],
    },
    {
      id: 'm3-e06',
      titulo: 'Categorías sin repetir',
      enunciado: 'Muestra las **categorías** de productos, cada una **una sola vez**.',
      base: 'tienda',
      solucion: 'SELECT DISTINCT categoria FROM productos;',
      pistas: ['DISTINCT va justo después de SELECT.', 'SELECT DISTINCT categoria FROM ...;'],
    },
    {
      id: 'm3-e07',
      titulo: 'Países repetidos',
      tipo: 'corregir',
      enunciado:
        'Se pedía la lista de **países** de los asistentes, **sin repetir**. La consulta repite países. Corrígela.',
      base: 'eventos',
      inicial: 'SELECT pais FROM asistentes;',
      solucion: 'SELECT DISTINCT pais FROM asistentes;',
      pistas: [
        'Falta una palabra que quite las filas repetidas.',
        'Agrega DISTINCT después de SELECT.',
      ],
    },
    {
      id: 'm3-e08',
      titulo: 'Página 2',
      enunciado:
        'La tienda muestra los productos ordenados por `nombre`, de a 5 por página. Muestra el `nombre` de los productos de la **página 2**.',
      base: 'tienda',
      solucion: 'SELECT nombre FROM productos ORDER BY nombre LIMIT 5 OFFSET 5;',
      ordenImporta: true,
      pistas: [
        'La página 2 saltea los 5 primeros y trae los 5 siguientes.',
        '... ORDER BY nombre LIMIT 5 OFFSET 5;',
      ],
    },
    {
      id: 'm3-e09',
      titulo: 'Desempate',
      enunciado:
        'Muestra el `monto` y la `fecha` de los pagos, del **monto más alto al más bajo**. Si dos pagos tienen el mismo monto, primero el **más antiguo**.',
      base: 'eventos',
      solucion: 'SELECT monto, fecha FROM pagos ORDER BY monto DESC, fecha;',
      ordenImporta: true,
      pistas: [
        'Ordena por dos columnas separadas por coma, cada una con su sentido.',
        '... ORDER BY monto DESC, fecha;',
      ],
    },
    {
      id: 'm3-e10',
      titulo: '¿Cuántos tipos?',
      tipo: 'predecir',
      enunciado: 'Hay 12 entradas vendidas. ¿Qué devuelve esta consulta?',
      base: 'eventos',
      solucion: 'SELECT DISTINCT tipo FROM entradas;',
      opciones: ['12 filas, una por entrada.', '2 filas: general y vip.', '1 fila: general.'],
      correcta: 1,
      pistas: [
        'DISTINCT muestra cada valor una sola vez.',
        'Mira la columna tipo: ¿cuántos valores distintos tiene?',
      ],
    },
    {
      id: 'm3-e11',
      titulo: 'Un ranking sin orden',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `nombre` y el `precio` de los **2 eventos más caros**, del más caro al más barato. La consulta trae dos eventos cualquiera. Corrígela.',
      base: 'eventos',
      inicial: 'SELECT nombre, precio FROM eventos LIMIT 2;',
      solucion: 'SELECT nombre, precio FROM eventos ORDER BY precio DESC LIMIT 2;',
      ordenImporta: true,
      pistas: [
        'Un LIMIT sin ORDER BY trae las primeras filas que encuentre.',
        'Agrega ORDER BY precio DESC antes de LIMIT.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm3-p01',
      titulo: 'Pregunta 1',
      enunciado:
        'Muestra el `nombre` y la `fecha` de los eventos, **del más próximo al más lejano** en el calendario.',
      base: 'eventos',
      solucion: 'SELECT nombre, fecha FROM eventos ORDER BY fecha;',
      ordenImporta: true,
      pistas: ['', ''],
    },
    {
      id: 'm3-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra los niveles de `seniority` de los testers, **sin repetir**.',
      base: 'bugs',
      solucion: 'SELECT DISTINCT seniority FROM testers;',
      pistas: ['', ''],
    },
    {
      id: 'm3-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Muestra el `monto` de los **3 pagos más altos**.',
      base: 'eventos',
      solucion: 'SELECT monto FROM pagos ORDER BY monto DESC LIMIT 3;',
      ordenImporta: true,
      pistas: ['', ''],
    },
    {
      id: 'm3-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra el `nombre` y la `fecha_alta` de los **3 clientes más nuevos**, del más nuevo al más antiguo.',
      base: 'tienda',
      solucion: 'SELECT nombre, fecha_alta FROM clientes ORDER BY fecha_alta DESC LIMIT 3;',
      ordenImporta: true,
      pistas: ['', ''],
    },
    {
      id: 'm3-p05',
      titulo: 'Pregunta 5',
      enunciado:
        'Muestra el `nombre` y el `precio` de los productos de la categoría **Hogar**, del más caro al más barato.',
      base: 'tienda',
      solucion:
        "SELECT nombre, precio FROM productos WHERE categoria = 'Hogar' ORDER BY precio DESC;",
      ordenImporta: true,
      pistas: ['', ''],
    },
  ],
};
