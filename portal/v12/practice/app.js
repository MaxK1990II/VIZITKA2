/* TE EN Practice V5. Live electrical panel and interactive engineering models. */
(function () {
  'use strict';
  const M = window.LabModel, C = window.CraneModel, E = window.ElectricalModel, F = window.FanModel, B = window.FoundationModel;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const numberFormats = new Map();
  const numberFormat = (d, fixed) => { const key=`${d}:${fixed}`; if(!numberFormats.has(key))numberFormats.set(key,new Intl.NumberFormat('ru-RU',{minimumFractionDigits:fixed?d:0,maximumFractionDigits:d}));return numberFormats.get(key); };
  const f = (n, d = 0) => numberFormat(d,false).format(n);
  const fix = (n, d = 1) => numberFormat(d,true).format(n);
  const writeText = (node,value) => { const text=window.TEEN_TYPOGRAPHY.text(String(value));if(node.textContent!==text)node.textContent=text; };
  const attr = (node,name,value) => { value=String(value);if(node.getAttribute(name)!==value)node.setAttribute(name,value); };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ids = ['electrical','fan','foundation','crane'];
  const embedConfig = window.TEEN_PRACTICE_EMBED;
  const embedded = window.parent !== window && !!embedConfig && typeof embedConfig === 'object' && embedConfig.channel === 'teen-practice-v12';
  const hostChannel = embedded ? embedConfig.channel : null;
  let disposed = false;
  function notifyHost(type, detail = {}) {
    if (embedded) window.parent.postMessage({channel:hostChannel,type,...detail}, '*');
  }
  const STORAGE = 'teen-practice-v5';
  const icon = paths => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const icons = {
    crane:icon('<path d="M3 19h18M6 19V6l11 2M6 6l13 4M17 8v7m-2 0a2 2 0 0 0 4 0M4 6h4M4 10h4M4 14h4"/>'),
    electrical:icon('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 7h4M10 17h4m-2-8-2 4h4l-2 3"/>'),
    fan:icon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M11 10C6 7 12 3 14 7l-1 3m1 1c5-1 6 6 1 6l-2-3m-3-1c-3 4-7-1-4-4l4 2"/>'),
    foundation:icon('<path d="m3 10 9-5 9 5-9 5-9-5Zm0 0v7l9 5 9-5v-7M12 15v7M10 3h4v7h-4z"/>'),
    good:icon('<circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/>'),
    warn:icon('<path d="m12 3 10 18H2L12 3Zm0 6v5m0 3v.2"/>'),
    neutral:icon('<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>')
  };
  const meta = {
    crane:{topic:'Подъём груза',title:'Поднимет ли кран?',menu:'Вылет, высота и груз',short:'Сравните вылет, длину стрелы и массу по таблице Liebherr.',hint:'Круг — стрела. Груз — вылет и высота.',goal:'Меняйте положение груза и проверяйте запас.'},
    electrical:{topic:'Электрика',title:'Щит под нагрузкой',menu:'Щит под нагрузкой',short:'Включите линию и проверьте, как работает защита.',hint:'Нажмите на рубильник. Маркировку можно менять.',goal:'Включите рубильник и проверьте защиту.'},
    fan:{topic:'ОВиК',title:'Сбалансируйте две ветки',menu:'Воздух по двум веткам',short:'Обороты, заслонки и две комнаты. Найдите баланс.',hint:'Кольцо — обороты. Ползунки — заслонки.',goal:'Дайте каждой комнате нужный расход воздуха.'},
    foundation:{topic:'Конструкции',title:'Нагрузка у края подошвы',menu:'Нагрузка и пятно контакта',short:'Смещайте силу по двум осям. Меняйте размеры основания.',hint:'Тяните силу и ручки B / L на гранях.',goal:'Исследуйте давление и отрыв края подошвы.'}
  };
  let storageWorks = true, stored = {};
  try { stored = JSON.parse(localStorage.getItem(STORAGE) || '{}'); } catch (_) { stored = {}; storageWorks = false; }
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) stored = {};
  const state = {task:'electrical',index:0,view:'chart',cases:{},records:{},paused:false};
  let sheetType = null, sheetOpener = null, gesture = null, frame = 0, drawTimer = 0, saveTimer = 0, announcementTimer = 0, dirty = false;
  let sceneOptions = {width:640,height:480};
  let assessmentCache=null;
  let rotorAnimation=null,rotorPhase=0,rotorSpeed=null,rotorNode=null;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastResult = null;
  let electrical = E.initial(), electricalTimer = 0, electricalEpoch = 0;

  function scenes(id = state.task) { return ({crane:C,electrical:E,fan:F,foundation:B})[id].scenes; }
  function sanitize(id,v,index=state.index) { return id==='crane'?C.sanitize(v,index):id==='fan'?F.sanitize(v,index):id==='foundation'?B.sanitize(v,index):M.sanitize(id,v); }
  function key(id = state.task, index = state.index) { return `${id}:${index}`; }
  function freshCase(id, index) {
    const values = id === 'crane' ? C.initial(index) : id === 'electrical' ? {...E.scenes[index].initial} : id==='fan'?F.initial(index):B.initial(index);
    return {values,touched:false,accepted:false,assertion:null};
  }
  ids.forEach(id => scenes(id).forEach((s, index) => {
    const k = key(id,index), saved = stored.cases && stored.cases[k];
    const entry = freshCase(id,index);
    if (saved && typeof saved === 'object') {
      entry.values = sanitize(id,saved.values,index);
      entry.touched = !!saved.touched;
      entry.accepted = !!saved.accepted;
      entry.assertion = saved.assertion === 'no' ? 'no' : null;
    }
    state.cases[k] = entry;
  }));
    if (stored.records && typeof stored.records === 'object') {
    Object.entries(stored.records).forEach(([k,r]) => { if (state.cases[k] && r && typeof r.summary === 'string' && Number.isFinite(r.time)) state.records[k] = r; });
  }
  function current() { return state.cases[key()]; }
  function assessment() {
    const v=current().values,k=key();
    if(!assessmentCache||assessmentCache.key!==k||assessmentCache.values!==v)assessmentCache={key:k,values:v,result:state.task==='crane'?C.assess(state.index,v):state.task==='fan'?F.assess(state.index,v):state.task==='foundation'?B.assess(state.index,v):M.assess(state.task,scenes()[state.index],v)};
    return assessmentCache.result;
  }
  function persist() {
    if(!dirty)return;
    try {
      const other=JSON.parse(localStorage.getItem(STORAGE)||'{}');
      // An older open tab must not erase a newer saved solution from another tab.
      if(other&&other.records&&typeof other.records==='object')Object.entries(other.records).forEach(([k,r])=>{
        if(state.cases[k]&&r&&typeof r.summary==='string'&&Number.isFinite(r.time)&&(!state.records[k]||r.time>state.records[k].time))state.records[k]=r;
      });
      localStorage.setItem(STORAGE,JSON.stringify({version:5,cases:state.cases,records:state.records}));
      storageWorks=true;dirty=false;
    }catch(_){storageWorks=false;}
  }
  function remember() { dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(persist,180); }
  function announce(text) {
    clearTimeout(announcementTimer);
    announcementTimer = setTimeout(() => { $('announce').textContent = text; },160);
  }
  function parseRoute() {
    if (embedded) {
      const id = ids.includes(embedConfig.task) ? embedConfig.task : 'electrical';
      const index = clamp(parseInt(embedConfig.index,10) || 0,0,scenes(id).length-1);
      return {id,index};
    }
    const parts = location.hash.replace(/^#\/?/,'').split('/');
    const id = ids.includes(parts[0]) ? parts[0] : 'electrical';
    const index = clamp(parseInt(parts[1],10) || 0,0,scenes(id).length-1);
    return {id,index};
  }
  function setRoute(id,index) {
    if (embedded) { notifyHost('route',{task:id,index}); return; }
    const hash = `#/${id}/${index}`;
    try { history.replaceState(null,'',hash); } catch (_) { /* file viewers may not expose history */ }
  }
  function stopGesture() {
    if (gesture && $('scene-host').hasPointerCapture && $('scene-host').hasPointerCapture(gesture.pointerId)) {
      try { $('scene-host').releasePointerCapture(gesture.pointerId); } catch (_) {}
    }
    gesture = null;
    $('scene-host').classList.remove('dragging');
  }
  function selectTask(id,index = 0,updateRoute = true) {
    if (disposed) return;
    stopGesture();
    cancelDraw();
    resetElectrical();
    state.task = ids.includes(id) ? id : 'electrical';
    state.index = clamp(index,0,scenes().length-1);
    if (updateRoute) setRoute(state.task,state.index);
    renderTask();
    announce(`${meta[state.task].menu}. ${scenes()[state.index].label}.`);
  }
  function resetCurrent() {
    stopGesture();
    resetElectrical();
    state.cases[key()] = freshCase(state.task,state.index);
    remember();
    flushDraw();
    if (sheetType === 'parameters') syncParameters();
    announce('Начальное положение восстановлено. Можно начать заново.');
  }
  function changeValues(next, opts = {}) {
    const entry = current();
    const value = state.task === 'crane' ? (opts.snap?C.snapToTable(next,state.index):C.sanitize(next,state.index)) : sanitize(state.task,next);
    const changed = Object.keys(value).some(k => value[k] !== entry.values[k]);
    if (!changed) {
      if(state.task==='crane' && typeof opts.clamped==='boolean' && entry.clamped!==opts.clamped){entry.clamped=opts.clamped;scheduleDraw();}
      return;
    }
    entry.values = value;
    entry.touched = true;
    entry.accepted = false;
    entry.assertion = null;
    entry.clamped = !!opts.clamped;
    if(state.task==='electrical')resetElectrical('CHANGE');
    remember();
    scheduleDraw();
  }

  function resetElectrical(type='RESET') {
    clearTimeout(electricalTimer);electricalTimer=0;electricalEpoch++;
    electrical=E.transition(electrical,type,null);
  }
  function runElectrical(type) {
    if(disposed)return;
    if(state.task!=='electrical')return;
    if(electrical.phase==='fault'&&type==='BREAKER')return;
    const next=E.transition(electrical,type,assessment().m);
    if(next===electrical)return;
    clearTimeout(electricalTimer);electricalTimer=0;
    const epoch=++electricalEpoch;
    electrical=next;current().touched=true;current().assertion=null;
    flushDraw();announce(lastResult.title);
    const delay=E.delay(electrical),revision=electrical.revision;
    if(delay>0){
      electricalTimer=setTimeout(()=>{
        if(disposed||state.task!=='electrical'||epoch!==electricalEpoch)return;
        electricalTimer=0;
        electrical=E.transition(electrical,{type:'SETTLE',revision},assessment().m);
        flushDraw();announce(lastResult.title);
      },delay);
    }
  }
  function saveElectrical() {
    if(state.task!=='electrical'||!assessment().feasible)return;
    current().accepted=true;current().touched=true;current().assertion=null;
    recordSolution();remember();syncParameters();
    announce('Конфигурация сохранена. Повторный запуск начнётся с отключённым вводом.');
  }

  function cancelDraw() {
    if(frame)cancelAnimationFrame(frame);
    if(drawTimer)clearTimeout(drawTimer);
    frame=drawTimer=0;
  }
  function flushDraw() { cancelDraw();if(!disposed)draw(); }
  function scheduleDraw() {
    if(disposed||frame||drawTimer)return;
    frame=requestAnimationFrame(flushDraw);
    // A busy or embedded page may receive animation frames slowly.
    // Keep input feedback responsive without rendering every pointer event.
    drawTimer=setTimeout(flushDraw,32);
  }
  function nodeKey(node) { return node.nodeType===1 ? node.getAttribute('data-key') : null; }
  function morph(oldNode,newNode) {
    if (oldNode.nodeType !== newNode.nodeType || oldNode.nodeName !== newNode.nodeName) { oldNode.replaceWith(newNode.cloneNode(true)); return; }
    if (newNode.nodeType === 3) { if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue; return; }
    if (newNode.nodeType !== 1) return;
    if(oldNode.isEqualNode(newNode))return;
    const ownAnimation=oldNode.hasAttribute('data-animation-owned');
    const attrs = Array.from(newNode.attributes);
    Array.from(oldNode.attributes).forEach(a => { if (!newNode.hasAttribute(a.name)&&!(ownAnimation&&a.name==='transform')) oldNode.removeAttribute(a.name); });
    attrs.forEach(a => { if (oldNode.getAttribute(a.name) !== a.value) oldNode.setAttribute(a.name,a.value); });
    if(ownAnimation)return;
    const desired = Array.from(newNode.childNodes);
    for (let i=0;i<desired.length;i++) {
      const next = desired[i], k = nodeKey(next);
      let old = oldNode.childNodes[i];
      if (k && (!old || nodeKey(old)!==k)) {
        const match = Array.from(oldNode.children).find(el=>nodeKey(el)===k);
        if (match) { oldNode.insertBefore(match,old || null); old = match; }
      }
      if (!old) oldNode.appendChild(next.cloneNode(true));
      else morph(old,next);
    }
    while (oldNode.childNodes.length > desired.length) oldNode.lastChild.remove();
  }
  function setScene(markup) {
    const temp = document.createElement('template');
    temp.innerHTML = markup.trim();
    const next = temp.content.firstElementChild, existing = $('scene-host').firstElementChild;
    next.setAttribute('data-scene-kind',state.task);
    if (existing && existing.tagName === next.tagName && existing.getAttribute('data-scene-kind') === state.task) morph(existing,next);
    else { $('scene-host').replaceChildren(next); }
    const svg = $('scene-host').firstElementChild;
    // SVG hit targets stay at least 44 physical CSS pixels even in a shallow viewport.
    svg.querySelectorAll('.scene-hit').forEach(el => { attr(el,'vector-effect','non-scaling-stroke'); if (el.getAttribute('stroke') === 'transparent') attr(el,'stroke-width','44'); });
  }
  function syncMotion() {
    if(disposed)return;
    const node=state.task==='fan'?$('scene-host').querySelector('[data-animation-owned]'):null;
    if(node!==rotorNode){
      if(rotorAnimation){
        if(typeof rotorAnimation.currentTime==='number')rotorPhase=rotorAnimation.currentTime%2400;
        rotorAnimation.cancel();
      }
      rotorNode=node;rotorAnimation=null;rotorSpeed=null;
      if(node){
        rotorAnimation=node.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:2400,iterations:Infinity,easing:'linear'});
        rotorAnimation.pause();rotorAnimation.currentTime=rotorPhase;
      }
    }
    const fanSvg=state.task==='fan'?$('scene-host').firstElementChild:null;
    if(fanSvg&&window.FanVisuals.setMotion)window.FanVisuals.setMotion(fanSvg,state.paused||reducedMotion.matches||document.hidden);
    if(!rotorAnimation)return;
    const speed=current().values.speed/100;
    if(rotorSpeed!==speed){rotorAnimation.updatePlaybackRate(speed);rotorSpeed=speed;}
    const running=!state.paused&&!reducedMotion.matches&&!document.hidden;
    if(running){if(rotorAnimation.playState!=='running')rotorAnimation.play();}
    else if(rotorAnimation.playState!=='paused')rotorAnimation.pause();
  }
  function renderScene(m) {
    const host=$('scene-host');
    const rect=host.getBoundingClientRect();
    if(rect.width<2||rect.height<2)return;
    sceneOptions={width:Math.round(rect.width),height:Math.round(rect.height)};
    if(state.task==='crane'){
      const existing=host.firstElementChild;
      if(!existing||existing.getAttribute('data-scene-kind')!=='crane'||!window.CraneVisuals.update||window.CraneVisuals.update(existing,m,sceneOptions)===false){setScene(window.CraneVisuals.render(m,sceneOptions));window.CraneVisuals.update(host.firstElementChild,m,sceneOptions);}
      host.querySelectorAll('[data-crane-drag]').forEach(el=>{
        attr(el,'tabindex','0');attr(el,'role','slider');
        attr(el,'aria-label',el.dataset.craneDrag==='tip'?'Стрела: влево и вправо — вылет; вверх и вниз — длина стрелы':'Груз: влево и вправо — вылет; вверх и вниз — высота');
        attr(el,'aria-valuemin',m.minRadius);attr(el,'aria-valuemax',m.maxRadius);attr(el,'aria-valuenow',m.r);
        attr(el,'aria-valuetext',`Вылет ${fix(m.r)} м; низ груза ${fix(m.height)} м; стрела ${f(m.boomLength,1)} м`);
      });
      $('boom-options').querySelectorAll('[data-boom]').forEach(b=>attr(b,'aria-pressed',Number(b.dataset.boom)===m.boomLength));
    }else if(state.task==='electrical'){
      const existing=host.firstElementChild;
      if(!existing||existing.getAttribute('data-scene-kind')!=='electrical'||window.ElectricalVisuals.update(existing,m,electrical,sceneOptions)===false){setScene(window.ElectricalVisuals.render(m,electrical,sceneOptions));window.ElectricalVisuals.update(host.firstElementChild,m,electrical,sceneOptions);}
    }else {
      const visuals=state.task==='fan'?window.FanVisuals:window.FoundationVisuals,existing=host.firstElementChild;
      if(!existing||existing.getAttribute('data-scene-kind')!==state.task||visuals.update(existing,m,sceneOptions)===false){setScene(visuals.render(m,sceneOptions));visuals.update(host.firstElementChild,m,sceneOptions);}
    }
    syncMotion();
  }
  function getFeedback() {
    const entry = current(), a = assessment(), m = a.m, id = state.task;
    if(id==='electrical')return {...E.present(electrical,m),a};
    let title = '', explanation = '', tone = 'neutral', rows = [], note = ''; 
    const row = (label,value,bad=false) => ({label,value,bad});
    if (id === 'crane') {
      const proposed=m.nearestRow,tableCapacity=m.exactRow?m.capacity:proposed.capacity;
      rows=[row(m.exactRow?'По таблице':`При R ${f(proposed.r)} м`,`${fix(tableCapacity,2)} т`),row('Груз и оснастка',`${fix(m.totalMass,2)} т`,m.exactRow&&!m.capacityFits)];
      if(!m.exactRow){title=`Вылет ${fix(m.r)} м: между строками`;tone='neutral';explanation=`Для вылета ${fix(m.r)} м в заводской таблице нет отдельного значения. При отпускании груз перейдёт на ближайшую табличную позицию: ${f(proposed.r)} м. Значение ${fix(proposed.capacity,2)} т относится именно к ней; между строками грузоподъёмность не рассчитывается.`;}
      else if(!m.hookFits){title='Превышен номинал подвески';tone='bad';explanation=`Под крюком ${fix(m.blockLoad,2)} т при номинале выбранной подвески ${f(m.hookCapacity,1)} т. Одного сравнения с грузовой таблицей недостаточно.`;}
      else if(!m.capacityFits){title=`Не хватает ${fix(-m.reserve,2)} т`;tone='bad';explanation=`При стреле ${f(m.boomLength,1)} м и вылете ${f(m.r)} м заводская таблица допускает ${fix(m.capacity,2)} т. Подвешено ${fix(m.totalMass,2)} т: груз ${f(m.payload,1)} т, оснастка ${f(m.rigging*1000)} кг и крюковая подвеска 280 кг. Уменьшите вылет или массу и сравните соседние конфигурации. Более длинная стрела не обязательно увеличивает грузоподъёмность.`;}
      else if(!m.geometryFits){title='По массе проходит, высоты мало';tone='warn';explanation=`По таблице запас ${fix(m.reserve,2)} т. Для низа груза на отметке ${fix(m.height)} м крюк нужен на ${fix(m.hookHeight)} м, включая груз высотой ${fix(m.loadHeight)} м и строповку ${fix(m.slingHeight)} м. На заводской диаграмме для этой точки высота крюка около ${fix(m.maxHookHeight)} м. Сравните более длинные стрелы на том же вылете.`;}
      else{title=`По таблице запас ${fix(m.reserve,2)} т`;tone='good';explanation=`Груз, оснастка и подвеска: ${fix(m.totalMass,2)} т. Табличное значение ${fix(m.capacity,2)} т, загрузка ${f(m.utilization)}%. Требуемая отметка крюка ${fix(m.hookHeight)} м; по диаграмме доступно около ${fix(m.maxHookHeight)} м. Это сравнение заданной конфигурации с брошюрой, без оценки условий конкретного рабочего подъёма.`;}
      if(entry.accepted&&a.feasible)title='Расчёт сохранён';
    } else if(id==='fan') {
      rows=[row('A · м³/ч',`${f(m.qA)} / ${f(m.targetA)}`,!m.aOK),row('B · м³/ч',`${f(m.qB)} / ${f(m.targetB)}`,!m.bOK)];
      const direction=(q,min,max)=>q<min?'мало воздуха':q>max?'лишний расход':'в допуске';
      if(a.feasible){title='Расходы в балансе';tone='good';}
      else if(!m.powerOK){title='Превышен предел мощности';tone='warn';}
      else if(!m.aOK&&!m.bOK){title=m.qA>m.maxA&&m.qB<m.minB?'A забирает воздух у B':m.qB>m.maxB&&m.qA<m.minA?'B забирает воздух у A':'Настройте обе ветки';tone='warn';}
      else{title=`Ветка ${m.aOK?'B':'A'}: ${m.aOK?direction(m.qB,m.minB,m.maxB):direction(m.qA,m.minA,m.maxA)}`;tone='warn';}
      if(!entry.touched)title=scenes()[state.index].label==='Две комнаты'?'Ветка B недополучает воздух':title;
      note=!m.powerOK&&m.power-m.powerLimit<.01?`Превышение мощности менее 0,01 кВт · предел ${f(m.powerLimit,2)} кВт.`:`Потребление ${fix(m.power,2)} / ${f(m.powerLimit,2)} кВт · допуск расхода ±5%.`;
      explanation=`Ветка A: ${f(m.qA)} м³/ч (${direction(m.qA,m.minA,m.maxA)}); B: ${f(m.qB)} м³/ч (${direction(m.qB,m.minB,m.maxB)}). Цели — ${f(m.targetA)} и ${f(m.targetB)} м³/ч, допустимое отклонение ±5%. Давление вентилятора ${f(m.pressure)} Па, электрическое потребление ${fix(m.power,2)} кВт при пределе ${f(m.powerLimit,2)} кВт. Закрывая заслонку одной ветки, вы меняете сопротивление всей сети и рабочую точку вентилятора. Сначала уменьшите избыток в короткой ветке, затем подберите обороты. Решение может быть не единственным.`;
      if(entry.accepted&&a.feasible)title='Режим сохранён';
    } else {
      const peak=m.pMax>=10000?m.pMax.toExponential(1).replace('.',','):m.pMax>m.limit&&m.pMax-m.limit<.1?`>${f(m.limit)}`:f(m.pMax,1);
      const contact=m.contactRatio>0&&m.contactRatio<.001?'<0,1':f(m.contactRatio*100,1);
      rows=[row('pmax',m.equilibrium?`${peak} / ${f(m.limit)} кПа`:'—',!a.feasible),row('Контакт',m.equilibrium?`${contact}%`:'—',!m.equilibrium)];
      if(!m.equilibrium){title=m.reason==='solver-limit'?'Режим не рассчитан':'Сила за пределами подошвы';tone='bad';explanation=m.reason==='solver-limit'?'Для этого положения численное решение не сошлось. Схема не показывает выдуманное давление. Сместите силу ближе к центру и повторите сравнение.':'Равнодействующая вышла за границу основания. В этой модели, где контакт передаёт только сжатие, равновесие невозможно. Верните силу внутрь контура или увеличьте размеры подошвы.';}
      else if(!a.feasible){title=m.fullContact?'Пиковое давление слишком велико':'Отрыв края и высокое давление';tone='warn';explanation=`Максимум ${f(m.pMax)} кПа при заданном пределе ${f(m.limit)} кПа. Контакт сохраняется на ${f(m.contactRatio*100)}% площади. Можно уменьшить смещение силы, увеличить B или L, либо исследовать влияние меньшей нагрузки N. Размеры меняются независимо; положение силы при изменении размеров сохраняется.`;}
      else{title=m.fullContact?'Вся подошва в контакте':'Часть подошвы потеряла контакт';tone=m.fullContact?'good':'warn';explanation=`Максимум ${f(m.pMax)} кПа не выше заданного предела ${f(m.limit)} кПа. ${m.fullContact?'Вся подошва передаёт давление.':'Сжата только часть подошвы: '+f(m.contactRatio*100)+'% площади; штриховка показывает область без контакта.'} Модель восстанавливает распределение давления, которое уравновешивает силу N и оба момента от её смещения. Частичный контакт сам по себе здесь не запрещён, но не означает пригодность реального фундамента.`;}
      note=`Смещение по B: ${fix(m.ex,2)} м · по L: ${fix(m.ey,2)} м.`;
      if(entry.accepted&&a.feasible)title='Состояние сохранено';
    }
    if(id==='crane')note=!m.exactRow?`Отпустите груз: вылет зафиксируется на ${f(m.nearestRow.r)} м.`:!m.geometryFits?`Крюк нужен на ${fix(m.hookHeight)} м; по диаграмме ≈ ${fix(m.maxHookHeight)} м.`:`R ${f(m.r,1)} м · стрела ${f(m.boomLength,1)} м · загрузка ${f(m.utilization)}%.`;
    return {title,explanation,tone,rows,a,note};
  }
  function renderFeedback() {
    const feedback=getFeedback();lastResult=feedback;
    const panel=$('live-result');attr(panel,'data-tone',feedback.tone);attr(panel,'data-task',state.task);
    writeText($('result-title'),feedback.title);
    const symbol=$('result-symbol'),kind=feedback.tone==='good'?'good':feedback.tone==='neutral'?'neutral':'warn';
    if(symbol.dataset.kind!==kind){symbol.dataset.kind=kind;symbol.innerHTML=icons[kind];}
    const metrics=$('result-metrics');
    while(metrics.children.length<feedback.rows.length){const row=document.createElement('span');row.className='metric';row.innerHTML='<span class="metric-label"></span><strong></strong>';metrics.appendChild(row);}
    while(metrics.children.length>feedback.rows.length)metrics.lastChild.remove();
    feedback.rows.forEach((r,i)=>{const el=metrics.children[i];el.classList.toggle('is-bad',r.bad);writeText(el.firstElementChild,r.label);writeText(el.lastElementChild,r.value);});
    writeText($('result-note'),feedback.note);
    const b=$('accept-button'),entry=current();
    b.classList.toggle('is-accepted',state.task!=='electrical'&&entry.accepted);
    b.classList.toggle('is-test',state.task==='electrical');
    b.disabled=state.task==='electrical'&&!feedback.canShort&&!feedback.needsReset;
    writeText(b,state.task==='electrical'?(feedback.needsReset?'Сбросить опыт':electrical.phase==='fault'?'КЗ в цепи…':'Проверить КЗ'):entry.accepted?'Сохранено':state.task==='crane'?'Сохранить расчёт':'Зафиксировать');
    $('why-button').disabled=state.task==='electrical'&&electrical.phase==='fault';
    if(sheetType==='parameters')updateSheetFeedback();
  }
  function draw() {
    const a=assessment();
    renderScene(a.m);
    renderFeedback();
    if(sheetType==='parameters') syncParameters();
  }
  function renderTask() {
    const id=state.task,sc=scenes()[state.index],m=assessment().m;
    document.body.dataset.task=id;
    writeText($('topic-label'),meta[id].topic);
    $('case-button').innerHTML=`${id==='crane'?'Пример':'Условие'} ${state.index+1} из ${scenes().length} <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`;
    writeText($('task-title'),id==='crane'?['Поднимет ли кран?','Груз на отметке 21 м','Дальний вылет — 16 м'][state.index]:id==='fan'?m.title:id==='foundation'?['Сила, форма и давление','Нагрузка у края подошвы','Сила смещена к углу'][state.index]:meta[id].title);
    writeText($('task-goal'),id==='crane'?[`Груз 9 т. Найдите подходящий вылет для подъёма.`,`Низ груза на 21 м. Сравните длины стрелы.`,`Груз 8 т на вылете 16 м. Хватит ли стрелы?`][state.index]:id==='fan'?m.goal:id==='foundation'?['Сместите силу и найдите границу отрыва края.','Снизьте пик давления до 250 кПа. Меняйте силу и размеры.','Смещение по двум осям. Верните давление в предел 250 кПа.'][state.index]:meta[id].goal);
    writeText($('scene-hint').querySelector('span'),meta[id].hint);
    $('table-button').hidden=id!=='crane';$('crane-controls').hidden=id!=='crane';$('motion-button').hidden=id!=='fan';
    if(id==='crane')$('boom-options').innerHTML=C.booms.map(l=>`<button data-boom="${l}" aria-pressed="${l===m.boomLength}" aria-label="Стрела ${f(l,1)} метра">${f(l,1)} м</button>`).join('');
    writeText($('stage-descriptor'),id==='crane'?'Liebherr LTM 1050-3.1':id==='electrical'?`Нагрузка ${f(m.Ib)} А · Iк ${f(m.Ik,1)} кА`:id==='fan'?'Две ветки · общий вентилятор':`Предел давления ${f(m.limit)} кПа`);
    document.title=`${meta[id].menu} — Практика V5 · TE EN`;
    renderContext();draw();
  }
  function contextContents() {
    const id=state.task,m=assessment().m;
    if(id==='crane')return {title:'Таблица становится схемой',text:'Двигайте круг по дугам: меняются вылет и длина стрелы. Перетаскивайте сам груз, чтобы задать вылет и отметку его низа.',numbers:[['Противовес','9 т'],['Работа на опорах','360°'],['Крюковая подвеска','280 кг'],['Заводская таблица','4 длины стрелы']],tip:'Каждая точка — опубликованная строка. Между строками схема движется плавно; при отпускании выбирается ближайшая табличная позиция.'};
    if(id==='electrical')return{title:'Включите. Проверьте. Сравните.',text:'Поверните рубильник слева — нагрузка включится. Затем создайте короткое замыкание и проследите, что сделает автомат.',numbers:[['Ток нагрузки',`${f(m.Ib)} А`],['Допуск кабеля',`${f(m.Iz)} А`],['Ожидаемый ток КЗ',`${f(m.Ik,1)} кА`],['Питание','230 В · L / N / PE']],tip:'Номинал и Icn меняются нажатием на маркировку. После смены аппарата ввод отключается: новый опыт начинается с включения.'};
    if(id==='fan')return{title:'Одной заслонкой меняете всё',text:'Вращайте кольцо вентилятора и двигайте заслонки. На обеих ветках сразу меняется расход: их связывает общая рабочая точка.',numbers:[['Цель в A',`${f(m.targetA)} м³/ч`],['Цель в B',`${f(m.targetB)} м³/ч`],['Допуск расхода','±5%'],['Предел потребления',`${f(m.powerLimit,2)} кВт`]],tip:'В дальней ветке больше сопротивление. Дайте ей воздух, не создавая лишний расход в ближней. Для точного ввода откройте «Параметры».'};
    return{title:'Сила уходит к краю — контакт меняется',text:'Тяните силу по поверхности. Сжатая область и максимальное давление пересчитываются по двум осям. Ручки B и L меняют геометрию.',numbers:[['Начальная нагрузка',`${f(scenes()[state.index].initial.N)} кН`],['Заданный предел',`${f(m.limit)} кПа`],['Размеры B и L','1,50–4,00 м'],['Нагрузка N','100–1 500 кН']],tip:'При выходе силы за контур равновесия нет. Штриховка означает отсутствие контакта. В «Параметрах» можно отдельно менять нагрузку и смещение.'};
  }
  function renderContext() {
    const c=contextContents();
    $('desktop-context').innerHTML=`<div class="context-label">${esc(meta[state.task].topic)} · ${state.index+1} / ${scenes().length}</div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><div class="context-numbers">${c.numbers.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div><div class="context-tip"><p>${esc(c.tip)}</p><button data-open-conditions>Условия и модель</button></div>`;
  }
  function accept() {
    if(state.task==='electrical'){const fb=E.present(electrical,assessment().m);runElectrical(fb.needsReset?'RESET':'SHORT');return;}
    const entry=current(),a=assessment();
    if(entry.accepted){openSheet('saved');return;}
    const success=state.task==='crane'?a.feasible:a.optimal;
    if(success){
      entry.accepted=true;entry.touched=true;entry.assertion=null;
      recordSolution();remember();renderFeedback();
      announce(`${state.task==='crane'?'Расчёт сохранён':'Решение сохранено'}. Можно продолжить исследование или выбрать другое условие.`);
    }else{
      entry.touched=true;renderFeedback();openSheet('explanation');
    }
  }
  function summary() {
    const m=assessment().m;
    if(current().assertion==='no')return'Обосновано отсутствие решения в заданных границах.';
    if(state.task==='crane')return`Liebherr LTM 1050-3.1; стрела ${f(m.boomLength,1)} м; R ${fix(m.r)} м; низ груза ${fix(m.height)} м. Подвешено ${fix(m.totalMass,2)} т; по таблице ${fix(m.capacity,2)} т; запас ${fix(m.reserve,2)} т.`;
    if(state.task==='electrical')return`Конфигурация линии: нагрузка ${f(m.Ib)} А; допуск кабеля ${f(m.Iz)} А; ожидаемый ток КЗ ${f(m.Ik,1)} кА. Автомат C${f(m.inA)}, Icn ${f(m.icn,1)} кА. ${electrical.testResult==='passed'?'Опыт отключения КЗ выполнен в учебной модели.':'Сохранён подбор характеристик аппарата.'}`;
    if(state.task==='fan')return`Обороты ${f(m.speed)}%; заслонки A ${f(m.damperA)}% / B ${f(m.damperB)}%. Расходы A ${f(m.qA)} и B ${f(m.qB)} м³/ч; электрическое потребление ${fix(m.power,2)} кВт.`;
    return`B ${fix(m.B,2)} × L ${fix(m.L,2)} м; N ${f(m.N)} кН; ex ${fix(m.ex,2)}, ey ${fix(m.ey,2)} м. pmax ${fix(m.pMax,1)} кПа; контакт ${fix(m.contactRatio*100,1)}%.`;
  }
  function recordSolution() {
    state.records[key()]={time:Date.now(),summary:summary(),task:state.task,index:state.index,snapshot:JSON.parse(JSON.stringify(current()))};
  }
  function restoreRecord(id,index) {
    const saved=state.records[key(id,index)];
    if(saved&&saved.snapshot&&typeof saved.snapshot==='object'){
      const raw=saved.snapshot,entry=freshCase(id,index);
      entry.values=sanitize(id,raw.values,index);
      entry.touched=true;entry.accepted=!!raw.accepted;entry.assertion=raw.assertion==='no'?'no':null;
      state.cases[key(id,index)]=entry;
      remember();
    }
    selectTask(id,index);
  }
  function assertNoSolution() {
    current().assertion='no';current().touched=true;
    current().accepted=!assessment().possible;
    if(current().accepted)recordSolution();
    remember();renderFeedback();openSheet('explanation');
    announce(lastResult.title);
  }
  function closeSheet() { if($('sheet').open)$('sheet').close(); }
  function dispose() {
    if(disposed)return;
    // Flush the latest gesture before removing an iframe. Hiding it alone does
    // not change document.hidden and would leave animation/experiment work alive.
    stopGesture();cancelDraw();clearTimeout(saveTimer);clearTimeout(announcementTimer);
    persist();resetElectrical();closeSheet();disposed=true;
    observer.disconnect();
    if(rotorAnimation){rotorAnimation.cancel();rotorAnimation=null;}
    if(document.getAnimations)document.getAnimations().forEach(animation=>animation.cancel());
    document.body.inert=true;
    document.body.dataset.disposed='true';
  }
  function requestHostClose() {
    if(!embedded||disposed)return;
    dispose();notifyHost('close');
  }
  function openSheet(type) {
    if(!$('sheet').open) sheetOpener=document.activeElement;
    sheetType=type;
    const footer=$('sheet-footer');footer.hidden=true;footer.innerHTML='';
    const content=sheetContents(type);
    $('sheet-title').textContent=content.title;$('sheet-body').innerHTML=content.html;
    if(type==='parameters'){
      footer.hidden=false;footer.innerHTML='<div class="sheet-feedback" id="sheet-feedback"></div><button class="button primary" data-close-sheet>Вернуться к сцене</button>';updateSheetFeedback();
    }
    if(!$('sheet').open)$('sheet').showModal();
    $('sheet-body').scrollTop=0;
    if(window.TEEN_TYPOGRAPHY) window.TEEN_TYPOGRAPHY.apply($('sheet'));
    $('sheet-close').focus({preventScroll:true});
  }
  function table(items) {return `<dl class="condition-table">${items.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;}
  function sheetContents(type) {
    const a=assessment(),m=a.m,id=state.task;
    if(type==='catalog')return {title:'Инженерная практика',html:`<div class="catalog-list">${ids.map(task=>{const done=Object.keys(state.records).filter(k=>k.startsWith(task+':')).length;return `<button class="task-option" data-task="${task}" aria-current="${task===id}"><span class="task-icon">${icons[task]}</span><span><strong>${esc(meta[task].menu)}</strong><small>${esc(meta[task].short)}</small></span><span class="task-done">${done} / 3</span></button>`;}).join('')}</div><div class="catalog-summary"><span>${Object.keys(state.records).length} из 12 условий разобрано</span><button data-open-saved>Мои решения</button></div><p class="small-note">${storageWorks?'Положение моделей и решения сохраняются в этом браузере.':'Браузер ограничил сохранение. Текущие действия доступны до закрытия страницы.'}</p>`};
    if(type==='scenarios')return{title:meta[id].menu,html:`<div class="scenario-list">${scenes().map((s,i)=>`<button class="scenario-option" data-scenario="${i}" aria-current="${i===state.index}"><span><strong>${esc(s.label)}</strong><small>${esc(scenarioSubtitle(id,i))}</small></span><span class="scenario-mark">${state.records[key(id,i)]?'Разобрано':i===state.index?'Открыто':''}</span></button>`).join('')}</div>`};
    if(type==='parameters')return{title:id==='crane'?'Параметры подъёма':'Точная настройка',html:parametersMarkup()};
    if(type==='load-table')return{title:'Заводская таблица · 9 т',html:loadTableMarkup()};
    if(type==='conditions')return{title:'Условия и модель',html:conditionsMarkup()};
    if(type==='explanation'){
      const result=getFeedback();
      return{title:result.title,html:`<p>${esc(result.explanation)}</p>${explanationFormula()}<button class="sheet-action-link" data-open-conditions>Посмотреть полные условия и источники</button>${id==='electrical'&&a.feasible?'<button class="sheet-action-link" data-save-electrical>Сохранить конфигурацию</button>':''}${current().accepted?'<button class="sheet-action-link" data-open-scenarios>Выбрать другое условие</button>':''}`};
    }
    if(type==='saved'){
      const records=Object.entries(state.records).sort((a,b)=>b[1].time-a[1].time);
      return{title:'Мои решения',html:records.length?records.map(([k,r])=>{const[task,index]=k.split(':');return`<article class="record"><h3>${esc(meta[task].menu)} · ${esc(scenes(task)[Number(index)].label)}</h3><p>${esc(r.summary)}</p><time>${new Date(r.time).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</time><div><button class="sheet-action-link" data-reopen="${k}">${r.snapshot?'Восстановить решение':'Открыть текущее состояние'}</button></div></article>`;}).join(''):'<p>Здесь появятся решения, которые вы зафиксируете. Можно вернуться к любому из них и продолжить исследование.</p>'};
    }
    return{title:'Практика',html:''};
  }
  function scenarioSubtitle(id,i) {
    if(id==='crane')return ['Стрела 22 м · вылет 14 м · груз 9 т.','Вылет 12 м · низ груза на отметке 21 м.','Вылет 16 м · груз 8 т: длиннее не всегда сильнее.'][i];
    const s=scenes(id)[i];
    if(id==='electrical')return`Кабель ${f(s.Iz)} А; ожидаемый ток КЗ ${f(s.Ik,1)} кА.`;
    if(id==='fan')return`A: ${f(s.targetA)}, B: ${f(s.targetB)} м³/ч · до ${f(s.powerLimit,2)} кВт.`;
    return`Смещение ${f(s.initial.ex,2)} / ${f(s.initial.ey,2)} м · предел ${f(s.limit)} кПа.`;
  }
  function loadTableMarkup() {
    const m=assessment().m,radii=[...new Set(C.table.flatMap(t=>t.rows.map(row=>row.r)))].sort((a,b)=>a-b);
    return `<p class="source-config">LTM 1050-3.1 · противовес 9 т · на опорах · 360° · гусёк демонтирован. Значения в тоннах, с учётом подвески и оснастки.</p><div class="table-scroll"><table class="load-table"><thead><tr><th scope="col">Вылет</th>${C.booms.map(l=>`<th scope="col">${f(l,1)} м</th>`).join('')}</tr></thead><tbody>${radii.map(r=>`<tr><th scope="row">${f(r)} м</th>${C.table.map(t=>{const row=t.rows.find(p=>p.r===r);return `<td class="${t.length===m.boomLength?(r===m.r?'is-selected':'is-column'):''}">${row?`<button data-table-radius="${r}" data-table-boom="${t.length}" aria-label="Стрела ${f(t.length,1)} м, вылет ${f(r)} м, грузоподъёмность ${f(row.capacity,1)} т">${f(row.capacity,1)}</button>`:'—'}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div><p class="source-caption">Нажмите значение, чтобы открыть эту конфигурацию на схеме. Основные столбцы заводской таблицы; столбцы телескопирования под нагрузкой не используются. <a href="${C.sourceUrl}#page=12" target="_blank" rel="noopener noreferrer">Liebherr, страница 12</a>.</p>`;
  }
  function parametersMarkup() {
    const id=state.task,m=assessment().m;
    const range=(name,label,value,min,max,step,unit,display)=>{const object={r:'вылет',height:'высоту',speed:'частоту вращения',damperA:'открытие заслонки A',damperB:'открытие заслонки B',B:'ширину B',L:'длину L',N:'силу N',ex:'смещение по B',ey:'смещение по L'}[name];return `<div class="parameter"><label class="parameter-label" for="param-${name}"><span>${label}</span><strong data-param-output="${name}">${display}</strong></label><div class="range-controls"><button class="step-button" data-step-field="${name}" data-delta="-${step}" aria-label="Уменьшить ${object}">−</button><input class="range-control" id="param-${name}" type="range" data-param="${name}" min="${min}" max="${max}" step="${step}" value="${value}" aria-valuetext="${display}"><button class="step-button" data-step-field="${name}" data-delta="${step}" aria-label="Увеличить ${object}">+</button></div><div class="range-limits" data-range-field="${name}"><span>${f(min,2)} ${unit}</span><span>${f(max,2)} ${unit}</span></div></div>`;};
    let html='';
    if(id==='crane'){
      html=`<div><div class="parameter-label"><span>Телескопическая стрела</span></div><div class="choice-row">${C.booms.map(l=>`<button data-choice="boomLength" data-value="${l}" aria-pressed="${l===m.boomLength}">${f(l,1)} м</button>`).join('')}</div></div>`+range('r','Вылет от оси вращения',m.r,m.minRadius,m.maxRadius,.1,'м',`${fix(m.r)} м`)+range('height','Отметка низа груза',m.height,0,C.constants.maxHeight,.1,'м',`${fix(m.height)} м`)+`<div class="mass-fields"><label class="mass-field"><span>Масса груза, т<small>Без стропов и подвески</small></span><input type="number" data-param="payload" min="0.1" max="40" step="0.1" value="${m.payload}" inputmode="decimal"></label><label class="mass-field"><span>Стропы и оснастка, т<small>0,12 т = 120 кг</small></span><input type="number" data-param="rigging" min="0" max="2" step="0.01" value="${m.rigging}" inputmode="decimal"></label><div class="mass-field"><span>Крюковая подвеска</span><strong>0,28 т</strong></div></div>`;
    }else if(id==='electrical')html=`<div class="parameter"><div class="parameter-label"><span>Номинальный ток Iₙ</span><strong>${f(m.inA)} А</strong></div><div class="choice-row">${M.nominal.map(n=>`<button data-choice="inA" data-value="${n}" aria-pressed="${n===m.inA}">${f(n)} А</button>`).join('')}</div></div><div class="parameter"><div class="parameter-label"><span>Отключающая способность Icn</span><strong>${f(m.icn,1)} кА</strong></div><div class="choice-row">${M.capacity.map(n=>`<button data-choice="icn" data-value="${n}" aria-pressed="${n===m.icn}">${f(n,1)} кА</button>`).join('')}</div></div>`;
    else if(id==='fan')html=range('speed','Частота вращения',m.speed,60,120,1,'%',`${f(m.speed)}%`)+range('damperA','Заслонка A · открытие',m.damperA,5,100,1,'%',`${f(m.damperA)}%`)+range('damperB','Заслонка B · открытие',m.damperB,5,100,1,'%',`${f(m.damperB)}%`);
    else html=['B','L','N','ex','ey'].map(k=>{const c=B.constants[k],labels={B:'Ширина B',L:'Длина L',N:'Вертикальная сила N',ex:'Смещение вдоль B',ey:'Смещение вдоль L'};return range(k,labels[k],m[k],c.min,c.max,c.step,k==='N'?'кН':'м',k==='N'?`${f(m.N)} кН`:`${fix(m[k],2)} м`);}).join('');
    return `<div class="parameters-form">${html}</div>${id==='electrical'?`<button class="sheet-action-link" data-save-electrical ${assessment().feasible?'':'disabled'}>${current().accepted?'Конфигурация сохранена':'Сохранить конфигурацию'}</button>`:''}<p class="small-note" style="margin-top:20px">${id==='crane'?'Вылет фиксируется на строке таблицы при отпускании. Высота груза 1,6 м; высота строповки 1,2 м.':id==='electrical'?'Номинал и Icn можно менять на корпусе автомата. При замене аппаратной конфигурации ввод отключается.':id==='fan'?'Частота и заслонки меняются с шагом 1%. Указано электрическое потребление. Расход каждой ветки — в пределах ±5% от цели.':'Размеры B и L независимы, шаг 0,05 м. Положение силы при изменении размеров сохраняется. N — суммарная вертикальная сила на уровне подошвы.'}</p>`;
  }
  function syncParameters() {
    if(sheetType!=='parameters')return;
    const v=current().values,m=assessment().m;
    $('sheet-body').querySelectorAll('[data-param]').forEach(input=>{
      const k=input.dataset.param;
      if(input.type==='number'&&document.activeElement===input)return;
      if(input.value!==String(v[k]))input.value=v[k];
      if(k==='r'){input.min=m.minRadius;input.max=m.maxRadius;const limits=$('sheet-body').querySelector('[data-range-field="r"]');if(limits){writeText(limits.firstElementChild,`${f(m.minRadius)} м`);writeText(limits.lastElementChild,`${f(m.maxRadius)} м`);}}
      const display=k==='r'||k==='height'?`${fix(v[k])} м`:['speed','damperA','damperB'].includes(k)?`${f(v[k])}%`:k==='payload'||k==='rigging'?`${f(v[k],2)} т`:k==='N'?`${f(v.N)} кН`:`${fix(v[k],2)} м`;
      attr(input,'aria-valuetext',display);
      const output=$('sheet-body').querySelector(`[data-param-output="${k}"]`);if(output)writeText(output,display);
    });
    $('sheet-body').querySelectorAll('[data-choice]').forEach(b=>attr(b,'aria-pressed',Number(b.dataset.value)===v[b.dataset.choice]));
    if(state.task==='electrical'){
      const labels=$('sheet-body').querySelectorAll('.parameter-label strong');
      if(labels[0])writeText(labels[0],`${f(v.inA)} А`);if(labels[1])writeText(labels[1],`${f(v.icn,1)} кА`);
      const save=$('sheet-body').querySelector('[data-save-electrical]');if(save){save.disabled=!assessment().feasible;writeText(save,current().accepted?'Конфигурация сохранена':'Сохранить конфигурацию');}
    }
  }
  function updateSheetFeedback() {
    if(!$('sheet-feedback'))return;
    const fb=lastResult||getFeedback();
    $('sheet-feedback').innerHTML=`<strong>${esc(fb.title)}</strong><p>${fb.rows.map(r=>`${esc(r.label)}: ${esc(r.value)}`).join(' · ')}</p>`;
  }
  function conditionsMarkup() {
    const id=state.task,m=assessment().m;
    if(id==='crane')return `<h3>Liebherr LTM 1050-3.1</h3><p>Схема связывает вылет, длину стрелы, массу и высоту груза. Четыре длины стрелы перенесены из одной заводской таблицы, чтобы сравнение не смешивало разные конфигурации.</p>${table([['Противовес','9 т'],['Конфигурация','На опорах; 360°; без гуська'],['Масса груза',`${fix(m.payload,2)} т`],['Оснастка',`${f(m.rigging*1000)} кг`],['Крюковая подвеска','280 кг; номинал 30,2 т'],['Всего подвешено',`${fix(m.totalMass,2)} т`],['Высота груза','1,6 м'],['Высота строповки','1,2 м']])}<h3>Как читается таблица</h3><p>Числа на дугах и в таблице — опубликованные значения. Грузоподъёмность проверяется на табличных вылетах. Во время перетягивания между строками нет выдуманного промежуточного значения; при отпускании выбирается ближайшая строка.</p><h3>Проверка высоты</h3><p>К отметке низа груза прибавляются его высота и строповка. Полученная отметка крюка сравнивается с высотой, приблизительно считанной с заводской диаграммы. Геометрия изображённой машины схематичная; расчёт высоты использует заводскую кривую.</p><p class="small-note">Это инструмент чтения брошюры. Для рабочего подъёма используют руководство и грузовые таблицы конкретной машины, её комплектацию и условия площадки. Ветер, опорное основание, препятствия и работа возле ВЛ здесь не проверяются.</p><h3>Первоисточник</h3><p><a href="${C.sourceUrl}#page=11" target="_blank" rel="noopener noreferrer">Официальная брошюра Liebherr LTM 1050-3.1</a>: с. 9 — подвески; с. 11 — диаграмма высот; с. 12 — грузовая таблица; с. 29 — примечания.</p>`;
    if(id==='electrical')return `<p>Ввод QS1 отключает фазу и нейтраль. Автомат QF1 защищает фазный провод, PE идёт прямо к корпусу нагрузки.</p>${table([['Ток нагрузки Ib',`${f(m.Ib)} А`],['Допустимый ток кабеля Iz',`${f(m.Iz)} А`],['Ожидаемый ток КЗ Iк',`${f(m.Ik,1)} кА`],['Линия','230 В · автомат характеристики C']])}<p class="formula">Ib ≤ Iₙ ≤ Iz<br>Icn ≥ Iк</p><h3>Три разных события</h3><p>При рабочем режиме движущиеся штрихи показывают, что цепь замкнута. Это условная визуализация переменного тока, а не направление движения электронов. Нагрузка нагревается при включении.</p><p>Перегрузка действует с задержкой. Если Ib ≥ 1,45 Iₙ, учебная сцена ускоренно показывает тепловое отключение. Задержка на экране не является реальным временем срабатывания. Для меньшего превышения Iₙ модель не обещает отключение в конкретный срок.</p><p>КЗ создаётся между L и N перед нагрузкой. При достаточном Icn и токе не ниже 10 Iₙ сцена показывает отключение QF1; ввод остаётся включён. Если Iк выше Icn, опыт останавливается: поведение аппарата за пределами его характеристики здесь не предсказывается.</p><p class="small-note">Фиксированные Ib, Iz и Iк — исходные данные задачи. Нагрев проводника показывается только при Ib &gt; Iz. Не рассчитываются петля КЗ, токовая селективность, тепловой импульс, УЗО и полная защита реальной установки.</p><h3>Источники</h3><p><a href="https://www.electrical-installation.org/enwiki/Practical_values_for_a_protective_scheme" target="_blank" rel="noopener noreferrer">Schneider Electric: условия выбора защиты</a> · <a href="https://www.electrical-installation.org/enwiki/Fundamental_characteristics_of_a_circuit-breaker" target="_blank" rel="noopener noreferrer">Характеристики автоматов и Icn</a>.</p>`;
    if(id==='fan')return `<p>Балансируйте две параллельные ветки общей сети. Каждой нужен свой расход с допуском ±5%; электрическое потребление ограничено.</p>${table([['Цель A',`${f(m.targetA)} м³/ч`],['Цель B',`${f(m.targetB)} м³/ч`],['Предел потребления',`${f(m.powerLimit,2)} кВт`],['Частота','60–120%'],['Открытие заслонок','5–100%'],['КПД вентилятора / двигателя','0,68 / 0,90']])}<p class="formula">Q = Qₐ + Qᵦ<br>Δpветки = KₐQₐ² = KᵦQᵦ²<br>Pэл = Q · Δp / (3600 · ηв · ηд)</p><p>Рабочая точка — пересечение характеристики вентилятора с характеристикой сети. Характеристика вентилятора задана квадратичной кривой; при изменении частоты применяется закон подобия. Общий участок и обе ветки имеют сопротивление, пропорциональное квадрату расхода.</p><p>Сопротивление заслонки растёт при закрытии: Kз = K₀[(100 / o)² − 1], где o — открытие в процентах. Это заданная учебная зависимость, а не характеристика реального изделия. При закрытии одной ветки меняется общий расход и давление, поэтому меняется и расход второй.</p><p class="small-note">Расход дан в м³/ч, давление — Па. Формула выше даёт мощность в ваттах; на экране показаны кВт. Плотность воздуха и КПД постоянны. Численные коэффициенты сети и кривая вентилятора заданы для исследования; это не подбор конкретного оборудования. Аэродинамический шум, помпаж и режимы двигателя не рассчитываются.</p><h3>Основа модели</h3><p><a href="${F.sourceUrl}" target="_blank" rel="noopener noreferrer">ASHRAE Handbook: Fans</a> · <a href="${F.amcaUrl}" target="_blank" rel="noopener noreferrer">AMCA 201-23: Fans and Systems</a>.</p>`;
    return `<p>Жёсткая прямоугольная подошва передаёт только сжатие. Перемещайте вертикальную силу в двух направлениях и меняйте B, L и N независимо.</p>${table([['Сила N',`${f(m.N)} кН`],['Размеры',`${fix(m.B,2)} × ${fix(m.L,2)} м`],['Смещение ex / ey',`${fix(m.ex,2)} / ${fix(m.ey,2)} м`],['Заданный предел',`${f(m.limit)} кПа`]])}<p class="formula">p(x, y) = max(0, a + bx + cy)<br>∫p dA = N<br>∫xp dA = N·ex · ∫yp dA = N·ey</p><p>Коэффициенты распределения находятся из равновесия вертикальной силы и двух моментов. Пока вся подошва сжата, давление линейно по всей площади. После отрыва края расчёт ведётся по оставшемуся пятну контакта; отрицательное давление не заменяется нулём без повторного уравновешивания.</p><p>Контур центрального ядра соответствует условию 6|ex| / B + 6|ey| / L ≤ 1. Внутри него контакт полный. При выходе равнодействующей за контур подошвы равновесия без растяжения нет.</p><p class="small-note">N — полная вертикальная равнодействующая на уровне подошвы. Значение ${f(m.limit)} кПа задано для сравнения и не является расчётным сопротивлением конкретного грунта. Не проверяются осадка, продавливание, армирование, сдвиг и несущая способность основания.</p><h3>Основа модели</h3><p><a href="https://www.fhwa.dot.gov/engineering/geotech/pubs/010943.pdf#page=127" target="_blank" rel="noopener noreferrer">FHWA, Shallow Foundations, GEC 6</a>: раздел 6.6 — эксцентрическое нагружение и контактные давления. Здесь линейная модель продолжена на смещение по двум осям решением уравнений равновесия.</p>`;
  }

  function explanationFormula() {
    const id=state.task,m=assessment().m;
    if(current().assertion==='no')return'';
    if(id==='crane')return table([['Груз',`${fix(m.payload,2)} т`],['Оснастка и подвеска',`${fix(m.rigging+m.hookMass,2)} т`],['Всего',`${fix(m.totalMass,2)} т`],['По таблице',m.exactRow?`${fix(m.capacity,2)} т`:'Между строками — не определено'],['Нужная отметка крюка',`${fix(m.hookHeight)} м`],['По диаграмме',`≈ ${fix(m.maxHookHeight)} м`]]);
    if(id==='electrical')return table([['Нагрузка ≤ номинал',`${f(m.Ib)} ${m.loadOK?'≤':'>'} ${f(m.inA)} А`],['Номинал ≤ допуск кабеля',`${f(m.inA)} ${m.cableOK?'≤':'>'} ${f(m.Iz)} А`],['Icn ≥ ток КЗ',`${f(m.icn,1)} ${m.capacityOK?'≥':'<'} ${f(m.Ik,1)} кА`]]);
    if(id==='fan')return table([['Частота',`${f(m.speed)}%`],['Расход A / B',`${f(m.qA)} / ${f(m.qB)} м³/ч`],['Электрическая мощность',`${fix(m.power,2)} кВт`],['Полное давление',`${f(m.pressure)} Па`],['Заслонки A / B',`${f(m.damperA)} / ${f(m.damperB)}%`]]);
    return table([['B × L',`${fix(m.B,2)} × ${fix(m.L,2)} м`],['Смещение ex / ey',`${fix(m.ex,2)} / ${fix(m.ey,2)} м`],['Минимальное давление',m.equilibrium?`${fix(m.pMin,1)} кПа`:'—'],['Максимальное давление',m.equilibrium?`${fix(m.pMax,1)} кПа`:'—'],['Площадь контакта',m.equilibrium?`${fix(m.contactArea,2)} м² (${f(m.contactRatio*100)}%)`:'Равновесия нет']]);
  }

  // The stable scene host owns pointer capture. SVG nodes are patched in place.
  function svgPoint(event) {
    const svg=$('scene-host').querySelector('svg');
    if(!svg||!svg.getScreenCTM())return null;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return{x:p.x,y:p.y};
  }
  function cranePointer(event) {
    const p=svgPoint(event);return p?window.CraneVisuals.unproject(p.x,p.y,sceneOptions):null;
  }
  function stepCraneRadius(value,direction) {
    const rows=C.tableFor(value.boomLength).rows;
    const choices=rows.filter(p=>direction>0?p.r>value.r+1e-8:p.r<value.r-1e-8);
    return {...value,r:choices.length?(direction>0?choices[0].r:choices[choices.length-1].r):value.r};
  }
  $('scene-host').addEventListener('pointerdown',event=>{
    if(event.button!==0||gesture)return;
    const handle=event.target.closest('[data-crane-drag],[data-drag]');
    if(!handle)return;
    const point=svgPoint(event);if(!point)return;
    const values={...current().values};
    if(state.task==='crane'){
      const plane=cranePointer(event),m=assessment().m;if(!plane)return;
      const tip=window.CraneVisuals.project({r:m.r,h:m.maxHookHeight},sceneOptions);
      const load=window.CraneVisuals.project({r:m.r,h:m.height+m.loadHeight/2},sceneOptions);
      const dTip=Math.hypot(point.x-tip.x,point.y-tip.y),dLoad=Math.hypot(point.x-load.x,point.y-load.y);
      const target=Math.min(dTip,dLoad)<28?(dTip<dLoad?'tip':'load'):handle.dataset.craneDrag;
      gesture={type:'crane',pointerId:event.pointerId,target,dr:plane.r-m.r,dh:plane.h-(target==='tip'?m.maxHookHeight:m.height+m.loadHeight/2)};
    }else if(handle.dataset.drag==='fan-speed'){
      const cx=Number(handle.dataset.cx),cy=Number(handle.dataset.cy);
      gesture={type:'fan-speed',pointerId:event.pointerId,cx,cy,lastAngle:Math.atan2(point.y-cy,point.x-cx),value:values.speed};
    }else if(['damperA','damperB'].includes(handle.dataset.drag)){
      const field=handle.dataset.drag,left=Number(handle.dataset.left),right=Number(handle.dataset.right),min=5,max=100;
      gesture={type:'damper',field,pointerId:event.pointerId,left,right,offset:point.x-(left+(values[field]-min)/(max-min)*(right-left))};
    }else if(state.task==='foundation'){
      const m=assessment().m,V=window.FoundationVisuals;
      const centers=[['base-load',{x:m.ex,y:m.ey}],['base-B',{x:m.B/2+.35,y:0}],['base-L',{x:0,y:m.L/2+.35}]].map(([kind,w])=>{const p=V.project(w,sceneOptions,m);return{kind,d:Math.hypot(point.x-p.x,point.y-p.y)};}).sort((a,b)=>a.d-b.d);
      const kind=centers[0].d<40?centers[0].kind:handle.dataset.drag;
      if(kind==='base-load'){
        const w=V.unproject(point.x,point.y,sceneOptions,m);
        gesture={type:'base-load',pointerId:event.pointerId,dx:w.x-m.ex,dy:w.y-m.ey};
      }else{
        const field=kind==='base-B'?'B':'L';
        gesture={type:'base-size',pointerId:event.pointerId,field,kind,offset:V.dragValue(kind,point,m,sceneOptions)-m[field]};
      }
    }
    if(gesture){event.preventDefault();$('scene-host').setPointerCapture(event.pointerId);$('scene-host').classList.add('dragging');}
  });
  $('scene-host').addEventListener('pointermove',event=>{
    if(!gesture||gesture.pointerId!==event.pointerId)return;
    event.preventDefault();
    if(gesture.type==='crane'){
      const p=cranePointer(event);if(!p)return;
      const v={...current().values},r=p.r-gesture.dr,h=p.h-gesture.dh;
      if(gesture.target==='tip'){
        const candidates=C.booms.map(l=>{const limits=C.range(l),rr=clamp(r,limits.min,limits.max),height=C.heightAt(l,rr);return{length:l,r:rr,distance:Math.hypot(rr-r,height-h)};});
        const best=candidates.reduce((a,b)=>b.distance<a.distance?b:a);
        changeValues({...v,r:best.r,boomLength:best.length});
      }else changeValues({...v,r,height:h-assessment().m.loadHeight/2});
    }else if(gesture.type==='fan-speed'){
      const p=svgPoint(event);if(!p)return;
      const angle=Math.atan2(p.y-gesture.cy,p.x-gesture.cx);
      let delta=angle-gesture.lastAngle;if(delta>Math.PI)delta-=Math.PI*2;if(delta< -Math.PI)delta+=Math.PI*2;
      gesture.value=clamp(gesture.value+delta/(Math.PI*1.5)*60,60,120);gesture.lastAngle=angle;
      changeValues({...current().values,speed:Math.round(gesture.value)});
    }else if(gesture.type==='damper'){
      const p=svgPoint(event);if(!p)return;
      changeValues({...current().values,[gesture.field]:5+(p.x-gesture.offset-gesture.left)/(gesture.right-gesture.left)*95});
    }else if(gesture.type==='base-load'){
      const p=svgPoint(event);if(!p)return;
      const w=window.FoundationVisuals.unproject(p.x,p.y,sceneOptions,assessment().m);
      changeValues({...current().values,ex:w.x-gesture.dx,ey:w.y-gesture.dy});
    }else if(gesture.type==='base-size'){
      const p=svgPoint(event);if(!p)return;
      const size=window.FoundationVisuals.dragValue(gesture.kind,p,assessment().m,sceneOptions)-gesture.offset;
      changeValues({...current().values,[gesture.field]:size});
    }
  });
  function finishPointer(event){if(gesture&&gesture.pointerId===event.pointerId){const crane=gesture.type==='crane';stopGesture();if(crane)changeValues(current().values,{snap:true});flushDraw();if(lastResult)announce(lastResult.title);}}
  $('scene-host').addEventListener('pointerup',finishPointer);
  $('scene-host').addEventListener('pointercancel',finishPointer);
  $('scene-host').addEventListener('lostpointercapture',event=>{if(gesture&&gesture.pointerId===event.pointerId){const crane=gesture.type==='crane';gesture=null;$('scene-host').classList.remove('dragging');if(crane)changeValues(current().values,{snap:true});}});
  function cycleField(field) {
    const options=field==='inA'?M.nominal:M.capacity,v=current().values;
    changeValues({...v,[field]:options[(options.indexOf(v[field])+1)%options.length]});
  }
  $('scene-host').addEventListener('click',event=>{
    if(state.task!=='electrical')return;
    const action=event.target.closest('[data-electrical-action]');
    if(action){runElectrical(action.dataset.electricalAction==='main'?'MAIN':'BREAKER');return;}
    const target=event.target.closest('[data-cycle-field]');if(target)cycleField(target.dataset.cycleField);
  });
  $('scene-host').addEventListener('keydown',event=>{
    const target=event.target.closest('[data-crane-drag],[data-drag],[data-cycle-field],[data-electrical-action]');if(!target)return;
    if(target.dataset.electricalAction&&(event.key==='Enter'||event.key===' ')){event.preventDefault();runElectrical(target.dataset.electricalAction==='main'?'MAIN':'BREAKER');return;}
    if(target.dataset.cycleField&&(event.key==='Enter'||event.key===' ')){event.preventDefault();cycleField(target.dataset.cycleField);return;}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const v={...current().values};
    if(state.task==='crane'){
      if(event.key==='ArrowLeft'||event.key==='ArrowRight')v.r=stepCraneRadius(v,event.key==='ArrowRight'?1:-1).r;
      if(event.key==='ArrowUp'||event.key==='ArrowDown'){
        if(target.dataset.craneDrag==='tip'){const i=C.booms.indexOf(v.boomLength);v.boomLength=C.booms[clamp(i+(event.key==='ArrowUp'?1:-1),0,C.booms.length-1)];}
        else v.height+=event.key==='ArrowUp'?.1:-.1;
      }
      if(event.key==='Home')v.r=C.range(v.boomLength).min;if(event.key==='End')v.r=C.range(v.boomLength).max;
    }else if(state.task==='fan'){
      const field=target.dataset.drag==='fan-speed'?'speed':target.dataset.drag,min=field==='speed'?60:5,max=field==='speed'?120:100;
      v[field]=event.key==='Home'?min:event.key==='End'?max:clamp(v[field]+(['ArrowUp','ArrowRight'].includes(event.key)?1:-1),min,max);
    }else if(state.task==='foundation'){
      if(target.dataset.drag==='base-load'){
        if(event.key==='Home'){v.ex=0;v.ey=0;}
        if(event.key==='End'){v.ex=v.B/2-.05;v.ey=v.L/2-.05;}
        if(event.key==='ArrowLeft')v.ex-=.05;if(event.key==='ArrowRight')v.ex+=.05;
        if(event.key==='ArrowUp')v.ey-=.05;if(event.key==='ArrowDown')v.ey+=.05;
      }else{
        const field=target.dataset.drag==='base-B'?'B':'L';
        v[field]=event.key==='Home'?1.5:event.key==='End'?4:v[field]+(['ArrowUp','ArrowRight'].includes(event.key)?.05:-.05);
      }
    }
    changeValues(v,{snap:state.task==='crane'});announce(getFeedback().title);
  });
  $('sheet-body').addEventListener('input',event=>{
    const field=event.target.dataset.param;if(field&&event.target.value!==''&&Number.isFinite(Number(event.target.value)))changeValues({...current().values,[field]:Number(event.target.value)});
  });
  $('sheet-body').addEventListener('change',event=>{
    const field=event.target.dataset.param;if(state.task==='crane'&&field)changeValues(current().values,{snap:true});
  });
  $('sheet-body').addEventListener('focusout',event=>{
    const input=event.target,field=input.dataset.param;
    if(field&&input.type==='number'){input.value=String(current().values[field]);syncParameters();}
  });
  $('sheet').addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-save-electrical')){saveElectrical();if(sheetType==='explanation')writeText(b,'Конфигурация сохранена');}
    else if(b.dataset.task){closeSheet();selectTask(b.dataset.task,0);}
    else if(b.hasAttribute('data-scenario')){const i=Number(b.dataset.scenario);closeSheet();selectTask(state.task,i);}
    else if(b.dataset.reopen){const[id,i]=b.dataset.reopen.split(':');closeSheet();restoreRecord(id,Number(i));}
    else if(b.hasAttribute('data-table-radius')){changeValues({...current().values,r:Number(b.dataset.tableRadius),boomLength:Number(b.dataset.tableBoom)},{snap:true});closeSheet();}
    else if(b.dataset.choice)changeValues({...current().values,[b.dataset.choice]:Number(b.dataset.value)},{snap:state.task==='crane'});
    else if(b.dataset.stepField){const field=b.dataset.stepField,delta=Number(b.dataset.delta),v={...current().values};if(state.task==='crane'&&field==='r')v.r=stepCraneRadius(v,delta>0?1:-1).r;else v[field]+=delta;changeValues(v,{snap:state.task==='crane'});}
    else if(b.hasAttribute('data-open-saved'))openSheet('saved');
    else if(b.hasAttribute('data-open-scenarios'))openSheet('scenarios');
    else if(b.hasAttribute('data-open-conditions'))openSheet('conditions');
    else if(b.hasAttribute('data-no-solution'))assertNoSolution();
    else if(b.hasAttribute('data-close-sheet'))closeSheet();
  });
  $('sheet').addEventListener('click',event=>{
    if(event.target!==$('sheet'))return;
    const r=$('sheet').getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeSheet();
  });
  $('sheet').addEventListener('close',()=>{sheetType=null;if(sheetOpener&&sheetOpener.isConnected)sheetOpener.focus({preventScroll:true});sheetOpener=null;});
  $('sheet-close').addEventListener('click',closeSheet);
  $('brand').addEventListener('click',()=>embedded?requestHostClose():openSheet('catalog'));
  $('catalog-button').addEventListener('click',()=>openSheet('catalog'));
  $('case-button').addEventListener('click',()=>openSheet('scenarios'));
  $('parameters-button').addEventListener('click',()=>openSheet('parameters'));
  $('conditions-button').addEventListener('click',()=>openSheet('conditions'));
  $('why-button').addEventListener('click',()=>openSheet('explanation'));
  $('reset-button').addEventListener('click',resetCurrent);
  $('accept-button').addEventListener('click',accept);
  $('desktop-context').addEventListener('click',event=>{if(event.target.closest('[data-open-conditions]'))openSheet('conditions');});
  $('table-button').addEventListener('click',()=>openSheet('load-table'));
  $('boom-options').addEventListener('click',event=>{
    const b=event.target.closest('[data-boom]');if(b)changeValues({...current().values,boomLength:Number(b.dataset.boom)},{snap:true});
  });
  $('motion-button').addEventListener('click',()=>{
    state.paused=!state.paused;
    syncMotion();
    $('motion-button').setAttribute('aria-label',state.paused?'Продолжить вращение вентилятора':'Остановить вращение вентилятора');
    $('motion-button').title=state.paused?'Продолжить вращение':'Остановить вращение';
    $('motion-button').innerHTML=state.paused?icon('<path d="m8 5 11 7-11 7V5Z"/>'):icon('<path d="M8 5v14M16 5v14"/>');
  });
  document.addEventListener('visibilitychange',syncMotion);
  reducedMotion.addEventListener('change',syncMotion);
  window.addEventListener('hashchange',()=>{if(embedded||disposed)return;const route=parseRoute();closeSheet();selectTask(route.id,route.index,false);});
  const fontProbe=document.createElement('span');fontProbe.setAttribute('aria-hidden','true');fontProbe.style.cssText='position:absolute;visibility:hidden;width:1rem;height:1rem;pointer-events:none';document.body.appendChild(fontProbe);
  let largeText=false;
  function detectTextSize(){const big=fontProbe.getBoundingClientRect().width>20;if(big!==largeText){largeText=big;document.body.classList.toggle('large-text',big);}}
  const observer=new ResizeObserver(()=>{detectTextSize();scheduleDraw();});
  observer.observe($('scene-host'));observer.observe(fontProbe);
  window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);persist();});
  if(embedded){
    document.body.classList.add('is-embedded');
    const label=typeof embedConfig.returnLabel==='string'?embedConfig.returnLabel.slice(0,48):'К практике';
    $('brand').innerHTML=icon('<path d="m14 6-6 6 6 6"/>')+`<span class="embed-return-long">${esc(label)}</span><span class="embed-return-short" aria-hidden="true">Назад</span>`;
    $('brand').setAttribute('aria-label',label);$('brand').title=label;
    const note=document.querySelector('.header-note');if(note)note.textContent='TE EN · Инженерная практика';
    window.TEEN_PRACTICE_HOST=Object.freeze({dispose});
    window.addEventListener('message',event=>{
      if(event.source!==window.parent||!event.data||event.data.channel!==hostChannel)return;
      if(event.data.type==='dispose'){dispose();notifyHost('disposed');}
    });
    document.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||event.defaultPrevented||disposed)return;
      event.preventDefault();event.stopPropagation();
      if($('sheet').open)closeSheet();else requestHostClose();
    });
  }
  window.TEEN_TYPOGRAPHY.start(document);
  const route=parseRoute();selectTask(route.id,route.index,false);
  notifyHost('ready',{task:state.task,index:state.index});
})();
