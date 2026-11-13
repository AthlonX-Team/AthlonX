'use client'

import type { ReactNode } from 'react'

export function CardRow({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 sm:gap-6 lg:grid-cols-2 lg:items-start">{children}</div>
}
