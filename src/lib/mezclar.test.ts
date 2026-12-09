import { describe, expect, it } from 'vitest';
import { mezclar } from './mezclar';

describe('mezclar', () => {
  const bloques = ['SELECT nombre', 'FROM productos', 'WHERE precio > 50', 'ORDER BY precio'];

  it('es estable para la misma semilla', () => {
    expect(mezclar(bloques, 'm2-e05')).toEqual(mezclar(bloques, 'm2-e05'));
  });

  it('conserva los mismos bloques', () => {
    expect([...mezclar(bloques, 'x')].sort()).toEqual([...bloques].sort());
  });

  it('nunca deja el orden correcto', () => {
    for (let i = 0; i < 200; i++) expect(mezclar(bloques, `s${i}`)).not.toEqual(bloques);
    expect(mezclar(['A', 'B'], 'cualquiera')).toEqual(['B', 'A']);
  });
});
