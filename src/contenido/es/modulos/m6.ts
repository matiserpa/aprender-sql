import type { Modulo } from '../../tipos';

export const m6: Modulo = {
  id: 'm6',
  numero: 6,
  titulo: 'Subconsultas y CASE',
  resumen: 'Consultas dentro de consultas y decisiones dentro del resultado.',
  disponible: true,
  objetivos: [
    'Usar el resultado de una consulta dentro de otra.',
    'Filtrar con IN, EXISTS y NOT EXISTS.',
    'Escribir subconsultas que dependen de cada fila.',
    'Crear columnas con reglas usando CASE.',
  ],
  fuentes: ['pgSubconsultas', 'pgCondicionales', 'sqliteExpr', 'sqliteSelect'],
  teoria: [
    {
      titulo: 'Una consulta dentro de otra',
      texto: [
        'Una subconsulta es un `SELECT` entre paréntesis dentro de otra consulta. SQLite la resuelve y usa su resultado.',
        'Si devuelve un solo valor, se puede comparar con `=`, `>` o `<`. Por ejemplo, los productos más caros que el promedio.',
        'Ojo: si usas `=` y la subconsulta devuelve varias filas, SQLite no da error. Toma solo la primera y el resultado sale mal.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: 'SELECT nombre, precio\nFROM productos\nWHERE precio > (SELECT AVG(precio) FROM productos);',
        explicacion: 'El promedio es de 69,58. Hay 4 productos que cuestan más.',
        pasos: [
          {
            titulo: 'Primero, la subconsulta',
            sql: 'SELECT AVG(precio) FROM productos;',
          },
          {
            titulo: 'Después, la consulta de afuera',
            sql: 'SELECT nombre, precio FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);',
          },
        ],
      },
    },
    {
      titulo: 'IN, EXISTS y NOT EXISTS',
      texto: [
        '`IN (SELECT ...)` pregunta si un valor está en la lista que devuelve la subconsulta.',
        '`EXISTS (SELECT ...)` es verdadero si la subconsulta trae al menos una fila. Suele mirar la fila de afuera, por ejemplo `e.evento_id = ev.id`.',
        'Cuidado con `NOT IN`: si la lista tiene algún `NULL`, no devuelve ninguna fila. `NOT EXISTS` no tiene ese problema.',
        'PostgreSQL también tiene `ANY` y `ALL`. SQLite no: ahí se usan `MIN`, `MAX` o `EXISTS`.',
      ],
      ejemplo: {
        base: 'eventos',
        sql: "SELECT nombre FROM eventos ev\nWHERE EXISTS (\n  SELECT 1 FROM entradas e\n  WHERE e.evento_id = ev.id AND e.tipo = 'vip'\n);",
        explicacion: 'Los eventos que vendieron al menos una entrada vip.',
      },
    },
    {
      titulo: 'CASE: reglas dentro del resultado',
      texto: [
        '`CASE` elige un valor según una condición, como un "si pasa esto, muestra aquello".',
        'Se escribe `CASE WHEN condición THEN valor ... ELSE otro END`. Se revisa en orden y gana la primera condición que se cumple.',
        'Combinado con `SUM`, cuenta solo lo que cumple una regla: `SUM(CASE WHEN usada = 1 THEN 1 ELSE 0 END)`.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: "SELECT nombre, precio,\n  CASE WHEN precio >= 100 THEN 'caro'\n       WHEN precio >= 40 THEN 'medio'\n       ELSE 'barato' END AS rango\nFROM productos;",
        explicacion: 'Cada producto con una etiqueta según su precio.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm6-e01',
      titulo: 'Más caros que el promedio',
      enunciado:
        'Muestra el `nombre` y el `precio` de los productos que cuestan **más que el precio promedio**.',
      base: 'tienda',
      solucion:
        'SELECT nombre, precio FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);',
      pistas: [
        'Calcula el promedio con una subconsulta dentro del WHERE.',
        'WHERE precio > (SELECT AVG(precio) FROM productos);',
      ],
    },
    {
      id: 'm6-e02',
      titulo: '¿Cuántos superan?',
      tipo: 'predecir',
      enunciado:
        'El precio promedio de los productos es 69,58. Los únicos que lo superan son el teclado, el monitor, la silla y el micrófono. ¿Qué devuelve esta consulta?',
      base: 'tienda',
      solucion:
        'SELECT COUNT(*) FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);',
      opciones: ['12', '4', '1'],
      correcta: 1,
      pistas: [
        'Primero se resuelve la subconsulta: 69,58. Después se cuentan los que la superan.',
        'Son los cuatro productos que nombra el enunciado.',
      ],
    },
    {
      id: 'm6-e03',
      titulo: 'Clientes que compraron',
      enunciado:
        'Muestra el `nombre` y el `apellido` de los clientes que hicieron **al menos un pedido**. Usa `IN` con una subconsulta.',
      base: 'tienda',
      solucion:
        'SELECT nombre, apellido FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos);',
      pistas: [
        'La subconsulta devuelve la lista de cliente_id que aparecen en pedidos.',
        'WHERE id IN (SELECT cliente_id FROM pedidos);',
      ],
    },
    {
      id: 'm6-e04',
      titulo: 'Solo el primero',
      tipo: 'corregir',
      enunciado:
        'Se pedían los nombres de **todos** los productos que se vendieron alguna vez. La consulta trae uno solo. Corrígela.',
      base: 'tienda',
      inicial: 'SELECT nombre FROM productos WHERE id = (SELECT producto_id FROM detalle_pedido);',
      solucion:
        'SELECT nombre FROM productos WHERE id IN (SELECT producto_id FROM detalle_pedido);',
      pistas: ['Con =, SQLite usa solo el primer valor de la subconsulta.', 'Cambia = por IN.'],
    },
    {
      id: 'm6-e05',
      titulo: 'Eventos con vip',
      enunciado:
        'Muestra el `nombre` de los eventos que tienen **al menos una entrada vip**. Usa `EXISTS`.',
      base: 'eventos',
      solucion:
        "SELECT nombre FROM eventos ev WHERE EXISTS (SELECT 1 FROM entradas e WHERE e.evento_id = ev.id AND e.tipo = 'vip');",
      pistas: [
        'La subconsulta busca entradas vip del evento de afuera: e.evento_id = ev.id.',
        "WHERE EXISTS (SELECT 1 FROM entradas e WHERE e.evento_id = ev.id AND e.tipo = 'vip');",
      ],
    },
    {
      id: 'm6-e06',
      titulo: 'Arma el CASE',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra el `nombre` de cada producto y la etiqueta **caro** si cuesta 100 o más, o **accesible** si no.',
      base: 'tienda',
      solucion:
        "SELECT nombre, CASE WHEN precio >= 100 THEN 'caro' ELSE 'accesible' END AS rango FROM productos;",
      bloques: [
        'SELECT nombre,',
        "CASE WHEN precio >= 100 THEN 'caro'",
        "ELSE 'accesible' END AS rango",
        'FROM productos;',
      ],
      pistas: [
        'CASE empieza con WHEN y termina con END.',
        'El ELSE va al final, justo antes de END.',
      ],
    },
    {
      id: 'm6-e07',
      titulo: 'Urgente o normal',
      enunciado:
        'Muestra el `titulo` de cada bug y la palabra **urgente** si su severidad es alta o crítica. Si no, **normal**.',
      base: 'bugs',
      solucion:
        "SELECT titulo, CASE WHEN severidad IN ('alta', 'crítica') THEN 'urgente' ELSE 'normal' END FROM bugs;",
      pistas: [
        'Usa CASE WHEN con IN para revisar las dos severidades.',
        "CASE WHEN severidad IN ('alta', 'crítica') THEN 'urgente' ELSE 'normal' END",
      ],
    },
    {
      id: 'm6-e08',
      titulo: 'Contar con CASE',
      tipo: 'predecir',
      enunciado: 'Hay 12 entradas y 4 ya se usaron (`usada = 1`). ¿Qué devuelve esta consulta?',
      base: 'eventos',
      solucion: 'SELECT SUM(CASE WHEN usada = 1 THEN 1 ELSE 0 END) FROM entradas;',
      opciones: ['12', '4', '8'],
      correcta: 1,
      pistas: [
        'Cada entrada usada suma 1 y cada una sin usar suma 0.',
        'El total es la cantidad de entradas usadas.',
      ],
    },
    {
      id: 'm6-e09',
      titulo: 'El pedido más grande',
      enunciado:
        'Muestra la **mayor cantidad de unidades** que tuvo un solo pedido. Primero suma las unidades de cada pedido en una subconsulta dentro del `FROM`.',
      base: 'tienda',
      solucion:
        'SELECT MAX(unidades) FROM (SELECT pedido_id, SUM(cantidad) AS unidades FROM detalle_pedido GROUP BY pedido_id);',
      pistas: [
        'Una subconsulta en el FROM funciona como una tabla nueva.',
        'SELECT MAX(unidades) FROM (SELECT pedido_id, SUM(cantidad) AS unidades FROM detalle_pedido GROUP BY pedido_id);',
      ],
    },
    {
      id: 'm6-e10',
      titulo: 'El más caro de cada categoría',
      tipo: 'corregir',
      enunciado:
        'Se pedía la `categoria`, el `nombre` y el `precio` del producto **más caro de cada categoría**. La consulta trae uno solo. Corrígela.',
      base: 'tienda',
      inicial:
        'SELECT categoria, nombre, precio FROM productos p WHERE precio = (SELECT MAX(precio) FROM productos);',
      solucion:
        'SELECT categoria, nombre, precio FROM productos p WHERE precio = (SELECT MAX(precio) FROM productos WHERE categoria = p.categoria);',
      pistas: [
        'La subconsulta busca el máximo de toda la tienda. Tiene que buscar el máximo de la categoría de cada fila.',
        'Agrega WHERE categoria = p.categoria dentro de la subconsulta.',
      ],
    },
    {
      id: 'm6-e11',
      titulo: 'Nadie entró todavía',
      enunciado:
        'Muestra el `nombre` de los eventos donde **nadie usó su entrada** todavía. Usa `NOT EXISTS`.',
      base: 'eventos',
      solucion:
        'SELECT nombre FROM eventos ev WHERE NOT EXISTS (SELECT 1 FROM entradas e WHERE e.evento_id = ev.id AND e.usada = 1);',
      pistas: [
        'Busca entradas usadas del evento y quédate con los eventos donde no hay ninguna.',
        'WHERE NOT EXISTS (SELECT 1 FROM entradas e WHERE e.evento_id = ev.id AND e.usada = 1);',
      ],
    },
  ],
  parcial: [
    {
      id: 'm6-p01',
      titulo: 'Pregunta 1',
      enunciado:
        'Muestra el `nombre` y el `stock` de los productos con stock **menor al stock promedio**.',
      base: 'tienda',
      solucion:
        'SELECT nombre, stock FROM productos WHERE stock < (SELECT AVG(stock) FROM productos);',
      pistas: ['', ''],
    },
    {
      id: 'm6-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `nombre` de los asistentes que tienen **alguna entrada vip**.',
      base: 'eventos',
      solucion:
        "SELECT nombre FROM asistentes WHERE id IN (SELECT asistente_id FROM entradas WHERE tipo = 'vip');",
      pistas: ['', ''],
    },
    {
      id: 'm6-p03',
      titulo: 'Pregunta 3',
      enunciado:
        'Muestra el `id` y el `monto` de cada pago, y la palabra **ok** si está aprobado o **revisar** si no.',
      base: 'eventos',
      solucion:
        "SELECT id, monto, CASE WHEN estado = 'aprobado' THEN 'ok' ELSE 'revisar' END FROM pagos;",
      pistas: ['', ''],
    },
    {
      id: 'm6-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra el `nombre` de los eventos cuyo precio es **mayor al precio promedio** de los eventos.',
      base: 'eventos',
      solucion: 'SELECT nombre FROM eventos WHERE precio > (SELECT AVG(precio) FROM eventos);',
      pistas: ['', ''],
    },
    {
      id: 'm6-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se pedían los títulos de los bugs reportados por testers **junior**. Hay dos testers junior, pero la consulta solo trae los bugs de uno. Corrígela.',
      base: 'bugs',
      inicial:
        "SELECT titulo FROM bugs WHERE tester_id = (SELECT id FROM testers WHERE seniority = 'junior');",
      solucion:
        "SELECT titulo FROM bugs WHERE tester_id IN (SELECT id FROM testers WHERE seniority = 'junior');",
      pistas: ['', ''],
    },
  ],
};
