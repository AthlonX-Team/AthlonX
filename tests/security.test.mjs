import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

// Carga un módulo TS sin dependencias, igual que las demás pruebas.
async function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

const { escapeHtml } = await load('../lib/html-escape.ts')
const { detectFileType, extensionMatches } = await load('../lib/file-signature.ts')

test('escapeHtml: un nombre de equipo con HTML no se ejecuta al imprimir', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
  assert.equal(escapeHtml("Tigres & Leones 'B'"), 'Tigres &amp; Leones &#39;B&#39;')
  assert.equal(escapeHtml(undefined), '')
  assert.equal(escapeHtml(null), '')
  assert.equal(escapeHtml('Club Atlético Panamá'), 'Club Atlético Panamá')
})

const bytes = (...values) => new Uint8Array([...values, ...new Array(16).fill(0)])
const png = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
const jpg = bytes(0xff, 0xd8, 0xff, 0xe0)
const webp = bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50)
const pdf = bytes(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31)
const html = new TextEncoder().encode('<html><script>alert(1)</script></html>')

test('detectFileType reconoce el contenido real, no el que dice el navegador', () => {
  assert.equal(detectFileType(png), 'image/png')
  assert.equal(detectFileType(jpg), 'image/jpeg')
  assert.equal(detectFileType(webp), 'image/webp')
  assert.equal(detectFileType(pdf), 'application/pdf')
  assert.equal(detectFileType(html), null)
  assert.equal(detectFileType(new Uint8Array()), null)
  // "RIFF" sin "WEBP" (por ejemplo, un WAV) no es una imagen.
  assert.equal(detectFileType(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45)), null)
})

test('extensionMatches exige que la extensión corresponda al contenido', () => {
  assert.equal(extensionMatches('persona/u1/avatar.webp', 'image/webp'), true)
  assert.equal(extensionMatches('u1/l1/diagnosis-1-Informe.PDF', 'application/pdf'), true)
  assert.equal(extensionMatches('ejercicio/u1/foto.jpeg', 'image/jpeg'), true)
  assert.equal(extensionMatches('ejercicio/u1/foto.jpg', 'image/jpeg'), true)
  assert.equal(extensionMatches('ejercicio/u1/foto.html', 'image/png'), false)
  assert.equal(extensionMatches('ejercicio/u1/foto.png', 'application/pdf'), false)
  assert.equal(extensionMatches('ejercicio/u1/sin-extension', 'image/png'), false)
  assert.equal(extensionMatches('ejercicio/u1/.png', 'image/png'), false)
})
