import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { materialsByStage } from '../components/construction/stage-data.ts'

test('стройка связывает разные этапы с подходящими материалами реального выпуска', () => {
  const launch = JSON.parse(
    readFileSync(new URL('../content/launch.json', import.meta.url), 'utf8'),
  )
  const selected = materialsByStage([...launch, ...launch])
  assert.equal(selected[0].id, 'granicy-zhelnino')
  assert.equal(selected[2].id, 'ventilyaciya-vysotok')
  assert.equal(selected[3].id, 'ispytaniya-elektriki')
  assert.equal(new Set(selected.map((article) => article.id)).size, 4)
})

test('для пустой рубрики остаётся вопрос по этапу без случайной ссылки', () => {
  const unrelated = {
    id: 'unrelated',
    title: 'Анонс встречи',
    summary: 'Дата встречи',
    topics: [],
  }
  assert.deepEqual(materialsByStage([unrelated]), [
    undefined,
    undefined,
    undefined,
    undefined,
  ])
})
