import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, LegalSection } from '../../../Components/legal/legal-page'

export const sectionsPart3: LegalSection[] = [
  {
    id: 'menores',
    title: 'Menores de edad',
    content: (
      <>
        <p>
          Las personas menores de 18 años solo pueden usar AthlonX con el consentimiento y la supervisión de su madre, padre o tutor legal, quien es responsable del uso que el menor haga de la
          plataforma.
        </p>
        <p>
          Los equipos y organizaciones que registren a menores en sus plantillas o torneos deben contar con la autorización de sus representantes legales. Si un representante nos pide eliminar los
          datos de un menor registrado sin su consentimiento, los eliminaremos.
        </p>
        <p>
          La supervisión del menor corresponde a su madre, padre, tutor o representante legal. Por eso,{' '}
          <Strong>AthlonX no se hace responsable del mal uso que un menor haga de la plataforma sin esa supervisión</Strong>, ni de las consecuencias que de ello se deriven.
        </p>
      </>
    ),
  },
  {
    id: 'datos-de-terceros',
    title: 'Datos que ingresan equipos y organizaciones',
    content: (
      <p>
        Cuando un equipo u organización registra a otras personas (por ejemplo, jugadores de un torneo rápido que aún no tienen cuenta), ese equipo u organización es responsable de contar con su
        autorización para hacerlo. AthlonX trata esos datos solo para prestar el servicio y los eliminará si la persona titular lo solicita.
      </p>
    ),
  },
  {
    id: 'seguridad',
    title: 'Cómo protegemos tus datos',
    content: (
      <>
        <List
          items={[
            'Toda la comunicación con AthlonX viaja cifrada (HTTPS).',
            'Las contraseñas se guardan cifradas y no se pueden leer.',
            'Cada persona solo puede ver y modificar lo que sus permisos le permiten, con reglas de acceso aplicadas en la base de datos.',
            'El acceso interno a los datos está limitado al personal que lo necesita para operar la plataforma.',
          ]}
        />
        <p>
          Ningún sistema es completamente infalible. Si ocurre un incidente de seguridad que afecte tus datos, te lo informaremos y lo notificaremos a la autoridad en los términos que establece la
          ley.
        </p>
      </>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios a esta política',
    content: (
      <p>
        Podemos actualizar esta política. Si los cambios son importantes, te avisaremos dentro de la plataforma o por correo
        antes de que entren en vigor. La fecha de la última actualización aparece
        al inicio de esta página.
      </p>
    ),
  },
  {
    id: 'contacto',
    title: 'Contacto',
    content: (
      <p>
        Para consultas sobre esta política o sobre tus datos escribe a{' '}
        <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>
          {LEGAL_ENTITY.email}
        </a>
        . También puedes revisar nuestros{' '}
        <Link className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href="/terminos">
          Términos y condiciones
        </Link>
        .
      </p>
    ),
  },
]
