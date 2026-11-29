import { knit } from '../lib/knit'
import { Article } from '../lib/model'

export function Counsel({ a }: { a: Article }) {
  if (!a.counsel) {
    return (
      <div className="takeaway">
        <h2>Что учесть в проекте</h2>
        <p>{knit(a.action)}</p>
      </div>
    )
  }
  return (
    <aside className="counsel" aria-labelledby="counsel-title">
      <p className="counsel-kicker" id="counsel-title">
        Суть
      </p>
      <p>{knit(a.counsel.gist)}</p>
      <p className="counsel-note">По тексту первоисточника. Это не цитата документа.</p>
    </aside>
  )
}
