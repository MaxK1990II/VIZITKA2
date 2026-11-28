'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { knit } from '../lib/knit'
import { BookmarkButton } from './Prefs'
import { TopicMark } from './TopicMark'

export type FrontItem = {
  id: string
  title: string
  summary: string
  action: string
  topics: string[]
  caption: string
  href: string
  source: string
  sourceUrl: string
  date: string
  dateLabel: string
  roles: string
  minutes: number
  image: string
  alt: string
}

function useUnderline(key: string) {
  const root = useRef<HTMLDivElement>(null)
  const [bar, setBar] = useState({ x: 0, w: 0 })
  useEffect(() => {
    const el = root.current
    const button = el?.querySelector<HTMLElement>('[data-on="true"]')
    if (!el || !button) return
    const place = () => setBar({ x: button.offsetLeft, w: button.offsetWidth })
    place()
    const observer = new ResizeObserver(place)
    observer.observe(el)
    observer.observe(button)
    el.addEventListener('scroll', place, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', place)
    }
  }, [key])
  return { root, bar }
}

export function FrontShow({
  items,
  day,
  dayLabel,
}: {
  items: FrontItem[]
  day: string
  dayLabel: string
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [topicIndex, setTopicIndex] = useState(0)
  const active = items[index] ?? items[0]
  const lead = items[0]
  const topicItem = items[topicIndex] ?? lead
  const tabs = useUnderline(String(index))
  const themes = useUnderline(String(topicIndex))

  useEffect(() => {
    if (paused || items.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % items.length),
      7000,
    )
    return () => window.clearInterval(timer)
  }, [paused, items.length])

  if (!active || !lead) return null

  function step(delta: number) {
    setIndex((current) => (current + delta + items.length) % items.length)
  }

  return (
    <div id="issue" className="front">
      <section
        className="stage"
        aria-roledescription="карусель"
        aria-label="Материалы выпуска"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
          event.preventDefault()
          step(event.key === 'ArrowRight' ? 1 : -1)
        }}
      >
        <div className="stage-frame">
          <div className="stage-copy">
            <p className="stage-kicker">
              <TopicMark topic={active.topics[0]} />
              {active.topics[0]}
            </p>
            <div className="stage-title-well">
              <h1 id="lead-title" className="stage-title">
                <Link href={active.href}>{knit(active.title)}</Link>
              </h1>
            </div>
            <div className="stage-deck-well">
              <p className="stage-deck">{knit(active.summary)}</p>
            </div>
            <Link className="stage-read" href={active.href}>
              Читать материал <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <div className="stage-controls">
              <button type="button" aria-label="Предыдущий материал" onClick={() => step(-1)}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className="stage-tabs" ref={tabs.root} role="tablist">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    data-on={i === index}
                    aria-selected={i === index}
                    onClick={() => setIndex(i)}
                  >
                    {item.caption}
                  </button>
                ))}
                <i
                  className="front-line"
                  style={{ transform: `translateX(${tabs.bar.x}px)`, width: tabs.bar.w }}
                />
              </div>
              <button type="button" aria-label="Следующий материал" onClick={() => step(1)}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="stage-photos">
            {items.map((item, i) => (
              <div
                key={item.id}
                className={i === index ? 'stage-photo is-on' : 'stage-photo'}
                aria-hidden={i === index ? undefined : true}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={i === index ? item.alt : ''}
                    width={1600}
                    height={900}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                  />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="day-title">
        <div className="band-head">
          <h2 id="day-title">Срез дня</h2>
          <time dateTime={day}>{dayLabel}</time>
          <Link href="/archive">Весь архив</Link>
        </div>
        <div className="reel">
          <article className="reel-check">
            <p>Совет от ИИ-помощника</p>
            <h3>
              <Link href={lead.href}>{knit(lead.title)}</Link>
            </h3>
            <p>{knit(lead.action)}</p>
          </article>
          {items.slice(1).map((item) => (
            <article key={item.id} className="shot">
              <Link href={item.href}>
                <img src={item.image} alt="" width={1600} height={900} />
                <span className="shot-shade" />
                <span className="shot-meta">
                  <time dateTime={item.date}>{item.dateLabel}</time>
                </span>
                <h3>
                  <span>
                    <TopicMark topic={item.topics[0]} />
                    {item.topics[0]}
                  </span>
                    {knit(item.title)}
                </h3>
              </Link>
              <BookmarkButton id={item.id} />
            </article>
          ))}
        </div>
      </section>

      {topicItem && (
        <section className="band themes" aria-labelledby="theme-title">
          <div className="band-head">
            <h2 id="theme-title">По темам</h2>
          </div>
          <div className="theme-tabs" ref={themes.root} role="tablist">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-on={i === topicIndex}
                aria-selected={i === topicIndex}
                onClick={() => setTopicIndex(i)}
              >
                {item.caption}
              </button>
            ))}
            <i
              className="front-line"
              style={{
                transform: `translateX(${themes.bar.x}px)`,
                width: themes.bar.w,
              }}
            />
          </div>
          <div className="theme-split" key={topicItem.id}>
            <div className="theme-photo">
              {topicItem.image ? (
                <img
                  src={topicItem.image}
                  alt={topicItem.alt}
                  width={1600}
                  height={900}
                />
              ) : null}
            </div>
            <div className="theme-copy">
              <p className="front-rubric">
                <TopicMark topic={topicItem.topics[0]} />
                {topicItem.topics[0]}
              </p>
              <h3>
                <Link href={topicItem.href}>{knit(topicItem.title)}</Link>
              </h3>
              <p>{knit(topicItem.summary)}</p>
              <p className="theme-action">
                <span>Совет помощника. </span>
                {knit(topicItem.action)}
              </p>
              <p className="theme-source">
                <a href={topicItem.sourceUrl} target="_blank" rel="noreferrer">
                  {topicItem.source}
                </a>
                <time dateTime={topicItem.date}>{topicItem.dateLabel}</time>
                {topicItem.roles && <span>{topicItem.roles}</span>}
              </p>
              <Link className="theme-read" href={topicItem.href}>
                Читать материал <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
