'use client'

import { Check } from 'lucide-react'
import { HomeCta } from './home-cta'
import { useHomePlans } from './use-home-plans'

// Planes: Free por defecto y tres Pro por rol. Los Pro llevan una barra de color arriba.
export function PlanesHome() {
  const plans = useHomePlans()
  return (
    <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-24 px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 id="planes-titulo" className="font-display text-6xl uppercase leading-[.9] md:text-7xl">
            Empieza gratis, <span className="text-[#B4FF45]">sube de nivel</span>
          </h2>
          <p className="max-w-lg leading-7 text-slate-300">El Pro se compra por rol. Si juegas y entrenas, eliges Atleta Pro y Entrenador Pro. Un equipo tiene su propio Equipo Pro.</p>
        </div>
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const free = plan.price === '0.00'
            return (
              <li key={plan.name} className={`relative flex flex-col overflow-hidden rounded-[10px] border bg-[#061019]/85 p-7 backdrop-blur-sm ${free ? 'border-white/15' : 'border-[#B4FF45]/35'}`}>
                <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${free ? 'bg-white/20' : 'bg-gradient-to-r from-[#B4FF45] to-transparent'}`} />
                <span
                  className={`font-heading w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[.2em] ${
                    free ? 'border border-white/20 text-slate-300' : 'bg-[#B4FF45]/15 text-[#d9ffb1]'
                  }`}
                >
                  {plan.badge}
                </span>
                <h3 className="font-display mt-6 text-5xl uppercase leading-none">{plan.name}</h3>
                <p className="mt-3 min-h-[3rem] text-sm leading-6 text-slate-300">{plan.tagline}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-6xl leading-none text-white">{free ? '$0' : `$${plan.price}`}</span>
                  <span className="text-sm text-slate-400">{plan.period}</span>
                </p>
                <ul className="mt-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm leading-6 text-slate-200">
                      <Check className="mt-1 shrink-0 text-[#B4FF45]" size={16} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <HomeCta
                  mode="register"
                  label={free ? 'Empezar gratis' : `Elegir ${plan.name}`}
                  className={[
                    'mt-auto inline-flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3.5 font-bold transition',
                    free ? 'mt-10 border border-white/75 text-white hover:bg-white/10' : 'mt-10 bg-[#B4FF45] text-[#10151b] hover:bg-[#c8ff7a]',
                  ].join(' ')}
                />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
