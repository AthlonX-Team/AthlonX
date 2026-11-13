'use client'

import { useRef, useState } from 'react'
import { PersonalType } from '../../types'
import { palette } from '../../utils'

// Estado y valores derivados de personal-types-sheet.
export function usePersonaltypessheetState({ types, userId, onChanged, onClose }: { types: PersonalType[]; userId: string; onChanged: () => Promise<void>; onClose: () => void }) {
  const [openColorFor, setOpenColorFor] = useState<string | null>(null)
  const [confirmDeleteFor, setConfirmDeleteFor] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [newLabel, setNewLabel] = useState('')
  const [newColor, setNewColor] = useState(palette[0])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  // Orden mientras se mueve un tipo: la lista local manda hasta que se suelta.
  const [liftedId, setLiftedId] = useState<string | null>(null)
  const [localOrder, setLocalOrder] = useState<string[] | null>(null)
  const liftedRef = useRef<string | null>(null)
  const orderRef = useRef<string[] | null>(null)
  const pressRef = useRef<{ timer: number | null; pointerId: number; startY: number; el: HTMLElement | null }>({ timer: null, pointerId: -1, startY: 0, el: null })
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({})
  // Animación de reordenado: cada fila se desliza desde su posición anterior hasta la nueva (técnica FLIP).
  // La fila que se levanta no se anima, para que siga al dedo.
  const previousTops = useRef<Record<string, number>>({})
  return {
    types,
    userId,
    onChanged,
    onClose,
    openColorFor,
    setOpenColorFor,
    confirmDeleteFor,
    setConfirmDeleteFor,
    confirmReset,
    setConfirmReset,
    drafts,
    setDrafts,
    newLabel,
    setNewLabel,
    newColor,
    setNewColor,
    busy,
    setBusy,
    message,
    setMessage,
    liftedId,
    setLiftedId,
    localOrder,
    setLocalOrder,
    liftedRef,
    orderRef,
    pressRef,
    rowRefs,
    previousTops,
  }
}
