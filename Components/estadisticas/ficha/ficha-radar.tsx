'use client'

import { statAttributes, type StatAttribute } from '../../../lib/stat-scoring'

export type RadarAxis = { score: number | null; valueLabel: string | null }

const SIZE = 360
const CENTER = SIZE / 2
const RADIUS = 112
const LABEL_RADIUS = RADIUS + 34
const LEVELS = [0.25, 0.5, 0.75, 1]
// Primer vértice arriba y los demás en sentido horario, como en el diseño de Figma.
const ANGLES = [-90, -18, 54, 126, 198].map((degrees) => (degrees * Math.PI) / 180)

const point = (index: number, fraction: number, radius = RADIUS) => {
  const angle = ANGLES[index]
  return [CENTER + radius * fraction * Math.cos(angle), CENTER + radius * fraction * Math.sin(angle)] as const
}

const polygon = (fractions: number[]) => fractions.map((fraction, index) => point(index, fraction).map((n) => n.toFixed(2)).join(' ')).join(' L ')

// Radar de los cinco atributos. Un atributo sin puntaje se dibuja en el centro y se marca "sin referencia".
export function FichaRadar({ axes }: { axes: Record<StatAttribute, RadarAxis> }) {
  const scored = statAttributes.map((attribute) => axes[attribute.id].score)
  const fractions = scored.map((score) => (score === null ? 0 : score / 100))
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Atributos del jugador" className="mx-auto w-full max-w-[360px]">
      {LEVELS.map((level) => (
        <path key={level} d={`M ${polygon([level, level, level, level, level])} Z`} fill="none" stroke="var(--ax-line)" strokeWidth={1} />
      ))}
      {ANGLES.map((_, index) => {
        const [x, y] = point(index, 1)
        return <line key={index} x1={CENTER} y1={CENTER} x2={x} y2={y} stroke="var(--ax-line)" strokeWidth={1} />
      })}
      {fractions.some((fraction) => fraction > 0) && (
        <path d={`M ${polygon(fractions)} Z`} fill="var(--ax-accent)" fillOpacity={0.25} stroke="var(--ax-accent)" strokeWidth={2} />
      )}
      {statAttributes.map((attribute, index) => {
        const axis = axes[attribute.id]
        const [dx, dy] = point(index, axis.score === null ? 0 : axis.score / 100)
        const [lx, ly] = point(index, 1, LABEL_RADIUS)
        return (
          <g key={attribute.id}>
            {axis.score !== null && <circle cx={dx} cy={dy} r={4} fill="var(--ax-accent)" />}
            <text x={lx} y={ly - 4} textAnchor="middle" fontSize={12} fill="var(--ax-text)">
              {attribute.label}
            </text>
            <text x={lx} y={ly + 12} textAnchor="middle" fontSize={11} fill="var(--ax-muted)">
              {axis.score !== null ? String(axis.score) : axis.valueLabel ?? 'Sin dato'}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
