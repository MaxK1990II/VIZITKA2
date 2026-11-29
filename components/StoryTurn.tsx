import { ChevronLeft, ChevronRight } from 'lucide-react'
import { knit } from '../lib/knit'
import { Article } from '../lib/model'
import { TurnLink } from './TurnLink'

type Side = Pick<Article, 'id' | 'title'> | null

function href(article: NonNullable<Side>) {
  return '/article/' + article.id
}

export function StoryTurn({ previous, next }: { previous: Side; next: Side }) {
  if (!previous && !next) return null
  return (
    <nav className="story-turn" aria-label="Листание материалов">
      {previous ? (
        <TurnLink
          className="turn-icon"
          href={href(previous)}
          direction="prev"
          label="Предыдущий материал"
        >
          <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
        </TurnLink>
      ) : null}
      {next ? (
        <TurnLink className="turn-next" href={href(next)} direction="next">
          <span>{knit(next.title)}</span>
          <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </TurnLink>
      ) : null}
    </nav>
  )
}
