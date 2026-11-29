import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const fingerprint = (value) =>
  createHash('sha256').update(value).digest('hex')
export const moscowDay = (at = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at)
let instance
export function openStore(path = process.env.PORTAL_DB || 'var/portal.sqlite') {
  if (path !== ':memory:')
    mkdirSync(dirname(resolve(path)), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA busy_timeout=8000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS articles(id TEXT PRIMARY KEY, url TEXT UNIQUE, body TEXT NOT NULL, day TEXT, digest TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS history(id TEXT, at TEXT, body TEXT, digest TEXT);
    CREATE TABLE IF NOT EXISTS originals(url TEXT PRIMARY KEY, digest TEXT, article_id TEXT, reviewed INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS editions(day TEXT PRIMARY KEY, ids TEXT, lesson TEXT);
    CREATE TABLE IF NOT EXISTS runs(source TEXT PRIMARY KEY, checked TEXT, success TEXT, details TEXT);
    CREATE TABLE IF NOT EXISTS review(url TEXT PRIMARY KEY, reason TEXT, body TEXT, at TEXT);
    CREATE TABLE IF NOT EXISTS usage(month TEXT PRIMARY KEY, reserved INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS weekly(week TEXT PRIMARY KEY, article_id TEXT UNIQUE);
    CREATE VIRTUAL TABLE IF NOT EXISTS search USING fts5(id UNINDEXED, words, tokenize='unicode61');`)
  return db
}
export function atomic(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}
function indexArticle(db, a) {
  db.prepare('DELETE FROM search WHERE id=?').run(a.id)
  db.prepare('INSERT INTO search VALUES(?,?)').run(
    a.id,
    [
      a.title,
      a.summary,
      a.action,
      a.doc,
      a.region,
      ...a.topics,
      ...a.paragraphs,
      a.counsel?.gist,
      ...(a.counsel?.check || []),
      ...(a.counsel?.change || []),
    ].join(' '),
  )
}
const launchKeys = [
  'title',
  'summary',
  'action',
  'paragraphs',
  'counsel',
  'status',
  'doc',
  'frame',
  'frameAlt',
]
function syncLaunch(db, stored, launch) {
  const next = { ...stored }
  let changed = false
  for (const key of launchKeys) {
    if (launch[key] == null) continue
    if (JSON.stringify(stored[key]) !== JSON.stringify(launch[key])) {
      next[key] = launch[key]
      changed = true
    }
  }
  if (!changed) return
  const digest = fingerprint(JSON.stringify(next))
  db.prepare('UPDATE articles SET body=?, digest=? WHERE id=?').run(
    JSON.stringify(next),
    digest,
    next.id,
  )
  indexArticle(db, next)
}
function write(db, a, digest) {
  const old = db.prepare('SELECT * FROM articles WHERE id=?').get(a.id)
  if (old?.digest === digest) return false
  if (old) {
    const now = new Date().toISOString()
    db.prepare('INSERT INTO history VALUES(?,?,?,?)').run(
      a.id,
      now,
      old.body,
      old.digest,
    )
    a = { ...a, revised: now }
  }
  db.prepare(
    'INSERT INTO articles VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,day=excluded.day,digest=excluded.digest,url=excluded.url',
  ).run(a.id, a.url, JSON.stringify(a), a.date, digest)
  indexArticle(db, a)
  return true
}
export function saveArticle(db, a, digest = fingerprint(JSON.stringify(a))) {
  return atomic(db, () => write(db, a, digest))
}
export function initialize(db) {
  const rows = JSON.parse(readFileSync(resolve('content/launch.json'), 'utf8'))
  atomic(db, () => {
    for (const a of rows) {
      const sameUrl = db.prepare('SELECT id FROM articles WHERE url=?').get(a.url)
      if (sameUrl && sameUrl.id !== a.id) {
        db.prepare('DELETE FROM search WHERE id=?').run(sameUrl.id)
        db.prepare('DELETE FROM articles WHERE id=?').run(sameUrl.id)
      }
      const stored = getArticle(db, a.id)
      if (!stored) {
        write(db, a, fingerprint(JSON.stringify(a)))
        continue
      }
      syncLaunch(db, stored, a)
    }
    db.prepare('INSERT OR IGNORE INTO editions VALUES(?,?,?)').run(
      '2026-11-26',
      JSON.stringify([
        'ventilyaciya-vysotok',
        'granicy-zhelnino',
        'ssylki-ovik',
        'ispytaniya-elektriki',
      ]),
      'ids-proverka-modeli',
    )
    db.prepare('INSERT OR IGNORE INTO editions VALUES(?,?,?)').run(
      '2026-11-27',
      JSON.stringify([
        'kranovye-puti-sp314',
        'zso-vodnik-tonshaevo',
        'kadastr-nn-2026',
        'kleevye-soedineniya-gost',
      ]),
      null,
    )
    db.prepare('INSERT OR IGNORE INTO weekly VALUES(?,?)').run(
      '2026-11-23',
      'ids-proverka-modeli',
    )
  })
  return db
}
export function database() {
  return (instance ??= initialize(openStore()))
}
export function getArticle(db, id) {
  const row = db.prepare('SELECT body FROM articles WHERE id=?').get(id)
  return row ? JSON.parse(row.body) : null
}
export function shelfArticles(db) {
  const edition = latestEdition(db)
  const used = new Set(edition.articles.map((article) => article.id))
  if (edition.lesson) used.add(edition.lesson.id)
  return db
    .prepare(
      "SELECT body FROM articles WHERE json_extract(body,'$.shelf') = 1 ORDER BY day DESC, id",
    )
    .all()
    .map((row) => JSON.parse(row.body))
    .filter((article) => !used.has(article.id))
}
function readEdition(db, row) {
  if (!row) return null
  return {
    day: row.day,
    articles: JSON.parse(row.ids)
      .map((id) => getArticle(db, id))
      .filter(Boolean),
    lesson: getArticle(db, row.lesson || ''),
  }
}
export function latestEdition(db) {
  const edition = readEdition(
    db,
    db.prepare('SELECT * FROM editions ORDER BY day DESC LIMIT 1').get(),
  )
  if (!edition) throw new Error('Нет выпуска')
  return edition
}
export function earlierEdition(db) {
  return readEdition(
    db,
    db.prepare('SELECT * FROM editions ORDER BY day DESC LIMIT 1 OFFSET 1').get(),
  )
}
export function archive(
  db,
  { q = '', topic = '', region = '', limit = 60, offset = 0 } = {},
) {
  const terms = q.match(/[\p{L}\p{N}]+/gu)?.slice(0, 12) || []
  const args = [],
    clauses = []
  if (terms.length) {
    clauses.push('id IN (SELECT id FROM search WHERE search MATCH ?)')
    args.push(terms.map((t) => '"' + t + '"*').join(' AND '))
  }
  if (topic) {
    clauses.push(
      "EXISTS(SELECT 1 FROM json_each(articles.body,'$.topics') WHERE value=?)",
    )
    args.push(topic)
  }
  if (region) {
    clauses.push("json_extract(body,'$.region')=?")
    args.push(region)
  }
  const where = clauses.length ? ' WHERE ' + clauses.join(' AND ') : ''
  return db
    .prepare(
      'SELECT body FROM articles' +
        where +
        ' ORDER BY day DESC,id LIMIT ? OFFSET ?',
    )
    .all(...args, limit, offset)
    .map((r) => JSON.parse(r.body))
}
export function history(db, id) {
  return db
    .prepare(
      'SELECT at,body FROM history WHERE id=? ORDER BY rowid DESC LIMIT 10',
    )
    .all(id)
    .map((r) => ({
      at: r.at,
      title: JSON.parse(r.body).title,
      summary: JSON.parse(r.body).summary,
    }))
}
