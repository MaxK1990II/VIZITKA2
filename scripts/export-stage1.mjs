import { spawnSync } from 'node:child_process'
import { cpSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auditStatic } from '../portal/v12/scripts/check-static.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const checkIssue = spawnSync(process.execPath, [join(root, 'portal/v12/scripts/build-issue.mjs'), '--check'], { cwd: root, stdio: 'inherit' })
if (checkIssue.status !== 0) throw new Error('Проверьте выпуск и пересоберите его через npm run issue:build')
const dynamicLine = "export const dynamic = 'force-dynamic'\n"
const pages = [
  join(root, 'app', 'page.tsx'),
  join(root, 'app', 'article', '[id]', 'page.tsx'),
  join(root, 'app', '[section]', 'page.tsx'),
]
const dynamicRoutes = new Set(pages.slice(1, 3))
const originals = new Map()
const staticRoute = `export const dynamic = 'force-static'

export function GET() {
  return Response.json({ stage: 1 })
}
`

function routes(dir) {
  const found = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) found.push(...routes(path))
    else if (name === 'route.ts') found.push(path)
  }
  return found
}

function restore() {
  for (const [file, text] of originals) writeFileSync(file, text)
  originals.clear()
}

const practiceBuild = spawnSync(process.execPath, [join(root, 'scripts', 'build-practice.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
if (practiceBuild.status !== 0) process.exit(practiceBuild.status === null ? 1 : practiceBuild.status)

let code = 1
try {
  for (const file of pages) {
    const text = readFileSync(file, 'utf8')
    if (!text.includes(dynamicLine)) {
      throw new Error('Нет пометки force-dynamic: ' + file)
    }
    originals.set(file, text)
    const next = text.replace(dynamicLine, '')
    writeFileSync(
      file,
      dynamicRoutes.has(file)
        ? 'export const dynamicParams = false\n' + next
        : next,
    )
  }
  for (const file of routes(join(root, 'app', 'api'))) {
    originals.set(file, readFileSync(file, 'utf8'))
    writeFileSync(file, staticRoute)
  }
  const result = spawnSync(
    process.execPath,
    [
      join(root, 'node_modules', 'next', 'dist', 'bin', 'next'),
      'build',
      '--webpack',
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        STAGE1_EXPORT: '1',
        PORTAL_DB: join(root, 'var', 'stage1-export.sqlite'),
      },
      stdio: 'inherit',
    },
  )
  code = result.status === null ? 1 : result.status
  if (code === 0) {
    cpSync(join(root, 'portal', 'v12', 'site'), join(root, 'out'), { recursive: true, force: true })
    auditStatic(join(root, 'out'))
  }
} finally {
  restore()
}

process.exit(code)
