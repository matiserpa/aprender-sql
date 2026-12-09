import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { leerProgreso, sembrarProgreso } from './paginas/datos';

test.describe('Ejercicio', () => {
  test('resolver un ejercicio lo marca como hecho y habilita el siguiente', async ({ page }) => {
    await sembrarProgreso(page);
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responder('select * from productos');
    await expect(ej.ok).toContainText('¡Correcto!');
    await expect(ej.resultado).toContainText('12 filas');
    await ej.siguiente.click();
    await expect(page).toHaveURL(/#\/ejercicio\/m1\/2$/);
    const p = await leerProgreso(page);
    expect(p.ejercicios['m1-e01']?.resuelto).toBe(true);
    expect(p.repaso['m1-e01']).toBeUndefined();
  });

  test('acepta cualquier forma correcta de escribir la consulta', async ({ page }) => {
    await sembrarProgreso(page);
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responderConTeclado(
      'SELECT id, nombre, categoria, precio, stock\nFROM productos -- todas',
    );
    await expect(ej.ok).toBeVisible();
  });

  test('un error de tipeo se explica en simple y sugiere el nombre correcto', async ({ page }) => {
    await sembrarProgreso(page);
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responder('SELECT * FROM producto;');
    await expect(ej.error).toContainText('No existe la tabla «producto»');
    await expect(ej.error).toContainText('¿Quisiste decir «productos»?');
  });

  test('fallar, pedir las tres pistas y resolver con la solución lo manda al repaso', async ({
    page,
  }) => {
    await sembrarProgreso(page, (p) => {
      p.ejercicios['m1-e01'] = {
        resuelto: true,
        intentos: 1,
        pistas: 0,
        vioSolucion: false,
        ultimo: '2026-12-09',
      };
    });
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 2);
    await ej.responder('SELECT * FROM productos;');
    await expect(ej.mal).toContainText('5 columnas y se esperaban 1');

    await ej.pedirPista.click();
    await expect(ej.pista(1)).toBeVisible();
    await expect(ej.pista(2)).toHaveCount(0);
    await ej.pedirPista.click();
    await expect(ej.pista(2)).toBeVisible();
    await ej.pedirPista.click();
    await expect(ej.pista(3)).toContainText('SELECT nombre FROM productos;');
    await expect(ej.pedirPista).toHaveCount(0);

    await page.getByRole('button', { name: 'Copiar al editor' }).click();
    await ej.ejecutar.click();
    await expect(ej.ok).toContainText('vuelve en tu repaso de mañana');
    const p = await leerProgreso(page);
    expect(p.repaso['m1-e02']?.caja).toBe(0);
    expect(p.ejercicios['m1-e02']?.vioSolucion).toBe(true);
  });

  test('un ejercicio bloqueado no se puede abrir salteando el orden', async ({ page }) => {
    await sembrarProgreso(page);
    await page.goto('/#/ejercicio/m1/5');
    await expect(page.getByText('Este ejercicio se abre al resolver el anterior.')).toBeVisible();
  });
});
