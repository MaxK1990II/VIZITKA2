'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MouseEvent, ReactNode } from 'react'

const PRESS_MS = 200
let busy = false

export function armTurn(direction: 'prev' | 'next') {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const story = document.querySelector('main.story')
  story?.classList.remove('is-leaving-prev', 'is-leaving-next')
  story?.classList.add(direction === 'prev' ? 'is-leaving-prev' : 'is-leaving-next')
  const selector = direction === 'prev' ? 'a.turn-icon' : 'a.turn-next'
  document.querySelectorAll(selector).forEach((node) => node.classList.add('is-going'))
  return reduced ? 0 : PRESS_MS
}

export function goTurn(
  router: { push: (href: string) => void },
  href: string,
  direction: 'prev' | 'next',
) {
  if (busy) return
  busy = true
  const wait = armTurn(direction)
  window.setTimeout(() => {
    busy = false
    router.push(href)
  }, wait)
}

export function TurnLink({
  href,
  direction,
  className,
  label,
  children,
}: {
  href: string
  direction: 'prev' | 'next'
  className: string
  label?: string
  children: ReactNode
}) {
  const router = useRouter()
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    )
      return
    event.preventDefault()
    goTurn(router, href, direction)
  }
  return (
    <Link
      href={href}
      className={className}
      rel={direction === 'prev' ? 'prev' : 'next'}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </Link>
  )
}
