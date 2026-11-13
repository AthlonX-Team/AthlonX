import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, LegalSection } from '../../../Components/legal/legal-page';

export const sectionsPart2: LegalSection[] = [
  {
    id: 'base-legal',
    title: 'Por qué podemos tratar tus datos',
    content: (
      <>
        <p>Tratamos tus datos con base en:</p>
        <List items={[
          <><Strong>Tu consentimiento</Strong>, que otorgas al crear tu cuenta y aceptar esta política (marcando la casilla de aceptación o continuando con Google), y al completar datos opcionales o conectar servicios como Google Calendar.</>,
          <><Strong>La prestación del servicio</Strong> que solicitaste, de acuerdo con los Términos y condiciones.</>,
          <><Strong>El cumplimiento de obligaciones legales.</Strong></>,
        ]} />
      </>
    ),
  },
  {
    id: 'compartir',
    title: 'Cuándo compartimos tus datos',
    content: (
      <>
        <p><Strong>Con otros usuarios.</Strong> Tu nombre, apellido y código AthlonX son públicos para que te puedan encontrar. El resto (correo, teléfono, edad) se muestra según tu configuración de privacidad. Tu fecha de nacimiento es siempre privada.</p>
        <p><Strong>Con tus equipos y organizaciones.</Strong> Las personas que administran tus equipos ven la información necesaria para gestionarlos: convocatorias, asistencia, estadísticas y, si corresponde, cuotas.</p>
        <p><Strong>Con proveedores que nos ayudan a operar.</Strong> Solo procesan datos por nuestra cuenta, según nuestras instrucciones y con obligaciones de confidencialidad y seguridad:</p>
        <List items={[
          <><Strong>Supabase</Strong>: base de datos y autenticación.</>,
          <><Strong>Cloudflare</Strong>: alojamiento y entrega del sitio web.</>,
          <><Strong>Google</Strong>: inicio de sesión con Google y, si lo autorizas, Google Calendar.</>,
          <><Strong>Proveedor de correo electrónico</Strong>: envío de códigos de verificación y avisos por correo.</>,
        ]} />
        <p>
          <Strong>Con autoridades.</Strong> Solo entregaremos datos personales cuando una ley lo exija o cuando una autoridad competente de la República de Panamá (por ejemplo, el Ministerio Público, el Órgano Judicial o la Policía Nacional) lo solicite formalmente en el ejercicio de sus funciones. En esos casos entregaremos únicamente la información requerida y, cuando la ley lo permita, te lo informaremos.
        </p>
      </>
    ),
  },
  {
    id: 'transferencias',
    title: 'Dónde se guardan tus datos',
    content: (
      <>
        <p>Los servidores de nuestra base de datos están en los Estados Unidos de América. Esto supone una transferencia internacional de datos, que realizamos con proveedores que aplican estándares reconocidos de seguridad y confidencialidad.</p>
        <p>Al usar AthlonX y aceptar esta política, consientes esta transferencia, conforme a lo previsto en la Ley 81 de 2019 y su reglamento.</p>
      </>
    ),
  },
  {
    id: 'conservacion',
    title: 'Cuánto tiempo los conservamos',
    content: (
      <>
        <p>Conservamos tus datos mientras tu cuenta esté activa.</p>
        <p>
          Si eliminas tu cuenta, tienes <Strong>15 días calendario</Strong> para recuperarla iniciando sesión. Pasado ese plazo, eliminamos tus datos personales.
        </p>
        <p>
          Algunos registros que forman parte de actividades compartidas con otras personas (por ejemplo, resultados de partidos, estadísticas de torneos ya jugados o movimientos financieros de un equipo) pueden conservarse para no alterar la información de los demás. En ese caso se conservan sin datos que te identifiquen. También conservaremos los datos que una ley nos obligue a guardar, durante el tiempo que esa ley indique.
        </p>
      </>
    ),
  },
  {
    id: 'derechos',
    title: 'Tus derechos',
    content: (
      <>
        <p>De acuerdo con la Ley 81 de 2019, tienes derecho a:</p>
        <List items={[
          <><Strong>Acceso</Strong>: saber qué datos tuyos tenemos y cómo los usamos.</>,
          <><Strong>Rectificación</Strong>: corregir datos inexactos o incompletos.</>,
          <><Strong>Cancelación</Strong>: pedir que eliminemos tus datos.</>,
          <><Strong>Oposición</Strong>: oponerte a un tratamiento determinado por motivos fundados.</>,
          <><Strong>Portabilidad</Strong>: recibir tus datos en un formato estructurado y de uso común.</>,
        ]} />
        <p>
          Puedes ejercer muchos de estos derechos directamente desde <Strong>Mi perfil</Strong>: editar tus datos, configurar tu privacidad y eliminar tu cuenta. Para el resto, escríbenos a <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a> desde el correo de tu cuenta. Responderemos dentro de los plazos que establecen la ley y su reglamento.
        </p>
        <p>Si consideras que no atendimos tu solicitud correctamente, puedes presentar una queja ante la Autoridad Nacional de Transparencia y Acceso a la Información (ANTAI).</p>
      </>
    ),
  },
  {
    id: 'menores',
    title: 'Menores de edad',
    content: (
      <>
        <p>Las personas menores de 18 años solo pueden usar AthlonX con el consentimiento y la supervisión de su madre, padre o tutor legal, quien es responsable del uso que el menor haga de la plataforma.</p>
        <p>Los equipos y organizaciones que registren a menores en sus plantillas o torneos deben contar con la autorización de sus representantes legales. Si un representante nos pide eliminar los datos de un menor registrado sin su consentimiento, los eliminaremos.</p>
        <p>La supervisión del menor corresponde a su madre, padre, tutor o representante legal. Por eso, <Strong>AthlonX no se hace responsable del mal uso que un menor haga de la plataforma sin esa supervisión</Strong>, ni de las consecuencias que de ello se deriven.</p>
      </>
    ),
  },
  {
    id: 'datos-de-terceros',
    title: 'Datos que ingresan equipos y organizaciones',
    content: (
      <p>
        Cuando un equipo u organización registra a otras personas (por ejemplo, jugadores de un torneo rápido que aún no tienen cuenta), ese equipo u organización es responsable de contar con su autorización para hacerlo. AthlonX trata esos datos solo para prestar el servicio y los eliminará si la persona titular lo solicita.
      </p>
    ),
  },
  {
    id: 'seguridad',
    title: 'Cómo protegemos tus datos',
    content: (
      <>
        <List items={[
          'Toda la comunicación con AthlonX viaja cifrada (HTTPS).',
          'Las contraseñas se guardan cifradas y no se pueden leer.',
          'Cada persona solo puede ver y modificar lo que sus permisos le permiten, con reglas de acceso aplicadas en la base de datos.',
          'El acceso interno a los datos está limitado al personal que lo necesita para operar la plataforma.',
        ]} />
        <p>Ningún sistema es completamente infalible. Si ocurre un incidente de seguridad que afecte tus datos, te lo informaremos y lo notificaremos a la autoridad en los términos que establece la ley.</p>
      </>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios a esta política',
    content: (
      <p>Podemos actualizar esta política. Si los cambios son importantes, te avisaremos dentro de la plataforma o por correo antes de que entren en vigor. La fecha de la última actualización aparece al inicio de esta página.</p>
    ),
  },
  {
    id: 'contacto',
    title: 'Contacto',
    content: (
      <p>
        Para consultas sobre esta política o sobre tus datos escribe a <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>. También puedes revisar nuestros <Link className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href="/terminos">Términos y condiciones</Link>.
      </p>
    ),
  },
]
