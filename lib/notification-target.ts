// Adónde lleva cada aviso al tocarlo.
// Primero el enlace que guardó la base (los avisos nuevos lo traen). Si no lo tiene,
// se deduce del título: así también llevan a su destino los avisos ya enviados.

type Aviso = { title: string; link?: string | null }

const porTitulo: Array<[RegExp, string]> = [
  [/comentario/i, '/entrenamientos'],
  [/actividad|calendario|recordatorio de actividad/i, '/calendario'],
  [/encuesta/i, '/carga-salud'],
  [/invitaci[oó]n a equipo/i, '/notificaciones'],
]

export function destinoAviso(aviso: Aviso): string | null {
  if (aviso.link) return aviso.link
  const coincide = porTitulo.find(([patron]) => patron.test(aviso.title))
  return coincide ? coincide[1] : null
}
