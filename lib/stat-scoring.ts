// Cálculos de la ficha técnica: atributos, escala de referencia, IMC y último resultado por test.

export type StatAttribute = 'fuerza' | 'velocidad' | 'potencia' | 'resistencia' | 'agilidad'
export type StatSex = 'masculino' | 'femenino'

export const statAttributes: Array<{ id: StatAttribute; label: string }> = [
  { id: 'fuerza', label: 'Fuerza' },
  { id: 'velocidad', label: 'Velocidad' },
  { id: 'potencia', label: 'Potencia' },
  { id: 'resistencia', label: 'Resistencia' },
  { id: 'agilidad', label: 'Agilidad' },
]

// Banda de referencia: valor que vale 0 puntos y valor que vale 100. Sirve igual para tests donde mayor es mejor y menor es mejor.
export type ReferenceBand = { sexo: StatSex; edadMin: number; edadMax: number; puntaje0: number; puntaje100: number }

export type StatTest = {
  id: string
  slug: string | null
  team_id: string | null
  nombre: string
  atributo: StatAttribute
  unidad: string
  mejor_si: 'mayor' | 'menor'
  deporte: string
  protocolo: string | null
  fuente: string | null
  referencia: ReferenceBand[] | null
}

export type StatResult = { id: string; test_id: string; player_id: string; valor: number; fecha: string }

export type PlayerProfile = { gender: StatSex | null; birthDate: string | null }

// Edad cumplida en la fecha indicada, o null si no hay fecha de nacimiento.
export function ageOn(birthDate: string | null, on: Date): number | null {
  if (!birthDate) return null
  const born = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(born.getTime())) return null
  let age = on.getFullYear() - born.getFullYear()
  const beforeBirthday = on.getMonth() < born.getMonth() || (on.getMonth() === born.getMonth() && on.getDate() < born.getDate())
  if (beforeBirthday) age -= 1
  return age
}

// Atributos que necesitan todos sus tests para tener puntaje: el puntaje es el promedio de los tres.
export const requiredTestSlugs: Partial<Record<StatAttribute, string[]>> = {
  fuerza: ['fuerza-flexiones-1min', 'fuerza-sentadillas-1min', 'fuerza-abdominales-1min'],
}

// Puntaje 0 a 100 según la banda del sexo y la edad del jugador. Sin banda, devuelve null: no se inventa un puntaje.
export function scoreFromReference(value: number, test: StatTest, player: PlayerProfile, on: Date): number | null {
  const age = ageOn(player.birthDate, on)
  if (!test.referencia || !player.gender || age === null) return null
  const band = test.referencia.find((item) => item.sexo === player.gender && age >= item.edadMin && age <= item.edadMax)
  if (!band || band.puntaje100 === band.puntaje0) return null
  const raw = ((value - band.puntaje0) / (band.puntaje100 - band.puntaje0)) * 100
  return Math.round(Math.min(100, Math.max(0, raw)))
}

// Índice de masa corporal: peso (kg) entre estatura (m) al cuadrado, con un decimal.
export function bodyMassIndex(weightKg: number | null, heightCm: number | null): number | null {
  if (!weightKg || !heightCm) return null
  const meters = heightCm / 100
  return Math.round((weightKg / (meters * meters)) * 10) / 10
}

// Último resultado de cada test del jugador (por fecha, y después por hora de carga).
export function latestResultByTest(results: StatResult[]): Map<string, StatResult> {
  const latest = new Map<string, StatResult>()
  for (const result of results) {
    const current = latest.get(result.test_id)
    if (!current || result.fecha > current.fecha) latest.set(result.test_id, result)
  }
  return latest
}

// Resultado anterior al último, para mostrar el cambio.
export function previousResultByTest(results: StatResult[]): Map<string, StatResult> {
  const sorted = [...results].sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
  const seen = new Map<string, number>()
  const previous = new Map<string, StatResult>()
  for (const result of sorted) {
    const count = seen.get(result.test_id) ?? 0
    if (count === 1) previous.set(result.test_id, result)
    seen.set(result.test_id, count + 1)
  }
  return previous
}
