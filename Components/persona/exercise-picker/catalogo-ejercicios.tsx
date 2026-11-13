'use client'

import { Card, CardHeader } from '../../mi-equipo/ui'
import { SelectorEjercicios } from './selector-ejercicios'

export function CatalogoEjercicios(props: Parameters<typeof SelectorEjercicios>[0]) {
  return (
    <Card>
      <CardHeader id="ejercicios" title="Ejercicios" subtitle="Elige del catálogo de AthlonX o crea el tuyo. Aquí solo defines el movimiento; las series van en la rutina." />
      <div className="mt-5">
        <SelectorEjercicios {...props} onElegir={undefined} />
      </div>
    </Card>
  )
}
