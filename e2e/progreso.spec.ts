import { curso } from '../src/contenido/es';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { leerProgreso, sembrarProgreso } from './paginas/datos';
import { hoy } from '../src/lib/fecha';

const TOTAL = curso.modulos
  .filter((m) => m.disponible)
  .reduce((n, m) => n + m.ejercicios.length, 0);

test.describe('Progreso', () => {
  test('la primera vez muestra la bienvenida y después ya no', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Aprende SQL haciendo, desde cero' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Empezar el módulo 1' }).click();
    await expect(page.getByRole('heading', { name: 'Primeros pasos', level: 1 })).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Tu práctica de hoy' })).toBeVisible();
  });

  test('el progreso se mantiene al recargar la página', async ({ page }) => {
    await sembrarProgreso(page);
    const ej = new PaginaEjercicio(page);
    await ej.abrir('m1', 1);
    await ej.responder('SELECT * FROM productos;');
    await expect(ej.ok).toBeVisible();
    await page.goto('/#/modulo/m1');
    await page.reload();
    await expect(page.getByTestId('ej-m1-e01')).toContainText('Resuelto');
    await expect(page.getByTestId('ej-m1-e02')).toBeVisible();
    await page.goto('/');
    await expect(page.getByTestId('racha')).toContainText('1 día');
  });

  test('exportar e importar el progreso', async ({ page }) => {
    await sembrarProgreso(page, (p) => {
      p.ejercicios['m1-e01'] = {
        resuelto: true,
        intentos: 1,
        pistas: 0,
        vioSolucion: false,
        ultimo: hoy(),
      };
    });
    await page.goto('/#/progreso');
    await expect(page.getByTestId('cifra-ejercicios')).toHaveText(`1 / ${TOTAL}`);

    const descarga = page.waitForEvent('download');
    await page.getByTestId('exportar').click();
    const archivo = await (await descarga).path();
    const contenido = JSON.parse(await readFile(archivo, 'utf8'));
    expect(contenido.app).toBe('aprender-sql');

    await page.getByRole('button', { name: 'Borrar mi progreso' }).click();
    await page.getByRole('button', { name: 'Sí, borrar todo' }).click();
    await expect(page.getByTestId('cifra-ejercicios')).toHaveText(`0 / ${TOTAL}`);

    await page.getByTestId('importar').setInputFiles(archivo);
    await expect(page.getByTestId('aviso-progreso')).toContainText('Se cargó tu progreso');
    await expect(page.getByTestId('cifra-ejercicios')).toHaveText(`1 / ${TOTAL}`);
  });

  test('importar un archivo que no es de la app muestra un error claro', async ({ page }) => {
    await sembrarProgreso(page);
    await page.goto('/#/progreso');
    await page.getByTestId('importar').setInputFiles({
      name: 'otro.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"hola":1}'),
    });
    await expect(page.getByTestId('aviso-progreso')).toContainText('no es un progreso de esta app');
  });

  test('el repaso muestra lo pendiente y lo saca al acertarlo', async ({ page }) => {
    await sembrarProgreso(page, (p) => {
      p.repaso['m1-e01'] = { caja: 0, proxima: hoy() };
    });
    await page.goto('/#/repaso');
    await expect(page.getByTestId('repaso-pendientes')).toHaveText('Para hoy: 1');
    await page.getByRole('button', { name: 'Empezar el repaso' }).click();
    const ej = new PaginaEjercicio(page);
    await ej.responder('SELECT * FROM productos');
    await expect(ej.ok).toContainText('Vuelve en 3 días');
    const p = await leerProgreso(page);
    expect(p.repaso['m1-e01']?.caja).toBe(1);
  });
});

test.describe('Tema', () => {
  test('arranca en oscuro aunque el sistema esté en claro', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('el modo oscuro se aplica y se recuerda', async ({ page }) => {
    await sembrarProgreso(page);
    await page.goto('/');
    const fondo = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const lugar = (page.viewportSize()?.width ?? 0) >= 1024 ? 'lateral' : 'pie';
    await page.getByTestId(`tema-claro-${lugar}`).check({ force: true });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const claro = await fondo();
    await page.getByTestId(`tema-oscuro-${lugar}`).check({ force: true });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await fondo()).not.toBe(claro);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
