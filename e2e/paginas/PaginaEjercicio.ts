import { expect, type Locator, type Page } from '@playwright/test';

/** Page Object de un ejercicio (también sirve para el parcial y el repaso: comparten piezas). */
export class PaginaEjercicio {
  readonly editor: Locator;
  readonly ejecutar: Locator;
  readonly ok: Locator;
  readonly mal: Locator;
  readonly error: Locator;
  readonly pedirPista: Locator;
  readonly siguiente: Locator;
  readonly resultado: Locator;

  constructor(readonly page: Page) {
    this.editor = page.getByTestId('editor-sql');
    this.ejecutar = page.getByTestId('ejecutar');
    this.ok = page.getByTestId('respuesta-ok');
    this.mal = page.getByTestId('respuesta-mal');
    this.error = page.getByTestId('respuesta-error');
    this.pedirPista = page.getByTestId('pedir-pista');
    this.siguiente = page.getByTestId('siguiente');
    this.resultado = page.getByTestId('resultado-usuario');
  }

  async abrir(modulo: string, numero: number) {
    await this.page.goto(`/#/ejercicio/${modulo}/${numero}`);
    await expect(this.editor).toBeVisible();
  }

  async escribir(sql: string) {
    await this.editor.click();
    await this.editor.fill(sql);
  }

  async responder(sql: string) {
    await this.escribir(sql);
    await this.ejecutar.click();
  }

  async responderConTeclado(sql: string) {
    await this.escribir(sql);
    await this.editor.press('ControlOrMeta+Enter');
  }

  pista(n: 1 | 2 | 3) {
    return this.page.getByTestId(`pista-${n}`);
  }
}
