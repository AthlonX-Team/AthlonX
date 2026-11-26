'use client'

import { Info } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, ButtonLink, Notice, PageHeader } from '../../mi-equipo/ui'
import { BASE_CATEGORIES, monthStart, nextMonth, Division, FinanceAccount, Movement } from '../finance-shared'
import { ActiveTeam } from '../team-plan/types'
import { Cuotas } from './cuotas'
import { Estadisticas } from './estadisticas'
import { MovementForm } from './movement-form'
import { Movimientos } from './movimientos'
import { Presupuesto } from './presupuesto'
import { Resumen } from './resumen'
import { Tabs } from './tabs'
import { YappySettings } from './yappy-settings'
import { FinanceTab, Msg } from './types'

export function TeamFinanceView({ ctx, tab }: { ctx: ActiveTeam; tab: FinanceTab }) {
  const team = ctx.team!
  const usage = ctx.usage
  const [access, setAccess] = useState<boolean | null>(null)
  const [accounts, setAccounts] = useState<FinanceAccount[]>([])
  const [movements, setMovements] = useState<Movement[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [customCats, setCustomCats] = useState<Array<{ name: string; kind: string }>>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState<Msg>(null)

  const season = usage?.season
  const historyMonths = usage?.limits?.historial_meses ?? null

  async function load() {
    if (!supabase) return
    const { data: ok } = await supabase.rpc('team_finance_access', { p_team: team.id })
    setAccess(ok === true)
    if (ok !== true) return
    const [acc, mov, div, cats] = await Promise.all([
      supabase.from('team_finance_accounts').select('id, name').eq('team_id', team.id).order('created_at'),
      supabase.from('team_finance_movements').select('*').eq('team_id', team.id).order('occurred_on', { ascending: false }).order('created_at', { ascending: false }).limit(2000),
      supabase.from('team_division_catalog').select('id, name').eq('team_id', team.id).order('created_at'),
      supabase.from('team_finance_categories').select('name, kind').eq('team_id', team.id).order('name'),
    ])
    setAccounts((acc.data ?? []) as FinanceAccount[])
    const list = ((mov.data ?? []) as Movement[]).map((m) => ({ ...m, amount: Number(m.amount) }))
    setMovements(list)
    setDivisions((div.data ?? []) as Division[])
    setCustomCats((cats.data ?? []) as Array<{ name: string; kind: string }>)
    const ids = Array.from(new Set(list.map((m) => m.created_by).filter(Boolean))) as string[]
    if (ids.length) {
      const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', ids)
      setNames(Object.fromEntries(((profs ?? []) as Array<{ id: string; full_name: string | null }>).map((p) => [p.id, p.full_name ?? 'Persona'])))
    }
  }
  useEffect(() => {
    void load()
  }, [team.id])

  async function refresh() {
    await load()
    await ctx.reload()
  }

  const thisMonth = monthStart()
  const monthMovs = movements.filter((m) => m.occurred_on >= thisMonth && m.occurred_on < nextMonth(thisMonth))
  const seasonMovs = season ? movements.filter((m) => m.occurred_on >= season.starts_on && m.occurred_on <= season.ends_on) : movements
  const categories = useMemo(() => Array.from(new Set([...BASE_CATEGORIES, ...customCats.map((c) => c.name)])), [customCats])

  const freeNotice = usage && usage.limits?.movimientos_mes != null && (
    <Notice
      tone={(usage.usage?.movimientos_mes ?? 0) >= (usage.limits.movimientos_mes ?? 0) ? 'warning' : 'neutral'}
      icon={Info}
      action={
        <ButtonLink href="/mi-perfil?seccion=cuenta&mejorar=1" variant="secondary" size="sm">
          Mejorar plan
        </ButtonLink>
      }
    >
      Plan {usage.plan}: {usage.usage?.movimientos_mes ?? 0} de {usage.limits.movimientos_mes} movimientos este mes.{historyMonths ? ` Historial de los últimos ${historyMonths} meses.` : ''}
    </Notice>
  )

  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader
          title="Finanzas"
          actions={
            access && (
              <Button variant="primary" aria-expanded={creating} onClick={() => setCreating((v) => !v)}>
                + Nuevo movimiento
              </Button>
            )
          }
        />
        {access === false && (
          <Notice tone="neutral" icon={Info}>
            Las finanzas del equipo las ven el propietario, los directivos y las personas con permiso de tesorero.
          </Notice>
        )}
        {access && (
          <>
            <Tabs active={tab} />
            {message && (
              <Notice tone={message.tone} icon={Info}>
                {message.text}
              </Notice>
            )}
            {(tab === 'resumen' || tab === 'movimientos') && freeNotice}
            {creating && (
              <MovementForm
                teamId={team.id}
                usage={usage}
                accounts={accounts}
                divisions={divisions}
                categories={categories}
                onCancel={() => setCreating(false)}
                onSaved={async (text) => {
                  setCreating(false)
                  setMessage({ tone: 'success', text })
                  await refresh()
                }}
                onCategory={refresh}
              />
            )}
            {tab === 'resumen' && (
              <Resumen teamId={team.id} teamName={team.name} usage={usage} monthMovs={monthMovs} seasonMovs={seasonMovs} movements={movements} names={names} onChange={refresh} setMessage={setMessage} />
            )}
            {tab === 'movimientos' && (
              <Movimientos teamId={team.id} usage={usage} movements={movements} divisions={divisions} categories={categories} names={names} onChange={refresh} setMessage={setMessage} />
            )}
            {tab === 'cuotas' && <Cuotas teamId={team.id} usage={usage} divisions={divisions} onChange={refresh} setMessage={setMessage} />}
            {tab === 'presupuesto' && <Presupuesto teamId={team.id} usage={usage} movements={movements} categories={categories} onChange={refresh} setMessage={setMessage} />}
            {tab === 'estadisticas' && <Estadisticas teamId={team.id} usage={usage} />}
            {tab === 'yappy' && <YappySettings teamId={team.id} />}
          </>
        )}
      </div>
    </main>
  )
}
