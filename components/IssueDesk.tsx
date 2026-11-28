import Link from 'next/link'
import { Play } from 'lucide-react'
import { Article, Edition, artNames, dateLabel } from '../lib/model'
import { dayBesideHero, editionArticles } from '../lib/day-strip.mjs'
import { knit } from '../lib/knit'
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
    check: article.counsel?.check[0] || article.action,
    hasVideo: Boolean(article.video),
    href: '/article/' + article.id,
    source: article.source,
    sourceUrl: article.url,
    date: article.date,
    dateLabel: dateLabel(article.date),
    roles: article.roles.join(', '),
    minutes: article.minutes,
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
  const items = editionArticles(edition).map(toItem)
  const dayItems = dayBesideHero(edition, earlier).map(toItem)
  if (!items.length) {
    return (
      <p id="issue" className="front-empty">
        В этом выпуске пока нет материалов.
      </p>
    )
  }
  return (
    <>
      <FrontShow
        items={items}
        dayItems={dayItems}
        day={earlier?.day || edition.day}
        dayLabel={dateLabel(earlier?.day || edition.day)}
      />
      {shelf.length > 0 && (
        <section className="band shelf" aria-labelledby="shelf-title">
          <div className="band-head">
            <h2 id="shelf-title">Ещё в базе</h2>
          </div>
          <ul className="shelf-register">
            {shelf.map((article) => (
              <li key={article.id}>
                <Link href={'/article/' + article.id}>{knit(article.title)}</Link>
                <span className="shelf-doc">{article.doc || article.kind}</span>
                <time dateTime={article.date}>{dateLabel(article.date)}</time>
                <span className="shelf-check">
                  {knit(article.counsel?.check[0] || article.action)}
                </span>
                {article.video ? (
                  <Play size={16} aria-hidden="true" />
                ) : (
                  <span className="shelf-play" />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
