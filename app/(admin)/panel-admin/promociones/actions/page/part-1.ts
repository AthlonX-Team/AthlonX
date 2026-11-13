'use client'

import { callPanel } from '../../../../../../Components/admin/admin-shell';
import { validatePromo, normalizePromoCode } from '../../../../../../lib/admin';
import { Promo } from '../../_components/types';
import { endIso, startIso } from '../../_components/utils';
import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { setPromos, editingId, setEditingId, code, setCode, type, setType, amount, setAmount, plans, setPlans, maxUses, setMaxUses, starts, setStarts, ends, setEnds, active, setActive, setSaving, setMessage } = ctx

  async function load() {
      setPromos(await callPanel<Promo[]>('platform_list_promos'))
    }
  function clearForm() {
      setEditingId(null)
      setCode('')
      setType('percent')
      setAmount('')
      setPlans(['pro_completo'])
      setMaxUses('')
      setStarts(new Date().toISOString().slice(0, 10))
      setEnds('')
      setActive(true)
    }
  function openPromo(promo: Promo) {
      setEditingId(promo.id)
      setCode(promo.code)
      setType(promo.discount_type)
      setAmount(String(promo.amount))
      setPlans(promo.applies_to_plans)
      setMaxUses(promo.max_uses === null ? '' : String(promo.max_uses))
      setStarts(promo.starts_at.slice(0, 10))
      setEnds(promo.ends_at ? promo.ends_at.slice(0, 10) : '')
      setActive(promo.is_active)
    }
  function togglePlan(planCode: string) {
      setPlans((current) => (current.includes(planCode) ? current.filter((p) => p !== planCode) : [...current, planCode]))
    }
  async function save() {
      const numericAmount = Number(amount)
      const uses = maxUses.trim() === '' ? null : Number(maxUses)
      const problem = validatePromo({
        code,
        type,
        amount: numericAmount,
        maxUses: uses,
        starts: startIso(starts),
        ends: ends ? endIso(ends) : null,
      })
      if (problem) return setMessage({ tone: 'danger', text: problem })
      if (plans.length === 0) return setMessage({ tone: 'danger', text: 'Elige al menos un plan.' })
  
      setSaving(true)
      setMessage(null)
      try {
        await callPanel('platform_save_promo', {
          p_id: editingId,
          p_code: normalizePromoCode(code),
          p_type: type,
          p_amount: numericAmount,
          p_plans: plans,
          p_max_uses: uses,
          p_starts: startIso(starts),
          p_ends: ends ? endIso(ends) : null,
          p_active: active,
        })
        setMessage({ tone: 'success', text: editingId ? 'Código actualizado.' : 'Código creado.' })
        clearForm()
        await load()
      } catch (err) {
        setMessage({ tone: 'danger', text: (err as Error).message })
      } finally {
        setSaving(false)
      }
    }

  return {
    load,
    clearForm,
    openPromo,
    togglePlan,
    save,
  }
}
