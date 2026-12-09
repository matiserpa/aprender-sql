import type { Modulo } from '../../tipos';

/** Proyecto final: preguntas de dificultad creciente sobre una base grande e inventada. */
export const m10: Modulo = {
  id: 'm10',
  numero: 10,
  titulo: 'Proyecto final: el torneo',
  resumen: 'Todo lo que aprendiste, sobre la base de un torneo inventado de 8 tablas.',
  disponible: true,
  objetivos: [
    'Leer una base nueva y grande para entender cómo se relaciona.',
    'Juntar resultados de dos consultas con UNION ALL.',
    'Resolver preguntas largas dividiéndolas en partes.',
    'Encontrar errores de carga en datos reales.',
  ],
  fuentes: ['pgUnion', 'sqliteSelect', 'sqliteWith', 'sqliteVentanas'],
  teoria: [
    {
      titulo: 'La base del torneo',
      texto: [
        'Es un torneo inventado de fútbol 5 con 8 equipos que juegan todos contra todos en 7 jornadas.',
        'Cada `partido` tiene un equipo `local_id` y otro `visitante_id`, los dos apuntan a `equipos.id`. Los `goles` guardan qué jugador hizo el gol y para qué equipo valió.',
        'Como en los datos reales, hay sorpresas: un partido suspendido y un partido con un gol que no se cargó. Antes de escribir, mira las tablas en el panel.',
      ],
      ejemplo: {
        base: 'torneo',
        sql: 'SELECT p.id, l.nombre AS local, p.goles_local,\n       p.goles_visitante, v.nombre AS visitante\nFROM partidos p\nJOIN equipos l ON l.id = p.local_id\nJOIN equipos v ON v.id = p.visitante_id\nWHERE p.jornada_id = 1;',
        explicacion:
          'Los resultados de la primera jornada. La tabla equipos se une dos veces, con dos alias.',
      },
    },
    {
      titulo: 'UNION ALL junta dos resultados',
      texto: [
        '`UNION ALL` pone las filas de una consulta debajo de las de otra. Las dos tienen que tener la misma cantidad de columnas.',
        '`UNION` hace lo mismo pero quita las filas repetidas. Si no quieres perder filas, usa `UNION ALL`.',
        'En el torneo sirve para mirar cada partido desde los dos equipos: una vez como local y otra como visitante.',
      ],
      ejemplo: {
        base: 'torneo',
        sql: "SELECT local_id AS equipo_id, goles_local AS a_favor\nFROM partidos WHERE estado = 'jugado'\nUNION ALL\nSELECT visitante_id, goles_visitante\nFROM partidos WHERE estado = 'jugado';",
        explicacion: 'Cada partido aparece dos veces: una por cada equipo, con sus goles a favor.',
      },
    },
    {
      titulo: 'Cómo encarar una pregunta grande',
      texto: [
        'Divide la pregunta en partes y escribe cada parte como una CTE con `WITH`. Ejecuta cada parte sola antes de seguir.',
        'Compara con un caso que puedas contar a mano, por ejemplo un solo equipo o una sola jornada.',
        'Revisa los `NULL` y los casos raros: partidos sin jugar, goles en contra, empates.',
      ],
    },
  ],
  ejercicios: [
    {
      id: 'm10-e01',
      titulo: 'Partidos por sede',
      enunciado:
        'Muestra el `nombre` de cada sede y **cuántos partidos jugados** tuvo (sin contar el suspendido).',
      base: 'torneo',
      solucion:
        "SELECT s.nombre, COUNT(*) FROM partidos p JOIN sedes s ON s.id = p.sede_id WHERE p.estado = 'jugado' GROUP BY s.id, s.nombre;",
      pistas: [
        'Une partidos con sedes, filtra los jugados y agrupa por sede.',
        "... WHERE p.estado = 'jugado' GROUP BY s.id, s.nombre;",
      ],
    },
    {
      id: 'm10-e02',
      titulo: 'El partido que falta',
      tipo: 'predecir',
      enunciado: 'Hay 28 partidos y uno se suspendió sin resultado. ¿Qué devuelve esta consulta?',
      base: 'torneo',
      solucion: 'SELECT COUNT(*) FROM partidos WHERE goles_local IS NULL;',
      opciones: ['0', '1', '28'],
      correcta: 1,
      pistas: [
        'Un partido sin jugar no tiene goles cargados: quedan en NULL.',
        'Solo el partido suspendido cumple la condición.',
      ],
    },
    {
      id: 'm10-e03',
      titulo: 'Los goleadores',
      enunciado:
        'Muestra el `nombre` del jugador, el `nombre` de su equipo y **cuántos goles** hizo, para los **3 máximos goleadores**. Los goles en contra no cuentan.',
      base: 'torneo',
      solucion:
        "SELECT j.nombre, e.nombre, COUNT(*) AS goles FROM goles g JOIN jugadores j ON j.id = g.jugador_id JOIN equipos e ON e.id = j.equipo_id WHERE g.tipo <> 'en contra' GROUP BY j.id, j.nombre, e.nombre ORDER BY goles DESC LIMIT 3;",
      pistas: [
        'Une goles, jugadores y equipos. Agrupa por jugador, ordena y limita.',
        "... WHERE g.tipo <> 'en contra' GROUP BY j.id, j.nombre, e.nombre ORDER BY goles DESC LIMIT 3;",
      ],
    },
    {
      id: 'm10-e04',
      titulo: 'Rojas por equipo',
      tipo: 'corregir',
      enunciado:
        'Se pedía el `nombre` de cada equipo y **cuántas tarjetas rojas** recibieron sus jugadores. La consulta une la tarjeta directo con el equipo y da cualquier cosa. Corrígela.',
      base: 'torneo',
      inicial:
        "SELECT e.nombre, COUNT(*) FROM tarjetas t JOIN equipos e ON e.id = t.jugador_id WHERE t.color = 'roja' GROUP BY e.id, e.nombre;",
      solucion:
        "SELECT e.nombre, COUNT(*) FROM tarjetas t JOIN jugadores j ON j.id = t.jugador_id JOIN equipos e ON e.id = j.equipo_id WHERE t.color = 'roja' GROUP BY e.id, e.nombre;",
      pistas: [
        'La tarjeta apunta a un jugador, no a un equipo. Falta pasar por jugadores.',
        'JOIN jugadores j ON j.id = t.jugador_id JOIN equipos e ON e.id = j.equipo_id',
      ],
    },
    {
      id: 'm10-e05',
      titulo: 'Local contra visitante',
      tipo: 'ordenar',
      enunciado:
        'Arma la consulta que muestra el `id` de cada partido de la **jornada 1** con el nombre del equipo local y el del visitante.',
      base: 'torneo',
      solucion:
        'SELECT p.id, l.nombre, v.nombre FROM partidos p JOIN equipos l ON l.id = p.local_id JOIN equipos v ON v.id = p.visitante_id WHERE p.jornada_id = 1;',
      bloques: [
        'SELECT p.id, l.nombre, v.nombre',
        'FROM partidos p',
        'JOIN equipos l ON l.id = p.local_id',
        'JOIN equipos v ON v.id = p.visitante_id',
        'WHERE p.jornada_id = 1;',
      ],
      pistas: [
        'La tabla equipos se une dos veces, una con cada alias.',
        'SELECT, FROM, los dos JOIN y al final el WHERE.',
      ],
    },
    {
      id: 'm10-e06',
      titulo: 'La tabla de posiciones',
      enunciado:
        'Muestra el `nombre` de cada equipo y sus **puntos**: 3 por partido ganado, 1 por empate y 0 por derrota. Usa solo los partidos jugados.',
      base: 'torneo',
      solucion:
        "WITH r AS (SELECT local_id AS equipo_id, CASE WHEN goles_local > goles_visitante THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END AS puntos FROM partidos WHERE estado = 'jugado' UNION ALL SELECT visitante_id, CASE WHEN goles_visitante > goles_local THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END FROM partidos WHERE estado = 'jugado') SELECT e.nombre, SUM(r.puntos) AS puntos FROM r JOIN equipos e ON e.id = r.equipo_id GROUP BY e.id, e.nombre;",
      pistas: [
        'Mira cada partido dos veces con UNION ALL: como local y como visitante. Con CASE calcula los puntos de cada lado.',
        'WITH r AS (SELECT local_id AS equipo_id, CASE ... END AS puntos FROM partidos ... UNION ALL SELECT visitante_id, CASE ... END FROM partidos ...) SELECT e.nombre, SUM(r.puntos) FROM r JOIN equipos e ... GROUP BY ...;',
      ],
      pasos: [
        {
          titulo: 'Puntos como local',
          sql: "SELECT local_id AS equipo_id, CASE WHEN goles_local > goles_visitante THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END AS puntos FROM partidos WHERE estado = 'jugado';",
        },
        {
          titulo: 'UNION ALL: también como visitante',
          sql: "SELECT local_id AS equipo_id, CASE WHEN goles_local > goles_visitante THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END AS puntos FROM partidos WHERE estado = 'jugado' UNION ALL SELECT visitante_id, CASE WHEN goles_visitante > goles_local THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END FROM partidos WHERE estado = 'jugado';",
        },
        {
          titulo: 'Sumar por equipo',
          sql: "WITH r AS (SELECT local_id AS equipo_id, CASE WHEN goles_local > goles_visitante THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END AS puntos FROM partidos WHERE estado = 'jugado' UNION ALL SELECT visitante_id, CASE WHEN goles_visitante > goles_local THEN 3 WHEN goles_local = goles_visitante THEN 1 ELSE 0 END FROM partidos WHERE estado = 'jugado') SELECT e.nombre, SUM(r.puntos) AS puntos FROM r JOIN equipos e ON e.id = r.equipo_id GROUP BY e.id, e.nombre ORDER BY puntos DESC;",
        },
      ],
    },
    {
      id: 'm10-e07',
      titulo: 'Un gol perdido',
      enunciado:
        'En un partido jugado, el resultado dice más goles que los que hay cargados en la tabla `goles`. Muestra el `id` de ese partido.',
      base: 'torneo',
      solucion:
        "SELECT p.id FROM partidos p WHERE p.estado = 'jugado' AND p.goles_local + p.goles_visitante <> (SELECT COUNT(*) FROM goles g WHERE g.partido_id = p.id);",
      pistas: [
        'Compara la suma de goles del resultado con la cantidad de filas de goles de ese partido.',
        "WHERE p.estado = 'jugado' AND p.goles_local + p.goles_visitante <> (SELECT COUNT(*) FROM goles g WHERE g.partido_id = p.id);",
      ],
    },
    {
      id: 'm10-e08',
      titulo: 'El goleador de cada equipo',
      enunciado:
        'Muestra el `equipo_id`, el `nombre` y los **goles** del máximo goleador de cada equipo (sin goles en contra). Si hay empate, muestra a todos los empatados.',
      base: 'torneo',
      solucion:
        "WITH t AS (SELECT j.equipo_id, j.nombre, COUNT(*) AS goles FROM goles g JOIN jugadores j ON j.id = g.jugador_id WHERE g.tipo <> 'en contra' GROUP BY j.id, j.equipo_id, j.nombre), r AS (SELECT equipo_id, nombre, goles, RANK() OVER (PARTITION BY equipo_id ORDER BY goles DESC) AS puesto FROM t) SELECT equipo_id, nombre, goles FROM r WHERE puesto = 1;",
      pistas: [
        'Primero cuenta los goles de cada jugador. Después rankea dentro de cada equipo con RANK, que respeta los empates.',
        'WITH t AS (... GROUP BY j.id ...), r AS (SELECT ..., RANK() OVER (PARTITION BY equipo_id ORDER BY goles DESC) AS puesto FROM t) SELECT ... FROM r WHERE puesto = 1;',
      ],
    },
  ],
  parcial: [
    {
      id: 'm10-p01',
      titulo: 'Pregunta 1',
      enunciado: 'Muestra el `nombre` de cada árbitro y **cuántos partidos jugados** dirigió.',
      base: 'torneo',
      solucion:
        "SELECT a.nombre, COUNT(*) FROM partidos p JOIN arbitros a ON a.id = p.arbitro_id WHERE p.estado = 'jugado' GROUP BY a.id, a.nombre;",
      pistas: ['', ''],
    },
    {
      id: 'm10-p02',
      titulo: 'Pregunta 2',
      enunciado: 'Muestra el `nombre` de los equipos que **no recibieron ninguna tarjeta roja**.',
      base: 'torneo',
      solucion:
        "SELECT e.nombre FROM equipos e WHERE NOT EXISTS (SELECT 1 FROM tarjetas t JOIN jugadores j ON j.id = t.jugador_id WHERE j.equipo_id = e.id AND t.color = 'roja');",
      pistas: ['', ''],
    },
    {
      id: 'm10-p03',
      titulo: 'Pregunta 3',
      enunciado:
        'Muestra el `numero` de la jornada con **más goles cargados** y cuántos goles tuvo.',
      base: 'torneo',
      solucion:
        'SELECT jo.numero, COUNT(*) AS goles FROM goles g JOIN partidos p ON p.id = g.partido_id JOIN jornadas jo ON jo.id = p.jornada_id GROUP BY jo.id, jo.numero ORDER BY goles DESC LIMIT 1;',
      pistas: ['', ''],
    },
    {
      id: 'm10-p04',
      titulo: 'Pregunta 4',
      enunciado:
        'Muestra el `nombre` de cada equipo y su **diferencia de gol** (goles a favor menos goles en contra) en los partidos jugados, según el resultado de cada partido.',
      base: 'torneo',
      solucion:
        "WITH r AS (SELECT local_id AS equipo_id, goles_local - goles_visitante AS dif FROM partidos WHERE estado = 'jugado' UNION ALL SELECT visitante_id, goles_visitante - goles_local FROM partidos WHERE estado = 'jugado') SELECT e.nombre, SUM(r.dif) FROM r JOIN equipos e ON e.id = r.equipo_id GROUP BY e.id, e.nombre;",
      pistas: ['', ''],
    },
    {
      id: 'm10-p05',
      titulo: 'Pregunta 5',
      tipo: 'corregir',
      enunciado:
        'Se pedía cada `equipo_id` y **cuántos partidos jugó**. La consulta solo cuenta los partidos de local. Corrígela.',
      base: 'torneo',
      inicial:
        "SELECT local_id AS equipo_id, COUNT(*) FROM partidos WHERE estado = 'jugado' GROUP BY local_id;",
      solucion:
        "WITH r AS (SELECT local_id AS equipo_id FROM partidos WHERE estado = 'jugado' UNION ALL SELECT visitante_id FROM partidos WHERE estado = 'jugado') SELECT equipo_id, COUNT(*) FROM r GROUP BY equipo_id;",
      pistas: ['', ''],
    },
  ],
};
