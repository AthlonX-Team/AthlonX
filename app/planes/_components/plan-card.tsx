'use client'

import { Check } from 'lucide-react'
import { HomeCta } from '../../_home/home-cta'
import { PublicPlan } from './types'

// Insignia de cada plan, igual que en la portada.
const badges: Record<string, string> = {
  atleta_pro: 'Para jugadores',
  entrenador_pro: 'Para entrenadores',
  team_pro: 'Para equipos',
}

function badgeOf(plan: PublicPlan, free: boolean) {
  if (free) return 'Plan por defecto'
  if (plan.kind === 'grupo') return 'AX Club'
  return badges[plan.code] ?? (plan.account_type === 'organizacion' ? 'Para organizaciones' : plan.account_type === 'equipo' ? 'Para equipos' : 'Pro')
}

// Tarjeta de plan con el mismo diseño que la sección Planes de la portada.
export function PlanCard({ plan, baseName }: { plan: PublicPlan; baseName: string | null }) {
  const free = !plan.price_pending && Number(plan.monthly_price) === 0
  const name = plan.account_type === 'equipo' && plan.name === 'Pro' ? 'Equipo Pro' : plan.name
  return (
    <article className={`relative flex flex-col overflow-hidden rounded-[10px] border bg-[#061019]/85 p-7 backdrop-blur-sm ${free ? 'border-white/15' : 'border-[#B4FF45]/35'}`}>
      <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${free ? 'bg-white/20' : 'bg-gradient-to-r from-[#B4FF45] to-transparent'}`} />
      <span
        className={`font-heading w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[.2em] ${
          free ? 'border border-white/20 text-slate-300' : 'bg-[#B4FF45]/15 text-[#d9ffb1]'
        }`}
      >
        {badgeOf(plan, free)}
      </span>
      <h3 className="font-display mt-6 text-5xl uppercase leading-none text-white">{name}</h3>
      {plan.tagline && <p className="mt-3 min-h-[3rem] text-sm leading-6 text-slate-300">{plan.tagline}</p>}
      <p className="mt-6 flex items-baseline gap-2">
        {plan.price_pending ? (
          <span className="font-display text-4xl leading-none text-white">Precio por definir</span>
        ) : (
          <>
            <span className="font-display text-6xl leading-none text-white">{free ? '$0' : `$${Number(plan.monthly_price).toFixed(2)}`}</span>
            <span className="text-sm text-slate-400">{free ? 'Gratis' : 'al mes'}</span>
          </>
        )}
      </p>
      {plan.annual_enabled && plan.annual_price !== null && <p className="mt-2 text-sm text-slate-400">o ${Number(plan.annual_price).toFixed(2)} al año</p>}
      {plan.kind === 'grupo' && <p className="mt-2 text-sm text-slate-400">Hasta {plan.seats} cuentas · solo mensual</p>}
      {baseName && <p className="mt-7 text-sm font-semibold text-white">Todo lo de {baseName}, más:</p>}
      <ul className={`${baseName ? 'mt-3' : 'mt-7'} space-y-3`}>
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm leading-6 text-slate-200">
            <Check className="mt-1 shrink-0 text-[#B4FF45]" size={16} aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
      {/* El botón queda abajo de la tarjeta, con aire fijo sobre la última función. */}
      <div className="mt-auto pt-10">
        <HomeCta
          mode="register"
          label={free ? 'Empezar gratis' : `Elegir ${name}`}
          className={[
            'inline-flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3.5 font-bold transition',
            free ? 'border border-white/75 text-white hover:bg-white/10' : 'bg-[#B4FF45] text-[#10151b] hover:bg-[#c8ff7a]',
          ].join(' ')}
        />
      </div>
    </article>
  )
}
