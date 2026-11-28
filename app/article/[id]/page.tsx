import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink, Clock3 } from 'lucide-react'
import { database, getArticle, history } from '../../../lib/db.mjs'
import { knit } from '../../../lib/knit'
import { Article, dateLabel } from '../../../lib/model'
import { Art, Category, Sheet } from '../../../components/Articles'
import { VideoFrame } from '../../../components/VideoFrame'
import { BookmarkButton } from '../../../components/Prefs'
import { Reading } from '../../../components/Reading'
import { Counsel } from '../../../components/Counsel'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ id: string }> }
export function generateStaticParams() {
  const rows = database()
    .prepare('SELECT id FROM articles')
    .all() as { id: string }[]
  return rows.map((row) => ({ id: row.id }))
}
export async function generateMetadata({ params }: Props) {
  const a = getArticle(database(), (await params).id)
  return a ? { title: a.title, description: a.summary } : {}
}
export default async function Story({ params }: Props) {
  const db = database(),
    a: Article | null = getArticle(db, (await params).id)
  if (!a) notFound()
  const revisions = history(db, a.id) as {
    at: string
    title: string
    summary: string
  }[]
  return (
    <main id="main" className="wrap story">
      <Link className="back" href="/#issue">
        К выпуску
      </Link>
      <div className="storylayout">
        <article>
          <Category a={a} />
          <h1>{knit(a.title)}</h1>
          <p className="deck">{knit(a.summary)}</p>
          <div className="storymeta">
            <span>{a.source}</span>
            <span>{dateLabel(a.date)}</span>
            <span>
              <Clock3 size={14} /> {a.minutes} мин
            </span>
          </div>
          <figure>
            {a.video ? (
              <VideoFrame video={a.video} title={a.title} />
            ) : a.frame ? (
              <Art a={a} hero />
            ) : (
              <Sheet a={a} compact />
            )}
            {a.frame && !a.video ? (
              <figcaption>
                Тематическая иллюстрация редакции · создана с помощью ИИ
              </figcaption>
            ) : null}
          </figure>
          <div className="story-body">
            <div>
              {a.paragraphs.map((p) => (
                <p className="bodytext" key={p}>
                  {knit(p)}
                </p>
              ))}
            </div>
            <Counsel a={a} />
          </div>
          <Reading a={a} />
          {revisions.length > 0 && (
            <details>
              <summary>История изменений</summary>
              {revisions.map((v) => (
                <p key={v.at}>
                  До {dateLabel(v.at)} · {v.title}. {v.summary}
                </p>
              ))}
            </details>
          )}
        </article>
        <aside className="facts">
          <h2>О материале</h2>
          <dl>
            {[
              ['Территория', a.region],
              ['Темы', a.topics.join(' · ')],
              ['Документ', a.doc],
              ['Статус', a.status],
              ['Утверждение', a.approved && dateLabel(a.approved)],
              ['Ввод в действие', a.effective && dateLabel(a.effective)],
              ['Обновление', a.revised && dateLabel(a.revised)],
            ]
              .filter((r) => r[1])
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          <a
            className="button blue"
            href={a.url}
            target="_blank"
            rel="noreferrer"
          >
            Первоисточник <ExternalLink size={16} />
          </a>
          <BookmarkButton id={a.id} full />
        </aside>
      </div>
    </main>
  )
}
