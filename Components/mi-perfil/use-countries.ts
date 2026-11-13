'use client'

import { useEffect, useState } from 'react'
import { fallbackCountries, loadCountries } from '../../lib/mi-perfil/utils-2';
import type { Country } from '../../lib/mi-perfil/types';

export function useCountries(): Country[] {
  const [countries, setCountries] = useState<Country[]>(fallbackCountries)
  useEffect(() => {
    void loadCountries().then(setCountries)
  }, [])
  return countries
}
