import type { StatTest } from './stat-scoring'

// Cómo se mide cada test de la ficha: qué valor se registra, su unidad y los saltos de los botones.
// El valor se ajusta con botones (sin teclado). steps va de lo fino a lo grueso.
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
  // Si es true, se pide el peso levantado y se guarda kg ÷ peso corporal del jugador.
  bodyRatio: boolean
  // 'tiempo': se escribe con teclado como segundos.milésimas. 'botones': se ajusta con − y +.
  kind: 'tiempo' | 'botones'
}

const inputs: Record<string, StatInput> = {
  'fuerza-1rm-sentadilla': {
    label: 'Peso levantado en 1RM',
    unit: 'kg',
    min: 20,
    max: 400,
    start: 60,
    steps: [2.5, 10],
    decimals: 1,
    hint: 'Máximo peso de una repetición. Se guarda dividido entre el peso corporal del jugador (último peso registrado). Mayor es mejor.',
    bodyRatio: true,
    kind: 'botones',
  },
  'velocidad-sprint-20m': {
    label: 'Tiempo del sprint',
    unit: 's',
    start: 3.5,
    steps: [],
    decimals: 3,
    hint: 'Tiempo desde parado en 20 m, con cronómetro. Menor es mejor.',
    bodyRatio: false,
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
    bodyRatio: false,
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
    bodyRatio: false,
    kind: 'botones',
  },
  'agilidad-t-test': {
    label: 'Tiempo total del recorrido',
    unit: 's',
    start: 10,
    steps: [],
    decimals: 3,
    hint: 'Tiempo total del recorrido en T con cambios de dirección, con cronómetro. Menor es mejor.',
    bodyRatio: false,
    kind: 'tiempo',
  },
}

// Tests que el equipo crea por su cuenta no tienen configuración: se registran con el valor y la unidad del test.
export function statInputFor(test: StatTest | undefined): StatInput {
  const known = test?.slug ? inputs[test.slug] : undefined
  if (known) return known
  return { label: test?.nombre ?? 'Valor', unit: test?.unidad ?? '', start: 0, steps: [1, 10], decimals: 2, hint: test?.protocolo ?? '', bodyRatio: false, kind: 'botones' }
}
