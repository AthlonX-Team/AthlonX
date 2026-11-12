'use client'

import { ReactNode } from 'react';

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ax-text-secondary)]">{children}</span>
}
