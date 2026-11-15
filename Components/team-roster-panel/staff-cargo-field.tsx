'use client'

import { StyledSelect } from '../styled-select'

// Cargo del miembro: el staff elige su cargo de la lista; los demás roles escriben un cargo visible.
export function StaffCargoField({
  role,
  value,
  onChange,
  positions,
  label,
  labelClassName,
  inputClassName,
}: {
  role: string
  value: string
  onChange: (value: string) => void
  positions: string[]
  label: string
  labelClassName: string
  inputClassName: string
}) {
  if (role === 'staff') {
    const options = [{ value: '', label: 'Elegir cargo' }, ...positions.map((name) => ({ value: name, label: name }))]
    return <StyledSelect label="Cargo" value={value} onChange={onChange} options={options} />
  }
  return (
    <label className={labelClassName}>
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ej. Entrenador principal" className={inputClassName} />
    </label>
  )
}
