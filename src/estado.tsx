import { borrarBorradores } from './lib/borradores';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SqlJsStatic } from 'sql.js';
import { curso } from './contenido/es';
import type { Curso, Ejercicio, Modulo } from './contenido/tipos';
import { hoy } from './lib/fecha';
import {
  cargar,
  guardar,
  marcarActividad,
  progresoNuevo,
  type Progreso,
  type Tema,
} from './lib/progreso';
import { registrarAcierto, registrarFallo } from './lib/repaso';
import { activarMedicion, borrarCookiesMedicion, medicionActiva } from './lib/medicion';

interface Estado {
  curso: Curso;
  /** Motor SQL. Es null mientras se descarga: la app se dibuja antes, sin esperarlo. */
  SQL: SqlJsStatic | null;
  progreso: Progreso;
  /** Registra el resultado de un ejercicio de práctica. */
  registrarEjercicio: (
    id: string,
    datos: { resuelto: boolean; pistas: number; vioSolucion: boolean; fallo: boolean },
  ) => void;
  registrarParcial: (modulo: Modulo, nota: number, aprobado: boolean, fallados: string[]) => void;
  registrarRepaso: (id: string, acierto: boolean) => void;
  cambiarTema: (tema: Tema) => void;
  marcarBienvenida: () => void;
  elegirMedir: (v: 'si' | 'no') => void;
  reemplazarProgreso: (p: Progreso) => void;
  borrarProgreso: () => void;
}

const Contexto = createContext<Estado | null>(null);

export function useEstado(): Estado {
  const e = useContext(Contexto);
  if (!e) throw new Error('useEstado fuera de ProveedorEstado');
  return e;
}

/** Busca un ejercicio (de práctica o de parcial) por id en todo el curso. */
export function buscarEjercicio(
  c: Curso,
  id: string,
): { ejercicio: Ejercicio; modulo: Modulo } | null {
  for (const modulo of c.modulos) {
    const ejercicio = [...modulo.ejercicios, ...modulo.parcial].find((e) => e.id === id);
    if (ejercicio) return { ejercicio, modulo };
  }
  return null;
}

/** Para pantallas que solo se muestran con el motor listo (ver ConMotor en App). */
export function useMotor(): SqlJsStatic {
  const { SQL } = useEstado();
  if (!SQL) throw new Error('useMotor antes de que cargue el motor');
  return SQL;
}

export function ProveedorEstado({
  SQL,
  children,
}: {
  SQL: SqlJsStatic | null;
  children: ReactNode;
}) {
  const [progreso, setProgreso] = useState<Progreso>(() => cargar(window.localStorage));

  useEffect(() => {
    guardar(window.localStorage, progreso);
  }, [progreso]);

  useEffect(() => {
    if (progreso.medir === 'si') activarMedicion();
  }, [progreso.medir]);

  useEffect(() => {
    const raiz = document.documentElement;
    if (progreso.tema === 'auto') raiz.removeAttribute('data-theme');
    else raiz.setAttribute('data-theme', progreso.tema === 'oscuro' ? 'dark' : 'light');
  }, [progreso.tema]);

  const registrarEjercicio = useCallback<Estado['registrarEjercicio']>((id, d) => {
    setProgreso((p) => {
      const dia = hoy();
      const previo = p.ejercicios[id];
      let repaso = p.repaso;
      // Los pasos de un caso no van al repaso: tienen sentido dentro de la historia.
      const esCaso = id.startsWith('caso');
      if (!esCaso && d.resuelto && (d.fallo || d.vioSolucion) && !previo?.resuelto)
        repaso = registrarFallo(repaso, id, dia);
      const siguiente: Progreso = {
        ...p,
        repaso,
        ejercicios: {
          ...p.ejercicios,
          [id]: {
            resuelto: (previo?.resuelto ?? false) || d.resuelto,
            intentos: (previo?.intentos ?? 0) + 1,
            pistas: Math.max(previo?.pistas ?? 0, d.pistas),
            vioSolucion: (previo?.vioSolucion ?? false) || d.vioSolucion,
            ultimo: dia,
          },
        },
      };
      return marcarActividad(siguiente, dia);
    });
  }, []);

  const registrarParcial = useCallback<Estado['registrarParcial']>(
    (modulo, nota, aprobado, fallados) => {
      setProgreso((p) => {
        const dia = hoy();
        const previo = p.parciales[modulo.id];
        let repaso = p.repaso;
        for (const id of fallados) repaso = registrarFallo(repaso, id, dia);
        return marcarActividad(
          {
            ...p,
            repaso,
            parciales: {
              ...p.parciales,
              [modulo.id]: {
                nota,
                mejor: Math.max(previo?.mejor ?? 0, nota),
                aprobado: (previo?.aprobado ?? false) || aprobado,
                fecha: dia,
              },
            },
          },
          dia,
        );
      });
    },
    [],
  );

  const registrarRepaso = useCallback<Estado['registrarRepaso']>((id, acierto) => {
    setProgreso((p) => {
      const dia = hoy();
      const repaso = acierto
        ? registrarAcierto(p.repaso, id, dia)
        : registrarFallo(p.repaso, id, dia);
      return marcarActividad({ ...p, repaso }, dia);
    });
  }, []);

  const valor = useMemo<Estado>(
    () => ({
      curso,
      SQL,
      progreso,
      registrarEjercicio,
      registrarParcial,
      registrarRepaso,
      cambiarTema: (tema) => setProgreso((p) => ({ ...p, tema })),
      marcarBienvenida: () => setProgreso((p) => ({ ...p, bienvenidaVista: true })),
      elegirMedir: (v) => {
        if (v === 'no') {
          borrarCookiesMedicion();
          // Los scripts ya cargados no se apagan: se guarda la elección y se recarga sin ellos.
          if (medicionActiva()) {
            guardar(window.localStorage, { ...progreso, medir: 'no' });
            window.location.reload();
            return;
          }
        }
        setProgreso((p) => ({ ...p, medir: v }));
      },
      reemplazarProgreso: (nuevo) => setProgreso(nuevo),
      borrarProgreso: () => {
        borrarBorradores();
        setProgreso((p) => ({
          ...progresoNuevo(),
          tema: p.tema,
          bienvenidaVista: true,
          medir: p.medir,
        }));
      },
    }),
    [SQL, progreso, registrarEjercicio, registrarParcial, registrarRepaso],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
