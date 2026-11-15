'use client'

import type { StatInput } from '../../../lib/stat-inputs'

// Valor de un test ajustado con botones: − y + en los saltos de la medición. No se escribe con teclado.
export function FichaValueStepper({ input, value, onChange }: { input: StatInput; value: number; onChange: (next: number) => void }) {
  const change = (delta: number) => onChange(Math.min(input.max ?? Infinity, Math.max(input.min ?? -Infinity, Number((value + delta).toFixed(input.decimals)))))
  const button = [
    'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--ax-line-strong)]',
    'bg-[var(--ax-surface-raised)] px-3 text-sm font-semibold text-[var(--ax-text)] transition-colors hover:bg-[var(--ax-hover)]',
  ].join(' ')
  const format = (step: number) => step.toFixed(input.decimals)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {[...input.steps].reverse().map((step) => (
        <button key={`menos-${step}`} type="button" className={button} onClick={() => change(-step)} aria-label={`Restar ${format(step)} ${input.unit}`}>
          −{format(step)}
        </button>
      ))}
      <output aria-live="polite" aria-label={input.label} className="flex min-w-[8ch] items-baseline justify-center gap-1.5 px-2 text-center">
        <span className="font-display text-5xl leading-none text-[var(--ax-text)]">{value.toFixed(input.decimals)}</span>
        <span className="text-sm font-semibold text-[var(--ax-muted)]">{input.unit}</span>
      </output>
      {input.steps.map((step) => (
        <button key={`mas-${step}`} type="button" className={button} onClick={() => change(step)} aria-label={`Sumar ${format(step)} ${input.unit}`}>
          +{format(step)}
        </button>
      ))}
    </div>
  )
}
