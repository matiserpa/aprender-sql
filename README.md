# Sequelo · Aprende SQL desde cero

[![Calidad](https://github.com/matiserpa/aprender-sql/actions/workflows/calidad.yml/badge.svg)](https://github.com/matiserpa/aprender-sql/actions/workflows/calidad.yml)

App web gratuita para aprender SQL desde cero, con ejercicios que se corrigen en el momento. Todo corre en el navegador: sin servidor, sin cuentas y sin claves. Un proyecto de [Impulso Creativo](https://impulsocreativo.com.ar).

> Nombre provisorio. Estado: **etapa 1 de 4** (módulo 1 completo de punta a punta).

## Qué tiene

- **Editor SQL** con resaltado, autocompletado de tablas y columnas, y `Ctrl + Enter` para ejecutar.
- **Corrector por resultado**: compara lo que devuelve tu consulta con lo que devuelve la solución, no el texto. Acepta cualquier forma correcta y explica qué falta (columnas, filas, orden o alias).
- **Errores en simple**: traduce los mensajes de SQLite y sugiere el nombre correcto («¿Quisiste decir "productos"?»).
- **Pistas en 3 niveles** (pista, pista fuerte, solución), **parcial con nota** por módulo y **repaso espaciado** (1, 3, 7, 21 y 60 días).
- **Práctica libre** sobre tres bases inventadas: tienda online, entradas para eventos y tablero de bugs.
- **Progreso** en el navegador, con racha de días y opción de **exportar e importar** como JSON.
- Modo claro y oscuro, celular primero, navegable con teclado y lector de pantalla.
- **Preparada para varios idiomas**: los textos de la interfaz están en `src/i18n/` y el contenido en `src/contenido/<idioma>/`. El idioma base es español neutro (tú).

## Cómo correrla

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Cómo correr las pruebas

```bash
npm test                                  # Vitest: unidad + contenido
npm run lint && npm run typecheck         # ESLint y TypeScript estricto
npx playwright install chromium           # una sola vez
npx playwright test --project=chromium    # punta a punta
npx playwright test --project=celular --project=tablet --project=escritorio   # responsive
```

En GitHub Actions corren lint, formato, tipos, Vitest, Playwright en Chromium, Firefox, WebKit y tres anchos, y Lighthouse CI. Los reportes de Playwright y de Lighthouse quedan como artefactos de cada ejecución.

Cada caso de prueba, su tipo, su prioridad y dónde está automatizado: [docs/matriz-casos.md](docs/matriz-casos.md).

## Estrategia de pruebas

| Nivel                                          | Qué se prueba                                                                                                                                                               | Por qué                                                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Unidad (Vitest)                                | Corrector de resultados, traducción de errores, repaso espaciado, carga, guardado, exportación e importación del progreso, racha, bloqueo de módulos                        | Es la lógica que decide si una respuesta está bien. Tiene que ser exacta y rápida de probar. |
| Contenido (Vitest)                             | Ejecuta la solución de **cada** ejercicio contra su base y confirma que el corrector la aprueba. Revisa ids únicos, pistas, fuentes, correos inventados y que no haya voseo | Sumar o editar un ejercicio nunca puede dejar uno roto.                                      |
| Punta a punta (Playwright + Page Object Model) | Resolver un ejercicio, fallarlo y ver las pistas, completar y desaprobar un parcial, repaso, persistencia al recargar, exportar e importar, modo oscuro                     | Prueba lo que hace una persona real, en tres motores de navegador.                           |
| Responsive                                     | 390, 768 y 1440 px: nada se sale de la pantalla y no hay errores en consola                                                                                                 | La mayoría estudia desde el celular.                                                         |
| Accesibilidad (axe)                            | Todas las pantallas en modo claro y oscuro (WCAG 2.1 AA), y un ejercicio resuelto solo con teclado                                                                          | Contraste, etiquetas y foco no se revisan a ojo.                                             |
| Lighthouse CI                                  | Rendimiento, accesibilidad, buenas prácticas y SEO del build                                                                                                                | Un cambio que vuelve lenta la app falla antes de publicarse.                                 |

## Estructura

```
src/
  contenido/        tipos y contenido por idioma (módulos, bases, glosario, fuentes)
  i18n/             textos de la interfaz por idioma
  lib/              lógica pura: motor SQL, corrector, errores, repaso, progreso
  componentes/      editor, tabla de resultados, panel de tablas, pistas
  pantallas/        inicio, módulos, ejercicio, parcial, repaso, práctica libre, progreso, glosario
e2e/                pruebas de Playwright y Page Objects
```

## Publicación

Cloudflare Workers con archivos estáticos (`wrangler.jsonc` publica `dist/`).

## Fuentes

El contenido se apoya en la documentación oficial de [SQLite](https://www.sqlite.org/docs.html) y el [tutorial de PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html). Cada módulo cita sus fuentes.
