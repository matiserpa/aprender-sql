import { expect, test } from '@playwright/test';
import { curso } from '../src/contenido/es';
import { moduloAprobado, sembrarProgreso } from './paginas/datos';

/** En celular, tablet y escritorio: nada se sale de la pantalla y no hay errores en consola. */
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
  '/#/modulo/m5',
  '/#/caso/caso1',
];

for (const ruta of pantallas) {
  test(`sin desbordes ni errores en ${ruta}`, async ({ page }) => {
    const errores: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    page.on('pageerror', (e) => errores.push(String(e)));
    // Hasta el módulo 5 aprobado: así se ven también la animación de JOIN y el caso.
    await sembrarProgreso(page, (p) => {
      for (const m of curso.modulos.slice(0, 5)) moduloAprobado(p, m);
    });
    await page.goto(ruta);
    await expect(page.locator('main h1').first()).toBeVisible();
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(errores).toEqual([]);
  });
}

test('el resultado ancho se desplaza dentro de su caja, no la página', async ({ page }) => {
  await sembrarProgreso(page);
  await page.goto('/#/libre');
  await page.getByTestId('editor-sql').fill('SELECT * FROM detalle_pedido, productos LIMIT 3;');
  await page.getByTestId('ejecutar').click();
  await expect(page.getByTestId('resultado-usuario')).toBeVisible();
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(ancho).toBeLessThanOrEqual(page.viewportSize()!.width);
});
