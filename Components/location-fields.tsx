'use client'

import { ATHLONX_COUNTRIES } from '../lib/location-options'
import { PlacePicker } from './place-picker'
import { StyledSelect } from './styled-select'

type LocationFieldsProps = {
  country: string
  city: string
  onCountryChange?: (value: string) => void
  onCityChange: (value: string) => void
  variant?: 'dark' | 'light' | 'panel'
  required?: boolean
  className?: string
}

export function LocationFields({ country, city, onCountryChange, onCityChange, variant = 'dark', required = false, className = '' }: LocationFieldsProps) {
  return (
    <div className={`grid gap-3 sm:grid-cols-2 ${className}`}>
      <StyledSelect
        label="País"
        value={country}
        onChange={(value) => onCountryChange?.(value)}
        options={ATHLONX_COUNTRIES.map((item) => ({ value: item.value, label: item.label }))}
        required={required}
        variant={variant}
      />
      <PlacePicker label="Ciudad" country={country} value={city} onChange={onCityChange} required={required} />
    </div>
  )
}
