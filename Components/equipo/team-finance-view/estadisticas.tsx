'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { money, monthName, shortDate } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { BarRow } from './bar-row'
import { Cuotas } from './cuotas'
import { Row } from './row'
import { Stats, Usage } from './types'

export function Estadisticas({ teamId, usage }: { teamId: string; usage: Usage }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const on = teamFlag(usage, 'estadisticas_finanzas')
  useEffect(() => {
    if (!supabase || !on) return
    supabase.rpc('team_finance_stats', { p_team: teamId }).then(({ data }) => setStats(data as Stats))
  }, [teamId, on])

  if (!on)
    return (
      <>
        {[
          ['Ingresos contra gastos', 'Gráfico de ingresos contra gastos por mes'],
          ['Gasto por categoría e ingreso por fuente', 'Gasto por categoría e ingreso por fuente'],
          ['Cuotas al día y morosidad', 'Cuotas al día, morosidad y proyección del saldo'],
        ].map(([t, l]) => (
          <Card key={t} className="flex flex-col gap-3">
            <CardHeader id={t} title={t} />
            <LockedFeature label={l} />
          </Card>
        ))}
      </>
    )
  if (!stats)
    return (
      <Card>
        <p className="text-sm text-[var(--ax-muted)]">Cargando estadísticas…</p>
      </Card>
    )
  const max = Math.max(1, ...stats.monthly.flatMap((m) => [Number(m.ingresos), Number(m.gastos)]))
  const sumG = stats.gastos_categoria.reduce((s, x) => s + Number(x.total), 0) || 1
  const sumI = stats.ingresos_fuente.reduce((s, x) => s + Number(x.total), 0) || 1
  const pct = (v: number, t: number) => Math.round((100 * v) / t)

  return (
    <>
      <Card className="flex flex-col gap-4">
        <CardHeader id="grafico" title="Ingresos contra gastos" />
        <div className="flex gap-2">
          <Chip tone="accent">Ingresos</Chip>
          <Chip tone="blue">Gastos</Chip>
        </div>
        <div className="flex h-[220px] items-end justify-between gap-1 overflow-x-auto" role="img" aria-label="Ingresos y gastos de los últimos 12 meses">
          {stats.monthly.map((m) => (
            <div key={m.mes} className="flex min-w-[36px] flex-1 flex-col items-center gap-2">
              <div className="flex h-[180px] items-end gap-1">
                <span className="w-3.5 rounded-t-[4px] bg-[var(--ax-accent)]" style={{ height: `${(180 * Number(m.ingresos)) / max}px` }} title={`Ingresos ${money(m.ingresos)}`} />
                <span className="w-3.5 rounded-t-[4px] bg-[var(--ax-info-text)]" style={{ height: `${(180 * Number(m.gastos)) / max}px` }} title={`Gastos ${money(m.gastos)}`} />
              </div>
              <span className="text-xs text-[var(--ax-muted)]">{monthName(`${m.mes}-01`).slice(0, 3)}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="gc" title="Gasto por categoría" />
          {stats.gastos_categoria.length === 0 ? (
            <p className="text-sm text-[var(--ax-muted)]">Sin gastos en la temporada.</p>
          ) : (
            stats.gastos_categoria.map((g) => <BarRow key={g.categoria} label={g.categoria} value={`${money(g.total)} · ${pct(Number(g.total), sumG)}%`} pct={pct(Number(g.total), sumG)} />)
          )}
        </Card>
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="if" title="Ingreso por fuente" />
          {stats.ingresos_fuente.length === 0 ? (
            <p className="text-sm text-[var(--ax-muted)]">Sin ingresos en la temporada.</p>
          ) : (
            stats.ingresos_fuente.map((g) => <BarRow key={g.categoria} label={g.categoria} value={`${money(g.total)} · ${pct(Number(g.total), sumI)}%`} pct={pct(Number(g.total), sumI)} />)
          )}
        </Card>
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="mor" title="Cuotas al día y morosidad" />
          <BarRow
            label="Cuotas al día"
            value={stats.cuotas.total ? `${pct(stats.cuotas.pagadas, stats.cuotas.total)}%` : '—'}
            pct={stats.cuotas.total ? pct(stats.cuotas.pagadas, stats.cuotas.total) : 0}
          />
          {stats.morosos.map((m) => (
            <Row
              key={m.nombre}
              title={m.nombre}
              sub={`${money(m.monto)} pendientes`}
              chip={
                <Chip tone="orange">
                  {m.meses} {Number(m.meses) === 1 ? 'mes' : 'meses'}
                </Chip>
              }
            />
          ))}
        </Card>
        <Card className="flex flex-col gap-3">
          <CardHeader id="proy" title="Proyección del saldo" />
          <p className="font-display text-[56px] leading-none text-[var(--ax-text)]">{money(stats.proyeccion)}</p>
          <p className="text-[13px] text-[var(--ax-muted)]">Saldo estimado al {shortDate(stats.temporada.hasta)}, según el promedio de los últimos 3 meses.</p>
        </Card>
        <Card className="flex flex-col gap-3">
          <CardHeader id="costo" title="Costo por jugador y por partido" />
          {!teamFlag(usage, 'costo_jugador') ? (
            <LockedFeature label="Costo por jugador y por partido" plan="Élite" />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-display text-[44px] leading-none">{stats.costo_jugador_mes != null ? money(stats.costo_jugador_mes) : '—'}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">Costo por jugador al mes</p>
              </div>
              <div>
                <p className="font-display text-[44px] leading-none">{stats.costo_partido != null ? money(stats.costo_partido) : '—'}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">Costo por partido</p>
              </div>
            </div>
          )}
        </Card>
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="comp" title="Comparativa entre temporadas" />
          {!teamFlag(usage, 'comparativa_finanzas') ? (
            <LockedFeature label="Comparativa financiera entre temporadas" plan="Élite" />
          ) : (
            (stats.temporadas ?? []).map((t) => (
              <Row
                key={t.anio}
                title={`Temporada ${t.anio}`}
                sub={`Ingresos ${money(t.ingresos)} · Gastos ${money(t.gastos)}`}
                right={<span className="text-sm font-semibold tabular-nums">{money(Number(t.ingresos) - Number(t.gastos))}</span>}
              />
            ))
          )}
        </Card>
      </div>
    </>
  )
}
