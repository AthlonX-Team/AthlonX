'use client'

import type { TeamUsage } from '../../equipo/team-plan/types'
import { Badge, ButtonLink, Card, CardHeader } from '../ui'
import type { TeamHealth } from './use-team-overview'

// Salud del equipo: entrenador, médico y fisioterapeuta. Cuenta lesiones solo de quien las compartió.
export function HealthCard({ health, roleLabel }: { health: TeamHealth; roleLabel: string }) {
  return (
    <Card labelledBy="equipo-salud" className="flex flex-col gap-3">
      <CardHeader id="equipo-salud" title="Salud del equipo" actions={<Badge tone="success">{roleLabel}</Badge>} />
      <p className="font-display text-[48px] leading-none">{health.injured}</p>
      <p className="text-[13px] text-[var(--ax-muted)]">{`con lesión activa · ${health.available} de ${health.total} disponibles`}</p>
      <div className="mt-auto">
        <ButtonLink href="/carga-salud" variant="primary">
          Abrir salud
        </ButtonLink>
      </div>
    </Card>
  )
}

// Plan del equipo para el directivo: nombre del plan y temporada.
export function PlanCard({ plan }: { plan: TeamUsage | null }) {
  return (
    <Card labelledBy="equipo-plan" className="flex flex-col gap-3">
      <CardHeader id="equipo-plan" title="Plan del equipo" actions={<Badge tone="success">Directivo</Badge>} />
      <p className="font-display text-[48px] leading-none">{plan?.plan ?? '—'}</p>
      {plan?.season && <p className="text-[13px] text-[var(--ax-muted)]">{`Temporada ${plan.season.starts_on} – ${plan.season.ends_on}`}</p>}
    </Card>
  )
}

// Finanzas del equipo para el directivo: abre Finanzas con este equipo elegido.
export function FinanceCard({ teamId }: { teamId: string }) {
  return (
    <Card labelledBy="equipo-finanzas" className="flex flex-col gap-3">
      <CardHeader id="equipo-finanzas" title="Finanzas" subtitle="Movimientos, cuotas, reportes y cobros con Yappy." actions={<Badge tone="success">Directivo</Badge>} />
      <div className="mt-auto">
        <ButtonLink href={`/finanzas?equipo=${teamId}`} variant="primary">
          Abrir finanzas
        </ButtonLink>
      </div>
    </Card>
  )
}

// Ficha técnica: lleva a Estadísticas con este equipo elegido.
export function FichaCard({ teamId, canManage }: { teamId: string; canManage: boolean }) {
  return (
    <Card labelledBy="equipo-ficha" className="flex flex-col gap-3">
      <CardHeader id="equipo-ficha" title="Ficha técnica" />
      <p className="text-[13px] text-[var(--ax-muted)]">
        {canManage ? 'Fichas de los jugadores: registra tests y medidas. Tu propia ficha la registra otra persona.' : 'Tu ficha: atributos, medidas y resultados de tests.'}
      </p>
      <div className="mt-auto">
        <ButtonLink href={`/estadisticas?equipo=${teamId}`} variant="secondary">
          Abrir estadísticas
        </ButtonLink>
      </div>
    </Card>
  )
}
