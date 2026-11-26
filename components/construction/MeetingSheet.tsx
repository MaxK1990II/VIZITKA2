'use client'

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  Check,
  ClipboardCheck,
  Copy,
  Download,
  ListPlus,
  Paperclip,
  Trash2,
} from 'lucide-react'
import './meeting.css'

type Reference = { id: string; title: string }
type Entry = { stage: string; task: string; article?: Reference }
const storageKey = 'srez.meeting.v1'
const changed = 'srez-meeting-change'
const openSheet = 'srez-meeting-open'
const empty: Entry[] = []
let entries: Entry[] = empty
let previousRaw: string | null | undefined

function isEntry(v: unknown): v is Entry {
  if (!v || typeof v !== 'object') return false
  const e = v as Partial<Entry>
  return (
    typeof e.stage === 'string' &&
    typeof e.task === 'string' &&
    (!e.article ||
      (typeof e.article.id === 'string' && typeof e.article.title === 'string'))
  )
}

function snapshot(): Entry[] {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw !== previousRaw) {
      previousRaw = raw
      const parsed: unknown = raw ? JSON.parse(raw) : empty
      entries = Array.isArray(parsed)
        ? parsed.filter(isEntry).slice(0, 24)
        : empty
    }
  } catch {
    /* Keep the working in-memory list when storage is unavailable. */
  }
  return entries
}

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(changed, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(changed, listener)
  }
}

function update(next: Entry[]) {
  entries = next
  try {
    const raw = JSON.stringify(next)
    localStorage.setItem(storageKey, raw)
    previousRaw = raw
  } catch {
    /* In private storage the list still lasts for this session. */
  }
  window.dispatchEvent(new Event(changed))
}

const useSheet = () => useSyncExternalStore(subscribe, snapshot, () => empty)

export function MeetingAdd({ stage, task, article }: Entry) {
  const selected = useSheet().some((e) => e.stage === stage)
  return (
    <div className="meet-links">
      <button
        className="meet-add"
        aria-pressed={selected}
        onClick={() => {
          const rest = snapshot().filter((e) => e.stage !== stage)
          update(selected ? rest : [...rest, { stage, task, article }])
        }}
      >
        {selected ? <Check size={15} /> : <ListPlus size={16} />}
        {selected ? 'В листе планёрки' : 'В лист планёрки'}
      </button>
      {selected && (
        <a
          href="#meeting-sheet"
          onClick={() => window.dispatchEvent(new Event(openSheet))}
        >
          К листу
        </a>
      )}
    </div>
  )
}

export function MeetingSheet() {
  const items = useSheet()
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const open = () => setExpanded(true)
    if (window.location.hash === '#meeting-sheet') open()
    window.addEventListener(openSheet, open)
    return () => window.removeEventListener(openSheet, open)
  }, [])
  function plainText() {
    const lines = items.map((e, i) => {
      const source = e.article
        ? '\n   ' +
          e.article.title +
          ' — ' +
          window.location.origin +
          '/article/' +
          encodeURIComponent(e.article.id)
        : ''
      return i + 1 + '. ' + e.stage + '\n   ' + e.task + source
    })
    return 'Срез проекта · Лист планёрки\n\n' + lines.join('\n\n')
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob(['\uFEFF', plainText()], { type: 'text/plain;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'Лист планёрки — Срез проекта.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(plainText())
      setMessage('Лист скопирован')
    } catch {
      download()
      setMessage('Лист сохранён в текстовый файл')
    }
  }
  return (
    <section
      className="meeting-sheet"
      id="meeting-sheet"
      aria-labelledby="meeting-title"
    >
      <div className="meeting-wrap">
        <div className="meeting-heading">
          <span className="meeting-symbol" aria-hidden="true">
            <ClipboardCheck size={26} strokeWidth={1.5} />
          </span>
          <div>
            <h2 id="meeting-title">Лист планёрки</h2>
            <p>
              {items.length
                ? 'Ваши вопросы и материалы для обсуждения с командой.'
                : 'Добавляйте вопросы из этапов стройки. Здесь их можно собрать в повестку и забрать с собой.'}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <div className="meeting-controls">
            <button
              className="meeting-toggle"
              aria-expanded={expanded}
              aria-controls="meeting-entries"
              onClick={() => {
                setExpanded(!expanded)
                setMessage('')
              }}
            >
              <Paperclip size={16} />{' '}
              {expanded ? 'Свернуть список' : 'Открыть список'}{' '}
              <b>{items.length}</b>
            </button>
          </div>
        )}
        {items.length > 0 && expanded && (
          <div className="meeting-panel" id="meeting-entries">
            <ol>
              {items.map((e) => (
                <li key={e.stage}>
                  <div>
                    <small>{e.stage}</small>
                    <p>{e.task}</p>
                    {e.article && (
                      <Link
                        href={'/article/' + encodeURIComponent(e.article.id)}
                      >
                        {e.article.title}
                      </Link>
                    )}
                  </div>
                  <button
                    className="meeting-remove"
                    aria-label={'Убрать из листа: ' + e.stage}
                    onClick={() => {
                      update(snapshot().filter((v) => v.stage !== e.stage))
                      setMessage('')
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ol>
            <div className="meeting-export">
              <button onClick={copy}>
                <Copy size={15} /> Скопировать
              </button>
              <button
                onClick={() => {
                  download()
                  setMessage('Лист сохранён в текстовый файл')
                }}
              >
                <Download size={16} /> Скачать .txt
              </button>
              <span role="status">{message}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
