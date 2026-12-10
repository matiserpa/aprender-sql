import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useEstado } from './estado';
import { hoy } from './lib/fecha';
import { pendientes } from './lib/repaso';
import { rachaVigente, type Tema } from './lib/progreso';
import {
  ejercicioAbierto,
  ejercicioResuelto,
  moduloAbierto,
  parcialAbierto,
  parcialAprobado,
} from './lib/avance';
import { archivoEjercicio, carpetaModulo, slug } from './lib/archivos';
import { enlace, useRuta } from './ruta';
import { medirPagina } from './lib/medicion';
import { t, type Clave } from './i18n';
import { Icono, Logo } from './componentes/Iconos';
import { teclaMod } from './componentes/EjercicioVista';
import { Inicio } from './pantallas/Inicio';
import { Aprender } from './pantallas/Aprender';
import { Modulo } from './pantallas/Modulo';
import { Ejercicio } from './pantallas/Ejercicio';
import { Parcial } from './pantallas/Parcial';
import { Repaso } from './pantallas/Repaso';
import { Libre } from './pantallas/Libre';
import { Caso } from './pantallas/Caso';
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

const TITULO_BASE = 'Sequelo · Aprende SQL desde cero, gratis';

/** Título de la pestaña según la pantalla: ayuda a ubicarse con varias pestañas abiertas. */
function tituloDe(partes: string[], curso: ReturnType<typeof useEstado>['curso']): string {
  const [a, b, c] = partes;
  const modulo = curso.modulos.find((m) => m.id === b);
  const fijo: Record<string, Clave> = {
    aprender: 'aprender.titulo',
    repaso: 'nav.repaso',
    libre: 'nav.libre',
    progreso: 'nav.progreso',
    glosario: 'nav.glosario',
    legal: 'nav.legal',
  };
  let txt: string | null = null;
  if (a && fijo[a]) txt = t(fijo[a]);
  else if (a === 'modulo' && modulo)
    txt = `${t('aprender.modulo', { n: modulo.numero })}: ${modulo.titulo}`;
  else if (a === 'ejercicio' && modulo) {
    const ej = modulo.ejercicios[Number(c) - 1];
    txt = ej ? `${ej.titulo} · ${t('aprender.modulo', { n: modulo.numero })}` : null;
  } else if (a === 'parcial' && modulo) txt = t('parcial.titulo', { n: modulo.numero });
  else if (a === 'caso') txt = curso.casos.find((x) => x.id === b)?.titulo ?? t('caso.etiqueta');
  return txt ? `${txt} · Sequelo` : TITULO_BASE;
}

function seccionDe(primera: string | undefined): string {
  if (!primera) return '';
  if (['modulo', 'ejercicio', 'parcial', 'aprender'].includes(primera)) return 'aprender';
  return primera;
}

/** Las pantallas que corren consultas esperan al motor. El resto se muestra al instante. */
function ConMotor({ children }: { children: ReactNode }) {
  const { SQL } = useEstado();
  if (!SQL)
    return (
      <p className="cargando" role="status">
        {t('app.cargando')}
      </p>
    );
  return <>{children}</>;
}

