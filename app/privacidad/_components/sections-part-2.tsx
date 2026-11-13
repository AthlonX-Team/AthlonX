import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, LegalSection } from '../../../Components/legal/legal-page'

export const sectionsPart2: LegalSection[] = [
  {
    id: 'base-legal',
    title: 'Por qué podemos tratar tus datos',
    content: (
      <>
        <p>Tratamos tus datos con base en:</p>
        <List
          items={[
            <>
              <Strong>Tu consentimiento</Strong>, que otorgas al crear tu cuenta y aceptar esta política (marcando la casilla de aceptación o continuando con Google), y
              al completar datos opcionales o
              conectar servicios como Google Calendar.
            </>,
            <>
              <Strong>La prestación del servicio</Strong> que solicitaste, de acuerdo con los Términos y condiciones.
            </>,
            <>
              <Strong>El cumplimiento de obligaciones legales.</Strong>
            </>,
          ]}
        />
      </>
    ),
  },
  {
    id: 'compartir',
    title: 'Cuándo compartimos tus datos',
    content: (
      <>
        <p>
          <Strong>Con otros usuarios.</Strong> Tu nombre, apellido y código AthlonX son públicos para que te puedan encontrar. El resto (correo, teléfono, edad) se
          muestra según tu configuración de
          privacidad. Tu fecha de nacimiento es siempre privada.
        </p>
        <p>
          <Strong>Con tus equipos y organizaciones.</Strong> Las personas que administran tus equipos ven la información necesaria para gestionarlos: convocatorias, asistencia, estadísticas y, si
          corresponde, cuotas.
        </p>
        <p>
          <Strong>Con proveedores que nos ayudan a operar.</Strong> Solo procesan datos por nuestra cuenta, según nuestras instrucciones y con obligaciones de confidencialidad y seguridad:
        </p>
        <List
          items={[
            <>
              <Strong>Supabase</Strong>: base de datos y autenticación.
            </>,
            <>
              <Strong>Cloudflare</Strong>: alojamiento y entrega del sitio web.
            </>,
            <>
              <Strong>Google</Strong>: inicio de sesión con Google y, si lo autorizas, Google Calendar.
            </>,
            <>
              <Strong>Proveedor de correo electrónico</Strong>: envío de códigos de verificación y avisos por correo.
            </>,
          ]}
        />
        <p>
          <Strong>Con autoridades.</Strong> Solo entregaremos datos personales cuando una ley lo exija o cuando una autoridad competente de la República de Panamá (por
          ejemplo, el Ministerio Público,
          el Órgano Judicial o la Policía Nacional) lo solicite formalmente en el ejercicio de sus funciones. En esos casos entregaremos únicamente la información requerida y, cuando la ley lo
          permita, te lo informaremos.
        </p>
      </>
    ),
  },
  {
    id: 'transferencias',
    title: 'Dónde se guardan tus datos',
    content: (
      <>
        <p>
          Los servidores de nuestra base de datos están en los Estados Unidos de América. Esto supone una transferencia internacional de datos, que realizamos con proveedores que aplican estándares
          reconocidos de seguridad y confidencialidad.
        </p>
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
          Algunos registros que forman parte de actividades compartidas con otras personas (por ejemplo, resultados de partidos, estadísticas de torneos ya jugados o movimientos financieros de un
          equipo) pueden conservarse para no alterar la información de los demás. En ese caso se conservan sin datos que te identifiquen. También conservaremos los datos que una ley nos obligue a
          guardar, durante el tiempo que esa ley indique.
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
        <List
          items={[
            <>
              <Strong>Acceso</Strong>: saber qué datos tuyos tenemos y cómo los usamos.
            </>,
            <>
              <Strong>Rectificación</Strong>: corregir datos inexactos o incompletos.
            </>,
            <>
              <Strong>Cancelación</Strong>: pedir que eliminemos tus datos.
            </>,
            <>
              <Strong>Oposición</Strong>: oponerte a un tratamiento determinado por motivos fundados.
            </>,
            <>
              <Strong>Portabilidad</Strong>: recibir tus datos en un formato estructurado y de uso común.
            </>,
          ]}
        />
        <p>
          Puedes ejercer muchos de estos derechos directamente desde <Strong>Mi perfil</Strong>: editar tus datos, configurar tu privacidad y eliminar tu cuenta. Para el resto, escríbenos a{' '}
          <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>
            {LEGAL_ENTITY.email}
          </a>{' '}
          desde el correo de tu cuenta. Responderemos dentro de los plazos que establecen la ley y su reglamento.
        </p>
        <p>Si consideras que no atendimos tu solicitud correctamente, puedes presentar una queja ante la Autoridad Nacional de Transparencia y Acceso a la Información (ANTAI).</p>
      </>
    ),
  },
]
