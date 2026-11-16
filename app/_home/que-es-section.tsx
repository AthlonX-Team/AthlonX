import Link from 'next/link'
import { SectionHead } from './section-head'
import { audiences, disciplines, modules, pillars } from './que-es-data'

// "¿Qué es AthlonX?": va justo debajo de la portada. Describe todo lo que hoy hace la plataforma.
export function QueEsAthlonX() {
  return (
    <section id="que-es" aria-labelledby="que-es-titulo" className="scroll-mt-24 border-t border-white/10 px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <SectionHead id="que-es-titulo" eyebrow="Nosotros" title="¿Qué es AthlonX?" />
          <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
            AthlonX es una plataforma para organizar el deporte de punta a punta: desde el torneo y la plantilla de cada equipo, hasta la asistencia, las estadísticas, la salud de los jugadores y las
            finanzas. Una sola cuenta sirve a jugadores, entrenadores, directivos, staff y organizadores.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {pillars.map((pillar) => (
            <article key={pillar.title} className="rounded-[10px] border border-white/15 bg-[#0b1d2c]/85 p-7 backdrop-blur-sm">
              <h3 className="font-display text-4xl uppercase text-[#B4FF45]">{pillar.title}</h3>
              <p className="mt-3 leading-7 text-slate-300">{pillar.text}</p>
            </article>
          ))}
        </div>

        <div className="space-y-10">
          <SectionHead eyebrow="Lo que incluye" title="Todo lo que hace la plataforma" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[10px] border border-white/15 bg-[#061019]/85 p-6 backdrop-blur-sm">
                <Icon className="text-[#B4FF45]" size={28} aria-hidden="true" />
                <h3 className="font-display mt-4 text-3xl uppercase leading-none">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <SectionHead eyebrow="Para quién" title="Cada cargo, su vista" />
            <p className="text-slate-300">Cada persona entra con su cuenta y ve lo que le corresponde según sus cargos en cada equipo u organización.</p>
            <ul className="flex flex-wrap gap-3">
              {audiences.map((item) => (
                <li key={item} className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-slate-100">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <SectionHead eyebrow="Disciplinas" title="Cada deporte tiene su lógica" />
            <ul className="grid gap-4 sm:grid-cols-2">
              {disciplines.map(({ name, detail, status, Icon }) => (
                <li key={name} className="rounded-[10px] border border-white/15 bg-[#0b1d2c]/85 p-5">
                  <p className={`font-heading text-xs font-bold uppercase tracking-[.2em] ${status === 'Disponible' ? 'text-[#B4FF45]' : 'text-slate-400'}`}>{status}</p>
                  <h3 className="font-display mt-3 flex items-center gap-3 text-4xl uppercase leading-none">
                    <Icon className="h-[0.72em] w-auto shrink-0" aria-hidden="true" />
                    <span>{name}</span>
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 rounded-[10px] border border-[#B4FF45]/30 bg-[#061019]/80 p-10 backdrop-blur-sm md:flex-row md:items-center">
          <h3 className="font-display text-4xl uppercase leading-none md:text-5xl">¿Quieres empezar con tu equipo?</h3>
          <Link
            href="/contactanos"
            className="font-heading inline-flex items-center rounded-[5px] bg-[#B4FF45] px-8 py-4 text-lg font-bold uppercase tracking-wide text-[#07131e] transition hover:bg-[#c8ff7a]"
          >
            Contáctanos
          </Link>
        </div>
      </div>
    </section>
  )
}
