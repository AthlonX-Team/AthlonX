'use client'

import { Select } from '../../mi-equipo/ui'
import { ReadValue } from './read-value'

export function SelectField({
  label,
  value,
  onChange,
  disabled = false,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  options: Array<{ value: string; label: string }>
}) {
  if (disabled) return <ReadValue label={label} value={value ? (options.find((option) => option.value === value)?.label ?? value) : ''} />
  return <Select label={label} value={value} onChange={onChange} options={options.map((option) => ({ value: option.value, label: option.label }))} />
}
