'use client'

import { Check, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loadAccountPlan, type AccountPlan, type AccountType } from '../../lib/account-plans'
import { Button, Notice } from '../mi-equipo/ui'
import { Card } from './ui'
import { limitLabel, priceLabel } from './plan-labels'
import { PlanRenewals } from './plan-renewals'
import { PlanUpgrade } from './plan-upgrade'

// Plan actual de la cuenta, según el diseño aprobado en REDISEÑO (Mi perfil · Cuenta).
export function PlanCard({ accountType, accountId, withFeatures = false }: { accountType: AccountType; accountId: string; withFeatures?: boolean }) {
  const [plan, setPlan] = useState<AccountPlan | null>(null)
  const [upgrading, setUpgrading] = useState(false)
  const [renewing, setRenewing] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    try {
      setPlan(await loadAccountPlan(accountType, accountId))
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  // Los enlaces "Mejorar plan" de otras pantallas llegan con ?mejorar=1 y abren la vista de planes.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('mejorar') !== '1') return
    setUpgrading(true)
    url.searchParams.delete('mejorar')
    window.history.replaceState(null, '', url.toString())
  }, [])

  useEffect(() => {
    void refresh()
    // Recarga solo cuando cambia la cuenta mostrada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountType, accountId])

  if (upgrading && plan) {
    return (
      <PlanUpgrade
        accountType={accountType}
        accountId={accountId}
        currentCodes={plan.active_codes}
        initialSelected={renewing}
        onBack={() => {
          setUpgrading(false)
          setRenewing(null)
        }}
        onActivated={async () => {
          setUpgrading(false)
          setRenewing(null)
          await refresh()
        }}
      />
    )
  }

  return (
    <Card title="Plan actual">
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      {plan && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-display text-[44px] uppercase leading-none text-[var(--ax-accent-text)]">{plan.name}</p>
            <Button variant="primary" className="w-[180px]" onClick={() => setUpgrading(true)}>
              Mejorar plan
            </Button>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span className="font-semibold text-[var(--ax-text)]">Precio: {plan.is_free ? 'Gratis' : priceLabel(plan)}</span>
            {accountType === 'organizacion' ? (
              <>
                <span className="text-[var(--ax-muted)]">{limitLabel(plan.limits?.equipos_afiliados, 'equipos afiliados')}</span>
                <span className="text-[var(--ax-muted)]">
                  {plan.limits?.eventos_mes === null || plan.limits?.eventos_mes === undefined ? 'Eventos sin límite' : `${plan.limits.eventos_mes} eventos al mes`}
                </span>
              </>
            ) : accountType === 'equipo' ? (
              <>
                <span className="text-[var(--ax-muted)]">
                  {plan.limits?.jugadores_division === null || plan.limits?.jugadores_division === undefined
                    ? 'Divisiones y jugadores sin límite'
                    : `Hasta ${plan.limits.jugadores_division} jugadores por división`}
                </span>
                <span className="text-[var(--ax-muted)]">
                  {plan.limits?.eventos_mes === null || plan.limits?.eventos_mes === undefined ? 'Eventos sin límite' : `${plan.limits.eventos_mes} eventos al mes`}
                </span>
              </>
            ) : (
              <span className="text-[var(--ax-muted)]">
                {plan.personal_activity_monthly_limit !== null ? `${plan.personal_activity_monthly_limit} actividades personales por mes` : 'Actividades personales ilimitadas'}
              </span>
            )}
            <span className="text-[var(--ax-muted)]">
              {/* ends_at es el primer instante sin plan: se muestra el último día activo (incluye el día de gracia). */}
              {plan.ends_at
                ? `Activo hasta el ${new Date(new Date(plan.ends_at).getTime() - 1).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Panama' })}`
                : 'Sin vencimiento'}
            </span>
          </div>
          <PlanRenewals
            accountType={accountType}
            accountId={accountId}
            onRenew={(code) => {
              setRenewing(code)
              setUpgrading(true)
            }}
          />
          {withFeatures && plan.features.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-muted)]">Incluye</p>
              <ul className="grid gap-2 text-sm text-[var(--ax-text-secondary)] sm:grid-cols-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-accent-text)]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </Card>
  )
}
