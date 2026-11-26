'use client'
import { useSyncExternalStore } from 'react'
import { Bookmark, Check } from 'lucide-react'
type Preferences = {
  role: string
  topics: string[]
  saved: string[]
  read: string[]
}
const blank: Preferences = { role: '', topics: [], saved: [], read: [] }
let current = blank,
  lastRaw: string | null | undefined
const key = 'srez.preferences.v1'
function snapshot() {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== lastRaw) {
      lastRaw = raw
      const p = raw ? JSON.parse(raw) : blank
      const strings = (v: unknown) =>
        Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
      current = {
        role: typeof p.role === 'string' ? p.role : '',
        topics: strings(p.topics),
        saved: strings(p.saved),
        read: strings(p.read),
      }
    }
  } catch {}
  return current
}
function listen(fn: () => void) {
  window.addEventListener('storage', fn)
  window.addEventListener('srez-change', fn)
  return () => {
    window.removeEventListener('storage', fn)
    window.removeEventListener('srez-change', fn)
  }
}
export function usePrefs() {
  return useSyncExternalStore(listen, snapshot, () => blank)
}
export function alter(fn: (v: Preferences) => Preferences) {
  current = fn(snapshot())
  try {
    lastRaw = JSON.stringify(current)
    localStorage.setItem(key, lastRaw)
  } catch {}
  window.dispatchEvent(new Event('srez-change'))
}
export function BookmarkButton({
  id,
  full = false,
}: {
  id: string
  full?: boolean
}) {
  const p = usePrefs(),
    on = p.saved.includes(id)
  return (
    <button
      className={full ? 'button secondary' : 'bookmark'}
      aria-label={on ? 'Убрать из сохранённых' : 'Сохранить материал'}
      aria-pressed={on}
      title={on ? 'Сохранено' : 'Сохранить'}
      onClick={() =>
        alter((v) => ({
          ...v,
          saved: on ? v.saved.filter((x) => x !== id) : [id, ...v.saved],
        }))
      }
    >
      {on ? <Check size={18} /> : <Bookmark size={18} />}{' '}
      {full && (on ? 'Сохранено' : 'Сохранить')}
    </button>
  )
}
