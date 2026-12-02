import type { RubricBand, RubricTest } from '../../../lib/stat-rubrica'

const units: Record<string, string> = { nivel: 'nivel', repeticiones: 'rep', cm: 'cm', segundos: 's' }

export const ageLabel = (band: RubricBand) => (band.edadMax >= 99 ? `${band.edadMin}+ años` : `${band.edadMin}–${band.edadMax} años`)
const value = (number: number, unit: string) => `${number} ${units[unit] ?? unit}`

// Misma fórmula que usa la app (lib/stat-scoring.ts, scoreFromReference): línea recta entre piso y meta, de 0 a 100.
export function rubricScore(result: number, band: RubricBand) {
  const raw = ((result - band.puntaje0) / (band.puntaje100 - band.puntaje0)) * 100
  return Math.round(Math.min(100, Math.max(0, raw)))
}

// Resultado de ejemplo a mitad de camino entre piso y meta (entero en niveles y repeticiones, como se registran).
function exampleResult(test: RubricTest, band: RubricBand) {
  const middle = band.puntaje0 + (band.puntaje100 - band.puntaje0) * 0.6
  return test.unidad === 'segundos' ? Math.round(middle * 10) / 10 : Math.round(middle)
}

// Tabla de un test: una fila por rango de edad, con meta (100 puntos) y piso (0 puntos) para hombres y mujeres,
// y la fórmula del test resuelta con un ejemplo.
export function RubricTable({ test }: { test: RubricTest }) {
  const ages = [...new Map(test.bandas.map((band) => [`${band.edadMin}-${band.edadMax}`, band])).values()]
  const find = (sexo: RubricBand['sexo'], band: RubricBand) => test.bandas.find((item) => item.sexo === sexo && item.edadMin === band.edadMin && item.edadMax === band.edadMax)
  const sample = test.bandas.find((band) => band.sexo === 'masculino' && band.edadMin === 18) ?? test.bandas[0]
  const result = exampleResult(test, sample)
  const resultName = test.unidad === 'nivel' ? 'nivel' : test.unidad === 'segundos' ? 'tiempo' : test.unidad === 'cm' ? 'distancia' : 'repeticiones'
  return (
    <div className="rounded-[20px] border border-white/10 bg-white/[0.03]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/10 px-5 py-4">
        <h3 className="font-display text-2xl uppercase tracking-wide text-white">{test.nombre}</h3>
        <p className="text-sm text-slate-400">
          {test.atributo} · se registra en {test.unidad} · {test.mejorSi === 'mayor' ? 'más es mejor' : 'menos es mejor'}
        </p>
      </div>
      {/* Móvil: una tabla por sexo, apiladas, para que no quede ninguna columna escondida. */}
      <div className="divide-y divide-white/10 sm:hidden">
        {(['masculino', 'femenino'] as const).map((sexo) => (
          <table key={sexo} className="w-full text-left text-sm">
            <caption className="px-5 pt-4 text-left text-xs font-semibold uppercase tracking-[.14em] text-[#B4FF45]">{sexo === 'masculino' ? 'Hombres' : 'Mujeres'}</caption>
            <thead>
              <tr className="text-xs text-slate-500">
                <th scope="col" className="px-5 py-2 font-medium">Edad</th>
                <th scope="col" className="px-3 py-2 font-medium">Meta · 100</th>
                <th scope="col" className="px-3 py-2 font-medium">Piso · 0</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 tabular-nums">
              {ages.map((age) => {
                const band = find(sexo, age)
                return (
                  <tr key={ageLabel(age)}>
                    <th scope="row" className="whitespace-nowrap px-5 py-2.5 font-semibold text-white">{ageLabel(age)}</th>
                    <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-white">{band ? value(band.puntaje100, test.unidad) : '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-300">{band ? value(band.puntaje0, test.unidad) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ))}
      </div>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">
            Puntuación de {test.nombre} por sexo y edad: resultado que vale 100 puntos (meta) y resultado que vale 0 (piso).
          </caption>
          <thead>
            <tr className="text-xs uppercase tracking-[.14em] text-slate-400">
              <th scope="col" rowSpan={2} className="px-5 py-3 font-semibold">
                Edad
              </th>
              <th scope="colgroup" colSpan={2} className="px-3 pt-3 font-semibold text-[#B4FF45]">
                Hombres
              </th>
              <th scope="colgroup" colSpan={2} className="px-3 pt-3 font-semibold text-[#B4FF45]">
                Mujeres
              </th>
            </tr>
            <tr className="text-xs text-slate-500">
              <th scope="col" className="px-3 pb-3 font-medium">Meta · 100</th>
              <th scope="col" className="px-3 pb-3 font-medium">Piso · 0</th>
              <th scope="col" className="px-3 pb-3 font-medium">Meta · 100</th>
              <th scope="col" className="px-3 pb-3 font-medium">Piso · 0</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 tabular-nums">
            {ages.map((band) => {
              const men = find('masculino', band)
              const women = find('femenino', band)
              return (
                <tr key={ageLabel(band)}>
                  <th scope="row" className="whitespace-nowrap px-5 py-3 font-semibold text-white">
                    {ageLabel(band)}
                  </th>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-white">{men ? value(men.puntaje100, test.unidad) : '—'}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-300">{men ? value(men.puntaje0, test.unidad) : '—'}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-white">{women ? value(women.puntaje100, test.unidad) : '—'}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-300">{women ? value(women.puntaje0, test.unidad) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="space-y-2 border-t border-white/10 px-5 py-4 text-sm leading-6 text-slate-300">
        <p>
          <span className="font-semibold text-white">Fórmula:</span>{' '}
          <span className="font-mono text-[13px] text-[#B4FF45]">
            puntaje = ({resultName} − piso) ÷ (meta − piso) × 100
          </span>
          , redondeado y limitado entre 0 y 100.
          {test.mejorSi === 'menor' && ' Como aquí menos es mejor, la meta es un número menor que el piso: la misma fórmula da más puntos a los tiempos más bajos.'}
        </p>
        <p>
          <span className="font-semibold text-white">Ejemplo:</span> hombre de {ageLabel(sample).replace(' años', '')} años con {value(result, test.unidad)} → ({result} − {sample.puntaje0}) ÷ ({sample.puntaje100} −{' '}
          {sample.puntaje0}) × 100 = <span className="font-semibold text-white">{rubricScore(result, sample)} puntos</span>.
        </p>
      </div>
    </div>
  )
}
