/**
 * Medición de uso con Google Analytics 4 y Microsoft Clarity, SOLO si la persona la acepta.
 * Mismo criterio que Pontexo: nada se carga antes de aceptar, Aceptar y Rechazar al mismo nivel,
 * y se puede cambiar de opinión desde Términos y privacidad.
 *
 * Solo funciona en el dominio publicado: en localhost, en las vistas previas y en las pruebas
 * no se mide (así no se ensucian los datos reales).
 */

export const MEDIR = {
  ga4: 'G-H3LB2PET2C',
  clarity: 'zqihjbpxgh',
  dominio: 'sql.impulsocreativo.com.ar',
} as const;

export type EleccionMedir = 'si' | 'no' | null;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    /** Solo para pruebas automáticas: muestra el aviso sin cargar scripts externos. */
    __SEQUELO_MEDIR_PRUEBA__?: boolean;
  }
}

const enPrueba = () => window.__SEQUELO_MEDIR_PRUEBA__ === true;

/** El aviso se muestra solo donde se puede medir de verdad (o en pruebas). */
export const medicionDisponible = (): boolean =>
  enPrueba() || window.location.hostname === MEDIR.dominio;

let activa = false;

function cargarScript(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Carga GA4 y Clarity. No hace nada si ya se cargaron o si no corresponde medir. */
export function activarMedicion(): void {
  if (activa || !medicionDisponible()) return;
  activa = true;
  if (enPrueba()) return;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag necesita el objeto arguments tal cual.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', MEDIR.ga4, { send_page_view: false });
  cargarScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEDIR.ga4)}`);
  medirPagina(window.location.hash.replace(/^#\/?/, ''));

  const c = function (...args: unknown[]) {
    (c.q = c.q ?? []).push(args);
  } as NonNullable<Window['clarity']>;
  window.clarity = window.clarity ?? c;
  cargarScript(`https://www.clarity.ms/tag/${encodeURIComponent(MEDIR.clarity)}`);
}

/** Registra la pantalla actual. Las rutas usan #, así que hay que avisarle a GA4 a mano. */
export function medirPagina(ruta: string): void {
  if (!activa || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: `${window.location.origin}/${ruta}`,
  });
}

/** Borra las cookies de GA4 y Clarity de este dominio. */
export function borrarCookiesMedicion(): void {
  const dominio = window.location.hostname;
  for (const par of document.cookie.split(';')) {
    const nombre = par.split('=')[0]?.trim() ?? '';
    if (!/^(_ga|_clck|_clsk|_cltk|CLID|MUID)/.test(nombre)) continue;
    for (const d of [dominio, `.${dominio}`, '']) {
      document.cookie = `${nombre}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
    }
  }
}

/** Para saber si hay que recargar al rechazar: los scripts ya cargados no se pueden apagar. */
export const medicionActiva = () => activa;
