'use client'

import { useEffect, useRef } from 'react'

function routeHash() {
  return window.location.hash.startsWith('#/')
    ? window.location.hash
    : '#/electrical/0'
}

export function PracticeFrame() {
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const node = frame.current
    if (!node) return
    const view: HTMLIFrameElement = node
    view.src = `/practice/lab.html${routeHash()}`
    function followParentHash() {
      const next = routeHash()
      try {
        if (view.contentWindow && view.contentWindow.location.hash !== next) {
          view.contentWindow.location.hash = next
        }
      } catch {
        view.src = `/practice/lab.html${next}`
      }
    }
    window.addEventListener('hashchange', followParentHash)
    return () => window.removeEventListener('hashchange', followParentHash)
  }, [])

  return (
    <iframe
      ref={frame}
      className="practice-frame"
      title="Практика: щит, вентиляция, подошва и кран"
    />
  )
}
