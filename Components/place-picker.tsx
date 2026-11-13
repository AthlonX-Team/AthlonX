'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

type Place = { geoname_id: number; name: string; admin1: string | null; admin2: string | null; population: number }

type PlacePickerProps = {
  label?: string
  country: string
  value: string
  onChange: (name: string) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

// Selector de ciudad o distrito: el usuario escribe unas letras y ve las coincidencias del país (datos de GeoNames).
// Si el país no tiene datos cargados, deja escribir el nombre a mano.
export function PlacePicker({ label = 'Ciudad', country, value, onChange, placeholder = 'Escribe para buscar', required = false, disabled = false, className = '' }: PlacePickerProps) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<Place[]>([])
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  // Si el valor cambia desde fuera (por ejemplo, al cargar el perfil), se refleja en el campo.
  useEffect(() => {
    setQuery(value)
  }, [value])

  // Busca con un pequeño retraso para no consultar en cada tecla.
  useEffect(() => {
    if (!open || !country || !supabase) return
    const timer = setTimeout(async () => {
      const { data } = await supabase!.rpc('search_places', { p_country: country, p_query: query, p_limit: 8 })
      setResults((data ?? []) as Place[])
    }, 200)
    return () => clearTimeout(timer)
  }, [query, country, open])

  // Cierra la lista al hacer clic fuera.
  useEffect(() => {
    function handle(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  function choose(place: Place) {
    setQuery(place.name)
    onChange(place.name)
    setOpen(false)
  }

  return (
    <div ref={boxRef} className={`relative min-w-0 ${className}`}>
      <label className="block text-[13px] font-semibold text-[var(--ax-text-secondary)]">
        {label}
        {required && <span aria-hidden="true"> *</span>}
        <input
          type="text"
          value={query}
          disabled={disabled || !country}
          required={required}
          placeholder={country ? placeholder : 'Elige primero el país'}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value)
            onChange(event.target.value)
            setOpen(true)
          }}
          className={'mt-1.5 h-11 w-full rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3 text-sm text-[var(--ax-text)] ' +
            'outline-none transition-colors duration-150 focus:border-[var(--ax-accent-text)] disabled:cursor-not-allowed disabled:opacity-50'}
        />
      </label>
      {open && results.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-1 shadow-lg">
          {results.map((place) => (
            <li key={place.geoname_id}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(place)}
                className="flex w-full cursor-pointer flex-col rounded-[8px] px-3 py-2 text-left hover:bg-[var(--ax-surface-sunken)]"
              >
                <span className="text-sm font-semibold text-[var(--ax-text)]">{place.name}</span>
                <span className="text-xs text-[var(--ax-muted)]">{[place.admin2, place.admin1].filter(Boolean).join(', ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
