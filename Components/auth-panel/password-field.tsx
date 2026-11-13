'use client'

import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { FieldWithIcon } from './field-with-icon'

export function PasswordField({ name, placeholder, visible, onToggle }: { name: string; placeholder: string; visible: boolean; onToggle: () => void }) {
  return (
    <FieldWithIcon icon={<LockKeyhole size={17} />}>
      <input
        required
        name={name}
        type={visible ? 'text' : 'password'}
        className="h-11 w-full bg-transparent text-sm text-[var(--ax-text)] outline-none placeholder:text-[var(--ax-muted)]"
        placeholder={placeholder}
      />
      <button
        type="button"
        aria-label={visible ? `Ocultar ${placeholder.toLowerCase()}` : `Mostrar ${placeholder.toLowerCase()}`}
        onClick={onToggle}
        className="shrink-0 cursor-pointer text-[var(--ax-muted)] transition hover:text-[var(--ax-accent-text)]"
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </FieldWithIcon>
  )
}
