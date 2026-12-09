import type { Modulo } from '../../tipos';

export const m1: Modulo = {
  id: 'm1',
  numero: 1,
  titulo: 'Primeros pasos',
  resumen: 'Qué es una base de datos y cómo pedirle información con SELECT.',
  disponible: true,
  objetivos: [
    'Reconocer tablas, filas y columnas.',
    'Traer todas las columnas de una tabla con SELECT *.',
    'Elegir solo las columnas que necesitas.',
    'Renombrar columnas y hacer cálculos simples con AS.',
  ],
  fuentes: ['pgConceptos', 'pgSelect', 'sqliteSelect', 'sqliteExpr', 'sqliteComentarios'],
  teoria: [
    {
      titulo: 'Qué es una base de datos',
      texto: [
        'Una base de datos guarda información ordenada en **tablas**. Cada tabla trata un solo tema: clientes, productos o pedidos.',
        'Una tabla es como una planilla. Cada **columna** es un dato (nombre, precio) y cada **fila** es un registro completo (un producto).',
        'SQL es el idioma para pedirle cosas a la base. Lo usan analistas, QA, soporte y desarrollo en todo el mundo.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT * FROM productos;',
        explicacion: 'Muestra la tabla productos completa: 12 filas y 5 columnas.',
      },
    },
    {
      titulo: 'SELECT y FROM',
      texto: [
        'Toda consulta empieza igual: `SELECT` dice **qué columnas** quieres y `FROM` dice **de qué tabla**.',
        'Separa las columnas con comas. Aparecen en el orden en que las escribes.',
        'El punto y coma `;` marca el final de la consulta.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, precio\nFROM productos;',
        explicacion: 'Trae solo el nombre y el precio de cada producto.',
      },
    },
    {
      titulo: 'SELECT * trae todo',
      texto: [
        'El asterisco `*` significa "todas las columnas". Sirve para mirar una tabla que no conoces.',
        'En el trabajo conviene pedir solo lo que necesitas: la respuesta es más clara y más rápida.',
      ],
    },
    {
      titulo: 'Alias y cálculos con AS',
      texto: [
        'Con `AS` le pones otro nombre a una columna en el resultado. La tabla no cambia.',
        'También puedes calcular: `precio * stock` multiplica dos columnas, y `||` une textos.',
        'Si el nombre nuevo lleva espacios, va entre comillas dobles: `AS "precio final"`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre AS producto,\n       precio * stock AS valor_en_stock\nFROM productos;',
        explicacion:
          'Renombra nombre como producto y calcula cuánto dinero hay en stock de cada uno.',
      },
    },
    {
      titulo: 'Mayúsculas y comentarios',
      texto: [
        'A SQL no le importan las mayúsculas en las palabras clave: `select` y `SELECT` funcionan igual. Se escriben en mayúsculas para leer mejor.',
        'Puedes dejar notas con `--` al comienzo de la línea. SQL las ignora.',
      ],
    },
  ],
  ejercicios: [
    {
      id: 'm1-e01',
      titulo: 'Mira toda la tabla',
      enunciado: 'Muestra **todas las columnas** de la tabla `productos`.',
      base: 'tienda',
      solucion: 'SELECT * FROM productos;',
      pistas: [
        'El asterisco significa "todas las columnas".',
        'La forma es: SELECT * FROM nombre_de_la_tabla;',
      ],
    },
    {
      id: 'm1-e02',
      titulo: 'Solo los nombres',
      enunciado: 'Muestra solo la columna `nombre` de la tabla `productos`.',
      base: 'tienda',
      solucion: 'SELECT nombre FROM productos;',
      pistas: ['Cambia el asterisco por el nombre de la columna.', 'SELECT nombre FROM ...'],
    },
    {
      id: 'm1-e03',
      titulo: 'Nombre y precio',
      enunciado: 'Muestra el `nombre` y el `precio` de cada producto, en ese orden.',
      base: 'tienda',
      solucion: 'SELECT nombre, precio FROM productos;',
      pistas: [
        'Para pedir dos columnas, sepáralas con una coma.',
        'SELECT nombre, precio FROM ...',
      ],
    },
    {
      id: 'm1-e04',
      titulo: 'Otra tabla',
      enunciado: 'Muestra todas las columnas de la tabla `clientes`.',
      base: 'tienda',
      solucion: 'SELECT * FROM clientes;',
      pistas: ['Es igual al primer ejercicio, pero con otra tabla.', 'SELECT * FROM clientes;'],
    },
    {
      id: 'm1-e05',
      titulo: 'Tres columnas',
      enunciado: 'Muestra el `nombre`, el `apellido` y la `ciudad` de cada cliente.',
      base: 'tienda',
      solucion: 'SELECT nombre, apellido, ciudad FROM clientes;',
      pistas: [
        'Puedes pedir tantas columnas como quieras, separadas por comas.',
        'SELECT nombre, apellido, ciudad FROM ...',
      ],
    },
    {
      id: 'm1-e06',
      titulo: 'El orden de las columnas',
      enunciado: 'Muestra primero el `precio` y después el `nombre` de cada producto.',
      base: 'tienda',
      solucion: 'SELECT precio, nombre FROM productos;',
      pistas: [
        'Las columnas salen en el mismo orden en que las escribes.',
        'Escribe precio antes que nombre, separados por coma.',
      ],
    },
    {
      id: 'm1-e07',
      titulo: 'Tu primer alias',
      enunciado:
        'Muestra la columna `nombre` de `productos`, pero que en el resultado se llame `producto`.',
      base: 'tienda',
      solucion: 'SELECT nombre AS producto FROM productos;',
      nombresImportan: true,
      pistas: ['Con AS le pones otro nombre a la columna.', 'SELECT nombre AS producto FROM ...'],
    },
    {
      id: 'm1-e08',
      titulo: 'Dos alias',
      enunciado:
        'Muestra el `nombre` y el `email` de cada cliente. En el resultado deben llamarse `cliente` y `correo`.',
      base: 'tienda',
      solucion: 'SELECT nombre AS cliente, email AS correo FROM clientes;',
      nombresImportan: true,
      pistas: [
        'Cada columna lleva su propio AS.',
        'SELECT nombre AS cliente, email AS ... FROM clientes;',
      ],
    },
    {
      id: 'm1-e09',
      titulo: 'Un cálculo',
      enunciado:
        'Muestra el `nombre` de cada producto y cuánto dinero hay en stock (`precio` por `stock`). Llama a esa columna `valor_en_stock`.',
      base: 'tienda',
      solucion: 'SELECT nombre, precio * stock AS valor_en_stock FROM productos;',
      nombresImportan: true,
      pistas: [
        'En SQL, el asterisco entre dos columnas multiplica.',
        'SELECT nombre, precio * stock AS valor_en_stock FROM ...',
      ],
    },
    {
      id: 'm1-e10',
      titulo: 'Los pedidos',
      enunciado: 'Muestra el `id`, la `fecha` y el `estado` de cada pedido.',
      base: 'tienda',
      solucion: 'SELECT id, fecha, estado FROM pedidos;',
      pistas: [
        'Mira en el panel de tablas cómo se llaman las columnas de pedidos.',
        'SELECT id, fecha, estado FROM ...',
      ],
    },
    {
      id: 'm1-e11',
      titulo: 'Unir textos',
      enunciado:
        'Muestra el nombre completo de cada cliente: `nombre`, un espacio y `apellido`, en una sola columna llamada `nombre_completo`.',
      base: 'tienda',
      solucion: "SELECT nombre || ' ' || apellido AS nombre_completo FROM clientes;",
      nombresImportan: true,
      pistas: [
        "Dos barras || unen textos. El espacio se escribe entre comillas simples: ' '.",
        "SELECT nombre || ' ' || apellido AS nombre_completo FROM ...",
      ],
    },
  ],
  parcial: [
    {
      id: 'm1-p01',
      titulo: 'Pregunta 1',
      enunciado: 'Muestra todas las columnas de la tabla `detalle_pedido`.',
      base: 'tienda',
      solucion: 'SELECT * FROM detalle_pedido;',
      pistas: ['', ''],
    },
    {
      id: 'm1-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `nombre` y la `categoria` de cada producto.',
      base: 'tienda',
      solucion: 'SELECT nombre, categoria FROM productos;',
      pistas: ['', ''],
    },
    {
      id: 'm1-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Muestra el `email` de cada cliente en una columna llamada `correo`.',
      base: 'tienda',
      solucion: 'SELECT email AS correo FROM clientes;',
      nombresImportan: true,
      pistas: ['', ''],
    },
    {
      id: 'm1-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'De `detalle_pedido`, muestra el `pedido_id` y el subtotal de cada línea (`cantidad` por `precio_unitario`) con el nombre `subtotal`.',
      base: 'tienda',
      solucion: 'SELECT pedido_id, cantidad * precio_unitario AS subtotal FROM detalle_pedido;',
      nombresImportan: true,
      pistas: ['', ''],
    },
    {
      id: 'm1-p05',
      titulo: 'Pregunta 5',
      enunciado: 'Muestra el `apellido` y después el `nombre` de cada cliente.',
      base: 'tienda',
      solucion: 'SELECT apellido, nombre FROM clientes;',
      pistas: ['', ''],
    },
  ],
};
