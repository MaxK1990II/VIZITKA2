import { archive, database, getArticle } from '../../../lib/db.mjs'
export const dynamic = 'force-dynamic'
export function GET(request: Request) {
  const p = new URL(request.url).searchParams,
    db = database()
  if (p.has('ids')) {
    const ids = (p.get('ids') || '').split(',').slice(0, 80)
    return Response.json(ids.map((id) => getArticle(db, id)).filter(Boolean))
  }
  const offset = Math.max(
    0,
    Math.min(100000, Math.floor(Number(p.get('offset')) || 0)),
  )
  return Response.json(
    archive(db, {
      q: (p.get('q') || '').slice(0, 200),
      topic: p.get('topic') || '',
      region: p.get('region') || '',
      offset,
      limit: 25,
    }),
  )
}
