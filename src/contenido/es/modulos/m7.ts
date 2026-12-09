import type { Modulo } from '../../tipos';

export const m7: Modulo = {
  id: 'm7',
  numero: 7,
  titulo: 'Modificar datos',
  resumen: 'Agregar, cambiar y borrar filas con INSERT, UPDATE y DELETE.',
  disponible: true,
  objetivos: [
    'Agregar filas con INSERT, con o sin lista de columnas.',
    'Cambiar datos con UPDATE sin tocar filas de más.',
    'Borrar filas con DELETE de forma segura.',
    'Copiar el resultado de una consulta con INSERT ... SELECT.',
  ],
  fuentes: ['sqliteInsert', 'sqliteUpdate', 'sqliteDelete'],
  teoria: [
    {
      titulo: 'Practicas sobre una copia',
      texto: [
        'En este módulo tus consultas cambian la base. No te preocupes: cada vez que ejecutas, se parte de una copia limpia.',
        'Para corregir, se compara **cómo quedó la tabla** después de tu consulta con cómo tendría que quedar.',
        'Puedes escribir varias sentencias separadas por `;`. Por ejemplo, un `UPDATE` y después un `SELECT` para ver el cambio.',
      ],
    },
    {
      titulo: 'INSERT agrega filas',
      texto: [
        '`INSERT INTO tabla VALUES (...)` agrega una fila con un valor para cada columna, en el orden de la tabla.',
        'Es más seguro nombrar las columnas: `INSERT INTO tabla (col1, col2) VALUES (...)`. Las que no nombras quedan en `NULL` o con su valor por defecto.',
        'Si no das el `id` de una columna `INTEGER PRIMARY KEY`, SQLite elige el siguiente número.',
      ],
      ejemplo: {
        base: 'bugs',
        sql: "INSERT INTO proyectos (nombre, equipo)\nVALUES ('Panel de reportes', 'Datos');\nSELECT * FROM proyectos;",
        explicacion: 'El proyecto nuevo recibe el id 4 sin que lo escribas.',
      },
    },
    {
      titulo: 'UPDATE y DELETE: siempre con WHERE',
      texto: [
        '`UPDATE tabla SET columna = valor WHERE condición` cambia las filas que cumplen la condición.',
        '`DELETE FROM tabla WHERE condición` borra esas filas.',
        'Sin `WHERE`, el cambio o el borrado afecta a **toda la tabla**. Antes de ejecutar, prueba la condición con un `SELECT`.',
      ],
      ejemplo: {
        base: 'bugs',
        sql: "UPDATE bugs SET estado = 'cerrado', cerrado = '2026-07-10'\nWHERE id = 6;\nSELECT id, estado, cerrado FROM bugs;",
        explicacion: 'Solo cambia el bug 6. El resto queda igual.',
      },
    },
    {
      titulo: 'INSERT ... SELECT copia resultados',
      texto: [
        'En lugar de `VALUES`, un `INSERT` puede recibir un `SELECT`. Se agrega una fila por cada fila que devuelve la consulta.',
        'Sirve para cargar muchas filas de una vez a partir de datos que ya existen.',
      ],
      ejemplo: {
        base: 'tienda',
        sql: "INSERT INTO pedidos (cliente_id, fecha, estado)\nSELECT id, '2026-07-01', 'pendiente'\nFROM clientes WHERE ciudad = 'Rosario';\nSELECT * FROM pedidos;",
        explicacion: 'Se crea un pedido pendiente para cada cliente de Rosario.',
      },
    },
  ],
  ejercicios: [
    {
      id: 'm7-e01',
      titulo: 'Un tester nuevo',
      enunciado:
        'Agrega a la tester **Rocío Díaz**: id `5`, email `rocio.diaz@example.com`, seniority `junior`.',
      base: 'bugs',
      solucion: "INSERT INTO testers VALUES (5, 'Rocío Díaz', 'rocio.diaz@example.com', 'junior');",
      verificar: 'SELECT * FROM testers;',
      pistas: [
        'INSERT INTO testers VALUES (...) con los 4 valores en el orden de la tabla: id, nombre, email, seniority.',
        "INSERT INTO testers VALUES (5, 'Rocío Díaz', ...);",
      ],
    },
    {
      id: 'm7-e02',
      titulo: 'Sin escribir el id',
      enunciado:
        'Agrega el proyecto **App de recetas** del equipo **Comercio** nombrando solo las columnas `nombre` y `equipo`.',
      base: 'bugs',
      solucion: "INSERT INTO proyectos (nombre, equipo) VALUES ('App de recetas', 'Comercio');",
      verificar: 'SELECT * FROM proyectos;',
      pistas: [
        'Después del nombre de la tabla, escribe las columnas entre paréntesis.',
        'INSERT INTO proyectos (nombre, equipo) VALUES (...);',
      ],
    },
    {
      id: 'm7-e03',
      titulo: 'Cerrar un bug',
      enunciado:
        'Cierra el bug `6`: cambia su `estado` a **cerrado** y su fecha `cerrado` a **2026-07-10**.',
      base: 'bugs',
      solucion: "UPDATE bugs SET estado = 'cerrado', cerrado = '2026-07-10' WHERE id = 6;",
      verificar: 'SELECT id, estado, cerrado FROM bugs;',
      pistas: [
        'Con SET puedes cambiar dos columnas separándolas con coma.',
        "UPDATE bugs SET estado = 'cerrado', cerrado = '2026-07-10' WHERE ...;",
      ],
    },
    {
      id: 'm7-e04',
      titulo: 'Faltó el WHERE',
      tipo: 'corregir',
      enunciado:
        'Había que pasar a **en curso** solo el bug `7`. La consulta cambió todos los bugs. Corrígela.',
      base: 'bugs',
      inicial: "UPDATE bugs SET estado = 'en curso';",
      solucion: "UPDATE bugs SET estado = 'en curso' WHERE id = 7;",
      verificar: 'SELECT id, estado FROM bugs;',
      pistas: ['Sin WHERE, UPDATE cambia todas las filas.', 'Agrega WHERE id = 7 al final.'],
    },
    {
      id: 'm7-e05',
      titulo: 'Arma el aumento',
      tipo: 'ordenar',
      enunciado: 'Arma la consulta que sube un **10 %** el precio de los productos de **Audio**.',
      base: 'tienda',
      solucion: "UPDATE productos SET precio = precio * 1.1 WHERE categoria = 'Audio';",
      verificar: 'SELECT id, precio FROM productos;',
      bloques: ['UPDATE productos', 'SET precio = precio * 1.1', "WHERE categoria = 'Audio';"],
      pistas: ['Primero la tabla, después qué cambia y al final a quién.', 'UPDATE, SET, WHERE.'],
    },
    {
      id: 'm7-e06',
      titulo: 'Borrar el duplicado',
      enunciado: 'Borra los bugs cuyo `estado` es **duplicado**.',
      base: 'bugs',
      solucion: "DELETE FROM bugs WHERE estado = 'duplicado';",
      verificar: 'SELECT id, titulo FROM bugs;',
      pistas: ['DELETE FROM tabla WHERE condición.', 'DELETE FROM bugs WHERE estado = ...;'],
    },
    {
      id: 'm7-e07',
      titulo: '¿Cuántos quedan bajos?',
      tipo: 'predecir',
      enunciado:
        'Solo la silla (stock 3) y la cámara (stock 0) tienen menos de 5 unidades. ¿Qué devuelve el `SELECT` del final?',
      base: 'tienda',
      solucion:
        'UPDATE productos SET stock = stock + 10 WHERE stock < 5;\nSELECT COUNT(*) FROM productos WHERE stock < 5;',
      opciones: ['2', '0', '12'],
      correcta: 1,
      pistas: [
        'El SELECT corre después del UPDATE, con los datos ya cambiados.',
        'La silla queda en 13 y la cámara en 10.',
      ],
    },
    {
      id: 'm7-e08',
      titulo: 'Marcar entradas usadas',
      enunciado: 'Marca como usadas (`usada = 1`) todas las entradas del evento `2`.',
      base: 'eventos',
      solucion: 'UPDATE entradas SET usada = 1 WHERE evento_id = 2;',
      verificar: 'SELECT id, usada FROM entradas;',
      pistas: [
        'Filtra por evento_id, no por id.',
        'UPDATE entradas SET usada = 1 WHERE evento_id = ...;',
      ],
    },
    {
      id: 'm7-e09',
      titulo: 'Pedidos para Rosario',
      enunciado:
        'Crea un pedido **pendiente** con fecha **2026-07-01** para **cada cliente de Rosario**. Usa `INSERT ... SELECT`.',
      base: 'tienda',
      solucion:
        "INSERT INTO pedidos (cliente_id, fecha, estado) SELECT id, '2026-07-01', 'pendiente' FROM clientes WHERE ciudad = 'Rosario';",
      verificar: 'SELECT cliente_id, fecha, estado FROM pedidos;',
      pistas: [
        'El SELECT devuelve una fila por cliente de Rosario, con las 3 columnas del pedido.',
        "INSERT INTO pedidos (cliente_id, fecha, estado) SELECT id, '2026-07-01', 'pendiente' FROM clientes WHERE ...;",
      ],
    },
    {
      id: 'm7-e10',
      titulo: 'Se borraron los dos',
      tipo: 'corregir',
      enunciado:
        'La entrada `11` se cobró dos veces (pagos `10` y `11`). Había que borrar solo el pago repetido, el `11`, pero la consulta borró los dos. Corrígela.',
      base: 'eventos',
      inicial: 'DELETE FROM pagos WHERE entrada_id = 11;',
      solucion: 'DELETE FROM pagos WHERE id = 11;',
      verificar: 'SELECT id FROM pagos;',
      pistas: [
        'entrada_id = 11 coincide con los dos pagos. Hay que apuntar a un solo pago.',
        'Usa la clave del pago: WHERE id = 11.',
      ],
    },
  ],
  parcial: [
    {
      id: 'm7-p01',
      titulo: 'Pregunta 1',
      enunciado:
        'Agrega a la asistente **Lara Quintana**: id `9`, email `lara.quintana@example.com`, país `Bolivia`.',
      base: 'eventos',
      solucion:
        "INSERT INTO asistentes VALUES (9, 'Lara Quintana', 'lara.quintana@example.com', 'Bolivia');",
      verificar: 'SELECT * FROM asistentes;',
      pistas: ['', ''],
    },
    {
      id: 'm7-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Cambia el `estado` del pedido `7` a **enviado**.',
      base: 'tienda',
      solucion: "UPDATE pedidos SET estado = 'enviado' WHERE id = 7;",
      verificar: 'SELECT id, estado FROM pedidos;',
      pistas: ['', ''],
    },
    {
      id: 'm7-p03',
      titulo: 'Pregunta 3',
      enunciado: 'Borra los pagos **rechazados**.',
      base: 'eventos',
      solucion: "DELETE FROM pagos WHERE estado = 'rechazado';",
      verificar: 'SELECT id FROM pagos;',
      pistas: ['', ''],
    },
    {
      id: 'm7-p04',
      titulo: 'Pregunta 4',
      enunciado: 'Pon en `0` el `stock` de los productos de la categoría **Hogar**.',
      base: 'tienda',
      solucion: "UPDATE productos SET stock = 0 WHERE categoria = 'Hogar';",
      verificar: 'SELECT id, stock FROM productos;',
      pistas: ['', ''],
    },
    {
      id: 'm7-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Había que ascender a **semi senior** solo a Micaela Gómez (id `3`). La consulta ascendió a los dos testers junior. Corrígela.',
      base: 'bugs',
      inicial: "UPDATE testers SET seniority = 'semi senior' WHERE seniority = 'junior';",
      solucion: "UPDATE testers SET seniority = 'semi senior' WHERE id = 3;",
      verificar: 'SELECT id, seniority FROM testers;',
      pistas: ['', ''],
    },
  ],
};
