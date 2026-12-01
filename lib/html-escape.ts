// Escapa texto para pegarlo dentro de HTML armado a mano (ventanas de impresión, correos). Lo que escribe un
// usuario (nombres de equipos, jugadores, divisiones) nunca debe llegar al HTML sin pasar por aquí.
export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
