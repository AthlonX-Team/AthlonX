import { SectionHead } from './section-head'
import { pillars } from './home-data'

// "¿Qué es AthlonX?": va justo debajo de la portada. Explica en qué ayuda, en tres palabras.
export function QueEsAthlonX() {
  return (
    <section id="que-es" aria-labelledby="que-es-titulo" className="scroll-mt-24 border-t border-white/10 px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <SectionHead id="que-es-titulo" eyebrow="Nosotros" title="¿Qué es AthlonX?" />
          <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
            AthlonX es la plataforma que une a equipos, jugadores y entrenadores. Convocatorias, asistencia, calendario,
            estadísticas y cuotas viven en una sola cuenta, para que cada persona sepa qué le toca hacer y cuándo.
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
      </div>
    </section>
  )
}
