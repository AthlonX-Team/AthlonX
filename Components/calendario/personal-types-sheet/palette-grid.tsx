'use client'

import { palette } from './utils'

export function PaletteGrid({ value, onPick, label }: { value: string; onPick: (color: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-6 gap-2 sm:grid-cols-12">
      {palette.map((color) => (
        <button
          key={color}
          type="button"
          aria-pressed={value === color}
          aria-label={`Color ${color}`}
          onClick={() => onPick(color)}
          className={[
            'h-11 w-11 cursor-pointer rounded-full border border-[var(--ax-line-strong)] transition-transform hover:scale-105 focus-visible:outline-none ' +
            'focus-visible:shadow-[0_0_0_3px_var(--ax-accent-soft)]',
            value === color ? 'ring-2 ring-[var(--ax-text)] ring-offset-2 ring-offset-[var(--ax-surface)]' : '',
          ].join(' ')}
          style={{ background: color }}
        />
      ))}
    </div>
  )
}

// Hoja para administrar los tipos de evento de la cuenta personal: renombrar, cambiar color, reordenar, agregar y borrar.
// Los predefinidos no se borran; sus nombres se pueden restablecer con confirmación.
