import { SectionHead } from './section-head'
import { actions } from './home-data'

// "Qué puedes hacer hoy": cada tarjeta es una acción concreta con su resultado.
export function AccionesHoy() {
  return (
    <section aria-labelledby="acciones-titulo" className="border-y border-white/10 px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHead id="acciones-titulo" eyebrow="Hoy" title="Qué puedes hacer desde el primer día" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-5 rounded-[10px] border border-white/15 bg-[#061019]/85 p-6 backdrop-blur-sm">
              <Icon className="mt-1 shrink-0 text-[#B4FF45]" size={26} aria-hidden="true" />
              <div>
                <h3 className="font-heading text-lg font-bold leading-snug text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
