'use client'

import type { LucideIcon } from 'lucide-react'

export type SectionItem = { id: string; label: string; description?: string; icon?: LucideIcon }
export type Notice = { type: 'ok' | 'error'; text: string }

// Contenedor de Mi perfil: registra las secciones en la barra lateral, muestra pestañas en tablet y móvil,
// y la barra de cambios fija abajo mientras se edita. "Volver al panel" con cambios pendientes no navega:
// la barra pasa a aviso con "Seguir editando", "Descartar" y "Guardar y salir".
