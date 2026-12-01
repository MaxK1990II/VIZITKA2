import type { Metadata } from 'next'
import { PracticeFrame } from '../../components/PracticeFrame'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Практика',
  description:
    'Четыре учебные модели: электрический щит, две ветки вентиляции, давление под подошвой и грузовая диаграмма крана.',
}

export default function PracticePage() {
  return (
    <main id="main" className="practice-page">
      <PracticeFrame />
    </main>
  )
}
