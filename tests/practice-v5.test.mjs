import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'practice', 'v5')

test('расчётные проверки четырёх моделей практики', () => {
  for (const file of [
    'test-models.cjs',
    'test-electrical.cjs',
    'test-fan.cjs',
    'test-foundation.cjs',
    'test-crane.cjs',
  ]) {
    const result = spawnSync(process.execPath, [join(source, file)], {
      cwd: source,
      encoding: 'utf8',
    })
    assert.equal(result.status, 0, result.stderr || result.stdout)
  }
})

test('собранная практика содержит модели и ссылку на выпуск', () => {
  const built = spawnSync(process.execPath, [join(root, 'scripts', 'build-practice.mjs')], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(built.status, 0, built.stderr || built.stdout)
  const html = readFileSync(join(root, 'public', 'practice', 'index.html'), 'utf8')
  assert.equal(html.includes('@@'), false)
  assert.match(html, /teen-practice-v5/)
  assert.match(html, /ElectricalModel/)
  assert.match(html, /FanModel/)
  assert.match(html, /FoundationModel/)
  assert.match(html, /CraneModel/)
  assert.match(html, /Разобраться своими руками/)
  assert.match(html, /К выпуску новостей/)
})
