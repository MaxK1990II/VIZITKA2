'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Bookmark, Search } from 'lucide-react'
import './desk.css'

const homeLinks = [{ id: 'issue', title: 'Срез дня' }]

export function Brand({
  issueDay,
  issueLabel,
}: {
  issueDay?: string
  issueLabel?: string
}) {
  return (
    <Link href="/" className="edition-brand" aria-label="Новости · TECHNOPARK ENGINE, главная">
      <svg className="edition-logo" viewBox="0 0 155 164" aria-hidden="true">
        <use href="/brand/te-en.svg#mark" />
      </svg>
      <span className="edition-name">
        <span className="edition-wordmark">Новости</span>
        {issueLabel ? (
          <time className="edition-issue" dateTime={issueDay}>
            <span className="edition-issue-label">Выпуск</span>
            {issueLabel}
          </time>
        ) : (
          <span className="edition-imprint" lang="en">
            Technopark Engine
          </span>
        )}
      </span>
    </Link>
  )
}

export function Header({
  issueDay,
  issueLabel,
}: {
  issueDay: string
  issueLabel: string
}) {
  const path = usePathname()
  const [section, setSection] = useState('')

  useEffect(() => {
    if (path !== '/') return
    let frame = 0
    function updateSection() {
      frame = 0
      const line = window.innerHeight * 0.35
      let current = ''
      for (const { id } of homeLinks) {
        const element = document.getElementById(id)
        if (!element) continue
        const { top, bottom } = element.getBoundingClientRect()
        if (top <= line && bottom > line) current = element.id
      }
      setSection(current)
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateSection)
    }
    updateSection()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      cancelAnimationFrame(frame)
    }
  }, [path])

  return (
    <header className="edition-head">
      <div className="edition-bar">
        <Brand issueDay={issueDay} issueLabel={issueLabel} />
        <nav className="edition-nav" aria-label="Основные разделы">
          {homeLinks.map(({ id, title }) => (
            <Link
              key={id}
              href={'/#' + id}
              aria-current={
                path === '/' && section === id ? 'location' : undefined
              }
            >
              {title}
            </Link>
          ))}
          <Link
            href="/personal"
            aria-current={path === '/personal' ? 'page' : undefined}
          >
            Для меня
          </Link>
          <Link
            href="/archive"
            aria-current={path === '/archive' ? 'page' : undefined}
          >
            Архив
          </Link>
        </nav>
        <div className="edition-tools">
          <Link
            href="/archive?search=1"
            aria-label="Поиск по архиву"
            title="Поиск по архиву"
          >
            <Search size={19} />
          </Link>
          <Link
            href="/saved"
            aria-current={path === '/saved' ? 'page' : undefined}
            aria-label="Сохранённые статьи"
            title="Сохранённые статьи"
          >
            <Bookmark size={19} />
          </Link>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="edition-foot">
      <div className="edition-foot-inner">
        <Brand />
        <span className="edition-foot-note">
          Для проектной команды технопарка
        </span>
        <Link className="edition-foot-sources" href="/sources">
          Источники и редакция
        </Link>
      </div>
    </footer>
  )
}
