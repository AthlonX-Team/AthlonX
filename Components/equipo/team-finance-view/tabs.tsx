'use client'

import Link from 'next/link'
import { FinanceTab } from './types'
import { TABS } from './utils'
import { useFinanceHref } from './use-finance-href'

export function Tabs({ active }: { active: FinanceTab }) {
  const financeHref = useFinanceHref()
  return (
    <div className="flex flex-wrap gap-1.5">
      {TABS.map(([id, label]) => (
        <Link
          key={id}
          href={financeHref(id)}
          aria-current={active === id ? 'page' : undefined}
          className={[
            'inline-flex h-[34px] items-center rounded-full px-3.5 text-[13px] font-medium',
            active === id ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text)]',
          ].join(' ')}
        >
          {label}
        </Link>
      ))}
    </div>
  )
}
