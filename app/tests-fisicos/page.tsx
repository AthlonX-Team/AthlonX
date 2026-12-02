import type { Metadata } from 'next'
import { LegalPage } from '../../Components/legal/legal-page'
import { RUBRIC_VERSION } from '../../lib/stat-rubrica'
import { sections } from './_components/sections'

export const metadata: Metadata = {
  title: 'Tests físicos y puntuación · AthlonX',
  description: 'Rúbrica de los tests físicos de AthlonX: metas, pisos, rangos de edad, fórmulas y alcance de la puntuación.',
}

// Documentación pública de la rúbrica de tests físicos. Los datos salen de lib/stat-rubrica.ts, la misma rúbrica que usa la app.
export default function TestsFisicosPage() {
  return (
    <LegalPage
      eyebrow="Metodología"
      title="Tests físicos y puntuación"
      intro="Cómo convierte AthlonX el resultado de cada test físico en un puntaje: los datos exactos por sexo y edad, las fórmulas y lo que esta rúbrica es y no es."
      updated={RUBRIC_VERSION}
      summary={[
        'Cada test tiene una meta (100 puntos) y un piso (0 puntos) según el sexo y la edad de la persona.',
        'El puntaje sale de una fórmula en línea recta entre el piso y la meta, y se muestra en la gráfica de atributos.',
        'Hoy cubre atributos físicos generales: resistencia, fuerza, potencia, velocidad y agilidad.',
        'La hizo el equipo de AthlonX y la aprobaron coaches. No está avalada por ninguna institución gubernamental ni independiente.',
        'Es una guía para seguir el progreso, no una evaluación médica ni un criterio de selección.',
      ]}
      sections={sections}
      related={{ href: '/terminos', label: 'Ver términos y condiciones' }}
    />
  )
}
