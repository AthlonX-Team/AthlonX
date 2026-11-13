'use client'

import { useState } from 'react'
import { choiceTypes, emptyQuestion } from './constants'
import type { DraftQuestion } from './types'

// Preguntas del borrador: alta, cambio de tipo y texto, opciones y quitar.
export function useDraftQuestions() {
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()])

  function updateQuestion(index: number, patch: Partial<DraftQuestion>) {
    setQuestions((current) =>
      current.map((q, i) => {
        if (i !== index) return q
        const next = { ...q, ...patch }
        // Al cambiar a un tipo con opciones se arranca con dos vacías, como en un formulario.
        if (patch.type && choiceTypes.includes(patch.type) && next.options.length === 0) next.options = ['', '']
        return next
      })
    )
  }

  function updateOption(qi: number, oi: number, value: string) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q)))
  }

  function addOption(qi: number) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: [...q.options, ''] } : q)))
  }

  function removeOption(qi: number, oi: number) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q)))
  }

  function addQuestion() {
    setQuestions((current) => [...current, emptyQuestion()])
  }

  function removeQuestion(index: number) {
    setQuestions((current) => current.filter((_, i) => i !== index))
  }

  return { questions, setQuestions, updateQuestion, updateOption, addOption, removeOption, addQuestion, removeQuestion }
}
