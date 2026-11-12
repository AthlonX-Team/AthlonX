'use client'

export const CLOSE_MS = 180
export const SEARCH_THRESHOLD = 8
export const VIEWPORT_MARGIN = 16
export const MAX_LIST_HEIGHT = 360

// Lista desplegable que se dibuja en <body>, así nunca queda recortada por el panel de filtros.
// Se abre hacia arriba si no hay espacio abajo y tiene búsqueda interna cuando hay muchas opciones.
