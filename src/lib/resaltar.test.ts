import { describe, expect, it } from 'vitest';
import { resaltar } from './resaltar';

describe('resaltar', () => {
  it('marca palabras clave, números, textos y comentarios', () => {
    const r = resaltar("-- hola\nSELECT nombre FROM t WHERE precio > 50 AND marca = 'X';");
    expect(r[0]).toEqual({ tipo: 'c', texto: '-- hola' });
    expect(r.filter((x) => x.tipo === 'k').map((x) => x.texto)).toEqual([
      'SELECT',
      'FROM',
      'WHERE',
      'AND',
    ]);
    expect(r.find((x) => x.tipo === 'n')?.texto).toBe('50');
    expect(r.find((x) => x.tipo === 's')?.texto).toBe("'X'");
  });
  it('no pierde ningún carácter', () => {
    const sql = 'SELECT a,b\n  FROM x -- fin\nLIMIT 3;';
    expect(
      resaltar(sql)
        .map((x) => x.texto)
        .join(''),
    ).toBe(sql);
  });
});
