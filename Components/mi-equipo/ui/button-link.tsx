'use client'

import Link from 'next/link'
import { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { buttonClass, buttonSizes, buttonVariants, cx } from './utils'

export function ButtonLink({
  href,
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  className,
  children,
}: {
  href: string
  variant?: keyof typeof buttonVariants
  size?: keyof typeof buttonSizes
  icon?: LucideIcon
  className?: string
  children: ReactNode
}) {
  return (
    <Link href={href} className={cx(buttonClass(variant, size), className)}>
      {Icon && <Icon size={16} aria-hidden="true" className="shrink-0" />}
      {children}
    </Link>
  )
}
