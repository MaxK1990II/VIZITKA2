import { sources, tags } from '../sources/registry.mjs'
import {
  atomic,
  fingerprint,
  getArticle,
  moscowDay,
  saveArticle,
} from '../lib/db.mjs'
import { download, discover, readItem } from './read.mjs'
import { summarize } from './ai.mjs'
const standardTypes = ['regional', 'law', 'standard']
function pending(db, item, reason) {
  db.prepare('INSERT OR REPLACE INTO review VALUES(?,?,?,?)').run(
    item.url,
    reason,
    JSON.stringify(item),
    new Date().toISOString(),
  )
}
export async function ingest(db, src, item, ai = summarize) {
  if (!item) return 'пропуск'
  const known = db.prepare('SELECT * FROM originals WHERE url=?').get(item.url)
  if (known?.digest === item.digest && known.reviewed !== 0) return 'повтор'
  const existing = db
    .prepare('SELECT id FROM articles WHERE url=?')
    .get(item.url)
  if (existing && !known) {
    db.prepare('INSERT OR IGNORE INTO originals VALUES(?,?,?,1)').run(
      item.url,
      item.digest,
      existing.id,
    )
    return 'сверен'
  }
  if (
    src.id === 'abok' &&
    /юбиле|праздну|мурал|конкурс фотограф|представляет свои разработки|приглаша.{0,5} на|день рожден/i.test(
      item.title,
    )
  )
    return 'вне тематики'
  const labels = tags(
    item.title +
      ' ' +
      (src.type === 'standard' || src.id === 'abok'
        ? item.excerpt.slice(0, 300)
        : ''),
  )
  if (!labels.length && src.id !== 'sp' && src.id !== 'bsi')
    return 'вне тематики'
  if (!item.date || !item.title || item.date > moscowDay()) {
    pending(db, item, 'Проверить дату и заголовок')
    return 'очередь'
  }
  if (
    (src.type === 'standard' &&
      (!item.doc || !(item.approved || item.registered) || !item.effective)) ||
    (src.type === 'regional' && !item.doc) ||
    (src.type === 'law' && !item.doc)
  ) {
    pending(db, item, 'Сверить реквизиты документа')
    return 'очередь'
  }
  const official = standardTypes.includes(src.type)
  if (official && !labels.includes('Нормы')) labels.push('Нормы')
  if (src.id === 'bsi' && !labels.length) labels.push('ТИМ')
  let copy = null
  try {
    if (!official) copy = await ai(db, item)
  } catch (e) {
    pending(db, item, e.message)
    return 'очередь'
  }
  if (!copy && !/[а-яё]{3}/i.test(item.title)) {
    pending(db, item, 'Нужна русская аннотация')
    return 'очередь'
  }
  const key = fingerprint(
    item.title.toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}]/gu, '') +
      '|' +
      item.date,
  ).slice(0, 18)
  const id = known?.article_id || existing?.id || key
  const old = getArticle(db, id)
  if (old && old.url !== item.url) {
    db.prepare('INSERT OR REPLACE INTO originals VALUES(?,?,?,1)').run(
      item.url,
      item.digest,
      id,
    )
    return 'повтор события'
  }
  const manual = old && !/^[a-f0-9]{18}$/.test(id)
  if (manual) {
    pending(db, item, 'Первоисточник авторского материала изменился')
    return 'очередь'
  }
  const subject = labels[0] || 'Строительство',
    region = item.region || 'Россия'
  const sourceDate = item.date.split('-').reverse().join('.')
  const summary = official
    ? 'Источник: ' +
      src.name +
      '. ' +
      (item.doc ? 'Документ ' + item.doc + '. ' : '') +
      (item.effective
        ? 'Дата введения изменения — ' +
          item.effective.split('-').reverse().join('.') +
          '.'
        : 'Дата в официальной публикации — ' + sourceDate + '.')
    : 'Публикация от ' +
      sourceDate +
      ' по теме «' +
      subject +
      '». Материал подготовлен изданием «' +
      src.name +
      '».'
  const a = {
    id,
    title: copy?.title || item.title,
    summary: copy?.summary || summary,
    action:
      copy?.action ||
      (official
        ? 'Сверьте территорию, редакцию и область применения документа с исходными данными проекта.'
        : 'Откройте материал и обсудите с ответственным за раздел, относится ли тема к текущей стадии проекта.'),
    paragraphs: [],
    topics: labels.length ? labels : ['Строительство'],
    kind: official ? 'Документ' : 'Практика',
    region,
    source: src.name,
    url: item.url,
    date: item.date,
    approved: item.approved || '',
    effective: item.effective || '',
    doc: item.doc || '',
    status: item.status || '',
    roles: official ? ['ГИП', 'Руководитель проекта'] : ['Инженер'],
    priority: official ? 7 : 5,
    minutes: 1,
    art: labels.includes('ОВиК')
      ? 'air'
      : labels.includes('Электрика')
        ? 'power'
        : labels.includes('ТИМ')
          ? 'bim'
          : 'concrete',
  }
  saveArticle(db, a, item.digest)
  db.prepare('INSERT OR REPLACE INTO originals VALUES(?,?,?,1)').run(
    item.url,
    item.digest,
    id,
  )
  db.prepare('DELETE FROM review WHERE url=?').run(item.url)
  return old ? 'обновлён' : 'добавлен'
}
export async function collectSource(db, src, get = download) {
  const now = new Date().toISOString(),
    counts = {},
    errors = []
  let checked = 0
  try {
    const found = discover(await get(src.catalog || src.url, src), src)
    if (!found.length) throw Error('Каталог не вернул распознаваемых ссылок')
    // Give unseen documents and periodic revisits a slot on every pass.
    const offset = Math.floor(Date.now() / 14400000) * 6
    const candidates = [
      ...new Map(
        [
          ...found.slice(0, 6),
          ...Array.from(
            { length: Math.min(6, found.length) },
            (_, i) => found[(offset + i) % found.length],
          ),
        ].map((x) => [x.url, x]),
      ).values(),
    ]
    for (const candidate of candidates) {
      try {
        const outcome = await ingest(
          db,
          src,
          await readItem(candidate, src, get),
        )
        counts[outcome] = (counts[outcome] || 0) + 1
        checked++
      } catch (e) {
        errors.push(e.message)
      }
    }
    if (!checked) throw Error(errors[0] || 'Нет доступных карточек')
  } catch (e) {
    errors.push(e.message)
  }
  const details = JSON.stringify({
    checked,
    counts,
    errors: [...new Set(errors)].slice(0, 4),
  })
  db.prepare(
    'INSERT INTO runs VALUES(?,?,?,?) ON CONFLICT(source) DO UPDATE SET checked=excluded.checked,success=coalesce(excluded.success,runs.success),details=excluded.details',
  ).run(src.id, now, checked ? now : null, details)
  return { source: src.id, checked, counts, errors: [...new Set(errors)] }
}
export async function collect(db) {
  const results = []
  for (let i = 0; i < sources.length; i += 3)
    results.push(
      ...(await Promise.all(
        sources.slice(i, i + 3).map((s) => collectSource(db, s)),
      )),
    )
  return results
}
