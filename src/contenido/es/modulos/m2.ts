import type { Modulo } from '../../tipos';

export const m2: Modulo = {
  id: 'm2',
  numero: 2,
  titulo: 'Filtrar',
  resumen: 'Quedarte solo con las filas que te interesan: WHERE, AND, OR, IN, LIKE y NULL.',
  disponible: true,
  objetivos: [
    'Filtrar filas con WHERE y comparaciones.',
    'Combinar condiciones con AND, OR y paréntesis.',
    'Buscar en listas y rangos con IN, BETWEEN y LIKE.',
    'Encontrar datos que faltan con IS NULL.',
  ],
  fuentes: ['pgSelect', 'sqliteSelect', 'sqliteExpr', 'sqliteNull'],
  teoria: [
    {
      titulo: 'WHERE elige las filas',
      texto: [
        '`WHERE` va después de `FROM` y deja pasar solo las filas que cumplen una condición.',
        'Se compara con `=`, `<>` (distinto), `>`, `<`, `>=` y `<=`.',
        "Los textos van entre comillas simples: `ciudad = 'Córdoba'`. Los números van sin comillas.",
      ],
      ejemplo: {
        base: 'tienda',
        sql: "SELECT nombre, precio\nFROM productos\nWHERE categoria = 'Audio';",
        explicacion: 'Trae solo los productos de la categoría Audio.',
        pasos: [
          { titulo: 'FROM: toda la tabla', sql: 'SELECT * FROM productos;' },
          {
            titulo: 'WHERE: solo Audio',
            sql: "SELECT * FROM productos WHERE categoria = 'Audio';",
          },
          {
            titulo: 'SELECT: las columnas pedidas',
            sql: "SELECT nombre, precio FROM productos WHERE categoria = 'Audio';",
          },
        ],
      },
    },
    {
      titulo: 'AND, OR y paréntesis',
      texto: [
        'Con `AND` se tienen que cumplir las dos condiciones. Con `OR` alcanza con una.',
        '`AND` se evalúa antes que `OR`, igual que la multiplicación antes que la suma. Si mezclas los dos, usa paréntesis para decir qué va junto.',
        "`NOT` da vuelta una condición: `NOT estado = 'cerrado'`.",
      ],
      ejemplo: {
        base: 'bugs',
        sql: "SELECT titulo, severidad\nFROM bugs\nWHERE estado = 'abierto'\n  AND (severidad = 'alta' OR severidad = 'crítica');",
        explicacion: 'Bugs abiertos que además son graves. Sin paréntesis el resultado cambia.',
      },
    },
    {
      titulo: 'IN, BETWEEN y LIKE',
      texto: [
        "`IN` busca en una lista: `ciudad IN ('Lima', 'Bogotá')` es más corto que varios `OR`.",
        '`BETWEEN 20 AND 60` incluye los dos extremos.',
        '`LIKE` busca patrones en textos: `%` es "cualquier cantidad de letras" y `_` es "una sola letra". En SQLite, `LIKE` no distingue mayúsculas de minúsculas, pero solo en letras sin tilde.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: "SELECT nombre\nFROM productos\nWHERE nombre LIKE 'C%';",
        explicacion: 'Productos cuyo nombre empieza con C.',
      },
    },
    {
      titulo: 'NULL: el dato que falta',
      texto: [
        '`NULL` significa "no hay dato". No es cero ni un texto vacío.',
        'Nada es igual a `NULL`, ni siquiera otro `NULL`. Por eso `= NULL` nunca encuentra filas: se escribe `IS NULL` o `IS NOT NULL`.',
        'Una comparación con `NULL` no es verdadera ni falsa, así que esa fila queda afuera del `WHERE`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, apellido\nFROM clientes\nWHERE email IS NULL;',
        explicacion: 'Clientes que no dejaron su correo.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm2-e01',
      titulo: 'Más de 50',
      enunciado: 'Muestra el `nombre` y el `precio` de los productos que cuestan **más de 50**.',
      base: 'tienda',
      solucion: 'SELECT nombre, precio FROM productos WHERE precio > 50;',
      pistas: [
        'Después de FROM va WHERE con la condición.',
        'SELECT nombre, precio FROM productos WHERE precio > ...;',
      ],
    },
    {
      id: 'm2-e02',
      titulo: 'Clientes de una ciudad',
      enunciado: 'Muestra el `nombre` y el `apellido` de los clientes de **Córdoba**.',
      base: 'tienda',
      solucion: "SELECT nombre, apellido FROM clientes WHERE ciudad = 'Córdoba';",
      pistas: [
        'Los textos van entre comillas simples y con la tilde tal como está en la tabla.',
        "... WHERE ciudad = 'Córdoba';",
      ],
    },
    {
      id: 'm2-e03',
      titulo: '¿Qué devuelve?',
      tipo: 'predecir',
      enunciado:
        'Lee la consulta y elige qué devuelve. Puedes mirar los datos en el panel de tablas.',
      base: 'tienda',
      solucion: 'SELECT nombre FROM productos WHERE stock = 0;',
      opciones: [
        'Ninguna fila: todos los productos tienen stock.',
        'Una fila: Cámara web HD.',
        'Todos los productos, ordenados por stock.',
      ],
      correcta: 1,
      pistas: [
        'Busca en la tabla productos qué filas tienen 0 en la columna stock.',
        'Solo hay un producto con stock 0.',
      ],
    },
    {
      id: 'm2-e04',
      titulo: 'Dos condiciones',
      enunciado:
        'Muestra el `nombre` y el `precio` de los productos de la categoría **Computación** que cuestan **menos de 100**.',
      base: 'tienda',
      solucion:
        "SELECT nombre, precio FROM productos WHERE categoria = 'Computación' AND precio < 100;",
      pistas: [
        'Las dos condiciones se tienen que cumplir a la vez: se unen con AND.',
        "... WHERE categoria = 'Computación' AND precio < ...;",
      ],
      pasos: [
        { titulo: 'FROM: toda la tabla', sql: 'SELECT * FROM productos;' },
        {
          titulo: 'Primera condición',
          sql: "SELECT * FROM productos WHERE categoria = 'Computación';",
        },
        {
          titulo: 'Las dos condiciones',
          sql: "SELECT * FROM productos WHERE categoria = 'Computación' AND precio < 100;",
        },
        {
          titulo: 'SELECT: nombre y precio',
          sql: "SELECT nombre, precio FROM productos WHERE categoria = 'Computación' AND precio < 100;",
        },
      ],
    },
    {
      id: 'm2-e05',
      titulo: 'El paréntesis que falta',
      tipo: 'corregir',
      enunciado:
        'Se pedían los títulos de los bugs **abiertos** que son de severidad **alta o crítica**. La consulta corre, pero trae un bug que ya está cerrado. Corrígela.',
      base: 'bugs',
      inicial:
        "SELECT titulo FROM bugs WHERE estado = 'abierto' AND severidad = 'alta' OR severidad = 'crítica';",
      solucion:
        "SELECT titulo FROM bugs WHERE estado = 'abierto' AND (severidad = 'alta' OR severidad = 'crítica');",
      pistas: [
        'AND se evalúa antes que OR. ¿Qué condiciones quedaron juntas?',
        'Pon entre paréntesis las dos severidades: (severidad = ... OR severidad = ...).',
      ],
    },
    {
      id: 'm2-e06',
      titulo: 'Una lista de ciudades',
      enunciado:
        'Muestra el `nombre` y la `ciudad` de los eventos que se hacen en **Bariloche, Mendoza o Córdoba**. Usa `IN`.',
      base: 'eventos',
      solucion:
        "SELECT nombre, ciudad FROM eventos WHERE ciudad IN ('Bariloche', 'Mendoza', 'Córdoba');",
      pistas: [
        'IN recibe la lista entre paréntesis, con los valores separados por comas.',
        "... WHERE ciudad IN ('Bariloche', 'Mendoza', ...);",
      ],
    },
    {
      id: 'm2-e07',
      titulo: 'Arma la consulta',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra el `nombre` y el `precio` de los productos de **Audio** que cuestan **entre 20 y 60**.',
      base: 'tienda',
      solucion:
        "SELECT nombre, precio FROM productos WHERE categoria = 'Audio' AND precio BETWEEN 20 AND 60;",
      bloques: [
        'SELECT nombre, precio',
        'FROM productos',
        "WHERE categoria = 'Audio'",
        'AND precio BETWEEN 20 AND 60;',
      ],
      pistas: [
        'Toda consulta empieza con SELECT y sigue con FROM.',
        'Después de FROM va WHERE, y la segunda condición empieza con AND.',
      ],
    },
    {
      id: 'm2-e08',
      titulo: 'Empieza con C',
      enunciado: 'Muestra el `nombre` de los productos cuyo nombre **empieza con la letra C**.',
      base: 'tienda',
      solucion: "SELECT nombre FROM productos WHERE nombre LIKE 'C%';",
      pistas: [
        'LIKE busca patrones. El signo % reemplaza cualquier cantidad de letras.',
        "... WHERE nombre LIKE 'C%';",
      ],
    },
    {
      id: 'm2-e09',
      titulo: 'Sin correo',
      enunciado: 'Muestra el `nombre` y el `apellido` de los clientes que **no tienen email**.',
      base: 'tienda',
      solucion: 'SELECT nombre, apellido FROM clientes WHERE email IS NULL;',
      pistas: ['El dato que falta se busca con IS NULL.', '... WHERE email IS NULL;'],
    },
    {
      id: 'm2-e10',
      titulo: 'Bugs sin responsable',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `id` y el `titulo` de los bugs que **no tienen tester asignado**. La consulta no devuelve nada. Encuentra el error.',
      base: 'bugs',
      inicial: 'SELECT id, titulo FROM bugs WHERE tester_id = NULL;',
      solucion: 'SELECT id, titulo FROM bugs WHERE tester_id IS NULL;',
      pistas: [
        'Nada es igual a NULL, ni siquiera NULL. Por eso = NULL nunca encuentra filas.',
        'Cambia = NULL por IS NULL.',
      ],
    },
    {
      id: 'm2-e11',
      titulo: 'La fila que no aparece',
      tipo: 'predecir',
      enunciado:
        'Hay 12 clientes y 3 son de Córdoba. ¿Cuántas filas devuelve esta consulta? Ojo con los datos que faltan.',
      base: 'tienda',
      solucion: "SELECT nombre FROM clientes WHERE ciudad <> 'Córdoba';",
      opciones: ['9 filas', '8 filas', '12 filas'],
      correcta: 1,
      pistas: [
        'Mira la columna ciudad: ¿hay algún cliente sin ciudad?',
        'El cliente con ciudad NULL no cumple "distinto de Córdoba": una comparación con NULL no es verdadera.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm2-p01',
      titulo: 'Pregunta 1',
      enunciado: 'Muestra el `nombre` de los eventos **gratuitos** (con `precio` igual a 0).',
      base: 'eventos',
      solucion: 'SELECT nombre FROM eventos WHERE precio = 0;',
      pistas: ['', ''],
    },
    {
      id: 'm2-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `id` y el `monto` de los pagos **aprobados** de **más de 100**.',
      base: 'eventos',
      solucion: "SELECT id, monto FROM pagos WHERE estado = 'aprobado' AND monto > 100;",
      pistas: ['', ''],
    },
    {
      id: 'm2-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Muestra el `nombre` de los asistentes de **Uruguay o Chile**. Usa `IN`.',
      base: 'eventos',
      solucion: "SELECT nombre FROM asistentes WHERE pais IN ('Uruguay', 'Chile');",
      pistas: ['', ''],
    },
    {
      id: 'm2-p04',
      titulo: 'Pregunta 4',
      enunciado: 'Muestra el `titulo` de los bugs que **todavía no tienen fecha de cierre**.',
      base: 'bugs',
      solucion: 'SELECT titulo FROM bugs WHERE cerrado IS NULL;',
      pistas: ['', ''],
    },
    {
      id: 'm2-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `nombre` de los productos de **Accesorios** con **más de 50** unidades en stock. La consulta trae productos de más. Corrígela.',
      base: 'tienda',
      inicial: "SELECT nombre FROM productos WHERE categoria = 'Accesorios' OR stock > 50;",
      solucion: "SELECT nombre FROM productos WHERE categoria = 'Accesorios' AND stock > 50;",
      pistas: ['', ''],
    },
  ],
};
