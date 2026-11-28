'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react'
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
}

const STEP = 7000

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

function Stamp({
  item,
  sheet,
  total,
}: {
  item: FrontItem
  sheet: number
  total: number
}) {
  return (
    <div className="stage-stamp">
      <p>{item.doc || item.mark}</p>
      <p>
        <time dateTime={item.date}>{item.dateLabel}</time>
      </p>
      <p className="stage-stamp-sheet">
        лист {sheet} из {total}
      </p>
      <p className="stage-stamp-check">{knit(item.check)}</p>
    </div>
  )
}

export function FrontShow({
  items,
  dayItems,
  day,
  dayLabel,
}: {
  items: FrontItem[]
  dayItems: FrontItem[]
  day: string
  dayLabel: string
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const [reelSeen, setReelSeen] = useState(true)
  const [progress, setProgress] = useState(0)
  const [topicIndex, setTopicIndex] = useState(0)
  const reelRef = useRef<HTMLDivElement>(null)
  const origin = useRef<'timer' | 'user' | 'button'>('button')
  const elapsed = useRef(0)
  const active = items[index] ?? items[0]
  const heroIds = new Set(items.map((item) => item.id))
  const strip = dayItems.filter((item) => !heroIds.has(item.id))
  const lead = strip[0]
  const topicItem = items[topicIndex] ?? items[0]
  const tabs = useUnderline(String(index))
  const themes = useUnderline(String(topicIndex))

  useEffect(() => {
    const query = window.matchMedia('(max-width: 800px)')
    const apply = () => setNarrow(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    if (narrow || paused || items.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      origin.current = 'timer'
      setIndex((current) => (current + 1) % items.length)
    }, STEP)
    return () => window.clearInterval(timer)
  }, [narrow, paused, items.length])

  useEffect(() => {
    const root = reelRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) =>
        setReelSeen(entry.isIntersecting && entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6, 1] },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [narrow])

  useEffect(() => {
    elapsed.current = 0
    setProgress(0)
  }, [index])

  useEffect(() => {
    if (!narrow || held || !reelSeen || items.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const started = performance.now() - elapsed.current
    const tick = (now: number) => {
      elapsed.current = now - started
      const next = Math.min(1, elapsed.current / STEP)
      setProgress(next)
      if (next >= 1) {
        elapsed.current = 0
        origin.current = 'timer'
        setIndex((current) => (current + 1) % items.length)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [narrow, held, reelSeen, index, items.length])

  useEffect(() => {
    if (!narrow) return
    if (origin.current === 'user') {
      origin.current = 'button'
      return
    }
    const root = reelRef.current?.querySelector<HTMLElement>('.story-track')
    const card = root?.querySelector<HTMLElement>(`[data-story="${index}"]`)
    if (!root || !card) return
    root.scrollTo({ left: card.offsetLeft, behavior: 'auto' })
  }, [index, narrow])

  if (!active) return null

  function step(delta: number) {
    origin.current = 'button'
    setIndex((current) => (current + delta + items.length) % items.length)
  }

  function onReelScroll() {
    const root = reelRef.current?.querySelector<HTMLElement>('.story-track')
    if (!root) return
    const cards = [...root.querySelectorAll<HTMLElement>('[data-story]')]
    let best = 0
    let bestDist = Infinity
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft - root.scrollLeft)
      if (dist < bestDist) {
        bestDist = dist
        best = i
      }
    })
    if (best === index) return
    origin.current = 'user'
    setIndex(best)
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
            <p className="stage-mark">{active.mark}</p>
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
            <Stamp item={active} sheet={index + 1} total={items.length} />
          </div>
        </div>

        <div
          className={
            'story-reel' + (held || !reelSeen ? ' is-held' : '')
          }
          ref={reelRef}
        >
          <div className="story-bars" aria-hidden="true">
            {items.map((item, i) => (
              <span key={item.id}>
                <i
                  style={{
                    width:
                      i < index ? '100%' : i === index ? `${progress * 100}%` : '0',
                  }}
                />
              </span>
            ))}
          </div>
          <div className="story-track" onScroll={onReelScroll}>
            {items.map((item, i) => (
              <article
                key={item.id}
                data-story={i}
                className="story-card"
                onPointerDown={() => setHeld(true)}
                onPointerUp={() => setHeld(false)}
                onPointerCancel={() => setHeld(false)}
              >
                {item.image ? (
                  <img src={item.image} alt={item.alt} width={1600} height={900} />
                ) : null}
                <Stamp item={item} sheet={i + 1} total={items.length} />
                <div className="story-copy">
                  <p className="stage-mark">{item.mark}</p>
                  <h2>
                    <Link href={item.href}>{knit(item.title)}</Link>
                  </h2>
                  <p>{knit(item.check)}</p>
                  <Link className="stage-read" href={item.href}>
                    Читать материал <ArrowRight size={16} aria-hidden="true" />
                    {item.hasVideo ? <Play size={16} aria-hidden="true" /> : null}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="story-nav">
            <button type="button" aria-label="Предыдущий материал" onClick={() => step(-1)}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Следующий материал" onClick={() => step(1)}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {lead && (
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
            {strip.slice(1).map((item) => (
              <article key={item.id} className="shot">
                <Link href={item.href}>
                  {item.image ? (
                    <img src={item.image} alt="" width={1600} height={900} />
                  ) : null}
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
      )}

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
          <div className="theme-line">
            <p className="front-rubric">
              <TopicMark topic={topicItem.topics[0]} />
              {topicItem.topics[0]}
            </p>
            <h3>
              <Link href={topicItem.href}>{knit(topicItem.title)}</Link>
            </h3>
            <Link className="theme-read" href={topicItem.href}>
              Читать материал <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
