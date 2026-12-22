import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { checkIssue } from '../portal/v12/scripts/build-issue.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const portal = join(root, 'portal', 'v12')
const site = join(portal, 'site')
const read = (name) => readFileSync(join(site, name), 'utf8').replace(/\r\n/g, '\n')
const catalog = JSON.parse(read('catalog.json'))
const health = JSON.parse(read('health.json'))
const baseline = JSON.parse(read('../issue-20261222/archive.json')).catalog
const data = { window:{} }
runInNewContext(read('assets/data.js'),data)
const media = JSON.parse(JSON.stringify(data.window.TEEN_MEDIA))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const escapeHTML = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

test('публичный портал V12 содержит подборку, четыре раздела и практику', () => {
  const home = readFileSync(join(site, 'index.html'), 'utf8')
  assert.match(home, /portal-v12-2026-12-22-[0-9a-f]{12}/)
  for (const label of ['Новости', 'Мой фокус', 'Практика', 'Моё']) {
    assert.match(home, new RegExp(label))
  }
  const articles = readdirSync(join(site, 'article'), { withFileTypes: true }).filter((entry) => entry.isDirectory())
  assert.equal(articles.length, 50)
  assert.deepEqual(articles.map(a => a.name).sort(), catalog.articles.map(a => a.id).sort())
  assert.equal(new Set(catalog.issue.articleIds).size, 18)
  for (const id of [...catalog.issue.articleIds,...catalog.issue.lessonIds]) {
    const article = catalog.articles.find(a => a.id === id)
    assert.equal(article.inIssue,article.kind==='news')
    assert.ok(article.publishedAtISO > baseline.issue.dateISO && article.publishedAtISO <= catalog.issue.dateISO)
    assert.ok(read('article/'+id+'/index.html').includes(escapeHTML(article.source.url)))
    assert.ok(home.includes(escapeHTML(article.title)),id)
  }
  const practice = readFileSync(join(site, 'assets', 'practice-v5.html'), 'utf8')
  assert.match(practice, /TEEN_PRACTICE_EMBED/)
  assert.match(practice, /TEEN_PRACTICE_HOST/)
  assert.match(readFileSync(join(site, 'assets', 'practice-portal.js'), 'utf8'), /teen-practice-v12/)
})

test('выпуск, архив, RSS, индекс, SEO и сводка сервера согласованы', () => {
  checkIssue(catalog,media,baseline)
  assert.deepEqual(JSON.parse(JSON.stringify(data.window.TEEN_NEWS)),catalog)
  assert.equal(health.buildId,data.window.TEEN_CONFIG.buildId)
  assert.equal(health.catalogSha256,sha(read('catalog.json')))
  assert.deepEqual(health.issue,catalog.issue)
  assert.equal(health.articles,50)
  assert.equal(health.news,catalog.articles.filter(a=>a.kind==='news').length)
  const index = JSON.parse(read('content-index.json'))
  assert.deepEqual(index.map(a=>a.id),catalog.articles.map(a=>a.id))
  const rss=read('rss.xml'), sitemap=read('sitemap.xml')
  assert.equal(rss.match(/<item>/g).length,health.news)
  assert.doesNotMatch(rss,/Invalid Date|undefined/)
  for(const a of catalog.articles){
    const url='https://technoparken.ru/article/'+a.id+'/'
    const html=read('article/'+a.id+'/index.html')
    assert.equal(rss.includes('<guid>'+url+'</guid>'),a.kind==='news',a.id)
    assert.ok(sitemap.includes('<loc>'+url+'</loc>'),a.id)
    assert.ok(html.includes('rel="canonical" href="'+url+'"') && html.includes(health.buildId),a.id)
    assert.doesNotMatch(html,/@@[A-Z_]+@@|\[object Object\]/)
    const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert.equal(ld.headline,a.title)
    assert.equal(ld.mainEntityOfPage,url)
  }
  for(const old of baseline.articles) {
    const current=catalog.articles.find(a=>a.id===old.id)
    assert.deepEqual(current,{...old,inIssue:false,editorialRank:current.editorialRank})
  }
})

test('две реальные версии всех 21 обложек, адреса и хеши',()=>{
  const unique=new Set()
  for(const a of catalog.articles.slice(0,21)){
    const m=media[a.mediaKey]
    assert.ok(m.license && m.description)
    for(const [variant,w,h] of [['landscape',1280,800],['portrait',640,1136]]){
      const v=m.variants[variant]
      const file=readFileSync(join(site,v.poster.split('?')[0]))
      assert.equal(sha(file),v.sha256)
      assert.ok(v.poster.endsWith('?v='+v.sha256.slice(0,12)))
      assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
      assert.equal(file.readUInt16LE(26)&16383,w)
      assert.equal(file.readUInt16LE(28)&16383,h)
      unique.add(v.sha256)
    }
  }
  assert.equal(unique.size,42)
})

test('генератор блокирует повтор, отсутствие перевода, обложки и разрыв порядка',()=>{
  for(const corrupt of [
    c=>c.issue.articleIds[1]=c.issue.articleIds[0],
    c=>c.articles[7].paragraphs=[],
    c=>c.issue.sections[0].articleIds.reverse(),
    c=>c.articles[0].mediaKey='missing',
    c=>c.articles[3].region='unknown',
    c=>c.articles[0].relatedIds.push('unknown'),
    c=>c.articles[0].publishedAtISO='2027-01-01'
  ]){
    const copy=structuredClone(catalog)
    corrupt(copy)
    assert.throws(()=>checkIssue(copy,media,baseline))
  }
})

test('четыре исходные модели практики V5', () => {
  for (const file of ['test-models.cjs', 'test-electrical.cjs', 'test-fan.cjs', 'test-foundation.cjs', 'test-crane.cjs']) {
    const result = spawnSync(process.execPath, [join(portal, 'practice', file)], {
      cwd: join(portal, 'practice'),
      encoding: 'utf8',
    })
    assert.equal(result.status, 0, result.stderr || result.stdout)
  }
})
