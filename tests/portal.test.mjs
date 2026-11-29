import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  openStore,
  initialize,
  getArticle,
  archive,
  earlierEdition,
  latestEdition,
  history,
  saveArticle,
  shelfArticles,
} from '../lib/db.mjs'
import { reserve, summarize } from '../worker/ai.mjs'
import { ingest, collectSource } from '../worker/collect.mjs'
import { isoDate, discover, readItem } from '../worker/read.mjs'
import { sources } from '../sources/registry.mjs'
import { issue } from '../worker/edition.mjs'
import { articleNeighbors, dayBesideHero, readingOrder } from '../lib/day-strip.mjs'
const source = sources[0]
const db = () => initialize(openStore(':memory:'))
const item = {
  url: 'https://www.abok.ru/news.php?id=99999',
  title: 'Вентиляция производственных зданий',
  excerpt:
    'В публикации рассматриваются вентиляция и требования к исходным данным проекта.',
  date: '2026-11-25',
  digest: 'first',
  region: 'Россия',
}
const noAI = async () => null
test('стартовый выпуск, первоисточники, поиск по номеру и территории', () => {
  const d = db()
  initialize(d)
  const e = latestEdition(d)
  const previous = d.prepare('SELECT * FROM editions WHERE day=?').get('2026-11-26')
  assert.equal(JSON.parse(previous.ids).length, 4)
  assert.equal(getArticle(d, previous.lesson).quiz.correct, 0)
  assert.equal(e.day, '2026-11-27')
  assert.deepEqual(
    e.articles.map((a) => a.id),
    [
      'kranovye-puti-sp314',
      'zso-vodnik-tonshaevo',
      'kadastr-nn-2026',
      'kleevye-soedineniya-gost',
    ],
  )
  assert.equal(e.lesson, null)
  const earlier = earlierEdition(d)
  assert.equal(earlier.day, '2026-11-26')
  assert.deepEqual(
    earlier.articles.map((a) => a.id),
    [
      'ventilyaciya-vysotok',
      'granicy-zhelnino',
      'ssylki-ovik',
      'ispytaniya-elektriki',
    ],
  )
  assert.equal(earlier.lesson.id, 'ids-proverka-modeli')
  const heroIds = new Set(e.articles.map((a) => a.id))
  for (const article of [...earlier.articles, earlier.lesson]) {
    assert.equal(heroIds.has(article.id), false)
  }
  const beside = dayBesideHero(e, earlier).map((article) => article.id)
  assert.equal(beside.some((id) => heroIds.has(id)), false)
  assert.equal(beside.length, 5)
  const shared = { id: 'kranovye-puti-sp314' }
  const kept = dayBesideHero(
    { articles: [shared], lesson: null },
    { articles: [shared, { id: 'ventilyaciya-vysotok' }], lesson: null },
  )
  assert.deepEqual(
    kept.map((article) => article.id),
    ['ventilyaciya-vysotok'],
  )
  const order = readingOrder(e, earlier, shelfArticles(d))
  assert.equal(order.length, 22)
  assert.equal(order[0].id, 'kranovye-puti-sp314')
  assert.equal(order[3].id, 'kleevye-soedineniya-gost')
  assert.equal(order[4].id, 'ventilyaciya-vysotok')
  assert.equal(order[8].id, 'ids-proverka-modeli')
  const first = articleNeighbors(order, 'kranovye-puti-sp314')
  assert.equal(first.previous, null)
  assert.equal(first.next.id, 'zso-vodnik-tonshaevo')
  assert.equal(first.index, 0)
  const bridge = articleNeighbors(order, 'kleevye-soedineniya-gost')
  assert.equal(bridge.next.id, 'ventilyaciya-vysotok')
  assert.equal(bridge.previous.id, 'kadastr-nn-2026')
  const last = articleNeighbors(order, order.at(-1).id)
  assert.equal(last.next, null)
  assert.equal(last.previous.id, order.at(-2).id)
  assert.equal(articleNeighbors(order, 'not-a-card').index, -1)
  const doubled = readingOrder(
    { articles: [{ id: 'a' }], lesson: null },
    { articles: [{ id: 'b' }], lesson: { id: 'c' } },
    [{ id: 'b' }, { id: 'd' }],
  )
  assert.deepEqual(
    doubled.map((article) => article.id),
    ['a', 'b', 'c', 'd'],
  )
  assert.equal(
    archive(d, { q: '60.13330.2020', topic: 'ОВиК' })[0].id,
    'ssylki-ovik',
  )
  assert.equal(archive(d, { region: 'Нижегородская область' }).length, 10)
  assert.ok(e.articles.every((a) => a.url.startsWith('https://')))
  const launch = JSON.parse(
    readFileSync(new URL('../content/launch.json', import.meta.url), 'utf8'),
  )
  assert.equal(launch.length, 22)
  for (const row of launch) {
    assert.ok(row.counsel.gist.length > 40, row.id)
    assert.ok(row.counsel.check.length >= 1, row.id)
    assert.ok(row.counsel.change.length >= 1, row.id)
    assert.ok(row.counsel.check.every((line) => line.length > 12), row.id)
    assert.ok(row.counsel.change.every((line) => line.length > 12), row.id)
  }
  const cadastral = getArticle(d, 'kadastr-nn-2026')
  assert.match(cadastral.counsel.gist, /1 января 2027/)
  assert.equal(getArticle(d, 'zso-kazakovo').counsel.exhibit.src, '/media/from/zso-kazakovo.webp')
  const stripped = { ...cadastral }
  delete stripped.counsel
  delete stripped.revised
  saveArticle(d, stripped)
  initialize(d)
  assert.ok(getArticle(d, 'kadastr-nn-2026').counsel.change.length)
})
test('повтор, ревизия и предыдущее содержание', async () => {
  const d = db()
  assert.equal(await ingest(d, source, item, noAI), 'добавлен')
  assert.equal(await ingest(d, source, item, noAI), 'повтор')
  const updated = { ...item, title: 'Вентиляция цехов', digest: 'second' }
  assert.equal(await ingest(d, source, updated, noAI), 'обновлён')
  const a = archive(d, { q: 'цехов' })[0]
  assert.equal(history(d, a.id).length, 1)
  assert.ok(a.revised)
  assert.match(history(d, a.id)[0].title, /производственных/)
})
test('правовой материал с неполными данными уходит на проверку', async () => {
  const d = db()
  assert.equal(
    await ingest(d, sources[2], { ...item, doc: 'СП 1', effective: '' }, noAI),
    'очередь',
  )
  assert.equal(d.prepare('SELECT count(*) AS n FROM review').get().n, 1)
  assert.ok(!archive(d, { q: 'производственных' }).length)
})
test('резерв бюджета отклоняет вызов до выставления счёта', async () => {
  const d = db()
  assert.equal(reserve(d, '2026-11', 800, 1000), true)
  assert.equal(reserve(d, '2026-11', 201, 1000), false)
  const inactive = await summarize(
    d,
    item,
    {
      YANDEX_FOLDER_ID: 'folder',
      YANDEX_API_KEY: 'test',
      AI_MONTHLY_RUB: '0',
      AI_INPUT_RUB_PER_1K: '1',
      AI_OUTPUT_RUB_PER_1K: '1',
    },
    () => assert.fail(),
  )
  assert.equal(inactive, null)
})
test('два автономных прохода и сбой источника сохраняют выпуск', async () => {
  const d = db()
  const fake = async (url) =>
    url === source.url
      ? '<a href="/news.php?id=99999">Читать полностью</a>'
      : '<title>Вентиляция производственных зданий | АВОК</title><div class="b-news__data">25.11.2026</div><article><p>' +
        item.excerpt +
        '</p></article>'
  assert.equal((await collectSource(d, source, fake)).counts['добавлен'], 1)
  assert.equal((await collectSource(d, source, fake)).counts['повтор'], 1)
  const last = d.prepare('SELECT success FROM runs').get().success
  assert.equal(
    (
      await collectSource(d, source, async () => {
        throw Error('HTTP 503')
      })
    ).checked,
    0,
  )
  assert.equal(d.prepare('SELECT success FROM runs').get().success, last)
  assert.equal(latestEdition(d).day, '2026-11-27')
  assert.deepEqual(
    latestEdition(d).articles.map((a) => a.id),
    [
      'kranovye-puti-sp314',
      'zso-vodnik-tonshaevo',
      'kadastr-nn-2026',
      'kleevye-soedineniya-gost',
    ],
  )
})
test('день выпуска определяется Москвой, повтор не меняет состав', async () => {
  const d = db()
  await ingest(d, source, item, noAI)
  issue(d, new Date('2026-11-30T05:29:00Z'))
  assert.equal(latestEdition(d).day, '2026-11-27')
  assert.deepEqual(
    latestEdition(d).articles.map((a) => a.id),
    [
      'kranovye-puti-sp314',
      'zso-vodnik-tonshaevo',
      'kadastr-nn-2026',
      'kleevye-soedineniya-gost',
    ],
  )
  issue(d, new Date('2026-11-30T05:30:00Z'))
  const e = latestEdition(d)
  assert.equal(e.day, '2026-11-30')
  assert.equal(e.articles.length, 5)
  issue(d, new Date('2026-11-30T20:00:00Z'))
  issue(d, new Date('2026-12-05T10:00:00Z'))
  assert.deepEqual(latestEdition(d), e)
})
test('региональный каталог и региональная дата остаются привязаны к одному PDF', async () => {
  const s = sources[1]
  const html =
    '<section><h3>Об утверждении границ территории</h3><p>Вид документа: Приказ</p><p>Дата принятия: 26/10/2026</p><p>Дата публикации: 23/11/2026</p><p>Номер документа: 338</p><a href="https://files.pravda-nn.ru/1.pdf">Скачать</a></section>'
  const found = discover(html, s)
  assert.equal(found.length, 1)
  assert.equal(found[0].doc, '№ 338')
  assert.equal(found[0].date, '2026-11-23')
  assert.equal(
    (await readItem(found[0], s, async () => 'pdf-digest')).region,
    'Нижегородская область',
  )
})
test('изменение первоисточника подготовленного редакцией материала требует сверки', async () => {
  const d = db()
  const seed = getArticle(d, 'ventilyaciya-vysotok'),
    v = { ...item, url: seed.url }
  assert.equal(await ingest(d, source, v, noAI), 'сверен')
  assert.equal(
    await ingest(d, source, { ...v, digest: 'change' }, noAI),
    'очередь',
  )
  assert.equal(getArticle(d, seed.id).title, seed.title)
})
test('официальный каталог федеральных актов и дата со временем', () => {
  const s = sources.find((s) => s.type === 'law')
  const f = discover(
    JSON.stringify({
      items: [
        {
          eoNumber: '0001202611250001',
          name: 'О градостроительной деятельности',
          publishDateShort: '2026-11-25T00:00:00',
          number: '123',
        },
      ],
    }),
    s,
  )
  assert.equal(f[0].date, '2026-11-25')
  assert.match(f[0].url, /document\/0001/)
  assert.equal(isoDate('7 июля 2026'), '2026-07-07')
})
