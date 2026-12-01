/* TE EN Practice V5 · permanently mounted SVG electrical panel.
   Diagram topology: L,N -> QS1 (2P); L -> QF1 (1P) -> load;
   N returns through QS1; PE bonds only the load enclosure.
   A bridge where the brown jumper crosses N denotes NO junction. */
(function(root){
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const cached=new WeakMap();
  const formats=new Map();
  const fmt=(n,d=0)=>{if(!formats.has(d))formats.set(d,new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d}));return formats.get(d).format(Number.isFinite(n)?n:0);};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const set=(n,a,v)=>{v=String(v);if(n.getAttribute(a)!==v)n.setAttribute(a,v);};
  const text=(n,v)=>{v=String(v);if(n.textContent!==v)n.textContent=v;};
  const paths={
    'phase-in':'M96 49V84',
    'neutral-in':'M144 49V84',
    'neutral-out':'M144 292V354Q144 368 158 368H220',
    'phase-link':'M96 292V296Q96 310 110 310H130C132 310 134 299 144 299S156 310 158 310H232Q246 310 246 296V68Q246 54 260 54H360Q374 54 374 68V84',
    'phase-out':'M374 292V338',
    'fault-shunt':'M374 338V326H208V368H220'
  };
  function wire(name,color,extra=''){
    const p=paths[name];
    return `<g data-key="wire-${name}" class="electrical-wire ${extra}"><path d="${p}" class="wire-shadow"/><path d="${p}" class="wire-core ${color}"/><path d="${p}" class="wire-shine"/><path d="${p}" class="electrical-flow ${color==='wire-blue'?'flow-return':''}"/></g>`;
  }
  function screw(x,y){return `<g transform="translate(${x} ${y})"><rect x="-12" y="-10" width="24" height="20" rx="4" fill="url(#el-terminal)" stroke="#9cabaf"/><circle r="7.3" fill="url(#el-screw)" stroke="#7c8b91" stroke-width="1.2"/><path d="m-4.5 0 9 0M0-4.5V4.5" stroke="#60737b" stroke-width="1.5"/></g>`;}
  function body(x,w){return `<g><path d="M${x+6} 88H${x+w+4}V284Q${x+w+4} 294 ${x+w-7} 294H${x+10}Q${x+2} 294 ${x+2} 285V97Z" fill="#b8c6cb"/><rect x="${x}" y="80" width="${w}" height="210" rx="13" fill="url(#el-plastic)" stroke="#aebec3" stroke-width="1.5"/><rect x="${x+5}" y="85" width="${w-10}" height="199" rx="9" fill="none" stroke="#fff" stroke-width="2"/><path d="M${x+10} 101H${x+w-10}M${x+10} 276H${x+w-10}" stroke="#d5dfe2" stroke-width="2"/><path d="M${x+9} 82V288M${x+w-9} 82V288" stroke="#fff" stroke-opacity=".72"/><path d="M${x+18} 292V299H${x+38}V292M${x+w-38} 292V299H${x+w-18}V292" fill="#b8c6c9" stroke="#93a5ac"/></g>`;}
  function keyed(markup){let i=0;return markup.replace(/<([a-zA-Z][\w:-]*)(\s[^<>]*?)?(\/?)>/g,(all,tag,attributes='',close)=>{if(/\bdata-key=/.test(attributes))return all;return `<${tag}${attributes} data-key="el-auto-${++i}"${close}>`;});}
  function render(m,sim,opts={}){
    const markup=`<svg xmlns="${NS}" viewBox="0 0 520 430" class="electrical-board" data-scene-kind="electrical" data-phase="off" data-mains="false" data-flow="false" data-fault="false" data-spark="false" role="group" aria-label="Электрическая цепь: ввод, двухполюсный рубильник, автомат и нагрузка">
      <defs>
        <linearGradient id="el-plastic" x1="0" y1="0" x2="1" y2=".85"><stop stop-color="#ffffff"/><stop offset=".62" stop-color="#f8faf9"/><stop offset="1" stop-color="#dbe4e7"/></linearGradient>
        <linearGradient id="el-metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e4eaec"/><stop offset=".28" stop-color="#fafcfc"/><stop offset=".3" stop-color="#aebec4"/><stop offset=".55" stop-color="#cbd7db"/><stop offset=".9" stop-color="#e0e7e9"/><stop offset="1" stop-color="#96a9b2"/></linearGradient>
        <linearGradient id="el-screw" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7fbfc"/><stop offset=".48" stop-color="#b5c3c9"/><stop offset="1" stop-color="#84969f"/></linearGradient>
        <linearGradient id="el-terminal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d5dedf"/><stop offset="1" stop-color="#acbcbf"/></linearGradient>
        <linearGradient id="el-black" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#425664"/><stop offset=".28" stop-color="#253e4b"/><stop offset="1" stop-color="#102b3b"/></linearGradient>
        <linearGradient id="el-knob" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d99563"/><stop offset=".3" stop-color="#bd6b3f"/><stop offset="1" stop-color="#965136"/></linearGradient>
        <radialGradient id="el-load-glow"><stop stop-color="#ffce78" stop-opacity=".95"/><stop offset=".55" stop-color="#e6a24b" stop-opacity=".5"/><stop offset="1" stop-color="#e6a24b" stop-opacity="0"/></radialGradient>
        <pattern id="el-pe" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="18" height="18" fill="#5a8b50"/><rect width="9" height="18" fill="#e8cf5c"/></pattern>
      </defs>
      <rect x="10" y="38" width="498" height="367" rx="19" fill="#edf2f3" stroke="#d9e3e6"/>
      <rect x="16" y="44" width="486" height="355" rx="15" fill="none" stroke="#fff" stroke-opacity=".84"/>
      <text x="28" y="25" class="el-input-label">Ввод · 230 В</text>
      <g class="el-live-indicator"><circle cx="212" cy="17" r="4.5"/><text x="225" y="24">под напряжением</text></g>
      <path d="M475 49V354Q475 368 460 368" stroke="#e4e9e4" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M475 49V354Q475 368 460 368" stroke="url(#el-pe)" stroke-width="8" fill="none" stroke-linecap="round"/>
      <g class="el-input-terminal"><circle cx="96" cy="49" r="6" fill="#8d5a3b"/><text x="77" y="65" fill="#79513a">L</text><circle cx="144" cy="49" r="6" fill="#317da9"/><text x="158" y="65" fill="#317da9">N</text><circle cx="475" cy="49" r="6" fill="#63934e"/><text x="444" y="66" fill="#4a7645">PE</text></g>
      <g class="el-rail"><rect x="29" y="200" width="450" height="36" rx="3" fill="url(#el-metal)" stroke="#aabac1"/><path d="M34 207H474M34 227H474" stroke="#fff" stroke-opacity=".78"/><rect x="207" y="211" width="22" height="9" rx="4.5" fill="#91a3ac"/><rect x="446" y="211" width="22" height="9" rx="4.5" fill="#91a3ac"/></g>
      <path data-key="cable-heat" d="${paths['phase-out']} M144 292V354Q144 368 158 368H220" class="el-cable-heat"/>
      ${wire('neutral-in','wire-blue')}${wire('neutral-out','wire-blue','wire-cable')}
      ${wire('phase-in','wire-brown')}${wire('phase-link','wire-brown','wire-after-main')}${wire('phase-out','wire-brown','wire-cable')}
      ${body(44,148)}${body(286,174)}
      ${screw(96,86)}${screw(144,86)}${screw(96,290)}${screw(144,290)}${screw(374,86)}${screw(374,290)}
      <path d="M118 89V98M118 272V283" stroke="#cad6da" stroke-width="1.5"/>
      <text x="61" y="122" class="el-device-name">QS1</text><text x="153" y="121" class="el-device-small">2P</text>
      <text x="303" y="122" class="el-device-name">QF1</text><text x="418" y="121" class="el-device-small">1P</text>
      <g data-key="main-control" data-electrical-action="main" class="el-action" tabindex="0" role="button" aria-label="Включить рубильник" aria-pressed="false">
        <rect x="48" y="130" width="140" height="146" rx="11" fill="transparent"/>
        <circle cx="118" cy="193" r="47" fill="#e5ecee" stroke="#bbcbd0"/>
        <circle cx="118" cy="193" r="40" fill="#dbe4e6" stroke="#fff" stroke-width="2"/>
        <path d="M84 167A42 42 0 0 1 152 167" fill="none" stroke="#97aeb8" stroke-width="2"/>
        <text x="118" y="151" class="el-switch-code">I</text><text x="169" y="199" class="el-switch-code">0</text>
        <g data-key="main-handle" class="el-main-handle"><rect x="76" y="182" width="87" height="28" rx="9" fill="#9aa9ad" opacity=".45"/><rect x="75" y="177" width="86" height="29" rx="9" fill="url(#el-knob)" stroke="#8d4d32"/><path d="M84 181H152" stroke="#efba89" stroke-width="2" stroke-linecap="round"/><path d="M92 186V199M100 186V199M108 186V199M116 186V199M124 186V199M132 186V199M140 186V199" stroke="#85472f" stroke-opacity=".4"/><circle cx="118" cy="191" r="4" fill="#cb8b5d"/></g>
        <text data-key="main-state" x="118" y="263" class="el-main-state">ВЫКЛ</text>
        <rect x="48" y="130" width="140" height="146" rx="11" class="el-focus-outline"/>
      </g>
      <path d="M374 133V199" stroke="#d2dce0"/>
      <g data-key="nominal-control" data-cycle-field="inA" class="el-action el-marking" tabindex="0" role="button" aria-label="Изменить номинальный ток">
        <rect x="294" y="128" width="80" height="76" rx="6" fill="#ffffff" fill-opacity=".52"/>
        <text x="334" y="150" class="el-device-small">Iₙ</text><text data-key="nominal-value" x="334" y="183" class="el-nominal">16 А</text>
        <rect x="294" y="128" width="80" height="76" rx="6" class="el-focus-outline"/>
      </g>
      <g data-key="capacity-control" data-cycle-field="icn" class="el-action el-marking" tabindex="0" role="button" aria-label="Изменить отключающую способность">
        <rect x="376" y="128" width="77" height="76" rx="6" fill="#ffffff" fill-opacity=".52"/>
        <text x="414.5" y="150" class="el-device-small">Icn</text><text data-key="capacity-value" x="414.5" y="181" class="el-capacity">6 кА</text>
        <rect x="376" y="128" width="77" height="76" rx="6" class="el-focus-outline"/>
      </g>
      <g data-key="breaker-control" data-electrical-action="breaker" class="el-action" tabindex="0" role="button" aria-label="Отключить автомат" aria-pressed="true">
        <rect x="294" y="205" width="160" height="78" rx="8" fill="transparent"/>
        <rect x="312" y="208" width="123" height="63" rx="7" fill="#97a8b0"/>
        <rect x="315" y="211" width="117" height="57" rx="5" fill="#17303e"/>
        <g data-key="breaker-handle" class="el-breaker-handle"><path d="M319 212H428V239Q428 246 422 246H325Q319 246 319 240Z" fill="url(#el-black)" stroke="#102733"/><path d="M325 216H422M325 221H422M325 226H422" stroke="#607681" stroke-width="1.2"/><path d="M326 237H421" stroke="#071c29" stroke-width="3"/><text data-key="breaker-code" x="373.5" y="239" class="el-breaker-code">I</text></g>
        <rect data-key="breaker-window" x="443" y="226" width="5" height="24" rx="2.5" fill="#277d70"/>
        <rect x="294" y="205" width="160" height="78" rx="8" class="el-focus-outline"/>
      </g>
      <rect data-key="breaker-heat" x="286" y="80" width="174" height="210" rx="13" class="el-breaker-heat"/>
      <g class="el-load">
        <rect x="223" y="342" width="240" height="58" rx="10" fill="#aebdc3" opacity=".45"/>
        <rect x="220" y="338" width="240" height="58" rx="9" fill="url(#el-plastic)" stroke="#a3b5bd" stroke-width="1.5"/>
        <rect x="249" y="348" width="183" height="38" rx="5" fill="#263e4b"/>
        <rect class="el-load-warmth" x="249" y="348" width="183" height="38" rx="5" fill="url(#el-load-glow)"/>
        <path d="M259 379V355H271V379H283V355H295V379H307V355H319V379H331V355H343V379H355V355H367V379H379V355H391V379H403V355H415V379" class="el-heater-coil"/>
        <path d="M255 355H426M255 364H426M255 373H426M255 382H426" stroke="#647883" stroke-width="3"/>
        <path d="M260 347V386M278 347V386M296 347V386M314 347V386M332 347V386M350 347V386M368 347V386M386 347V386M404 347V386M422 347V386" stroke="#8e9da3" stroke-width="2"/>
        <circle cx="232" cy="350" r="2.3" fill="#889ba4"/><circle cx="448" cy="350" r="2.3" fill="#889ba4"/><circle cx="232" cy="385" r="2.3" fill="#889ba4"/><circle cx="448" cy="385" r="2.3" fill="#889ba4"/>
        <rect x="216" y="359" width="9" height="18" rx="3" fill="#327fa8" stroke="#c1d7df"/><rect x="365" y="334" width="18" height="9" rx="3" fill="#84593d" stroke="#d5c6bb"/>
        <circle cx="459" cy="368" r="7" fill="#dce4d5" stroke="#729266"/><path d="M455 368H463M459 364V372" stroke="#526f46" stroke-width="1.5"/>
      </g>
      <g data-key="fault-branch" class="el-fault-branch"><path d="${paths['fault-shunt']}" fill="none" stroke="#eef2f3" stroke-width="10"/><path d="${paths['fault-shunt']}" class="el-fault-wire"/><path d="${paths['fault-shunt']}" class="electrical-flow flow-fault"/><circle cx="208" cy="347" r="10" fill="#fcf2e6" stroke="#c76342" stroke-width="1.5"/><path d="m211 337-7 10h7l-6 10" fill="none" stroke="#a94d32" stroke-width="2.7" stroke-linejoin="round"/></g>
      <g data-key="sparks" class="el-sparks" transform="translate(208 347)"><circle r="18" fill="#f3bd62" opacity=".17"/><path d="m0-16 3-13M11-12l12-9M16 0h15M12 11l10 11M0 16l-2 14M-11 12l-11 10M-16 0h-15M-11-12l-10-10" stroke="#d68532" stroke-width="3" stroke-linecap="round"/><path d="m1-14-4 12h7l-5 15" fill="none" stroke="#f7d28b" stroke-width="4" stroke-linejoin="round"/></g>
      <text data-key="cable-caption" x="30" y="418" class="el-cable-caption">Кабель · 18 А</text><text data-key="load-caption" x="340" y="418" class="el-load-caption">Нагрузка · 14 А</text>
    </svg>`;
    return keyed(markup);
  }
  function references(svg){
    if(cached.has(svg))return cached.get(svg);
    const ref={};svg.querySelectorAll('[data-key]').forEach(el=>ref[el.getAttribute('data-key')]=el);cached.set(svg,ref);return ref;
  }
  function update(svg,m,sim,opts={}){
    if(!svg||!svg.classList.contains('electrical-board'))return false;
    const r=references(svg),s=sim||{};
    const main=!!s.mains,breaker=s.breaker||'on',flow=!!s.flow;
    const fault=!!s.fault,spark=!!s.spark,phase=s.phase||'off';
    set(svg,'data-phase',phase);set(svg,'data-mains',main);set(svg,'data-breaker',breaker);set(svg,'data-flow',flow);set(svg,'data-fault',fault);set(svg,'data-spark',spark);set(svg,'data-short',!!s.shortCurrent);
    set(svg,'aria-label',`Электрический щит. Рубильник ${main?'включён':'отключён'}. Автомат ${breaker==='tripped'?'сработал':breaker==='unknown'?'состояние не прогнозируется':breaker==='off'?'отключён':'включён'}. Номинал ${fmt(m.inA)} ампер, отключающая способность ${fmt(m.icn,1)} килоампер. ${s.statusText||''}`);
    set(r['main-control'],'aria-label',main?'Отключить рубильник':'Включить рубильник');set(r['main-control'],'aria-pressed',main);
    set(r['main-handle'],'transform',`rotate(${main?-90:0} 118 193)`);text(r['main-state'],main?'ВКЛ':'ВЫКЛ');
    set(r['breaker-control'],'aria-label',breaker==='tripped'?'Вернуть автомат после срабатывания':breaker==='off'?'Включить автомат':breaker==='unknown'?'Сбросить опыт после неподтверждённого отключения':'Отключить автомат');set(r['breaker-control'],'aria-pressed',breaker==='on');
    set(r['breaker-handle'],'transform',`translate(0 ${breaker==='on'?0:breaker==='tripped'?10:18})`);text(r['breaker-code'],breaker==='on'?'I':breaker==='unknown'?'?':breaker==='tripped'?'TRIP':'0');
    set(r['breaker-window'],'fill',breaker==='on'?'#247b6e':breaker==='tripped'?'#ba7748':breaker==='unknown'?'#b95341':'#96a6ac');
    text(r['nominal-value'],`${fmt(m.inA)} А`);text(r['capacity-value'],`${fmt(m.icn,1)} кА`);
    set(r['nominal-control'],'aria-label',`Изменить номинальный ток: сейчас ${fmt(m.inA)} ампер`);set(r['capacity-control'],'aria-label',`Изменить отключающую способность: сейчас ${fmt(m.icn,1)} килоампер`);
    set(r['cable-heat'],'opacity',Math.max(0,Math.min(1,Number(s.heat)||0)));set(r['breaker-heat'],'opacity',Math.max(0,Math.min(1,Number(s.breakerHeat)||0))*.65);
    text(r['cable-caption'],`Кабель · ${fmt(m.Iz)} А`);text(r['load-caption'],s.shortCurrent?`КЗ · ${fmt(m.Ik,1)} кА`:`Нагрузка · ${fmt(m.Ib)} А`);
    return true;
  }
  root.ElectricalVisuals=Object.freeze({render,update,viewBox:Object.freeze({width:520,height:430})});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.ElectricalVisuals;
})(typeof window==='undefined'?globalThis:window);
