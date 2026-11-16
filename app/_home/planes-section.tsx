import { Check } from 'lucide-react'
import { SectionHead } from './section-head'
import { plans } from './home-data'
import { HomeCta } from './home-cta'

// Planes: Free por defecto y Pro. El precio viene de home-data.ts.
export function PlanesHome() {
  return (
    <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-24 border-y border-white/10 px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHead id="planes-titulo" eyebrow="Planes" title="Empieza gratis. Pasa a Pro cuando lo necesites" />
        <ul className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className={[
                'relative flex flex-col rounded-[10px] border bg-[#061019]/85 p-8 backdrop-blur-sm',
                plan.highlight ? 'border-[#B4FF45] shadow-[0_0_40px_rgba(180,255,69,.12)]' : 'border-white/15',
              ].join(' ')}
            >
              <span
                className={[
                  'font-heading w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[.2em]',
                  plan.highlight ? 'bg-[#B4FF45] text-[#07131e]' : 'border border-white/20 text-slate-300',
                ].join(' ')}
              >
                {plan.badge}
              </span>
              <h3 className="font-display mt-6 text-5xl uppercase leading-none">{plan.name}</h3>
              <p className="mt-3 text-slate-300">{plan.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-6xl leading-none text-white">{plan.price === '0.00' ? '$0' : `$${plan.price}`}</span>
                <span className="text-sm text-slate-400">{plan.period}</span>
              </p>
              <ul className="mt-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm leading-6 text-slate-200">
                    <Check className="mt-1 shrink-0 text-[#B4FF45]" size={16} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <HomeCta
                mode="register"
                label={plan.highlight ? 'Elegir Pro' : 'Empezar gratis'}
                className={[
                  'mt-10 inline-flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3.5 font-bold transition',
                  plan.highlight ? 'bg-[#B4FF45] text-[#10151b] hover:bg-[#c8ff7a]' : 'border border-white/75 text-white hover:bg-white/10',
                ].join(' ')}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
