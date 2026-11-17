'use client'

import { Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatUsd } from '../../lib/admin'
import { loadUpgradePlans, redeemPlanCode, type AccountType, type CatalogPlan } from '../../lib/account-plans'
import { Button, Notice, inputClass } from '../mi-equipo/ui'
import { priceLabel } from './plan-labels'

// Mejorar plan: tres planes, botón Volver a cuenta y tarjeta de código promocional, como en el diseño.
export function PlanUpgrade({
  accountType,
  accountId,
  currentCodes,
  onBack,
  onActivated,
}: {
  accountType: AccountType
  accountId: string
  currentCodes: string[]
  onBack: () => void
  onActivated: () => void | Promise<void>
}) {
  const [plans, setPlans] = useState<CatalogPlan[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const promoRef = useRef<HTMLElement>(null)
  const selectedPlan = plans.find((plan) => plan.code === selected) ?? null

  useEffect(() => {
    loadUpgradePlans(accountType)
      .then(setPlans)
      .catch((err: Error) => setMessage({ tone: 'danger', text: err.message }))
  }, [accountType])

  // Al pulsar Comprar, el campo del código aparece y se muestra en pantalla.
  useEffect(() => {
    if (selected) promoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [selected])

  async function apply() {
    if (!selected) {
      setMessage({ tone: 'danger', text: 'Elige un plan con el botón Comprar.' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const result = await redeemPlanCode(accountType, accountId, selected, code)
      setMessage({ tone: 'success', text: `Plan ${result.plan} activado.` })
      await onActivated()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="secondary" onClick={onBack}>
          ← Volver a cuenta
        </Button>
      </div>
      <p className="font-display text-[44px] uppercase leading-none text-[var(--ax-accent-text)]">Mejorar plan</p>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.filter((plan) => Number(plan.monthly_price) > 0 || plan.price_pending).map((plan) => {
          const current = currentCodes.includes(plan.code)
          return (
            <article key={plan.code} className={`flex flex-col gap-3 rounded-[20px] border bg-[var(--ax-surface)] p-6 ${current ? 'border-[var(--ax-accent)]' : 'border-[var(--ax-line)]'}`}>
              <p className="font-display text-[44px] uppercase leading-none text-[var(--ax-accent-text)]">{plan.name}</p>
              <p className="text-[22px] font-semibold text-[var(--ax-text)]">{priceLabel(plan)}</p>
              {plan.annual_enabled && plan.annual_price !== null && <p className="text-[13px] text-[var(--ax-muted)]">o {formatUsd(plan.annual_price)} al año</p>}
              <ul className="flex flex-col gap-1.5 text-[13px] text-[var(--ax-text)]">
                {plan.features.map((feature) => (
                  <li key={feature}>✓ {feature}</li>
                ))}
              </ul>
              <div className="mt-auto pt-3">
                {current ? (
                  <Button variant="secondary" disabled className="w-full">
                    Plan actual
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                      setSelected(plan.code)
                      setMessage(null)
                    }}
                  >
                    Comprar {plan.name}
                  </Button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {message && !selectedPlan && (
        <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>
          {message.text}
        </Notice>
      )}
      {selectedPlan && (
        <section ref={promoRef} className="flex flex-col gap-4 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6">
          <p className="font-display text-[30px] uppercase leading-none text-[var(--ax-accent-text)]">Código promocional para {selectedPlan.name}</p>
          {message && (
            <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>
              {message.text}
            </Notice>
          )}
          <input className={inputClass} placeholder="Ingresa tu código" value={code} onChange={(e) => setCode(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setSelected(null)
                setCode('')
                setMessage(null)
              }}
            >
              Cancelar
            </Button>
            <Button variant="primary" className="w-[200px]" disabled={saving || !code.trim()} onClick={() => void apply()}>
              Aplicar código
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
