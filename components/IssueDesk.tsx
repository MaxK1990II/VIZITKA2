import { Article, Edition, artNames, dateLabel } from '../lib/model'
import { dayBesideHero } from '../lib/day-strip.mjs'
import { FrontItem, FrontShow } from './FrontShow'
import './front.css'

const captions: Record<string, string> = {
  'ventilyaciya-vysotok': 'Вентиляция',
  'granicy-zhelnino': 'Желнино',
  'ssylki-ovik': 'СП 60',
  'ispytaniya-elektriki': 'ГОСТ',
  'ids-proverka-modeli': 'Модель',
  'kranovye-puti-sp314': 'СП 314',
  'zso-vodnik-tonshaevo': 'Водозаборы',
  'kadastr-nn-2026': 'Кадастр',
  'kleevye-soedineniya-gost': 'ГОСТ 33120',
}

function picture(article: Article) {
  if (!article.frame) return { image: '', alt: '' }
  return {
    image: '/media/' + article.frame + '.webp',
    alt: article.frameAlt || artNames[article.frame] || 'Редакционная иллюстрация',
  }
}

function toItem(article: Article): FrontItem {
  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    action: article.action,
    topics: article.topics,
    caption: captions[article.id] || article.topics[0] || article.kind,
    doc: article.doc || '',
    mark: captions[article.id] || article.topics[0] || article.kind,
    check: article.counsel?.gist || article.counsel?.check[0] || article.action,
    hasVideo: Boolean(article.video),
    href: '/article/' + article.id,
    source: article.source,
    sourceUrl: article.url,
    date: article.date,
    dateLabel: dateLabel(article.date),
    roles: article.roles.join(', '),
    minutes: article.minutes,
    region: article.region,
    ...picture(article),
  }
}

export function IssueDesk({
  edition,
  earlier = null,
  shelf = [],
}: {
  edition: Edition
  earlier?: Edition | null
  shelf?: Article[]
}) {
  const items = edition.articles.map(toItem)
  const seen = new Set(items.map((item) => item.id))
  const later = [...dayBesideHero(edition, earlier), ...shelf]
    .map(toItem)
    .filter((item) => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  const feedItems = [...items, ...later]
  const review = edition.lesson || earlier?.lesson || null
  const lesson =
    review && review.kind === 'Разбор' && !items.some((item) => item.id === review.id)
      ? toItem(review)
      : null
  if (!items.length) {
    return (
      <p id="issue" className="front-empty">
        В этом выпуске пока нет материалов.
      </p>
    )
  }
  return (
    <FrontShow
      items={items}
      lesson={lesson}
      feedItems={feedItems}
      day={edition.day}
      dayLabel={dateLabel(edition.day)}
    />
  )
}
