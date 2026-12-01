'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Bookmark, Newspaper, UserRound, Wrench } from 'lucide-react'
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
          <Link
            href="/practice"
            aria-current={path.startsWith('/practice') ? 'page' : undefined}
          >
            Практика
          </Link>
        </nav>
        <div className="edition-tools">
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

export function Dock() {
  const path = usePathname()
  const news = path === '/' || path.startsWith('/article')
  const mine = path.startsWith('/personal')
  const saved = path.startsWith('/saved')
  const practice = path.startsWith('/practice')
  return (
    <nav className="dock" aria-label="Разделы">
      <Link href="/" aria-current={news ? 'page' : undefined}>
        <Newspaper size={18} aria-hidden="true" />
        Новости
      </Link>
      <Link href="/personal" aria-current={mine ? 'page' : undefined}>
        <UserRound size={18} aria-hidden="true" />
        Для меня
      </Link>
      <Link href="/saved" aria-current={saved ? 'page' : undefined}>
        <Bookmark size={18} aria-hidden="true" />
        Сохранено
      </Link>
      <Link href="/practice" aria-current={practice ? 'page' : undefined}>
        <Wrench size={18} aria-hidden="true" />
        Практика
      </Link>
    </nav>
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
        <span className="edition-foot-links">
          <Link className="edition-foot-sources" href="/practice">
            Практика
          </Link>
          <Link className="edition-foot-sources" href="/sources">
            Источники и редакция
          </Link>
        </span>
      </div>
    </footer>
  )
}
