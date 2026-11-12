'use client'

export type TournamentSport = 'rugby' | 'futbol' | 'baloncesto'
export type TabItem<T extends string> = { value: T; label: string }

// Pestañas del torneo: subrayado verde y desplazamiento horizontal en móvil.
export type SaveBarItem = { id: string; label: string; detail?: string; onRemove?: () => void }

// Barra de guardado inline: reemplaza el modal de contraseña y el panel de cambios pendientes.
