'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Bookmark, Search } from 'lucide-react'
import './desk.css'

const homeLinks = [
  { id: 'construction', title: 'Стройка' },
  { id: 'issue', title: 'Срез дня' },
]

export function Brand() {
  return (
    <Link href="/" className="edition-brand" aria-label="Срез проекта, главная">
      <svg className="edition-logo" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 2 46 13.8 24 26 2 13.8 24 2Z" fill="currentColor" />
        <path
          d="m2 19.2 22 12.2 22-12.2v7.1L24 38.6 2 26.3v-7.1Z"
          fill="currentColor"
        />
        <path
          d="m2 31.7 22 12.2 22-12.2v2.8L24 46.7 2 34.5v-2.8Z"
          fill="currentColor"
        />
        <path d="m18.3 10.8 8 4.4 3.4-1.9-8-4.4-3.4 1.9Z" fill="#171c1c" />
      </svg>
      <span className="edition-wordmark">Срез проекта</span>
      <span className="edition-imprint">Технопарк</span>
    </Link>
  )
}

export function Header() {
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
        <Brand />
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
