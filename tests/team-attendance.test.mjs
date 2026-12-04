import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/team-attendance.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
const lista = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const jugador = (user_id, status = null, note = null) => ({ user_id, name: user_id, avatar: null, shirt: null, position: null, response: null, status, note })
const players = [jugador('ana', 'presente'), jugador('luis', 'tarde', 'Llegó 6:20'), jugador('marta'), jugador('pedro')]

test('los contadores separan los cuatro estados y los que faltan por marcar', () => {
  const draft = lista.draftFrom(players)
  assert.deepEqual(lista.countMarks(draft), { presente: 1, ausente: 0, tarde: 1, justificado: 0, sinMarcar: 2 })
})

test('solo se guardan las filas que cambiaron, con la nota recortada', () => {
  const draft = lista.draftFrom(players)
  assert.deepEqual(lista.changedMarks(players, draft), [])
  draft.marta = { status: 'ausente', note: '  ' }
  draft.luis = { status: 'tarde', note: 'Llegó 6:25 ' }
  assert.deepEqual(lista.changedMarks(players, draft), [
    { user_id: 'luis', status: 'tarde', note: 'Llegó 6:25' },
    { user_id: 'marta', status: 'ausente', note: null },
  ])
})

test('quitar una marca también es un cambio (status null)', () => {
  const draft = lista.draftFrom(players)
  draft.ana = { status: null, note: '' }
  assert.deepEqual(lista.changedMarks(players, draft), [{ user_id: 'ana', status: null, note: null }])
})

test('"Marcar todos presentes" no pisa a quien ya tiene marca', () => {
  const draft = lista.markAllPresent(lista.draftFrom(players))
  assert.equal(draft.luis.status, 'tarde')
  assert.equal(draft.marta.status, 'presente')
  assert.equal(draft.pedro.status, 'presente')
  assert.deepEqual(lista.countMarks(draft), { presente: 3, ausente: 0, tarde: 1, justificado: 0, sinMarcar: 0 })
})

test('hay exactamente cuatro estados, en el orden del diseño', () => {
  assert.deepEqual(lista.attendanceStates.map((state) => state.id), ['presente', 'ausente', 'tarde', 'justificado'])
})
