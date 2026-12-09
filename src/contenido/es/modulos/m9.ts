import type { Modulo } from '../../tipos';

export const m9: Modulo = {
  id: 'm9',
  numero: 9,
  titulo: 'SQL avanzado',
  resumen: 'Consultas por partes con WITH, funciones de ventana y vistas.',
  disponible: true,
  objetivos: [
    'Dividir una consulta larga en partes con nombre usando WITH.',
    'Numerar y rankear filas con ROW_NUMBER y RANK.',
    'Comparar cada fila con la anterior y sumar acumulados.',
    'Guardar una consulta como vista para reusarla.',
  ],
  fuentes: ['sqliteWith', 'sqliteVentanas', 'pgVentanas', 'sqliteVistas'],
  teoria: [
    {
      titulo: 'WITH: la consulta por partes',
      texto: [
        'Una CTE (expresión de tabla común) le pone nombre a una consulta para usarla después como si fuera una tabla.',
        'Se escribe `WITH nombre AS (SELECT ...)` y luego la consulta principal. Se pueden encadenar varias separadas por coma.',
        'Hace lo mismo que una subconsulta en el `FROM`, pero se lee de arriba hacia abajo.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'WITH totales AS (\n  SELECT pedido_id, SUM(cantidad * precio_unitario) AS total\n  FROM detalle_pedido\n  GROUP BY pedido_id\n)\nSELECT pedido_id, total\nFROM totales\nWHERE total > 100;',
        explicacion:
          'Primero se calcula el total de cada pedido, después se filtran los de más de 100.',
        pasos: [
          {
            titulo: 'La CTE: total por pedido',
            sql: 'SELECT pedido_id, SUM(cantidad * precio_unitario) AS total FROM detalle_pedido GROUP BY pedido_id;',
          },
          {
            titulo: 'La consulta principal filtra',
            sql: 'WITH totales AS (SELECT pedido_id, SUM(cantidad * precio_unitario) AS total FROM detalle_pedido GROUP BY pedido_id) SELECT pedido_id, total FROM totales WHERE total > 100;',
          },
        ],
      },
    },
    {
      titulo: 'Funciones de ventana',
      texto: [
        'Un `GROUP BY` junta filas y devuelve una por grupo. Una función de ventana calcula sobre un grupo de filas, pero **conserva todas las filas**.',
        'Se escribe con `OVER (...)`. Adentro, `ORDER BY` dice en qué orden se recorren y `PARTITION BY` arma grupos que se calculan por separado.',
        '`ROW_NUMBER()` numera 1, 2, 3. `RANK()` da el mismo puesto a los empates y después salta: 1, 2, 2, 4.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT categoria, nombre, precio,\n  ROW_NUMBER() OVER (\n    PARTITION BY categoria ORDER BY precio DESC\n  ) AS puesto\nFROM productos;',
        explicacion: 'Cada producto con su puesto de precio dentro de su categoría.',
        pasos: [
          {
            titulo: 'Sin PARTITION: un solo ranking',
            sql: 'SELECT categoria, nombre, precio, ROW_NUMBER() OVER (ORDER BY precio DESC) AS puesto FROM productos;',
          },
          {
            titulo: 'Con PARTITION: un ranking por categoría',
            sql: 'SELECT categoria, nombre, precio, ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY precio DESC) AS puesto FROM productos;',
          },
        ],
      },
    },
    {
      titulo: 'Mirar la fila anterior y acumular',
      texto: [
        '`LAG(columna)` trae el valor de la fila anterior según el `ORDER BY` de la ventana. En la primera fila da `NULL`.',
        '`SUM(columna) OVER (ORDER BY ...)` suma desde la primera fila hasta la actual: un total acumulado.',
      ],
      ejemplo: {
        base: 'eventos',
        sql: "SELECT id, fecha, monto,\n  SUM(monto) OVER (ORDER BY fecha, id) AS acumulado\nFROM pagos\nWHERE estado = 'aprobado';",
        explicacion: 'Cuánto se llevaba cobrado después de cada pago aprobado.',
      },
    },
    {
      titulo: 'Vistas',
      texto: [
        'Una vista es una consulta guardada con nombre: `CREATE VIEW nombre AS SELECT ...`.',
        'Después se consulta como una tabla. No guarda una copia de los datos: cada vez que la usas, corre la consulta.',
        'Sirve para no repetir consultas largas y para mostrar solo algunas columnas.',
      ],
      ejemplo: {
        base: 'bugs',
        sql: "CREATE VIEW bugs_abiertos AS\nSELECT id, titulo, severidad FROM bugs WHERE estado = 'abierto';\nSELECT * FROM bugs_abiertos;",
        explicacion: 'La vista muestra solo los bugs abiertos, con tres columnas.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm9-e01',
      titulo: 'Pedidos grandes con WITH',
      enunciado:
        'Usa `WITH` para calcular el total de cada pedido (cantidad por precio unitario) y muestra el `pedido_id` y el `total` de los que superan **100**.',
      base: 'tienda',
      solucion:
        'WITH totales AS (SELECT pedido_id, SUM(cantidad * precio_unitario) AS total FROM detalle_pedido GROUP BY pedido_id) SELECT pedido_id, total FROM totales WHERE total > 100;',
      pistas: [
        'La CTE agrupa detalle_pedido por pedido. La consulta principal filtra.',
        'WITH totales AS (SELECT pedido_id, SUM(...) AS total FROM detalle_pedido GROUP BY pedido_id) SELECT ... FROM totales WHERE total > 100;',
      ],
    },
    {
      id: 'm9-e02',
      titulo: 'Arma la CTE',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra cada `categoria` y **cuántos productos de más de 50** tiene.',
      base: 'tienda',
      solucion:
        'WITH caros AS (SELECT * FROM productos WHERE precio > 50) SELECT categoria, COUNT(*) FROM caros GROUP BY categoria;',
      bloques: [
        'WITH caros AS (',
        'SELECT * FROM productos WHERE precio > 50',
        ')',
        'SELECT categoria, COUNT(*) FROM caros GROUP BY categoria;',
      ],
      pistas: [
        'Primero se define la CTE, después se usa.',
        'WITH ... AS ( consulta ) y al final la consulta principal.',
      ],
    },
    {
      id: 'm9-e03',
      titulo: 'Ranking de precios',
      enunciado:
        'Muestra el `nombre` y el `precio` de cada producto, y su **puesto** del más caro al más barato con `ROW_NUMBER`.',
      base: 'tienda',
      solucion:
        'SELECT nombre, precio, ROW_NUMBER() OVER (ORDER BY precio DESC) AS puesto FROM productos;',
      pistas: [
        'ROW_NUMBER() necesita OVER con un ORDER BY adentro.',
        'ROW_NUMBER() OVER (ORDER BY precio DESC)',
      ],
    },
    {
      id: 'm9-e04',
      titulo: 'Empates en el ranking',
      tipo: 'predecir',
      enunciado: 'Los pagos de 120 o más son uno de 180 y tres de 120. ¿Qué puestos da `RANK`?',
      base: 'eventos',
      solucion:
        'SELECT id, monto, RANK() OVER (ORDER BY monto DESC) AS puesto FROM pagos WHERE monto >= 120;',
      opciones: [
        'El de 180 en el puesto 1 y los tres de 120 en el puesto 2.',
        'El de 180 en el puesto 1 y los de 120 en los puestos 2, 3 y 4.',
        'El de 180 en el puesto 1 y los tres de 120 en el puesto 4.',
      ],
      correcta: 0,
      pistas: [
        'RANK da el mismo puesto a los empates.',
        'Los tres pagos de 120 empatan en el primer puesto libre.',
      ],
    },
    {
      id: 'm9-e05',
      titulo: 'El más caro de cada categoría',
      enunciado:
        'Muestra la `categoria`, el `nombre` y el `precio` del producto **más caro de cada categoría**. Usa `ROW_NUMBER` con `PARTITION BY` dentro de un `WITH`.',
      base: 'tienda',
      solucion:
        'WITH r AS (SELECT categoria, nombre, precio, ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY precio DESC) AS n FROM productos) SELECT categoria, nombre, precio FROM r WHERE n = 1;',
      pistas: [
        'Numera los productos dentro de cada categoría y quédate con el número 1.',
        'WITH r AS (SELECT ..., ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY precio DESC) AS n FROM productos) SELECT ... FROM r WHERE n = 1;',
      ],
      pasos: [
        {
          titulo: 'Numerar dentro de cada categoría',
          sql: 'SELECT categoria, nombre, precio, ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY precio DESC) AS n FROM productos;',
        },
        {
          titulo: 'Quedarse con el puesto 1',
          sql: 'WITH r AS (SELECT categoria, nombre, precio, ROW_NUMBER() OVER (PARTITION BY categoria ORDER BY precio DESC) AS n FROM productos) SELECT categoria, nombre, precio FROM r WHERE n = 1;',
        },
      ],
    },
    {
      id: 'm9-e06',
      titulo: 'Un solo ranking',
      tipo: 'corregir',
      enunciado:
        'Se pedía numerar los bugs **dentro de cada proyecto**, del más viejo al más nuevo (`proyecto_id`, `titulo`, número). La consulta numera todos juntos. Corrígela.',
      base: 'bugs',
      inicial: 'SELECT proyecto_id, titulo, ROW_NUMBER() OVER (ORDER BY creado) AS n FROM bugs;',
      solucion:
        'SELECT proyecto_id, titulo, ROW_NUMBER() OVER (PARTITION BY proyecto_id ORDER BY creado) AS n FROM bugs;',
      pistas: [
        'Para que la numeración vuelva a 1 en cada proyecto hace falta PARTITION BY.',
        'OVER (PARTITION BY proyecto_id ORDER BY creado)',
      ],
    },
    {
      id: 'm9-e07',
      titulo: 'El pago anterior',
      enunciado:
        'Muestra el `id`, la `fecha` y el `monto` de cada pago, y el **monto del pago anterior** ordenando por fecha y luego por id.',
      base: 'eventos',
      solucion:
        'SELECT id, fecha, monto, LAG(monto) OVER (ORDER BY fecha, id) AS anterior FROM pagos;',
      pistas: ['LAG trae el valor de la fila anterior.', 'LAG(monto) OVER (ORDER BY fecha, id)'],
    },
    {
      id: 'm9-e08',
      titulo: 'Total acumulado',
      enunciado:
        'Muestra el `id`, la `fecha` y el `monto` de cada pago **aprobado**, y el **total acumulado** ordenando por fecha y luego por id.',
      base: 'eventos',
      solucion:
        "SELECT id, fecha, monto, SUM(monto) OVER (ORDER BY fecha, id) AS acumulado FROM pagos WHERE estado = 'aprobado';",
      pistas: [
        'SUM con OVER y ORDER BY suma hasta la fila actual.',
        "SUM(monto) OVER (ORDER BY fecha, id) ... WHERE estado = 'aprobado';",
      ],
    },
    {
      id: 'm9-e09',
      titulo: 'Una vista de bugs críticos',
      enunciado:
        'Crea la vista `bugs_criticos` con el `id` y el `titulo` de los bugs de severidad **crítica**.',
      base: 'bugs',
      solucion:
        "CREATE VIEW bugs_criticos AS SELECT id, titulo FROM bugs WHERE severidad = 'crítica';",
      verificar: 'SELECT * FROM bugs_criticos;',
      pistas: [
        'CREATE VIEW nombre AS y después el SELECT.',
        'CREATE VIEW bugs_criticos AS SELECT id, titulo FROM bugs WHERE ...;',
      ],
    },
    {
      id: 'm9-e10',
      titulo: 'La categoría más grande',
      tipo: 'predecir',
      enunciado:
        'Computación tiene 4 productos, Audio y Accesorios tienen 3, y Hogar tiene 2. ¿Qué devuelve esta consulta?',
      base: 'tienda',
      solucion:
        'WITH t AS (SELECT categoria, COUNT(*) AS n FROM productos GROUP BY categoria) SELECT categoria FROM t ORDER BY n DESC LIMIT 1;',
      opciones: ['Audio', 'Computación', 'Hogar'],
      correcta: 1,
      pistas: [
        'La CTE cuenta productos por categoría. La consulta principal se queda con la mayor.',
        'Gana la categoría con más productos.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm9-p01',
      titulo: 'Pregunta 1',
      enunciado:
        'Usa `WITH` para calcular lo cobrado en pagos **aprobados** por cada `entrada_id`, y muestra solo las entradas con **más de 100**.',
      base: 'eventos',
      solucion:
        "WITH cobrado AS (SELECT entrada_id, SUM(monto) AS total FROM pagos WHERE estado = 'aprobado' GROUP BY entrada_id) SELECT entrada_id, total FROM cobrado WHERE total > 100;",
      pistas: ['', ''],
    },
    {
      id: 'm9-p02',
      titulo: 'Pregunta 2',
      enunciado:
        'Muestra el `nombre` de cada asistente y un **número** en orden alfabético con `ROW_NUMBER`.',
      base: 'eventos',
      solucion: 'SELECT nombre, ROW_NUMBER() OVER (ORDER BY nombre) AS n FROM asistentes;',
      pistas: ['', ''],
    },
    {
      id: 'm9-p03',
      titulo: 'Pregunta 3',
      enunciado:
        'Muestra el `evento_id` y el `codigo` de cada entrada, con un **número** que empiece en 1 dentro de cada evento, ordenando por `id`.',
      base: 'eventos',
      solucion:
        'SELECT evento_id, codigo, ROW_NUMBER() OVER (PARTITION BY evento_id ORDER BY id) AS n FROM entradas;',
      pistas: ['', ''],
    },
    {
      id: 'm9-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Crea la vista `clientes_cordoba` con el `nombre` y el `apellido` de los clientes de **Córdoba**.',
      base: 'tienda',
      solucion:
        "CREATE VIEW clientes_cordoba AS SELECT nombre, apellido FROM clientes WHERE ciudad = 'Córdoba';",
      verificar: 'SELECT * FROM clientes_cordoba;',
      pistas: ['', ''],
    },
    {
      id: 'm9-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `id`, la `fecha`, el `monto` y el **monto del pago anterior** en el tiempo (por fecha y luego por id). La consulta ordena por monto. Corrígela.',
      base: 'eventos',
      inicial: 'SELECT id, fecha, monto, LAG(monto) OVER (ORDER BY monto) AS anterior FROM pagos;',
      solucion:
        'SELECT id, fecha, monto, LAG(monto) OVER (ORDER BY fecha, id) AS anterior FROM pagos;',
      pistas: ['', ''],
    },
  ],
};
