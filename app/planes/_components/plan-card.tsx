'use client'

import { formatUsd } from '../../../lib/admin'
import { PublicPlan } from './types'

export function PlanCard({ plan, baseName }: { plan: PublicPlan; baseName: string | null }) {
  const free = !plan.price_pending && plan.monthly_price === 0
  return (
    <article className="flex flex-col rounded-[20px] border border-white/10 bg-white/[0.03] p-7">
      <h3 className="font-display text-4xl uppercase text-white">{plan.name}</h3>
      {plan.tagline && <p className="mt-1 text-sm text-slate-300">{plan.tagline}</p>}
      <p className="mt-5 text-3xl font-semibold text-white">
        {plan.price_pending ? 'Precio por definir' : free ? 'Gratis' : formatUsd(plan.monthly_price)}
        {!plan.price_pending && !free && <span className="text-base font-normal text-slate-300"> / mes</span>}
      </p>
      {plan.annual_enabled && plan.annual_price !== null && <p className="mt-1 text-sm text-slate-300">o {formatUsd(plan.annual_price)} al año</p>}
      {plan.kind === 'grupo' && <p className="mt-1 text-sm text-slate-300">Hasta {plan.seats} cuentas · solo mensual</p>}
      <div className="my-6 h-px bg-white/10" />
      {baseName && <p className="mb-3 text-sm font-semibold text-white">Todo lo de {baseName}, más:</p>}
      <ul className="space-y-2.5 text-sm leading-6 text-slate-200">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2">
            <span aria-hidden="true" className="text-[#B4FF45]">
              ✓
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
