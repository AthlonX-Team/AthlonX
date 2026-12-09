import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { faqs } from './home-data'

// Preguntas frecuentes: título fijo a la izquierda y respuestas numeradas a la derecha.
export function Preguntas() {
  return (
    <section aria-labelledby="preguntas-titulo" className="px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_1.4fr]">
        <h2 id="preguntas-titulo" className="font-display text-6xl uppercase leading-[.9] md:text-7xl lg:sticky lg:top-28 lg:self-start">
          Lo que más <span className="text-[#B4FF45]">nos preguntan</span>
        </h2>
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {faqs.map((faq, index) => (
            <li key={faq.q}>
              <details className="group py-7">
                <summary className="flex cursor-pointer list-none items-start gap-6">
                  <span aria-hidden="true" className="font-display text-3xl leading-none text-[#B4FF45]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-heading flex-1 text-xl font-bold text-white">{faq.q}</span>
                  <span aria-hidden="true" className="text-2xl leading-none text-[#B4FF45] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 pl-12 leading-7 text-slate-300">{faq.a}</p>
                {faq.link && (
                  <Link href={faq.link.href} className="mt-3 ml-12 inline-flex items-center gap-1.5 font-semibold text-[#B4FF45] underline-offset-4 hover:underline">
                    {faq.link.label}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
