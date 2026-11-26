import { notFound } from 'next/navigation'
import { archive, database } from '../../lib/db.mjs'
import { Library } from '../../components/Library'
export const dynamic = 'force-dynamic'
const names: Record<string, string> = {
  personal: 'Для меня',
  archive: 'Архив',
  saved: 'Сохранённое',
}
type Props = {
  params: Promise<{ section: string }>
  searchParams: Promise<{ search?: string }>
}
export async function generateMetadata({ params }: Props) {
  return { title: names[(await params).section] || 'Страница' }
}
export default async function Section({ params, searchParams }: Props) {
  const { section } = await params
  if (!Object.hasOwn(names, section)) notFound()
  return (
    <main id="main" className="wrap library">
      <Library
        mode={section}
        title={names[section]}
        focus={(await searchParams).search === '1'}
        initial={archive(database(), {
          limit: section === 'archive' ? 25 : 120,
        })}
      />
    </main>
  )
}
