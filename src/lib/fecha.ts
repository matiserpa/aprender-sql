/** Fechas como texto "AAAA-MM-DD" en hora local: fáciles de guardar y comparar. */
export type Dia = string;

export function hoy(ahora: Date = new Date()): Dia {
  const a = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, '0');
  const d = String(ahora.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

export function sumarDias(dia: Dia, dias: number): Dia {
  const [a, m, d] = dia.split('-').map(Number) as [number, number, number];
  return hoy(new Date(a, m - 1, d + dias));
}

export function diferenciaDias(desde: Dia, hasta: Dia): number {
  const [a1, m1, d1] = desde.split('-').map(Number) as [number, number, number];
  const [a2, m2, d2] = hasta.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}
