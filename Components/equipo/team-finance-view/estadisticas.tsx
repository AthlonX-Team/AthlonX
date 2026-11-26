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
  // Escala al monto más alto real (antes tenía un mínimo de $1 y un cobro de $0.01 medía menos de 2 px).
  const max = Math.max(...stats.monthly.flatMap((m) => [Number(m.ingresos), Number(m.gastos)]), 0) || 1
  // Un monto distinto de cero siempre se ve: al menos 6 px.
  const barHeight = (value: number) => (value > 0 ? Math.max(6, (164 * value) / max) : 0)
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
        <div className="flex h-[228px] items-end justify-between gap-1 overflow-x-auto" role="img" aria-label="Ingresos y gastos de los últimos 12 meses">
          {stats.monthly.map((m) => (
            <div key={m.mes} className="flex min-w-[36px] flex-1 flex-col items-center gap-2">
              {/* Montos encima del par de barras (ingreso arriba, gasto abajo), para que su tamaño tenga contexto. */}
              <div className="flex h-[196px] flex-col items-center justify-end">
                {(Number(m.ingresos) > 0 || Number(m.gastos) > 0) && (
                  <div className="mb-1 flex flex-col items-center text-[10px] font-semibold leading-tight tabular-nums">
                    {Number(m.ingresos) > 0 && <span className="text-[var(--ax-accent-text)]">{money(m.ingresos)}</span>}
                    {Number(m.gastos) > 0 && <span className="text-[var(--ax-info-text)]">{money(m.gastos)}</span>}
                  </div>
                )}
                <div className="flex items-end gap-1">
                  <span className="w-3.5 rounded-t-[4px] bg-[var(--ax-accent)]" style={{ height: `${barHeight(Number(m.ingresos))}px` }} title={`Ingresos ${money(m.ingresos)}`} />
                  <span className="w-3.5 rounded-t-[4px] bg-[var(--ax-info-text)]" style={{ height: `${barHeight(Number(m.gastos))}px` }} title={`Gastos ${money(m.gastos)}`} />
                </div>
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
        {/* Costo por jugador y comparativa: solo si el plan los incluye; no se anuncian a quien no los tiene. */}
        {teamFlag(usage, 'costo_jugador') && (
        <Card className="flex flex-col gap-3">
          <CardHeader id="costo" title="Costo por jugador y por partido" />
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
        </Card>
        )}
        {teamFlag(usage, 'comparativa_finanzas') && (
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="comp" title="Comparativa entre temporadas" />
            {(stats.temporadas ?? []).map((t) => (
              <Row
                key={t.anio}
                title={`Temporada ${t.anio}`}
                sub={`Ingresos ${money(t.ingresos)} · Gastos ${money(t.gastos)}`}
                right={<span className="text-sm font-semibold tabular-nums">{money(Number(t.ingresos) - Number(t.gastos))}</span>}
              />
            ))}
        </Card>
        )}
      </div>
    </>
  )
}
