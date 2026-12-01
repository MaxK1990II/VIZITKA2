/* TE EN Practice V5 · isometric footing, exact clipped affine pressure field.
   The coloured plane is the underside contact. The translucent concrete top
   is 30 drawing pixels above it. Projection for pointer input uses that TOP. */
(function(root){
  'use strict';
  const cache=new WeakMap(), f=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}),f2=new Intl.NumberFormat('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
  const W=520,H=400,DEPTH=30,DX=.35;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const n=(x,d=2)=>Number.isFinite(x)?Number(x.toFixed(d)):0;
  const fmt=x=>Number.isFinite(x)?f.format(x):'—';
  function pressureText(value){
    if(!Number.isFinite(value))return '—';
    if(Math.abs(value)<10000)return `${fmt(value)} кПа`;
    const [base,exponent]=value.toExponential(1).split('e'),superscript={'-':'⁻','+':'','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
    return `${fmt(Number(base))}·10${String(Number(exponent)).split('').map(d=>superscript[d]).join('')} кПа`;
  }
  function layout(opts={},m={B:2.4,L:2.5,ex:0,ey:0}){
    return {width:W,height:H,cx:260,cy:170,scale:56,slope:.45,depth:DEPTH};
  }
  function at(x,y,z,lay){return{x:lay.cx+lay.scale*(x-y),y:lay.cy+lay.scale*lay.slope*(x+y)-z};}
  function project(p,opts={},m){const l=layout(opts,m);return at(p.x,p.y,l.depth,l);}
  function unproject(x,y,opts={},m){const l=layout(opts,m),u=(x-l.cx)/l.scale,v=(y+l.depth-l.cy)/(l.scale*l.slope);return{x:(u+v)/2,y:(v-u)/2};}
  function dragValue(kind,p,m,opts={}){const w=unproject(p.x,p.y,opts,m);return kind==='base-B'?2*(w.x-DX):kind==='base-L'?2*(w.y-DX):w;}
  function polygon(points){return points.length?'M'+points.map(p=>`${n(p.x)},${n(p.y)}`).join('L')+'Z':'M0 0';}
  function rectangle(B,L,z,l){return[at(-B/2,-L/2,z,l),at(B/2,-L/2,z,l),at(B/2,L/2,z,l),at(-B/2,L/2,z,l)];}
  function set(el,a,v){v=String(v);if(el.getAttribute(a)!==v)el.setAttribute(a,v);}
  function text(el,v){v=String(v);if(el.textContent!==v)el.textContent=v;}
  function color(r){
    const stops=[[0,[223,237,230]],[.5,[95,168,146]],[1,[214,162,77]],[1.5,[196,94,60]],[2.4,[150,54,46]]];
    r=clamp(Number.isFinite(r)?r:0,0,2.4);let a=stops[0],b=stops[1];
    for(let i=1;i<stops.length;i++){b=stops[i];if(r<=b[0])break;a=b;}
    const t=(r-a[0])/(b[0]-a[0]||1);return `rgb(${a[1].map((c,i)=>Math.round(c+(b[1][i]-c)*t)).join(',')})`;
  }
  function keyed(markup){let i=0;return markup.replace(/<([a-zA-Z][\w:-]*)(\s[^<>]*?)?(\/?)>/g,(all,tag,attributes='',close)=>/\bdata-key=/.test(attributes)?all:`<${tag}${attributes} data-key="fd-auto-${++i}"${close}>`);}
  function render(m,opts={}){
    return keyed(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 400" class="foundation-board" data-scene-kind="foundation" role="group" aria-label="Подошва фундамента: приложенная сила и давление в контакте с грунтом">
      <defs>
        <linearGradient id="fd-pressure" data-key="pressure-gradient" gradientUnits="userSpaceOnUse">${Array.from({length:9},(_,i)=>`<stop data-key="pressure-stop-${i}" offset="${i/8}" stop-color="#88b7a5"/>`).join('')}</linearGradient>
        <linearGradient id="fd-legend" x1="0" x2="1" y1="0" y2="0">${Array.from({length:9},(_,i)=>`<stop data-key="legend-stop-${i}" offset="${i/8}" stop-color="#88b7a5"/>`).join('')}</linearGradient>
        <linearGradient id="fd-concrete" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eef3f2"/><stop offset="1" stop-color="#beced0"/></linearGradient>
        <linearGradient id="fd-column" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#e0e9e9"/><stop offset="1" stop-color="#9eb2ba"/></linearGradient>
        <pattern id="fd-unloaded" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="9" height="9" fill="#eef0ec"/><path d="M0 0V9" stroke="#b9c6be" stroke-width="2"/></pattern>
        <clipPath id="fd-base-clip"><path data-key="base-clip"/></clipPath>
      </defs>
      <ellipse data-key="base-shadow" cx="260" cy="240" rx="170" ry="54" fill="#28454b" opacity=".045"/>
      <path data-key="soil-side" fill="#d7e0de" stroke="#c4cfcd" stroke-width="1"/>
      <path data-key="soil-top" fill="#e7eeeb" stroke="#d4dfda" stroke-width="1"/>
      <path data-key="contact-empty" fill="url(#fd-unloaded)" stroke="#98b4a9" stroke-width="1.5"/>
      <path data-key="contact-pressure" fill="url(#fd-pressure)" stroke="none"/>
      <path data-key="contact-boundary" fill="none" stroke="#638779" stroke-width="1.6" stroke-dasharray="4 4"/>
      <g clip-path="url(#fd-base-clip)" class="fd-contours">
        <path data-key="pressure-line-1" fill="none" stroke="#ffffff" stroke-opacity=".36" stroke-width="1.2"/>
        <path data-key="pressure-line-2" fill="none" stroke="#ffffff" stroke-opacity=".36" stroke-width="1.2"/>
        <path data-key="pressure-line-3" fill="none" stroke="#ffffff" stroke-opacity=".36" stroke-width="1.2"/>
      </g>
      <path data-key="side-left" fill="#afc2c5" fill-opacity=".38" stroke="#7e9ca5" stroke-width="1.4"/>
      <path data-key="side-right" fill="#a8bec2" fill-opacity=".28" stroke="#7e9ca5" stroke-width="1.4"/>
      <path data-key="top-face" fill="url(#fd-concrete)" fill-opacity=".18" stroke="#6f919e" stroke-width="1.6"/>
      <path data-key="top-glint" fill="none" stroke="#ffffff" stroke-opacity=".82" stroke-width="2"/>
      <path data-key="axis-x" stroke="#648996" stroke-opacity=".3" stroke-dasharray="3 5" stroke-width="1"/>
      <path data-key="axis-y" stroke="#648996" stroke-opacity=".3" stroke-dasharray="3 5" stroke-width="1"/>
      <circle data-key="base-center" r="3.4" fill="#74959b" opacity=".7"/>
      <path data-key="kern-zone" fill="#ffffff" fill-opacity=".16" stroke="#3d7c81" stroke-opacity=".6" stroke-dasharray="5 4" stroke-width="1.4"/>
      <path data-key="eccentric-guide" fill="none" stroke="#0a7a78" stroke-opacity=".5" stroke-dasharray="4 4" stroke-width="1.6"/>
      <g data-key="load-column" data-drag="base-load" class="fd-load-column"><path data-key="column-left" fill="#d6e2e3" stroke="#8ca5af" stroke-width="1.1"/><path data-key="column-right" fill="url(#fd-column)" stroke="#8ca5af" stroke-width="1.1"/><path data-key="column-top" fill="#eef4f3" stroke="#8ca5af" stroke-width="1.1"/></g>
      <path data-key="force-shaft" data-drag="base-load" stroke="#087b78" stroke-width="6" stroke-linecap="round"/>
      <path data-key="force-head" data-drag="base-load" fill="#087b78"/>
      <g data-key="force-value-group" data-drag="base-load"><rect data-key="force-value-bg" width="120" height="33" rx="6" fill="#f4f8f6" fill-opacity=".95"/><text data-key="force-value" class="fd-force-label">600 кН</text></g>
      <g data-key="load-control" data-drag="base-load" class="fd-handle" role="slider" tabindex="0" aria-label="Переместить равнодействующую по подошве"><circle data-key="load-halo" r="19" fill="#e7f5ef" fill-opacity=".7"/><circle data-key="load-ring" r="10" fill="#fff" stroke="#087b78" stroke-width="3"/><circle data-key="load-dot" r="4" fill="#087b78"/><rect data-key="load-hit" x="-40" y="-40" width="80" height="80" rx="40" fill="transparent"/><circle data-key="load-focus" r="23" class="fd-focus"/></g>
      <g data-key="B-dimension"><path data-key="B-dimension-line" class="fd-dimension-line"/><path data-key="B-witness" class="fd-witness"/><rect data-key="B-label-bg" width="117" height="32" rx="6" fill="#f4f8f6"/><text data-key="B-label" class="fd-dimension-label">B 2,40 м</text></g>
      <g data-key="L-dimension"><path data-key="L-dimension-line" class="fd-dimension-line"/><path data-key="L-witness" class="fd-witness"/><rect data-key="L-label-bg" width="117" height="32" rx="6" fill="#f4f8f6"/><text data-key="L-label" class="fd-dimension-label">L 2,50 м</text></g>
      <g data-key="B-control" data-drag="base-B" class="fd-handle fd-edge-control" role="slider" tabindex="0" aria-label="Изменить ширину B"><path data-key="B-grip-line" stroke="#237c80" stroke-width="2.5"/><circle r="14" fill="#fff" stroke="#237c80" stroke-width="2.5"/><path d="M-4-4V4M0-4V4M4-4V4" stroke="#237c80" stroke-width="1.4"/><rect x="-40" y="-40" width="80" height="80" rx="40" fill="transparent"/><circle r="22" class="fd-focus"/></g>
      <g data-key="L-control" data-drag="base-L" class="fd-handle fd-edge-control" role="slider" tabindex="0" aria-label="Изменить длину L"><path data-key="L-grip-line" stroke="#237c80" stroke-width="2.5"/><circle r="14" fill="#fff" stroke="#237c80" stroke-width="2.5"/><path d="M-4-4V4M0-4V4M4-4V4" stroke="#237c80" stroke-width="1.4"/><rect x="-40" y="-40" width="80" height="80" rx="40" fill="transparent"/><circle r="22" class="fd-focus"/></g>
      <g class="fd-readout"><path d="M20 317H500" stroke="#d8e4df"/><text x="20" y="339" class="fd-readout-label">pmin</text><text data-key="pressure-min" x="20" y="369" class="fd-readout-value">100 кПа</text><text x="193" y="339" class="fd-readout-label">pmax</text><text data-key="pressure-max" x="193" y="369" class="fd-readout-value">100 кПа</text><text x="383" y="339" class="fd-readout-label">Контакт</text><text data-key="contact-ratio" x="383" y="369" class="fd-readout-value">100%</text><rect x="20" y="385" width="480" height="7" rx="3.5" fill="url(#fd-legend)"/><path data-key="limit-tick" d="M340 381V397" stroke="#3e575c" stroke-width="2"/></g>
    </svg>`);
  }
  function refs(svg){if(cache.has(svg))return cache.get(svg);const r={};svg.querySelectorAll('[data-key]').forEach(el=>r[el.getAttribute('data-key')]=el);cache.set(svg,r);return r;}
  function update(svg,m,opts={}){
    if(!svg||!svg.classList.contains('foundation-board'))return false;
    const r=refs(svg),l=layout(opts,m),top=rectangle(m.B,m.L,l.depth,l),bottom=rectangle(m.B,m.L,0,l),soil=rectangle(m.B+.55,m.L+.55,-12,l),soilLow=rectangle(m.B+.55,m.L+.55,-21,l);
    const valid=!!(m.equilibrium!==false&&m.valid!==false&&m.coeff&&Number.isFinite(m.pMax));
    set(svg,'data-valid',valid);set(svg,'data-contact',m.fullContact?'full':'partial');set(svg,'aria-label',`Подошва ${f2.format(m.B)} на ${f2.format(m.L)} метра. Сила ${fmt(m.N)} килоньютонов. ${valid?`Минимальное давление ${fmt(m.pMin)}, максимальное ${fmt(m.pMax)} килопаскалей. Контакт ${fmt(m.contactRatio*100)} процентов.`:'Равновесие при контакте только на сжатие не найдено.'}`);
    set(r['soil-top'],'d',polygon(soil));set(r['soil-side'],'d',polygon([soil[1],soil[2],soil[3],soilLow[3],soilLow[2],soilLow[1]]));
    set(r['base-shadow'],'rx',Math.max(40,l.scale*(m.B+m.L)*.49));set(r['base-shadow'],'ry',Math.max(20,l.scale*(m.B+m.L)*.22));set(r['base-shadow'],'cy',l.cy+22);
    set(r['base-clip'],'d',polygon(bottom));set(r['contact-empty'],'d',polygon(bottom));set(r['contact-pressure'],'d',polygon(valid?(m.polygon||[]).map(p=>at(p.x,p.y,0,l)):[]));set(r['contact-boundary'],'d',polygon(valid?(m.polygon||[]).map(p=>at(p.x,p.y,0,l)):[]));set(r['contact-boundary'],'opacity',valid&&!m.fullContact?'.8':'0');
    set(r['side-left'],'d',polygon([top[3],top[2],bottom[2],bottom[3]]));set(r['side-right'],'d',polygon([top[2],top[1],bottom[1],bottom[2]]));set(r['top-face'],'d',polygon(top));set(r['top-glint'],'d',`M${n(top[3].x)} ${n(top[3].y)}L${n(top[0].x)} ${n(top[0].y)}L${n(top[1].x)} ${n(top[1].y)}`);
    const center=at(0,0,l.depth,l),xx=[at(-m.B/2,0,l.depth,l),at(m.B/2,0,l.depth,l)],yy=[at(0,-m.L/2,l.depth,l),at(0,m.L/2,l.depth,l)];
    set(r['axis-x'],'d',`M${xx[0].x} ${xx[0].y}L${xx[1].x} ${xx[1].y}`);set(r['axis-y'],'d',`M${yy[0].x} ${yy[0].y}L${yy[1].x} ${yy[1].y}`);set(r['base-center'],'cx',center.x);set(r['base-center'],'cy',center.y);
    set(r['kern-zone'],'d',polygon((m.kern||[]).map(p=>at(p.x,p.y,l.depth,l))));
    const load=project({x:m.ex,y:m.ey},opts,m);
    set(r['eccentric-guide'],'d',`M${center.x} ${center.y}L${load.x} ${load.y}`);
    const c=.15,columnBottom=[at(m.ex-c,m.ey-c,l.depth,l),at(m.ex+c,m.ey-c,l.depth,l),at(m.ex+c,m.ey+c,l.depth,l),at(m.ex-c,m.ey+c,l.depth,l)],columnTop=columnBottom.map(p=>({x:p.x,y:p.y-18}));
    set(r['column-left'],'d',polygon([columnTop[3],columnTop[2],columnBottom[2],columnBottom[3]]));set(r['column-right'],'d',polygon([columnTop[2],columnTop[1],columnBottom[1],columnBottom[2]]));set(r['column-top'],'d',polygon(columnTop));
    const arrowTop=Math.max(8,load.y-74),arrowEnd=Math.max(18,load.y-26),headLength=Math.min(15,arrowEnd-8),headHalf=headLength*.6;
    set(r['force-shaft'],'d',`M${load.x} ${arrowTop}V${Math.max(arrowTop,arrowEnd-headLength+4)}`);set(r['force-head'],'d',`M${load.x-headHalf} ${arrowEnd-headLength}L${load.x+headHalf} ${arrowEnd-headLength}L${load.x} ${arrowEnd}Z`);
    const labelX=clamp(load.x+15,20,W-140),labelY=clamp(arrowTop-24,8,270);
    set(r['force-value-bg'],'x',labelX-5);set(r['force-value-bg'],'y',labelY);set(r['force-value'],'x',labelX+4);set(r['force-value'],'y',labelY+25);text(r['force-value'],`${fmt(m.N)} кН`);
    set(r['load-control'],'transform',`translate(${n(load.x)} ${n(load.y)})`);set(r['load-control'],'aria-valuetext',`ex ${fmt(m.ex)} м, ey ${fmt(m.ey)} м`);set(r['load-control'],'aria-valuenow',m.ex);set(r['load-control'],'aria-valuemin',-2.2);set(r['load-control'],'aria-valuemax',2.2);
    const bh=project({x:m.B/2+DX,y:0},opts,m),lh=project({x:0,y:m.L/2+DX},opts,m);
    set(r['B-control'],'transform',`translate(${n(bh.x)} ${n(bh.y)})`);set(r['L-control'],'transform',`translate(${n(lh.x)} ${n(lh.y)})`);set(r['B-grip-line'],'d',`M0 0l${-DX*l.scale} ${-DX*l.scale*l.slope}`);set(r['L-grip-line'],'d',`M0 0l${DX*l.scale} ${-DX*l.scale*l.slope}`);
    set(r['B-control'],'aria-valuenow',m.B);set(r['L-control'],'aria-valuenow',m.L);for(const key of ['B-control','L-control']){set(r[key],'aria-valuemin',1.5);set(r[key],'aria-valuemax',4);}
    function dimension(name,p1,p2,w1,w2,label){
      set(r[name+'-dimension-line'],'d',`M${p1.x} ${p1.y}L${p2.x} ${p2.y}M${p1.x-3} ${p1.y-5}l6 10M${p2.x-3} ${p2.y-5}l6 10`);set(r[name+'-witness'],'d',`M${w1.x} ${w1.y}L${p1.x} ${p1.y}M${w2.x} ${w2.y}L${p2.x} ${p2.y}`);
      const mid={x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2};set(r[name+'-label-bg'],'x',mid.x-58.5);set(r[name+'-label-bg'],'y',mid.y-8);set(r[name+'-label'],'x',mid.x);set(r[name+'-label'],'y',mid.y+15);text(r[name+'-label'],label);
    }
    dimension('B',at(-m.B/2,m.L/2+.46,-5,l),at(m.B/2,m.L/2+.46,-5,l),bottom[3],bottom[2],`B ${f2.format(m.B)} м`);
    dimension('L',at(m.B/2+.46,-m.L/2,-5,l),at(m.B/2+.46,m.L/2,-5,l),bottom[1],bottom[2],`L ${f2.format(m.L)} м`);
    const limit=Number.isFinite(m.limit)&&m.limit>0?m.limit:170,scaleMax=Math.max(limit*1.3,valid?m.pMax:0,1);
    for(let i=0;i<9;i++){set(r['pressure-stop-'+i],'stop-color',color((valid?m.pMax:0)*i/8/limit));set(r['legend-stop-'+i],'stop-color',color(scaleMax*i/8/limit));}
    if(valid){
      const {a,b,c}=m.coeff,gx=(b-c)/(2*l.scale),gy=(b+c)/(2*l.scale*l.slope),g2=gx*gx+gy*gy;
      if(g2>1e-14){set(r['pressure-gradient'],'x1',l.cx-a*gx/g2);set(r['pressure-gradient'],'y1',l.cy-a*gy/g2);set(r['pressure-gradient'],'x2',l.cx+(m.pMax-a)*gx/g2);set(r['pressure-gradient'],'y2',l.cy+(m.pMax-a)*gy/g2);
        for(let i=1;i<=3;i++){const p=m.pMax*i/4,px=l.cx+(p-a)*gx/g2,py=l.cy+(p-a)*gy/g2,den=Math.sqrt(g2),dx=-gy/den*600,dy=gx/den*600;set(r['pressure-line-'+i],'d',`M${n(px-dx)} ${n(py-dy)}L${n(px+dx)} ${n(py+dy)}`);}
      }else{set(r['pressure-gradient'],'x1',0);set(r['pressure-gradient'],'y1',0);set(r['pressure-gradient'],'x2',W);set(r['pressure-gradient'],'y2',0);for(let i=0;i<9;i++)set(r['pressure-stop-'+i],'stop-color',color(m.pMax/limit));for(let i=1;i<=3;i++)set(r['pressure-line-'+i],'d','M0 0');}
    }else for(let i=1;i<=3;i++)set(r['pressure-line-'+i],'d','M0 0');
    text(r['pressure-min'],valid?pressureText(m.pMin):'—');text(r['pressure-max'],valid?pressureText(m.pMax):'—');text(r['contact-ratio'],valid?(m.contactRatio>0&&m.contactRatio<.001?'<0,1%':`${fmt(m.contactRatio*100)}%`):'—');set(r['limit-tick'],'d',`M${n(20+480*limit/scaleMax)} 381V397`);
    return true;
  }
  root.FoundationVisuals=Object.freeze({render,update,project,unproject,dragValue,layout,viewBox:Object.freeze({width:W,height:H})});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.FoundationVisuals;
})(typeof window==='undefined'?globalThis:window);
