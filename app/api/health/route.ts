import { database, latestEdition } from '../../../lib/db.mjs'
export const dynamic = 'force-dynamic'
export function GET() {
  const edition = latestEdition(database())
  return Response.json({ status: 'ok', edition: edition.day })
}
