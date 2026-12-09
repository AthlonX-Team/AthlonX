// Pasar lista (asistencia real) de un evento del equipo. Solo Equipo Pro. La base decide quién puede pasar lista y
// hasta cuándo (supabase/team-attendance-marks-migration.sql); aquí solo están los tipos y los cálculos de la pantalla.

export type AttendanceStatus = 'presente' | 'ausente' | 'tarde' | 'justificado'

export const attendanceStates: Array<{ id: AttendanceStatus; label: string; short: string }> = [
  { id: 'presente', label: 'Presente', short: 'Presente' },
  { id: 'ausente', label: 'Ausente', short: 'Ausente' },
  { id: 'tarde', label: 'Tarde', short: 'Tarde' },
  { id: 'justificado', label: 'Justificado', short: 'Justif.' },
]

// Lo que el jugador respondió antes del evento (calendar_attendance).
export const responseLabels: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  voy: { label: 'Voy', tone: 'success' },
  tal_vez: { label: 'Tal vez', tone: 'warning' },
  no_voy: { label: 'No voy', tone: 'danger' },
}

export type SheetPlayer = {
  user_id: string
  name: string
  avatar: string | null
  shirt: number | null
  position: string | null
  response: string | null
  status: AttendanceStatus | null
  note: string | null
}

export type AttendanceSheet = {
  can_take: boolean
  pro?: boolean
  window_from?: string
  window_to?: string
  window_open?: boolean
  editable?: boolean
  last_edit?: { by: string; at: string } | null
  players?: SheetPlayer[]
}

export type MyAttendance = { status: AttendanceStatus; note: string | null; by: string; at: string } | null

export type Draft = Record<string, { status: AttendanceStatus | null; note: string }>

export function draftFrom(players: SheetPlayer[]): Draft {
  return Object.fromEntries(players.map((player) => [player.user_id, { status: player.status, note: player.note ?? '' }]))
}

// Contadores del encabezado: cuántos hay en cada estado y cuántos faltan por marcar.
export function countMarks(draft: Draft) {
  const counts = { presente: 0, ausente: 0, tarde: 0, justificado: 0, sinMarcar: 0 }
  for (const mark of Object.values(draft)) {
    if (mark.status) counts[mark.status] += 1
    else counts.sinMarcar += 1
  }
  return counts
}

// Solo se mandan a la base las filas que cambiaron (estado o nota).
export function changedMarks(players: SheetPlayer[], draft: Draft) {
  return players
    .filter((player) => {
      const mark = draft[player.user_id]
      return mark && (mark.status !== player.status || mark.note.trim() !== (player.note ?? ''))
    })
    .map((player) => ({ user_id: player.user_id, status: draft[player.user_id].status, note: draft[player.user_id].note.trim() || null }))
}

// "Marcar todos presentes" solo llena a quien no tiene marca: no pisa ausentes ni tardanzas ya marcadas.
export function markAllPresent(draft: Draft): Draft {
  return Object.fromEntries(Object.entries(draft).map(([id, mark]) => [id, mark.status ? mark : { ...mark, status: 'presente' as const }]))
}
