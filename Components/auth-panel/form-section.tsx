'use client'

import { ReactNode } from 'react';

export function FormSection({ children }: { children: ReactNode }) {
  return <section className="space-y-3">{children}</section>
}

// Paso 1: tres tarjetas grandes. Al elegir una, el formulario entra con sus campos.
