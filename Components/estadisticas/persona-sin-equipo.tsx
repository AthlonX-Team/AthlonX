'use client'

import { Search } from 'lucide-react'
import { statAttributes, type StatAttribute } from '../../lib/stat-scoring'
import { ButtonLink, Card, CardHeader, PageHeader } from '../mi-equipo/ui'
import { PersonaShell } from '../persona/persona-ui'
import { FichaRadar, type RadarAxis } from './ficha/ficha-radar'

const sinDatos = Object.fromEntries(statAttributes.map((attribute) => [attribute.id, { score: null, valueLabel: null }])) as Record<StatAttribute, RadarAxis>

// Estadísticas de una cuenta de persona que todavía no está en ningún equipo: el pentágono vacío y cómo llenarlo.
// La ficha es de equipo (las medidas y los tests los registra el cuerpo técnico), así que sin equipo no hay datos que mostrar.
export function PersonaSinEquipo() {
  return (
    <PersonaShell>
      <PageHeader title="Estadísticas" description="Tu ficha técnica y tu rendimiento aparecen cuando entras a un equipo." />
      <Card labelledBy="ficha-vacia" className="grid gap-6 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)] md:items-center">
        <FichaRadar axes={sinDatos} />
        <div className="space-y-4">
          <CardHeader id="ficha-vacia" title="Tu ficha técnica" subtitle="Todavía no estás en ningún equipo" />
          <p className="text-sm leading-6 text-[var(--ax-text-secondary)]">
            El pentágono mide cinco atributos: fuerza, velocidad, potencia, resistencia y agilidad. Se llena con las medidas y los tests
            que registra el cuerpo técnico de tu equipo: tu ficha si eres jugador, y la de tus jugadores si eres entrenador.
          </p>
          <ButtonLink href="/busqueda" variant="primary" icon={Search}>
            Buscar un equipo
          </ButtonLink>
        </div>
      </Card>
    </PersonaShell>
  )
}
