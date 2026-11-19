import { CalendarDays } from 'lucide-react'
import { Release, releaseAnchor, releaseDate } from './types'

// Una versión: número, título principal, fecha y un bloque por tema.
export function ReleaseArticle({ release, latest }: { release: Release; latest: boolean }) {
  const date = releaseDate(release.published_at)
  return (
    <article id={releaseAnchor(release.version)} aria-labelledby={`${releaseAnchor(release.version)}-titulo`} className="scroll-mt-28 border-t border-white/10 pt-12">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display rounded-full bg-[#B4FF45]/15 px-4 py-1.5 text-2xl uppercase leading-none tracking-wide text-[#d9ffb1]">{release.version}</span>
        {latest && <span className="font-heading rounded-full border border-[#B4FF45]/40 px-3 py-1 text-xs font-bold uppercase tracking-[.2em] text-[#B4FF45]">Última versión</span>}
      </div>
      <h2 id={`${releaseAnchor(release.version)}-titulo`} className="font-display mt-5 text-5xl uppercase leading-[.95] text-white md:text-6xl">
        {release.title}
      </h2>
      {date && (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-400">
          <CalendarDays size={16} aria-hidden="true" />
          <time dateTime={release.published_at ?? undefined}>{date}</time>
        </p>
      )}
      {release.sections.length > 0 && (
        <ol className="mt-10 grid gap-4 md:grid-cols-2">
          {release.sections.map((section, index) => (
            <li key={`${section.title}-${index}`} className="rounded-[14px] border border-white/10 bg-[#061019]/80 p-6 backdrop-blur-sm">
              <p className="font-heading text-xs font-bold uppercase tracking-[.2em] text-[#B4FF45]">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="font-display mt-2 text-3xl uppercase leading-none tracking-wide text-white">{section.title}</h3>
              <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-300">{section.body}</p>
            </li>
          ))}
        </ol>
      )}
    </article>
  )
}
