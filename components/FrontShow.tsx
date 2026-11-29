'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { knit } from '../lib/knit'
import { BookmarkButton } from './Prefs'
import { FeedMode } from './FeedMode'
import { TopicMark } from './TopicMark'

export type FrontItem = {
  id: string
  title: string
  summary: string
  action: string
  topics: string[]
  caption: string
  doc: string
  mark: string
  check: string
  hasVideo: boolean
  href: string
  source: string
  sourceUrl: string
  date: string
  dateLabel: string
  roles: string
  minutes: number
  image: string
  alt: string
  region: string
}

const FILTER_KEY = 'srez.issue.filter'
const SCROLL_KEY = 'srez.issue.scroll'

function newsCount(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return n + ' новость'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' новости'
  return n + ' новостей'
}

function rememberPlace(filter: string) {
  try {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY))
    sessionStorage.setItem(FILTER_KEY, filter)
  } catch {
    /* приватный режим может запретить запись */
  }
}

function IssueCard({
  item,
  filter,
  lead = false,
}: {
  item: FrontItem
  filter: string
  lead?: boolean
}) {
  return (
    <article className={lead ? 'lead-card' : 'short-card'}>
      <div className="issue-copy">
        <p className="issue-kicker">
          <TopicMark topic={item.topics[0]} />
          {item.topics[0]}
        </p>
        <h2>
          <Link href={item.href} onClick={() => rememberPlace(filter)}>
            {knit(item.title)}
          </Link>
        </h2>
        <p className="issue-gist">{knit(item.check)}</p>
        <p className="issue-meta">
          {item.source}
          <span aria-hidden="true"> · </span>
          <time dateTime={item.date}>{item.dateLabel}</time>
        </p>
      </div>
      <BookmarkButton id={item.id} />
      {item.image ? (
        <Link
          className="issue-photo"
          href={item.href}
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => rememberPlace(filter)}
        >
          <img src={item.image} alt="" width={1600} height={900} />
          <span>Иллюстрация</span>
        </Link>
      ) : null}
    </article>
  )
}

export function FrontShow({
  items,
  lesson = null,
  feedItems,
  day,
  dayLabel,
}: {
  items: FrontItem[]
  lesson?: FrontItem | null
  feedItems: FrontItem[]
  day: string
  dayLabel: string
}) {
  const [filter, setFilter] = useState('Главное')
  const topics = [...new Set(items.flatMap((item) => item.topics))]
  const hasRegion = items.some(
    (item) => item.region && item.region !== 'Россия' && item.region !== 'Мир',
  )
  const chips = ['Главное', ...(hasRegion ? ['Регион'] : []), ...topics]
  const visible =
    filter === 'Главное'
      ? items
      : filter === 'Регион'
        ? items.filter(
            (item) => item.region && item.region !== 'Россия' && item.region !== 'Мир',
          )
        : items.filter((item) => item.topics.includes(filter))
  const shown = visible.slice(0, 4)
  const lead = shown[0]
  const shorts = shown.slice(1)

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(FILTER_KEY)
      if (saved && chips.includes(saved)) setFilter(saved)
      const y = sessionStorage.getItem(SCROLL_KEY)
      if (!y) return
      sessionStorage.removeItem(SCROLL_KEY)
      const top = Number(y)
      if (!Number.isFinite(top)) return
      requestAnimationFrame(() => window.scrollTo(0, top))
    } catch {
      /* место выпуска не восстанавливаем */
    }
  }, [])

  function choose(next: string) {
    setFilter(next)
    try {
      sessionStorage.setItem(FILTER_KEY, next)
    } catch {
      /* фильтр останется до перезагрузки */
    }
  }

  if (!items.length) return null

  return (
    <div id="issue" className="front">
      <section className="issue" aria-labelledby="issue-title">
        <header className="issue-head">
          <h1 id="issue-title">Срез дня</h1>
          <p>
            <time dateTime={day}>{dayLabel}</time>
            <span aria-hidden="true"> · </span>
            {newsCount(items.length)}
          </p>
        </header>
        <div className="issue-filters" role="toolbar" aria-label="Отбор выпуска">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              aria-pressed={filter === chip}
              onClick={() => choose(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
        {lead ? <IssueCard item={lead} filter={filter} lead /> : null}
        {shorts.length > 0 && (
          <div className="issue-shorts">
            {shorts.map((item) => (
              <IssueCard key={item.id} item={item} filter={filter} />
            ))}
          </div>
        )}
        {!lead && (
          <p className="issue-empty">
            В этом отборе нет новостей выпуска.{' '}
            <button type="button" onClick={() => choose('Главное')}>
              Весь выпуск
            </button>
          </p>
        )}
        <p className="issue-end">
          {filter === 'Главное'
            ? 'Это все новости выпуска.'
            : 'В этом отборе больше нет.'}{' '}
          <Link href="/archive">
            Архив <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      </section>
      {lesson && !items.some((item) => item.id === lesson.id) && (
        <section className="band lesson-note" aria-labelledby="lesson-title">
          <p className="issue-kicker">Разбор, не новость выпуска</p>
          <h2 id="lesson-title">
            <Link href={lesson.href} onClick={() => rememberPlace(filter)}>
              {knit(lesson.title)}
            </Link>
          </h2>
          <p>{knit(lesson.check)}</p>
          <Link className="theme-read" href={lesson.href} onClick={() => rememberPlace(filter)}>
            Читать разбор <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      )}
      <FeedMode items={feedItems} />
    </div>
  )
}
