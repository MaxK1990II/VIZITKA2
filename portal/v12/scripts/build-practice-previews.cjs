#!/usr/bin/env node
'use strict';
/** Static editorial crops of the shipped V5 diagrams. No browser, network,
 * animation, scores or invented load-chart values. This tiny SVG DOM adapter
 * implements only the attributes/data-key operations used by the renderers. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const P = path.join(ROOT, 'practice');
const OUT = path.join(ROOT, 'assets', 'practice-previews');
const E = require(path.join(P, 'electrical-model.js'));
const F = require(path.join(P, 'fan-model.js'));
const B = require(path.join(P, 'foundation-model.js'));
const C = require(path.join(P, 'crane-model.js'));
const EV = require(path.join(P, 'electrical-visuals.js'));
const FV = require(path.join(P, 'fan-visuals.js'));
const BV = require(path.join(P, 'foundation-visuals.js'));
const CV = require(path.join(P, 'crane-visuals.js'));
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const decode = s => String(s).replace(/&(?:amp|lt|gt|quot|apos);/g,c=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"}[c]));
class SvgNode {
  constructor(tag, attributes={}) { this.tag=tag; this.attributes=attributes; this.children=[]; this.removed=false; }
  getAttribute(k) { return this.attributes[k] ?? null; }
  setAttribute(k,v) { this.attributes[k]=String(v); }
  get dataset() { return Object.fromEntries(Object.entries(this.attributes).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v])); }
  get classList() { return {contains:c=>(this.attributes.class||'').split(/\s+/).includes(c)}; }
  querySelectorAll(selector) { if(selector!=='[data-key]')throw new Error('Unsupported selector '+selector); return this.all().filter(n=>n!==this&&'data-key' in n.attributes); }
  all() { return [this,...this.children.filter(n=>n instanceof SvgNode).flatMap(n=>n.all())]; }
  get textContent() { return this.children.map(n=>n instanceof SvgNode?n.textContent:decode(n)).join(''); }
  set textContent(v) { this.children=[escape(v)]; }
  toString() { if(this.removed)return ''; return `<${this.tag}${Object.entries(this.attributes).map(([k,v])=>` ${k}="${escape(v)}"`).join('')}>${this.children.map(String).join('')}</${this.tag}>`; }
}
function parse(markup) {
  const stack=[], tokens=markup.match(/<[^>]+>|[^<]+/g)||[];let root;
  for(const token of tokens) {
    if(token.startsWith('</')){stack.pop();continue;}
    if(token.startsWith('<')) {
      const found=token.match(/^<([\w:-]+)/);if(!found)continue;
      const attrs=Object.fromEntries([...token.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],decode(m[2])]));
      const node=new SvgNode(found[1],attrs);if(stack.length)stack.at(-1).children.push(node);else root=node;
      if(!token.endsWith('/>'))stack.push(node);
    } else if(stack.length)stack.at(-1).children.push(token);
  }
  return root;
}
function key(svg,k){return svg.all().find(n=>n.getAttribute('data-key')===k);}
function remove(svg,predicate){svg.all().filter(predicate).forEach(n=>n.removed=true);}
function dropKeys(svg,keys){const set=new Set(keys);remove(svg,n=>set.has(n.getAttribute('data-key')));}
function label(svg,k,value){const n=key(svg,k);if(n)n.textContent=value;}
function clean(svg) {
  for(const n of svg.all()) {
    for(const k of Object.keys(n.attributes)) {
      if(k.startsWith('data-')||k.startsWith('aria-')||['tabindex','role','style','width','height'].includes(k)&&n===svg||['tabindex','role'].includes(k)) delete n.attributes[k];
    }
    if(n.attributes.style) delete n.attributes.style;
  }
}
const common = `text{font-family:"IBM Plex Sans",Arial,sans-serif;fill:#163540;font-weight:500}svg{color:#163540}*{animation:none!important;transition:none!important}`;
function wrap(svg,{crop,title,css='',x=18,y=15,w=484,h=290}) {
  clean(svg);svg.setAttribute('viewBox',crop);svg.setAttribute('x',x);svg.setAttribute('y',y);svg.setAttribute('width',w);svg.setAttribute('height',h);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="640" viewBox="0 0 520 320" role="img" aria-labelledby="preview-title"><title id="preview-title">${escape(title)}</title><defs><linearGradient id="preview-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6f9f7"/><stop offset="1" stop-color="#e7efec"/></linearGradient></defs><rect width="520" height="320" fill="url(#preview-bg)"/><style>${common}${css}</style>${svg}</svg>\n`;
}
const electrical = (()=>{
  const m={...E.scenes[0],...E.scenes[0].initial}; const sim=E.initial();
  const s=parse(EV.render(m,sim));EV.update(s,m,sim);
  remove(s,n=>n.tag==='text'&&!['L','N','PE','QS1','QF1','I','0'].includes(n.textContent.trim()));
  remove(s,n=>['el-live-indicator','el-focus-outline','el-cable-heat','el-breaker-heat','el-fault-branch','el-sparks','electrical-flow','el-load-warmth'].some(c=>n.classList.contains(c)));
  // Generic nameplate rules, without displaying a rating outside its task.
  const marking=new SvgNode('g',{'stroke':'#a9babf','stroke-width':'2','stroke-linecap':'round'});
  marking.children.push(new SvgNode('path',{d:'M316 151h33M316 160h23M316 179h36M401 151h25M401 160h32M401 179h26'}));s.children.push(marking);
  const css=`.electrical-board text{font-size:20px}.el-device-name{font-size:24px;font-weight:600}.el-switch-code,.el-breaker-code{text-anchor:middle;font-size:16px}.wire-shadow{fill:none;stroke:#f2f6f5;stroke-width:16;stroke-linecap:round;stroke-linejoin:round}.wire-core{fill:none;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.wire-brown{stroke:#896042}.wire-blue{stroke:#4288b3}.wire-shine{fill:none;stroke:#fff;stroke-opacity:.24;stroke-width:2}.el-heater-coil{fill:none;stroke:#94a8ad;stroke-width:3.5}`;
  return wrap(s,{crop:'7 36 506 371',title:'Электрический щит: рубильник, автомат, фазный, нейтральный и защитный проводники',css,x:18,y:15,w:484,h:290});
})();
const fan=(()=>{
  const m=F.calculate(0,{speed:84,damperA:64,damperB:95});const s=parse(FV.render(m));
  dropKeys(s,['speed-control','control-A','control-B','extra-resistance']);
  remove(s,n=>n.classList.contains('fan-power-badge')||n.classList.contains('fan-branch-heading')||n.tag==='text');
  const labels=new SvgNode('g',{'font-size':'21','font-weight':'600'});
  for(const [name,y]of[['A',70],['Б',249]]){const n=new SvgNode('text',{x:474,y,'text-anchor':'middle'});n.textContent=name;labels.children.push(n);}
  s.children.push(labels);
  const css=`.fan-flow{fill:none;stroke:#2d9187;stroke-width:4;stroke-dasharray:7 20;stroke-linecap:round;opacity:.65}.fan-flow-main{stroke:#568f97}`;
  return wrap(s,{crop:'-6 55 526 275',title:'Вентиляционная сеть: вентилятор, две параллельные ветки и две регулирующие заслонки',css,x:16,y:18,w:488,h:284});
})();
const foundation=(()=>{
  const m=B.calculate(2,{B:2.8,L:2.65,N:600,ex:.47,ey:.30});const s=parse(BV.render(m));BV.update(s,m);
  dropKeys(s,['load-control','B-control','L-control']);remove(s,n=>n.classList.contains('fd-readout'));
  label(s,'force-value','N');label(s,'B-label','B');label(s,'L-label','L');
  for(const d of ['B','L']){const t=key(s,d+'-label'),bg=key(s,d+'-label-bg');bg.setAttribute('x',Number(t.getAttribute('x'))-16);bg.setAttribute('width',32);}
  const fbg=key(s,'force-value-bg');fbg.setAttribute('width',35);
  const css=`.fd-force-label{font-size:26px;fill:#087b78;font-weight:600}.fd-dimension-label{font-size:22px;text-anchor:middle}.fd-dimension-line{fill:none;stroke:#72929b;stroke-width:1.4}.fd-witness{fill:none;stroke:#96acb1;stroke-width:1;stroke-dasharray:2 3}`;
  return wrap(s,{crop:'45 12 430 294',title:'Смещённая нагрузка на подошву: размеры B и L, область сжатия и неоднородное давление',css,x:28,y:10,w:464,h:300});
})();
const crane=(()=>{
  const m=C.calculate(0,{...C.initial(0),r:12});const opts={width:520,height:320};const s=parse(CV.render(m,opts));CV.update(s,m,opts);
  remove(s,n=>n.tag==='text'||/^boom-label-/.test(n.getAttribute('data-key')||'')||['height-pill','radius-pill','tip-handle','load-handle','near-row-marker','near-row-guide'].includes(n.getAttribute('data-key')));
  const axis=new SvgNode('text',{x:342,y:307,'text-anchor':'middle','font-size':19,fill:'#4f6d78'});axis.textContent='R';s.children.push(axis);
  // The selected tabulated curve and crane geometry come from the V5 model.
  return wrap(s,{crop:'0 8 520 308',title:'Грузовая диаграмма крана: четыре длины стрелы, вылет и положение груза',x:13,y:12,w:494,h:296});
})();
fs.mkdirSync(OUT,{recursive:true});
for(const [name,svg] of Object.entries({electrical,fan,foundation,crane})) {
  fs.writeFileSync(path.join(OUT,name+'.svg'),svg,'utf8');
  console.log(name+'.svg',Buffer.byteLength(svg),'bytes');
}
