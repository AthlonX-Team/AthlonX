// Tipos de la carga del entrenador: borrador de preguntas, programación y encuestas.

export type DraftQuestion = { type: string; label: string; required: boolean; options: string[]; min: string; max: string }

export type SurveyRow = { id: string; title: string; kind: 'fija' | 'no_fija'; frequency: string | null; anonymous: boolean }

export type LoadSummary = {
  team_average: number | null
  athletes: Array<{ athlete_id: string; name: string; average: number | null; responses: number; last_value: number | null; last_at: string | null }>
}

export type Schedule = { weekdays: number[]; monthDays: number[]; activities: string[]; dates: string[]; sendTime: string; openHours: number }

export type Program = { later: boolean; at: string }

export type FormState = { title: string; description: string; kind: 'fija' | 'no_fija'; frequency: string; anonymous: boolean }

// Encuesta que se está editando. locked: ya tiene respuestas, así que las preguntas no se tocan.
// openSince: apertura del periodo que sigue abierto, para no dejar elegir un tiempo ya vencido.
export type Editing = { id: string; locked: boolean; opened: boolean; openSince: string | null }

export type SurveyForEdit = {
  id: string
  title: string
  description: string | null
  kind: 'fija' | 'no_fija'
  frequency: string | null
  anonymous: boolean
  schedule: { weekdays?: number[]; month_days?: number[]; activities?: string[]; dates?: string[]; send?: { time?: string }; at?: string; open_hours?: number } | null
  has_responses: boolean
  has_occurrences: boolean
  open_since: string | null
  questions: Array<{ id: string; type: string; label: string; help: string | null; required: boolean; options: string[]; min: number | null; max: number | null }>
}
