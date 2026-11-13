'use client'

import { Lock } from 'lucide-react';
import { labelClass } from './utils';

export function LockedField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <span className={labelClass}>{label}</span>
      <div className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 text-sm text-[var(--ax-muted)]">
        <span className="truncate">{value || 'Sin registrar'}</span>
        <Lock size={15} aria-hidden="true" className="shrink-0" />
      </div>
      {hint && <span className="block text-xs text-[var(--ax-muted)]">{hint}</span>}
    </div>
  )
}
