import type { StatTest } from './stat-scoring'

// Cómo se mide cada test de la ficha: qué valor se registra, su unidad y los saltos de los botones.
// kind 'tiempo': se escribe con teclado como segundos.milésimas. kind 'botones': se ajusta con − y +.
export type StatInput = {
  label: string
  unit: string
  // Sin min o max, el valor no tiene límite (los tiempos solo deben ser mayores que 0).
  min?: number
  max?: number
  start: number
  steps: number[]
  decimals: number
  hint: string
  kind: 'tiempo' | 'botones'
}

const repeticiones = (label: string, hint: string): StatInput => ({ label, unit: 'rep', min: 0, start: 0, steps: [1, 5], decimals: 0, hint, kind: 'botones' })

const inputs: Record<string, StatInput> = {
  'fuerza-flexiones-1min': repeticiones('Flexiones en 1 minuto', 'Repeticiones válidas en 1 minuto. Mayor es mejor. Forma a cargo del preparador.'),
  'fuerza-sentadillas-1min': repeticiones('Sentadillas en 1 minuto', 'Repeticiones válidas en 1 minuto, sin peso. Mayor es mejor.'),
  'fuerza-abdominales-1min': repeticiones('Abdominales en 1 minuto', 'Repeticiones válidas en 1 minuto, con rodillas flexionadas. Mayor es mejor.'),
  'velocidad-sprint-30m': {
    label: 'Tiempo del sprint',
    unit: 's',
    start: 0,
    steps: [],
    decimals: 3,
    hint: 'Tiempo desde parado en 30 m, con cronómetro. Menor es mejor.',
    kind: 'tiempo',
  },
  'potencia-salto-horizontal': {
    label: 'Distancia del salto',
    unit: 'cm',
    min: 50,
    max: 400,
    start: 200,
    steps: [1, 10],
    decimals: 0,
    hint: 'Salto de pie con ambos pies, desde la línea hasta el talón más cercano. Mayor es mejor.',
    kind: 'botones',
  },
  'resistencia-beep-20m': {
    label: 'Último nivel completado',
    unit: 'nivel',
    min: 1,
    max: 21,
    start: 8,
    steps: [1],
    decimals: 0,
    hint: 'Último nivel completado en el test de Léger de 20 m. Mayor es mejor.',
    kind: 'botones',
  },
  'agilidad-t-test': {
    label: 'Tiempo total del recorrido',
    unit: 's',
    start: 0,
    steps: [],
    decimals: 3,
    hint: 'Tiempo total del recorrido en T con cambios de dirección, con cronómetro. Menor es mejor.',
    kind: 'tiempo',
  },
}

// Tests que el equipo crea por su cuenta no tienen configuración: se registran con el valor y la unidad del test.
export function statInputFor(test: StatTest | undefined): StatInput {
  const known = test?.slug ? inputs[test.slug] : undefined
  if (known) return known
  return { label: test?.nombre ?? 'Valor', unit: test?.unidad ?? '', start: 0, steps: [1, 10], decimals: 2, hint: test?.protocolo ?? '', kind: 'botones' }
}
