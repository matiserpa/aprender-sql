import type { Modulo } from '../../tipos';

export const m5: Modulo = {
  id: 'm5',
  numero: 5,
  titulo: 'Combinar tablas',
  resumen: 'Unir tablas relacionadas con JOIN y LEFT JOIN, y entender las claves.',
  disponible: true,
  objetivos: [
    'Unir dos o más tablas con JOIN usando sus claves.',
    'Usar alias para escribir menos y evitar nombres ambiguos.',
    'Conservar filas sin pareja con LEFT JOIN.',
    'Unir una tabla consigo misma para comparar filas.',
  ],
  fuentes: ['pgJoins', 'sqliteSelect', 'sqliteFk'],
  teoria: [
    {
      titulo: 'Por qué los datos están en varias tablas',
      texto: [
        'Un pedido no repite el nombre y el correo del cliente: guarda solo `cliente_id`, que apunta a `clientes.id`. Así, si el cliente cambia su correo, se cambia en un solo lugar.',
        '`JOIN` vuelve a juntar esas tablas. Después de `ON` va la condición que dice qué fila de una tabla corresponde a qué fila de la otra.',
        'Con `JOIN` solo quedan las filas que encontraron pareja en las dos tablas.',
      ],
      visual: {
        tipo: 'join',
        izquierda: {
          nombre: 'pedidos',
          columnas: ['id', 'cliente_id'],
          filas: [
            [1, 1],
            [2, 2],
            [3, 3],
            [4, 1],
            [12, 99],
          ],
        },
        derecha: {
          nombre: 'clientes',
          columnas: ['id', 'nombre'],
          filas: [
            [1, 'Lucía'],
            [2, 'Tomás'],
            [3, 'Valentina'],
            [6, 'Joaquín'],
          ],
        },
        claves: ['cliente_id', 'id'],
      },
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT pedidos.id, pedidos.fecha, clientes.nombre\nFROM pedidos\nJOIN clientes ON pedidos.cliente_id = clientes.id;',
        explicacion:
          'Cada pedido con el nombre de su cliente. El pedido 12 no aparece: su cliente_id es 99 y ese cliente no existe.',
        pasos: [
          { titulo: 'FROM: todos los pedidos', sql: 'SELECT * FROM pedidos;' },
          {
            titulo: 'JOIN: cada pedido con su cliente',
            sql: 'SELECT * FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
          },
          {
            titulo: 'SELECT: solo las columnas pedidas',
            sql: 'SELECT pedidos.id, pedidos.fecha, clientes.nombre FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
          },
        ],
      },
    },
    {
      titulo: 'Alias de tabla',
      texto: [
        'Escribir `pedidos.cliente_id` muchas veces cansa. Un alias es un nombre corto: `FROM pedidos p` y después `p.cliente_id`.',
        'Si dos tablas tienen una columna con el mismo nombre, como `id`, hay que decir de cuál es. Si no, SQLite responde con el error *ambiguous column name*.',
      ],
      ejemplo: {
        base: 'bugs',
        sql: 'SELECT b.titulo, p.nombre AS proyecto\nFROM bugs b\nJOIN proyectos p ON b.proyecto_id = p.id;',
        explicacion: 'Cada bug con el nombre de su proyecto, usando los alias b y p.',
      },
    },
    {
      titulo: 'LEFT JOIN conserva todo lo de la izquierda',
      texto: [
        '`LEFT JOIN` trae **todas** las filas de la primera tabla, aunque no tengan pareja. Donde no hay pareja, las columnas de la otra tabla quedan en `NULL`.',
        'Sirve para encontrar lo que falta: clientes sin pedidos, productos que nunca se vendieron. Se filtra con `WHERE otra.id IS NULL`.',
      ],
      visual: {
        tipo: 'left',
        izquierda: {
          nombre: 'clientes',
          columnas: ['id', 'nombre'],
          filas: [
            [1, 'Lucía'],
            [2, 'Tomás'],
            [3, 'Valentina'],
            [6, 'Joaquín'],
          ],
        },
        derecha: {
          nombre: 'pedidos',
          columnas: ['id', 'cliente_id'],
          filas: [
            [1, 1],
            [2, 2],
            [3, 3],
            [4, 1],
            [12, 99],
          ],
        },
        claves: ['id', 'cliente_id'],
      },
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT c.nombre, c.apellido, p.id AS pedido\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id;',
        explicacion:
          'Están todos los clientes. Los que nunca compraron aparecen con el pedido en NULL.',
        pasos: [
          {
            titulo: 'JOIN: solo clientes con pedidos',
            sql: 'SELECT c.nombre, c.apellido, p.id AS pedido FROM clientes c JOIN pedidos p ON p.cliente_id = c.id;',
          },
          {
            titulo: 'LEFT JOIN: también los que no compraron',
            sql: 'SELECT c.nombre, c.apellido, p.id AS pedido FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id;',
          },
          {
            titulo: 'WHERE: solo los que no compraron',
            sql: 'SELECT c.nombre, c.apellido FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL;',
          },
        ],
      },
    },
    {
      titulo: 'Más de dos tablas y una tabla consigo misma',
      texto: [
        'Se pueden encadenar varios `JOIN`: cliente, pedido, detalle y producto, cada uno con su `ON`.',
        'Una tabla también se puede unir consigo misma usando dos alias. Así se comparan filas de la misma tabla, por ejemplo para encontrar clientes repetidos.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT a.id, b.id, a.email\nFROM clientes a\nJOIN clientes b ON a.email = b.email AND a.id < b.id;',
        explicacion:
          'Los clientes 1 y 12 tienen el mismo correo. La condición a.id < b.id evita comparar una fila consigo misma y repetir el par al revés.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm5-e01',
      titulo: 'Pedidos con nombre',
      enunciado:
        'Muestra el `id` de cada pedido, su `fecha` y el `nombre` del cliente que lo hizo.',
      base: 'tienda',
      solucion:
        'SELECT pedidos.id, pedidos.fecha, clientes.nombre FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
      pistas: [
        'Une pedidos con clientes: pedidos.cliente_id apunta a clientes.id.',
        'SELECT pedidos.id, pedidos.fecha, clientes.nombre FROM pedidos JOIN clientes ON ...;',
      ],
    },
    {
      id: 'm5-e02',
      titulo: '¿Cuántos quedan?',
      tipo: 'predecir',
      enunciado:
        'Hay 12 pedidos y uno de ellos tiene un `cliente_id` que no existe. ¿Qué devuelve esta consulta?',
      base: 'tienda',
      solucion: 'SELECT COUNT(*) FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
      opciones: ['12', '11', '13'],
      correcta: 1,
      pistas: [
        'JOIN solo deja las filas que encuentran pareja en las dos tablas.',
        'El pedido sin cliente real se queda afuera.',
      ],
    },
    {
      id: 'm5-e03',
      titulo: 'Entradas y eventos',
      enunciado: 'Muestra el `codigo` de cada entrada y el `nombre` del evento al que corresponde.',
      base: 'eventos',
      solucion:
        'SELECT e.codigo, ev.nombre FROM entradas e JOIN eventos ev ON e.evento_id = ev.id;',
      pistas: [
        'entradas.evento_id apunta a eventos.id.',
        'SELECT e.codigo, ev.nombre FROM entradas e JOIN eventos ev ON e.evento_id = ...;',
      ],
    },
    {
      id: 'm5-e04',
      titulo: 'La clave equivocada',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `codigo` de cada entrada con el `nombre` de su evento. La consulta corre, pero empareja mal y trae solo 5 filas. Corrígela.',
      base: 'eventos',
      inicial: 'SELECT e.codigo, ev.nombre FROM entradas e JOIN eventos ev ON e.id = ev.id;',
      solucion:
        'SELECT e.codigo, ev.nombre FROM entradas e JOIN eventos ev ON e.evento_id = ev.id;',
      pistas: [
        'Mira el ON: une el id de la entrada con el id del evento. ¿Qué columna de entradas apunta al evento?',
        'Cambia e.id por e.evento_id.',
      ],
    },
    {
      id: 'm5-e05',
      titulo: 'Arma el JOIN',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra el `titulo` de cada bug **abierto** y el `nombre` del tester que lo reportó.',
      base: 'bugs',
      solucion:
        "SELECT b.titulo, t.nombre FROM bugs b JOIN testers t ON b.tester_id = t.id WHERE b.estado = 'abierto';",
      bloques: [
        'SELECT b.titulo, t.nombre',
        'FROM bugs b',
        'JOIN testers t ON b.tester_id = t.id',
        "WHERE b.estado = 'abierto';",
      ],
      pistas: [
        'El JOIN va justo después del FROM, antes del WHERE.',
        'Orden: SELECT, FROM, JOIN ... ON, WHERE.',
      ],
    },
    {
      id: 'm5-e06',
      titulo: 'Todos los clientes',
      enunciado:
        'Muestra el `nombre` y el `apellido` de **todos** los clientes, con el `id` de cada uno de sus pedidos. Los que no compraron también tienen que aparecer.',
      base: 'tienda',
      solucion:
        'SELECT c.nombre, c.apellido, p.id FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id;',
      pistas: [
        'Para no perder a los clientes sin pedidos se usa LEFT JOIN.',
        'SELECT c.nombre, c.apellido, p.id FROM clientes c LEFT JOIN pedidos p ON ...;',
      ],
      pasos: [
        {
          titulo: 'JOIN: 11 filas, faltan clientes',
          sql: 'SELECT c.nombre, c.apellido, p.id FROM clientes c JOIN pedidos p ON p.cliente_id = c.id;',
        },
        {
          titulo: 'LEFT JOIN: aparecen todos',
          sql: 'SELECT c.nombre, c.apellido, p.id FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id;',
        },
      ],
    },
    {
      id: 'm5-e07',
      titulo: 'Nunca compraron',
      enunciado:
        'Muestra el `nombre` y el `apellido` de los clientes que **no hicieron ningún pedido**.',
      base: 'tienda',
      solucion:
        'SELECT c.nombre, c.apellido FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL;',
      pistas: [
        'Con LEFT JOIN, los clientes sin pedidos quedan con las columnas de pedidos en NULL.',
        '... LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL;',
      ],
    },
    {
      id: 'm5-e08',
      titulo: 'Contar con LEFT JOIN',
      tipo: 'predecir',
      enunciado:
        'Hay 12 clientes. Nueve hicieron pedidos (dos de ellos hicieron 2) y tres no compraron nunca. ¿Qué devuelve esta consulta?',
      base: 'tienda',
      solucion: 'SELECT COUNT(*) FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id;',
      opciones: ['12', '11', '14', '9'],
      correcta: 2,
      pistas: [
        'Cada cliente aparece una vez por pedido. Los que no compraron aparecen una vez, con NULL.',
        '7 clientes con 1 pedido, 2 con 2 pedidos y 3 sin pedidos: 7 + 4 + 3.',
      ],
    },
    {
      id: 'm5-e09',
      titulo: 'Qué compró cada uno',
      enunciado:
        'Muestra el `nombre` del cliente y el `nombre` de cada producto que compró en pedidos **entregados**.',
      base: 'tienda',
      solucion:
        "SELECT c.nombre, pr.nombre FROM clientes c JOIN pedidos p ON p.cliente_id = c.id JOIN detalle_pedido d ON d.pedido_id = p.id JOIN productos pr ON pr.id = d.producto_id WHERE p.estado = 'entregado';",
      pistas: [
        'Hacen falta cuatro tablas: clientes, pedidos, detalle_pedido y productos.',
        "... JOIN detalle_pedido d ON d.pedido_id = p.id JOIN productos pr ON pr.id = d.producto_id WHERE p.estado = 'entregado';",
      ],
    },
    {
      id: 'm5-e10',
      titulo: 'Entradas por evento',
      enunciado: 'Muestra el `nombre` de cada evento y **cuántas entradas** vendió.',
      base: 'eventos',
      solucion:
        'SELECT ev.nombre, COUNT(*) FROM eventos ev JOIN entradas e ON e.evento_id = ev.id GROUP BY ev.id, ev.nombre;',
      pistas: [
        'Primero une eventos con entradas, después agrupa por evento.',
        '... GROUP BY ev.id, ev.nombre;',
      ],
    },
    {
      id: 'm5-e11',
      titulo: 'Clientes repetidos',
      tipo: 'corregir',
      enunciado:
        'Se buscaban los pares de clientes con el **mismo email** (`a.id`, `b.id`). La consulta trae a cada cliente emparejado consigo mismo. Corrígela para que salga cada par una sola vez.',
      base: 'tienda',
      inicial: 'SELECT a.id, b.id FROM clientes a JOIN clientes b ON a.email = b.email;',
      solucion:
        'SELECT a.id, b.id FROM clientes a JOIN clientes b ON a.email = b.email AND a.id < b.id;',
      pistas: [
        'Cada fila tiene el mismo email que ella misma. Hay que exigir que sean filas distintas y no repetir el par al revés.',
        'Agrega AND a.id < b.id a la condición del ON.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm5-p01',
      titulo: 'Pregunta 1',
      enunciado: 'Muestra el `titulo` de cada bug y el `nombre` de su proyecto.',
      base: 'bugs',
      solucion: 'SELECT b.titulo, p.nombre FROM bugs b JOIN proyectos p ON b.proyecto_id = p.id;',
      pistas: ['', ''],
    },
    {
      id: 'm5-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `nombre` de cada asistente y el `codigo` de su entrada.',
      base: 'eventos',
      solucion:
        'SELECT a.nombre, e.codigo FROM asistentes a JOIN entradas e ON e.asistente_id = a.id;',
      pistas: ['', ''],
    },
    {
      id: 'm5-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Muestra el `nombre` de los productos que **nunca se vendieron**.',
      base: 'tienda',
      solucion:
        'SELECT pr.nombre FROM productos pr LEFT JOIN detalle_pedido d ON d.producto_id = pr.id WHERE d.id IS NULL;',
      pistas: ['', ''],
    },
    {
      id: 'm5-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra el `nombre` y el `apellido` de cada cliente y el **total que gastó** (cantidad por precio unitario, sumado).',
      base: 'tienda',
      solucion:
        'SELECT c.nombre, c.apellido, SUM(d.cantidad * d.precio_unitario) FROM clientes c JOIN pedidos p ON p.cliente_id = c.id JOIN detalle_pedido d ON d.pedido_id = p.id GROUP BY c.id, c.nombre, c.apellido;',
      pistas: ['', ''],
    },
    {
      id: 'm5-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `id` de cada pedido con el `nombre` de su cliente. SQLite responde que la columna `id` es ambigua. Corrígela.',
      base: 'tienda',
      inicial: 'SELECT id, nombre FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
      solucion:
        'SELECT pedidos.id, clientes.nombre FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id;',
      pistas: ['', ''],
    },
  ],
};
