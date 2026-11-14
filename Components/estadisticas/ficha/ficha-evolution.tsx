'use client'

import { useMemo, useState } from 'react'
import { LineChart } from 'lucide-react'
import { Card, CardHeader, EmptyState, Select } from '../../mi-equipo/ui'
import type { StatResult, StatTest } from '../../../lib/stat-scoring'

const WIDTH = 480
const HEIGHT = 220
const PAD = { top: 16, right: 16, bottom: 28, left: 44 }

// Evolución de un test del jugador: sus resultados por fecha, con el valor real.
export function FichaEvolution({ tests, results }: { tests: StatTest[]; results: StatResult[] }) {
  const testsWithData = useMemo(() => tests.filter((test) => results.some((result) => result.test_id === test.id)), [tests, results])
  const [chosen, setChosen] = useState('')
  const test = testsWithData.find((item) => item.id === chosen) ?? testsWithData[0]
  const series = useMemo(
    () => (test ? results.filter((result) => result.test_id === test.id).sort((a, b) => (a.fecha < b.fecha ? -1 : 1)) : []),
    [results, test]
  )

  return (
    <Card labelledBy="ficha-evolucion" className="space-y-3">
      <CardHeader id="ficha-evolucion" title="Evolución" subtitle={test ? `${test.nombre} · ${test.unidad}` : undefined} />
      {!test ? (
        <EmptyState icon={LineChart} title="Sin evolución" description="La gráfica aparece cuando haya resultados registrados." />
      ) : (
        <>
          <div className="max-w-xs">
            <Select label="Test" value={test.id} onChange={setChosen} options={testsWithData.map((item) => ({ value: item.id, label: item.nombre }))} />
          </div>
          <LineSeries values={series.map((result) => result.valor)} labels={series.map((result) => result.fecha)} unit={test.unidad} />
        </>
      )}
    </Card>
  )
}

// Gráfica simple de una serie: eje vertical con el valor real y puntos por fecha.
function LineSeries({ values, labels, unit }: { values: number[]; labels: string[]; unit: string }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const innerW = WIDTH - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const x = (index: number) => PAD.left + (values.length === 1 ? innerW / 2 : (index * innerW) / (values.length - 1))
  const y = (value: number) => PAD.top + innerH - ((value - min) / span) * innerH
  const path = values.map((value, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Evolución en ${unit}`} className="w-full">
      <line x1={PAD.left} x2={WIDTH - PAD.right} y1={PAD.top + innerH} y2={PAD.top + innerH} stroke="var(--ax-line)" />
      <text x={6} y={PAD.top + 10} fontSize={11} fill="var(--ax-muted)">{Number(max.toFixed(2))}</text>
      <text x={6} y={PAD.top + innerH} fontSize={11} fill="var(--ax-muted)">{Number(min.toFixed(2))}</text>
      {values.length > 1 && <path d={path} fill="none" stroke="var(--ax-accent)" strokeWidth={2.5} />}
      {values.map((value, index) => (
        <g key={`${labels[index]}-${index}`}>
          <circle cx={x(index)} cy={y(value)} r={4} fill="var(--ax-accent)" />
          <text x={x(index)} y={HEIGHT - 8} textAnchor="middle" fontSize={10} fill="var(--ax-muted)">{labels[index].slice(5)}</text>
        </g>
      ))}
    </svg>
  )
}
