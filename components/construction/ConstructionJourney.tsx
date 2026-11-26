'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BookOpen, Box, Newspaper } from 'lucide-react'
import { type Article, dateLabel } from '../../lib/model'
import { ConstructionModel } from './ConstructionModel'
import { MeetingAdd } from './MeetingSheet'
import { constructionStages } from './stage-data'
import './journey.css'

const limit = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

type StageMaterial = Pick<Article, 'id' | 'title' | 'source' | 'date'>

export function ConstructionJourney({
  materials,
}: {
  materials: (StageMaterial | null)[]
}) {
  const chapter = useRef<HTMLElement>(null)
  const board = useRef<HTMLElement>(null)
  const notes = useRef<(HTMLElement | null)[]>([])
  const headerOffset = useRef(12)
  const [progress, setProgress] = useState(0)
  const [reduced, setReduced] = useState(false)
  const activeStage = Math.round(progress)

  const readingLine = useCallback(() => {
    const top = headerOffset.current
    return window.matchMedia('(max-width: 850px)').matches
      ? top + (board.current?.offsetHeight ?? 0) + 15
      : top + Math.min(window.innerHeight * 0.22, 180)
  }, [])

  const jumpTo = useCallback(
    (index: number, updateHash = true) => {
      const note = notes.current[index]
      if (!note) return
      const hash = '#' + constructionStages[index].id
      if (updateHash && window.location.hash !== hash) {
        window.history.pushState(window.history.state, '', hash)
      }
      // Direct navigation should land on the requested decision in one step.
      const top =
        window.scrollY + note.getBoundingClientRect().top - readingLine()
      window.scrollTo({ top, behavior: 'instant' })
      setProgress(index)
    },
    [readingLine],
  )

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReduced(motion.matches)
    onMotion()
    motion.addEventListener('change', onMotion)
    let queued = 0
    let active = true

    function measure() {
      queued = 0
      if (!active) return
      const line = readingLine()
      const tops = notes.current.map(
        (note) => note?.getBoundingClientRect().top ?? Infinity,
      )
      if (tops.length !== constructionStages.length) return
      let value = 0
      for (let i = 1; i < tops.length; i++) {
        if (line <= tops[i - 1]) break
        value =
          i -
          1 +
          limit((line - tops[i - 1]) / Math.max(1, tops[i] - tops[i - 1]), 0, 1)
      }
      // Quantization keeps scroll-driven diagram updates bounded.
      const next = Math.round(value * 144) / 144
      setProgress((old) => (old === next ? old : next))
    }
    const schedule = () => {
      if (!queued) queued = window.requestAnimationFrame(measure)
    }
    const header = document.querySelector<HTMLElement>('.edition-head')
    const layout = () => {
      const sticky =
        header &&
        ['fixed', 'sticky'].includes(getComputedStyle(header).position)
      headerOffset.current = sticky ? header.offsetHeight + 9 : 12
      chapter.current?.style.setProperty(
        '--cj-top',
        headerOffset.current + 'px',
      )
      chapter.current?.style.setProperty(
        '--cj-board-height',
        (board.current?.offsetHeight ?? 0) + 'px',
      )
      schedule()
    }
    const fromHash = () => {
      const id = window.location.hash.slice(1)
      const index = constructionStages.findIndex((stage) => stage.id === id)
      if (index !== -1) jumpTo(index, false)
    }

    const observer = new ResizeObserver(layout)
    if (board.current) observer.observe(board.current)
    if (header) observer.observe(header)
    if (chapter.current) observer.observe(chapter.current)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', layout)
    window.addEventListener('hashchange', fromHash)
    layout()
    const initialFrame = requestAnimationFrame(fromHash)

    return () => {
      active = false
      observer.disconnect()
      window.cancelAnimationFrame(initialFrame)
      window.cancelAnimationFrame(queued)
      motion.removeEventListener('change', onMotion)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', layout)
      window.removeEventListener('hashchange', fromHash)
    }
  }, [jumpTo, readingLine])

  return (
    <section
      className="cj"
      id="construction"
      ref={chapter}
      aria-labelledby="cj-title"
    >
      <div className="cj-wrap">
        <header className="cj-header">
          <div>
            <p className="cj-label">
              <span className="cj-dash" aria-hidden="true" />
              Проектный практикум
            </p>
            <h2 id="cj-title">
              От основания до пуска<span>.</span>
            </h2>
          </div>
          <p className="cj-intro">
            Листайте, чтобы собрать корпус, или выберите узел на модели. На
            каждом этапе — вопрос для планёрки и материал по теме.
          </p>
        </header>

        <div className="cj-track">
          <figure
            className="cj-board"
            ref={board}
            aria-label="Интерактивная модель промышленного корпуса"
          >
            <div className="cj-sheet">
              <div className="cj-title-block">
                <div className="cj-sheet-label">
                  <Box size={15} strokeWidth={1.5} aria-hidden="true" /> Учебная
                  модель
                </div>
                <span>Три пролёта · 27 × 14,4 м</span>
              </div>
              <div className="cj-model">
                <ConstructionModel
                  progress={reduced ? activeStage : progress}
                  activeStage={activeStage}
                  onSelect={jumpTo}
                />
              </div>
              <div className="cj-caption">
                <span>Промышленный корпус</span>
                <span className="cj-caption-stage">
                  {String(activeStage + 1).padStart(2, '0')} / 04 ·{' '}
                  {constructionStages[activeStage].name}
                </span>
              </div>
            </div>
            <div
              className="cj-selector"
              role="group"
              aria-label="Выбрать этап строительства"
            >
              {constructionStages.map((stage, i) => (
                <a
                  key={stage.id}
                  href={'#' + stage.id}
                  aria-current={activeStage === i ? 'step' : undefined}
                  aria-label={'Этап ' + (i + 1) + '. ' + stage.name}
                  onClick={(event) => {
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    )
                      return
                    event.preventDefault()
                    jumpTo(i)
                  }}
                >
                  <span className="cj-step-number">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="cj-stage-long">{stage.name}</span>
                  <span className="cj-stage-short">{stage.short}</span>
                </a>
              ))}
            </div>
            <div className="cj-meter" aria-hidden="true">
              <span
                style={{ transform: 'scaleX(' + (progress + 1) / 4 + ')' }}
              />
            </div>
          </figure>

          <div className="cj-notes">
            {constructionStages.map((stage, i) => {
              const article = materials[i]
              return (
                <article
                  id={stage.id}
                  key={stage.id}
                  className={
                    'cj-note' + (activeStage === i ? ' cj-note-active' : '')
                  }
                  ref={(node) => {
                    notes.current[i] = node
                  }}
                  aria-labelledby={stage.id + '-question'}
                >
                  <div className="cj-note-heading">
                    <span className="cj-stage-count">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{stage.name}</span>
                  </div>
                  <h3 id={stage.id + '-question'}>{stage.question}</h3>
                  <p className="cj-decision">{stage.decision}</p>
                  {article && (
                    <Link
                      className="cj-article"
                      href={'/article/' + article.id}
                    >
                      <span className="cj-article-label">
                        <BookOpen size={15} aria-hidden="true" /> К этапу
                      </span>
                      <span className="cj-article-title">{article.title}</span>
                      <span className="cj-article-meta">
                        {article.source}
                        <span aria-hidden="true"> · </span>
                        <time dateTime={article.date}>
                          {dateLabel(article.date)}
                        </time>
                      </span>
                    </Link>
                  )}
                  <MeetingAdd
                    stage={stage.name}
                    task={stage.task}
                    article={
                      article
                        ? { id: article.id, title: article.title }
                        : undefined
                    }
                  />
                </article>
              )
            })}
          </div>
        </div>
        <a className="cj-issue" href="#issue">
          <Newspaper size={15} aria-hidden="true" />К выпуску дня
        </a>
      </div>
    </section>
  )
}
