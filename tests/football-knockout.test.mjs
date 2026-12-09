import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/football-knockout.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
const {
  footballBracketPath,
  footballPlayoffSummary,
  isFootballDecisiveMatch,
  isFootballFormat,
  footballBracketSizeLabel,
  footballRoundName,
  footballTiebreakSummary,
  isFootballBracketModality,
  isFootballBracketSize,
  footballNextPhase: next,
  footballScoreFromEvents: scoreFromEvents,
  shootoutWinner,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

test('fútbol 5 vs 5 y 8 vs 8 se juegan por llave; las demás modalidades no', () => {
  assert.equal(isFootballBracketModality('futbol-5'), true)
  assert.equal(isFootballBracketModality('futbol-8'), true)
  assert.equal(isFootballBracketModality('futbol-7'), false)
  assert.equal(isFootballBracketModality(null), false)
})

test('la llave admite de 2 a 64 equipos en potencias de 2', () => {
  for (const size of [2, 4, 8, 16, 32, 64]) assert.equal(isFootballBracketSize(size), true)
  for (const size of [0, 3, 6, 10, 12, 128]) assert.equal(isFootballBracketSize(size), false)
  assert.equal(footballRoundName(64), 'Treintaidosavos de final')
  assert.equal(footballRoundName(32), 'Dieciseisavos de final')
  assert.equal(footballRoundName(2), 'Final')
  assert.equal(footballBracketPath(16), 'Octavos → cuartos → semifinales → final')
  assert.equal(footballBracketPath(2), 'Final')
  assert.equal(footballBracketPath(64), 'Treintaidosavos → dieciseisavos → octavos → cuartos → semifinales → final')
  assert.equal(footballBracketSizeLabel(2), '2 equipos · final directa')
  assert.equal(footballBracketSizeLabel(8), '8 equipos · cuartos')
})

test('un ganador al terminar el segundo tiempo finaliza el partido', () => {
  assert.equal(next('first_half', false, false), 'halftime')
  assert.equal(next('second_half', true, false), 'second_half')
  assert.equal(next('second_half', false, false), 'finished')
  assert.equal(next('second_half', false, false, 'penalties'), 'finished')
})

test('con tiempo extra: dos tiempos extra y, si sigue el empate, penales', () => {
  assert.equal(next('second_half', false, true), 'extra_time_ready')
  assert.equal(next('extra_first_half', true, true), 'extra_time')
  // El primer tiempo extra siempre lleva al segundo, aunque alguien haya anotado.
  assert.equal(next('extra_first_half', false, true), 'extra_halftime')
  assert.equal(next('extra_first_half', false, false), 'extra_halftime')
  assert.equal(next('extra_second_half', true, true), 'extra_second_half')
  assert.equal(next('extra_second_half', false, true), 'penalty_shootout')
  assert.equal(next('extra_second_half', false, false), 'finished')
})

test('con penales directos: el empate va a la tanda sin tiempo extra', () => {
  assert.equal(next('second_half', false, true, 'penalties'), 'penalty_shootout')
})

test('el resumen del desempate refleja la configuración del torneo', () => {
  assert.equal(footballTiebreakSummary('penalties', 5, 0), 'Si hay empate: penales directos.')
  assert.equal(footballTiebreakSummary('extra_time', 5, 0), 'Si hay empate: tiempo extra de 2 × 5 min sin descanso y, si persiste, penales.')
  assert.equal(footballTiebreakSummary('extra_time', 10, 2), 'Si hay empate: tiempo extra de 2 × 10 min con 2 min de descanso y, si persiste, penales.')
})

test('una ventaja al terminar el segundo tiempo finaliza sin tiempo extra', () => {
  const score = scoreFromEvents([
    { teamId: 'local', eventType: 'goal', points: 2 },
    { teamId: 'visitor', eventType: 'goal', points: 1 },
    { teamId: 'visitor', eventType: 'goal', points: 1, isCorrected: true },
  ], 'local', 'visitor')

  assert.deepEqual(score, { local: 2, visitor: 1 })
  assert.equal(next('second_half', false, score.local === score.visitor), 'finished')
})

test('el ganador de penales requiere marcadores válidos y diferentes', () => {
  for (const scores of [[null, null], [undefined, 2], [2, 2], [-1, 2], [1.5, 2]]) {
    assert.equal(shootoutWinner(...scores), null)
  }
  assert.equal(shootoutWinner(5, 4), 'local')
  assert.equal(shootoutWinner(0, 1), 'visitor')
})

test('la liga de fútbol admite fase final de 2, 4 u 8 y solo desempata en esa fase', () => {
  assert.equal(isFootballFormat('league_playoffs'), true)
  assert.equal(isFootballFormat('round_robin'), true)
  assert.equal(isFootballFormat('group_stage'), false)
  assert.equal(footballPlayoffSummary(4), 'semifinales (1.º vs 4.º y 2.º vs 3.º) y final')
  assert.equal(isFootballDecisiveMatch('knockout', null), true)
  assert.equal(isFootballDecisiveMatch('league_playoffs', 'league'), false)
  assert.equal(isFootballDecisiveMatch('round_robin', 'league'), false)
  for (const stage of ['quarterfinal', 'semifinal', 'final']) assert.equal(isFootballDecisiveMatch('league_playoffs', stage), true)
})
