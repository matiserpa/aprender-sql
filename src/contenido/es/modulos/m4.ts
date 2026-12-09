import type { Modulo } from '../../tipos';

export const m4: Modulo = {
  id: 'm4',
  numero: 4,
  titulo: 'Resumir',
  resumen: 'Contar, sumar y promediar con COUNT, SUM, AVG y GROUP BY.',
  disponible: true,
  objetivos: [
    'Contar, sumar, promediar y buscar mínimos y máximos.',
    'Resumir por grupos con GROUP BY.',
    'Filtrar grupos con HAVING y saber cuándo usar WHERE.',
    'Entender cómo afectan los NULL a los resúmenes.',
  ],
  fuentes: ['pgAgregados', 'sqliteAgregados', 'sqliteFunciones', 'sqliteSelect'],
  teoria: [
    {
      titulo: 'Funciones que resumen',
      texto: [
        'Una función de resumen toma muchas filas y devuelve un solo valor: `COUNT` cuenta, `SUM` suma, `AVG` promedia, `MIN` y `MAX` buscan el menor y el mayor.',
        '`COUNT(*)` cuenta filas. `COUNT(email)` cuenta solo las filas donde email no es `NULL`.',
        '`SUM`, `AVG`, `MIN` y `MAX` también ignoran los `NULL`.',
        '`ROUND(valor, 2)` redondea a 2 decimales.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT COUNT(*) AS clientes,\n       COUNT(email) AS con_email\nFROM clientes;',
        explicacion: 'Hay 12 clientes, pero solo 10 dejaron su correo.',
      },
    },
    {
      titulo: 'GROUP BY arma grupos',
      texto: [
        '`GROUP BY categoria` junta las filas que tienen la misma categoría y calcula el resumen para cada grupo.',
        'En el `SELECT` van las columnas del `GROUP BY` y funciones de resumen. Otra columna suelta no tiene sentido: ¿de cuál de las filas del grupo saldría?',
        'Ojo: SQLite deja escribir un resumen con una columna suelta sin `GROUP BY` y no da error, pero devuelve una sola fila.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT categoria, COUNT(*) AS productos\nFROM productos\nGROUP BY categoria;',
        explicacion: 'Cuántos productos hay en cada categoría.',
        pasos: [
          { titulo: 'FROM: toda la tabla', sql: 'SELECT * FROM productos;' },
          {
            titulo: 'GROUP BY: filas juntas por categoría',
            sql: 'SELECT * FROM productos ORDER BY categoria;',
          },
          {
            titulo: 'SELECT: una fila por grupo',
            sql: 'SELECT categoria, COUNT(*) AS productos FROM productos GROUP BY categoria;',
          },
        ],
      },
    },
    {
      titulo: 'WHERE antes, HAVING después',
      texto: [
        '`WHERE` filtra filas **antes** de agrupar. `HAVING` filtra grupos **después** de calcular los resúmenes.',
        'Por eso una función de resumen no puede ir en `WHERE`: todavía no se calculó. Va en `HAVING`.',
        'El orden de escritura es: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.',
      ],
      ejemplo: {
        base: 'eventos',
        sql: "SELECT medio, SUM(monto) AS total\nFROM pagos\nWHERE estado = 'aprobado'\nGROUP BY medio\nHAVING SUM(monto) > 100;",
        explicacion: 'Medios de pago que juntaron más de 100 en pagos aprobados.',
        pasos: [
          { titulo: 'FROM: todos los pagos', sql: 'SELECT * FROM pagos;' },
          {
            titulo: 'WHERE: solo los aprobados',
            sql: "SELECT * FROM pagos WHERE estado = 'aprobado';",
          },
          {
            titulo: 'GROUP BY: un total por medio',
            sql: "SELECT medio, SUM(monto) AS total FROM pagos WHERE estado = 'aprobado' GROUP BY medio;",
          },
          {
            titulo: 'HAVING: grupos de más de 100',
            sql: "SELECT medio, SUM(monto) AS total FROM pagos WHERE estado = 'aprobado' GROUP BY medio HAVING SUM(monto) > 100;",
          },
        ],
      },
    },
  ],
  ejercicios: [
    {
      id: 'm4-e01',
      titulo: 'Contar productos',
      enunciado: 'Muestra **cuántos productos** hay en la tienda.',
      base: 'tienda',
      solucion: 'SELECT COUNT(*) FROM productos;',
      pistas: ['COUNT(*) cuenta filas.', 'SELECT COUNT(*) FROM ...;'],
    },
    {
      id: 'm4-e02',
      titulo: 'Dos formas de contar',
      tipo: 'predecir',
      enunciado: 'Hay 12 clientes y 2 no tienen email. ¿Qué devuelve esta consulta?',
      base: 'tienda',
      solucion: 'SELECT COUNT(*), COUNT(email) FROM clientes;',
      opciones: ['12 y 12', '12 y 10', '10 y 10'],
      correcta: 1,
      pistas: [
        'COUNT(*) cuenta filas; COUNT(columna) cuenta valores que no son NULL.',
        'Las 12 filas cuentan para COUNT(*), pero solo 10 emails existen.',
      ],
    },
    {
      id: 'm4-e03',
      titulo: 'Unidades en stock',
      enunciado: 'Muestra el **total de unidades** en stock sumando todos los productos.',
      base: 'tienda',
      solucion: 'SELECT SUM(stock) FROM productos;',
      pistas: ['SUM suma los valores de una columna.', 'SELECT SUM(stock) FROM ...;'],
    },
    {
      id: 'm4-e04',
      titulo: 'Precio promedio',
      enunciado: 'Muestra el **precio promedio** de los productos, **redondeado a 2 decimales**.',
      base: 'tienda',
      solucion: 'SELECT ROUND(AVG(precio), 2) FROM productos;',
      pistas: [
        'AVG promedia y ROUND redondea. Una función puede ir dentro de otra.',
        'SELECT ROUND(AVG(precio), 2) FROM ...;',
      ],
    },
    {
      id: 'm4-e05',
      titulo: 'El más barato y el más caro',
      enunciado:
        'Muestra el **precio más bajo** y el **precio más alto** de los eventos, en ese orden.',
      base: 'eventos',
      solucion: 'SELECT MIN(precio), MAX(precio) FROM eventos;',
      pistas: ['MIN busca el menor y MAX el mayor.', 'SELECT MIN(precio), MAX(precio) FROM ...;'],
    },
    {
      id: 'm4-e06',
      titulo: 'Productos por categoría',
      enunciado: 'Muestra cada `categoria` y **cuántos productos** tiene.',
      base: 'tienda',
      solucion: 'SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;',
      pistas: [
        'GROUP BY junta las filas de la misma categoría.',
        'SELECT categoria, COUNT(*) FROM productos GROUP BY ...;',
      ],
      pasos: [
        { titulo: 'FROM: toda la tabla', sql: 'SELECT * FROM productos;' },
        {
          titulo: 'Filas juntas por categoría',
          sql: 'SELECT categoria, nombre FROM productos ORDER BY categoria;',
        },
        {
          titulo: 'Una fila por grupo',
          sql: 'SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;',
        },
      ],
    },
    {
      id: 'm4-e07',
      titulo: 'Arma el resumen',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra, para cada `medio` de pago, el **total cobrado** en pagos **aprobados**.',
      base: 'eventos',
      solucion:
        "SELECT medio, SUM(monto) AS total FROM pagos WHERE estado = 'aprobado' GROUP BY medio;",
      bloques: [
        'SELECT medio, SUM(monto) AS total',
        'FROM pagos',
        "WHERE estado = 'aprobado'",
        'GROUP BY medio;',
      ],
      pistas: [
        'El filtro de filas va antes de agrupar.',
        'El orden es SELECT, FROM, WHERE, GROUP BY.',
      ],
    },
    {
      id: 'm4-e08',
      titulo: 'Una sola fila',
      tipo: 'corregir',
      enunciado:
        'Se pedía cada `estado` de los bugs y **cuántos bugs** hay en cada uno. La consulta devuelve una sola fila. Corrígela.',
      base: 'bugs',
      inicial: 'SELECT estado, COUNT(*) FROM bugs;',
      solucion: 'SELECT estado, COUNT(*) FROM bugs GROUP BY estado;',
      pistas: [
        'Sin GROUP BY, COUNT(*) resume toda la tabla en una fila.',
        'Agrega GROUP BY estado al final.',
      ],
    },
    {
      id: 'm4-e09',
      titulo: 'Categorías grandes',
      enunciado:
        'Muestra cada `categoria` y su cantidad de productos, pero solo las que tienen **más de 2 productos**.',
      base: 'tienda',
      solucion: 'SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 2;',
      pistas: [
        'Para filtrar grupos según un resumen se usa HAVING, después de GROUP BY.',
        '... GROUP BY categoria HAVING COUNT(*) > 2;',
      ],
    },
    {
      id: 'm4-e10',
      titulo: 'WHERE o HAVING',
      tipo: 'corregir',
      enunciado:
        'Se pedía cada `proyecto_id` con su cantidad de bugs, solo para los proyectos con **4 bugs o más**. La consulta da error. Corrígela.',
      base: 'bugs',
      inicial: 'SELECT proyecto_id, COUNT(*) FROM bugs WHERE COUNT(*) >= 4 GROUP BY proyecto_id;',
      solucion: 'SELECT proyecto_id, COUNT(*) FROM bugs GROUP BY proyecto_id HAVING COUNT(*) >= 4;',
      pistas: [
        'Una función de resumen no puede ir en WHERE: WHERE filtra antes de agrupar.',
        'Mueve la condición a HAVING, después de GROUP BY.',
      ],
    },
    {
      id: 'm4-e11',
      titulo: '¿Cuántos grupos?',
      tipo: 'predecir',
      enunciado: 'Hay 12 pedidos. ¿Cuántas filas devuelve esta consulta?',
      base: 'tienda',
      solucion: 'SELECT estado, COUNT(*) FROM pedidos GROUP BY estado;',
      opciones: ['1 fila', '4 filas', '12 filas'],
      correcta: 1,
      pistas: [
        'GROUP BY devuelve una fila por cada valor distinto de la columna.',
        'Cuenta cuántos estados distintos hay en la tabla pedidos.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm4-p01',
      titulo: 'Pregunta 1',
      enunciado: 'Muestra cada `pais` y **cuántos asistentes** hay de ese país.',
      base: 'eventos',
      solucion: 'SELECT pais, COUNT(*) FROM asistentes GROUP BY pais;',
      pistas: ['', ''],
    },
    {
      id: 'm4-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el **total cobrado** sumando los pagos **aprobados**.',
      base: 'eventos',
      solucion: "SELECT SUM(monto) FROM pagos WHERE estado = 'aprobado';",
      pistas: ['', ''],
    },
    {
      id: 'm4-p03',
      titulo: 'Pregunta 3',
      enunciado:
        'Muestra cada `evento_id` y su cantidad de entradas, solo para los eventos con **3 entradas o más**.',
      base: 'eventos',
      solucion: 'SELECT evento_id, COUNT(*) FROM entradas GROUP BY evento_id HAVING COUNT(*) >= 3;',
      pistas: ['', ''],
    },
    {
      id: 'm4-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra cada `categoria` y el **precio promedio** de sus productos, redondeado a 2 decimales.',
      base: 'tienda',
      solucion: 'SELECT categoria, ROUND(AVG(precio), 2) FROM productos GROUP BY categoria;',
      pistas: ['', ''],
    },
    {
      id: 'm4-p05',
      titulo: 'Pregunta 5',
      enunciado: 'Muestra cada `proyecto_id` y cuántos bugs **abiertos** tiene.',
      base: 'bugs',
      solucion:
        "SELECT proyecto_id, COUNT(*) FROM bugs WHERE estado = 'abierto' GROUP BY proyecto_id;",
      pistas: ['', ''],
    },
  ],
};
