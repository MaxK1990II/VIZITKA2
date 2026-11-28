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
  const columns = [
    ['Проверить', a.counsel.check],
    ['Поменять в работе', a.counsel.change],
  ] as const
  return (
    <aside className="counsel" aria-labelledby="counsel-title">
      <p className="counsel-kicker" id="counsel-title">
        Совет от ИИ-помощника
      </p>
      <div className="counsel-grid">
        {columns.map(([title, lines]) => (
          <section key={title}>
            <h2>{title}</h2>
            <ol>
              {lines.map((line) => (
                <li key={line}>{knit(line)}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="counsel-note">По тексту этого материала. Это не цитата документа.</p>
    </aside>
  )
}
