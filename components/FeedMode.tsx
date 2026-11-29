'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, ChevronUp, Play, X } from 'lucide-react'
import { knit } from '../lib/knit'
import { FrontItem } from './FrontShow'

const KEY = 'srez.feed.v1'

function storedIndex(total: number) {
  try {
    const value = Number(sessionStorage.getItem(KEY) || 0)
    if (!Number.isFinite(value)) return 0
    return Math.max(0, Math.min(total - 1, value))
  } catch {
    return 0
  }
}

function remember(index: number) {
  try {
    sessionStorage.setItem(KEY, String(index))
  } catch {
    /* приватный режим может запретить запись */
  }
}

export function FeedMode({
  items,
  onOpen,
}: {
  items: FrontItem[]
  onOpen?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [mounted, setMounted] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const indexRef = useRef(0)
  const wasOpen = useRef(false)
  indexRef.current = index

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const sync = () => {
      const on = location.hash === '#lenta'
      if (on) setIndex(storedIndex(items.length))
      setOpen(on)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    if (location.hash === '#lenta') sync()
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [items.length])

  useEffect(() => {
    if (open) {
      wasOpen.current = true
      onOpen?.(true)
      return
    }
    if (wasOpen.current) onOpen?.(false)
  }, [open, onOpen])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const card = trackRef.current?.querySelector<HTMLElement>(
      `[data-feed="${indexRef.current}"]`,
    )
    card?.scrollIntoView({ block: 'start' })
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const next = Math.max(0, Math.min(items.length - 1, indexRef.current + delta))
      trackRef.current
        ?.querySelector<HTMLElement>(`[data-feed="${next}"]`)
        ?.scrollIntoView({ block: 'start' })
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, items.length])

  if (!items.length) return null

  function openFresh() {
    setIndex(0)
    remember(0)
    setOpen(true)
    if (location.hash !== '#lenta') history.pushState({ feed: true }, '', '#lenta')
  }

  function close() {
    setOpen(false)
    if (history.state?.feed) {
      history.back()
      return
    }
    if (location.hash === '#lenta') {
      history.replaceState(null, '', location.pathname + location.search)
    }
  }

  function onScroll() {
    const root = trackRef.current
    if (!root || root.clientHeight < 1) return
    const next = Math.round(root.scrollTop / root.clientHeight)
    const clamped = Math.max(0, Math.min(items.length - 1, next))
    setIndex((current) => (current === clamped ? current : clamped))
    remember(clamped)
  }

  const dialog = (
    <div className="feed-mode" role="dialog" aria-modal="true" aria-label="Лента новостей">
      <div className="feed-bar">
        <button ref={closeRef} type="button" className="feed-close" onClick={close}>
          <X size={18} aria-hidden="true" />
          Закрыть
        </button>
        <p className="feed-count">
          {index + 1} из {items.length}
        </p>
      </div>
      <div className="feed-track" ref={trackRef} onScroll={onScroll}>
        {items.map((item, i) => (
          <article key={item.id} className="feed-card" data-feed={i}>
            {item.image ? (
              <img
                src={item.image}
                alt=""
                width={1600}
                height={900}
                loading={i < 2 ? 'eager' : 'lazy'}
              />
            ) : (
              <div className="feed-sheet">
                <p>{item.mark}</p>
              </div>
            )}
            <div className="feed-shade" />
            <div className="feed-copy">
              <p className="feed-kicker">{item.topics[0]}</p>
              <h2>
                <Link href={item.href}>{knit(item.title)}</Link>
              </h2>
              <p className="feed-gist">{knit(item.check)}</p>
              <p className="feed-meta">
                {item.source}
                <span aria-hidden="true"> · </span>
                <time dateTime={item.date}>{item.dateLabel}</time>
              </p>
              <Link className="feed-read" href={item.href}>
                Читать
                {item.hasVideo ? <Play size={16} aria-hidden="true" /> : null}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {i === 0 ? (
                <p className="feed-hint">
                  <ChevronUp size={14} aria-hidden="true" /> Дальше — вверх
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <button type="button" className="feed-enter" onClick={openFresh}>
        <ChevronUp size={18} aria-hidden="true" />
        Лента на весь экран
      </button>
      {open && mounted ? createPortal(dialog, document.body) : null}
    </>
  )
}
