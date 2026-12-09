import { useEstado } from '../estado';
import { ejercicioAbierto, moduloAbierto } from '../lib/avance';
import { ModuloCerrado } from '../componentes/ModuloCerrado';
import { enlace } from '../ruta';
import { t } from '../i18n';
import { EjercicioVista } from '../componentes/EjercicioVista';
import { Icono } from '../componentes/Iconos';
import { archivoEjercicio } from '../lib/archivos';
import { NoEncontrado } from './NoEncontrado';

export function Ejercicio({ moduloId, numero }: { moduloId: string; numero: number }) {
  const { curso, progreso, registrarEjercicio } = useEstado();
  const modulo = curso.modulos.find((m) => m.id === moduloId);
  const indice = numero - 1;
  const ejercicio = modulo?.ejercicios[indice];
  if (!modulo || !ejercicio) return <NoEncontrado texto={t('ej.noEncontrado')} />;
  if (!moduloAbierto(progreso, curso.modulos, curso.modulos.indexOf(modulo)))
    return <ModuloCerrado modulo={modulo} />;
  if (!ejercicioAbierto(progreso, modulo, indice)) {
    return (
      <div className="pila">
        <h1>{ejercicio.titulo}</h1>
        <p className="destacado">{t('ej.bloqueado')}</p>
        <div className="acciones">
          <a className="boton boton-principal" href={enlace('modulo', modulo.id)}>
            {t('ej.volverModulo')}
          </a>
        </div>
      </div>
    );
  }
  const total = modulo.ejercicios.length;
  const esUltimo = numero === total;

  return (
    <EjercicioVista
      key={ejercicio.id}
      ejercicio={ejercicio}
      archivo={archivoEjercicio(ejercicio, indice)}
      encabezado={
        <div className="pila-8">
          <p className="comentario">{t('ej.ejercicio', { n: numero, total })}</p>
          <h1 className="h2">{ejercicio.titulo}</h1>
          <div
            className="barra-avance"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={numero}
            aria-label={t('ej.ejercicio', { n: numero, total })}
          >
            <span style={{ width: `${(numero / total) * 100}%` }} />
          </div>
        </div>
      }
      textoCorrecto={(vio) => (vio ? t('ej.correctoConSolucion') : undefined)}
      alCorregir={(correcto, d) =>
        registrarEjercicio(ejercicio.id, {
          resuelto: correcto,
          pistas: d.pistas,
          vioSolucion: d.vioSolucion,
          fallo: d.huboFallo,
        })
      }
      pie={
        <div className="acciones">
          <a
            className="boton boton-principal"
            href={
              esUltimo ? enlace('parcial', modulo.id) : enlace('ejercicio', modulo.id, numero + 1)
            }
            data-testid="siguiente"
          >
            {esUltimo ? t('ej.irParcial') : t('ej.siguiente')} <Icono nombre="flecha" />
          </a>
        </div>
      }
    />
  );
}
