'use client'

import type { ReactNode } from 'react'
import { cx } from '../../mi-equipo/ui';

export function FieldGrid({ children, columns = 3 }: { children: ReactNode; columns?: 2 | 3 | 4 }) {
  return <div className={cx('grid gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-5', columns === 3 && 'xl:grid-cols-3', columns === 4 && 'xl:grid-cols-4')}>{children}</div>
}
