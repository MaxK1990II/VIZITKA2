import { database, latestEdition, shelfArticles } from '../lib/db.mjs'
import type { Edition } from '../lib/model'
import { IssueDesk } from '../components/IssueDesk'

export const dynamic = 'force-dynamic'

export default function Home() {
  const db = database()
  const edition: Edition = latestEdition(db)
  return (
    <main id="main">
      <IssueDesk edition={edition} shelf={shelfArticles(db)} />
    </main>
  )
}
