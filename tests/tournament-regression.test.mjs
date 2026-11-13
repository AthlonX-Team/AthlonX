import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'
import ts from 'typescript'

const relative = 'app/(panel)/torneos/ver/[id]/page.tsx'
// Versión de referencia: la página antes de dividirla en módulos (commit fijo).
const before = execFileSync('git', ['show', `aa99d8fe16775ed974cd7a215aadb18c42bc5953:${relative}`], { encoding: 'utf8' })
// Las funciones del calendario viven en los módulos de la página (_lib), así que se leen todos juntos.
const libDir = new URL(`../${relative.replace('page.tsx', '_lib')}/`, import.meta.url)
function listarTs(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entrada => entrada.isDirectory()
    ? listarTs(new URL(`${entrada.name}/`, dir))
    : entrada.name.endsWith('.ts') ? [new URL(entrada.name, dir)] : [])
}
const after = [readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8'), ...listarTs(libDir).map(f => readFileSync(f, 'utf8'))].join('\n')
function generators(source) {
  const tree = ts.createSourceFile('page.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const names = ['shuffle', 'buildRoundRobinRounds', 'buildFootballDivisionSchedule', 'buildRugbyDivisionSchedule']
  const functions = tree.statements.filter(n => ts.isFunctionDeclaration(n) && names.includes(n.name?.text)).map(n => n.getText(tree).replace(/^export /, '')).join('\n')
  const { outputText } = ts.transpileModule(
    `${functions}\nglobalThis.generators={football:buildFootballDivisionSchedule,rugby:buildRugbyDivisionSchedule}`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } })
  let seed = 12345
  const seededMath = Object.create(Math)
  seededMath.random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const context = { Math: seededMath }
  runInNewContext(outputText, context)
  return context.generators
}
for (const sport of ['football', 'rugby']) test(`el calendario de ${sport} conserva el comportamiento anterior con equipos pares e impares`, () => {
  for (const [count, perTeam, dates] of [[4,1,1], [6,2,2], [5,2,2], [4,0,2]]) {
    const teams = Array.from({ length: count }, (_, i) => `team-${i}`)
    const original = generators(before)[sport]('division', teams, perTeam, dates)
    const current = generators(after)[sport]('division', teams, perTeam, dates)
    assert.deepEqual(JSON.parse(JSON.stringify(current)), JSON.parse(JSON.stringify(original)))
  }
})
