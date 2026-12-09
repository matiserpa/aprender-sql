import { useEffect, useRef, useState } from 'react';
import { hoy } from '../lib/fecha';
import { t } from '../i18n';
import { Icono } from './Iconos';

const ANCHO = 1200;
const ALTO = 627;
const SITIO = 'sql.impulsocreativo.com.ar';

/** Dibuja la tarjeta "Completé Sequelo" en un canvas. Todo pasa en el navegador. */
function dibujar(c: HTMLCanvasElement, nombre: string, modulos: number) {
  const x = c.getContext('2d');
  if (!x) return;
  const mono = '"JetBrains Mono", ui-monospace, monospace';
  const lectura = '"Atkinson Hyperlegible Next", system-ui, sans-serif';
  x.fillStyle = '#0d1117';
  x.fillRect(0, 0, ANCHO, ALTO);
  // Grilla de puntos, como el lienzo del diagrama.
  x.fillStyle = 'rgba(154,164,178,0.18)';
  for (let i = 24; i < ANCHO; i += 24) for (let j = 24; j < ALTO; j += 24) x.fillRect(i, j, 2, 2);
  // Borde de acento arriba.
  x.fillStyle = '#4fd1a5';
  x.fillRect(0, 0, ANCHO, 10);
  // Logo: la tabla con la primera columna resaltada.
  const lx = 80;
  const ly = 80;
  x.fillStyle = '#4fd1a5';
  x.beginPath();
  x.roundRect(lx, ly, 72, 72, 18);
  x.fill();
  x.fillStyle = '#0d1117';
  x.beginPath();
  x.roundRect(lx + 13, ly + 16, 15, 40, 5);
  x.fill();
  x.fillRect(lx + 36, ly + 21, 23, 5);
  x.fillRect(lx + 36, ly + 34, 23, 5);
  x.fillRect(lx + 36, ly + 47, 23, 5);
  x.fillStyle = '#e6e9ef';
  x.font = `700 40px ${mono}`;
  x.fillText('Sequelo', lx + 96, ly + 50);
  // Título.
  x.fillStyle = '#7d8896';
  x.font = `400 26px ${mono}`;
  x.fillText('-- curso de SQL desde cero', 80, 250);
  x.fillStyle = '#e6e9ef';
  x.font = `700 64px ${mono}`;
  x.fillText(t('tarjeta.titulo'), 80, 330);
  x.font = `400 30px ${lectura}`;
  x.fillStyle = '#c9d1d9';
  const quien = nombre.trim().slice(0, 40);
  x.fillText(
    quien
      ? t('tarjeta.lineaNombre', { nombre: quien, n: modulos })
      : t('tarjeta.linea', { n: modulos }),
    80,
    390,
  );
  // Consulta de cierre, con colores del editor.
  x.font = `400 26px ${mono}`;
  const partes: [string, string][] = [
    ['#79c0ff', 'SELECT '],
    ['#e6e9ef', 'habilidad '],
    ['#79c0ff', 'FROM '],
    ['#e6e9ef', 'yo '],
    ['#79c0ff', 'WHERE '],
    ['#e6e9ef', 'sql = '],
    ['#a5d6a7', "'aprendido'"],
    ['#e6e9ef', ';'],
  ];
  let px = 80;
  for (const [color, txt] of partes) {
    x.fillStyle = color;
    x.fillText(txt, px, 460);
    px += x.measureText(txt).width;
  }
  // Pie: sitio, fecha y la aclaración legal.
  x.fillStyle = '#4fd1a5';
  x.font = `700 24px ${mono}`;
  x.fillText(SITIO, 80, 545);
  x.fillStyle = '#9aa4b2';
  x.font = `400 22px ${lectura}`;
  x.fillText(`${hoy()} · ${t('tarjeta.aclaracion')}`, 80, 580);
}

export function TarjetaCurso({ terminado, modulos }: { terminado: boolean; modulos: number }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    if (!terminado || !lienzo.current) return;
    const c = lienzo.current;
    dibujar(c, nombre, modulos);
    // Cuando las fuentes terminan de cargar, se redibuja con la tipografía correcta.
    void document.fonts?.ready.then(() => dibujar(c, nombre, modulos));
  }, [terminado, nombre, modulos]);

  const descargar = () => {
    const c = lienzo.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `sequelo-completado-${hoy()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <section className="panel tarjeta-curso" aria-labelledby="tc-tit" data-testid="tarjeta-curso">
      <header className="panel-cab">
        <h2 className="titulo" id="tc-tit" style={{ font: 'inherit' }}>
          <Icono nombre="trofeo" /> {t('tarjeta.seccion')}
        </h2>
      </header>
      <div className="panel-cuerpo pila-16">
        {terminado ? (
          <>
            <p>{t('tarjeta.texto')}</p>
            <div className="campo">
              <label htmlFor="tc-nombre">{t('tarjeta.nombre')}</label>
              <input
                id="tc-nombre"
                type="text"
                maxLength={40}
                autoComplete="off"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              <p className="ayuda">{t('tarjeta.nombreAyuda')}</p>
            </div>
            <canvas
              ref={lienzo}
              width={ANCHO}
              height={ALTO}
              className="tarjeta-lienzo"
              role="img"
              aria-label={t('tarjeta.alt')}
              data-testid="tarjeta-lienzo"
            />
            <div className="acciones">
              <button type="button" className="boton boton-principal" onClick={descargar}>
                {t('tarjeta.descargar')}
              </button>
              <a
                className="boton boton-secundario"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://${SITIO}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('tarjeta.linkedin')} ↗
              </a>
            </div>
            <p className="ayuda">{t('tarjeta.aclaracionLarga')}</p>
          </>
        ) : (
          <div className="tarjeta-cerrada" data-testid="tarjeta-cerrada">
            <Icono nombre="candado" />
            <p>{t('tarjeta.cerrada')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
