import type { Page } from '@playwright/test';
import { curso } from '../../src/contenido/es';
import { progresoNuevo, CLAVE_STORAGE, type Progreso } from '../../src/lib/progreso';
import { hoy } from '../../src/lib/fecha';

export const m1 = curso.modulos[0]!;

/** Progreso de partida para una prueba: se carga antes de que abra la app. */
export async function sembrarProgreso(page: Page, cambios: (p: Progreso) => void = () => {}) {
  const p = progresoNuevo();
  p.bienvenidaVista = true;
  cambios(p);
  await page.addInitScript(
    ([clave, valor]) => {
      if (!sessionStorage.getItem('sembrado')) {
        localStorage.setItem(clave, valor);
        sessionStorage.setItem('sembrado', '1');
      }
    },
    [CLAVE_STORAGE, JSON.stringify(p)] as const,
  );
}

export function ejerciciosResueltos(p: Progreso) {
  for (const e of m1.ejercicios) {
    p.ejercicios[e.id] = {
      resuelto: true,
      intentos: 1,
      pistas: 0,
      vioSolucion: false,
      ultimo: hoy(),
    };
  }
}

export async function leerProgreso(page: Page): Promise<Progreso> {
  return page.evaluate((clave) => JSON.parse(localStorage.getItem(clave) ?? '{}'), CLAVE_STORAGE);
}
