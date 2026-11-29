import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import {
  database,
  earlierEdition,
  getArticle,
  history,
  latestEdition,
  shelfArticles,
} from '../../../lib/db.mjs'
import { articleNeighbors, readingOrder } from '../../../lib/day-strip.mjs'
import { knit } from '../../../lib/knit'
import { Article, dateLabel } from '../../../lib/model'
import { Art, Category, Sheet } from '../../../components/Articles'
import { VideoFrame } from '../../../components/VideoFrame'
import { BookmarkButton } from '../../../components/Prefs'
import { Reading } from '../../../components/Reading'
import { Counsel } from '../../../components/Counsel'
import { StoryTurn } from '../../../components/StoryTurn'
import { StoryKeys } from '../../../components/StoryKeys'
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
  const neighbors = articleNeighbors(
    readingOrder(latestEdition(db), earlierEdition(db), shelfArticles(db)),
    a.id,
  )
  const revisions = history(db, a.id) as {
    at: string
    title: string
    summary: string
  }[]
  return (
    <main id="main" className="wrap story">
      <div className="story-head">
        <span className="story-back">
          <Link className="back" href="/#issue">
            К выпуску
          </Link>
          <Link className="feed-return" href="/#lenta">
            Лента
          </Link>
        </span>
        {neighbors.index >= 0 ? (
          <p className="story-count">
            {neighbors.index + 1} из {neighbors.total}
          </p>
        ) : null}
      </div>
      <StoryTurn previous={neighbors.previous} next={neighbors.next} />
      <StoryKeys
        previous={neighbors.previous ? '/article/' + neighbors.previous.id : null}
        next={neighbors.next ? '/article/' + neighbors.next.id : null}
      />
      <div className="storylayout">
        <article>
          <Category a={a} />
          <h1>{knit(a.title)}</h1>
          <div className="storymeta">
            <span>{a.source}</span>
            <time dateTime={a.date}>{dateLabel(a.date)}</time>
            {a.effective && a.effective !== a.date ? (
              <span>Действует с {dateLabel(a.effective)}</span>
            ) : null}
          </div>
          <Counsel a={a} />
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
              {a.counsel?.exhibit ? (
                <figure className="exhibit">
                  <img
                    src={a.counsel.exhibit.src}
                    alt={a.counsel.exhibit.alt}
                    width={1400}
                    height={900}
                  />
                  <figcaption>{knit(a.counsel.exhibit.caption)}</figcaption>
                </figure>
              ) : null}
              <aside className="editorial">
                <p>Что учесть · мнение редакции</p>
                <p>{knit(a.action)}</p>
              </aside>
              <a
                className="button blue story-source"
                href={a.url}
                target="_blank"
                rel="noreferrer"
              >
                Открыть первоисточник <ExternalLink size={16} />
              </a>
            </div>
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
          <BookmarkButton id={a.id} full />
        </aside>
      </div>
      <StoryTurn previous={neighbors.previous} next={neighbors.next} />
    </main>
  )
}
