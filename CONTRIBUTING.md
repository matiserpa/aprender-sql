# Cómo sumar un ejercicio

Todo el contenido vive en `src/contenido/es/`. No hace falta tocar componentes.

1. Abre el módulo en `src/contenido/es/modulos/` (por ejemplo `m1.ts`).
2. Agrega un objeto al final de `ejercicios`:

```ts
{
  id: 'm1-e12',              // único en todo el curso
  titulo: 'Título corto',
  enunciado: 'Muestra el `nombre` de cada producto.',
  base: 'tienda',            // tienda | eventos | bugs
  solucion: 'SELECT nombre FROM productos;',
  pistas: ['Pista suave.', 'Pista fuerte.'],
  // opcionales:
  ordenImporta: false,       // true si el ejercicio pide ORDER BY
  nombresImportan: false,    // true si el ejercicio pide alias con AS
  verificar: undefined,      // consulta para revisar la base después de un INSERT, UPDATE o DELETE
}
```

3. Corre `npm test`. La prueba de contenido ejecuta tu solución, confirma que el corrector la aprueba y revisa ids, pistas y fuentes.

## Reglas del contenido

- Español neutro con trato de tú (sin voseo). Frases cortas y sin jerga.
- Datos 100 % inventados. Correos solo con el dominio reservado `example.com`.
- Cada módulo cita fuentes oficiales (`src/contenido/es/fuentes.ts`): documentación de SQLite o PostgreSQL.
- Entre 8 y 12 ejercicios por módulo, de menor a mayor dificultad, y un parcial de 5 consultas.

## Sumar un idioma

1. Copia `src/i18n/es.ts` como `src/i18n/en.ts` y traduce los valores (TypeScript avisa si falta una clave).
2. Regístralo en `src/i18n/index.ts`.
3. Copia `src/contenido/es/` como `src/contenido/en/` y traduce enunciados, teoría y glosario.
