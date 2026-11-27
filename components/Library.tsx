'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Search, SlidersHorizontal, Bookmark } from 'lucide-react'
import { Article, roles, topics } from '../lib/model'
import { publicationStage } from '../lib/stage'
import { alter, usePrefs } from './Prefs'
import { Card } from './Articles'
import { TopicMark } from './TopicMark'
export function Library({
  mode,
  title,
  focus = false,
  initial,
}: {
  mode: string
  title: string
  focus?: boolean
  initial: Article[]
}) {
  const p = usePrefs(),
    [q, Q] = useState(''),
    [region, R] = useState(''),
    [topic, T] = useState(''),
    [offset, O] = useState(0),
    [rows, Rows] = useState(initial),
    [busy, Busy] = useState(false),
    [error, Err] = useState(''),
    [more, More] = useState(initial.length >= 25),
    [retry, Retry] = useState(0),
    [edit, Edit] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    saved = p.saved.join(',')
  useEffect(() => {
    const asked =
      focus || new URLSearchParams(window.location.search).get('search') === '1'
    if (asked) input.current?.focus()
  }, [focus])
  useEffect(() => {
    if (mode === 'personal' || publicationStage < 2) return
    const ac = new AbortController()
    Busy(true)
    Err('')
    const timer = setTimeout(
      async () => {
        try {
          const results: Article[] = [],
            ids = saved.split(',').filter(Boolean)
          if (mode === 'saved')
            for (let i = 0; i < ids.length; i += 80) {
              const res = await fetch(
                '/api/archive?ids=' +
                  encodeURIComponent(ids.slice(i, i + 80).join(',')),
                { signal: ac.signal },
              )
              if (!res.ok) throw Error()
              results.push(...(await res.json()))
            }
          else {
            const res = await fetch(
              '/api/archive?' +
                new URLSearchParams({
                  q,
                  topic,
                  region,
                  offset: String(offset),
                }),
              { signal: ac.signal },
            )
            if (!res.ok) throw Error()
            results.push(...(await res.json()))
          }
          if (!ac.signal.aborted) {
            Rows((prev) =>
              offset && mode === 'archive' ? [...prev, ...results] : results,
            )
            More(results.length === 25)
            Busy(false)
          }
        } catch {
          if (!ac.signal.aborted) {
            Err('Не удалось загрузить материалы.')
            Busy(false)
          }
        }
      },
      mode === 'archive' ? 150 : 0,
    )
    return () => {
      clearTimeout(timer)
      ac.abort()
    }
  }, [q, topic, region, offset, mode, saved, retry])
  const selected = (v: string) => p.topics.includes(v)
  const toggle = (v: string) =>
    alter((old) => ({
      ...old,
      topics: old.topics.includes(v)
        ? old.topics.filter((x) => x !== v)
        : [...old.topics, v],
    }))
  function rank(a: Article) {
    return (
      a.topics.filter(selected).length * 20 +
      (a.roles.includes(p.role) ? 12 : 0) +
      (a.kind === 'Документ' ? 5 : 0) +
      (p.read.includes(a.id) ? -9 : 0) +
      a.priority
    )
  }
  const pool = publicationStage < 2 && mode !== 'personal' ? initial : rows
  const chosen = Boolean(p.role || p.topics.length)
  const listed =
    mode === 'personal'
      ? chosen
        ? [...initial]
            .filter((article) =>
              p.topics.length
                ? article.topics.some((topic) => p.topics.includes(topic))
                : article.roles.includes(p.role),
            )
            .sort((a, b) => rank(b) - rank(a) || b.date.localeCompare(a.date))
            .slice(0, 12)
        : []
      : mode === 'saved'
        ? pool.filter((a) => p.saved.includes(a.id))
        : pool
  return (
    <>
      <h1>
        {title}
        <span>.</span>
      </h1>
      {mode === 'personal' && (
        <div className="preferences">
          <div className="prefhead">
            <div>
              <h2>Мои интересы</h2>
              <p>
                {[p.role, ...p.topics].filter(Boolean).join(' · ') ||
                  'Выберите роль и темы, чтобы собрать свою подборку.'}
              </p>
            </div>
            <button
              className="button secondary"
              aria-expanded={edit || (!p.role && !p.topics.length)}
              onClick={() => Edit((v) => !v)}
            >
              <SlidersHorizontal size={16} /> Настроить
            </button>
          </div>
          {(edit || (!p.role && !p.topics.length)) && (
            <div>
              <h3>Роль в проекте</h3>
              <div className="chips">
                {roles.map((r) => (
                  <button
                    key={r}
                    aria-pressed={p.role === r}
                    onClick={() => {
                      Edit(true)
                      alter((v) => ({ ...v, role: v.role === r ? '' : r }))
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <h3>Темы</h3>
              <div className="chips">
                {topics.map((t) => (
                  <button
                    key={t}
                    aria-pressed={selected(t)}
                    onClick={() => {
                      Edit(true)
                      toggle(t)
                    }}
                  >
                    <TopicMark topic={t} />
                    {t}
                  </button>
                ))}
              </div>
              <button className="button blue" onClick={() => Edit(false)}>
                Готово
              </button>
            </div>
          )}
        </div>
      )}
      {mode === 'archive' && publicationStage < 2 && (
        <p className="stage-inline">
          Поиск по архиву и следующие страницы заработают на этапе 2. Ниже —
          материалы, которые уже записаны в базу.
        </p>
      )}
      {mode === 'archive' && publicationStage >= 2 && (
        <div className="filters">
          <label className="searchbox">
            <Search size={20} />
            <input
              ref={input}
              type="search"
              aria-label="Поиск материалов"
              placeholder="Тема, документ или ключевое слово"
              value={q}
              onChange={(e) => {
                O(0)
                Q(e.target.value)
              }}
            />
          </label>
          <label>
            Тема
            <select
              value={topic}
              onChange={(e) => {
                O(0)
                T(e.target.value)
              }}
            >
              <option value="">Все темы</option>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Территория
            <select
              value={region}
              onChange={(e) => {
                O(0)
                R(e.target.value)
              }}
            >
              <option value="">Все территории</option>
              {['Россия', 'Нижегородская область', 'Мир'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {error && (
        <p role="alert">
          {error} <button onClick={() => Retry((v) => v + 1)}>Повторить</button>
        </p>
      )}
      <div className="grid" aria-busy={busy}>
        {listed.map((a) => (
          <Card key={a.id} a={a} />
        ))}
      </div>
      {!busy && !listed.length && !error && mode === 'personal' && !chosen && (
        <div className="empty">
          <h2>Подборка ещё не собрана</h2>
          <p>Отметьте роль и темы выше. Здесь останутся материалы этих тем.</p>
        </div>
      )}
      {!busy && !listed.length && !error && !(mode === 'personal' && !chosen) && (
        <div className="empty">
          {mode === 'saved' && <Bookmark />}
          <h2>
            {mode === 'saved'
              ? 'Сохранённых материалов пока нет'
              : mode === 'personal'
                ? 'По этим темам материалов нет'
                : 'Материалов по запросу пока нет'}
          </h2>
          <p>
            {mode === 'saved'
              ? 'Нажмите на закладку рядом со статьёй или в самой статье. Карточка появится здесь и снимется, если нажать закладку ещё раз.'
              : mode === 'personal'
                ? 'Снимите часть тем или выберите другую роль.'
                : 'Попробуйте другое слово или снимите фильтр.'}
          </p>
          {mode === 'saved' && (
            <Link className="button blue" href="/#issue">
              Открыть выпуск
            </Link>
          )}
        </div>
      )}
      {mode === 'archive' && publicationStage >= 2 && more && !error && (
        <button
          className="button secondary more"
          disabled={busy}
          onClick={() => O((v) => v + 25)}
        >
          Показать ещё
        </button>
      )}
    </>
  )
}
