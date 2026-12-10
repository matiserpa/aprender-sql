import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { ejerciciosResueltos, sembrarProgreso } from './paginas/datos';

/** Accesibilidad automatizada (WCAG 2.1 AA) en las pantallas principales, en modo claro y oscuro. */
const pantallas = [
  '/',
  '/#/aprender',
  '/#/modulo/m1',
  '/#/ejercicio/m1/1',
  '/#/parcial/m1',
  '/#/repaso',
  '/#/libre',
  '/#/progreso',
  '/#/glosario',
  '/#/legal',
];

for (const tema of ['claro', 'oscuro'] as const) {
  for (const ruta of pantallas) {
    test(`axe sin violaciones en ${ruta} (${tema})`, async ({ page }) => {
      await sembrarProgreso(page, (p) => {
        ejerciciosResueltos(p);
        p.tema = tema;
      });
      await page.goto(ruta);
      await expect(page.locator('main h1').first()).toBeVisible();
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(
        r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
      ).toEqual([]);
    });
  }
}

test('axe sin violaciones con un error y con la corrección a la vista', async ({ page }) => {
  await sembrarProgreso(page);
  const ej = new PaginaEjercicio(page);
  await ej.abrir('m1', 1);
  await ej.responder('SELECT * FROM producto');
  await expect(ej.error).toBeVisible();
  let r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  await ej.responder('SELECT * FROM productos');
  await expect(ej.ok).toBeVisible();
  r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});

test('se puede resolver un ejercicio solo con el teclado', async ({ page }) => {
  await sembrarProgreso(page);
  const ej = new PaginaEjercicio(page);
  await ej.abrir('m1', 1);
  await ej.editor.focus();
  await page.keyboard.type('SELECT * FROM productos');
  await page.keyboard.press('Escape');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(ej.ok).toBeVisible();
  // El botón Ejecutar está en la cabecera del editor: Mayús+Tab vuelve a él.
  await ej.editor.focus();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Shift+Tab');
  await expect(ej.ejecutar).toBeFocused();
  // Desde el editor, Tab sale (no queda atrapado) y llega al botón Siguiente.
  await ej.editor.focus();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  await expect(ej.editor).not.toBeFocused();
  for (
    let i = 0;
    i < 5 && !(await ej.siguiente.evaluate((el) => el === document.activeElement));
    i++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(ej.siguiente).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/ejercicio\/m1\/2$/);
});

test('Tab completa la sugerencia abierta y, sin sugerencia, sale del editor', async ({ page }) => {
  const ej = new PaginaEjercicio(page);
  await ej.abrir('m1', 1);
  await ej.editor.click();
  await page.keyboard.type('sele');
  await expect(page.locator('.cm-tooltip-autocomplete')).toBeVisible();
  // CodeMirror ignora la aceptación en los primeros 75 ms (interactionDelay).
  await page.waitForTimeout(150);
  await page.keyboard.press('Tab');
  await expect(ej.editor).toContainText('SELECT');
  await expect(ej.editor).toBeFocused();
  await page.keyboard.type(' * FROM produ');
  await expect(page.locator('.cm-tooltip-autocomplete')).toBeVisible();
  // CodeMirror ignora la aceptación en los primeros 75 ms (interactionDelay).
  await page.waitForTimeout(150);
  await page.keyboard.press('Tab');
  await expect(ej.editor).toContainText('SELECT * FROM productos');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  await expect(ej.editor).not.toBeFocused();
});
