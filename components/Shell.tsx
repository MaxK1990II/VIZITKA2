'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bookmark, Search } from 'lucide-react'
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Срез проекта, главная">
      <svg aria-hidden="true" viewBox="0 0 45 36">
        <path
          fill="currentColor"
          d="M0 24 27 1h13L13 24Zm0 11L27 12h13L13 35Z"
        />
      </svg>
      <span>Срез проекта</span>
    </Link>
  )
}
export function Header() {
  const path = usePathname()
  return (
    <header className="sitehead">
      <div className="wrap headrow">
        <Brand />
        <nav aria-label="Основные разделы">
          {[
            ['/', 'Срез дня'],
            ['/personal', 'Для меня'],
            ['/archive', 'Архив'],
          ].map(([url, name]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? 'page' : undefined}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Link
            href="/archive?search=1"
            className="tool"
            aria-label="Поиск по архиву"
            title="Поиск"
          >
            <Search size={21} />
          </Link>
          <Link
            className={'tool ' + (path === '/saved' ? 'current' : '')}
            href="/saved"
            aria-label="Сохранённые статьи"
            title="Сохранённое"
          >
            <Bookmark size={20} />
          </Link>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap footerrow">
        <Brand />
        <span>Издание для проектной команды</span>
        <Link href="/sources">Источники и редакция</Link>
      </div>
    </footer>
  )
}
