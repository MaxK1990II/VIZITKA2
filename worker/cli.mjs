import { existsSync } from 'node:fs'
import { database } from '../lib/db.mjs'
import { collect } from './collect.mjs'
import { issue } from './edition.mjs'
import { moderate } from './review.mjs'
if (existsSync('.env')) process.loadEnvFile('.env')
const db = database(),
  command = process.argv[2]
if (command === 'collect') {
  const result = await collect(db)
  console.log(JSON.stringify(result, null, 2))
  if (!result.some((r) => r.checked)) process.exitCode = 1
} else if (command === 'edition') {
  console.log(issue(db))
} else if (command === 'review') {
  if (process.argv[3])
    console.log(moderate(db, process.argv[3], process.argv[4]))
  else
    console.table(
      db
        .prepare('SELECT url,reason,at FROM review ORDER BY at DESC LIMIT 60')
        .all(),
    )
} else if (command === 'status') {
  console.table(db.prepare('SELECT * FROM runs ORDER BY source').all())
  console.table(
    db.prepare('SELECT month,reserved/10000.0 AS rub FROM usage').all(),
  )
} else {
  console.error('Используйте collect, edition, review или status')
  process.exitCode = 2
}
