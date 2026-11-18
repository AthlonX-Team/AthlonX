'use client'

import { Button, inputClass } from '../mi-equipo/ui'
import { priceLabel } from './plan-labels'
import type { CatalogPlan } from '../../lib/account-plans'

// Dos opciones separadas para comprar un plan: pagar con tarjeta, o aplicar un código promocional.
export function PlanPurchaseOptions({
  plan,
  renewal = false,
  code,
  onCode,
  saving,
  onPay,
  onApply,
  onCancel,
}: {
  plan: CatalogPlan
  renewal?: boolean
  code: string
  onCode: (value: string) => void
  saving: boolean
  onPay: () => void
  onApply: () => void
  onCancel: () => void
}) {
  return (
    <section className="flex flex-col gap-5">
      <p className="font-display text-[30px] uppercase leading-none text-[var(--ax-accent-text)]">{renewal ? 'Renovar' : 'Comprar'} {plan.name}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="flex flex-col gap-4 rounded-[20px] border border-[var(--ax-accent)] bg-[var(--ax-surface)] p-6">
          <p className="font-display text-[26px] uppercase leading-none">Pagar con tarjeta</p>
          <p className="text-[22px] font-semibold text-[var(--ax-text)]">{priceLabel(plan)}</p>
          <p className="text-sm text-[var(--ax-muted)]">
            {renewal
              ? 'Pago de un mes. Si tu plan sigue activo, el mes nuevo se suma desde tu vencimiento: no pierdes días.'
              : 'Pago de un mes. No se renueva solo: te avisaremos por correo 3 días y 1 día antes de que venza.'}
          </p>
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
