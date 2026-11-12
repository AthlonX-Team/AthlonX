// Formatos de fecha del panel de entrenamiento (es-PA).

// Fecha y hora de una sesión, para la lista.
export function formatDate(value: string) {
  return new Date(value).toLocaleString('es-PA', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// Fecha corta de un evento del calendario, para el buscador.
export function fechaEvento(value: string) {
  return new Date(value).toLocaleString('es-PA', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
