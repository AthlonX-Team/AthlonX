'use client'

export type Discipline = { id: string; name: string; code: string }
export type AuthView = 'login' | 'register' | 'forgot' | 'reset'
export type AccountType = 'persona' | 'equipo' | 'organizacion'
export type RegisterStep = 'type' | 'form'
