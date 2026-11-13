// Tipos del panel de entrenamiento, compartidos por el hook y los componentes.

export type Division = { id: string; name: string }
export type Exercise = { name: string; detail: string }

export type Session = {
  id: string
  team_id: string
  division_id: string | null
  title: string
  starts_at: string
  notes: string | null
  calendar_event_id: string | null
  occurrence_date: string | null
  plan_path: string | null
  plan_mime: string | null
  plan_nombre: string | null
  exercises: Array<{ id: string; name: string; detail: string | null; position: number }>
}

export type OpcionEvento = { evento: string; titulo: string; tipo: string; inicia: string; fecha: string }
export type Response = { session_id: string; user_id: string; status: 'voy' | 'tal_vez' | 'no_voy' }

export type Template = {
  id: string
  name: string
  exercises: Exercise[]
  plan_path: string | null
  plan_mime: string | null
  plan_nombre: string | null
}

export const responseLabels: Record<Response['status'], string> = { voy: 'Voy', tal_vez: 'Tal vez', no_voy: 'No voy' }

export type Modo = 'elegir' | 'manual' | 'documento'
export type ModoEvento = 'buscar' | 'nuevo'
export type FiltroEvento = 'todos' | 'training' | 'match'

export type FormularioSesion = {
  title: string
  starts: string
  notes: string
  division: string
  evento: string
  exercises: Exercise[]
}

export type NuevoEvento = {
  tipo: string
  fecha: string
  inicio: string
  fin: string
  lugar: string
  repetir: string
  hasta: string
}

export type PlanPlantilla = { path: string; mime: string | null; nombre: string | null } | null

export const formularioVacio = (): FormularioSesion => ({
  title: '',
  starts: '',
  notes: '',
  division: '',
  evento: '',
  exercises: [{ name: '', detail: '' }],
})

export const eventoVacio = (): NuevoEvento => ({
  tipo: 'training',
  fecha: '',
  inicio: '18:00',
  fin: '19:30',
  lugar: '',
  repetir: 'none',
  hasta: '',
})
