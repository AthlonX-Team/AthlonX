import { LegalPage } from '../../Components/legal/legal-page'
import { sectionsPart1 } from './_components/sections-part-1'
import { sectionsPart2 } from './_components/sections-part-2'
import { sectionsPart3 } from './_components/sections-part-3'

const sections = [...sectionsPart1, ...sectionsPart2, ...sectionsPart3]
import { UPDATED } from './_components/utils'
export { metadata } from './_components/utils'

export default function PrivacidadPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Política de privacidad"
      intro="Esta política explica qué datos personales recopila AthlonX, para qué los usa, con quién los comparte, cuánto tiempo los conserva y cómo puedes ejercer tus derechos."
      updated={UPDATED}
      summary={[
        'Usamos tus datos solo para prestarte el servicio de AthlonX.',
        'No vendemos, alquilamos ni usamos tus datos con fines publicitarios.',
        'Solo los entregamos si lo exige la ley o lo pide formalmente una autoridad competente.',
        'Tú decides qué se ve en tu perfil y puedes corregir o eliminar tus datos cuando quieras.',
        'Si eliminas tu cuenta, tienes 15 días para recuperarla; después se borran tus datos personales.',
      ]}
      sections={sections}
      related={{ href: '/terminos', label: 'Ver términos y condiciones' }}
    />
  )
}
