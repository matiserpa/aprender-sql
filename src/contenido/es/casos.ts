import type { Caso } from '../tipos';

/**
 * Casos prácticos: historias inventadas que se resuelven con varias consultas seguidas.
 * Cada paso usa lo que se descubrió en el anterior.
 */
export const casos: Caso[] = [
  {
    id: 'caso1',
    titulo: 'La notebook perdida',
    resumen:
      'En un coworking falta una notebook. Cruza préstamos, accesos e impresiones para saber qué pasó.',
    base: 'coworking',
    requiere: 'm5',
    intro: [
      'Es lunes en el coworking. En el armario de equipos falta la notebook **NB-07**, y nadie sabe dónde está.',
      'No hay cámaras, pero el sistema guarda casi todo: quién pide cada equipo, quién pasa por cada puerta y qué se imprime. Tu trabajo es seguir las pistas con SQL.',
    ],
    pasos: [
      {
        relato: 'Lo primero es saber cómo figura la notebook en el sistema.',
        ejercicio: {
          id: 'caso1-p1',
          titulo: 'Identifica el equipo',
          enunciado: 'Busca en `equipos` el `id` y el `tipo` del equipo con código `NB-07`.',
          base: 'coworking',
          solucion: "SELECT id, tipo FROM equipos WHERE codigo = 'NB-07';",
          pistas: [
            'Filtra con `WHERE codigo = ...`. El texto va entre comillas simples.',
            "SELECT id, tipo FROM equipos WHERE codigo = 'NB-07';",
          ],
        },
        hallazgo:
          'La NB-07 es el equipo con id 4. Ese número es el que aparece en las otras tablas.',
      },
      {
        relato: 'Ahora mira el registro de préstamos de ese equipo. ¿Quién la tuvo por última vez?',
        ejercicio: {
          id: 'caso1-p2',
          titulo: 'El último préstamo',
          enunciado:
            'Muestra `persona_id`, `retiro` y `devolucion` del **último** préstamo del equipo 4. Es el que tiene el `retiro` más reciente.',
          base: 'coworking',
          solucion:
            'SELECT persona_id, retiro, devolucion FROM prestamos WHERE equipo_id = 4 ORDER BY retiro DESC LIMIT 1;',
          pistas: [
            'Ordena por `retiro` de más nuevo a más viejo y quédate con una sola fila.',
            '`... WHERE equipo_id = 4 ORDER BY retiro DESC LIMIT 1`',
          ],
        },
        hallazgo:
          'La persona 14 la devolvió el 20 de noviembre a las 18:40. Según el registro, volvió al armario. El armario está en el depósito.',
      },
      {
        relato:
          'Si la devolvieron a las 18:40, alguien tuvo que sacarla después. El armario está en el depósito, y la puerta del depósito registra cada entrada.',
        ejercicio: {
          id: 'caso1-p3',
          titulo: 'Quién entró al depósito',
          enunciado:
            "Lista `nombre`, `apellido` y `momento` de quienes entraron por la puerta `'depósito'` el 20 de noviembre **después de las 18:40**. Ordena por `momento`.",
          base: 'coworking',
          solucion:
            "SELECT p.nombre, p.apellido, a.momento FROM accesos a JOIN personas p ON p.id = a.persona_id WHERE a.puerta = 'depósito' AND a.momento > '2026-11-20 18:40' AND a.momento < '2026-11-21' ORDER BY a.momento;",
          ordenImporta: true,
          pistas: [
            'Une `accesos` con `personas` por `persona_id`. Las fechas son texto `AAAA-MM-DD HH:MM`, así que se comparan con `>` y `<`.',
            "`... WHERE a.puerta = 'depósito' AND a.momento > '2026-11-20 18:40' AND a.momento < '2026-11-21' ORDER BY a.momento`",
          ],
        },
        hallazgo:
          'Entraron dos personas: Diego Ferrer a las 19:15 y Julián Castro a las 21:05. Cualquiera de los dos pudo llevársela.',
      },
      {
        relato:
          'Las notebooks del coworking quedan conectadas a la red, y la impresora anota desde qué equipo y con qué usuario se imprime cada archivo.',
        ejercicio: {
          id: 'caso1-p4',
          titulo: 'Lo que imprimió la NB-07',
          enunciado:
            'Muestra `momento`, `usuario` y `archivo` de las impresiones hechas desde el equipo 4 **después de las 18:40** del 20 de noviembre.',
          base: 'coworking',
          solucion:
            "SELECT momento, usuario, archivo FROM impresiones WHERE equipo_id = 4 AND momento > '2026-11-20 18:40';",
          pistas: [
            'Filtra `impresiones` por `equipo_id` y por `momento`.',
            "`... WHERE equipo_id = 4 AND momento > '2026-11-20 18:40'`",
          ],
        },
        hallazgo:
          'A las 21:07 alguien imprimió presupuesto_final.pdf desde la NB-07, con el usuario jcastro. Fue dos minutos después de la última entrada al depósito.',
      },
      {
        relato:
          'Falta el último cruce: unir la persona que entró al depósito con el usuario que imprimió.',
        ejercicio: {
          id: 'caso1-p5',
          titulo: 'Caso cerrado',
          enunciado:
            'Devuelve `nombre` y `apellido` de la persona que entró al depósito esa noche **y** además imprimió desde el equipo 4 después de las 18:40. Une `personas`, `accesos` e `impresiones`.',
          base: 'coworking',
          solucion:
            "SELECT DISTINCT p.nombre, p.apellido FROM personas p JOIN accesos a ON a.persona_id = p.id JOIN impresiones i ON i.usuario = p.usuario WHERE a.puerta = 'depósito' AND a.momento > '2026-11-20 18:40' AND a.momento < '2026-11-21' AND i.equipo_id = 4 AND i.momento > '2026-11-20 18:40';",
          pistas: [
            '`impresiones` no tiene `persona_id`: se une con `personas` por la columna `usuario`.',
            '`FROM personas p JOIN accesos a ON a.persona_id = p.id JOIN impresiones i ON i.usuario = p.usuario WHERE ...`',
          ],
        },
        hallazgo: 'Fue Julián Castro.',
      },
    ],
    cierre: [
      'Julián sacó la NB-07 del armario para imprimir un presupuesto, no anotó el préstamo y la dejó en su locker. Ya volvió a su lugar.',
      'Lo que aprendiste: un registro dice lo que alguien cargó. Cruzar tablas te muestra lo que pasó de verdad.',
    ],
  },
];
