import { LegalPage } from '../../Components/legal/legal-page';
import { sectionsPart1 } from './_components/sections-part-1';
import { sectionsPart2 } from './_components/sections-part-2';

const sections = [...sectionsPart1, ...sectionsPart2]
import { UPDATED } from './_components/utils';
export { metadata } from './_components/utils';





export default function TerminosPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Términos y condiciones"
      intro="Estas son las reglas para usar AthlonX: qué ofrecemos, qué esperamos de quienes usan la plataforma y cómo resolvemos cualquier diferencia."
      updated={UPDATED}
      summary={[
        'AthlonX es una herramienta de gestión deportiva para personas, equipos y organizaciones.',
        'Tu información debe ser verdadera y tu cuenta es personal.',
        'Los equipos y organizaciones responden por los datos que registran y deben tener la autorización de esas personas.',
        'Puedes cancelar tu plan o eliminar tu cuenta cuando quieras.',
        'Estos términos se rigen por las leyes de la República de Panamá.',
      ]}
      sections={sections}
      related={{ href: '/privacidad', label: 'Ver política de privacidad' }}
    />
  )
}
