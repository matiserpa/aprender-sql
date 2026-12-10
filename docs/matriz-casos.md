# Matriz de casos de prueba

Qué se prueba en Sequelo, con qué tipo de caso y dónde está automatizado. Sirve para ver de un vistazo qué cubre cada prueba y qué falta.

- **Tipo:** positivo (lo que tiene que funcionar), negativo (lo que tiene que rechazar) o borde (casos raros).
- **Prioridad:** alta si al romperse nadie puede avanzar en el curso; media si molesta; baja si es de forma.
- **Nivel:** U = unidad (Vitest), C = contenido (Vitest), E2E = Playwright, A = accesibilidad (axe), L = Lighthouse.

## Corrector y motor

| Id    | Caso                                                                          | Tipo     | Prioridad | Nivel | Dónde                                    |
| ----- | ----------------------------------------------------------------------------- | -------- | --------- | ----- | ---------------------------------------- |
| CP-01 | Una consulta con otro texto pero el mismo resultado se aprueba                | Positivo | Alta      | U/E2E | `corrector.test.ts`, `ejercicio.spec.ts` |
| CP-02 | Filas en otro orden se aprueban, salvo que el ejercicio pida orden            | Borde    | Alta      | U     | `corrector.test.ts`                      |
| CP-03 | Columnas de más o de menos no se aprueban                                     | Negativo | Alta      | U     | `corrector.test.ts`                      |
| CP-04 | Un `SELECT *` no aprueba ejercicios que piden columnas puntuales              | Negativo | Alta      | C     | `contenido.test.ts`                      |
| CP-05 | Un error de SQLite se explica en simple y sugiere el nombre correcto          | Negativo | Media     | U/E2E | `errores.test.ts`, `ejercicio.spec.ts`   |
| CP-06 | Un `INSERT`, `UPDATE` o `DELETE` se corrige mirando cómo quedó la tabla       | Positivo | Alta      | C/E2E | `contenido.test.ts`, `etapa3.spec.ts`    |
| CP-07 | Un `UPDATE` sin `WHERE` no se aprueba                                         | Negativo | Alta      | E2E   | `etapa3.spec.ts`                         |
| CP-08 | Cada ejecución parte de una base limpia: un `DELETE` no afecta a la siguiente | Borde    | Alta      | C     | `contenido.test.ts`                      |

## Contenido

| Id    | Caso                                                                              | Tipo     | Prioridad | Nivel | Dónde               |
| ----- | --------------------------------------------------------------------------------- | -------- | --------- | ----- | ------------------- |
| CP-09 | La solución de **cada** ejercicio y parcial corre y el corrector la aprueba       | Positivo | Alta      | C     | `contenido.test.ts` |
| CP-10 | La consulta rota de "encuentra el error" no se aprueba                            | Negativo | Alta      | C     | `contenido.test.ts` |
| CP-11 | Los bloques de "ordena" en orden se aprueban y no se repiten                      | Positivo | Alta      | C     | `contenido.test.ts` |
| CP-12 | "Predice el resultado" tiene 3 o 4 opciones distintas y una sola correcta         | Borde    | Media     | C     | `contenido.test.ts` |
| CP-13 | Cada paso de "paso a paso" y cada ejemplo de la teoría corren                     | Positivo | Media     | C     | `contenido.test.ts` |
| CP-14 | Cada módulo y término del glosario cita una fuente oficial de SQLite o PostgreSQL | Positivo | Media     | C     | `contenido.test.ts` |
| CP-15 | Los datos son inventados: solo correos de `example.com`                           | Negativo | Media     | C     | `contenido.test.ts` |
| CP-16 | Todos los textos usan tú, sin voseo                                               | Negativo | Baja      | C     | `contenido.test.ts` |

## Recorrido y progreso

| Id    | Caso                                                                          | Tipo     | Prioridad | Nivel | Dónde                                  |
| ----- | ----------------------------------------------------------------------------- | -------- | --------- | ----- | -------------------------------------- |
| CP-17 | Resolver un ejercicio lo marca como hecho y abre el siguiente                 | Positivo | Alta      | E2E   | `ejercicio.spec.ts`                    |
| CP-18 | Un ejercicio o un módulo bloqueado no se abre salteando el orden              | Negativo | Alta      | E2E   | `ejercicio.spec.ts`, `etapa3.spec.ts`  |
| CP-19 | El parcial aprueba con 7 o más y un error de escritura no resta               | Borde    | Alta      | E2E   | `parcial.spec.ts`                      |
| CP-20 | Fallar o ver la solución manda el ejercicio al repaso (cajas 1, 3, 7, 21, 60) | Positivo | Media     | U/E2E | `repaso.test.ts`, `progreso.spec.ts`   |
| CP-21 | El progreso se mantiene al recargar y se puede exportar e importar            | Positivo | Alta      | U/E2E | `progreso.test.ts`, `progreso.spec.ts` |
| CP-22 | Importar un archivo que no es de la app muestra un error claro                | Negativo | Media     | U/E2E | `progreso.test.ts`, `progreso.spec.ts` |
| CP-23 | Un progreso guardado dañado no rompe la app: empieza de cero                  | Borde    | Media     | U     | `progreso.test.ts`                     |

