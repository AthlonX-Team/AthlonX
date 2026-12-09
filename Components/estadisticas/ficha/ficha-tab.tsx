'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Info, Users } from 'lucide-react'
import { Button, Card, CardHeader, EmptyState, Notice, Segment, Select } from '../../mi-equipo/ui'
import { ageOn, latestResultByTest, previousResultByTest, requiredTestSlugs, scoreFromReference, statAttributes, type StatAttribute, type StatResult, type StatTest } from '../../../lib/stat-scoring'
import { FichaMeasureForm } from './ficha-measure-form'
import { FichaPhysical } from './ficha-physical'
import { FichaRadar, type RadarAxis } from './ficha-radar'
import { FichaEvolution } from './ficha-evolution'
import { FichaResultForm } from './ficha-result-form'
import { FichaResults } from './ficha-results'
import { useFichaData, type FichaMeasurement, type FichaPlayer } from './use-ficha-data'

// Primera pestaña de Estadísticas: la ficha técnica del jugador seleccionado.
export function FichaTab({ teamId, canManage }: { teamId: string; canManage: boolean }) {
  const data = useFichaData(teamId)
  const [selected, setSelected] = useState('')
  const [panel, setPanel] = useState<'measure' | 'result' | null>(null)
  // En celular y tablet se ve una gráfica a la vez; en escritorio se ven las dos.
  const [mobileView, setMobileView] = useState<'radar' | 'evolucion'>('radar')
  const player = data.players.find((item) => item.id === selected) ?? data.players[0]
  // Nadie del staff registra datos de su propio perfil: lo registra otro miembro del cuerpo técnico.
  const ownPlayer = Boolean(player?.userId && player.userId === data.currentUserId)
  const canWrite = canManage && !ownPlayer

  const view = useMemo(() => buildView(player, data.tests, data.results, data.measurements), [player, data.tests, data.results, data.measurements])

  if (data.loading) return <p className="text-sm text-[var(--ax-muted)]">Cargando ficha…</p>
  if (data.error) return <p role="alert" className="text-sm text-[var(--ax-danger-text)]">{data.error}</p>
  if (!player) return <EmptyState icon={Users} title="Sin jugadores" description="Agrega jugadores al equipo para ver su ficha técnica." />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-xs">
          <Select label="Jugador" value={player.id} onChange={setSelected} options={data.players.map((item) => ({ value: item.id, label: playerLabel(item) }))} />
        </div>
        {canWrite && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setPanel(panel === 'measure' ? null : 'measure')}>
              Registrar medidas
            </Button>
            <Button variant="primary" onClick={() => setPanel(panel === 'result' ? null : 'result')} disabled={data.tests.length === 0}>
              Registrar resultado
            </Button>
          </div>
        )}
      </div>
      {canManage && ownPlayer && (
        <Notice tone="neutral" icon={Info}>
          Esta es tu propia ficha: no puedes registrar medidas ni resultados. Los registra otro miembro del cuerpo técnico.
        </Notice>
      )}
      {panel === 'measure' && (
        <Card labelledBy="form-medidas">
          <CardHeader id="form-medidas" title="Registrar medidas" />
          <div className="mt-4">
            <FichaMeasureForm teamId={teamId} playerId={player.id} onSaved={() => { setPanel(null); void data.reload() }} onCancel={() => setPanel(null)} />
          </div>
        </Card>
      )}
      {panel === 'result' && (
        <Card labelledBy="form-resultado">
          <CardHeader id="form-resultado" title="Registrar resultado" />
          <div className="mt-4">
            <FichaResultForm teamId={teamId} playerId={player.id} tests={data.tests} onSaved={() => { setPanel(null); void data.reload() }} onCancel={() => setPanel(null)} />
          </div>
        </Card>
      )}
      <div className="grid gap-5 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-5">
          <FichaPhysical player={player} measurement={view.measurement} />
        </div>
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto lg:hidden" role="tablist" aria-label="Gráficas de la ficha">
            <Segment active={mobileView === 'radar'} label="Radar" onClick={() => setMobileView('radar')} />
            <Segment active={mobileView === 'evolucion'} label="Evolución" onClick={() => setMobileView('evolucion')} />
          </div>
          <Card labelledBy="ficha-atributos" className={`space-y-3 ${mobileView === 'radar' ? '' : 'hidden '}lg:block`}>
            <CardHeader id="ficha-atributos" title="Atributos" subtitle="Escala 0–100 cuando hay tabla de referencia; si no, el valor real." />
            {scoringGap(player) && (
              <Notice tone="warning" icon={Info}>
                {scoringGap(player)}{' '}
                <Link href="/tests-fisicos" className="font-semibold underline underline-offset-4">
                  Ver la rúbrica
                </Link>
              </Notice>
            )}
            <FichaRadar axes={view.axes} />
          </Card>
          <div className={`${mobileView === 'evolucion' ? '' : 'hidden '}lg:block`}>
            <FichaEvolution tests={data.tests} results={view.playerResults} />
          </div>
          <FichaResults tests={data.tests} latest={view.latest} previous={view.previous} />
        </div>
      </div>
    </div>
  )
}

