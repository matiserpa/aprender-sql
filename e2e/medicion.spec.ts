import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { leerProgreso, sembrarProgreso } from './paginas/datos';

test('en localhost no hay aviso de medición ni scripts externos', async ({ page }) => {
  const externos: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost')) externos.push(r.url());
  });
  await sembrarProgreso(page);
  await page.goto('/');
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.getByTestId('aviso-medir')).toHaveCount(0);
  expect(externos).toEqual([]);
});

test.describe('con la medición disponible', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __SEQUELO_MEDIR_PRUEBA__: boolean }).__SEQUELO_MEDIR_PRUEBA__ = true;
    });
  });

  test('el aviso ofrece Aceptar y Rechazar al mismo nivel, sin violaciones de axe', async ({
    page,
  }) => {
    await sembrarProgreso(page);
    await page.goto('/');
    const aviso = page.getByTestId('aviso-medir');
    await expect(aviso).toBeVisible();
    const si = await page.getByTestId('medir-si').boundingBox();
    const no = await page.getByTestId('medir-no').boundingBox();
    expect(Math.round(si!.width)).toBe(Math.round(no!.width));
    expect(Math.round(si!.height)).toBe(Math.round(no!.height));
    await expect(page.getByTestId('medir-si')).toHaveClass(/boton-secundario/);
    await expect(page.getByTestId('medir-no')).toHaveClass(/boton-secundario/);
    const r = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(r.violations).toEqual([]);
  });

  test('rechazar guarda la elección, cierra el aviso y se puede cambiar en privacidad', async ({
    page,
  }) => {
    await sembrarProgreso(page);
    await page.goto('/');
    await page.getByTestId('medir-no').click();
    await expect(page.getByTestId('aviso-medir')).toHaveCount(0);
    expect((await leerProgreso(page)).medir).toBe('no');

    await page.goto('/#/legal');
    await expect(page.getByText('Hoy elegiste: rechazar')).toBeVisible();
    await page.getByTestId('medir-cambiar').click();
    await expect(page.getByText('Hoy elegiste: aceptar')).toBeVisible();
    expect((await leerProgreso(page)).medir).toBe('si');
  });

  test('el aviso no aparece antes de la bienvenida', async ({ page }) => {
    await sembrarProgreso(page, (p) => {
      p.bienvenidaVista = false;
    });
    await page.goto('/');
    await expect(page.getByTestId('aviso-medir')).toHaveCount(0);
  });
});
