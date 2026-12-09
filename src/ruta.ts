import { useEffect, useState } from 'react';

/** Rutas con # (funcionan en cualquier hosting estático, sin configurar el servidor). */
export function useRuta(): string[] {
  const leer = () =>
    decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
  const [partes, setPartes] = useState(leer);
  useEffect(() => {
    const alCambiar = () => setPartes(leer());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);
  return partes;
}

export const enlace = (...partes: (string | number)[]) => `#/${partes.join('/')}`;

export function ir(...partes: (string | number)[]): void {
  window.location.hash = enlace(...partes);
}
