import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/stat-scoring.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } })
const stat = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const squat = {
  id: 't1', slug: 'fuerza-1rm-sentadilla', team_id: null, nombre: 'Fuerza', atributo: 'fuerza', unidad: 'kg/peso', mejor_si: 'mayor', deporte: 'general', protocolo: null, fuente: null,
  referencia: [{ sexo: 'masculino', edadMin: 18, edadMax: 35, puntaje0: 0.5, puntaje100: 2.5 }],
}
const sprint = {
  ...squat, id: 't2', atributo: 'velocidad', unidad: 's', mejor_si: 'menor',
  referencia: [{ sexo: 'masculino', edadMin: 18, edadMax: 35, puntaje0: 4.5, puntaje100: 3.0 }],
}
const player = { gender: 'masculino', birthDate: '2000-06-15' }
const onDate = new Date('2026-11-14T12:00:00')

test('edad cumplida respeta el cumpleaños del año en curso', () => {
  assert.equal(stat.ageOn('2000-06-15', new Date('2026-06-14T12:00:00')), 25)
  assert.equal(stat.ageOn('2000-06-15', new Date('2026-06-15T12:00:00')), 26)
  assert.equal(stat.ageOn(null, onDate), null)
})

test('puntaje mayor es mejor: 1,43 veces el peso con escala 0,5 a 2,5 da 47', () => {
  assert.equal(stat.scoreFromReference(1.43, squat, player, onDate), 47)
})

test('puntaje menor es mejor: un sprint más rápido puntúa más', () => {
  assert.equal(stat.scoreFromReference(3.0, sprint, player, onDate), 100)
  assert.equal(stat.scoreFromReference(4.5, sprint, player, onDate), 0)
  assert.ok(stat.scoreFromReference(3.5, sprint, player, onDate) > stat.scoreFromReference(4.0, sprint, player, onDate))
})

test('sin banda, sin sexo o sin edad no hay puntaje', () => {
  assert.equal(stat.scoreFromReference(1.43, { ...squat, referencia: null }, player, onDate), null)
  assert.equal(stat.scoreFromReference(1.43, squat, { gender: null, birthDate: '2000-06-15' }, onDate), null)
  assert.equal(stat.scoreFromReference(1.43, squat, { gender: 'masculino', birthDate: null }, onDate), null)
  assert.equal(stat.scoreFromReference(1.43, squat, { gender: 'femenino', birthDate: '2000-06-15' }, onDate), null)
})

test('el puntaje se limita entre 0 y 100', () => {
  assert.equal(stat.scoreFromReference(9, squat, player, onDate), 100)
  assert.equal(stat.scoreFromReference(-1, squat, player, onDate), 0)
})

test('IMC: 70 kg y 178 cm dan 22,1', () => {
  assert.equal(stat.bodyMassIndex(70, 178), 22.1)
  assert.equal(stat.bodyMassIndex(null, 178), null)
})

test('último resultado y resultado anterior por test', () => {
  const results = [
    { id: 'a', test_id: 't1', player_id: 'p', valor: 90, fecha: '2026-10-01' },
    { id: 'b', test_id: 't1', player_id: 'p', valor: 100, fecha: '2026-11-01' },
    { id: 'c', test_id: 't2', player_id: 'p', valor: 3.2, fecha: '2026-11-02' },
  ]
  assert.equal(stat.latestResultByTest(results).get('t1').valor, 100)
  assert.equal(stat.previousResultByTest(results).get('t1').valor, 90)
  assert.equal(stat.previousResultByTest(results).has('t2'), false)
})
