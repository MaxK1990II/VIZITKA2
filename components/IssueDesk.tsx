import Link from 'next/link'
import { ArrowRight, BookOpen, Clock3, ExternalLink } from 'lucide-react'
import { Article, Edition, dateLabel } from '../lib/model'
import { Art } from './Articles'
import { BookmarkButton } from './Prefs'

function materialCount(n: number) {
  if (n % 100 >= 11 && n % 100 <= 14) return n + ' материалов'
  if (n % 10 === 1) return n + ' материал'
  if (n % 10 >= 2 && n % 10 <= 4) return n + ' материала'
  return n + ' материалов'
}

function SourceLine({ article }: { article: Article }) {
  return (
    <div className="desk-source">
      <a
        href={article.url}
        target="_blank"
        rel="noreferrer"
        title={'Первоисточник · ' + article.source}
      >
        {article.source} <ExternalLink size={12} aria-hidden="true" />
      </a>
      <time dateTime={article.date}>{dateLabel(article.date)}</time>
      <span className="desk-source-reading">
        <Clock3 size={12} aria-hidden="true" /> {article.minutes} мин
      </span>
    </div>
  )
}

function LeadStory({ article }: { article: Article }) {
  const href = '/article/' + article.id
  return (
    <article className="desk-lead">
      <Link href={href} className="desk-cover" aria-hidden="true" tabIndex={-1}>
        <Art a={article} />
      </Link>
      <div className="desk-story-tools">
        <span className="desk-lead-label">Главное в выпуске</span>
        <BookmarkButton id={article.id} />
      </div>
      <h3>
        <Link href={href}>{article.title}</Link>
      </h3>
      <p>{article.summary}</p>
      <SourceLine article={article} />
    </article>
  )
}

function BriefStory({ article }: { article: Article }) {
  const href = '/article/' + article.id
  return (
    <article className="desk-brief">
      <div className="desk-brief-content">
        <div className="desk-story-tools">
          <span className="desk-topic">
            {article.topics[0] || article.kind}
          </span>
          <BookmarkButton id={article.id} />
        </div>
        <h3>
          <Link href={href}>{article.title}</Link>
        </h3>
        <SourceLine article={article} />
      </div>
      <Link
        href={href}
        className="desk-brief-art"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Art a={article} />
      </Link>
    </article>
  )
}

function Weekly({ article }: { article: Article }) {
  const href = '/article/' + article.id
  return (
    <article className="desk-weekly">
      <div className="desk-weekly-type">
        <BookOpen size={23} strokeWidth={1.5} aria-hidden="true" />
        <span>Разбор недели</span>
      </div>
      <div className="desk-weekly-story">
        <h3>
          <Link href={href}>{article.title}</Link>
        </h3>
        <p>{article.summary}</p>
        <div className="desk-weekly-actions">
          <Link className="desk-read" href={href}>
            Открыть разбор
          </Link>
          <span>
            <Clock3 size={14} aria-hidden="true" />
            {article.minutes} мин
          </span>
          <BookmarkButton id={article.id} />
        </div>
      </div>
      <Link
        href={href}
        className="desk-weekly-image"
        aria-hidden="true"
        tabIndex={-1}
      >
        <Art a={article} />
      </Link>
    </article>
  )
}

export function IssueDesk({ edition }: { edition: Edition }) {
  const [lead, ...briefs] = edition.articles
  const minutes = edition.articles.reduce(
    (sum, article) => sum + article.minutes,
    0,
  )
  return (
    <section id="issue" className="issue-desk" aria-labelledby="desk-title">
      <div className="desk-sheet">
        <div className="desk-heading">
          <div className="desk-heading-title">
            <time dateTime={edition.day}>{dateLabel(edition.day)}</time>
            <h2 id="desk-title">
              Срез дня<span aria-hidden="true">.</span>
            </h2>
          </div>
          <div className="desk-heading-side">
            {lead && (
              <span>
                {materialCount(edition.articles.length)}{' '}
                <i aria-hidden="true" /> {minutes} мин чтения
              </span>
            )}
            <Link href="/archive" className="desk-archive">
              Весь архив <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <p className="desk-stage">
          Стартовый выпуск. Ежедневный сбор и постоянная база заработают на
          этапе 2.
        </p>
        {lead && (
          <div
            className={
              'desk-stories' + (briefs.length ? '' : ' desk-stories-single')
            }
          >
            <LeadStory article={lead} />
            {briefs.length > 0 && (
              <div className="desk-briefs">
                {briefs.map((article) => (
                  <BriefStory key={article.id} article={article} />
                ))}
              </div>
            )}
          </div>
        )}
        {edition.lesson && <Weekly article={edition.lesson} />}
      </div>
    </section>
  )
}