// Por qué la rúbrica no puede puntuar a este jugador (o null si puede): necesita su sexo y su edad.
function scoringGap(player: FichaPlayer): string | null {
  const missing = [!player.gender && 'el sexo', !player.birthDate && 'la fecha de nacimiento'].filter(Boolean).join(' y ')
  if (missing) {
    return player.userId
      ? `Para calcular el puntaje con la rúbrica falta ${missing} de ${player.name}. La persona lo completa en Mi perfil › Datos personales.`
      : `Para calcular el puntaje con la rúbrica falta ${missing} de ${player.name}. Se completa cuando el jugador vincule su cuenta.`
  }
  const age = ageOn(player.birthDate, new Date())
  if (age !== null && age < 12) return `La rúbrica empieza a los 12 años; ${player.name} tiene ${age}. Se muestran sus valores reales.`
  return null
}

function playerLabel(player: FichaPlayer) {
  return player.shirtNumber !== null ? `#${player.shirtNumber} · ${player.name}` : player.name
}

// Calcula lo que muestra la ficha: medición reciente, último resultado por test y un eje por atributo.
function buildView(player: FichaPlayer | undefined, tests: StatTest[], results: StatResult[], measurements: FichaMeasurement[]) {
  if (!player) return { measurement: null, latest: new Map<string, StatResult>(), previous: new Map<string, StatResult>(), axes: emptyAxes(), playerResults: [] as StatResult[] }
  const mine = results.filter((result) => result.player_id === player.id)
  const latest = latestResultByTest(mine)
  const previous = previousResultByTest(mine)
  const measurement = measurements.find((item) => item.player_id === player.id) ?? null
  const testById = new Map(tests.map((test) => [test.id, test]))
  const axes = emptyAxes()
  for (const attribute of statAttributes.map((item) => item.id)) axes[attribute] = axisFor(attribute, latest, testById, player)
  return { measurement, latest, previous, axes, playerResults: mine }
}

// Eje de un atributo: toma el último resultado de sus tests. Sin referencia no hay puntaje.
function axisFor(attribute: StatAttribute, latest: Map<string, StatResult>, testById: Map<string, StatTest>, player: FichaPlayer): RadarAxis {
  const required = requiredTestSlugs[attribute]
  if (required) return groupAxis(required, latest, testById, player)
  const candidates = [...latest.values()].filter((result) => testById.get(result.test_id)?.atributo === attribute)
  const newest = candidates.sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]
  if (!newest) return { score: null, valueLabel: null }
  const test = testById.get(newest.test_id)!
  const score = scoreFromReference(newest.valor, test, { gender: player.gender, birthDate: player.birthDate }, new Date())
  return { score, valueLabel: `${newest.valor} ${test.unidad}` }
}

// Atributo con varios tests obligatorios (Fuerza): sin los tests completos no hay puntaje; con todos, el promedio.
function groupAxis(slugs: string[], latest: Map<string, StatResult>, testById: Map<string, StatTest>, player: FichaPlayer): RadarAxis {
  const tests = slugs.map((slug) => [...testById.values()].find((test) => test.slug === slug))
  const results = tests.map((test) => (test ? latest.get(test.id) : undefined))
  const missing = results.filter((result) => !result).length
  if (missing > 0) return { score: null, valueLabel: `Faltan ${missing} de ${slugs.length} tests` }
  const scores = tests.map((test, index) => (test ? scoreFromReference(results[index]!.valor, test, { gender: player.gender, birthDate: player.birthDate }, new Date()) : null))
  if (scores.some((score) => score === null)) return { score: null, valueLabel: `${slugs.length} tests registrados` }
  const average = Math.round(scores.reduce((sum, score) => sum + (score ?? 0), 0) / slugs.length)
  return { score: average, valueLabel: `${slugs.length} de ${slugs.length} tests` }
}

function emptyAxes(): Record<StatAttribute, RadarAxis> {
  const empty: RadarAxis = { score: null, valueLabel: null }
  return { fuerza: empty, velocidad: empty, potencia: empty, resistencia: empty, agilidad: empty }
}
