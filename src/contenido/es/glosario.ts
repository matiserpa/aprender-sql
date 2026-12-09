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
];
