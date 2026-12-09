import { describe, expect, it } from 'vitest';
import { compararFilas, corregir, normalizar } from './corrector';
import type { Resultado, Valor } from './motor';

const r = (columnas: string[], filas: Valor[][]): Resultado => ({ columnas, filas });
const esperado = r(
  ['nombre', 'precio'],
  [
    ['Mouse', 32],
    ['Cable', 9.5],
  ],
);

describe('corrector por resultado', () => {
  it('aprueba un resultado idéntico', () => {
    expect(corregir(esperado, esperado)).toEqual({ correcto: true });
  });

  it('acepta filas en otro orden cuando el orden no importa', () => {
    const usuario = r(
      ['nombre', 'precio'],
      [
        ['Cable', 9.5],
        ['Mouse', 32],
      ],
    );
    expect(corregir(usuario, esperado).correcto).toBe(true);
  });

  it('rechaza filas en otro orden cuando el orden importa', () => {
    const usuario = r(
      ['nombre', 'precio'],
      [
        ['Cable', 9.5],
        ['Mouse', 32],
      ],
    );
    expect(corregir(usuario, esperado, { ordenImporta: true })).toEqual({
      correcto: false,
      motivo: 'orden',
    });
  });

  it('ignora los nombres de columna salvo que el ejercicio pida alias', () => {
    const usuario = r(
      ['producto', 'p'],
      [
        ['Mouse', 32],
        ['Cable', 9.5],
      ],
    );
    expect(corregir(usuario, esperado).correcto).toBe(true);
    expect(corregir(usuario, esperado, { nombresImportan: true })).toMatchObject({
      correcto: false,
      motivo: 'nombres',
    });
  });

  it('compara nombres sin importar mayúsculas', () => {
    const usuario = r(['NOMBRE', 'Precio'], esperado.filas);
    expect(corregir(usuario, esperado, { nombresImportan: true }).correcto).toBe(true);
  });

  it('avisa cuando sobran o faltan columnas', () => {
    const usuario = r(['nombre'], [['Mouse'], ['Cable']]);
    expect(corregir(usuario, esperado)).toEqual({
      correcto: false,
      motivo: 'columnas',
      tiene: 1,
      esperadas: 2,
    });
  });

  it('detecta columnas correctas en otro orden', () => {
    const usuario = r(
      ['precio', 'nombre'],
      [
        [32, 'Mouse'],
        [9.5, 'Cable'],
      ],
    );
    expect(corregir(usuario, esperado)).toMatchObject({
      correcto: false,
      motivo: 'orden-columnas',
    });
  });

  it('avisa cuando la cantidad de filas no coincide', () => {
    const usuario = r(['nombre', 'precio'], [['Mouse', 32]]);
    expect(corregir(usuario, esperado)).toEqual({
      correcto: false,
      motivo: 'filas',
      tiene: 1,
      esperadas: 2,
    });
  });

  it('avisa cuando los valores no coinciden', () => {
    const usuario = r(
      ['nombre', 'precio'],
      [
        ['Mouse', 33],
        ['Cable', 9.5],
      ],
    );
    expect(corregir(usuario, esperado)).toEqual({ correcto: false, motivo: 'valores' });
  });

  it('considera iguales 5 y 5.0, y tolera errores de redondeo', () => {
    expect(normalizar(5)).toBe(normalizar(5.0));
    expect(normalizar(0.1 + 0.2)).toBe(normalizar(0.3));
  });

  it('distingue NULL de texto vacío y de cero', () => {
    expect(normalizar(null)).not.toBe(normalizar(''));
    expect(normalizar(null)).not.toBe(normalizar(0));
  });

  it('respeta filas repetidas: dos iguales no valen como una', () => {
    const conRepetidos = r(['x'], [[1], [1], [2]]);
    const sinRepetidos = r(['x'], [[1], [2], [2]]);
    expect(corregir(sinRepetidos, conRepetidos).correcto).toBe(false);
  });

  it('pide un SELECT cuando la consulta no devolvió tabla', () => {
    expect(corregir(null, esperado)).toEqual({ correcto: false, motivo: 'sin-resultado' });
  });
});

describe('compararFilas', () => {
  it('marca las filas que sobran y las que faltan, sin importar el orden', () => {
    const c = compararFilas(r(['id'], [[3], [1], [9]]), r(['id'], [[1], [2], [3]]));
    expect(c).toEqual({
      usuario: [null, null, 'sobra'],
      esperado: [null, 'falta', null],
      sobran: 1,
      faltan: 1,
    });
  });

  it('cuenta los duplicados una vez cada uno', () => {
    const c = compararFilas(r(['x'], [['a'], ['a']]), r(['x'], [['a']]));
    expect(c?.usuario).toEqual([null, 'sobra']);
    expect(c?.faltan).toBe(0);
  });

  it('tolera columnas en otro orden si los nombres coinciden', () => {
    const c = compararFilas(r(['b', 'a'], [[2, 1]]), r(['a', 'b'], [[1, 2]]));
    expect(c?.sobran).toBe(0);
  });

  it('no compara si la cantidad de columnas es distinta', () => {
    expect(compararFilas(r(['a', 'b'], [[1, 2]]), r(['a'], [[1]]))).toBeNull();
  });
});
