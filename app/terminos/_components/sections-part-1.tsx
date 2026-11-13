import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, operatorText, LegalSection } from '../../../Components/legal/legal-page'
import { link } from './utils'

export const sectionsPart1: LegalSection[] = [
  {
    id: 'aceptacion',
    title: 'Aceptación de los términos',
    content: (
      <>
        <p>
          Estos Términos y condiciones regulan el uso de AthlonX ({LEGAL_ENTITY.site}), plataforma operada por <Strong>{LEGAL_ENTITY.name}</Strong>
          {operatorText()}.
        </p>
        <p>
          Al crear una cuenta (marcando la casilla de aceptación o continuando con Google) o al usar AthlonX, aceptas estos términos y nuestra{' '}
          <Link className={link} href="/privacidad">
            Política de privacidad
          </Link>
          . Si no estás de acuerdo, no uses la plataforma.
        </p>
      </>
    ),
  },
  {
    id: 'servicio',
    title: 'Qué es AthlonX',
    content: (
      <p>
        AthlonX es una plataforma de gestión deportiva para personas, equipos y organizaciones. Permite administrar perfiles, plantillas, torneos, partidos, marcadores, estadísticas, convocatorias,
        entrenamientos, calendarios y, para los equipos, sus finanzas. Algunas funciones dependen del plan contratado.
      </p>
    ),
  },
  {
    id: 'cuentas',
    title: 'Cuentas',
    content: (
      <>
        <p>Existen tres tipos de cuenta:</p>
        <List
          items={[
            <>
              <Strong>Persona</Strong>: atletas, entrenadores, staff y directivos. Una misma cuenta puede tener varios roles.
            </>,
            <>
              <Strong>Equipo</Strong>: para administrar un equipo, su plantilla y su actividad.
            </>,
            <>
              <Strong>Organización</Strong>: para instituciones, ligas o federaciones que organizan torneos.
            </>,
          ]}
        />
        <p>Al registrarte te comprometes a:</p>
        <List
          items={[
            'Dar información verdadera y mantenerla actualizada.',
            'Usar una sola cuenta de persona.',
            'Mantener tu contraseña en secreto. Eres responsable de lo que se haga con tu cuenta.',
            'Avisarnos de inmediato si sospechas un uso no autorizado.',
          ]}
        />
        <p>Puedes registrarte con tu correo o con tu cuenta de Google. Si usas Google, también se aplican las condiciones de Google para ese servicio.</p>
        <p>
          <Strong>Menores de edad.</Strong> Las personas menores de 18 años solo pueden usar AthlonX con el consentimiento y la supervisión de su madre, padre o tutor legal, quien acepta estos
          términos en su nombre y responde por su uso. AthlonX no se hace responsable del mal uso que un menor haga de la plataforma
          sin la supervisión de su representante, ni de las consecuencias que
          de ello se deriven.
        </p>
      </>
    ),
  },
  {
    id: 'equipos-organizaciones',
    title: 'Equipos y organizaciones',
    content: (
      <>
        <p>Las cuentas de equipo y de organización, y las personas a quienes estas den permisos (directivos, cuerpo técnico, tesoreros, staff), son responsables de:</p>
        <List
          items={[
            'Contar con la autorización de las personas que registran, en especial de los representantes legales de menores de edad.',
            'La veracidad de los datos que ingresan: plantillas, resultados, estadísticas, convocatorias y registros financieros.',
            'Los permisos que otorgan a otras personas dentro de su cuenta.',
            'El cumplimiento de sus propios reglamentos deportivos y de las normas que les apliquen.',
          ]}
        />
        <p>AthlonX es una herramienta de gestión: no organiza los torneos ni decide sus resultados, y no es parte de las relaciones entre los equipos, las organizaciones y sus miembros.</p>
      </>
    ),
  },
  {
    id: 'planes-pagos',
    title: 'Planes y pagos',
    content: (
      <>
        <p>
          AthlonX ofrece un plan gratuito y planes de pago para cada tipo de cuenta. Las funciones y límites de cada plan se publican en la página de{' '}
          <Link className={link} href="/planes">
            Planes
          </Link>
          .
        </p>
        <List
          items={[
            'Los precios están expresados en dólares de los Estados Unidos de América (moneda de curso legal en Panamá) y pueden incluir o sumar los impuestos que correspondan, como el ITBMS.',
            'Los planes mensuales o anuales se renuevan por el mismo periodo, salvo que los canceles antes de la fecha de renovación.',
            'Si cancelas, conservas las funciones de tu plan hasta el final del periodo pagado; después la cuenta pasa al plan gratuito sin perder tus datos.',
            'Podemos cambiar los precios o las funciones de los planes. Te avisaremos con anticipación y el cambio aplicará desde la siguiente renovación.',
            'Los códigos promocionales tienen las condiciones y vigencia indicadas al entregarlos y no son canjeables por dinero.',
          ]}
        />
        <p>Las solicitudes de reembolso se atienden conforme a la Ley 45 de 31 de octubre de 2007, de protección al consumidor, y demás normas aplicables.</p>
      </>
    ),
  },
  {
    id: 'uso-aceptable',
    title: 'Uso aceptable',
    content: (
      <>
        <p>No está permitido:</p>
        <List
          items={[
            'Suplantar a otra persona, equipo u organización, o crear cuentas con datos falsos.',
            'Acosar, amenazar, discriminar o publicar contenido ofensivo, violento o ilegal.',
            'Registrar datos de otras personas sin su autorización.',
            'Alterar resultados, estadísticas o registros de forma fraudulenta.',
            'Intentar acceder a cuentas, datos o partes de la plataforma sin permiso, o afectar su funcionamiento.',
            'Extraer información de forma automatizada o usar la plataforma para enviar publicidad no solicitada.',
            'Subir contenido sobre el que no tengas derechos, como imágenes o logotipos de terceros.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'contenido',
    title: 'Tu contenido',
    content: (
      <>
        <p>El contenido que subes (fotos, logotipos, textos y datos) sigue siendo tuyo o de quien tenga sus derechos.</p>
        <p>
          Para que la plataforma funcione, nos autorizas a guardarlo, procesarlo y mostrarlo dentro de AthlonX según tu configuración de privacidad, solo mientras sea necesario para prestar el
          servicio.
        </p>
        <p>Podemos retirar contenido que incumpla estos términos o la ley.</p>
      </>
    ),
  },
]