function Pantalla({ partes }: { partes: string[] }) {
  const [a, b, c] = partes;
  switch (a) {
    case undefined:
      return <Inicio />;
    case 'aprender':
      return <Aprender />;
    case 'modulo':
      return (
        <ConMotor>
          <Modulo id={b ?? ''} />
        </ConMotor>
      );
    case 'ejercicio':
      return (
        <ConMotor>
          <Ejercicio moduloId={b ?? ''} numero={Number(c)} />
        </ConMotor>
      );
    case 'parcial':
      return (
        <ConMotor>
          <Parcial moduloId={b ?? ''} />
        </ConMotor>
      );
    case 'repaso':
      return (
        <ConMotor>
          <Repaso />
        </ConMotor>
      );
    case 'caso':
      return (
        <ConMotor>
          <Caso id={b ?? ''} />
        </ConMotor>
      );
    case 'libre':
      return (
        <ConMotor>
          <Libre />
        </ConMotor>
      );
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

/** Ruta tipo carpeta/archivo arriba de cada pantalla: dónde estás, como en un editor. */
function Migas({ partes }: { partes: string[] }) {
  const { curso } = useEstado();
  const [a, b, c] = partes;
  const raiz = slug(t('app.nombre'));
  const items: { texto: string; href?: string }[] = [{ texto: raiz, href: enlace() }];
  const modulo = curso.modulos.find((m) => m.id === b);
  if (a === 'aprender' || (modulo && ['modulo', 'ejercicio', 'parcial'].includes(a ?? ''))) {
    items.push({ texto: 'modulos', href: enlace('aprender') });
  }
  if (modulo && ['modulo', 'ejercicio', 'parcial'].includes(a ?? '')) {
    items.push({ texto: carpetaModulo(modulo), href: enlace('modulo', modulo.id) });
    const e = modulo.ejercicios[Number(c) - 1];
    if (a === 'ejercicio' && e) items.push({ texto: archivoEjercicio(e, Number(c) - 1) });
    if (a === 'parcial') items.push({ texto: 'parcial.sql' });
  } else if (a && a !== 'aprender') {
    const nombres: Record<string, string> = {
      repaso: 'repasar',
      libre: 'practica_libre.sql',
      progreso: 'progreso',
      glosario: 'glosario.md',
      legal: 'terminos.md',
    };
    items.push({ texto: nombres[a] ?? a });
  }
  if (items.length < 2) return null;
  return (
    <nav className="migas" aria-label="Ubicación">
      {items.map((it, i) => (
        <span key={i} style={{ display: 'contents' }}>
          {i > 0 && (
            <span className="sep" aria-hidden="true">
              /
            </span>
          )}
          {it.href && i < items.length - 1 ? (
            <a href={it.href}>{it.texto}</a>
          ) : (
            <span aria-current="location">{it.texto}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Explorador lateral: los ejercicios del módulo abierto como archivos .sql. */
function Explorador({ partes }: { partes: string[] }) {
  const { curso, progreso } = useEstado();
  const [a, b, c] = partes;
  const indice = curso.modulos.findIndex((m) => m.id === b);
  const modulo = curso.modulos[indice];
  if (!modulo || !['modulo', 'ejercicio', 'parcial'].includes(a ?? '')) return null;
  if (!moduloAbierto(progreso, curso.modulos, indice)) return null;
  return (
    <nav className="arbol" aria-label={t('aprender.modulo', { n: modulo.numero })}>
      <p className="comentario">{carpetaModulo(modulo)}</p>
      {modulo.ejercicios.map((e, i) => {
        const hecho = ejercicioResuelto(progreso, e.id);
        const abierto = ejercicioAbierto(progreso, modulo, i);
        const marca = (
          <span
            className={`marca-estado ${hecho ? 'ok' : abierto ? 'pend' : 'cerrado'}`}
            aria-hidden="true"
          >
            {hecho ? <Icono nombre="check" /> : abierto ? null : <Icono nombre="candado" />}
          </span>
        );
        const nombre = <span className="nombre">{archivoEjercicio(e, i)}</span>;
        const estado = hecho ? t('modulo.resuelto') : abierto ? '' : t('modulo.ejercicioBloqueado');
        return abierto ? (
          <a
            key={e.id}
            href={enlace('ejercicio', modulo.id, i + 1)}
            aria-current={a === 'ejercicio' && Number(c) === i + 1 ? 'page' : undefined}
            title={estado || undefined}
          >
            {marca}
            {nombre}
            {estado && <span className="sr">({estado})</span>}
          </a>
        ) : (
          <span key={e.id} className="arbol-item" aria-disabled="true">
            {marca}
            {nombre}
            <span className="sr">({estado})</span>
          </span>
        );
      })}
      {parcialAbierto(progreso, modulo) ? (
        <a href={enlace('parcial', modulo.id)} aria-current={a === 'parcial' ? 'page' : undefined}>
          <span
            className={`marca-estado ${parcialAprobado(progreso, modulo) ? 'ok' : 'pend'}`}
            aria-hidden="true"
          >
            {parcialAprobado(progreso, modulo) && <Icono nombre="check" />}
          </span>
          <span className="nombre">parcial.sql</span>
        </a>
      ) : (
        <span className="arbol-item" aria-disabled="true">
          <span className="marca-estado cerrado" aria-hidden="true">
            <Icono nombre="candado" />
          </span>
          <span className="nombre">parcial.sql</span>
          <span className="sr">({t('modulo.parcialBloqueado')})</span>
        </span>
      )}
    </nav>
  );
}

function SelectorTema({ lugar }: { lugar: string }) {
  const { progreso, cambiarTema } = useEstado();
  const opciones: { valor: Tema; clave: Clave }[] = [
    { valor: 'oscuro', clave: 'tema.oscuro' },
    { valor: 'claro', clave: 'tema.claro' },
    { valor: 'auto', clave: 'tema.auto' },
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
  const { progreso, SQL, curso } = useEstado();
  const actual = seccionDe(partes[0]);
  const dia = hoy();
  const repasos = pendientes(progreso.repaso, dia).length;
  const racha = rachaVigente(progreso, dia);
  const principal = useRef<HTMLElement>(null);
  const clave = partes.join('/');
  const version = useMemo(() => {
    if (!SQL) return '';
    const db = new SQL.Database();
    const v = db.exec('SELECT sqlite_version()')[0]?.values[0]?.[0];
    db.close();
    return String(v ?? '');
  }, [SQL]);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Si la pantalla ya puso el foco en algo propio (por ejemplo, el editor), se respeta.
    if (!principal.current?.contains(document.activeElement)) {
      principal.current?.focus({ preventScroll: true });
    }
    medirPagina(clave);
  }, [clave]);

  useEffect(() => {
    document.title = tituloDe(clave.split('/').filter(Boolean), curso);
  }, [clave, curso]);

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

  const nombreInicio = `${t('app.nombre')}, ${t('nav.inicio').toLowerCase()}`;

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
        <a href={enlace()} aria-label={nombreInicio}>
          <Logo />
        </a>
        <a className="barra-enlace" href={enlace('glosario')}>
          <Icono nombre="glosario" /> <span>{t('nav.glosario')}</span>
        </a>
      </header>
      <aside className="lateral">
        <a href={enlace()} aria-label={nombreInicio}>
          <Logo />
        </a>
        <nav className="menu" aria-label={t('nav.principal')}>
          <p className="comentario">{t('nav.titulo')}</p>
          {enlaces(false)}
          <a href={enlace('glosario')} aria-current={actual === 'glosario' ? 'page' : undefined}>
            <Icono nombre="glosario" />
            <span>{t('nav.glosario')}</span>
          </a>
        </nav>
        <Explorador partes={partes} />
        <div className="lateral-pie pila-16">
          <SelectorTema lugar="lateral" />
          <a className="ayuda" href={enlace('legal')}>
            {t('nav.legal')}
          </a>
        </div>
      </aside>
      <main id="contenido" ref={principal} tabIndex={-1}>
        <Migas partes={partes} />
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
      <div className="estado" aria-hidden="true">
        <span>
          <span className="punto" />
          {version ? t('estado.motor', { version }) : t('app.cargando')}
        </span>
        <span className="der">
          <span>{t('estado.racha', { n: racha })}</span>
          <span>{t('estado.repasos', { n: repasos })}</span>
          <span>
            <kbd>{teclaMod()}</kbd> + <kbd>Enter</kbd> {t('estado.ejecutar')}
          </span>
        </span>
      </div>
      <nav className="pestanas" aria-label={t('nav.principal')}>
        {enlaces(true)}
      </nav>
    </>
  );
}
