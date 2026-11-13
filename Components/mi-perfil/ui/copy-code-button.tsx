'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function CopyCodeButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? 'Código copiado' : label}
      title={copied ? 'Copiado' : label}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
    >
      {copied ? (
        <>
          <Check size={14} aria-hidden="true" className="text-[var(--ax-accent-text)]" />
          <span className="text-xs font-semibold text-[var(--ax-accent-text)]">Copiado</span>
        </>
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
    </button>
  )
}
