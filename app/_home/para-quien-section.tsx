import { ArrowUpRight } from 'lucide-react'
import { audiences } from './home-data'

// Para quién: tres perfiles en columnas altas, cada uno con su primer paso en un recuadro punteado.
export function ParaQuien() {
  return (
    <section aria-labelledby="para-quien-titulo" className="px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-14">
        <h2 id="para-quien-titulo" className="font-display text-6xl uppercase leading-[.9] md:text-7xl">
          Para quién <span className="text-[#B4FF45]">es AthlonX</span>
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {audiences.map(({ icon: Icon, title, text, step }) => (
            <li key={title} className="group flex flex-col rounded-[10px] border border-white/10 bg-[#0b1d2c]/80 p-8 backdrop-blur-sm transition duration-300 hover:border-[#B4FF45]/50">
              <Icon className="text-[#B4FF45]" size={34} aria-hidden="true" />
              <h3 className="font-display mt-8 text-6xl uppercase leading-none">{title}</h3>
              <p className="mt-5 leading-7 text-slate-300">{text}</p>
              <div className="mt-auto pt-10">
                <div className="rounded-[10px] border border-dashed border-[#B4FF45]/40 p-4">
                  <p className="font-heading text-xs font-bold uppercase tracking-[.25em] text-slate-400">Primer paso</p>
                  <p className="mt-2 flex items-center justify-between gap-4 font-semibold text-white">
                    {step}
                    <ArrowUpRight className="shrink-0 text-[#B4FF45] transition group-hover:translate-x-1 group-hover:-translate-y-1" size={18} aria-hidden="true" />
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
