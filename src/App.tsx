import { useEffect, useRef } from 'react';
import { useEstado } from './estado';
import { hoy } from './lib/fecha';
import { pendientes } from './lib/repaso';
import { enlace, useRuta } from './ruta';
import { t, type Clave } from './i18n';
import type { Tema } from './lib/progreso';
import { Icono, Logo } from './componentes/Iconos';
import { Inicio } from './pantallas/Inicio';
import { Aprender } from './pantallas/Aprender';
import { Modulo } from './pantallas/Modulo';
import { Ejercicio } from './pantallas/Ejercicio';
import { Parcial } from './pantallas/Parcial';
import { Repaso } from './pantallas/Repaso';
import { Libre } from './pantallas/Libre';
import { Progreso } from './pantallas/Progreso';
import { Glosario } from './pantallas/Glosario';
import { Legal } from './pantallas/Legal';
import { NoEncontrado } from './pantallas/NoEncontrado';

const SECCIONES: { ruta: string; clave: Clave; corta?: Clave; icono: string }[] = [
  { ruta: '', clave: 'nav.inicio', icono: 'inicio' },
  { ruta: 'aprender', clave: 'nav.aprender', icono: 'aprender' },
  { ruta: 'repaso', clave: 'nav.repaso', icono: 'repaso' },
  { ruta: 'libre', clave: 'nav.libre', corta: 'nav.libreCorto', icono: 'libre' },
  { ruta: 'progreso', clave: 'nav.progreso', icono: 'progreso' },
];

/** Qué sección del menú queda marcada según la ruta. */
function seccionDe(primera: string | undefined): string {
  if (!primera) return '';
  if (['modulo', 'ejercicio', 'parcial', 'aprender'].includes(primera)) return 'aprender';
  return primera;
}

function Pantalla({ partes }: { partes: string[] }) {
  const [a, b, c] = partes;
  switch (a) {
    case undefined:
      return <Inicio />;
    case 'aprender':
      return <Aprender />;
    case 'modulo':
      return <Modulo id={b ?? ''} />;
    case 'ejercicio':
      return <Ejercicio moduloId={b ?? ''} numero={Number(c)} />;
    case 'parcial':
      return <Parcial moduloId={b ?? ''} />;
    case 'repaso':
      return <Repaso />;
    case 'libre':
      return <Libre />;
    case 'progreso':
      return <Progreso />;
    case 'glosario':
      return <Glosario />;
    case 'legal':
      return <Legal />;
    default:
      return <NoEncontrado />;
  }
}

function SelectorTema({ lugar }: { lugar: string }) {
  const { progreso, cambiarTema } = useEstado();
  const opciones: { valor: Tema; clave: Clave }[] = [
    { valor: 'auto', clave: 'tema.auto' },
    { valor: 'claro', clave: 'tema.claro' },
    { valor: 'oscuro', clave: 'tema.oscuro' },
  ];
  return (
    <fieldset className="tema">
      <legend className="sr">{t('tema.etiqueta')}</legend>
      {opciones.map((o) => (
        <label key={o.valor} className="tema-opcion">
          <input
            type="radio"
            name={`tema-${lugar}`}
            value={o.valor}
            checked={progreso.tema === o.valor}
            onChange={() => cambiarTema(o.valor)}
            data-testid={`tema-${o.valor}-${lugar}`}
          />
          <span>{t(o.clave)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function App() {
  const partes = useRuta();
  const { progreso } = useEstado();
  const actual = seccionDe(partes[0]);
  const repasos = pendientes(progreso.repaso, hoy()).length;
  const principal = useRef<HTMLElement>(null);
  const clave = partes.join('/');

  // Al cambiar de pantalla: arriba de todo y el foco en el contenido (lectores de pantalla).
  useEffect(() => {
    window.scrollTo(0, 0);
    principal.current?.focus({ preventScroll: true });
  }, [clave]);

  const enlaces = (corto: boolean) =>
    SECCIONES.map((s) => (
      <a key={s.ruta} href={enlace(s.ruta)} aria-current={actual === s.ruta ? 'page' : undefined}>
        <Icono nombre={s.icono} />
        <span>{t(corto && s.corta ? s.corta : s.clave)}</span>
        {s.ruta === 'repaso' && repasos > 0 && (
          <span className="globo" aria-label={`(${repasos})`}>
            {repasos}
          </span>
        )}
      </a>
    ));

  return (
    <>
      <a
        className="saltar"
        href="#contenido"
        onClick={(e) => (e.preventDefault(), principal.current?.focus())}
      >
        {t('app.saltar')}
      </a>
      <header className="barra">
        <a href={enlace()} aria-label={`${t('app.nombre')}, ${t('nav.inicio').toLowerCase()}`}>
          <Logo />
        </a>
        <a className="barra-enlace" href={enlace('glosario')}>
          <Icono nombre="glosario" /> <span>{t('nav.glosario')}</span>
        </a>
      </header>
      <aside className="lateral">
        <a href={enlace()} aria-label={`${t('app.nombre')}, ${t('nav.inicio').toLowerCase()}`}>
          <Logo />
        </a>
        <nav className="menu" aria-label={t('nav.principal')}>
          {enlaces(false)}
          <a href={enlace('glosario')} aria-current={actual === 'glosario' ? 'page' : undefined}>
            <Icono nombre="glosario" />
            <span>{t('nav.glosario')}</span>
          </a>
        </nav>
        <div className="lateral-pie pila-16">
          <SelectorTema lugar="lateral" />
          <a className="ayuda" href={enlace('legal')}>
            {t('nav.legal')}
          </a>
        </div>
      </aside>
      <main id="contenido" ref={principal} tabIndex={-1}>
        <Pantalla partes={partes} />
        <footer className="pie">
          <div className="pie-tema">
            <SelectorTema lugar="pie" />
          </div>
          <p>
            {t('pie.proyecto')} · {t('pie.datos')} · <a href={enlace('legal')}>{t('nav.legal')}</a>
          </p>
        </footer>
      </main>
      <nav className="pestanas" aria-label={t('nav.principal')}>
        {enlaces(true)}
      </nav>
    </>
  );
}
