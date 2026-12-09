import type { TerminoGlosario } from '../tipos';

/** Glosario en español. Cada término cita la documentación oficial que lo respalda. */
export const glosario: TerminoGlosario[] = [
  {
    termino: 'Base de datos',
    definicion:
      'Conjunto de información guardada de forma ordenada, en tablas relacionadas entre sí.',
    fuente: 'pgConceptos',
  },
  {
    termino: 'Tabla',
    definicion:
      'Grupo de filas con las mismas columnas. Cada tabla trata un solo tema, como clientes o pedidos.',
    ejemplo: 'productos',
    fuente: 'pgConceptos',
  },
  {
    termino: 'Fila',
    definicion:
      'Un registro completo dentro de una tabla: por ejemplo, un cliente con todos sus datos.',
    fuente: 'pgConceptos',
  },
  {
    termino: 'Columna',
    definicion: 'Un dato que tienen todas las filas de una tabla, con un nombre y un tipo.',
    ejemplo: 'precio',
    fuente: 'pgConceptos',
  },
  {
    termino: 'Consulta',
    definicion:
      'Pedido que le haces a la base de datos escrito en SQL. Devuelve un resultado en forma de tabla.',
    ejemplo: 'SELECT * FROM clientes;',
    fuente: 'pgSelect',
  },
  {
    termino: 'SQL',
    definicion: 'Lenguaje estándar para consultar y modificar bases de datos relacionales.',
    fuente: 'pgConceptos',
  },
  {
    termino: 'SELECT',
    definicion: 'Indica qué columnas quieres ver en el resultado.',
    ejemplo: 'SELECT nombre, precio FROM productos;',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'FROM',
    definicion: 'Indica de qué tabla salen los datos.',
    ejemplo: 'SELECT * FROM pedidos;',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'Asterisco (*)',
    definicion:
      'Dentro de SELECT significa "todas las columnas". Entre dos números o columnas significa multiplicar.',
    ejemplo: 'SELECT * FROM productos;',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'Alias (AS)',
    definicion: 'Nombre nuevo para una columna en el resultado. No cambia la tabla.',
    ejemplo: 'SELECT nombre AS producto FROM productos;',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'Expresión',
    definicion: 'Cálculo o combinación de valores dentro de una consulta, como precio * stock.',
    ejemplo: 'SELECT precio * 2 FROM productos;',
    fuente: 'sqliteExpr',
  },
  {
    termino: 'Concatenar (||)',
    definicion: 'Unir dos textos en uno.',
    ejemplo: "SELECT nombre || ' ' || apellido FROM clientes;",
    fuente: 'sqliteExpr',
  },
  {
    termino: 'NULL',
    definicion: 'Valor que indica que falta un dato. No es cero ni texto vacío: es "sin dato".',
    fuente: 'sqliteTipos',
  },
  {
    termino: 'Tipo de dato',
    definicion:
      'Clase de valor que guarda una columna: número entero (INTEGER), decimal (REAL) o texto (TEXT).',
    fuente: 'sqliteTipos',
  },
  {
    termino: 'Clave primaria',
    definicion: 'Columna que identifica cada fila sin repetirse, como el id de un cliente.',
    ejemplo: 'id INTEGER PRIMARY KEY',
    fuente: 'sqliteCreate',
  },
  {
    termino: 'Clave foránea',
    definicion: 'Columna que apunta a la clave primaria de otra tabla y así las relaciona.',
    ejemplo: 'pedidos.cliente_id → clientes.id',
    fuente: 'sqliteFk',
  },
  {
    termino: 'Palabra clave',
    definicion:
      'Palabra reservada de SQL, como SELECT o FROM. Da igual escribirla en mayúsculas o minúsculas.',
    fuente: 'sqliteClaves',
  },
  {
    termino: 'Comentario',
    definicion: 'Nota dentro del código que SQL ignora. Empieza con dos guiones.',
    ejemplo: '-- esto es un comentario',
    fuente: 'sqliteComentarios',
  },
  {
    termino: 'Resultado',
    definicion:
      'Tabla que devuelve una consulta. Existe solo en la respuesta: no queda guardada en la base.',
    fuente: 'pgSelect',
  },
  {
    termino: 'WHERE',
    definicion: 'Filtra las filas: solo quedan las que cumplen la condición.',
    ejemplo: 'WHERE precio > 50',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'ORDER BY',
    definicion: 'Ordena el resultado por una o más columnas. DESC ordena de mayor a menor.',
    ejemplo: 'ORDER BY precio DESC',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'LIMIT',
    definicion: 'Corta el resultado a una cantidad de filas. Con OFFSET se saltean las primeras.',
    ejemplo: 'LIMIT 3',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'GROUP BY',
    definicion: 'Junta las filas que tienen el mismo valor para calcular un resumen por grupo.',
    ejemplo: 'GROUP BY categoria',
    fuente: 'sqliteAgregados',
  },
  {
    termino: 'HAVING',
    definicion: 'Filtra grupos después de GROUP BY, usando funciones de resumen.',
    ejemplo: 'HAVING COUNT(*) > 2',
    fuente: 'sqliteSelect',
  },
  {
    termino: 'JOIN',
    definicion:
      'Une filas de dos tablas que se corresponden según una condición escrita después de ON.',
    ejemplo: 'JOIN clientes c ON c.id = p.cliente_id',
    fuente: 'pgJoins',
  },
  {
    termino: 'LEFT JOIN',
    definicion:
      'Como JOIN, pero conserva todas las filas de la primera tabla. Donde no hay pareja, deja NULL.',
    fuente: 'pgJoins',
  },
  {
    termino: 'Subconsulta',
    definicion: 'Un SELECT entre paréntesis dentro de otra consulta. Se usa su resultado.',
    ejemplo: 'WHERE precio > (SELECT AVG(precio) FROM productos)',
    fuente: 'pgSubconsultas',
  },
  {
    termino: 'CASE',
    definicion: 'Elige un valor según condiciones, en orden. Termina con END.',
    ejemplo: "CASE WHEN precio >= 100 THEN 'caro' ELSE 'barato' END",
    fuente: 'pgCondicionales',
  },
  {
    termino: 'UNION ALL',
    definicion:
      'Pone las filas de una consulta debajo de las de otra. UNION, sin ALL, quita las repetidas.',
    fuente: 'pgUnion',
  },
  {
    termino: 'INSERT',
    definicion: 'Agrega filas nuevas a una tabla.',
    ejemplo: "INSERT INTO proyectos (nombre, equipo) VALUES ('App', 'Datos')",
    fuente: 'sqliteInsert',
  },
  {
    termino: 'UPDATE',
    definicion: 'Cambia datos de las filas que cumplen el WHERE. Sin WHERE, cambia toda la tabla.',
    ejemplo: "UPDATE bugs SET estado = 'cerrado' WHERE id = 6",
    fuente: 'sqliteUpdate',
  },
  {
    termino: 'DELETE',
    definicion: 'Borra las filas que cumplen el WHERE. Sin WHERE, borra toda la tabla.',
    ejemplo: "DELETE FROM bugs WHERE estado = 'duplicado'",
    fuente: 'sqliteDelete',
  },
  {
    termino: 'CTE (WITH)',
    definicion:
      'Consulta con nombre que se define antes de la consulta principal y se usa como una tabla.',
    fuente: 'sqliteWith',
  },
  {
    termino: 'Función de ventana',
    definicion:
      'Calcula sobre un grupo de filas sin juntarlas: cada fila conserva su lugar. Se escribe con OVER.',
    ejemplo: 'ROW_NUMBER() OVER (ORDER BY precio DESC)',
    fuente: 'sqliteVentanas',
  },
  {
    termino: 'Vista',
    definicion:
      'Consulta guardada con nombre que se consulta como una tabla. No guarda una copia de los datos.',
    fuente: 'sqliteVistas',
  },
];
