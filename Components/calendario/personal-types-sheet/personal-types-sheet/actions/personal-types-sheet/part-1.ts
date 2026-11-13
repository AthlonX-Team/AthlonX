import { PointerEvent as ReactPointerEvent } from 'react';
import { supabase } from '../../../../../../lib/supabase';
import { PersonalType } from '../../../types';
import { LONG_PRESS_MS } from '../../../utils';
import type { usePersonaltypessheetState } from '../../_hooks/use-personal-types-sheet-state';

export function createPersonaltypessheetPart1(ctx: ReturnType<typeof usePersonaltypessheetState>) {
  const { types, onChanged, setOpenColorFor, drafts, setDrafts, setBusy, message, setMessage, setLiftedId, localOrder, setLocalOrder, liftedRef, orderRef, pressRef, rowRefs } = ctx

  const list = localOrder
      ? localOrder.map((id) => types.find((type) => type.id === id)).filter((type): type is PersonalType => Boolean(type))
      : types
  function fail(error: { message: string }) {
      setMessage({ tone: 'danger', text: error.message.includes('duplicate') || error.message.includes('unique') ? 'Ya tienes un tipo con ese nombre.' : error.message })
    }
  async function rename(type: PersonalType) {
      const label = (drafts[type.id] ?? type.label).trim()
      if (label === type.label) return setDrafts((current) => { const next = { ...current }; delete next[type.id]; return next })
      if (!label || label.length > 40) return setMessage({ tone: 'danger', text: 'El nombre debe tener entre 1 y 40 caracteres.' })
      if (!supabase) return
      setBusy(true)
      const { error } = await supabase.from('personal_event_types').update({ label }).eq('id', type.id)
      setBusy(false)
      if (error) return fail(error)
      setDrafts((current) => { const next = { ...current }; delete next[type.id]; return next })
      setMessage({ tone: 'success', text: 'Nombre guardado.' })
      await onChanged()
    }
  async function recolor(type: PersonalType, color: string) {
      if (!supabase || color === type.color) return setOpenColorFor(null)
      setBusy(true)
      const { error } = await supabase.from('personal_event_types').update({ color }).eq('id', type.id)
      setBusy(false)
      if (error) return fail(error)
      setOpenColorFor(null)
      await onChanged()
    }
  async function saveOrder(ids: string[]) {
      if (!supabase) return
      const { error } = await supabase.rpc('personal_types_reorder', { p_ids: ids })
      if (error) return fail(error)
      await onChanged()
    }
  // Mueve un tipo a otra posición de la lista (índice de origen y de destino).
    function moveTo(ids: string[], from: number, to: number) {
      const next = [...ids]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    }
  function onRowPointerDown(event: ReactPointerEvent<HTMLLIElement>, type: PersonalType) {
      const target = event.target as HTMLElement
      // Los campos y botones de la fila siguen funcionando; solo el asa o el área libre levantan el tipo.
      if (target.closest('input, select, textarea') || (target.closest('button') && !target.closest('[data-grip]'))) return
      const press = pressRef.current
      press.pointerId = event.pointerId
      press.startY = event.clientY
      press.el = event.currentTarget
      press.timer = window.setTimeout(() => {
        liftedRef.current = type.id
        const ids = list.map((item) => item.id)
        orderRef.current = ids
        setLiftedId(type.id)
        setLocalOrder(ids)
        press.el?.setPointerCapture?.(press.pointerId)
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12)
      }, LONG_PRESS_MS)
    }
  function onRowPointerMove(event: ReactPointerEvent<HTMLLIElement>) {
      const press = pressRef.current
      if (!liftedRef.current) {
        // Si se mueve antes de tiempo es un desplazamiento normal: se cancela el levantamiento.
        if (press.timer !== null && Math.abs(event.clientY - press.startY) > 8) {
          window.clearTimeout(press.timer)
          press.timer = null
        }
        return
      }
      event.preventDefault()
      const ids = orderRef.current ?? []
      const from = ids.indexOf(liftedRef.current)
      let to = ids.length - 1
      for (let index = 0; index < ids.length; index += 1) {
        const rect = rowRefs.current[ids[index]]?.getBoundingClientRect()
        if (rect && event.clientY < rect.top + rect.height / 2) { to = index; break }
      }
      if (from >= 0 && to !== from) {
        const next = moveTo(ids, from, to)
        orderRef.current = next
        setLocalOrder(next)
      }
    }
  async function onRowPointerUp() {
      const press = pressRef.current
      if (press.timer !== null) window.clearTimeout(press.timer)
      press.timer = null
      if (!liftedRef.current) return
      const ids = orderRef.current ?? []
      const original = types.map((type) => type.id)
      liftedRef.current = null
      setLiftedId(null)
      if (ids.join() !== original.join()) {
        setBusy(true)
        await saveOrder(ids)
        setBusy(false)
      }
      setLocalOrder(null)
      orderRef.current = null
    }

  return {
    list,
    fail,
    rename,
    recolor,
    saveOrder,
    moveTo,
    onRowPointerDown,
    onRowPointerMove,
    onRowPointerUp,
  }
}
