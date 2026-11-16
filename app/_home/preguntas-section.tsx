import { SectionHead } from './section-head'
import { faqs } from './home-data'

// Preguntas frecuentes, en el mismo orden en que las hace quien llega por primera vez.
export function Preguntas() {
  return (
    <section aria-labelledby="preguntas-titulo" className="px-6 py-20 md:px-14 lg:px-24">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead id="preguntas-titulo" eyebrow="Preguntas" title="Lo que más nos preguntan" />
        <div className="divide-y divide-white/10 border-y border-white/10">
          {faqs.map((faq) => (
            <details key={faq.q} className="group py-5">
              <summary className="font-heading flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-bold text-white">
                {faq.q}
                <span className="text-[#B4FF45] transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-7 text-slate-300">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
