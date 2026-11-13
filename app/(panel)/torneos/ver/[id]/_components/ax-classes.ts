'use client'

export const axField = 'rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]'
export const axBtnGhost =
  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-line)] px-3.5 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]'
export const axBtnOutline = [
  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] px-3.5 text-[13px] font-bold text-[var(--ax-text)]',
  'transition hover:border-[var(--ax-accent-text)]',
].join(' ')
export const axBtnPrimary = 'inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-3.5 text-[13px] font-bold text-[var(--ax-on-accent)] transition hover:opacity-90'
export const axBtnDanger = [
  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-danger-line)] px-3.5 text-[13px] font-bold text-[var(--ax-danger-text)]',
  'transition hover:bg-[var(--ax-danger-text)]/10',
].join(' ')
