import { readFileSync } from 'node:fs'
import { database, getArticle, saveArticle, fingerprint } from '../lib/db.mjs'
export function moderate(db, mode, fileOrUrl) {
  if (!['apply', 'dismiss', 'show'].includes(mode))
    throw Error('Ожидается show URL, dismiss URL или apply файл.json')
  const input =
    mode === 'apply'
      ? JSON.parse(readFileSync(fileOrUrl, 'utf8'))
      : { url: fileOrUrl }
  const row = db.prepare('SELECT * FROM review WHERE url=?').get(input.url)
  if (!row) throw Error('Запись отсутствует в очереди')
  const candidate = JSON.parse(row.body)
  if (mode === 'show') return candidate
  let id =
    db.prepare('SELECT id FROM articles WHERE url=?').get(input.url)?.id ||
    fingerprint(input.url).slice(0, 18)
  if (mode === 'apply') {
    const a = input.article
    if (
      !a ||
      ![
        'title',
        'summary',
        'action',
        'source',
        'region',
        'date',
        'kind',
        'art',
      ].every((k) => typeof a[k] === 'string' && a[k].trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(a.date) ||
      !Array.isArray(a.paragraphs) ||
      !Array.isArray(a.topics) ||
      !Array.isArray(a.roles) ||
      !['air', 'concrete', 'bim', 'power', 'standard'].includes(a.art) ||
      !Number.isFinite(a.priority) ||
      !Number.isFinite(a.minutes)
    )
      throw Error('Нужна полная карточка по типу Article из lib/model.ts')
    saveArticle(
      db,
      { ...a, id, url: input.url },
      candidate.digest || fingerprint(JSON.stringify(a)),
    )
  }
  db.prepare('INSERT OR REPLACE INTO originals VALUES(?,?,?,1)').run(
    input.url,
    candidate.digest || '',
    id,
  )
  db.prepare('DELETE FROM review WHERE url=?').run(input.url)
  return mode === 'apply'
    ? 'Карточка опубликована'
    : 'Публикация пропущена до изменения оригинала'
}
