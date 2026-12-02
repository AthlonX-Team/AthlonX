import type { StatTest } from './stat-scoring'

// Cómo se registra cada test de la ficha.
// 'tiempo': se escribe con teclado como [minutos.]segundos.milésimas. 'cantidad': solo se escriben números.
export type StatInput = {
  label: string
  unit: string
  kind: 'tiempo' | 'cantidad'
  // Solo en tiempos: pide también el campo de minutos (marcas de más de un minuto).
  conMinutos: boolean
  // Límites del protocolo. Sin ellos, el valor no tiene límite (los tiempos solo deben ser mayores que 0).
  min?: number
  max?: number
  // Solo en cantidades: se registra como número entero (repeticiones, nivel del Beep sin vueltas).
  entero?: boolean
  hint: string
}

const repeticiones = (label: string, hint: string): StatInput => ({ label, unit: 'rep', kind: 'cantidad', conMinutos: false, entero: true, hint })

const inputs: Record<string, StatInput> = {
  'fuerza-flexiones-1min': repeticiones('Flexiones en 1 minuto', 'Repeticiones válidas en 1 minuto. Mayor es mejor. Forma a cargo del preparador.'),
  'fuerza-sentadillas-1min': repeticiones('Sentadillas en 1 minuto', 'Repeticiones válidas en 1 minuto, sin peso. Mayor es mejor.'),
  'fuerza-abdominales-1min': repeticiones('Abdominales en 1 minuto', 'Repeticiones válidas en 1 minuto, con rodillas flexionadas. Mayor es mejor.'),
  'velocidad-sprint-30m': {
    label: 'Tiempo del sprint',
    unit: 's',
    kind: 'tiempo',
    conMinutos: false,
    hint: 'Tiempo desde parado en 30 m, con cronómetro. Menor es mejor.',
  },
  'potencia-salto-horizontal': {
    label: 'Distancia del salto',
    unit: 'cm',
    kind: 'cantidad',
    conMinutos: false,
    hint: 'Salto de pie con ambos pies, desde la línea hasta el talón más cercano. Mayor es mejor.',
  },
  'resistencia-beep-20m': {
    label: 'Último nivel completado',
    unit: 'nivel',
    kind: 'cantidad',
    conMinutos: false,
    min: 1,
    max: 21,
    // Solo el nivel, sin vueltas: un coach no puede contar las vueltas exactas de todo el grupo a la vez.
    entero: true,
    hint: 'Último nivel completado en el test de Léger de 20 m, como número entero (sin vueltas). Mayor es mejor.',
  },
  'agilidad-t-test': {
    label: 'Tiempo total del recorrido',
    unit: 's',
    kind: 'tiempo',
    conMinutos: false,
    hint: 'Tiempo total del recorrido en T con cambios de dirección, con cronómetro. Menor es mejor.',
  },
}

// Tests que el equipo crea por su cuenta no tienen configuración: se registran como cantidad, con su unidad.
export function statInputFor(test: StatTest | undefined): StatInput {
  const known = test?.slug ? inputs[test.slug] : undefined
  if (known) return known
  return { label: test?.nombre ?? 'Valor', unit: test?.unidad ?? '', kind: 'cantidad', conMinutos: false, hint: test?.protocolo ?? '' }
}

// Cantidad escrita con números (con punto decimal opcional, salvo si es entera). Sin número válido devuelve null.
export function parseAmount(text: string, entero = false): number | null {
  return (entero ? /^\d+$/ : /^\d+(\.\d+)?$/).test(text) ? Number(text) : null
}
