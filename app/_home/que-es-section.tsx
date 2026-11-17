import { pillars } from './home-data'

// "¿Qué es AthlonX?": diseño editorial. Título grande y fijo a la izquierda; a la derecha, tres pasos numerados.
export function QueEsAthlonX() {
  return (
    <section id="que-es" aria-labelledby="que-es-titulo" className="scroll-mt-24 border-t border-white/10 px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-heading text-xs font-semibold uppercase tracking-[.3em] text-[#B4FF45]">Nosotros</p>
          <h2 id="que-es-titulo" className="font-display mt-5 text-6xl font-black uppercase leading-[.9] tracking-wide md:text-7xl">
            ¿Qué es
            <span className="block text-[#B4FF45]">AthlonX?</span>
          </h2>
          <p className="mt-8 max-w-md text-base leading-7 text-slate-300 md:text-lg">
            Una plataforma que reemplaza los cuadernos de control y los grupos de mensajes. Desde la plantilla hasta las finanzas, cada persona ve lo que le corresponde según su rol.
          </p>
        </div>
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {pillars.map((pillar, index) => (
            <li key={pillar.title} className="grid grid-cols-[auto_1fr] gap-6 py-9 md:gap-10">
              <span className="font-display text-5xl leading-none text-[#B4FF45]/70 md:text-6xl" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="font-display text-4xl uppercase leading-none md:text-5xl">{pillar.title}</h3>
                <p className="mt-4 max-w-md leading-7 text-slate-300">{pillar.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
