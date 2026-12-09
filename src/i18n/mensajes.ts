import type { Veredicto } from '../lib/corrector';
import type { ErrorTraducido } from '../lib/errores';
import { t } from './index';

const lista = (xs: string[]) => xs.join(', ');

export function mensajeVeredicto(v: Veredicto): string {
  if (v.correcto) return t('ej.correctoTexto');
  switch (v.motivo) {
    case 'columnas':
      return t('ver.columnas', { tiene: v.tiene, esperadas: v.esperadas });
    case 'nombres':
      return t('ver.nombres', { esperados: lista(v.esperados) });
    case 'orden-columnas':
      return t('ver.orden-columnas', { esperados: lista(v.esperados) });
    case 'filas':
      return t('ver.filas', { tiene: v.tiene, esperadas: v.esperadas });
    default:
      return t(`ver.${v.motivo}`);
  }
}

export function mensajeError(e: ErrorTraducido): { principal: string; sugerencia?: string } {
  const principal = t(`err.${e.codigo}`, { detalle: e.detalle ?? '' });
  return e.sugerencia
    ? { principal, sugerencia: t('err.sugerencia', { sugerencia: e.sugerencia }) }
    : { principal };
}
