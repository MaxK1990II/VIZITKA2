import Link from 'next/link'
import { database, latestEdition } from '../lib/db.mjs'
import { Edition } from '../lib/model'
import { Card, Hero, Lesson, IssueTitle } from '../components/Articles'
export const dynamic = 'force-dynamic'
export default function Home() {
  const e: Edition = latestEdition(database())
  return (
    <main id="main" className="wrap home">
      <IssueTitle day={e.day} />
      {e.articles[0] && <Hero a={e.articles[0]} />}
      {e.articles.length > 1 && (
        <section className="issuecards">
          <div className="sectionheading">
            <h2>В этом выпуске</h2>
            <Link href="/archive">Весь архив</Link>
          </div>
          <div className="grid">
            {e.articles.slice(1).map((a) => (
              <Card key={a.id} a={a} />
            ))}
          </div>
        </section>
      )}
      {e.lesson && <Lesson a={e.lesson} />}
    </main>
  )
}
