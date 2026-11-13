import { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { supabase } from '../../../../../../lib/supabase';
import { PersonalType } from '../../../types';
import type { usePersonaltypessheetState } from '../../_hooks/use-personal-types-sheet-state';
import type { createPersonaltypessheetPart1 } from './part-1';

export function createPersonaltypessheetPart2(ctx: ReturnType<typeof usePersonaltypessheetState> & ReturnType<typeof createPersonaltypessheetPart1>) {
  const { types, userId, onChanged, setConfirmDeleteFor, setConfirmReset, newLabel, setNewLabel, newColor, setBusy, setMessage, fail, saveOrder, moveTo } = ctx

  // Con teclado: el asa responde a las flechas arriba y abajo.
    async function moveWithKeys(event: ReactKeyboardEvent<HTMLDivElement>, index: number) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      const to = event.key === 'ArrowUp' ? index - 1 : index + 1
      if (to < 0 || to >= types.length) return
      const ids = moveTo(types.map((type) => type.id), index, to)
      await saveOrder(ids)
    }
  async function remove(type: PersonalType) {
      if (!supabase) return
      setBusy(true)
      const { error } = await supabase.from('personal_event_types').delete().eq('id', type.id)
      setBusy(false)
      if (error) return fail(error)
      setConfirmDeleteFor(null)
      setMessage({ tone: 'success', text: 'Tipo borrado. Las actividades que lo usaban conservan su categoría.' })
      await onChanged()
    }
  async function add() {
      const label = newLabel.trim()
      if (!label || label.length > 40) return setMessage({ tone: 'danger', text: 'Escribe un nombre de 1 a 40 caracteres.' })
      if (!supabase) return
      setBusy(true)
      const { error } = await supabase.from('personal_event_types').insert({ user_id: userId, category: 'other', label, color: newColor, sort_order: types.length + 1 })
      setBusy(false)
      if (error) return fail(error)
      setNewLabel('')
      setMessage({ tone: 'success', text: `Etiqueta "${label}" guardada.` })
      await onChanged()
    }
  async function reset() {
      if (!supabase) return
      setBusy(true)
      const { error } = await supabase.rpc('personal_types_reset_defaults')
      setBusy(false)
      if (error) return fail(error)
      setConfirmReset(false)
      setMessage({ tone: 'success', text: 'Nombres predefinidos restablecidos.' })
      await onChanged()
    }

  return {
    moveWithKeys,
    remove,
    add,
    reset,
  }
}
