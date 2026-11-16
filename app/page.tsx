'use client'

import { ArrowRight, BarChart3, CalendarCheck, ClipboardList } from 'lucide-react'
import Link from 'next/link'
import SiteFooter from '../Components/site-footer'
import { useSignedIn } from '../Components/use-signed-in'
import { AccionesHoy } from './_home/acciones-section'
import { Cierre } from './_home/cierre-section'
import { HomeCta } from './_home/home-cta'
import { ParaQuien } from './_home/para-quien-section'
import { PlanesHome } from './_home/planes-section'
import { Preguntas } from './_home/preguntas-section'
import { QueEsAthlonX } from './_home/que-es-section'

// Resumen bajo la portada: lo que se hace con AthlonX, en tres datos.
const highlights = [
  { icon: ClipboardList, title: 'Convocatorias', text: 'Convoca a tu plantilla por fecha' },
  { icon: CalendarCheck, title: 'Asistencia', text: 'Confirma en un toque cada actividad' },
  { icon: BarChart3, title: 'Rendimiento', text: 'Mide a cada jugador con tests por atributo' },
]

export default function Home() {
  const signedIn = useSignedIn() === true

  return (
    <main className="overflow-hidden text-white">
      <section className="relative isolate flex min-h-[calc(100vh-92px)] items-center bg-cover bg-center px-6 py-16 md:px-14 lg:px-24">
        <div className="mx-auto flex w-full max-w-7xl flex-col">
          <div className="max-w-3xl">
            <p className="font-heading mb-6 text-xs font-semibold uppercase tracking-[.30em] text-slate-300">Para equipos, jugadores y entrenadores</p>
            <h1 className="font-display text-6xl font-black uppercase leading-[.9] tracking-wide md:text-8xl">
              Tu equipo, convocado y medido, <span className="text-[#B4FF45] md:block">en un solo lugar</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-slate-300 md:text-lg">
              Convoca a tu plantilla, confirma la asistencia a cada actividad, mide el rendimiento de cada jugador y mantén las cuotas al día. Empieza gratis.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {signedIn ? (
                <Link
                  href="/busqueda"
                  className={[
                    'group inline-flex items-center justify-center gap-5 rounded-full bg-[#B4FF45] px-8 py-4',
                    'font-bold text-[#10151b] shadow-[0_0_30px_rgba(180,255,69,.3)] transition hover:scale-[1.03]',
                    'hover:bg-[#c8ff7a]',
                  ].join(' ')}
                >
                  Mi cuenta <ArrowRight className="transition group-hover:translate-x-1" size={19} />
                </Link>
              ) : (
                <>
                  <HomeCta
                    mode="register"
                    label="Crear mi cuenta gratis"
                    className={[
                      'group inline-flex items-center justify-center gap-5 rounded-full bg-[#B4FF45] px-8 py-4',
                      'font-bold text-[#10151b] shadow-[0_0_30px_rgba(180,255,69,.3)] transition hover:scale-[1.03]',
                      'hover:bg-[#c8ff7a]',
                    ].join(' ')}
                  />
                  <HomeCta
                    mode="login"
                    label="Iniciar sesión"
                    className={[
                      'inline-flex items-center justify-center gap-5 rounded-full border border-white/75 bg-black/15',
                      'px-8 py-4 font-bold text-white backdrop-blur-sm transition hover:bg-white/10',
                    ].join(' ')}
                  />
                </>
              )}
            </div>
          </div>
          <div className="mt-14 grid max-w-3xl grid-cols-1 border-y border-white/15 py-5 sm:grid-cols-3 sm:divide-x sm:divide-white/15">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-4 px-2 py-3 sm:px-6">
                <Icon className="shrink-0 text-[#B4FF45]" size={29} aria-hidden="true" />
                <div>
                  <p className="font-metric text-xl font-bold">{title}</p>
                  <p className="text-sm text-slate-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <QueEsAthlonX />
      <AccionesHoy />
      <ParaQuien />
      <PlanesHome />
      <Preguntas />
      <Cierre />
      <SiteFooter />
    </main>
  )
}
