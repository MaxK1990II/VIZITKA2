import {
  archive,
  atomic,
  getArticle,
  latestEdition,
  moscowDay,
  saveArticle,
} from '../lib/db.mjs'
export function issue(db, at = new Date()) {
  const day = moscowDay(at),
    clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
    }).format(at)
  const date = new Date(day + 'T12:00:00Z'),
    weekday = date.getUTCDay()
  if (
    weekday === 0 ||
    weekday === 6 ||
    clock < '08:30' ||
    db.prepare('SELECT 1 FROM editions WHERE day=?').get(day)
  )
    return 'Выпуск уже существует или время выпуска ещё не наступило'
  const last = latestEdition(db)
  const recent = archive(db, { limit: 240 }).filter(
    (a) =>
      a.kind !== 'Разбор' &&
      a.date <= day &&
      (Date.parse(day) - Date.parse(a.date)) / 86400000 <= 14,
  )
  const used = new Set(
    db
      .prepare('SELECT ids FROM editions WHERE day>=date(?,?)')
      .all(day, '-7 days')
      .flatMap((e) => JSON.parse(e.ids)),
  )
  const selected = recent
    .filter((a) => !used.has(a.id))
    .sort((a, b) => b.priority - a.priority || b.date.localeCompare(a.date))
    .slice(0, 5)
  date.setUTCDate(date.getUTCDate() - weekday + 1)
  const week = date.toISOString().slice(0, 10)
  let lesson = db
    .prepare('SELECT article_id FROM weekly WHERE week=?')
    .get(week)?.article_id
  if (!lesson) {
    const base = recent.find(
      (a) =>
        a.action &&
        !db.prepare('SELECT 1 FROM articles WHERE id=?').get('razbor-' + a.id),
    )
    if (base) {
      lesson = 'razbor-' + base.id
      const material = {
        ...base,
        id: lesson,
        kind: 'Разбор',
        url: base.url + '#razbor',
        date: day,
        minutes: 3,
        steps: [
          'Открыть первоисточник',
          'Сверить область применения',
          'Зафиксировать результат',
        ],
        quiz: {
          question: 'С какого шага стоит начать обсуждение в команде?',
          answers: [
            base.action,
            'Сразу распространить вывод на все проекты организации.',
          ],
          correct: 0,
          why: 'Сопоставьте исходные условия из публикации с данными своего объекта, прежде чем принимать решение.',
        },
      }
      saveArticle(db, material)
      db.prepare('INSERT OR IGNORE INTO weekly VALUES(?,?)').run(week, lesson)
    } else lesson = last.lesson?.id
  }
  if (!selected.length && lesson === last.lesson?.id)
    return 'Свежих материалов для нового выпуска нет'
  if (!selected.length) selected.push(...last.articles.slice(0, 1))
  atomic(db, () =>
    db
      .prepare('INSERT OR IGNORE INTO editions VALUES(?,?,?)')
      .run(day, JSON.stringify(selected.map((a) => a.id)), lesson || null),
  )
  return day
}
