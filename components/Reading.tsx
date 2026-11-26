'use client'
import { useEffect, useState } from 'react'
import { Article } from '../lib/model'
import { alter } from './Prefs'
export function Reading({ a }: { a: Article }) {
  const [answer, setAnswer] = useState<number | null>(null)
  useEffect(() => {
    alter((v) =>
      v.read.includes(a.id)
        ? v
        : { ...v, read: [a.id, ...v.read].slice(0, 800) },
    )
  }, [a.id])
  return (
    <>
      {a.steps && (
        <ol className="steps">
          {a.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      {a.quiz && (
        <section className="quiz">
          <div className="leadlabel">Самопроверка</div>
          <h2>{a.quiz.question}</h2>
          {a.quiz.answers.map((v, i) => (
            <button
              key={v}
              aria-pressed={answer === i}
              onClick={() => setAnswer(i)}
            >
              {v}
            </button>
          ))}
          {answer !== null && (
            <p aria-live="polite">
              <strong>
                {answer === a.quiz.correct ? 'Верно. ' : 'Попробуйте ещё раз. '}
              </strong>
              {a.quiz.why}
            </p>
          )}
        </section>
      )}
    </>
  )
}
