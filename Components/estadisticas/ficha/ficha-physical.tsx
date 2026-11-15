'use client'

import { Card, CardHeader } from '../../mi-equipo/ui'
import { bodyMassIndex } from '../../../lib/stat-scoring'
import type { FichaMeasurement, FichaPlayer } from './use-ficha-data'

// Foto y datos físicos del jugador. Las medidas salen de la medición más reciente.
export function FichaPhysical({ player, measurement }: { player: FichaPlayer; measurement: FichaMeasurement | null }) {
  const imc = bodyMassIndex(measurement?.peso_kg ?? null, measurement?.estatura_cm ?? null)
  const rows: Array<[string, string]> = [
    ['Estatura', measurement?.estatura_cm ? `${measurement.estatura_cm} cm` : '—'],
    ['Peso', measurement?.peso_kg ? `${measurement.peso_kg} kg` : '—'],
    ['IMC', imc !== null ? imc.toFixed(1) : '—'],
    ['Envergadura', measurement?.envergadura_cm ? `${measurement.envergadura_cm} cm` : '—'],
  ]
  return (
    <>
      <Card labelledBy="ficha-foto" className="overflow-hidden p-0">
        <div className="flex aspect-[4/3] items-center sm:aspect-[4/5] justify-center bg-[var(--ax-surface-raised)]">
          {player.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={player.photoUrl} alt={`Foto de ${player.name}`} className="h-full w-full object-cover" />
          ) : (
            <p className="text-[13px] text-[var(--ax-muted)]">Sin foto del jugador</p>
          )}
        </div>
        <p id="ficha-foto" className="sr-only">
          Foto del jugador
        </p>
      </Card>
      <Card labelledBy="ficha-fisicos" className="space-y-3">
        <CardHeader id="ficha-fisicos" title="Datos físicos" subtitle={measurement ? `Medido el ${measurement.medido_en}` : 'Sin mediciones'} />
        <dl className="space-y-2.5">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 text-sm">
              <dt className="text-[var(--ax-muted)]">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  )
}
