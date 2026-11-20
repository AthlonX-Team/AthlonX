'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cx, inputClass } from '../../mi-equipo/ui'
import { ReadValue } from './read-value'
import { labelClass } from './utils'
import { EMAIL_MAX_LENGTH } from '../../../lib/email'

export function Field({
  label,
  value,
  onChange,
  disabled = false,
  type = 'text',
  maxLength,
  hint,
  placeholder,
  as = 'input',
  autoComplete,
  error,
}: {
  label: string
  value: string
  onChange?: (value: string) => void
  disabled?: boolean
  type?: string
  maxLength?: number
  hint?: string
  placeholder?: string
  as?: 'input' | 'textarea'
  autoComplete?: string
  error?: string
}) {
  const [revealed, setRevealed] = useState(false)
  const limit = maxLength ?? (type === 'email' ? EMAIL_MAX_LENGTH : undefined)
  const isPassword = type === 'password'
  if (disabled && !isPassword) {
    if (as === 'textarea')
      return (
        <div className="space-y-1.5">
          <span className="sr-only">{label}</span>
          <p className={cx('whitespace-pre-line text-[15px] leading-6', value ? 'text-[var(--ax-text-secondary)]' : 'text-[var(--ax-muted)]')}>{value || 'Sin descripción todavía.'}</p>
        </div>
      )
    return <ReadValue label={label} value={value} hint={hint} />
  }
  const fieldClass = cx(inputClass, error && 'border-[var(--ax-danger-line)]')
  return (
    <label className="block min-w-0 space-y-1.5">
      <span className={labelClass}>{label}</span>
      {as === 'textarea' ? (
        <textarea
          className={cx(fieldClass, 'h-auto min-h-[120px] resize-y py-2.5 leading-6')}
          value={value}
          maxLength={limit}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
        />
      ) : (
        <span className="relative block">
          <input
            className={cx(fieldClass, isPassword && 'pr-11')}
            type={isPassword && revealed ? 'text' : type}
            value={value}
            disabled={disabled}
            maxLength={limit}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            onChange={(event) => onChange?.(event.target.value)}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setRevealed((current) => !current)}
              aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              title={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className={'absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] ' +
                'hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]'}
            >
              {revealed ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            </button>
          )}
        </span>
      )}
      {error ? (
        <span role="alert" className="block text-xs text-[var(--ax-danger-text)]">
          {error}
        </span>
      ) : (
        hint && <span className="block text-xs text-[var(--ax-muted)]">{hint}</span>
      )}
    </label>
  )
}

// Campo bloqueado: se ve en edición pero no se puede cambiar (edad calculada, correo actual).
