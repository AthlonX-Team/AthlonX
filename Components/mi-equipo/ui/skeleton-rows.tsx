'use client'

import { cx } from './utils'

export function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="space-y-0">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex h-[60px] items-center gap-4 px-4">
          <span className="h-3 w-5 animate-pulse rounded bg-[var(--ax-surface-raised)]" />
          <span className="h-9 w-9 animate-pulse rounded-full bg-[var(--ax-surface-raised)]" />
          <span className={cx('h-3 animate-pulse rounded-md bg-[var(--ax-surface-raised)]', index % 2 ? 'w-28' : 'w-40')} />
          <span className="h-3 w-20 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" />
        </div>
      ))}
    </div>
  )
}
