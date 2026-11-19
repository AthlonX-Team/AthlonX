'use client'

import { useState } from 'react'
import { PlanCard } from '../planes/_components/plan-card'
import { PlanTabs } from '../planes/_components/plan-tabs'
import { AccountKind } from '../planes/_components/types'
import { usePublicPlans } from '../planes/_components/use-public-plans'

// Planes: las mismas tarjetas de /planes, con los datos de Panel admin → Planes.
// Con el selector por tipo de cuenta: Para ti (Free y los Pro por rol), Para tu equipo y Para tu organización.
export function PlanesHome() {
  const { plans, loading } = usePublicPlans()
  const [tab, setTab] = useState<AccountKind>('persona')
  const visible = plans.filter((plan) => plan.kind === 'individual' && plan.account_type === tab)
  const nameOf = (code: string | null) => plans.find((plan) => plan.code === code)?.name ?? null

  return (
    <section id="planes" aria-labelledby="planes-titulo" className="scroll-mt-24 px-6 py-24 md:px-14 lg:px-24">
      <div className="mx-auto max-w-7xl space-y-14">
        <h2 id="planes-titulo" className="font-display text-6xl uppercase leading-[.9] md:text-7xl">
          Empieza gratis, <span className="text-[#B4FF45]">sube de nivel</span>
        </h2>
        <PlanTabs tab={tab} onTab={setTab} hint="Elige tu plan Pro según cómo participes. ¿Compites y además diriges? Combina Atleta Pro y Entrenador Pro. ¿Gestionas un grupo? Los equipos cuentan con su propio plan: Equipo Pro." />
        {loading && <p className="text-slate-300">Cargando planes…</p>}
        {!loading && visible.length === 0 && <p className="text-slate-300">Todavía no hay planes publicados para este tipo de cuenta.</p>}
        <div className={`grid gap-5 md:grid-cols-2 ${visible.length >= 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
          {visible.map((plan) => (
            <PlanCard key={plan.code} plan={plan} baseName={nameOf(plan.includes_plan)} />
          ))}
        </div>
      </div>
    </section>
  )
}
