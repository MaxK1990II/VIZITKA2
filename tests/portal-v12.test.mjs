import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const portal = join(root, 'portal', 'v12')
const site = join(portal, 'site')

test('публичный портал V12 содержит подборку, четыре раздела и практику', () => {
  const home = readFileSync(join(site, 'index.html'), 'utf8')
  assert.match(home, /portal-v12-practice-v5-2026-12-12/)
  for (const label of ['Новости', 'Мой фокус', 'Практика', 'Моё']) {
    assert.match(home, new RegExp(label))
  }
  const articles = readdirSync(join(site, 'article'), { withFileTypes: true }).filter((entry) => entry.isDirectory())
  assert.equal(articles.length, 29)
  const catalog = JSON.parse(readFileSync(join(site, 'catalog.json'), 'utf8'))
  assert.deepEqual(articles.map(a => a.name).sort(), catalog.articles.map(a => a.id).sort())
  assert.equal(new Set(catalog.issue.articleIds).size, 5)
  for (const id of catalog.issue.articleIds) {
    const article = catalog.articles.find(a => a.id === id)
    assert.ok(article.inIssue && article.publishedAtISO <= catalog.issue.dateISO)
    assert.ok(readFileSync(join(site, 'article', id, 'index.html'), 'utf8').includes(article.source.url))
    assert.ok(home.includes(article.title))
  }
  const practice = readFileSync(join(site, 'assets', 'practice-v5.html'), 'utf8')
  assert.match(practice, /TEEN_PRACTICE_EMBED/)
  assert.match(practice, /TEEN_PRACTICE_HOST/)
  assert.match(readFileSync(join(site, 'assets', 'practice-portal.js'), 'utf8'), /teen-practice-v12/)
})

test('проверки портала и четырёх моделей', () => {
  const portalTests = spawnSync(
    process.execPath,
    ['--test', 'scripts/test-workspace.mjs', 'scripts/test-focus.mjs', 'scripts/test-typography.mjs', 'scripts/test-motion.mjs'],
    { cwd: portal, encoding: 'utf8' },
  )
  assert.equal(portalTests.status, 0, portalTests.stderr || portalTests.stdout)
  for (const file of ['test-models.cjs', 'test-electrical.cjs', 'test-fan.cjs', 'test-foundation.cjs', 'test-crane.cjs']) {
    const result = spawnSync(process.execPath, [join(portal, 'practice', file)], {
      cwd: join(portal, 'practice'),
      encoding: 'utf8',
    })
    assert.equal(result.status, 0, result.stderr || result.stdout)
  }
})
