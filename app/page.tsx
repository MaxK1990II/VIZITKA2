import { archive, database, latestEdition } from '../lib/db.mjs'
import type { Article, Edition } from '../lib/model'
import { Cover } from '../components/Cover'
import { ConstructionJourney } from '../components/construction/ConstructionJourney'
import { materialsByStage } from '../components/construction/stage-data'
import { MeetingSheet } from '../components/construction/MeetingSheet'
import { IssueDesk } from '../components/IssueDesk'
import './cover.css'

export const dynamic = 'force-dynamic'

export default function Home() {
  const db = database()
  const edition: Edition = latestEdition(db)
  const pool: Article[] = [
    ...edition.articles,
    ...(edition.lesson ? [edition.lesson] : []),
    ...archive(db, { limit: 100 }),
  ]
  const materials = materialsByStage(pool).map((article) =>
    article
      ? {
          id: article.id,
          title: article.title,
          source: article.source,
          date: article.date,
        }
      : null,
  )
  return (
    <main id="main" className="technopark-journal">
      <Cover edition={edition} />
      <ConstructionJourney materials={materials} />
      <MeetingSheet />
      <IssueDesk edition={edition} />
    </main>
  )
}
