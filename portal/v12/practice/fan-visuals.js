/* TE EN V5 · two-branch ventilation. Mounted SVG, persistent flow animations. */
(function(root){
  'use strict';
  const NS='http://www.w3.org/2000/svg', cache=new WeakMap();
  const geometry=Object.freeze({width:520,height:400,cx:108,cy:190,radius:80,left:256,right:452,damperAY:164,damperBY:350});
  const formats=new Map();
  const fmt=(n,d=0)=>{if(!formats.has(d))formats.set(d,new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d}));return formats.get(d).format(Number.isFinite(n)?n:0);};
  const powerLabel=m=>`${!m.powerOK&&fmt(m.power,2)===fmt(m.powerLimit,2)?'>'+fmt(m.powerLimit,2):fmt(m.power,2)} кВт`;
  const set=(n,a,v)=>{if(!n)return;v=String(v);if(n.getAttribute(a)!==v)n.setAttribute(a,v);};
  const text=(n,v)=>{if(n&&n.textContent!==String(v))n.textContent=String(v);};
  const point=(angle,r=80)=>({x:108+r*Math.cos(angle*Math.PI/180),y:190+r*Math.sin(angle*Math.PI/180)});
  const arc=(start,end,r=80)=>{const a=point(start,r),b=point(end,r);return `M${a.x.toFixed(3)} ${a.y.toFixed(3)}A${r} ${r} 0 ${end-start>180?1:0} 1 ${b.x.toFixed(3)} ${b.y.toFixed(3)}`;};
  const pathMain='M0 190H220',pathA='M220 190V129Q220 107 242 107H485',pathB='M220 190V264Q220 286 242 286H485';
  function screw(x,y){return `<g transform="translate(${x} ${y})"><circle r="5" fill="url(#fan-screw)" stroke="#9aafb8"/><path d="M-2.8 0H2.8" stroke="#667e8a" stroke-width="1.4"/></g>`;}
  function flange(x,y){return `<g transform="translate(${x} ${y})"><rect x="-6" y="-28" width="12" height="56" rx="3" fill="url(#fan-metal)" stroke="#a6b9c0"/><path d="M-3-24V24M3-24V24" stroke="#fff" stroke-opacity=".8"/>${screw(0,-22)}${screw(0,22)}</g>`;}
  function outlet(y){return `<g transform="translate(483 ${y})"><rect x="-13" y="-31" width="34" height="62" rx="6" fill="url(#fan-metal)" stroke="#9eb2bb"/><rect x="-8" y="-26" width="24" height="52" rx="3" fill="#bdcdd1"/>${Array.from({length:6},(_,i)=>`<path d="M-7 ${-21+i*8}H15" stroke="#f7faf9" stroke-width="4"/><path d="M-7 ${-18+i*8}H15" stroke="#91a9b3" stroke-width="1.5"/>`).join('')}</g>`;}
  function damper(id,y,railY,value=100){const thumbX=256+(value-5)/95*196;return `<g class="fan-damper-assembly">
    ${flange(305,y)}${flange(357,y)}
    <g data-key="blade-${id}" transform="rotate(${(1-value/100)*85} 331 ${y})"><path d="M307 ${y}H355" stroke="#2b5363" stroke-width="7" stroke-linecap="round"/><path d="M309 ${y-1.8}H353" stroke="#6e939b" stroke-width="2" stroke-linecap="round"/></g>
    <circle cx="331" cy="${y}" r="5.5" fill="#d7e3e5" stroke="#163d4d" stroke-width="2"/>
    <g data-key="control-${id}" class="scene-action fan-damper-control" data-drag="damper${id}" data-left="256" data-right="452" data-min="5" data-max="100" role="slider" tabindex="0" aria-label="Открытие заслонки ${id}" aria-valuemin="5" aria-valuemax="100" aria-valuenow="${value}" aria-valuetext="${value} процентов">
      <rect class="fan-rail-hit" x="242" y="${railY-41}" width="224" height="82" rx="18" fill="transparent"/>
      <path d="M256 ${railY}H452" class="fan-rail-track"/>
      <path data-key="rail-${id}" d="M256 ${railY}H${thumbX}" class="fan-rail-fill"/>
      <g data-key="thumb-${id}" transform="translate(${thumbX} ${railY})" class="fan-rail-thumb"><circle r="21" fill="#dbece8"/><circle r="14" fill="#006b65" stroke="#fff" stroke-width="3"/><path d="M-3.5-4V4M3.5-4V4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>
      <text x="256" y="${railY+30}" class="fan-control-label">Открытие</text><text data-key="opening-${id}" x="452" y="${railY+30}" text-anchor="end" class="fan-opening">${value}%</text>
    </g>
  </g>`;}
  function keyed(markup){let i=0;return markup.replace(/<([a-zA-Z][\w:-]*)(\s[^<>]*?)?(\/?)>/g,(all,tag,attrs='',close)=>/\bdata-key=/.test(attrs)?all:`<${tag}${attrs} data-key="fan-auto-${++i}"${close}>`);}
  function render(m,opts={}){
    const angle=135+(m.speed-60)/60*270,thumb=point(angle);
    const markup=`<svg xmlns="${NS}" viewBox="0 0 520 400" class="fan-network" data-scene-kind="fan" data-fan-version="5" data-motion-paused="false" role="group" aria-label="Вентилятор и две параллельные ветки. Вращайте кольцо и двигайте заслонки.">
      <defs>
        <linearGradient id="fan-metal" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#b6c6cd"/><stop offset=".28" stop-color="#f6faf9"/><stop offset=".6" stop-color="#dbe5e7"/><stop offset="1" stop-color="#a6bbc4"/></linearGradient>
        <linearGradient id="fan-housing" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".52" stop-color="#f2f7f6"/><stop offset="1" stop-color="#c9d9de"/></linearGradient>
        <linearGradient id="fan-blade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3a697a"/><stop offset=".5" stop-color="#1b485c"/><stop offset="1" stop-color="#0c3043"/></linearGradient>
        <linearGradient id="fan-screw" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#8fa6b1"/></linearGradient>
        <radialGradient id="fan-well"><stop stop-color="#bdd1d5"/><stop offset="1" stop-color="#e1ecec"/></radialGradient>
      </defs>
      <g class="fan-ducts" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#b7c9ce" stroke-width="54"><path d="${pathMain}"/><path d="${pathA}"/><path d="${pathB}"/></g>
        <g stroke="#e7efef" stroke-width="48"><path d="${pathMain}"/><path d="${pathA}"/><path d="${pathB}"/></g>
        <g stroke="#f5faf9" stroke-width="29"><path d="${pathMain}"/><path d="${pathA}"/><path d="${pathB}"/></g>
        <path data-key="flow-main" class="fan-flow fan-flow-main" d="${pathMain}"/>
        <path data-key="flow-A" class="fan-flow" d="${pathA}"/>
        <path data-key="flow-B" class="fan-flow" d="${pathB}"/>
      </g>
      ${flange(13,190)}${outlet(107)}${outlet(286)}
      <g data-key="extra-resistance" class="fan-extra-resistance" opacity="${m.addedResistanceB>0?1:0}" aria-hidden="${m.addedResistanceB>0?'false':'true'}"><rect x="391" y="260" width="48" height="52" rx="5" fill="#e7eef0" stroke="#91a9b4"/><path d="M400 265V307M409 265V307M418 265V307M427 265V307" stroke="#829ca8" stroke-width="2.6"/><path d="M393 268H436M393 304H436" stroke="#f8fbfa" stroke-width="3"/><text x="415" y="322" text-anchor="middle" class="fan-resistance-label">+R</text></g>
      <g class="fan-branch-heading" data-key="status-A" data-ok="${m.aOK}"><circle cx="248" cy="25" r="4.5" class="fan-status-dot"/><text x="262" y="31" class="fan-branch-name">Ветка A</text><text data-key="target-A" x="498" y="31" text-anchor="end" class="fan-target">цель ${fmt(m.targetA)}</text><text data-key="flow-value-A" x="243" y="69" class="fan-flow-value">${fmt(m.qA)}</text><text x="403" y="69" class="fan-flow-unit">м³/ч</text></g>
      <g class="fan-branch-heading" data-key="status-B" data-ok="${m.bOK}"><circle cx="248" cy="207" r="4.5" class="fan-status-dot"/><text x="262" y="213" class="fan-branch-name">Ветка B</text><text data-key="target-B" x="498" y="213" text-anchor="end" class="fan-target">цель ${fmt(m.targetB)}</text><text data-key="flow-value-B" x="243" y="248" class="fan-flow-value">${fmt(m.qB)}</text><text x="403" y="248" class="fan-flow-unit">м³/ч</text></g>
      <rect x="39" y="122" width="140" height="140" rx="24" fill="#8da7b3" opacity=".16"/>
      <rect x="38" y="120" width="140" height="140" rx="24" fill="url(#fan-housing)" stroke="#a9bec6" stroke-width="1.5"/>
      ${screw(49,131)}${screw(167,131)}${screw(49,249)}${screw(167,249)}
      <circle cx="108" cy="190" r="59" fill="url(#fan-well)" stroke="#94adb7" stroke-width="2"/>
      <circle cx="108" cy="190" r="54" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2"/>
      <g data-key="fan-rotor" data-animation-owned="true" data-cx="108" data-cy="190" class="fan-rotor">
        ${Array.from({length:6},(_,i)=>`<path d="M104 181C79 174 80 152 101 148C120 146 124 162 113 181Z" transform="rotate(${i*60} 108 190)" fill="url(#fan-blade)" stroke="#1b4153" stroke-width=".8"/>`).join('')}
        <path d="M101 150C110 148 115 151 118 157" fill="none" stroke="#d99c66" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="fan-grille" fill="none" stroke="#6c8a96" stroke-opacity=".4" stroke-width="1"><circle cx="108" cy="190" r="44"/><circle cx="108" cy="190" r="31"/><path d="M51 190H165M108 133V247"/></g>
      <circle cx="108" cy="190" r="16" fill="url(#fan-metal)" stroke="#6e8996" stroke-width="2"/>
      <circle cx="108" cy="190" r="7" fill="#264d60"/><circle cx="106" cy="187" r="2" fill="#8faeba"/>
      <text x="108" y="79" text-anchor="middle" class="fan-name">Вентилятор</text>
      <g data-key="speed-control" class="scene-action fan-speed-control" data-drag="fan-speed" data-cx="108" data-cy="190" data-min="60" data-max="120" role="slider" tabindex="0" aria-label="Частота вращения вентилятора" aria-valuemin="60" aria-valuemax="120" aria-valuenow="${m.speed}" aria-valuetext="${m.speed} процентов">
        <circle cx="108" cy="190" r="80" fill="none" stroke="transparent" stroke-width="44" vector-effect="non-scaling-stroke" class="fan-ring-hit"/>
        <path d="${arc(135,405)}" fill="none" stroke="#d9e6e4" stroke-width="11" stroke-linecap="round"/>
        ${Array.from({length:7},(_,i)=>{const a=point(135+i*45,94),b=point(135+i*45,99);return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#afc5c7" stroke-width="2" stroke-linecap="round"/>`;}).join('')}
        <path data-key="speed-arc" d="${arc(135,Math.max(135.001,angle))}" fill="none" stroke="#00776d" stroke-width="11" stroke-linecap="round"/>
        <g data-key="speed-thumb" transform="translate(${thumb.x} ${thumb.y})" class="fan-speed-thumb"><circle r="12.5" fill="#fff" stroke="#006b65" stroke-width="3"/><circle r="4" fill="#006b65"/></g>
      </g>
      <text x="47" y="286" text-anchor="middle" class="fan-scale">60</text><text x="170" y="286" text-anchor="middle" class="fan-scale">120%</text>
      <text data-key="speed-value" x="108" y="324" text-anchor="middle" class="fan-speed-value">${m.speed}<tspan class="fan-speed-unit">%</tspan></text>
      <text x="108" y="348" text-anchor="middle" class="fan-control-label">частоты вращения</text>
      <g class="fan-power-badge"><rect x="25" y="18" width="166" height="34" rx="17" fill="#e8eeed"/><path d="m47 25-5 10h6l-3 9 10-12h-7l3-7" fill="#5d7a85"/><text data-key="power-value" x="119" y="41" text-anchor="middle" class="fan-power-value" data-ok="${m.powerOK}">${powerLabel(m)}</text></g>
      ${damper('A',107,164,m.damperA)}${damper('B',286,350,m.damperB)}
    </svg>`;
    return keyed(markup);
  }
  function get(svg){
    if(cache.has(svg))return cache.get(svg);
    const nodes=Object.fromEntries(Array.from(svg.querySelectorAll('[data-key]'),n=>[n.dataset.key,n]));
    const flows=['main','A','B'].map((id,index)=>{
      const n=nodes[`flow-${id}`];let animation=null;
      if(n&&typeof n.animate==='function'){
        animation=n.animate([{strokeDashoffset:'0'},{strokeDashoffset:'-108'}],{duration:2400,iterations:Infinity,easing:'linear'});
        animation.currentTime=index*370;
      }
      return {id,node:n,animation};
    });
    const c={nodes,flows,paused:false};cache.set(svg,c);return c;
  }
  function motionPaused(paused){return !!paused||!!root.document?.hidden||!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
  function setMotion(svg,paused=false){
    if(!svg||svg.dataset.fanVersion!=='5')return;
    const c=get(svg);c.paused=motionPaused(paused);set(svg,'data-motion-paused',c.paused);
    c.flows.forEach(({animation})=>{if(!animation)return;if(c.paused&&animation.playState!=='paused')animation.pause();else if(!c.paused&&animation.playState==='paused')animation.play();});
  }
  function update(svg,m,opts={}){
    if(!svg||svg.dataset.fanVersion!=='5')return false;
    const c=get(svg),n=c.nodes,angle=135+(m.speed-60)/60*270,p=point(angle);
    set(n['speed-arc'],'d',arc(135,Math.max(135.001,angle)));
    set(n['speed-thumb'],'transform',`translate(${p.x.toFixed(3)} ${p.y.toFixed(3)})`);
    const speed=n['speed-value'];if(speed&&speed.firstChild&&speed.firstChild.nodeValue!==String(m.speed))speed.firstChild.nodeValue=String(m.speed);
    set(n['speed-control'],'aria-valuenow',m.speed);set(n['speed-control'],'aria-valuetext',`${m.speed} процентов`);
    text(n['power-value'],powerLabel(m));set(n['power-value'],'data-ok',m.powerOK);
    ['A','B'].forEach(id=>{
      const value=m[`damper${id}`],y=id==='A'?164:350,ductY=id==='A'?107:286,x=256+(value-5)/95*196;
      set(n[`blade-${id}`],'transform',`rotate(${((1-value/100)*85).toFixed(2)} 331 ${ductY})`);
      set(n[`thumb-${id}`],'transform',`translate(${x.toFixed(3)} ${y})`);
      set(n[`rail-${id}`],'d',`M256 ${y}H${x.toFixed(3)}`);
      text(n[`opening-${id}`],`${value}%`);set(n[`control-${id}`],'aria-valuenow',value);set(n[`control-${id}`],'aria-valuetext',`${value} процентов`);
      text(n[`flow-value-${id}`],fmt(m[`q${id}`]));text(n[`target-${id}`],`цель ${fmt(m[`target${id}`])}`);
      set(n[`status-${id}`],'data-ok',m[`${id.toLowerCase()}OK`]);
    });
    set(n['extra-resistance'],'opacity',m.addedResistanceB>0?1:0);
    set(n['extra-resistance'],'aria-hidden',m.addedResistanceB>0?'false':'true');
    c.flows.forEach(({id,node,animation})=>{
      const rate=Math.max(.08,(id==='main'?m.totalQ/8000:m[`q${id}`]/4000));
      if(animation){if(typeof animation.updatePlaybackRate==='function')animation.updatePlaybackRate(rate);else animation.playbackRate=rate;}
      set(node,'stroke-width',(3.2+Math.min(rate,2)*1.2).toFixed(2));
    });
    setMotion(svg,opts.paused??c.paused);return true;
  }
  const api=Object.freeze({render,update,setMotion,geometry});root.FanVisuals=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
