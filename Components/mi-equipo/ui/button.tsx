'use client'

import { ButtonProps } from './types'
import { buttonClass, cx } from './utils'

export function Button({ variant = 'secondary', size = 'md', icon: Icon, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cx(buttonClass(variant, size), className)} {...props}>
      {Icon && <Icon size={16} aria-hidden="true" className="shrink-0" />}
      {children}
    </button>
  )
}
