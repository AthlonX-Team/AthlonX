import { pillars } from './home-data'
import { PitchLines } from './pitch-lines'
import { Ticker } from './ticker'

const keywords = ['Convocatorias', 'Asistencia', 'Tests por atributo', 'Tabla de posiciones', 'Cuotas', 'Calendario', 'Finanzas']

// "¿Qué es AthlonX?": título grande con contorno, pilares escalonados y una franja de palabras clave.
export function QueEsAthlonX() {
  return (
    <section id="que-es" aria-labelledby="que-es-titulo" className="scroll-mt-24">
      <div className="relative overflow-hidden px-6 py-24 md:px-14 lg:px-24">
        <PitchLines />
        <div className="relative mx-auto grid max-w-7xl gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h2 id="que-es-titulo" className="font-display text-7xl font-black uppercase leading-[.85] tracking-wide md:text-8xl">
              ¿Qué es
              <span className="block text-transparent" style={{ WebkitTextStroke: '2px #B4FF45' }}>
                AthlonX?
              </span>
            </h2>
            <p className="mt-10 max-w-xl text-lg leading-8 text-slate-300">
              Una plataforma que reemplaza los cuadernos de control y los grupos de mensajes. Desde la plantilla hasta las finanzas, cada persona ve lo que le corresponde según su rol.
            </p>
          </div>
          <ol className="space-y-5 lg:col-span-5 lg:pt-10">
            {pillars.map((pillar, index) => (
              <li
                key={pillar.title}
                className={`relative overflow-hidden rounded-[10px] border border-white/10 bg-[#061019]/80 p-7 backdrop-blur-sm ${index % 2 === 1 ? 'lg:ml-12' : ''}`}
              >
                <span aria-hidden="true" className="font-display absolute -right-2 -top-4 text-[120px] leading-none text-transparent" style={{ WebkitTextStroke: '1px rgba(180,255,69,.35)' }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display relative text-4xl uppercase leading-none">{pillar.title}</h3>
                <p className="relative mt-3 max-w-sm leading-7 text-slate-300">{pillar.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Ticker items={keywords} />
    </section>
  )
}
