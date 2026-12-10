import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { sembrarProgreso } from './paginas/datos';

test.describe('comodidades de uso', () => {
  test.beforeEach(async ({ page }) => {
    await sembrarProgreso(page);
  });

  test('el editor arranca con el foco y guarda el borrador al salir y al recargar', async ({
    page,
    isMobile,
  }) => {
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    if (!isMobile) await expect(ej.editor).toBeFocused();
    await ej.editor.click();
    await page.keyboard.type('SELECT nombre');
    await page.keyboard.press('Escape');
    await page.goto('/#/aprender');
    await ej.abrir('m1', 1);
    await expect(ej.editor).toContainText('SELECT nombre');
    await page.reload();
    await expect(ej.editor).toContainText('SELECT nombre');
  });

  test('tras acertar, Ctrl + Enter otra vez pasa al siguiente ejercicio', async ({ page }) => {
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responder('SELECT * FROM productos;');
    await expect(ej.ok).toBeVisible();
    await expect(page.getByTestId('atajo-seguir')).toBeAttached();
    await ej.editor.press('ControlOrMeta+Enter');
    await expect(page).toHaveURL(/ejercicio\/m1\/2/);
  });

  test('la sugerencia de un error se aplica con un botón', async ({ page }) => {
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responder('SELECT * FROM productoz;');
    await page.getByTestId('usar-sugerencia').click();
    await expect(ej.editor).toContainText('SELECT * FROM productos;');
  });

  test('un ejemplo se abre en la práctica libre y la consulta queda guardada', async ({ page }) => {
    await page.goto('/#/modulo/m1');
    await page.getByTestId('abrir-libre').first().click();
    await expect(page).toHaveURL(/#\/libre/);
    const editor = page.getByTestId('editor-sql');
    await expect(editor).toContainText('SELECT');
    const texto = await editor.innerText();
    await page.reload();
    await expect(page.getByTestId('editor-sql')).toHaveText(texto);
  });

  test('cada pantalla tiene su título y el editor muestra los atajos', async ({ page }) => {
    await page.goto('/#/progreso');
    await expect(page).toHaveTitle('Progreso · Sequelo');
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await expect(page).toHaveTitle(/Módulo 1 · Sequelo/);
    const atajos = page.getByTestId('atajos');
    await atajos.locator('summary').click();
    await expect(atajos).toContainText('Completa la sugerencia abierta');
  });
});
