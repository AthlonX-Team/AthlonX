'use client'

import { useEffect, useState } from 'react'
import SiteFooter from '../../Components/site-footer'
import { supabase } from '../../lib/supabase'
import { ReleaseArticle } from './_components/release-article'
import { filterReleases, MAX_VISIBLE, ReleaseFilters } from './_components/release-filters'
import { Release } from './_components/types'
import { VersionsIndex } from './_components/versions-index'

// Versiones publicadas desde el panel administrativo. Solo se muestran las que tienen estado publicada.
export default function NovedadesPage() {
  const [releases, setReleases] = useState<Release[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const matches = filterReleases(releases, query, from, to)
  const shown = matches.slice(0, MAX_VISIBLE)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return setLoading(false)
      const { data } = await supabase.rpc('platform_public_releases')
      if (!active) return
      setReleases((data ?? []) as Release[])
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return (
    <main className="text-white">
      <section className="px-6 pb-12 pt-16 md:px-14 lg:px-24">
        <div className="mx-auto max-w-7xl">
          <p className="font-heading mb-6 text-xs font-semibold uppercase tracking-[.30em] text-slate-300">Novedades</p>
          <h1 className="font-display text-6xl font-black uppercase leading-[.9] tracking-wide md:text-8xl">
            Lo nuevo
            <span className="block text-[#B4FF45]">en AthlonX</span>
          </h1>
        </div>
      </section>

      <section className="px-6 pb-20 md:px-14 lg:px-24">
        <div className="mx-auto max-w-7xl">
          {loading && <p className="text-slate-300">Cargando novedades…</p>}
          {!loading && releases.length === 0 && <p className="text-slate-300">Todavía no hay versiones publicadas.</p>}
          {releases.length > 0 && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16">
              <VersionsIndex
                releases={shown}
                total={matches.length}
                filters={<ReleaseFilters releases={releases} query={query} onQuery={setQuery} from={from} onFrom={setFrom} to={to} onTo={setTo} />}
              />
              <div className="min-w-0 space-y-16">
                {shown.map((release) => (
                  <ReleaseArticle key={release.version} release={release} latest={release.version === releases[0]?.version} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
