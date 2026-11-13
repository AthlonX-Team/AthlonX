'use client'

import type { ReactNode } from 'react'

export function RowList({ children }: { children: ReactNode }) {
  return <div className="-my-1 divide-y divide-[var(--ax-line)]">{children}</div>
}
