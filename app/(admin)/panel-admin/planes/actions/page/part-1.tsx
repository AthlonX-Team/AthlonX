'use client'

import { callPanel } from '../../../../../../Components/admin/admin-shell';
import { validatePlan } from '../../../../../../lib/admin';
import { Draft, Plan } from '../../_components/types';
import { limitLabels, toDraft } from '../../_components/utils';
import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { plans, setPlans, group, draft, setDraft, setSaving, setMessage } = ctx

  async function load() {
      const data = await callPanel<Plan[]>('platform_list_plans')
      setPlans(data)
      setDraft((current) => {
        if (!current) return current
        const fresh = data.find((plan) => plan.code === current.code)
        return fresh ? toDraft(fresh) : current
      })
    }
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
      setDraft((current) => (current ? { ...current, [key]: value } : current))
    }
  const inGroup = (plan: Plan) => (group === 'grupo' ? plan.kind === 'grupo' : plan.kind === 'individual' && plan.account_type === group)
  const listed = plans.filter(inGroup)
  const baseOptions = draft ? plans.filter((plan) => plan.account_type === draft.accountType && plan.code !== draft.code) : []
  async function save() {
      if (!draft) return
      const features = draft.features.split('\n').map((line) => line.trim()).filter(Boolean)
      const limit = draft.limit.trim() === '' ? null : Number(draft.limit)
      const annual = draft.annualEnabled ? Number(draft.annual) : null
      const problem = validatePlan({
        name: draft.name,
        kind: draft.kind,
        monthly: Number(draft.monthly),
        annualEnabled: draft.annualEnabled,
        annual,
        seats: Number(draft.seats),
        limit,
        features,
      })
      if (problem) return setMessage({ tone: 'danger', text: problem })
      const limits: Record<string, number | null> = {}
      for (const [key, value] of Object.entries(draft.limits)) {
        if (value.trim() === '') { limits[key] = null; continue }
        const parsed = Number(value)
        if (!Number.isInteger(parsed) || parsed < 0) return setMessage({ tone: 'danger', text: `El límite "${limitLabels[key] ?? key}" debe ser un número entero o quedar vacío (sin límite).` })
        limits[key] = parsed
      }
      const sort = Number(draft.sort)
      if (!Number.isInteger(sort)) return setMessage({ tone: 'danger', text: 'El orden debe ser un número entero.' })
  
      setSaving(true)
      setMessage(null)
      try {
        await callPanel('platform_save_plan_v2', {
          p_code: draft.code,
          p_name: draft.name.trim(),
          p_monthly: Number(draft.monthly),
          p_annual_enabled: draft.annualEnabled,
          p_annual: annual,
          p_seats: Number(draft.seats),
          p_limit: limit,
          p_features: features,
          p_active: draft.active,
          p_tagline: draft.tagline,
          p_includes: draft.includes || null,
          p_limits: limits,
          p_flags: draft.flags,
          p_sort: sort,
          p_price_pending: draft.pricePending,
        })
        setMessage({ tone: 'success', text: 'Plan guardado. Los cambios aparecen en la página pública de planes.' })
        await load()
      } catch (err) {
        setMessage({ tone: 'danger', text: (err as Error).message })
      } finally {
        setSaving(false)
      }
    }

  return {
    load,
    update,
    inGroup,
    listed,
    baseOptions,
    save,
  }
}
