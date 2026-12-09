import type { Modulo } from '../../tipos';

export const m8: Modulo = {
  id: 'm8',
  numero: 8,
  titulo: 'SQL en casos reales',
  resumen: 'Encontrar duplicados, datos sin dueño y trabajar con fechas y textos.',
  disponible: true,
  objetivos: [
    'Encontrar filas duplicadas con GROUP BY y HAVING.',
    'Detectar datos huérfanos que apuntan a filas que no existen.',
    'Calcular con fechas y armar textos.',
    'Reemplazar NULL por un valor legible con COALESCE.',
  ],
  fuentes: ['sqliteFechas', 'sqliteFunciones', 'sqliteNull', 'pgJoins'],
  teoria: [
    {
      titulo: 'Duplicados',
      texto: [
        'Los datos reales casi nunca están limpios. Un cliente que se registra dos veces es un caso típico.',
        'Para encontrarlos se agrupa por lo que debería ser único y se filtra con `HAVING COUNT(*) > 1`.',
        'Ojo con los `NULL`: `GROUP BY` junta todos los `NULL` en un mismo grupo. Si no son duplicados reales, quítalos antes con `WHERE columna IS NOT NULL`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT email, COUNT(*) AS veces\nFROM clientes\nWHERE email IS NOT NULL\nGROUP BY email\nHAVING COUNT(*) > 1;',
        explicacion: 'Un correo aparece dos veces: es la misma persona registrada dos veces.',
      },
    },
    {
      titulo: 'Datos huérfanos',
      texto: [
        'Un dato huérfano apunta a una fila que no existe, como un pedido de un cliente que no está en la tabla de clientes.',
        'Se encuentran con `LEFT JOIN` y `WHERE otra.id IS NULL`, pero ahora la tabla de la izquierda es la que tiene la clave.',
        'Las claves foráneas pueden evitar estos casos, pero en SQLite hay que activarlas, y muchas bases viejas no las tienen.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT p.id, p.cliente_id\nFROM pedidos p\nLEFT JOIN clientes c ON c.id = p.cliente_id\nWHERE c.id IS NULL;',
        explicacion: 'El pedido 12 es del cliente 99, que no existe.',
      },
    },
    {
      titulo: 'Fechas y textos',
      texto: [
        "SQLite guarda las fechas como texto `AAAA-MM-DD`. `strftime('%m', fecha)` saca el mes como texto, por ejemplo `'07'`.",
        '`julianday(fin) - julianday(inicio)` da los días entre dos fechas.',
        "`||` une textos: `nombre || ' ' || apellido`. `COALESCE(email, 'sin email')` devuelve el primer valor que no es `NULL`.",
      ],
      ejemplo: {
        base: 'bugs',
        sql: 'SELECT titulo,\n  julianday(cerrado) - julianday(creado) AS dias\nFROM bugs\nWHERE cerrado IS NOT NULL;',
        explicacion: 'Cuántos días tardó en cerrarse cada bug cerrado.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm8-e01',
      titulo: 'Clientes repetidos',
      enunciado:
        'Muestra el `nombre` y el `apellido` de los clientes que aparecen **más de una vez** con el mismo nombre y apellido, y cuántas veces.',
      base: 'tienda',
      solucion:
        'SELECT nombre, apellido, COUNT(*) FROM clientes GROUP BY nombre, apellido HAVING COUNT(*) > 1;',
      pistas: [
        'Agrupa por nombre y apellido, y quédate con los grupos de más de una fila.',
        '... GROUP BY nombre, apellido HAVING COUNT(*) > 1;',
      ],
    },
    {
      id: 'm8-e02',
      titulo: 'El grupo de los vacíos',
      tipo: 'corregir',
      enunciado:
        'Se buscaban los correos repetidos en clientes. La consulta muestra, además, un grupo vacío que no es un correo repetido. Corrígela.',
      base: 'tienda',
      inicial: 'SELECT email, COUNT(*) FROM clientes GROUP BY email HAVING COUNT(*) > 1;',
      solucion:
        'SELECT email, COUNT(*) FROM clientes WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*) > 1;',
      pistas: [
        'GROUP BY junta todos los NULL en un mismo grupo.',
        'Agrega WHERE email IS NOT NULL antes del GROUP BY.',
      ],
    },
    {
      id: 'm8-e03',
      titulo: 'Pedidos sin cliente',
      enunciado:
        'Muestra el `id` y el `cliente_id` de los pedidos cuyo cliente **no existe** en la tabla de clientes.',
      base: 'tienda',
      solucion:
        'SELECT p.id, p.cliente_id FROM pedidos p LEFT JOIN clientes c ON c.id = p.cliente_id WHERE c.id IS NULL;',
      pistas: [
        'Parte de pedidos y busca su cliente con LEFT JOIN.',
        '... LEFT JOIN clientes c ON c.id = p.cliente_id WHERE c.id IS NULL;',
      ],
    },
    {
      id: 'm8-e04',
      titulo: 'Bugs de una versión fantasma',
      tipo: 'predecir',
      enunciado:
        'Hay 5 releases, con id del 1 al 5. Un bug tiene `release_id = 9`. ¿Qué devuelve esta consulta?',
      base: 'bugs',
      solucion:
        'SELECT COUNT(*) FROM bugs b LEFT JOIN releases r ON b.release_id = r.id WHERE r.id IS NULL;',
      opciones: ['0', '1', '10'],
      correcta: 1,
      pistas: [
        'Se cuentan los bugs que no encontraron su release.',
        'Solo el bug con release 9 queda sin pareja.',
      ],
    },
    {
      id: 'm8-e05',
      titulo: 'Cobrado dos veces',
      enunciado: 'Muestra cada `entrada_id` que tiene **más de un pago aprobado** y cuántos tiene.',
      base: 'eventos',
      solucion:
        "SELECT entrada_id, COUNT(*) FROM pagos WHERE estado = 'aprobado' GROUP BY entrada_id HAVING COUNT(*) > 1;",
      pistas: [
        'Filtra los aprobados, agrupa por entrada y quédate con los grupos de más de uno.',
        "... WHERE estado = 'aprobado' GROUP BY entrada_id HAVING COUNT(*) > 1;",
      ],
    },
    {
      id: 'm8-e06',
      titulo: 'Días hasta cerrar',
      enunciado:
        'Muestra el `titulo` de cada bug que tiene fecha de cierre y **cuántos días** tardó en cerrarse.',
      base: 'bugs',
      solucion:
        'SELECT titulo, julianday(cerrado) - julianday(creado) FROM bugs WHERE cerrado IS NOT NULL;',
      pistas: [
        'julianday convierte una fecha en un número de días. Réstalos.',
        'julianday(cerrado) - julianday(creado) ... WHERE cerrado IS NOT NULL;',
      ],
    },
    {
      id: 'm8-e07',
      titulo: 'Nombre completo',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra el **nombre completo** (nombre, espacio y apellido) de los clientes de **Córdoba**.',
      base: 'tienda',
      solucion:
        "SELECT nombre || ' ' || apellido AS cliente FROM clientes WHERE ciudad = 'Córdoba';",
      bloques: [
        "SELECT nombre || ' ' || apellido AS cliente",
        'FROM clientes',
        "WHERE ciudad = 'Córdoba';",
      ],
      pistas: ['El texto se arma en el SELECT.', 'SELECT, FROM y WHERE.'],
    },
    {
      id: 'm8-e08',
      titulo: 'Sin email a la vista',
      enunciado:
        'Muestra el `nombre` de cada asistente y su `email`. Donde no hay email, muestra **sin email**.',
      base: 'eventos',
      solucion: "SELECT nombre, COALESCE(email, 'sin email') FROM asistentes;",
      pistas: ['COALESCE devuelve el primer valor que no es NULL.', "COALESCE(email, 'sin email')"],
    },
    {
      id: 'm8-e09',
      titulo: 'Pagos por mes',
      enunciado:
        'Muestra cada **mes** (año y mes, como `2026-07`) y **cuántos pagos** hubo en ese mes.',
      base: 'eventos',
      solucion: "SELECT strftime('%Y-%m', fecha) AS mes, COUNT(*) FROM pagos GROUP BY mes;",
      pistas: [
        "strftime('%Y-%m', fecha) deja solo el año y el mes.",
        "SELECT strftime('%Y-%m', fecha) AS mes, COUNT(*) FROM pagos GROUP BY mes;",
      ],
    },
    {
      id: 'm8-e10',
      titulo: 'El mes que no aparece',
      tipo: 'corregir',
      enunciado:
        'Se pedían los títulos de los bugs creados en **julio**. La consulta no trae ninguno, aunque hay varios. Corrígela.',
      base: 'bugs',
      inicial: "SELECT titulo FROM bugs WHERE strftime('%m', creado) = 7;",
      solucion: "SELECT titulo FROM bugs WHERE strftime('%m', creado) = '07';",
      pistas: [
        "strftime devuelve texto, como '07'. Un texto no es igual al número 7.",
        "Compara con '07', entre comillas.",
      ],
    },
    {
      id: 'm8-e11',
      titulo: 'Los pedidos más grandes',
      enunciado:
        'Muestra el `pedido_id` y el **total** (cantidad por precio unitario, sumado) de los **3 pedidos con mayor total**, de mayor a menor.',
      base: 'tienda',
      solucion:
        'SELECT pedido_id, SUM(cantidad * precio_unitario) AS total FROM detalle_pedido GROUP BY pedido_id ORDER BY total DESC LIMIT 3;',
      ordenImporta: true,
      pistas: [
        'Agrupa por pedido, ordena por el total y limita.',
        '... GROUP BY pedido_id ORDER BY total DESC LIMIT 3;',
      ],
    },
  ],
  parcial: [
    {
      id: 'm8-p01',
      titulo: 'Pregunta 1',
      enunciado:
        'Muestra cada `titulo` de bug que aparece **más de una vez** y cuántas veces aparece.',
      base: 'bugs',
      solucion: 'SELECT titulo, COUNT(*) FROM bugs GROUP BY titulo HAVING COUNT(*) > 1;',
      pistas: ['', ''],
    },
    {
      id: 'm8-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `codigo` de las entradas que **no tienen asistente** asignado.',
      base: 'eventos',
      solucion: 'SELECT codigo FROM entradas WHERE asistente_id IS NULL;',
      pistas: ['', ''],
    },
    {
      id: 'm8-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Muestra el `nombre` de los eventos que son **de octubre en adelante**.',
      base: 'eventos',
      solucion: "SELECT nombre FROM eventos WHERE fecha >= '2026-10-01';",
      pistas: ['', ''],
    },
    {
      id: 'm8-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra el `nombre` de cada cliente y su `ciudad`. Donde no hay ciudad, muestra **sin ciudad**.',
      base: 'tienda',
      solucion: "SELECT nombre, COALESCE(ciudad, 'sin ciudad') FROM clientes;",
      pistas: ['', ''],
    },
    {
      id: 'm8-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se buscaban las entradas con **más de un pago aprobado**. La consulta también trae una entrada que tuvo un pago rechazado y otro aprobado. Corrígela.',
      base: 'eventos',
      inicial: 'SELECT entrada_id, COUNT(*) FROM pagos GROUP BY entrada_id HAVING COUNT(*) > 1;',
      solucion:
        "SELECT entrada_id, COUNT(*) FROM pagos WHERE estado = 'aprobado' GROUP BY entrada_id HAVING COUNT(*) > 1;",
      pistas: ['', ''],
    },
  ],
};
