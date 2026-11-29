'use client'

import { useEffect, KeyboardEvent } from 'react'

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}
export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-[var(--ax-accent-text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ax-bg)]'
export const buttonVariants = {
  primary: 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)] hover:brightness-[1.06]',
  secondary: 'border border-[var(--ax-line-strong)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)]',
  accent: 'border border-[var(--ax-accent-line)] text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)]',
  ghost: 'text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]',
  danger: 'border border-[var(--ax-danger-line)] text-[var(--ax-danger-text)] hover:bg-[var(--ax-danger-soft)]',
}
export const buttonSizes = {
  md: 'h-10 px-4 text-sm',
  sm: 'h-9 px-3.5 text-[13px]',
  lg: 'h-11 px-5 text-sm',
}
export function buttonClass(variant: keyof typeof buttonVariants = 'secondary', size: keyof typeof buttonSizes = 'md') {
  return cx(
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] font-semibold whitespace-nowrap ' +
    'transition-[background-color,border-color,color,transform,filter] duration-150 ease-out active:scale-[.98] disabled:cursor-not-allowed ' +
    'disabled:opacity-50 disabled:active:scale-100',
    focusRing,
    buttonVariants[variant],
    buttonSizes[size]
  )
}
export const badgeTones = {
  success: 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]',
  warning: 'bg-[var(--ax-warning-soft)] text-[var(--ax-warning-text)]',
  danger: 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]',
  neutral: 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)]',
}
export function initialsOf(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AX'
  )
}
// Estilo común de los campos, sin alto: cada tipo de campo pone el suyo.
const fieldBase = cx(
  'w-full rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3 text-sm text-[var(--ax-text)] ' +
  'transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--ax-muted)] hover:border-[var(--ax-muted)] ' +
  'focus:border-[var(--ax-accent-text)] focus:shadow-[0_0_0_3px_var(--ax-accent-soft)] focus:outline-none disabled:opacity-60'
)
// Campos de una línea: alto fijo de 40 px.
export const inputClass = cx('h-10', fieldBase)
// Campos de varias líneas: el alto lo da `rows`, con relleno arriba y abajo para que el texto no quede pegado al borde.
export const textareaClass = cx('py-2.5 leading-5', fieldBase)
export function useDismiss(ref: React.RefObject<HTMLElement | null>, active: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!active) return
    function onPointer(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) onDismiss()
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [active, onDismiss, ref])
}
