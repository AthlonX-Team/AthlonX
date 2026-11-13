import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, LegalSection } from '../../../Components/legal/legal-page'
import { link } from './utils'

export const sectionsPart2: LegalSection[] = [
  {
    id: 'propiedad-intelectual',
    title: 'Propiedad intelectual de AthlonX',
    content: (
      <p>
        La marca AthlonX, su logotipo, su diseño, su software y sus contenidos propios están protegidos por las normas de propiedad intelectual. No puedes copiarlos, modificarlos ni usarlos fuera de
        la plataforma sin nuestra autorización por escrito.
      </p>
    ),
  },
  {
    id: 'terceros',
    title: 'Servicios de terceros',
    content: (
      <p>
        AthlonX se integra con servicios de terceros, como Google (inicio de sesión y Google Calendar). El uso de esos servicios también se rige por sus propias condiciones y políticas. No somos
        responsables de su funcionamiento ni de sus cambios.
      </p>
    ),
  },
  {
    id: 'disponibilidad',
    title: 'Disponibilidad del servicio',
    content: (
      <p>
        Trabajamos para que AthlonX esté disponible y funcione bien, pero puede haber interrupciones por mantenimiento, mejoras o causas fuera de nuestro control. Podemos agregar, cambiar o retirar
        funciones. Cuando un cambio afecte de forma importante a tu plan, te lo avisaremos.
      </p>
    ),
  },
  {
    id: 'suspension',
    title: 'Suspensión y eliminación de cuentas',
    content: (
      <>
        <p>Podemos suspender o cerrar una cuenta que incumpla estos términos o la ley, o que ponga en riesgo a otras personas o a la plataforma. Cuando sea posible, te avisaremos antes.</p>
        <p>
          Puedes eliminar tu cuenta desde Mi perfil → Cuenta. Tendrás 15 días calendario para recuperarla iniciando sesión; después se eliminan tus datos personales, como se explica en la{' '}
          <Link className={link} href="/privacidad">
            Política de privacidad
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: 'responsabilidad',
    title: 'Limitación de responsabilidad',
    content: (
      <>
        <p>En la medida en que lo permitan las leyes de la República de Panamá, AthlonX no es responsable de:</p>
        <List
          items={[
            'Las lesiones, accidentes o daños ocurridos durante actividades deportivas organizadas o registradas en la plataforma.',
            'Las decisiones de equipos, organizaciones, árbitros u organizadores, ni los datos que ellos ingresen.',
            'Pérdidas causadas por el uso indebido de tu cuenta o por no mantener segura tu contraseña.',
            'El mal uso que un menor de edad haga de la plataforma sin la supervisión de su madre, padre, tutor o representante legal.',
            'Interrupciones o fallas causadas por terceros, por fuerza mayor o por caso fortuito.',
          ]}
        />
        <p>Nada de lo anterior limita los derechos que te reconoce la Ley 45 de 2007 como consumidor.</p>
      </>
    ),
  },
  {
    id: 'indemnidad',
    title: 'Indemnidad',
    content: <p>Te comprometes a responder frente a AthlonX por los reclamos de terceros que resulten del incumplimiento de estos términos o de la ley por tu parte, o del contenido que subas.</p>,
  },
  {
    id: 'comunicaciones',
    title: 'Comunicaciones electrónicas',
    content: (
      <p>
        Aceptas recibir comunicaciones sobre tu cuenta dentro de la plataforma y por correo electrónico. Los avisos, aceptaciones y registros electrónicos de AthlonX tienen validez conforme a la Ley
        51 de 22 de julio de 2008, sobre documentos y firmas electrónicas, y sus modificaciones. Puedes elegir cómo recibir los avisos de actividad en Mi perfil → Conexiones.
      </p>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios a estos términos',
    content: (
      <p>
        Podemos actualizar estos términos. Si los cambios son importantes, te avisaremos dentro de la plataforma o por correo antes de que entren en vigor. Si sigues usando AthlonX después de esa
        fecha, aceptas los nuevos términos.
      </p>
    ),
  },
  {
    id: 'ley-aplicable',
    title: 'Ley aplicable y jurisdicción',
    content: (
      <>
        <p>
          Estos términos se rigen por las leyes de la República de Panamá. Cualquier controversia se someterá a los tribunales competentes de la ciudad de Panamá, sin
          perjuicio de los derechos que
          tengas como consumidor.
        </p>
        <p>
          Antes de iniciar un reclamo, te invitamos a escribirnos para intentar resolverlo directamente. Como consumidor, también puedes acudir a la Autoridad de
          Protección al Consumidor y Defensa de
          la Competencia (ACODECO).
        </p>
      </>
    ),
  },
  {
    id: 'contacto',
    title: 'Contacto',
    content: (
      <p>
        Para consultas sobre estos términos escribe a{' '}
        <a className={link} href={`mailto:${LEGAL_ENTITY.email}`}>
          {LEGAL_ENTITY.email}
        </a>
        .
      </p>
    ),
  },
]
