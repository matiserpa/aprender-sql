import type { Curso } from '../tipos';
import { tienda } from './bases/tienda';
import { eventos } from './bases/eventos';
import { bugs } from './bases/bugs';
import { fuentes } from './fuentes';
import { glosario } from './glosario';
import { m1 } from './modulos/m1';
import { m2 } from './modulos/m2';
import { m3 } from './modulos/m3';
import { m4 } from './modulos/m4';
import { proximos } from './modulos/proximos';

/** Curso en español neutro (trato de tú). Para sumar otro idioma, se copia esta carpeta. */
export const curso: Curso = {
  modulos: [m1, m2, m3, m4, ...proximos],
  bases: { tienda, eventos, bugs },
  fuentes,
  glosario,
};
