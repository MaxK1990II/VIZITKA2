import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'practice', 'v5')
const tokens = [
  ['FONTS', 'fonts.css'],
  ['STYLES', 'styles.css'],
  ['ELECTRICAL_CSS', 'electrical.css'],
  ['FAN_CSS', 'fan.css'],
  ['FOUNDATION_CSS', 'foundation.css'],
  ['TYPOGRAPHY', 'typography.js'],
  ['MODELS', 'models.js'],
  ['CRANE_MODEL', 'crane-model.js'],
  ['ELECTRICAL_MODEL', 'electrical-model.js'],
  ['FAN_MODEL', 'fan-model.js'],
  ['FOUNDATION_MODEL', 'foundation-model.js'],
  ['VISUALS', 'visuals.js'],
  ['CRANE_VISUALS', 'crane-visuals.js'],
  ['ELECTRICAL_VISUALS', 'electrical-visuals.js'],
  ['FAN_VISUALS', 'fan-visuals.js'],
  ['FOUNDATION_VISUALS', 'foundation-visuals.js'],
  ['APP', 'app.js'],
]
let html = readFileSync(join(source, 'index.template.html'), 'utf8')
for (const [token, name] of tokens) {
  html = html.replaceAll(`@@${token}@@`, readFileSync(join(source, name), 'utf8'))
}
if (html.includes('@@')) throw new Error('В шаблоне практики остался незаменённый фрагмент')
const target = join(root, 'public', 'practice', 'index.html')
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, html)
console.log(`practice ${Buffer.byteLength(html)} bytes`)
