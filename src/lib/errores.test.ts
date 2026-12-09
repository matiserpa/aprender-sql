import { describe, expect, it } from 'vitest';
import { distancia, masParecido, traducirError } from './errores';

const nombres = {
  tablas: ['clientes', 'productos', 'pedidos'],
  columnas: ['nombre', 'apellido', 'precio', 'email'],
};

describe('traducción de errores de SQLite', () => {
  it('sugiere la columna más parecida', () => {
    expect(traducirError('no such column: nombr', nombres)).toMatchObject({
      codigo: 'columna',
      detalle: 'nombr',
      sugerencia: 'nombre',
    });
  });

  it('sugiere la columna aunque venga con el nombre de la tabla', () => {
    expect(traducirError('no such column: c.preco', nombres)).toMatchObject({
      codigo: 'columna',
      sugerencia: 'precio',
    });
  });

  it('sugiere la tabla más parecida', () => {
    expect(traducirError('no such table: producto', nombres)).toMatchObject({
      codigo: 'tabla',
      sugerencia: 'productos',
    });
  });

  it('no sugiere nada si no hay un nombre parecido', () => {
    expect(traducirError('no such table: facturas', nombres).sugerencia).toBeUndefined();
  });

  it('reconoce palabras clave mal escritas', () => {
    expect(traducirError('near "SELEC": syntax error', nombres)).toMatchObject({
      codigo: 'sintaxis',
      sugerencia: 'SELECT',
    });
  });

  it('reconoce consultas incompletas', () => {
    expect(traducirError('incomplete input', nombres).codigo).toBe('incompleta');
  });

  it('guarda el mensaje original', () => {
    expect(traducirError('algo raro', nombres)).toEqual({ codigo: 'otro', original: 'algo raro' });
  });

  it('calcula la distancia de edición', () => {
    expect(distancia('nombr', 'nombre')).toBe(1);
    expect(distancia('gato', 'gato')).toBe(0);
    expect(masParecido('xyz', ['nombre'])).toBeUndefined();
  });
});
