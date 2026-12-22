// Optional local preparation. The release uses the checked-in WebPs and never fetches media.
import sharp from 'sharp'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const base=fileURLToPath(new URL('../',import.meta.url))
const dir=join(base,'issue-20261222')
const src=join(dir,'artwork')
const covers=JSON.parse(readFileSync(join(dir,'covers.json'),'utf8'))
const input=readdirSync(src).filter(file=>file.endsWith('.svg'))
for(const file of input){
  const portrait=file.endsWith('-p.svg')
  const id=file.slice(0,portrait?-6:-4)
  const target=covers[id][portrait?'portrait':'path']
  const w=portrait?640:1280, h=portrait?1136:800
  const image=sharp(join(src,file),{density:140})
  const {width,height}=await image.metadata()
  assert.ok(Math.abs(width/height-w/h)<.003,file+' ratio')
  await image.resize(w,h,{fit:'fill'}).flatten({background:'#faf7ef'})
    .webp({quality:89,effort:5}).toFile(join(base,'site',target))
}
console.log(input.length,'illustrations rendered')
