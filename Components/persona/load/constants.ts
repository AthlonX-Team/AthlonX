// Opciones y reglas de la carga del entrenador: tipos de pregunta, frecuencias, días y tiempos.
import { AlignLeft, Calendar, ChevronDown, CircleDot, Hash, SlidersHorizontal, SquareCheck, ToggleLeft, Type } from 'lucide-react'
import type { DraftQuestion, Schedule } from './types'

export const questionTypes = [
  { value: 'escala', label: 'Escala 0–10', icon: SlidersHorizontal },
  { value: 'opcion_unica', label: 'Opción única', icon: CircleDot },
  { value: 'casillas', label: 'Casillas (varias)', icon: SquareCheck },
  { value: 'desplegable', label: 'Desplegable', icon: ChevronDown },
  { value: 'texto_corto', label: 'Texto corto', icon: Type },
  { value: 'parrafo', label: 'Párrafo', icon: AlignLeft },
  { value: 'si_no', label: 'Sí / No', icon: ToggleLeft },
  { value: 'numero', label: 'Número', icon: Hash },
  { value: 'fecha', label: 'Fecha', icon: Calendar },
]
export const choiceTypes = ['opcion_unica', 'casillas', 'desplegable']

export const frequencyLabels: Record<string, string> = {
  semanal: 'Semanal',
  mensual: 'Mensual',
  por_sesion: 'Por actividad',
  dias_especificos: 'Días específicos',
  actividad_y_dias: 'Actividad y días',
}
export const frequencyChoices = Object.entries(frequencyLabels)

export const activityOptions = [
  { value: 'training', label: 'Entrenamiento' },
  { value: 'match', label: 'Partido' },
  { value: 'meeting', label: 'Reunión' },
]

export const weekdayOptions = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mié' },
  { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' },
  { value: 6, label: 'Sáb' },
  { value: 7, label: 'Dom' },
]

// Días 1 a 28 y, al final, el último día del mes (-1), para que todos los meses tengan fecha.
export const monthDayOptions = [...Array.from({ length: 28 }, (_, i) => i + 1), -1]

// Qué pide cada frecuencia: días (semana o mes), fechas sueltas o actividades.
export const usesDays = (f: string) => ['semanal', 'mensual', 'dias_especificos', 'actividad_y_dias'].includes(f)
export const usesDates = (f: string) => ['dias_especificos', 'actividad_y_dias'].includes(f)
export const usesActivities = (f: string) => ['por_sesion', 'actividad_y_dias'].includes(f)

// Tiempo que la encuesta queda abierta desde que se envía. Aplica a fijas y no fijas.
export const durationOptions = [
  { value: 6, label: '6 horas' },
  { value: 12, label: '12 horas' },
  { value: 24, label: '1 día' },
  { value: 48, label: '2 días' },
  { value: 72, label: '3 días' },
  { value: 168, label: '1 semana' },
]

export const emptySchedule: Schedule = { weekdays: [], monthDays: [], activities: [], dates: [], sendTime: '08:00', openHours: 24 }
export const emptyQuestion = (): DraftQuestion => ({ type: 'escala', label: '', required: false, options: [], min: '0', max: '10' })
