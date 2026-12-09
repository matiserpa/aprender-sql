import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { curso } from '../src/contenido/es';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { ejerciciosResueltos, modulo, moduloAprobado, sembrarProgreso } from './paginas/datos';

/** Abre el ejercicio n de un módulo con todos los módulos anteriores aprobados. */
async function abrir(page: Page, id: string, n: number) {
  const destino = modulo(id);
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos) {
      if (m.numero >= destino.numero) break;
      ejerciciosResueltos(p, m);
      moduloAprobado(p, m);
    }
    ejerciciosResueltos(p, destino, n - 1);
  });
  await page.goto(`/#/ejercicio/${id}/${n}`);
}

test('modificar datos: un UPDATE sin WHERE no aprueba y con WHERE sí', async ({ page }) => {
  await abrir(page, 'm7', 4);
  const ej = new PaginaEjercicio(page);
  await expect(page.getByTestId('tipo-ejercicio')).toBeVisible();
  await ej.ejecutar.click();
  await expect(ej.mal).toBeVisible();
  await ej.responder("UPDATE bugs SET estado = 'en curso' WHERE id = 7;");
  await expect(ej.ok).toBeVisible();
});

test('proyecto final: la tabla de posiciones se aprueba en la base del torneo', async ({
  page,
}) => {
  await abrir(page, 'm10', 6);
  const ej = new PaginaEjercicio(page);
  await expect(page.getByText('torneo.db')).toBeVisible();
  await ej.responder(modulo('m10').ejercicios[5]!.solucion);
  await expect(ej.ok).toBeVisible();
  await expect(ej.resultado).toContainText('Atlético Lago Azul');
});

test('el módulo 10 queda bloqueado si el 9 no está aprobado', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos.slice(0, 8)) {
      ejerciciosResueltos(p, m);
      moduloAprobado(p, m);
    }
  });
  // Ni por la URL: el primer ejercicio y el parcial también quedan cerrados.
  for (const ruta of ['/#/ejercicio/m10/1', '/#/parcial/m10', '/#/modulo/m10']) {
    await page.goto(ruta);
    await expect(page.getByTestId('modulo-cerrado')).toBeVisible();
    await expect(page.getByTestId('editor-sql')).toHaveCount(0);
  }
});

test('axe sin violaciones en el proyecto final', async ({ page }) => {
  await abrir(page, 'm10', 5);
  await expect(page.getByTestId('bloque').first()).toBeVisible();
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});
