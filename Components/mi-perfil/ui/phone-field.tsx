'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { cx, inputClass, useDismiss } from '../../mi-equipo/ui'
import type { Country } from '../../../lib/mi-perfil/types'
import type { CountryCode } from 'libphonenumber-js'
import { formatNational, joinPhone, phoneCountries, phoneError, splitPhone } from '../../../lib/phone'
import { CountryFlag } from './country-flag'
import { countryName, labelClass } from './utils'

export function PhoneField({ label, value, onChange, disabled = false }: { label: string; value: string; onChange: (value: string) => void; disabled?: boolean; countries?: Country[] }) {
  const [iso, setIso] = useState<CountryCode>(() => splitPhone(value).iso)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const numberRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  useDismiss(wrapperRef, open, () => setOpen(false))
  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  // Si el valor cambia desde fuera (descartar cambios), el país se toma del número guardado.
  const parts = splitPhone(value, iso)
  useEffect(() => {
    if (parts.iso !== iso && value) setIso(parts.iso)
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  if (disabled) {
    const shown = value ? splitPhone(value) : null
    return (
      <div className="min-w-0 space-y-1.5">
        <span className={labelClass}>{label}</span>
        <p className={cx('flex min-h-6 items-center gap-2 text-[15px]', value ? 'text-[var(--ax-text)]' : 'text-[var(--ax-muted)]')}>
          {shown && <CountryFlag flagCode={shown.iso} name={countryName(shown.iso)} />}
          {value || 'Sin registrar'}
        </p>
      </div>
    )
  }

  const countries = phoneCountries()
  const selected = countries.find((country) => country.iso === iso) ?? countries[0]
  const term = query.trim().toLowerCase().replace(/^\+/, '')
  const filtered = term ? countries.filter((country) => country.name.toLowerCase().includes(term) || country.dialCode.startsWith(term) || country.iso.toLowerCase() === term) : countries
  const error = phoneError(value)

  function pick(next: CountryCode) {
    setIso(next)
    setOpen(false)
    setQuery('')
    onChange(joinPhone(next, formatNational(next, parts.national)))
    window.requestAnimationFrame(() => numberRef.current?.focus())
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <span className={labelClass}>{label}</span>
      <div ref={wrapperRef} className="relative flex gap-2">
        <button
          type="button"
          aria-label={`País del teléfono: ${selected.name} +${selected.dialCode}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((current) => !current)}
          className={cx(
            'flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] border bg-[var(--ax-surface-sunken)] px-2.5 text-sm ' +
            'text-[var(--ax-text)] transition-[border-color] duration-150 hover:border-[var(--ax-muted)]',
            open ? 'border-[var(--ax-accent-text)]' : error ? 'border-[var(--ax-danger-line)]' : 'border-[var(--ax-line-strong)]'
          )}
        >
          <CountryFlag flagCode={selected.iso} name={selected.name} />
          <span className="tabular-nums">+{selected.dialCode}</span>
          <ChevronDown size={14} aria-hidden="true" className={cx('text-[var(--ax-muted)] transition-transform duration-150', open && 'rotate-180')} />
        </button>
        <input
          ref={numberRef}
          inputMode="tel"
          autoComplete="tel-national"
          aria-label={`${label}: número`}
          aria-invalid={Boolean(error)}
          className={cx(inputClass, 'min-w-0 flex-1 tabular-nums', error && 'border-[var(--ax-danger-line)]')}
          value={parts.national}
          placeholder={iso === 'PA' ? '6000-0000' : 'Número'}
          onChange={(event) => onChange(joinPhone(iso, formatNational(iso, event.target.value)))}
        />
        {open && (
          <div className={'ax-drop-in absolute left-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-[var(--ax-line-strong)] ' +
            'bg-[var(--ax-surface-raised)] p-1.5 shadow-[var(--ax-shadow-pop)]'}>
            <label className="relative mb-1.5 block">
              <span className="sr-only">Buscar país</span>
              <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && filtered[0]) {
                    event.preventDefault()
                    pick(filtered[0].iso)
                  }
                }}
                placeholder="Buscar país o código"
                className={cx(inputClass, 'h-9 pl-8')}
              />
            </label>
            <ul id={listId} role="listbox" aria-label="País del teléfono" className="max-h-64 overflow-y-auto">
              {filtered.length ? (
                filtered.map((country) => {
                  const active = country.iso === iso
                  return (
                    <li key={country.iso} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => pick(country.iso)}
                        className={cx(
                          'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm',
                          active ? 'bg-[var(--ax-accent-soft)] font-semibold text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]'
                        )}
                      >
                        <CountryFlag flagCode={country.iso} name={country.name} />
                        <span className="min-w-0 flex-1 truncate">{country.name}</span>
                        <span className={cx('tabular-nums', active ? '' : 'text-[var(--ax-muted)]')}>+{country.dialCode}</span>
                      </button>
                    </li>
                  )
                })
              ) : (
                <li className="px-2.5 py-3 text-[13px] text-[var(--ax-muted)]">No hay países con “{query}”.</li>
              )}
            </ul>
          </div>
        )}
      </div>
      {error && (
        <span role="alert" className="block text-xs text-[var(--ax-danger-text)]">
          {error}
        </span>
      )}
    </div>
  )
}
