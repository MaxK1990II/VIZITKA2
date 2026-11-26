import { BookOpenText, Crosshair, Layers2, Mouse } from 'lucide-react'
import { dateLabel, type Edition } from '../lib/model'

const stops = [
  ['stage-foundation', 'Основание'],
  ['stage-frame', 'Каркас'],
  ['stage-systems', 'Инженерные сети'],
  ['stage-handover', 'Ввод'],
]

export function Cover({ edition }: { edition: Edition }) {
  const minutes = edition.articles.reduce(
    (total, article) => total + article.minutes,
    0,
  )
  return (
    <section className="atlas-cover" aria-labelledby="cover-title">
      <div className="atlas-frame">
        <div className="atlas-studio">
          <picture>
            <source
              media="(max-width: 740px)"
              srcSet="/media/technopark-cover-mobile.webp"
            />
            <img
              src="/media/technopark-cover.webp"
              alt="Концептуальный макет промышленного корпуса. Под приподнятой зубчатой кровлей видны фермы, воздуховоды и мостовой кран."
              width="2048"
              height="864"
              fetchPriority="high"
            />
          </picture>
          <a
            className="atlas-callout"
            href="#stage-systems"
            aria-label="Перейти к инженерным сетям корпуса"
          >
            <span className="atlas-target" aria-hidden="true" />
            <span className="atlas-leader" aria-hidden="true" />
            <span className="atlas-callout-label">
              <Crosshair size={13} aria-hidden="true" /> Инженерные сети
            </span>
          </a>
        </div>
        <div className="atlas-copy">
          <div className="atlas-dateline">
            <span>Инженерный журнал</span>
            <time dateTime={edition.day}>{dateLabel(edition.day)}</time>
          </div>
          <h1 id="cover-title">
            Технопарк
            <br />
            <em>
              в разрезе<span>.</span>
            </em>
          </h1>
          <p>
            От основания до ввода корпуса. На каждом этапе — решение для
            проектной команды и материал, который поможет его принять.
          </p>
          <div className="atlas-actions">
            <a className="atlas-enter" href="#construction">
              <Layers2 size={17} aria-hidden="true" /> Собрать корпус
            </a>
            <a className="atlas-quick" href="#issue">
              <BookOpenText size={17} aria-hidden="true" /> Выпуск
              {minutes > 0 ? ' за ' + minutes + ' мин' : ' дня'}
            </a>
          </div>
        </div>
        <div className="atlas-credit">Концептуальный макет технопарка</div>
      </div>
      <div className="atlas-route">
        <div className="atlas-route-inner">
          <span className="atlas-route-label">
            <Mouse size={16} aria-hidden="true" /> Маршрут стройки
          </span>
          <ol aria-label="Перейти к этапу строительства">
            {stops.map(([id, label], i) => (
              <li key={id}>
                <a href={'#' + id}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
