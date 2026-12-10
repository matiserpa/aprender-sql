import { useEstado } from '../estado';
import { medicionDisponible } from '../lib/medicion';
import { enlace } from '../ruta';

/**
 * Términos y privacidad con el mismo criterio que Pontexo: un proyecto de Impulso Creativo,
 * responsable Matias Serpa Curutchet como persona humana. El texto legal queda en español.
 * Regla: cada vez que la app trate datos de una forma nueva, este texto se revisa y se actualiza.
 */
const LEGAL = {
  responsable: 'Matias Serpa Curutchet',
  proyecto: 'Impulso Creativo',
  domicilio: 'la Ciudad Autónoma de Buenos Aires, República Argentina',
  actualizado: '9 de diciembre de 2026',
};

export function Legal() {
  const { progreso, elegirMedir } = useEstado();
  const eleccion =
    progreso.medir === 'si' ? 'aceptar' : progreso.medir === 'no' ? 'rechazar' : 'todavía nada';

  return (
    <div className="pila legal">
      <div className="pila-16">
        <h1>Términos de uso y privacidad</h1>
        <p className="ayuda">Última actualización: {LEGAL.actualizado}.</p>
      </div>

      <section className="pila-16" aria-labelledby="l-resp">
        <h2 className="h3" id="l-resp">
          Quién es responsable
        </h2>
        <p>
          Sequelo es un proyecto gratuito de {LEGAL.proyecto}. El responsable es{' '}
          <strong>{LEGAL.responsable}</strong>, con domicilio en {LEGAL.domicilio}. El domicilio
          completo se informa a pedido.
        </p>
        <p>
          Para consultas, reclamos o para ejercer tus derechos, escribe a través del formulario de{' '}
          <a href="https://impulsocreativo.com.ar" target="_blank" rel="noopener noreferrer">
            impulsocreativo.com.ar
          </a>
          .
        </p>
      </section>

      <section className="pila-16" aria-labelledby="l-terminos">
        <h2 className="h3" id="l-terminos">
          Términos de uso
        </h2>
        <p>
          <strong>Qué es Sequelo.</strong> Una herramienta gratuita para aprender y practicar SQL.
          No es educación formal: no otorga títulos ni certificaciones, y las notas de los parciales
          son una guía para orientarte.
        </p>
        <p>
          <strong>Insignias y tarjeta.</strong> Las insignias de Progreso y la tarjeta "Completé
          Sequelo" son marcas de tu práctica, no títulos ni certificaciones. Nadie verifica quién
          hizo los ejercicios. La tarjeta se dibuja en tu navegador: el nombre que escribas solo
          aparece en la imagen, no se guarda ni se envía.
        </p>
        <p>
          <strong>Sin promesas de resultados.</strong> Sequelo te ayuda a practicar, pero no
          garantiza un nivel, una certificación ni un empleo.
        </p>
        <p>
          <strong>Contenido.</strong> Las explicaciones y los ejercicios fueron escritos para
          Sequelo. Puedes usarlos para estudiar. No está permitido copiarlos para venderlos ni
          publicarlos como propios sin autorización. Las bases de práctica y todos sus datos son
          inventados.
        </p>
        <p>
          <strong>Fuentes y marcas de terceros.</strong> Cada módulo cita la documentación oficial
          de SQLite y PostgreSQL. Sus nombres y marcas pertenecen a sus titulares. Sequelo no está
          afiliado a ellos ni cuenta con su aval.
        </p>
        <p>
          <strong>Errores y disponibilidad.</strong> Revisamos el contenido con cuidado, pero puede
          tener errores. Si encuentras uno, avísanos. El servicio puede cambiar o interrumpirse para
          mejorarlo. Hoy es gratis; si alguna vez se suma una opción paga, se avisará antes y será
          opcional.
        </p>
        <p>
          <strong>Ley aplicable.</strong> Se aplica la ley de la República Argentina, incluidas las
          normas de defensa del consumidor.
        </p>
      </section>

      <section className="pila-16" aria-labelledby="l-privacidad">
        <h2 className="h3" id="l-privacidad">
          Política de privacidad
        </h2>
        <p>
          <strong>No pedimos datos personales.</strong> No hace falta registrarse. No pedimos
          nombre, correo ni edad.
        </p>
        <p>
          <strong>Tu avance queda en tu dispositivo.</strong> Los ejercicios resueltos, las notas,
          la racha, tus preferencias y lo último que escribiste en cada editor se guardan en el
          almacenamiento local de este navegador. No se envían a ningún servidor de Sequelo. Las
          consultas SQL se ejecutan en tu navegador con SQLite.
        </p>
        <p>
          <strong>Alojamiento.</strong> El sitio se sirve desde Cloudflare, que, como cualquier
          servidor, recibe datos técnicos de la conexión, como la dirección IP, para entregar la
          página y protegerla de ataques. Las fuentes tipográficas están alojadas en el propio
          sitio.
        </p>
        {medicionDisponible() ? (
          <>
            <p>
              <strong>Medición de uso (opcional).</strong> Solo si dices que sí en la bienvenida o
              en esta página, usamos Google Analytics 4 (Google) y Microsoft Clarity (Microsoft)
              para saber qué pantallas se usan y dónde cuesta avanzar. Si dices que no, no se
              cargan. No se usan para publicidad. Funcionan en Estados Unidos, con sus propias
              políticas. Hoy elegiste: <strong>{eleccion}</strong>.
            </p>
            <p>
              <strong>Qué mide Google Analytics.</strong> Las pantallas que abres (por ejemplo, el
              número de módulo y de ejercicio), cuánto bajas en cada pantalla y los clics en enlaces
              que salen del sitio. Además, datos técnicos de la visita: tipo de dispositivo,
              navegador, idioma y país o ciudad aproximados. Guarda las cookies <code>_ga</code> y{' '}
              <code>_ga_…</code> para reconocer tu navegador en otra visita. No recibe tus consultas
              SQL ni tus respuestas.
            </p>
            <p>
              <strong>Qué mide Microsoft Clarity.</strong> Cómo se usa cada pantalla: clics,
              desplazamiento y una grabación anónima de la sesión para ver dónde cuesta avanzar.
              Está en modo estricto: todo el texto de la página aparece oculto en la grabación,
              incluido lo que escribes en el editor. Guarda las cookies <code>_clck</code> y{' '}
              <code>_clsk</code>.
            </p>
            <div>
              <button
                type="button"
                className="boton boton-secundario"
                onClick={() => elegirMedir(progreso.medir === 'si' ? 'no' : 'si')}
                data-testid="medir-cambiar"
              >
                {progreso.medir === 'si' ? 'Dejar de medir mi uso' : 'Aceptar la medición de uso'}
              </button>
            </div>
          </>
        ) : (
          <p>
            <strong>Sin cookies de seguimiento en esta versión.</strong> Esta copia de Sequelo no
            usa cookies, publicidad ni herramientas de medición.
          </p>
        )}
        <p>
          <strong>Tus derechos.</strong> Según la Ley 25.326, puedes pedir acceso, rectificación y
          supresión de tus datos. Como el avance está solo en tu dispositivo, puedes borrarlo tú
          mismo desde <a href={enlace('progreso')}>Tu progreso</a>.
        </p>
        <p className="ayuda">
          El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los
          mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un
          interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley
          N° 25.326. La Agencia de Acceso a la Información Pública, en su carácter de Órgano de
          Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que
          interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas
          vigentes en materia de protección de datos personales.
        </p>
      </section>

      <section className="pila-16" aria-labelledby="l-borrar">
        <h2 className="h3" id="l-borrar">
          Borrar tu avance
        </h2>
        <p>
          Puedes borrar todo lo guardado en este navegador cuando quieras, desde{' '}
          <a href={enlace('progreso')}>Tu progreso</a>. No se puede deshacer.
        </p>
      </section>
    </div>
  );
}
