import Link from 'next/link'
import { Clock3, Layers3, BookOpen, CalendarDays } from 'lucide-react'
import { Article, dateLabel, artNames } from '../lib/model'
import { BookmarkButton } from './Prefs'
export function Art({ a, hero = false }: { a: Article; hero?: boolean }) {
  const art =
    a.kind === 'Документ' && a.doc?.startsWith('СП') ? 'standard' : a.art
  return (
    <img
      className="photo"
      width={hero ? 1400 : 640}
      height={hero ? 933 : 640}
      src={'/media/' + art + '.webp'}
      alt={
        art === 'standard'
          ? 'Проектный чертёж инженерных систем'
          : artNames[art] || 'Редакционная иллюстрация'
      }
      loading={hero ? 'eager' : 'lazy'}
      fetchPriority={hero ? 'high' : 'auto'}
    />
  )
}
export function Category({ a }: { a: Article }) {
  return (
    <span className="category">
      {a.topics[0]} <i /> {a.kind}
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
          <Link href={'/article/' + a.id}>{a.title}</Link>
        </h3>
        <p className="carddesc">{a.summary}</p>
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
