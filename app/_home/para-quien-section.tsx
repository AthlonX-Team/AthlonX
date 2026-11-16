import { SectionHead } from './section-head'
import { audiences } from './home-data'

// Para quién: cada perfil con su primer paso, para que sepa por dónde empezar.
export function ParaQuien() {
  return (
    <section aria-labelledby="para-quien-titulo" className="px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHead id="para-quien-titulo" eyebrow="Para quién" title="Equipos, entrenadores y jugadores" />
        <ul className="grid gap-5 md:grid-cols-3">
          {audiences.map(({ icon: Icon, title, text, step }) => (
            <li key={title} className="flex flex-col rounded-[10px] border border-white/15 bg-[#0b1d2c]/85 p-8 backdrop-blur-sm">
              <Icon className="text-[#B4FF45]" size={30} aria-hidden="true" />
              <h3 className="font-display mt-5 text-4xl uppercase leading-none">{title}</h3>
              <p className="mt-4 leading-7 text-slate-300">{text}</p>
              <div className="mt-auto border-t border-white/10 pt-5">
                <p className="font-heading text-xs font-bold uppercase tracking-[.2em] text-slate-400">Primer paso</p>
                <p className="mt-2 font-semibold text-[#B4FF45]">{step}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
