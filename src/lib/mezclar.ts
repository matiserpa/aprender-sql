/**
 * Mezcla los índices 0..n-1 de forma estable (siempre igual para la misma semilla), para que
 * un ejercicio de ordenar bloques se vea igual al recargar. Nunca devuelve el orden correcto.
 */
export function mezclar(items: readonly string[], semilla: string): string[] {
  let h = 2166136261;
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const azar = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  if (copia.length > 1 && copia.every((b, i) => b === items[i])) copia.push(copia.shift()!);
  return copia;
}
