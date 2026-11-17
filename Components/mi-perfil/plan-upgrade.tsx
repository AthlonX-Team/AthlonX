'use client'

import { Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatUsd } from '../../lib/admin'
import { loadUpgradePlans, redeemPlanCode, type AccountType, type CatalogPlan } from '../../lib/account-plans'
import { supabase } from '../../lib/supabase'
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
  const [autoRenew, setAutoRenew] = useState(false)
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

  async function pay() {
    if (!selected) return
    setSaving(true)
    setMessage(null)
    try {
      if (!supabase) throw new Error('La conexión no está disponible.')
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
      const response = await fetch('/api/pagos/crear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ accountType, accountId, planCode: selected, promoCode: code.trim() || null, autoRenew }),
      })
      const result = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !result.url) {
        if (result.error?.includes('US$ 0')) {
          await apply()
          return
        }
        throw new Error(result.error || 'No se pudo preparar el pago.')
      }
      window.location.assign(result.url)
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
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
          <label className="flex items-start gap-3 text-sm text-[var(--ax-text)]">
            <input type="checkbox" checked={autoRenew} onChange={(event) => setAutoRenew(event.target.checked)} className="mt-1 accent-[var(--ax-accent)]" />
            <span>
              Activar renovación automática mensual
              <span className="block text-xs text-[var(--ax-muted)]">Puedes desactivarla después. PagueloFacil procesa el cobro recurrente.</span>
            </span>
          </label>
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
            <Button variant="primary" className="w-[220px]" disabled={saving} onClick={() => void pay()}>
              Pagar con tarjeta
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
