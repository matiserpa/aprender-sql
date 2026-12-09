import type { Curso } from '../tipos';
import { tienda } from './bases/tienda';
import { eventos } from './bases/eventos';
import { bugs } from './bases/bugs';
import { fuentes } from './fuentes';
import { glosario } from './glosario';
import { m1 } from './modulos/m1';
import { proximos } from './modulos/proximos';

/** Curso en español neutro (trato de tú). Para sumar otro idioma, se copia esta carpeta. */
export const curso: Curso = {
  modulos: [m1, ...proximos],
  bases: { tienda, eventos, bugs },
  fuentes,
  glosario,
};
