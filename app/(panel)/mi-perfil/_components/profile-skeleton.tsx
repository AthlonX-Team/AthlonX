'use client'

export function ProfileSkeleton() {
  return (
    <main aria-busy="true" aria-label="Cargando Mi perfil" className="ax-v2 min-h-screen bg-transparent lg:ml-64">
      <div aria-hidden="true" className="mx-auto max-w-[1184px] space-y-6 px-4 pb-16 pt-5 sm:px-8 sm:pt-8 lg:px-10">
        <div className="flex items-center gap-5">
          <span className="h-14 w-14 animate-pulse rounded-full bg-[var(--ax-surface-raised)] sm:h-20 sm:w-20" />
          <div className="space-y-3">
            <span className="block h-8 w-56 animate-pulse rounded-lg bg-[var(--ax-surface-raised)]" />
            <span className="block h-5 w-40 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" />
          </div>
        </div>
        <div className="space-y-4 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6">
          <span className="block h-6 w-44 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <span key={index} className="block h-11 animate-pulse rounded-[10px] bg-[var(--ax-surface-raised)]" />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
