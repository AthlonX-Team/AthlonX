import Link from 'next/link'
import { disciplines } from './home-data'
import { HomeCta } from './home-cta'

// Cierre: disciplinas disponibles y la llamada final para crear la cuenta.
export function Cierre() {
  return (
    <section className="px-6 pb-24 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[10px] border border-[#B4FF45]/30 bg-[#061019]/80 p-10 backdrop-blur-sm md:flex-row md:items-center">
          <div className="space-y-3">
            <h2 className="font-display text-5xl uppercase leading-none md:text-6xl">¿Listo para organizar tu equipo?</h2>
            <p className="text-slate-300">Crea tu cuenta y prepara tu primera fecha hoy mismo.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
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
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-slate-400" aria-label="Disciplinas">
          <li className="font-heading font-bold uppercase tracking-[.2em] text-slate-300">Disciplinas</li>
          {disciplines.map(({ name, detail, status, Icon }) => (
            <li key={name} className="flex items-center gap-2">
              <Icon className="h-[1.1em] w-auto" aria-hidden="true" />
              <span className="font-semibold text-slate-200">{name}</span>
              <span>· {detail}</span>
              <span className={status === 'Disponible' ? 'text-[#B4FF45]' : 'text-slate-500'}>({status.toLowerCase()})</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
