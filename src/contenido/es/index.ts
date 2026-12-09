import type { Curso } from '../tipos';
import { tienda } from './bases/tienda';
import { eventos } from './bases/eventos';
import { bugs } from './bases/bugs';
import { torneo } from './bases/torneo';
import { coworking } from './bases/coworking';
import { casos } from './casos';
import { fuentes } from './fuentes';
import { glosario } from './glosario';
import { m1 } from './modulos/m1';
import { m2 } from './modulos/m2';
import { m3 } from './modulos/m3';
import { m4 } from './modulos/m4';
import { m5 } from './modulos/m5';
import { m6 } from './modulos/m6';
import { m7 } from './modulos/m7';
import { m8 } from './modulos/m8';
import { m9 } from './modulos/m9';
import { m10 } from './modulos/m10';

/** Curso en español neutro (trato de tú). Para sumar otro idioma, se copia esta carpeta. */
export const curso: Curso = {
  modulos: [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10],
  casos,
  bases: { tienda, eventos, bugs, torneo, coworking },
  fuentes,
  glosario,
};
