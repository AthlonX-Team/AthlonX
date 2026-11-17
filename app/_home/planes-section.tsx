import { Check } from 'lucide-react'
import { SectionHead } from './section-head'
import { plans } from './home-data'
import { HomeCta } from './home-cta'

// Planes: Free por defecto y Pro. El precio viene de home-data.ts.
export function PlanesHome() {
  return (
    <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-24 border-y border-white/10 px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="space-y-4">
          <SectionHead id="planes-titulo" eyebrow="Planes" title="Empieza gratis. Pasa a Pro según tu rol" />
          <p className="max-w-3xl text-slate-300">El Pro se compra por rol. Si juegas y entrenas, eliges Atleta Pro y Entrenador Pro. Un equipo tiene su propio Equipo Pro.</p>
        </div>
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className={[
                'relative flex flex-col rounded-[10px] border bg-[#061019]/85 p-8 backdrop-blur-sm',
                'border-white/15',
              ].join(' ')}
            >
              <span
                className={[
                  'font-heading w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[.2em]',
                  'border border-white/20 text-slate-300',
                ].join(' ')}
              >
                {plan.badge}
              </span>
              <h3 className="font-display mt-6 text-4xl uppercase leading-none">{plan.name}</h3>
              <p className="mt-3 text-slate-300">{plan.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-5xl leading-none text-white">{plan.price === '0.00' ? '$0' : `$${plan.price}`}</span>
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
                label={plan.price === '0.00' ? 'Empezar gratis' : `Elegir ${plan.name}`}
                className={[
                  'mt-10 inline-flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3.5 font-bold transition',
                  plan.price === '0.00' ? 'border border-white/75 text-white hover:bg-white/10' : 'bg-[#B4FF45] text-[#10151b] hover:bg-[#c8ff7a]',
                ].join(' ')}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
