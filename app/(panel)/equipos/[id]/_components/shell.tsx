'use client'

export function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[var(--ax-bg)] px-5 py-8 text-[var(--ax-text)] lg:ml-64 lg:px-10"><div className="mx-auto max-w-[1280px]">{children}</div></main>
}
