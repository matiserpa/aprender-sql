import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { ejerciciosResueltos, modulo, moduloAprobado, sembrarProgreso } from './paginas/datos';

const m2 = modulo('m2');

/** Abre el ejercicio n del módulo 2 con el módulo 1 aprobado y los anteriores resueltos. */
async function abrirM2(page: import('@playwright/test').Page, n: number) {
  await sembrarProgreso(page, (p) => {
    moduloAprobado(p);
    ejerciciosResueltos(p, m2, n - 1);
  });
  await page.goto(`/#/ejercicio/m2/${n}`);
}

test('predecir: una opción equivocada avisa y la correcta muestra el resultado', async ({
  page,
}) => {
  await abrirM2(page, 3);
  const ej = new PaginaEjercicio(page);
  await expect(page.getByTestId('tipo-ejercicio')).toBeVisible();
  await expect(page.getByTestId('consulta-predecir')).toContainText('stock = 0');
  await page.getByRole('radio', { name: /Ninguna fila/ }).check();
  await ej.ejecutar.click();
  await expect(ej.mal).toBeVisible();
  await page.getByRole('radio', { name: /Cámara web HD/ }).check();
  await ej.ejecutar.click();
  await expect(ej.ok).toBeVisible();
  await expect(page.getByRole('region', { name: /Resultado/ })).toContainText('Cámara web HD');
});

test('ordenar: armar los bloques en orden aprueba el ejercicio', async ({ page }) => {
  await abrirM2(page, 7);
  const ej = new PaginaEjercicio(page);
  const bloques = m2.ejercicios[6]!.bloques!;
  // Primero un orden equivocado: el último bloque primero.
  await page.getByTestId('bloque').filter({ hasText: bloques[3]! }).click();
  await ej.ejecutar.click();
  await expect(ej.error.or(ej.mal)).toBeVisible();
  // Se quita tocándolo en la consulta armada y se arma bien.
  await page.getByTestId('armado').getByRole('button').first().click();
  for (const b of bloques) await page.getByTestId('bloque').filter({ hasText: b }).first().click();
  await ej.ejecutar.click();
  await expect(ej.ok).toBeVisible();
});

test('encontrar el error: el editor arranca con la consulta rota', async ({ page }) => {
  await abrirM2(page, 5);
  const ej = new PaginaEjercicio(page);
  await expect(ej.editor).toContainText("severidad = 'crítica'");
  await ej.ejecutar.click();
  await expect(ej.mal).toBeVisible();
  await ej.responder(m2.ejercicios[4]!.solucion);
  await expect(ej.ok).toBeVisible();
});

test('paso a paso: al resolver se puede ver cómo se ejecuta la consulta', async ({ page }) => {
  await abrirM2(page, 4);
  const ej = new PaginaEjercicio(page);
  await ej.responder(m2.ejercicios[3]!.solucion);
  await expect(ej.ok).toBeVisible();
  await page.getByTestId('ver-pasos').click();
  await expect(page.getByTestId('paso-resultado')).toContainText('12 filas');
  await page.getByTestId('paso-siguiente').click();
  await expect(page.getByTestId('paso-resultado')).toContainText('Computación');
});

for (const tema of ['claro', 'oscuro'] as const) {
  test(`axe sin violaciones en los ejercicios nuevos (${tema})`, async ({ page }) => {
    await sembrarProgreso(page, (p) => {
      moduloAprobado(p);
      moduloAprobado(p, m2);
      moduloAprobado(p, modulo('m3'));
      p.tema = tema;
    });
    const revisar = async () => {
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(
        r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
      ).toEqual([]);
    };
    // Predecir, con la respuesta correcta y el resultado a la vista.
    await page.goto('/#/ejercicio/m2/3');
    await page.getByRole('radio', { name: /Cámara web HD/ }).check();
    await page.getByTestId('ejecutar').click();
    await expect(page.getByTestId('respuesta-ok')).toBeVisible();
    await revisar();
    // Ordenar, con un bloque puesto.
    await page.goto('/#/ejercicio/m2/7');
    await page.getByTestId('bloque').first().click();
    await revisar();
    // Paso a paso en la teoría del módulo.
    await page.goto('/#/modulo/m4');
    await page.getByText('GROUP BY arma grupos').click();
    await page.getByTestId('ver-pasos').first().click();
    await expect(page.getByTestId('paso-resultado').first()).toContainText('filas');
    await revisar();
  });
}

test('el parcial de encontrar el error arranca con la consulta rota', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    moduloAprobado(p);
    ejerciciosResueltos(p, m2);
  });
  await page.goto('/#/parcial/m2');
  const ej = new PaginaEjercicio(page);
  for (const pregunta of m2.parcial.slice(0, 4)) {
    await ej.responder(pregunta.solucion);
    await page.getByTestId('siguiente').click();
  }
  await expect(ej.editor).toContainText('OR stock > 50');
});
