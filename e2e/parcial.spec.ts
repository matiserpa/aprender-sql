import { expect, test } from '@playwright/test';
import { PaginaEjercicio } from './paginas/PaginaEjercicio';
import { ejerciciosResueltos, leerProgreso, m1, sembrarProgreso } from './paginas/datos';

test.describe('Parcial', () => {
  test('el parcial está bloqueado hasta resolver los ejercicios', async ({ page }) => {
    await sembrarProgreso(page);
    await page.goto('/#/parcial/m1');
    await expect(page.getByText('Resuelve todos los ejercicios del módulo')).toBeVisible();
  });

  test('completar el parcial con todo bien da 10 y aprueba el módulo', async ({ page }) => {
    await sembrarProgreso(page, ejerciciosResueltos);
    const ej = new PaginaEjercicio(page);
    await page.goto('/#/parcial/m1');
    for (const [i, pregunta] of m1.parcial.entries()) {
      await ej.responder(pregunta.solucion);
      await expect(ej.ok).toContainText('Suma un punto');
      await ej.siguiente.click();
      if (i < m1.parcial.length - 1)
        await expect(
          page.getByRole('heading', { name: `Consulta ${i + 2} de ${m1.parcial.length}` }),
        ).toBeVisible();
    }
    await expect(page.getByTestId('nota')).toHaveText('Tu nota: 10');
    const p = await leerProgreso(page);
    expect(p.parciales.m1).toMatchObject({ nota: 10, aprobado: true });
  });

  test('un error de escritura no resta; una respuesta incorrecta sí, y va al repaso', async ({
    page,
  }) => {
    await sembrarProgreso(page, ejerciciosResueltos);
    const ej = new PaginaEjercicio(page);
    await page.goto('/#/parcial/m1');
    const [primera, ...resto] = m1.parcial;

    await ej.responder('SELEC * FROM detalle_pedido');
    await expect(ej.error).toBeVisible();
    await ej.responder(primera!.solucion);
    await expect(ej.ok).toBeVisible();
    await ej.siguiente.click();

    for (let k = 0; k < resto.length; k++) {
      await ej.responder('SELECT * FROM clientes;');
      await expect(ej.mal).toBeVisible();
      await ej.siguiente.click();
    }
    await expect(page.getByTestId('nota')).toHaveText('Tu nota: 2');
    await expect(page.getByRole('button', { name: 'Intentar de nuevo' })).toBeVisible();
    const p = await leerProgreso(page);
    expect(p.parciales.m1?.aprobado).toBe(false);
    expect(Object.keys(p.repaso).sort()).toEqual(resto.map((r) => r.id).sort());
  });
});
