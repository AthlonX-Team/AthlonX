import { actions } from './home-data'

// "Qué puedes hacer desde el primer día": cuadrícula asimétrica. Las dos primeras acciones son las principales.
export function AccionesHoy() {
  return (
    <section aria-labelledby="acciones-titulo" className="px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-14">
        <h2 id="acciones-titulo" className="font-display max-w-3xl text-6xl uppercase leading-[.9] md:text-7xl">
          Qué puedes hacer <span className="text-[#B4FF45]">desde el primer día</span>
        </h2>
        <ul className="grid gap-5 lg:grid-cols-6">
          {actions.map(({ icon: Icon, title, text }, index) => {
            const featured = index < 2
            return (
              <li
                key={title}
                className={[
                  'group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[10px] border p-7 transition duration-300 hover:-translate-y-1',
                  featured ? 'border-[#B4FF45]/35 bg-gradient-to-br from-[#B4FF45]/15 via-[#061019]/85 to-[#061019]/85 lg:col-span-3' : 'border-white/10 bg-[#061019]/80 lg:col-span-2',
                  'hover:border-[#B4FF45]/60',
                ].join(' ')}
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B4FF45]/40 text-[#B4FF45]">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span aria-hidden="true" className="font-display text-5xl leading-none text-transparent" style={{ WebkitTextStroke: '1px rgba(180,255,69,.5)' }}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="mt-10">
                  <h3 className="font-heading text-2xl font-bold leading-tight text-white">{title}</h3>
                  <p className="mt-3 leading-7 text-slate-300">{text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
