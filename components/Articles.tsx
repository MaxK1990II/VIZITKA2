import Link from 'next/link'
import { Clock3, Layers3, BookOpen, CalendarDays, Play } from 'lucide-react'
import { knit } from '../lib/knit'
import { Article, dateLabel, artNames } from '../lib/model'
import { BookmarkButton } from './Prefs'
import { TopicMark } from './TopicMark'

export function sheetMark(a: Article) {
  const doc = a.doc || ''
  const gost = doc.match(/ГОСТ(?:\s+Р)?\s+\d+(?:\.\d+)*/)
  if (gost) return gost[0].replace(/\s+/g, '\u00a0')
  const sp = doc.match(/СП\s+\d+(?:\.\d+)*/)
  if (sp) return 'СП\u00a0' + sp[0].split(/\s+/)[1].split('.')[0]
  const order = doc.match(/№\s*([0-9][0-9./-]+)/)
  if (order) {
    const num = order[1]
    if (/^\d{2}-\d{2}-\d{2}\/\d+/.test(num)) {
      const [head, tail] = num.split('/')
      return head + '/' + tail.replace(/\D.*$/, '')
    }
    const pair = num.match(/^(\d+-\d+)/)
    if (pair) return pair[1]
    return num.split('/')[0]
  }
  const version = a.title.match(/\d+\.\d+/)
  if (version) return version[0]
  if (/Service Pack\s+3/i.test(a.title)) return 'SP\u00a03'
  if (/(?:^|\s)26(?:\s|$)/.test(a.title)) return '26'
  const [, month, day] = a.date.split('-')
  return Number(day) + '.' + month
}

export function Sheet({ a, compact = false }: { a: Article; compact?: boolean }) {
  return (
    <div className={compact ? 'sheet sheet-compact' : 'sheet'}>
      <p className="sheet-mark">{sheetMark(a)}</p>
      <p className="sheet-meta">
        <span>{a.kind}</span>
        <span>{a.status || a.source}</span>
        <time className="sheet-date" dateTime={a.date}>
          {dateLabel(a.date)}
        </time>
      </p>
      {a.video ? <Play className="sheet-play" size={18} aria-hidden="true" /> : null}
    </div>
  )
}

export function Art({ a, hero = false }: { a: Article; hero?: boolean }) {
  if (!a.frame) return <Sheet a={a} />
  return (
    <img
      className="photo"
      width={hero ? 1400 : 640}
      height={hero ? 933 : 640}
      src={'/media/' + a.frame + '.webp'}
      alt={a.frameAlt || artNames[a.frame] || 'Редакционная иллюстрация'}
      loading={hero ? 'eager' : 'lazy'}
      fetchPriority={hero ? 'high' : 'auto'}
    />
  )
}
export function Category({ a }: { a: Article }) {
  return (
    <span className="category">
      <TopicMark topic={a.topics[0]} />
      {a.topics[0]} <i /> {a.kind}
      {a.video ? <Play className="topic-mark" size={14} aria-hidden="true" /> : null}
    </span>
  )
}
export function Card({ a }: { a: Article }) {
  return (
    <article className="card">
      <Link
        href={'/article/' + a.id}
        tabIndex={-1}
        aria-hidden="true"
        className={'cardimage art-' + a.art}
      >
        <Art a={a} />
      </Link>
      <div className="cardbody">
        <div className="cardtop">
          <Category a={a} />
          <BookmarkButton id={a.id} />
        </div>
        <h3>
          <Link href={'/article/' + a.id}>{knit(a.title)}</Link>
        </h3>
        <p className="carddesc">{knit(a.summary)}</p>
        <div className="meta cardmeta">
          <span>{a.source}</span>
          <span>
            <Clock3 size={13} /> {a.minutes} мин
          </span>
        </div>
      </div>
    </article>
  )
}
export function Hero({ a }: { a: Article }) {
  return (
    <article className="hero">
      <div className="herocopy">
        <div className="leadlabel">
          <span className="blueline" /> Главное в выпуске
        </div>
        <h2>
          <Link href={'/article/' + a.id}>{a.title}</Link>
        </h2>
        <p>{a.summary}</p>
        <div className="heroactions">
          <Link className="button blue" href={'/article/' + a.id}>
            Читать материал
          </Link>
          <span className="meta">
            <Clock3 size={15} />
            {a.minutes} мин
          </span>
        </div>
      </div>
      <Link
        href={'/article/' + a.id}
        tabIndex={-1}
        aria-hidden="true"
        className="heroimage"
      >
        <Art a={a} hero />
        <span className="printlabel">
          <Layers3 size={13} />
          {a.topics[0]}
        </span>
      </Link>
    </article>
  )
}
export function Lesson({ a }: { a: Article }) {
  return (
    <section className="lesson">
      <div>
        <div className="lightlabel">
          <BookOpen size={16} /> Разобраться за три минуты
        </div>
        <h2>
          <Link href={'/article/' + a.id}>{a.title}</Link>
        </h2>
        <p>{a.summary}</p>
        <Link className="button white" href={'/article/' + a.id}>
          Открыть разбор
        </Link>
      </div>
      <div className="lessonimg">
        <Art a={a} />
      </div>
    </section>
  )
}
export function IssueTitle({ day }: { day: string }) {
  return (
    <div className="issuetitle">
      <div>
        <div className="dateline">
          <CalendarDays size={15} />
          <time dateTime={day}>{dateLabel(day)}</time>
        </div>
        <h1>
          Срез дня<span>.</span>
        </h1>
      </div>
      <p>Что изменилось и что учесть в проекте</p>
    </div>
  )
}
