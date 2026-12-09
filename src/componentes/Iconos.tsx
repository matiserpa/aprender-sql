import { t } from '../i18n';

/** Íconos de trazo simple (24 px). Decorativos: siempre van con texto al lado. */
const trazos: Record<string, string> = {
  inicio: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  aprender: 'M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-4a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h4z',
  repaso: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
  libre: 'M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12',
  progreso: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  glosario: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  candado: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  check: 'M4 12l5 5L20 6',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  fuego: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z',
  sol: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  luna: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  carpeta: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  archivo: 'M7 3h7l5 5v13H7zM14 3v5h5',
  base: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  play: 'M7 4l13 8-13 8z',
  terminal: 'M4 5h16v14H4zM8 10l3 2-3 2M13 15h4',
  tarea: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h4',
  pasos: 'M4 6h4M4 12h8M4 18h12M18 4v4M16 6h4',
  trofeo:
    'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z',
  lupa: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  bombilla:
    'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
};

export function Icono({
  nombre,
  className,
}: {
  nombre: keyof typeof trazos | string;
  className?: string;
}) {
  return (
    <svg
      className={`ico ${className ?? ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d={trazos[nombre] ?? ''} />
    </svg>
  );
}

/** Logo provisorio: una tabla de 3x3 con la primera columna resaltada (lo que "seleccionas"). */
export function Logo() {
  return (
    <span className="logo">
      <svg
        className="logo-s"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="2" y="2" width="28" height="28" rx="7" className="logo-fondo" />
        <rect x="7" y="8" width="6" height="16" rx="2" className="logo-col" />
        <path d="M16 10h9M16 16h9M16 22h9" className="logo-filas" />
      </svg>
      <span>{t('app.nombre')}</span>
    </span>
  );
}
