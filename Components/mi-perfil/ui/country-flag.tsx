'use client'

import * as Flags from 'country-flag-icons/react/3x2'

export function CountryFlag({ flagCode, name }: { flagCode: string; name: string }) {
  const key = flagCode.toUpperCase() as keyof typeof Flags
  const Flag = Flags[key]
  if (!Flag) return null
  return <Flag title={`Bandera de ${name}`} className="h-[14px] w-[21px] shrink-0 rounded-[2px]" />
}

// Teléfono de cualquier país: selector con buscador, bandera y código, y el número con el formato del país.
