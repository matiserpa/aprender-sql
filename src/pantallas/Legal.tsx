import { enlace } from '../ruta';

/**
 * Términos y privacidad con el mismo criterio que Pontexo: un proyecto de Impulso Creativo,
 * responsable Matias Serpa Curutchet como persona humana. El texto legal queda en español.
 */
const LEGAL = {
  responsable: 'Matias Serpa Curutchet',
  proyecto: 'Impulso Creativo',
  domicilio: 'la Ciudad Autónoma de Buenos Aires, República Argentina',
  actualizado: '9 de diciembre de 2026',
};

export function Legal() {
  return (
    <div className="pila legal">
      <div className="pila-16">
        <h1>Términos de uso y privacidad</h1>
        <p className="ayuda">Última actualización: {LEGAL.actualizado}.</p>
      </div>
      <section className="pila-16">
        <h2 className="h3">Quién está detrás</h2>
        <p>
          Sequelo es un proyecto gratuito de {LEGAL.proyecto}. El responsable es{' '}
          <strong>{LEGAL.responsable}</strong>, con domicilio en {LEGAL.domicilio}. El domicilio
          completo se informa a pedido. Contacto: el formulario de{' '}
          <a href="https://impulsocreativo.com.ar" target="_blank" rel="noopener noreferrer">
            impulsocreativo.com.ar
          </a>
          .
        </p>
      </section>
      <section className="pila-16">
        <h2 className="h3">Qué datos guardamos</h2>
        <p>
          Ninguno en servidores. No hay cuentas, ni cookies, ni publicidad, ni herramientas de
          medición. Tu avance se guarda solo en este navegador (almacenamiento local) y nunca sale
          de tu equipo, salvo que tú descargues el archivo de progreso.
        </p>
        <p>
          Las consultas SQL se ejecutan en tu navegador con SQLite (sql.js). Las bases de práctica y
          todos sus datos son inventados.
        </p>
      </section>
      <section className="pila-16">
        <h2 className="h3">Uso del contenido</h2>
        <p>
          El contenido es educativo y se ofrece tal cual, sin garantía. Cada módulo cita la
          documentación oficial que lo respalda. Sequelo no está afiliado a SQLite, PostgreSQL ni a
          sus organizaciones.
        </p>
      </section>
      <section className="pila-16">
        <h2 className="h3">Borrar tu avance</h2>
        <p>
          Puedes borrar todo lo guardado en este navegador cuando quieras, desde{' '}
          <a href={enlace('progreso')}>Tu progreso</a>.
        </p>
      </section>
    </div>
  );
}