## Medición y privacidad

| Id    | Caso                                                                 | Tipo     | Prioridad | Nivel | Dónde                                  |
| ----- | -------------------------------------------------------------------- | -------- | --------- | ----- | -------------------------------------- |
| CP-24 | Sin aceptar, no se carga ningún script externo                       | Negativo | Alta      | E2E   | `medicion.spec.ts`                     |
| CP-25 | Aceptar y Rechazar tienen el mismo tamaño y estilo                   | Positivo | Alta      | E2E   | `medicion.spec.ts`                     |
| CP-26 | La elección se guarda y se puede cambiar desde Términos y privacidad | Positivo | Media     | U/E2E | `progreso.test.ts`, `medicion.spec.ts` |

## Calidad visual, accesibilidad y velocidad

| Id    | Caso                                                                                                                                          | Tipo     | Prioridad | Nivel | Dónde                                                      |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------- | ----- | ---------------------------------------------------------- |
| CP-27 | Nada se sale de la pantalla en 390, 768 y 1440 px, sin errores en consola                                                                     | Negativo | Alta      | E2E   | `responsive.spec.ts`                                       |
| CP-28 | Sin violaciones WCAG 2.1 AA en claro y en oscuro                                                                                              | Negativo | Alta      | A     | `accesibilidad.spec.ts`, `tipos.spec.ts`, `etapa3.spec.ts` |
| CP-29 | Se puede resolver un ejercicio solo con el teclado                                                                                            | Positivo | Alta      | A     | `accesibilidad.spec.ts`                                    |
| CP-30 | Rendimiento ≥ 85, accesibilidad ≥ 95, buenas prácticas ≥ 90 en Lighthouse                                                                     | Negativo | Media     | L     | `lighthouserc.json` (GitHub Actions)                       |
| CP-31 | Un resultado incorrecto se compara con el esperado y marca filas que sobran y faltan                                                          | Negativo | Alta      | E2E   | `e2e/mejoras.spec.ts`, `src/lib/corrector.test.ts`         |
| CP-32 | La animación de JOIN suma solo las filas con pareja y explica la que no entra                                                                 | Positivo | Media     | E2E   | `e2e/mejoras.spec.ts`                                      |
| CP-33 | Aprobar un parcial muestra la celebración y lleva al módulo siguiente                                                                         | Positivo | Media     | E2E   | `e2e/mejoras.spec.ts`                                      |
| CP-34 | El inicio muestra los últimos 7 días de la racha                                                                                              | Positivo | Baja      | E2E   | `e2e/mejoras.spec.ts`, `src/lib/progreso.test.ts`          |
| CP-35 | El caso práctico se abre al aprobar el módulo 5, se resuelve en 5 pasos y no ensucia el repaso                                                | Positivo | Alta      | E2E   | `e2e/mejoras.spec.ts`, `src/contenido/contenido.test.ts`   |
| CP-36 | La portada escribe la consulta sola, la ejecuta y se puede editar y ejecutar                                                                  | Positivo | Media     | U/E2E | `resaltar.test.ts`, `e2e/impacto.spec.ts`                  |
| CP-37 | Aprender muestra el camino con "Estás aquí", el caso después del módulo 5 y la meta                                                           | Positivo | Media     | E2E   | `e2e/impacto.spec.ts`                                      |
| CP-38 | El módulo muestra el diagrama de tablas con una línea por clave foránea                                                                       | Positivo | Baja      | E2E   | `e2e/impacto.spec.ts`                                      |
| CP-39 | Las insignias siguen el avance y la tarjeta solo se abre al terminar, aclarando que no es un título                                           | Positivo | Media     | U/E2E | `logros.test.ts`, `e2e/impacto.spec.ts`                    |
| CP-40 | Comodidades: foco en el editor, borrador guardado, Ctrl + Enter para seguir, sugerencia con botón, ejemplo a práctica libre, títulos y atajos | Positivo | Media     | U/E2E | `borradores.test.ts`, `e2e/comodidad.spec.ts`              |

## Lo que todavía se revisa a mano

- Que el texto de cada módulo se entienda para alguien que nunca vio SQL.
- Que la medición llegue a GA4 y Clarity en el sitio publicado (en las pruebas no se cargan los scripts).
- El aspecto en un celular real con el teclado abierto.
