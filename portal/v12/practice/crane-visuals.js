/* TE EN · crane chart. Source envelopes and table data come from CraneModel.
   A fixed SVG coordinate system keeps the gesture and all feedback together.
   update() changes only live attributes/text; it never replaces the SVG tree. */
(function (root) {
  'use strict';
  const color = Object.freeze({paper:'#f4f8f6',white:'#fff',ink:'#183643',muted:'#667d83',grid:'#dbe5df',major:'#c6d6cf',curve:'#a3b5ad',teal:'#087d76',good:'#2b8663',bad:'#be5c42',amber:'#db8b39',boom:'#ed9d40',boomEdge:'#af702b',glass:'#395c6b',steel:'#758b8a'});
  const cache = new WeakMap();
  const pathCache = new Map();
  const num = (v,fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
  const fixed = n => Number(n).toFixed(2).replace(/\.00$/,'');
  const format = (n,d=1) => Number(n).toLocaleString('ru-RU',{maximumFractionDigits:d});
  const escape = t => String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const attrs = o => Object.entries(o).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('');
  const el = (tag,key,a={},text) => '<'+tag+' data-key="'+key+'"'+attrs(a)+(text===undefined?'/>' : '>'+escape(text)+'</'+tag+'>');
  const M = () => root.CraneModel;

  function layout(opts={}) {
    if(opts._chartLayout)return opts;
    const width=Math.max(240,num(opts.width,640)),height=Math.max(180,num(opts.height,460));
    const compact=width<520;
    const top=compact?18:26,bottom=compact?37:46;
    // A chart has explicit numeric axes, so each axis can use the available space.
    // Equal metre scales squeezed a short mobile viewport into a narrow strip.
    const left=compact?8:24,rightMargin=compact?26:34;
    const scaleX=(width-left-rightMargin)/38;
    const scaleY=(height-top-bottom)/38;
    const scale=Math.min(scaleX,scaleY);
    const ox=left+8*scaleX,oy=height-bottom;
    return {_chartLayout:true,width,height,compact,top,bottom,scale,scaleX,scaleY,left,ox,oy,right:ox+30*scaleX,plotTop:oy-38*scaleY,font:compact?12:14,signature:[fixed(width),fixed(height)].join('x')};
  }
  function project(p,opts={}) {
    const a=layout(opts);
    const r=num(p.r,num(p.x,0)),h=num(p.h,num(p.y,0));
    return {x:a.ox+r*a.scaleX,y:a.oy-h*a.scaleY};
  }
  function unproject(x,y,opts={}) {
    const a=layout(opts);
    return {r:(x-a.ox)/a.scaleX,h:(a.oy-y)/a.scaleY};
  }
  function spectrum(m) {
    return Array.isArray(m.spectrum)?m.spectrum:[];
  }
  function envelope(length,r,rows) {
    if(M()&&typeof M().heightAt==='function') return M().heightAt(length,r);
    const sorted=rows||[],near=sorted.reduce((a,b)=>Math.abs(b.r-r)<Math.abs(a.r-r)?b:a,sorted[0]||{height:0});
    return num(near.height,0);
  }
  function curvePath(item,a) {
    if(!item||!item.rows||!item.rows.length)return '';
    const key=a.signature+':'+item.length;
    if(pathCache.has(key))return pathCache.get(key);
    const lo=item.rows[0].r,hi=item.rows[item.rows.length-1].r;
    const n=Math.max(16,Math.ceil((hi-lo)*4)),parts=[];
    for(let i=0;i<=n;i++){
      const r=lo+(hi-lo)*i/n,h=envelope(item.length,r,item.rows),p=project({r,h},a);
      if(Number.isFinite(h))parts.push((parts.length?'L':'M')+fixed(p.x)+' '+fixed(p.y));
    }
    const d=parts.join(' ');if(pathCache.size>48)pathCache.clear();pathCache.set(key,d);return d;
  }
  function rowHeight(item,row){return Number.isFinite(row.height)?row.height:envelope(item.length,row.r,item.rows);}
  function rectWorld(x,y,w,h,a) {
    const p=project({r:x,h:y+h},a);return{x:fixed(p.x),y:fixed(p.y),width:fixed(w*a.scale),height:fixed(h*a.scale)};
  }
  function sourceDotCapacity(row,m){return num(row.capacity,0)>=num(m.totalMass,0)-1e-9?color.good:color.bad;}
  function pill(key,x,y,w,h,text,background=color.ink,foreground=color.white,font=13){
    return '<g data-key="'+key+'" transform="translate('+fixed(x)+' '+fixed(y)+')" pointer-events="none">'+
      el('rect',key+'-bg',{x:0,y:0,width:w,height:h,rx:5,fill:background})+
      el('text',key+'-text',{x:w/2,y:h/2+font*.34,'text-anchor':'middle',fill:foreground,'font-size':font,'font-weight':500},text)+'</g>';
  }
  function craneCarrier(a){
    const s=Math.min(a.scaleX,a.scaleY*1.3),p=project({r:0,h:0},a);
    // Preserve the carrier's recognisable side profile; line up its boom pivot
    // with the plotted reconstruction even though the plot axes differ in scale.
    p.x-=3.25*(a.scaleX-s);p.y-=3.84*(a.scaleY-s);
    // Schematic side profile of a three-axle mobile crane, with the slew axis at r=0.
    let html='<g data-key="carrier" data-static-key="carrier-'+a.signature+'" transform="translate('+fixed(p.x)+' '+fixed(p.y)+') scale('+fixed(s)+')" stroke-linejoin="round" pointer-events="none">';
    html+=el('path','carrier-ground',{d:'M-8.1 0H3.2',stroke:color.ink,'stroke-width':.14});
    html+=el('path','carrier-chassis',{d:'M-7.8-.85H2.2v-.7H-5.4l-.7-.8h-1.7z',fill:color.ink});
    [-6.2,-2.9,-.7].forEach((x,i)=>{html+=el('circle','wheel-'+i,{cx:x,cy:-.62,r:.59,fill:'#263b42'});html+=el('circle','hub-'+i,{cx:x,cy:-.62,r:.31,fill:'#b7c5c0',stroke:color.ink,'stroke-width':.12});});
    html+=el('path','carrier-deck',{d:'M-7.8-1.15H2.2v-.55H-5.4v-.9H-7.8z',fill:'#e4ece7',stroke:color.ink,'stroke-width':.12});
    html+=el('path','road-cab',{d:'M-7.8-1.75v-1.5h1.75l.65 1.5z',fill:color.white,stroke:color.ink,'stroke-width':.12});
    html+=el('path','road-glass',{d:'M-7.48-2.95v.88h1.62l-.4-.88z',fill:color.glass});
    html+=el('path','counterweight',{d:'M-4.95-1.78h2.3v-.95h-2.3z',fill:color.steel,stroke:color.ink,'stroke-width':.12});
    html+=el('path','upperwork',{d:'M-2.8-1.78h3.5v-.92h-2l-.4-.65h-1.1z',fill:color.boom,stroke:color.boomEdge,'stroke-width':.12});
    html+=el('path','operator-cab',{d:'M-.45-2.7h1.9v-1.25H-.25z',fill:color.white,stroke:color.ink,'stroke-width':.12});
    html+=el('path','operator-glass',{d:'M-.1-2.86h1.25v-.8H.08z',fill:color.glass});
    [-5.05,1.75].forEach((x,i)=>{html+=el('path','outrigger-'+i,{d:'M'+x+'-1.5v1.23m-.48.1h.96',fill:'none',stroke:color.steel,'stroke-width':.23});});
    html+='</g>';return html;
  }
  function staticChart(m,a){
    const gridX=project({r:0,h:0},a).x,top=project({r:0,h:36},a).y;
    let g='<g data-key="chart-background" data-static-key="chart-'+a.signature+'" pointer-events="none">';
    g+=el('rect','chart-paper',{x:0,y:0,width:a.width,height:a.height,fill:color.paper});
    g+=el('rect','chart-grid-paper',{x:gridX,y:top,width:a.right-gridX,height:a.oy-top,fill:'#fbfcfb'});
    for(let r=0;r<=30;r+=2){const p=project({r,h:0},a);g+=el('path','gx-'+r,{d:'M'+fixed(p.x)+' '+fixed(top)+'V'+fixed(a.oy),stroke:r%4===0?color.major:color.grid,'stroke-width':r===0?1.2:.65});}
    for(let h=0;h<=36;h+=2){const p=project({r:0,h},a);g+=el('path','gy-'+h,{d:'M'+fixed(gridX)+' '+fixed(p.y)+'H'+fixed(a.right),stroke:h%4===0?color.major:color.grid,'stroke-width':h===0?1.4:.65});}
    for(let r=0;r<=28;r+=4){const p=project({r,h:0},a);g+=el('text','x-label-'+r,{x:fixed(p.x),y:fixed(a.oy+16),'text-anchor':'middle',fill:color.muted,'font-size':a.font},r);}
    for(let h=4;h<=36;h+=4){const p=project({r:30,h},a);g+=el('text','y-label-'+h,{x:fixed(p.x+8),y:fixed(p.y+4),'text-anchor':'start',fill:color.muted,'font-size':a.font},h);}
    g+=el('text','x-axis-title',{x:fixed((gridX+a.right)/2),y:fixed(a.height-8),'text-anchor':'middle',fill:color.muted,'font-size':a.font},'Вылет, м');
    g+=el('text','y-axis-title',{x:fixed(a.right+4),y:fixed(Math.max(15,top-10)),'text-anchor':'end',fill:color.muted,'font-size':a.font},'Высота, м');
    g+='</g>';
    const curves=spectrum(m);
    g+='<g data-key="source-envelopes" data-static-key="envelopes-'+a.signature+'-'+curves.map(x=>x.length).join('-')+'" pointer-events="none">';
    curves.forEach((item,i)=>{
      g+=el('path','curve-'+i,{d:curvePath(item,a),fill:'none',stroke:color.curve,'stroke-width':1.3,'stroke-dasharray':'3 4'});
      item.rows.forEach((row,j)=>{const p=project({r:row.r,h:rowHeight(item,row)},a);g+=el('circle','source-point-'+i+'-'+j,{cx:fixed(p.x),cy:fixed(p.y),r:2.25,fill:color.curve});});
    });
    g+='</g>'+craneCarrier(a);return g;
  }
  function selected(m){return spectrum(m).find(x=>Math.abs(x.length-num(m.boomLength,22))<.01)||{length:num(m.boomLength,22),rows:[]};}
  function liveState(m,a){
    const r=num(m.r,12),height=num(m.height,0),loadHeight=num(m.loadHeight,1.6),slingHeight=num(m.slingHeight,1.2);
    const maxHook=num(m.maxHookHeight,num(m.tipHeight,24)-3),tipHeight=num(m.tipHeight,maxHook+3),hookHeight=num(m.hookHeight,height+loadHeight+slingHeight);
    const drawnHookHeight=Math.min(hookHeight,tipHeight-.8);
    const tip=project({r,h:tipHeight},a),marker=project({r,h:maxHook},a),load=project({r,h:height+loadHeight/2},a),bottom=project({r,h:height},a),hook=project({r,h:drawnHookHeight},a);
    const pivot=project({r:-3.25,h:3.84},a),selectedCurve=selected(m),exact=!!m.exactRow;
    const fit=m.capacityFits!==false,geometryFits=m.geometryFits!==false;
    const tone=!geometryFits||m.hookFits===false||(exact&&!fit)?color.bad:color.teal;
    const loadWidth=Math.max(20,2.4*a.scaleX),loadPixelHeight=Math.max(10,loadHeight*a.scaleY);
    const rPillWidth=70,rX=Math.max(2,Math.min(a.width-rPillWidth-2,bottom.x-rPillWidth/2));
    const hPillWidth=65,hX=Math.max(2,a.right-hPillWidth),hY=Math.max(a.plotTop+2,Math.min(a.oy-25,bottom.y-12));
    const boomAngle=Math.atan2(tip.y-pivot.y,tip.x-pivot.x)*180/Math.PI,boomLength=Math.hypot(tip.x-pivot.x,tip.y-pivot.y);
    const near=m.nearestRow||{r,capacity:m.capacity},nearP=project({r:num(near.r,r),h:envelope(selectedCurve.length,num(near.r,r),selectedCurve.rows)},a);
    return{r,height,loadHeight,loadWidth,loadPixelHeight,maxHook,tipHeight,hookHeight,drawnHookHeight,tip,marker,load,bottom,hook,pivot,selectedCurve,exact,tone,fit,geometryFits,rX,hX,hY,rPillWidth,hPillWidth,boomAngle,boomLength,near,nearP};
  }
  function dynamicChart(m,a){
    const q=liveState(m,a),font=a.font;
    let g='<g data-key="live-chart">';
    g+=el('path','selected-curve',{d:curvePath(q.selectedCurve,a),fill:'none',stroke:color.teal,'stroke-width':2.2,'stroke-linecap':'round','pointer-events':'none'});
    for(let i=0;i<24;i++)g+=el('circle','selected-dot-'+i,{cx:0,cy:0,r:3.1,fill:color.teal,stroke:color.white,'stroke-width':1,display:'none','pointer-events':'none'});
    // Sparse value labels sit above the selected curve. Actual current readings live in the result panel.
    for(let i=0;i<8;i++)g+=el('text','capacity-label-'+i,{x:0,y:0,fill:color.muted,'font-size':font,'font-weight':500,stroke:color.paper,'stroke-width':5,'paint-order':'stroke','stroke-linejoin':'round','text-anchor':'middle',display:'none','pointer-events':'none'},'');
    spectrum(m).forEach((item,i)=>{
      const row=item.rows[0]||{r:3,height:0},p=project({r:row.r,h:rowHeight(item,row)},a);
      g+=pill('boom-label-'+i,a.ox-46,p.y-9,43,20,format(item.length)+' м',Math.abs(item.length-q.selectedCurve.length)<.01?color.teal:color.paper,Math.abs(item.length-q.selectedCurve.length)<.01?color.white:color.muted,font);
    });
    g+=el('path','radius-guide',{d:'',fill:'none',stroke:q.tone,'stroke-width':1,'stroke-dasharray':'4 4','pointer-events':'none'});
    g+=el('path','height-guide',{d:'',fill:'none',stroke:q.tone,'stroke-width':1,'stroke-dasharray':'4 4','pointer-events':'none'});
    g+=el('path','near-row-guide',{d:'',fill:'none',stroke:color.teal,'stroke-width':1.3,'stroke-dasharray':'3 3','pointer-events':'none'});
    g+=el('circle','near-row-marker',{cx:0,cy:0,r:6,fill:color.white,stroke:color.teal,'stroke-width':1.6,'pointer-events':'none'});
    g+='<g data-key="telescopic-boom" transform="translate('+fixed(q.pivot.x)+' '+fixed(q.pivot.y)+') rotate('+fixed(q.boomAngle)+')" pointer-events="none">';
    [0,1,2,3].forEach(i=>{g+=el('rect','boom-section-'+i,{x:0,y:-5,width:0,height:10,rx:1,fill:i%2?color.boom:'#f4ad58',stroke:color.boomEdge,'stroke-width':1});});
    g+=el('circle','boom-pin',{cx:0,cy:0,r:4.5,fill:color.ink,stroke:color.white,'stroke-width':1});
    g+='</g>';
    g+=el('path','rope',{d:'',fill:'none',stroke:color.ink,'stroke-width':1.5,'pointer-events':'none'});
    g+=el('path','slings',{d:'',fill:'none',stroke:color.steel,'stroke-width':1.4,'pointer-events':'none'});
    g+=el('rect','hook-block',{x:0,y:0,width:8,height:11,rx:2,fill:color.ink,'pointer-events':'none'});
    g+=el('path','hook',{d:'',fill:'none',stroke:color.ink,'stroke-width':2,'stroke-linecap':'round','pointer-events':'none'});
    g+='<g data-key="load-visual" pointer-events="none">'+el('rect','load-body',{x:0,y:0,width:q.loadWidth,height:q.loadPixelHeight,rx:2,fill:'#d7e9e3',stroke:q.tone,'stroke-width':1.6})+el('path','load-ribs',{d:'',fill:'none',stroke:q.tone,'stroke-opacity':.4,'stroke-width':1})+'</g>';
    // Readouts have opaque backgrounds. No line ever crosses their text.
    g+=pill('radius-pill',q.rX,a.oy+1,q.rPillWidth,20,'R '+format(q.r)+' м',color.ink,color.white,font);
    g+=pill('height-pill',q.hX,q.hY,q.hPillWidth,23,'H '+format(q.height)+' м',color.white,color.ink,font);
    g+=el('text','mass-label',{x:0,y:0,'font-size':font,fill:color.ink,stroke:color.paper,'stroke-width':5,'paint-order':'stroke','font-weight':500,'pointer-events':'none'},format(m.totalMass,2)+' т');
    g+='<g data-key="tip-handle" data-crane-drag="tip" role="slider" tabindex="0" aria-label="Стрела: меняйте вылет и длину перетаскиванием точки" aria-valuemin="3" aria-valuemax="28" aria-valuenow="'+q.r+'" style="cursor:grab;touch-action:none;outline:none">'+
      el('circle','tip-hit',{cx:q.marker.x,cy:q.marker.y,r:24,fill:color.white,'fill-opacity':0})+
      el('circle','tip-halo',{cx:q.marker.x,cy:q.marker.y,r:12,fill:color.white,stroke:color.white,'stroke-width':4})+
      el('circle','tip-ring',{cx:q.marker.x,cy:q.marker.y,r:10,fill:color.white,stroke:q.tone,'stroke-width':2.7})+
      el('circle','tip-dot',{cx:q.marker.x,cy:q.marker.y,r:3.6,fill:q.tone})+'</g>';
    g+='<g data-key="load-handle" data-crane-drag="load" role="slider" tabindex="0" aria-label="Груз: влево и вправо меняйте вылет, вверх и вниз — высоту низа груза" aria-valuemin="0" aria-valuemax="'+fixed(Math.max(0,q.maxHook-q.loadHeight-num(m.slingHeight,1.2)))+'" aria-valuenow="'+q.height+'" style="cursor:grab;touch-action:none;outline:none">'+
      el('rect','load-hit',{x:q.load.x-24,y:q.load.y-24,width:48,height:48,rx:6,fill:color.white,'fill-opacity':0})+
      el('path','load-grip',{d:'',stroke:q.tone,'stroke-width':1.6,'stroke-linecap':'round',fill:'none','pointer-events':'none'})+'</g>';
    g+='</g>';return g;
  }
  function render(m,opts={}){
    const a=layout(opts);
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+fixed(a.width)+' '+fixed(a.height)+'" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Грузовысотная диаграмма Liebherr LTM 1050-3.1" class="crane-scene crane-chart" data-layout="'+a.signature+'" style="display:block;overflow:hidden;background:'+color.paper+';font-family:IBM Plex Sans,Arial,sans-serif;isolation:isolate">'+staticChart(m,a)+dynamicChart(m,a)+'</svg>';
    // render() is used only to mount. update() fills the live geometry after mounting.
    return svg;
  }
  function update(svg,m,opts={}){
    const a=layout(opts);if(!svg||svg.getAttribute('data-layout')!==a.signature)return false;
    let refs=cache.get(svg);if(!refs){refs={};svg.querySelectorAll('[data-key]').forEach(n=>{refs[n.getAttribute('data-key')]=n;});cache.set(svg,refs);}
    function set(key,at,text){const e=refs[key];if(!e)return;for(const[k,v]of Object.entries(at||{})){const s=String(v);if(e.getAttribute(k)!==s)e.setAttribute(k,s);}if(text!==undefined&&e.textContent!==String(text))e.textContent=String(text);}
    const q=liveState(m,a),x=q.load.x,y=q.load.y,w=q.loadWidth,h=q.loadPixelHeight;
    set('selected-curve',{d:curvePath(q.selectedCurve,a)});
    const rows=q.selectedCurve.rows;
    for(let i=0;i<24;i++){
      const row=rows[i];if(!row){set('selected-dot-'+i,{display:'none'});continue;}
      const p=project({r:row.r,h:rowHeight(q.selectedCurve,row)},a);
      set('selected-dot-'+i,{display:'',cx:fixed(p.x),cy:fixed(p.y),fill:sourceDotCapacity(row,m)});
    }
    const labels=[];
    // Keep labels apart in screen space, not merely every nth table row.
    rows.forEach(row=>{
      const p=project({r:row.r,h:rowHeight(q.selectedCurve,row)},a);
      if(Math.abs(row.r-q.r)<2.2||Math.hypot(p.x-q.load.x,p.y-q.load.y)<40)return;
      if(p.y<a.plotTop+12||p.x<a.ox+12)return;
      const last=labels[labels.length-1];
      if(last){const at=project({r:last.r,h:rowHeight(q.selectedCurve,last)},a);if(Math.hypot(p.x-at.x,p.y-at.y)<(a.compact?47:58))return;}
      if(labels.length<(a.compact?3:6))labels.push(row);
    });
    for(let i=0;i<8;i++){
      const row=labels[i];if(!row){set('capacity-label-'+i,{display:'none'});continue;}
      const p=project({r:row.r,h:rowHeight(q.selectedCurve,row)},a);
      set('capacity-label-'+i,{display:'',x:fixed(p.x),y:fixed(p.y-8),fill:sourceDotCapacity(row,m)},format(row.capacity,1));
    }
    spectrum(m).forEach((item,i)=>{
      const active=Math.abs(item.length-q.selectedCurve.length)<.01;
      set('boom-label-'+i+'-bg',{fill:active?color.teal:color.paper});set('boom-label-'+i+'-text',{fill:active?color.white:color.muted});
    });
    set('radius-guide',{d:'M'+fixed(q.marker.x)+' '+fixed(q.marker.y)+'V'+fixed(a.oy),stroke:q.tone});
    set('height-guide',{d:'M'+fixed(x+w/2+3)+' '+fixed(q.bottom.y)+'H'+fixed(a.right),stroke:q.tone});
    set('near-row-guide',{d:'M'+fixed(q.marker.x)+' '+fixed(q.marker.y)+'L'+fixed(q.nearP.x)+' '+fixed(q.nearP.y),display:q.exact?'none':''});
    set('near-row-marker',{cx:fixed(q.nearP.x),cy:fixed(q.nearP.y),display:q.exact?'none':''});
    set('telescopic-boom',{transform:'translate('+fixed(q.pivot.x)+' '+fixed(q.pivot.y)+') rotate('+fixed(q.boomAngle)+')'});
    [0,1,2,3].forEach(i=>{const start=[0,.29,.54,.78][i],end=[.36,.62,.86,1][i],thick=[Math.max(7,a.scale*.95),Math.max(6,a.scale*.77),Math.max(5,a.scale*.60),Math.max(4,a.scale*.44)][i];set('boom-section-'+i,{x:fixed(start*q.boomLength),y:fixed(-thick/2),width:fixed((end-start)*q.boomLength),height:fixed(thick)});});
    set('rope',{d:'M'+fixed(q.tip.x)+' '+fixed(q.tip.y)+'V'+fixed(q.hook.y-4)});
    const bodyTop=y-h/2;
    set('slings',{d:'M'+fixed(x-w*.38)+' '+fixed(bodyTop)+'L'+fixed(q.hook.x)+' '+fixed(q.hook.y+7)+'L'+fixed(x+w*.38)+' '+fixed(bodyTop),display:q.height+q.loadHeight<q.drawnHookHeight-.2?'':'none','stroke-dasharray':q.geometryFits?'':'3 3'});
    set('hook-block',{x:fixed(q.hook.x-4),y:fixed(q.hook.y-5)});
    set('hook',{d:'M'+fixed(q.hook.x)+' '+fixed(q.hook.y+5)+'v2q0 4 4 2'});
    set('load-body',{x:fixed(x-w/2),y:fixed(bodyTop),width:fixed(w),height:fixed(h),stroke:q.tone,fill:q.exact&&!q.fit?'#f2dcd2':'#d7e9e3','stroke-dasharray':q.geometryFits?'':'3 3','fill-opacity':q.geometryFits?1:.55});
    set('load-ribs',{d:'M'+fixed(x-w*.22)+' '+fixed(bodyTop+2)+'V'+fixed(y+h/2-2)+'M'+fixed(x+w*.22)+' '+fixed(bodyTop+2)+'V'+fixed(y+h/2-2),stroke:q.tone});
    set('radius-pill',{transform:'translate('+fixed(q.rX)+' '+fixed(a.oy+1)+')'});set('radius-pill-text',{},'R '+format(q.r)+' м');
    set('height-pill',{transform:'translate('+fixed(q.hX)+' '+fixed(q.hY)+')'});set('height-pill-text',{},'H '+format(q.height)+' м');
    const massRight=x+w/2+8,massLeft=massRight+68>q.hX-4;
    set('mass-label',{x:fixed(massLeft?x-w/2-8:massRight),y:fixed(y+4),'text-anchor':massLeft?'end':'start'},format(m.totalMass,2)+' т');
    ['tip-hit','tip-halo','tip-ring','tip-dot'].forEach(key=>set(key,{cx:fixed(q.marker.x),cy:fixed(q.marker.y)}));
    set('tip-ring',{stroke:q.tone});set('tip-dot',{fill:q.tone});
    set('tip-handle',{'aria-valuenow':q.r,'aria-valuetext':'Вылет '+format(q.r)+' м, стрела '+format(q.selectedCurve.length)+' м'});
    set('load-hit',{x:fixed(x-24),y:fixed(y-24)});
    const gripY=y+h/2+4;
    set('load-grip',{d:'M'+fixed(x-5)+' '+fixed(gripY)+'h10M'+fixed(x-3)+' '+fixed(gripY+3)+'h6',stroke:q.tone});
    set('load-handle',{'aria-valuenow':q.height,'aria-valuemax':fixed(Math.max(0,q.maxHook-q.loadHeight-num(m.slingHeight,1.2))),'aria-valuetext':'Низ груза '+format(q.height)+' м, вылет '+format(q.r)+' м'});
    return true;
  }
  const api=Object.freeze({render,update,layout,project,unproject});
  root.CraneVisuals=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
