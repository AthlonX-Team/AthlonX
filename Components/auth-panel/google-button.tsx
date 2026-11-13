'use client'

import { FcGoogle } from 'react-icons/fc'

export function GoogleButton({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <div className="space-y-5">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={'inline-flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-[10px] border border-[var(--ax-line-strong)] bg-white ' +
          'text-[15px] font-semibold text-[#1f1f1f] transition hover:bg-[#f2f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 ' +
          'focus-visible:outline-[var(--ax-accent)] active:scale-[.99] disabled:cursor-wait disabled:opacity-60'}
      >
        <FcGoogle size={20} aria-hidden="true" />
        {label}
      </button>
      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">
        <span className="h-px flex-1 bg-[var(--ax-line)]" />o con tu correo
        <span className="h-px flex-1 bg-[var(--ax-line)]" />
      </div>
    </div>
  )
}
