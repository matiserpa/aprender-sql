import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { curso } from '../src/contenido/es';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import {
  ejerciciosResueltos,
  leerProgreso,
  m1,
  moduloAprobado,
  sembrarProgreso,
} from './paginas/datos';

const caso = curso.casos[0]!;
const hastaM5 = curso.modulos.slice(0, 5);

test('un resultado incorrecto se compara fila por fila con el esperado', async ({ page }) => {
  await sembrarProgreso(page, (p) => ejerciciosResueltos(p, m1, 1));
  const ej = new PaginaEjercicio(page);
  await ej.abrir('m1', 2);
  // Faltan los productos 1 y 2, y sobra una fila inventada.
  await ej.responder("SELECT nombre FROM productos WHERE id > 2 UNION ALL SELECT 'Mate';");
  const comparar = page.getByTestId('comparar');
  await expect(comparar).toContainText('Sobran 1 fila y faltan 2 filas');
  await expect(page.getByTestId('resultado-usuario').locator('.marca-sobra')).toHaveCount(1);
  await expect(page.getByTestId('resultado-esperado').locator('.marca-falta')).toHaveCount(2);
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});

test('la teoría de JOIN se anima fila por fila', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    for (const m of curso.modulos.slice(0, 4)) moduloAprobado(p, m);
  });
  await page.goto('/#/modulo/m5');
  const anim = page.getByTestId('animacion-join').first();
  await expect(anim).toBeVisible();
  const siguiente = anim.getByTestId('join-siguiente');
  for (let i = 0; i < 4; i++) await siguiente.click();
  await expect(anim.getByTestId('join-filas').locator('tr')).toHaveCount(4);
  await siguiente.click();
  await expect(anim.getByTestId('join-explicacion')).toContainText('no tiene pareja');
  await expect(anim.getByTestId('join-filas').locator('tr')).toHaveCount(4);
  await expect(anim.getByTestId('join-reiniciar')).toBeVisible();
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});

test('el inicio muestra la semana de la racha', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    ejerciciosResueltos(p, m1, 2);
    p.racha = { actual: 1, mejor: 3, ultimoDia: p.ejercicios[m1.ejercicios[0]!.id]!.ultimo };
  });
  await page.goto('/');
  const semana = page.getByTestId('semana');
  await expect(semana.locator('li')).toHaveCount(7);
  await expect(semana.locator('li.activo')).toHaveCount(1);
  await expect(page.getByText('Tu mejor racha: 3')).toBeVisible();
});

test('aprobar un parcial muestra la celebración y lleva al módulo siguiente', async ({ page }) => {
  await sembrarProgreso(page, ejerciciosResueltos);
  const ej = new PaginaEjercicio(page);
  await page.goto('/#/parcial/m1');
  for (const pregunta of m1.parcial) {
    await ej.responder(pregunta.solucion);
    await expect(ej.ok).toBeVisible();
    await ej.siguiente.click();
  }
  await expect(page.getByTestId('celebracion')).toContainText('Módulo 1 aprobado');
  await expect(page.getByRole('link', { name: /Ir al módulo 2/ })).toHaveAttribute(
    'href',
    '#/modulo/m2',
  );
});

test('el caso de la notebook está bloqueado hasta aprobar el módulo 5', async ({ page }) => {
  await sembrarProgreso(page);
  await page.goto('/#/aprender');
  await expect(page.getByTestId('caso-caso1')).toHaveAttribute('aria-disabled', 'true');
  await page.goto('/#/caso/caso1');
  await expect(page.getByRole('link', { name: /Ir al módulo 5/ })).toBeVisible();
});

test('el caso se resuelve paso a paso y la libreta junta las pistas', async ({ page }) => {
  await sembrarProgreso(page, (p) => {
    for (const m of hastaM5) moduloAprobado(p, m);
  });
  await page.goto('/#/aprender');
  await page.getByTestId('caso-caso1').click();
  const ej = new PaginaEjercicio(page);
  await expect(page.getByTestId('libreta')).toContainText('Todavía no encontraste nada');
  for (const [i, paso] of caso.pasos.entries()) {
    await ej.responder(paso.ejercicio.solucion);
    await expect(ej.ok).toBeVisible();
    await expect(page.getByTestId('libreta')).toContainText(paso.hallazgo.slice(0, 20));
    await ej.siguiente.click();
    if (i < caso.pasos.length - 1)
      await expect(page.getByText(`Paso ${i + 2} de ${caso.pasos.length}`)).toBeVisible();
  }
  await expect(page.getByTestId('caso-final')).toContainText('Caso resuelto');
  await expect(page.getByTestId('caso-final')).toContainText('Julián');
  const p = await leerProgreso(page);
  expect(p.ejercicios['caso1-p5']?.resuelto).toBe(true);
  expect(Object.keys(p.repaso).some((k) => k.startsWith('caso'))).toBe(false);
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations).toEqual([]);
});

test.describe('práctica libre: casos borde', () => {
  test.beforeEach(async ({ page }) => {
    await sembrarProgreso(page);
    await page.goto('/#/libre');
    await expect(page.getByTestId('editor-sql')).toBeVisible();
  });

  test('una consulta vacía avisa lo mismo que en los ejercicios', async ({ page }) => {
    const ej = new PaginaEjercicio(page);
    await ej.responder('-- nada');
    await expect(ej.error).toBeVisible();
  });

  test('con dos consultas avisa que muestra solo la última', async ({ page }) => {
    const ej = new PaginaEjercicio(page);
    await ej.responder('SELECT 1; SELECT 2;');
    await expect(page.getByTestId('varias-consultas')).toContainText('2 consultas');
  });

  test('si hay más de 200 filas avisa que recortó', async ({ page }) => {
    const ej = new PaginaEjercicio(page);
    await ej.responder(
      'WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c LIMIT 500) SELECT x FROM c;',
    );
    await expect(page.getByTestId('filas-recortadas')).toContainText('200 filas de 500');
  });
});
