import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

async function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

const { scoreFromReference } = await load('../lib/stat-scoring.ts')
const { parseAmount, statInputFor } = await load('../lib/stat-inputs.ts')

// Bandas tal como quedaron cargadas en la base (migración generada desde el Excel de la rúbrica).
const sql = readFileSync(new URL('../supabase/stat-tests-rubrica-migration.sql', import.meta.url), 'utf8')
const bands = Object.fromEntries([...sql.matchAll(/referencia = '(\[.*?\])'::jsonb\s*where slug = '([a-z0-9-]+)'/gs)].map((m) => [m[2], JSON.parse(m[1])]))
const testOf = (slug, mejor_si = 'mayor') => ({ id: slug, slug, team_id: null, nombre: slug, atributo: 'resistencia', unidad: '', mejor_si, deporte: 'general', protocolo: null, fuente: null, referencia: bands[slug] })
const on = new Date('2026-12-02T12:00:00')
const hombre25 = { gender: 'masculino', birthDate: '2001-05-10' }
const mujer70 = { gender: 'femenino', birthDate: '1956-03-01' }

test('la rúbrica tiene 14 bandas (2 sexos x 7 rangos de edad) en cada uno de los 7 tests', () => {
  assert.equal(Object.keys(bands).length, 7)
  for (const list of Object.values(bands)) assert.equal(list.length, 14)
})

test('Beep por nivel: hombre de 25, meta 12 y piso 5', () => {
  const beep = testOf('resistencia-beep-20m')
  assert.equal(scoreFromReference(12, beep, hombre25, on), 100)
  assert.equal(scoreFromReference(9, beep, hombre25, on), 57)
  assert.equal(scoreFromReference(5, beep, hombre25, on), 0)
  assert.equal(scoreFromReference(14, beep, hombre25, on), 100)
})

test('tiempos (menos es mejor): sprint 30 m, hombre de 25', () => {
  const sprint = testOf('velocidad-sprint-30m', 'menor')
  assert.equal(scoreFromReference(4.1, sprint, hombre25, on), 100)
  assert.equal(scoreFromReference(4.8, sprint, hombre25, on), 50)
  assert.equal(scoreFromReference(6, sprint, hombre25, on), 0)
})

test('adultos mayores usan su propio rango (65-99)', () => {
  const beep = testOf('resistencia-beep-20m')
  // Mujer de 70: meta 6 y piso 2.
  assert.equal(scoreFromReference(6, beep, mujer70, on), 100)
  assert.equal(scoreFromReference(4, beep, mujer70, on), 50)
})

test('el Beep y las repeticiones solo aceptan números enteros', () => {
  assert.equal(statInputFor({ slug: 'resistencia-beep-20m' }).entero, true)
  assert.equal(statInputFor({ slug: 'fuerza-flexiones-1min' }).entero, true)
  assert.equal(parseAmount('9', true), 9)
  assert.equal(parseAmount('8.5', true), null)
  assert.equal(parseAmount('8.5'), 8.5)
})

test('la página pública muestra exactamente la rúbrica cargada en la base', async () => {
  const { rubricTests } = await load('../lib/stat-rubrica.ts')
  assert.equal(rubricTests.length, Object.keys(bands).length)
  for (const rubric of rubricTests) assert.deepEqual(rubric.bandas, bands[rubric.slug], rubric.slug)
})
