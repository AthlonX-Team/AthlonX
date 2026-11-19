'use client'

import { useEffect, useState } from 'react'
import SiteFooter from '../../Components/site-footer'
import { PlanCard } from './_components/plan-card'
import { AccountKind } from './_components/types'
import { PlanTabs } from './_components/plan-tabs'
import { tabs } from './_components/utils'
import { usePublicPlans } from './_components/use-public-plans'

export default function PlanesPage() {
  const { plans, loading } = usePublicPlans()
  const [tab, setTab] = useState<AccountKind>('persona')

  useEffect(() => {
    const fromHash = tabs.find((item) => `#${item.hash}` === window.location.hash)
    if (fromHash) setTab(fromHash.id)
  }, [])

  function choose(next: AccountKind) {
    setTab(next)
    const hash = tabs.find((item) => item.id === next)?.hash
    if (hash) window.history.replaceState(null, '', `#${hash}`)
  }

  const visible = plans.filter((plan) => plan.kind === 'individual' && plan.account_type === tab)
  const groups = tab === 'persona' ? plans.filter((plan) => plan.kind === 'grupo') : []
  const nameOf = (code: string | null) => plans.find((plan) => plan.code === code)?.name ?? null

  return (
    <main className="text-white">
      <section className="px-6 pb-10 pt-16 md:px-14 lg:px-24">
        <div className="mx-auto max-w-7xl">
          <p className="font-heading mb-6 text-xs font-semibold uppercase tracking-[.30em] text-slate-300">Planes</p>
          <h1 className="font-display text-6xl font-black uppercase leading-[.9] tracking-wide md:text-8xl">Elige tu plan</h1>

          <PlanTabs tab={tab} onTab={choose} className="mt-10" />
        </div>
      </section>

      <section className="px-6 pb-16 md:px-14 lg:px-24">
        <div className="mx-auto max-w-7xl space-y-14">
          {loading && <p className="text-slate-300">Cargando planes…</p>}
          {!loading && visible.length === 0 && <p className="text-slate-300">Todavía no hay planes publicados para este tipo de cuenta.</p>}

          <div className={`grid gap-6 md:grid-cols-2 ${visible.length >= 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
            {visible.map((plan) => (
              <PlanCard key={plan.code} plan={plan} baseName={nameOf(plan.includes_plan)} />
            ))}
          </div>

          {tab === 'persona' && <p className="text-sm text-slate-300">Staff y directivo son gratis. Sus herramientas vienen del plan de su equipo u organización.</p>}

          {groups.length > 0 && (
            <div>
              <h2 className="font-display mb-6 text-3xl uppercase tracking-wide text-[#B4FF45]">AX Club · planes de grupo</h2>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {groups.map((plan) => (
                  <PlanCard key={plan.code} plan={plan} baseName={nameOf(plan.includes_plan)} />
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
