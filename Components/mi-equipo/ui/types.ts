'use client'

import { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react'
import { badgeTones, buttonSizes, buttonVariants } from './utils';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants
  size?: keyof typeof buttonSizes
  icon?: LucideIcon
}
export type BadgeTone = keyof typeof badgeTones
export type SelectOption = { value: string; label: string }

// Selector propio del rediseño: mismo aspecto que los campos y menú con los tokens del panel.
export type MenuItem = { label: string; icon: LucideIcon; onSelect?: () => void; href?: string; tone?: 'danger'; separated?: boolean }

// Menú ⋯ de cada fila (componente "Menú/Acciones fila" en Figma).
