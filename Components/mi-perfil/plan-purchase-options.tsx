'use client'

import { Button, inputClass } from '../mi-equipo/ui'
import { priceLabel } from './plan-labels'
import type { CatalogPlan } from '../../lib/account-plans'

// Dos opciones separadas para comprar un plan: pagar con tarjeta, o aplicar un código promocional.
export function PlanPurchaseOptions({
  plan,
  code,
  onCode,
  autoRenew,
  onAutoRenew,
  saving,
  onPay,
  onApply,
  onCancel,
}: {
  plan: CatalogPlan
  code: string
  onCode: (value: string) => void
  autoRenew: boolean
  onAutoRenew: (value: boolean) => void
  saving: boolean
  onPay: () => void
  onApply: () => void
  onCancel: () => void
}) {
  return (
    <section className="flex flex-col gap-5">
      <p className="font-display text-[30px] uppercase leading-none text-[var(--ax-accent-text)]">Comprar {plan.name}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="flex flex-col gap-4 rounded-[20px] border border-[var(--ax-accent)] bg-[var(--ax-surface)] p-6">
          <p className="font-display text-[26px] uppercase leading-none">Pagar con tarjeta</p>
          <p className="text-[22px] font-semibold text-[var(--ax-text)]">{priceLabel(plan)}</p>
          <label className="flex items-start gap-3 text-sm text-[var(--ax-text)]">
            <input type="checkbox" checked={autoRenew} onChange={(event) => onAutoRenew(event.target.checked)} className="mt-1 accent-[var(--ax-accent)]" />
            <span>
              Activar renovación automática mensual
              <span className="block text-xs text-[var(--ax-muted)]">Puedes desactivarla después. PagueloFacil procesa el cobro recurrente.</span>
            </span>
          </label>
          <Button variant="primary" className="mt-auto w-full" disabled={saving} onClick={onPay}>
            Pagar con tarjeta
          </Button>
        </article>
        <article className="flex flex-col gap-4 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6">
          <p className="font-display text-[26px] uppercase leading-none">Código promocional</p>
          <p className="text-sm text-[var(--ax-muted)]">Si tienes un código, aplícalo aquí. No necesitas pagar con tarjeta si el código cubre el plan.</p>
          <input className={inputClass} placeholder="Escribe tu código" value={code} onChange={(event) => onCode(event.target.value)} />
          <Button variant="secondary" className="mt-auto w-full" disabled={saving || !code.trim()} onClick={onApply}>
            Aplicar código
          </Button>
        </article>
      </div>
      <div className="flex justify-end">
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </section>
  )
}
