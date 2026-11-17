import Link from 'next/link'
import { disciplines } from './home-data'
import { HomeCta } from './home-cta'
import { PitchLines } from './pitch-lines'

// Cierre: un panel con líneas de cancha, la llamada final y las disciplines disponibles.
export function Cierre() {
  return (
    <section className="px-6 pb-24 md:px-14 lg:px-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[14px] border border-[#B4FF45]/30 bg-[#061019]/85 p-10 md:p-16">
        <PitchLines />
        <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="space-y-5">
            <h2 className="font-display text-6xl uppercase leading-[.9] md:text-7xl">
              ¿Listo para organizar <span className="text-[#B4FF45]">tu equipo?</span>
            </h2>
            <p className="max-w-lg text-lg text-slate-300">Crea tu cuenta y prepara tu primera fecha hoy mismo.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <HomeCta
              mode="register"
              label="Crear mi cuenta gratis"
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#B4FF45] px-8 py-4 font-bold text-[#10151b] transition hover:bg-[#c8ff7a]"
            />
            <Link href="/contactanos" className="inline-flex items-center justify-center rounded-full border border-white/75 px-8 py-4 font-bold text-white transition hover:bg-white/10">
              Contáctanos
            </Link>
          </div>
        </div>
        <ul className="relative mt-14 flex flex-wrap gap-3" aria-label="Disciplinas">
          {disciplines.map(({ name, detail, status, Icon }) => (
            <li key={name} className="flex items-center gap-3 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm">
              <Icon className="h-[1.1em] w-auto" aria-hidden="true" />
              <span className="font-semibold text-white">{name}</span>
              <span className="text-slate-400">{detail}</span>
              <span className={status === 'Disponible' ? 'font-bold text-[#B4FF45]' : 'text-slate-500'}>· {status.toLowerCase()}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
