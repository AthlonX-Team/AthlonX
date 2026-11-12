'use client'

import type { LucideIcon } from 'lucide-react'

export type NavigationItem = { label: string; icon: LucideIcon; href?: string; disabled?: boolean; notice?: string; match?: string[] }
