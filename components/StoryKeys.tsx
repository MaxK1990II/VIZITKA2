'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { goTurn } from './TurnLink'

export function StoryKeys({
  previous,
  next,
}: {
  previous: string | null
  next: string | null
}) {
  const router = useRouter()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      )
        return
      const href = event.key === 'ArrowLeft' ? previous : event.key === 'ArrowRight' ? next : ''
      if (!href) return
      event.preventDefault()
      goTurn(router, href, event.key === 'ArrowLeft' ? 'prev' : 'next')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, previous, router])
  return null
}
