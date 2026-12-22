// This is the only writer for the V12 release. No network or previous output is used as an article database.
import { createHash } from 'node:crypto'
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../', import.meta.url))
const input = join(root, 'issue-20261222')
const output = join(root, 'site')
const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
const src = path => read(join(root, 'src', path))
const json = name => JSON.parse(read(join(input, name + '.json')))
const format = value => JSON.stringify(value, null, 2) + '\n'
const hash = value => createHash('sha256').update(value).digest('hex')
const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const cleanDate = (iso, withYear = true) => new Date(iso + 'T00:00:00Z')
  .toLocaleDateString('ru-RU', {day:'numeric', month:'long', year:withYear ? 'numeric' : undefined, timeZone:'UTC'})
  .replace(/[\s\u00a0]+г\.$/, '')
const minutes = item => Math.max(1, Math.ceil([item.title,item.summary,...item.paragraphs.map(p=>p.text)].join(' ').trim().split(/\s+/).length / 180))
const siteUrl = 'https://technoparken.ru'
const link = item => '/article/' + item.id + '/'
const absolute = item => siteUrl + link(item)

export function checkIssue(catalog, media, baseline) {
  const {issue, articles, topics} = catalog
  const map = new Map(articles.map(a => [a.id, a]))
  assert.equal(map.size, articles.length, 'Duplicate article ID')
  assert.equal(articles.length, baseline.articles.length + 21)
  for (const old of baseline.articles) {
    const current = map.get(old.id)
    assert.ok(current && !current.inIssue && current.title === old.title && current.source.url === old.source.url, old.id)
  }
  assert.equal(issue.articleIds.length, 18)
  assert.equal(new Set(issue.articleIds).size,18,'Duplicate news ID')
  assert.equal(issue.leadId, issue.articleIds[0])
  assert.deepEqual(issue.sections.flatMap(s => s.articleIds), issue.articleIds.slice(5), 'Section order')
  const lessons = issue.sections.filter(s=>s.lessonId)
  assert.equal(lessons.length,3)
  assert.deepEqual(lessons.map(s=>s.lessonId).sort(),['warehouse-light','yard-load','yard-wind'])
  const regions = {'Нижегородская область':4,'Россия':8,'Международный':6}
  const ids = new Set(issue.articleIds)
  assert.deepEqual(articles.filter(a=>a.inIssue).map(a=>a.id),issue.articleIds)
  for(const item of articles.slice(0,21)) {
    const id = item.id
    assert.match(id,/^[a-z0-9-]+$/)
    assert.ok(topics.some(t=>t.id===item.topic),id+' topic '+item.topic)
    assert.ok(item.title && item.summary && item.paragraphs.length >= 2 && item.paragraphs.every(p=>p.text),id+' copy')
    assert.ok(item.source?.name && /^https?:\/\//.test(item.source.url),id+' source')
    assert.ok(item.publishedAtISO <= issue.dateISO && new Date(item.publishedAtISO).toISOString().startsWith(item.publishedAtISO),id+' date')
    if(ids.has(id)){
      assert.equal(item.kind,'news')
      assert.ok(item.region in regions, item.region)
      regions[item.region]--
    }else assert.equal(item.kind,'lesson')
    const m=media[item.mediaKey]
    assert.ok(m?.credit && m.description && m.poster && m.variants?.portrait?.poster,id+' media')
    for(const image of [m.poster,m.variants.portrait.poster]){
      assert.ok(image.startsWith('/assets/') && existsSync(join(output,image.split('?')[0])),id+' missing '+image)
    }
    assert.ok(item.relatedIds.every(key=>key!==id && map.has(key)),id+' related')
  }
  assert.deepEqual(Object.values(regions),[0,0,0])
  assert.equal(new Set(articles.slice(0,18).map(a=>media[a.mediaKey].poster)).size,18,'Cover reused')
}

function edition() {
  const {catalog:baseline,media,pubDates} = json('archive')
  const layout = json('layout')
  const covers = json('covers')
  const raw = ['nn','ru','world','lessons'].flatMap(json)
  const records = new Map(raw.map(a=>[a.id,a]))
  assert.equal(records.size,21,'Expected 18 news and three lessons')
  assert.equal(records.size,raw.length)
  const {dateISO,front,sections} = layout
  const articleIds = [...front,...sections.flatMap(s=>s.articleIds)]
  const lessonIds = sections.map(s=>s.lessonId).filter(Boolean)
  const date = cleanDate(dateISO)
  const label = 'Инженерный журнал · '+date
  const issue = {id:dateISO, dateISO, date, label, title:'Россия и мир',
    subtitle:'18 новостей, три разбора и три эксперимента на учебных моделях.',
    articleIds,leadId:front[0],sections,lessonIds,type:'editorial-selection'}
  const actionGuides={...baseline.actionGuides}
  const fresh = [...articleIds,...lessonIds].map((id,i)=>{
    const record = records.get(id)
    assert.ok(record, 'No article '+id)
    const {art, imageUrl, guide, ...a} = record
    const lesson=lessonIds.includes(id)
    const publishedAtISO = a.publishedAtISO || (lesson ? dateISO : '')
    const published = lesson ? 'Разбор' : 'Опубликовано'
    const group=sections.find(s=>s.articleIds.includes(id)||s.lessonId===id)
    const others=group ? [group.lessonId,...group.articleIds] : front
    const note=a.sourceNotes || 'По материалам '+a.source.name
    const cover=covers[id]
    assert.ok(cover,'Missing cover '+id)
    const makePoster=(path)=>{
      const file=readFileSync(join(output,path))
      return {poster:path+'?v='+hash(file).slice(0,12),sha256:hash(file)}
    }
    const landscape = {...makePoster(cover.path),width:cover.width||1280,height:cover.height||800}
    const portrait = {...makePoster(cover.portrait || cover.path),width:cover.portrait?640:landscape.width,height:cover.portrait?1136:landscape.height}
    media[id]={type:cover.type||'image',label:cover.label||'Иллюстрация',credit:cover.credit,creditUrl:cover.creditUrl||'',
      description:cover.description,license:cover.license||'Авторская иллюстрация TE EN',...landscape,variants:{landscape,portrait}}
    const [objects,stages]=layout.focus[id]
    actionGuides[id]=guide || {objectTypes:objects.split(' '), stages:stages.split(' ')}
    return {...a, id,kind: lesson?'lesson':'news', inIssue:!lesson,
      shortTitle:a.shortTitle||a.title, feedTitle:a.feedTitle||a.shortTitle||a.title,
      publishedAtISO,publishedLabel:published+' '+cleanDate(publishedAtISO),cardDateLabel:cleanDate(publishedAtISO,false),
      effectiveLabel:a.effectiveLabel||'',cardSummary:a.cardSummary||a.summary,feedSummary:a.feedSummary||a.summary,
      relevance:a.relevance||'',cardRelevance:a.cardRelevance||'',question:'',mediaKey:id,
      roles:a.roles||['pm','engineer'],documents:a.documents||[],tags:a.tags||[],comparison:a.comparison||[],highlights:a.highlights||[],
      actionLabel:lesson?'Разобраться':'Читать',articleVersion:1,editorialUpdatedAt:dateISO,sourceCheckedAt:dateISO,
      sourceNotes:note,verificationLabel:a.verificationLabel||'Сверено с публикацией',appliesTo:a.category,
      videoSource:a.videoSource||null,additionalSources:a.additionalSources||[],editorialRank:i+1,originalSiteUrl:a.source.url,
      verification:{level:a.verification?.level||'source-checked',checkedAt:dateISO,note},
      archiveOnly:false,readingMinutes:minutes(a),savedNotePrompt:'Добавить заметку',highlightsLabel:'Детали',
      relatedIds:others.filter(k=>k&&k!==id).slice(0,3)}
  })
  const previous = baseline.articles.map((a,i)=>({...a,inIssue:false,editorialRank:fresh.length+i+1}))
  const catalog = {...baseline,editorialDate:dateISO,issue,articles:[...fresh,...previous],actionGuides}
  issue.readingMinutes = minutes({title:'',summary:'',paragraphs:fresh.map(a=>({text:[a.title,a.summary,...a.paragraphs.flatMap(p=>[p.heading,p.text])].join(' ')}))})
  checkIssue(catalog,media,baseline)
  return {catalog,media,pubDates}
}

const cssFiles = ['fonts','styles','mobile-feed','experience','workspace','portal','focus','reading','navigation','card-interactions','motion','reader-clean','practice-portal']
const scripts = ['data','workspace','focus','typography','motion','card-interactions','practice-data','practice-portal','app']
function generate() {
  const {catalog,media,pubDates}=edition()
  const {articles,issue}=catalog
  const byId=new Map(articles.map(a=>[a.id,a]))
  const files = new Map()
  const put = (path,data)=>files.set(path,data)
  const asset = name => {
    const path='assets/'+name
    const value=files.get(path) ?? read(join(output,path))
    return '/'+path+'?v='+hash(value).slice(0,12)
  }
  const assign=(key,obj)=>'window.'+key+'='+JSON.stringify(obj)+';\n'
  const previewIds=['yard','lighting','electrical','fan','foundation','crane']
  const practice={version:5,html:null,url:asset('practice-v5.html'),
    documents:Object.fromEntries(['yard','lighting'].map(k=>[k,{url:asset('practice-'+k+'.html')}])),
    previews:Object.fromEntries(previewIds.map(k=>[k,asset('practice-previews/'+k+'.svg')]))}
  put('assets/practice-data.js',assign('TEEN_PRACTICE_DATA',practice))
  put('assets/site.css',cssFiles.map(k=>src(k+'.css').trim()).join('\n\n')+'\n')
  put('assets/magazine.css',src('magazine.css'))
  for(const name of scripts.filter(n=>!['data','practice-data'].includes(n))) put('assets/'+name+'.js',src(name+'.js'))
  put('catalog.json',format(catalog))
  const template=src('index.template.html')
  const brand=src('brand.svg').trim()
  const fallbackCSS=src('fallback.css').trim()
  const catalogSha256=hash(format(catalog))
  const revision=hash([...files.values(),JSON.stringify(media),template,brand,fallbackCSS].join('\n')).slice(0,12)
  const buildId='portal-v12-'+issue.dateISO+'-'+revision
  const config={mode:'static',basePath:'',siteUrl,version:'12.0',practiceVersion:'5.0',buildId,contentMode:'editorial-catalog',hasServerCollector:false}
  put('assets/data.js',assign('TEEN_CONFIG',config)+assign('TEEN_MEDIA',media)+assign('TEEN_NEWS',catalog))
  const news=articles.filter(a=>a.kind==='news')
  put('health.json',format({status:'static-build-ready',version:config.version,practiceVersion:config.practiceVersion,
    buildId,contentMode:config.contentMode,articles:articles.length,news:news.length,catalogSha256,issue,
    serverCollector:false,authentication:false,personalData:'browser-local'}))
  const fields=['id','title','summary','topic','category','region','kind','publishedAtISO','documents','tags']
  put('content-index.json',format(articles.map(a=>({...Object.fromEntries(fields.map(k=>[k,a[k]])),url:link(a)}))))
  const feedItems=news.map(a=>{
    const date=a.publishedAtISO ? new Date(a.publishedAtISO).toUTCString() : pubDates[a.id]
    return {date,a}
  }).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0))
  const rss=feedItems.map(({date,a})=>`<item><title>${esc(a.title)}</title><link>${absolute(a)}</link><guid>${absolute(a)}</guid><description>${esc(a.summary)}</description>${date?'<pubDate>'+date+'</pubDate>':''}</item>`)
  put('rss.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>TE EN · Инженерный журнал</title><link>${siteUrl}/</link><description>Новости для проектной команды</description><language>ru</language>\n${rss.join('\n')}\n</channel></rss>\n`)
  const pages={'/':'Новости','/archive/':'Архив','/practice/':'Практика','/about/':'О журнале','/saved/':'Моё','/personal/':'Мой фокус','/for-you/':'Мой фокус'}
  const paths=['/','/archive/','/practice/','/about/',...articles.map(link)]
  put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path=>'<url><loc>'+siteUrl+path+'</loc></url>').join('\n')}\n</urlset>\n`)

  const fullTitle='TE EN — инженерный журнал'
  function head(path,item) {
    const canonical = siteUrl+(path==='/personal/'?'/for-you/':path)
    const title=item?item.title+' — TE EN':path==='/'?fullTitle:pages[path]+' — TE EN'
    const description=item?.summary||'Технологии, стройки и инженерные решения из России и мира. Разборы и опыты на интерактивных моделях.'
    const poster=media[item?.mediaKey || issue.leadId]?.poster
    const image=siteUrl+(poster&&!poster.includes('.svg')?poster:'/assets/editorial-v5/social-cover.png')
    const ld=item?{'@context':'https://schema.org','@type':item.kind==='news'?'NewsArticle':'Article',
      headline:item.title,description,image,mainEntityOfPage:canonical,datePublished:item.publishedAtISO||undefined,
      dateModified:item.editorialUpdatedAt||undefined,author:{'@type':'Organization',name:'TE EN'},citation:item.source.url}
      :{'@context':'https://schema.org','@type':'WebPage',url:canonical,name:title,description}
    return [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(description)}">`,
      `<meta name="teen-build" content="${buildId}">`,
      !paths.includes(path)?'<meta name="robots" content="noindex,follow">':'',
      `<link rel="canonical" href="${canonical}">`,
      '<link rel="icon" type="image/svg+xml" href="/assets/te-en.svg">',
      ...['site.css','magazine.css'].map(file=>`<link rel="stylesheet" href="${asset(file)}">`),
      ...Object.entries({'og:type':item?'article':'website','og:site_name':'TECHNOPARK ENGINE','og:locale':'ru_RU','og:title':title,'og:description':description,'og:url':canonical,'og:image':image,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image}).map(([key,value])=>`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${esc(value)}">`),
      `<link rel="alternate" type="application/rss+xml" title="TE EN — RSS" href="/rss.xml">`,
      '<link rel="manifest" href="/manifest.webmanifest">',
      '<script type="application/ld+json">'+JSON.stringify(ld).replaceAll('<','\\u003c')+'</script>'
    ].filter(Boolean).join('\n  ')
  }
  const list=items=>'<div class="fallback-list">'+items.map(a=>`<article><p class="fallback-meta">${esc(a.category)} · ${esc(a.publishedLabel)}</p><h2><a href="${link(a)}">${esc(a.title)}</a></h2><p>${esc(a.summary)}</p></article>`).join('\n')+'</div>'
  function fallback(path,item) {
    let body=''
    if(item) {
      const refs=[item.source,...(item.additionalSources||[]),item.videoSource].filter(s=>/^https?:\/\//.test(s?.url))
      body=`<article><p class="fallback-meta">${esc(item.category)} · ${esc(item.publishedLabel)} ${esc(item.effectiveLabel)}</p><h1>${esc(item.title)}</h1><p class="fallback-lead">${esc(item.summary)}</p>`+
        (item.highlights||[]).map(t=>'<p>'+esc(t)+'</p>').join('') +
        item.paragraphs.map(p=>`<h2>${esc(p.heading)}</h2><p>${esc(p.text)}</p>`).join('')+
        (item.comparison?.length?'<table><tr><th>Было</th><th>Стало</th></tr>'+item.comparison.map(row=>`<tr><td>${esc(row.before)}</td><td>${esc(row.after)}</td></tr>`).join('')+'</table>':'')+
        '<h2>Источники</h2>'+refs.map(s=>`<p><a href="${esc(s.url)}">${esc(s.name)}</a></p>`).join('')+'</article>'
    } else if(path==='/') {
      body='<h1>Инженерный журнал · '+issue.date+'</h1><p>'+esc(issue.subtitle)+'</p>'+list(issue.articleIds.slice(0,5).map(k=>byId.get(k)))
      for(const section of issue.sections) body+='<h2>'+esc(section.title)+'</h2>'+list([...section.articleIds,section.lessonId].filter(Boolean).map(k=>byId.get(k)))
    } else if(path==='/archive/') body='<h1>Архив</h1>'+list(articles)
    else if(path==='/practice/')body='<h1>Практика</h1><p>Для работы с интерактивными моделями включите JavaScript.</p>'+list(articles.filter(a=>a.kind==='lesson'))
    else body='<h1>'+esc(pages[path])+'</h1><p>TE EN — журнал для инженеров. Для работы с личной подборкой включите JavaScript. Новости и разборы доступны в архиве.</p>'
    return '<style>'+fallbackCSS+'</style><div class="fallback"><nav><a href="/">TE EN · Новости</a><a href="/archive/">Архив</a><a href="/practice/">Практика</a></nav>'+body+'</div>'
  }
  function page(path,item) {
    const vars={HEAD:head(path,item),LOGO:brand,DATE:issue.dateISO,LONG_DATE:issue.date,NEWS_COUNT:issue.articleIds.length,
      PRACTICE_COUNT:'6 моделей · 15 условий',FALLBACK:fallback(path,item),
      SCRIPTS:scripts.map(name=>`<script defer src="${asset(name+'.js')}"></script>`).join('\n  ')}
    const html=template.replace(/@@([A-Z_]+)@@/g,(_,key)=>{assert.ok(key in vars,key);return vars[key]})
    put(path.slice(1)+'index.html',html)
  }
  for(const path of Object.keys(pages)) page(path)
  for(const item of articles) page(link(item),item)
  const check = process.argv.includes('--check')
  for(const [name,data] of files){
    const path=join(output,name)
    if(check) assert.ok(read(path)===data,'Generated output differs: '+name)
    else { mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data) }
  }
  console.log(buildId,files.size,'files',articles.length,'articles',check?'verified':'generated')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) generate()
