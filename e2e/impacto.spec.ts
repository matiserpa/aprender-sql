import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { curso } from '../src/contenido/es';
import { moduloAprobado, sembrarProgreso } from './paginas/datos';

test('la portada escribe la consulta, la ejecuta y se puede editar', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    p.bienvenidaVista = false;
  });
  await page.goto('/');
  const salida = page.getByTestId('portada-salida');
  await expect(salida.locator('tbody tr')).toHaveCount(4, { timeout: 10_000 });
  await page.getByTestId('portada-categorias').click();
  await expect(page.getByTestId('portada-editor')).toHaveValue(/GROUP BY categoria;/, {
    timeout: 10_000,
  });
  await expect(salida).toContainText('categoria');
  await page.getByTestId('portada-editor').fill('SELECT nombre FROM productoz;');
  await page.getByTestId('portada-editor').press('Control+Enter');
  await expect(salida).toContainText('productos');
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});

test('Aprender muestra el camino con "Estás aquí", el caso y la meta', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos.slice(0, 5)) moduloAprobado(p, m);
  });
  await page.goto('/#/aprender');
  await expect(page.getByTestId('meta-curso')).toContainText('5 de 10');
  await expect(page.locator('.est-actual')).toHaveCount(1);
  await expect(page.locator('.est-actual')).toContainText('m6_');
  await expect(page.getByTestId('caso-caso1')).toHaveAttribute('href', /caso1/);
  await expect(page.locator('.estacion-meta')).toContainText('m10_');
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});

test('el módulo muestra el diagrama de tablas con sus relaciones', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos.slice(0, 4)) moduloAprobado(p, m);
  });
  await page.goto('/#/modulo/m5');
  const d = page.getByTestId('diagrama-base');
  await expect(d.locator('.diagrama-tabla')).toHaveCount(4);
  await expect(d.locator('.diagrama-lineas path')).toHaveCount(3);
  const r = await new AxeBuilder({ page }).include('[data-testid="diagrama-base"]').analyze();
  expect(r.violations).toEqual([]);
});

test('las insignias y la tarjeta se abren con el avance', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    moduloAprobado(p, curso.modulos[0]!);
  });
  await page.goto('/#/progreso');
  await expect(page.getByTestId('logro-parcial')).toHaveAttribute('data-logrado', 'true');
  await expect(page.getByTestId('logro-final')).toHaveAttribute('data-logrado', 'false');
  await expect(page.getByTestId('tarjeta-cerrada')).toBeVisible();
});

test('al terminar el curso se dibuja la tarjeta, que aclara que no es un título', async ({
  page,
}) => {
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos) moduloAprobado(p, m);
  });
  await page.goto('/#/progreso');
  await expect(page.getByTestId('logro-final')).toHaveAttribute('data-logrado', 'true');
  await expect(page.getByTestId('tarjeta-lienzo')).toBeVisible();
  await expect(page.getByTestId('tarjeta-curso')).toContainText('no otorga títulos');
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});
