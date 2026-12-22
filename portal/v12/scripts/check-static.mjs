// Current static delivery gate. The old Python deployment suite targets a retired zip format.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const site = fileURLToPath(new URL('../site/',import.meta.url))
const sha = value => createHash('sha256').update(value).digest('hex')
const local = 'https://technoparken.ru'
export function auditStatic(folder) {
  const root=resolve(folder)
  const read=path=>readFileSync(join(root,path),'utf8').replace(/\r\n/g,'\n')
  const json=name=>JSON.parse(read(name+'.json'))
  const {articles,issue}=json('catalog')
  const health=json('health')
  const data={window:{}}
  runInNewContext(read('assets/data.js'),data)
  runInNewContext(read('assets/practice-data.js'),data)
  assert.equal(data.window.TEEN_CONFIG.buildId,health.buildId)
  assert.equal(health.catalogSha256,sha(read('catalog.json')))
  assert.deepEqual(health.issue,issue)
  assert.equal(JSON.stringify(data.window.TEEN_NEWS),JSON.stringify({ ...json('catalog') }))
  assert.equal(health.news,45)
  assert.equal(articles.length,50)
  const feed=read('rss.xml'),sitemap=read('sitemap.xml')
  const ids=articles.map(a=>a.id)
  const urls=ids.map(id=>'/article/'+id+'/')
  const sections=['/','/archive/','/practice/','/about/']
  const index=json('content-index')
  assert.deepEqual(index.map(a=>a.url),urls)
  assert.deepEqual(index.map(a=>a.id),ids)
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),[...sections,...urls].map(v=>local+v))
  assert.deepEqual([...feed.matchAll(/<guid>(.*?)<\/guid>/g)].map(m=>m[1]).sort(),
    articles.filter(a=>a.kind==='news').map(a=>local+'/article/'+a.id+'/').sort())
  const assets=new Set()
  function verify(value){
    if(!value||!value.startsWith('/'))return
    const u=new URL(value,local)
    const target=resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''))
    assert.ok(u.origin===local && target.startsWith(root+sep) && statSync(target).size>0,value)
    assets.add(u.pathname)
  }
  for(const [i,path] of [...urls,...sections,'/personal/','/for-you/','/saved/'].entries()){
    const html=read(path+'index.html')
    assert.ok(html.includes('name="teen-build" content="'+health.buildId+'"'),path)
    assert.ok(html.includes('id="issue-date" datetime="'+issue.dateISO+'"'),path)
    assert.ok(html.includes('rel="canonical" href="'+local+(path==='/personal/'?'/for-you/':path)+'"'),path)
    const body=html.match(/<noscript>([\s\S]+?)<\/noscript>/)?.[1]
    assert.ok(body && body.length>300,path)
    if(i<articles.length){
      const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
      assert.equal(schema.headline,articles[i].title)
      assert.equal(schema.citation,articles[i].source.url)
      assert.ok(body.includes(articles[i].source.url.replaceAll('&','&amp;')),path)
      verify(new URL(schema.image).pathname)
    }
    for(const m of html.matchAll(/\b(?:src|href)="(\/[^"]+)"/g))verify(m[1])
  }
  function auditLinks(item){
    if(typeof item==='string')verify(item)
    else if(item && typeof item==='object')Object.values(item).forEach(auditLinks)
  }
  auditLinks(data.window.TEEN_PRACTICE_DATA)
  auditLinks(data.window.TEEN_MEDIA)
  for(const m of read('assets/site.css').matchAll(/url\(['"]?([^)'"]+)/g))verify(new URL(m[1],local+'/assets/site.css').pathname)
  assert.ok(read('404.html').includes('noindex'))
  if(root!==resolve(site)){
    for(const name of readdirSync(site,{recursive:true})){
      if(!statSync(join(site,name)).isFile())continue
      assert.ok(readFileSync(join(site,name)).equals(readFileSync(join(root,name))),name)
    }
  }
  console.log(health.buildId,folder,'verified',articles.length,'articles,',assets.size,'unique local paths')
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  auditStatic(site)
  auditStatic('out')
}
