import { backup, DatabaseSync } from 'node:sqlite'
import { mkdirSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { database } from '../lib/db.mjs'
const file = resolve(
  process.argv[2] ||
    'var/backups/portal-' +
      new Date().toISOString().replace(/[:.]/g, '-') +
      '.sqlite',
)
mkdirSync(dirname(file), { recursive: true })
await backup(database(), file)
const copy = new DatabaseSync(file, { readOnly: true })
if (
  copy.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
  !copy.prepare('SELECT 1 FROM editions LIMIT 1').get()
)
  throw Error('Копия не прошла проверку')
copy.close()
console.log(file, statSync(file).size, 'bytes · integrity_check ok')
