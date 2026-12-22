import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(process.env.TEEN_SITE || 'out')
const types = {html:'text/html; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',jpeg:'image/jpeg',jpg:'image/jpeg',png:'image/png',json:'application/json',xml:'application/xml',css:'text/css',js:'text/javascript',mp4:'video/mp4',ttf:'font/ttf',webmanifest:'application/manifest+json'}
const server=http.createServer((req,res)=>{
  const route = new URL(req.url,'http://localhost').pathname
  const filename = path.resolve(root,'.'+route+(route.endsWith('/')?'index.html':''))
  if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)||!fs.statSync(filename).isFile())return res.writeHead(404).end()
  res.setHeader('Content-Type',types[filename.split('.').pop()] || 'application/octet-stream')
  fs.createReadStream(filename).pipe(res)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base = 'http://127.0.0.1:'+server.address().port

import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const artifacts=path.resolve('var/issue-qa')
fs.mkdirSync(artifacts,{recursive:true})
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'))
const {issue,articles}=read('catalog.json')
const ids=articles.slice(0,21).map(a=>a.id)
const build=read('health.json').buildId
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
console.log('Chromium',browser.version())
const errors=[], external=[], checks=[]
const log=(...args)=>{checks.push(args);console.log(...args)}
const paper=async(width,height,extra={})=>{
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',...extra})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push([p.url(),e.message]))
  p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push([p.url(),r.status(),r.url()])})
  // Provider connectivity is checked separately. Here reproduce a blocked third-party player.
  await p.route(/^https?:\/\/(?!127\.0\.0\.1:)/,route=>{external.push(new URL(route.request().url()).hostname);return route.abort()})
  return p
}
const checkWidth=async(p,label)=>{
  const [width,content]=await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth])
  if(content>width+1) errors.push([label,width,content])
}
const visit=async(p,url)=>{
  const r=await p.goto(base+url,{waitUntil:'domcontentloaded'})
  assert.equal(r.status(),200,url)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.locator('meta[name=teen-build]').getAttribute('content'),build)
  await checkWidth(p,url)
}
const pause=(p,ms=220)=>p.waitForTimeout(ms)
const snap=async(p,name,fullPage=false)=>{
  await p.evaluate(async()=>{await Promise.all([...document.images].filter(im=>{
    const rect=im.getBoundingClientRect()
    return im.clientWidth && rect.bottom>0 && rect.top<innerHeight
  }).map(im=>{im.loading='eager';return im.decode()}))})
  await p.screenshot({path:path.join(artifacts,name+'.png'),fullPage})
}
const click=async(p,s)=>p.locator(s+':visible').first().click()
const screen=p=>p.evaluate(()=>document.body.dataset.view)
const waitLab=async p=>{
  const frame=p.locator('.is-ready iframe.lab-workbench-frame')
  await frame.waitFor({state:'visible'})
  return p.frameLocator('iframe.lab-workbench-frame')
}
const selectStory=async(p,parent,id)=>{
  const card=p.locator(parent+' [data-story-id="'+id+'"]')
  await card.evaluate(e=>{e.parentNode.scrollTop+=e.getBoundingClientRect().top-e.parentNode.getBoundingClientRect().top})
  await pause(p,330)
  return card
}
async function inspect(){
  const p=await paper(1280,900)
  await visit(p,'/')
  for (const [w,h] of [[1280,900],[1536,960],[1080,820],[820,1120],[761,600],[760,390],[430,932],[390,844],[390,700],[360,640],[320,568]]) {
    await p.setViewportSize({width:w,height:h})
    await pause(p,380)
    await p.evaluate(()=>document.fonts.ready)
    await checkWidth(p,'home '+w)
    const found=await p.locator('#view-issue [data-story-id]:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.storyId))
    assert.deepEqual(found.sort(),[...ids].sort(),'all 21 entries '+w)
    let labs=await p.locator('#view-issue [data-open-lab]:visible').count()
    assert.equal(labs,3,'experiments '+w)
    // Check the text boxes themselves. A focus ring or a save button can extend into the gutter.
    const overflow=await p.locator('#view-issue :is(h1,h2,h3,.feed-summary,.mag-summary,.feed-actions,.feed-topline):not(.sr-only):visible').evaluateAll(list=>list.filter(e=>
      e.scrollWidth>e.clientWidth+2 || (getComputedStyle(e).overflowY!=='visible' && e.scrollHeight>e.clientHeight+3)
    ).map(e=>[e.className,e.innerText.slice(0,30),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]))
    if(overflow.length)errors.push([w,'text overflow',overflow])
    await snap(p,'home-'+w+(h===700?'-700':''))
    if(w===1280){
      await p.evaluate(async()=>Promise.all([...document.querySelectorAll('#view-issue img')].filter(im=>im.clientWidth).map(im=>{im.loading='eager';return im.decode()})))
      await snap(p,'magazine',true)
    }
    log('viewport',w,found.length,labs,overflow.length)
  }
  await p.setViewportSize({width:390,height:844})
  await p.addStyleTag({content:'html { font-size:200% !important; }'})
  await pause(p)
  await checkWidth(p,'text 200%')
  await snap(p,'zoom')
  await p.close()
}
async function routes(){
  const p=await paper(1280,900)
  for(const url of ['/archive/','/for-you/','/personal/','/saved/','/about/','/practice/']){
    await visit(p,url)
    log('route',url,await screen(p))
    await snap(p,url.split('/')[1])
  }
  for (const [i,a] of articles.entries()){
    await visit(p,'/article/'+a.id+'/')
    assert.equal(await screen(p),'article',a.id)
    const norm=s=>s.replace(/[\s\u00ad\u200b]+/g,'').toLowerCase()
    assert.equal(norm(await p.locator('#reader-title').innerText()),norm(a.title),a.id)
    if(i<21){
      await p.locator('.reader-visual .media-poster').first().evaluate(e=>e.decode())
      if(a.videoSource)assert.equal(await p.locator('.reader-visual [data-film]').count(),1,a.id)
      if(a.kind==='lesson')assert.equal(await p.locator('.reader-lab-link a').count(),1)
      if([0,5,11,17,18,19,20].includes(i))await snap(p,a.id,true)
    }
  }
  await p.close()
  log('articles',articles.length)
}
async function mobile(){
  const p=await paper(390,844,{hasTouch:true,isMobile:true})
  await visit(p,'/')
  const mode=async name=>{await click(p,'#reading-menu summary');await click(p,'[data-feed-layout='+name+']');await pause(p,420)}
  const current=()=>p.evaluate(()=>history.state?.teenPosition?.anchor?.id)
  await pause(p,450)
  assert.equal(await p.locator('#mobile-feed .feed-counter').count(),18)
  for (const index of [0,5,11,17,18,19,20]){
    const id=ids[index]
    let card=await selectStory(p,'#mobile-feed',id)
    await snap(p,'feed-'+id)
    await card.locator('.story-link').first().click()
    await pause(p)
    assert.equal(await screen(p),'article',id)
    await checkWidth(p,id)
    await p.goBack()
    await pause(p,460)
    assert.equal(await screen(p),'issue')
    assert.equal(await current(),id,'back '+id)
    if([5,11,17].includes(index)){
      await mode('list')
      assert.equal(await current(),id)
      assert.equal(await p.locator('#mobile-issue-list [data-story-id]:visible').count(),21)
      assert.equal(await p.locator('#mobile-issue-list [data-open-lab]:visible').count(),3)
      await snap(p,'list-'+id)
      await p.reload()
      await pause(p,620)
      assert.equal(await current(),id,'reload '+id)
      await mode('visual')
      assert.equal(await current(),id)
    }
    log('mobile back',id)
  }
  await p.close()
}

async function labs(){
  const p=await paper(1240,800)
  for(const [task,num] of Object.entries({yard:2,lighting:1,electrical:3,fan:3,foundation:3,crane:3})){
    for(let i=0;i<num;i++){
      await visit(p,'/practice/?lab='+task+'&case='+i)
      const lab=await waitLab(p)
      const details=await lab.locator('body').evaluate(el=>el.ownerDocument.defaultView.TEEN_PRACTICE_EMBED)
      assert.equal(details.task,task)
      assert.equal(details.index,i)
      if(task==='yard'||task==='lighting')await snap(p,task+i)
    }
    log('lab',task,num)
  }
  for(const article of issue.lessonIds){
    await visit(p,'/article/'+article+'/')
    await click(p,'.reader-lab-link a')
    const lab=await waitLab(p)
    if(article==='yard-load'){
      await lab.locator('[data-act=land]').click()
      await lab.locator('[data-act=copy]').click()
      if(await lab.locator('[data-act=confirm]').count())await lab.locator('[data-act=confirm]').click()
      await p.waitForURL('**/*case=1*')
      await lab.locator('[data-act=one]').first().click()
      await lab.locator('[data-act=case0]').first().click()
      assert.equal(await lab.locator('[data-act=two]').getAttribute('aria-pressed'),'true')
      assert.equal(await lab.locator('[data-act=land]').getAttribute('aria-pressed'),'true')
    }else if(article==='warehouse-light'){
      await lab.locator('#copy').click()
      assert.equal(await lab.locator('#row').inputValue(),'11.5')
      await lab.locator('#row').press('ArrowRight')
      assert.equal(await lab.locator('#row').inputValue(),'12')
    }
    await lab.locator('#back').click()
    await pause(p,450)
    assert.equal(await screen(p),'article',article)
    assert.equal(new URL(p.url()).pathname,'/article/'+article+'/')
    assert.equal(await p.locator('.lab-workbench-frame').count(),0)
    log('practice return',article)
  }
  await p.close()
}
async function actions(){
  const p=await paper(1280,860)
  await visit(p,'/')
  await click(p,'.hero-card [data-save]')
  await pause(p)
  assert.equal(await screen(p),'issue')
  await p.reload()
  await p.waitForSelector('.hero-card [data-save][aria-pressed=true]')
  await click(p,'.hero-card [data-save]')
  await click(p,'[data-open-search]')
  await p.fill('#archive-search','Циндао')
  await pause(p,380)
  await click(p,'#view-archive [data-article='+ids[0]+']:not(.media-article-link)')
  await p.waitForSelector('#reader-title')
  await click(p,'#view-article [data-agenda-add]')
  await pause(p)
  assert.equal(await screen(p),'article')
  await visit(p,'/saved/')
  const note='Как выбирают место в штабеле?'
  await p.fill('#ws-question-0',note)
  await p.keyboard.press('Tab')
  await pause(p,800)
  await p.reload()
  assert.equal(await p.inputValue('#ws-question-0'),note)
  const download=p.waitForEvent('download')
  await click(p,'[data-ws-export]')
  const exported=await download
  const copy=await paper(390,700)
  await visit(copy,'/saved/')
  const choice=copy.waitForEvent('filechooser')
  await click(copy,'[data-ws-import]')
  await (await choice).setFiles(await exported.path())
  await click(copy,'[data-ws-import-confirm]')
  assert.equal(await copy.inputValue('#ws-question-0'),note)
  await copy.close()
  log('agenda round trip')
  await visit(p,'/for-you/')
  assert.equal(await p.locator('#focus-list .focus-card').count(),5)
  await p.locator('#focus-sentinel').scrollIntoViewIfNeeded()
  await p.waitForFunction(()=>document.querySelectorAll('#focus-list .focus-card').length>=10)
  const nth=p.locator('#focus-list .focus-card').nth(6)
  await nth.locator('[data-article]:not(.media-article-link)').first().click()
  await p.waitForSelector('#reader-title')
  await p.goBack()
  await pause(p,500)
  assert.ok(await p.locator('#focus-list .focus-card').count()>=10)
  await p.close()
  const q=await paper(360,740)
  await q.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})})
  await visit(q,'/article/yard-wind/')
  assert.equal(await screen(q),'article')
  await click(q,'.reader-lab-link a')
  await waitLab(q)
  await q.close()
  log('local actions and blocked storage')
}
async function desktop(){
  const p=await paper(1280,900)
  await visit(p,'/')
  const ordered=await p.locator('#view-issue [data-story-id]:visible').evaluateAll(list=>list.map(n=>n.dataset.storyId))
  assert.deepEqual(ordered,[...issue.articleIds.slice(0,5),...issue.sections.flatMap(s=>[...s.articleIds,s.lessonId].filter(Boolean))])
  for(const [i,id] of ordered.entries()){
    const card=p.locator('#view-issue [data-story-id="'+id+'"]:visible')
    const link=card.locator('.story-link').first()
    assert.equal(await link.getAttribute('href'),'/article/'+id+'/')
    if(i===0)await card.locator('.media-article-link').click({position:{x:25,y:22}})
    else if(i===5) { await link.focus();await p.keyboard.press('Enter') }
    else await link.click()
    await p.waitForSelector('#reader-title')
    assert.equal(new URL(p.url()).pathname,'/article/'+id+'/')
    assert.equal(await screen(p),'article')
    await p.goBack()
    await pause(p,240)
    assert.equal(await screen(p),'issue')
  }
  await visit(p,'/about/')
  await click(p,'[data-open-sources]')
  await p.waitForSelector('dialog[open]')
  await p.keyboard.press('Escape')
  await visit(p,'/archive/')
  await p.fill('#archive-search','неттакойстатьи')
  await pause(p,450)
  assert.equal(await p.locator('#view-archive [data-article]:visible').count(),0)
  await p.fill('#archive-search','СП 314')
  await p.waitForSelector('#view-archive [data-article=kranovye-puti-sp314]')
  await p.fill('#archive-search','')
  await p.selectOption('#archive-region','Нижегородская область')
  await p.selectOption('#archive-topic','water')
  await p.waitForSelector('#view-archive [data-article=nn-uv]')
  assert.equal(await p.locator('#view-archive [data-article=poronaysk-water]:visible').count(),0)
  await p.goto(base+'/404.html')
  assert.match(await p.title(),/не найден/)
  await p.close()
  const bare=await paper(390,700,{javaScriptEnabled:false})
  await bare.goto(base+'/')
  assert.equal(await bare.locator('.fallback-list article').count(),21)
  await bare.goto(base+'/article/yard-load/')
  assert.ok((await bare.locator('.fallback h1').innerText()).includes('13'))
  await bare.close()
  log('desktop reading order, sources, filters, 404 and noscript')
}
async function films(){
  const p=await paper(1280,900)
  await visit(p,'/')
  assert.equal(await p.locator('iframe').count(),0)
  // On Windows an antivirus can inject its own local HTTP filtering script into the test browser.
  const unsolicited = external.filter(host=>host!=='gc.kis.v2.scr.kaspersky-labs.com')
  assert.deepEqual(unsolicited,[],'no unsolicited third-party connections from the magazine')
  const count=external.length
  for(const a of articles.slice(0,21).filter(a=>a.videoSource)){
    await visit(p,'/article/'+a.id+'/')
    await click(p,'.reader-visual [data-film]')
    const src=await p.locator('dialog.film-dialog footer a').getAttribute('href')
    assert.equal(src,a.videoSource.originalUrl || a.videoSource.url)
    await p.keyboard.press('Escape')
    await pause(p,80)
    assert.equal(await p.locator('.film-dialog').count(),0)
  }
  const requests=external.slice(count).filter(host=>host!=='gc.kis.v2.scr.kaspersky-labs.com')
  log('external media requests after clicks',requests.length)
  await p.close()
}
try{
  for(const run of [inspect,mobile,labs,actions,desktop,routes,films]){
    if(process.argv.length>2&&!process.argv.includes(run.name))continue
    try{await run()}catch(e){errors.push([run.name,e.stack]);console.error(run.name,e.message.slice(0,400))}
  }
  log('build',build,'errors',errors.length)
  if(errors.length){console.error(JSON.stringify(errors).slice(0,2400));process.exitCode=1}
}finally{
  fs.writeFileSync(path.join(artifacts,'results.json'),JSON.stringify({build,checks,external,errors},null,2))
  await browser.close()
  server.close()
}
