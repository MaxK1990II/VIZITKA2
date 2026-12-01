/* TE EN Practice V4 · Liebherr LTM 1050-3.1.
 * Capacity: official metric brochure p12, upper 9t / 360deg table, main columns.
 * Height: approximate reading of the vector lifting-height diagram p11.
 * No capacity interpolation, extrapolation or fictitious continuous load curve.
 * See docs/CRANE_SOURCES.md for the exact source, transcription and assumptions.
 */
(function (root) {
  'use strict';
  const EPS = 1e-8;
  const SOURCE = 'https://assets-cdn.liebherr.com/versions/01a20dce-f9ac-7a3a-9919-17bc4d0229dc/original/';
  const PRODUCT = 'https://www.liebherr.com/en-int/mobile-and-crawler-cranes/mobile-cranes/ltm-mobile-cranes/ltm-1050-3-1-5387254';
  const constants = Object.freeze({
    craneName:'Liebherr LTM 1050-3.1', ballast:9, slew:360,
    hookMass:0.28, hookCapacity:30.2, loadHeight:1.6, slingHeight:1.2,
    // Drawing reconstruction only; these are not certified crane dimensions.
    pivotX:-3.25, pivotY:3.84, diagramHeadroom:3,
    minRadius:3, maxRadius:28, radiusStep:0.1,
    minHeight:0, maxHeight:36, heightStep:0.1, epsilon:EPS,
    sourceUrl:SOURCE, productUrl:PRODUCT, capacityPage:12, heightPage:11, hookPage:9, notesPage:29
  });
  const booms = Object.freeze([16.7,22,27.3,32.6]);
  // Each [radius m, capacity t] is a printed cell of the upper table on p12.
  // The adjacent ** columns concern telescoping under load and are NOT used.
  const rawRows = {
    '16.7':[[3,24.7],[4,26.5],[5,27.8],[6,26],[7,21.8],[8,18.5],[9,15.5],[10,13.1],[11,11.4],[12,10]],
    '22':[[3,24.6],[4,25.1],[5,24.2],[6,22.7],[7,21],[8,18.6],[9,15.6],[10,13.4],[11,11.5],[12,10.1],[14,7.8],[16,6.3],[18,5.2]],
    '27.3':[[3,17],[4,16.6],[5,16],[6,15.3],[7,14.4],[8,13.4],[9,12.5],[10,11.6],[11,10.8],[12,10.1],[14,7.8],[16,6.4],[18,5.3],[20,4.3],[22,3.6],[24,3]],
    '32.6':[[4,11.5],[5,11.3],[6,11],[7,10.7],[8,10.2],[9,9.7],[10,9.2],[11,8.6],[12,8],[14,7.1],[16,6.4],[18,5.4],[20,4.4],[22,3.7],[24,3.1],[26,2.7],[28,2.2]]
  };
  // Cubic control points digitized from the vector paths of official p11.
  // Units are chart metres (r, maximum hook height); output remains approximate.
  const heightCurves = {
    '16.7':[[[3.0010878,16.3250076],[7.048445,14.6913176],[10.253715,11.558212],[11.9999502,7.6473401]]],
    '22':[[[3.0009983,21.9327494],[10.3391391,19.7582633],[16.0199948,13.9260468],[18.0012502,6.5327659]]],
    '27.3':[[[3.0010558,27.4150107],[11.5767812,25.3980897],[18.6520946,19.3663433],[22.0013425,11.2171554]],[[22.0013169,11.2171043],[23.074989,8.604771],[23.7363285,5.8427537],[23.9631413,3.030305]]],
    '32.6':[[[4.0010974,32.62437],[15.5205217,29.9963766],[24.7167129,21.3404891],[28.0373152,10.0000618]]]
  };
  function clamp(v,lo,hi) { return Math.min(hi,Math.max(lo,v)); }
  function finite(v,fallback) { return typeof v==='number'&&Number.isFinite(v)?v:fallback; }
  function round(v,step) { return Math.round(v/step)*step; }
  function nearestBoom(length) {
    if(!Number.isFinite(length))return 22;
    return booms.reduce((a,b)=>Math.abs(b-length)<Math.abs(a-length)?b:a,booms[0]);
  }
  function cubic(points,t,axis) {
    const u=1-t;
    return u*u*u*points[0][axis]+3*u*u*t*points[1][axis]+3*u*t*t*points[2][axis]+t*t*t*points[3][axis];
  }
  function heightAt(length,radius) {
    const rows=rawRows[String(length)], curves=heightCurves[String(length)];
    if(!rows||!curves||!Number.isFinite(radius)||radius<rows[0][0]-EPS||radius>rows[rows.length-1][0]+EPS)return null;
    const segment=curves.find(c=>radius<=c[3][0]+EPS)||curves[curves.length-1];
    if(radius<=segment[0][0])return segment[0][1];
    if(radius>=segment[3][0])return segment[3][1];
    let lo=0,hi=1;
    for(let i=0;i<30;i++) {
      const t=(lo+hi)/2;
      if(cubic(segment,t,0)<radius)lo=t;else hi=t;
    }
    return cubic(segment,(lo+hi)/2,1);
  }
  const table = Object.freeze(booms.map(length=>{
    const rows=Object.freeze(rawRows[String(length)].map(([r,capacity])=>Object.freeze({r,capacity,height:heightAt(length,r)})));
    return Object.freeze({length,boomLength:length,minRadius:rows[0].r,maxRadius:rows[rows.length-1].r,rows});
  }));
  function tableFor(length) { return table.find(t=>t.length===nearestBoom(length)); }
  function range(length) { const t=tableFor(length);return {min:t.minRadius,max:t.maxRadius,step:0.1}; }
  const scenes=Object.freeze([
    Object.freeze({id:'crane-1',label:'Оборудование 9 т',title:'Хватит ли грузоподъёмности?',description:'Подъём оборудования: груз 9 т, оснастка 120 кг, подвеска 280 кг. Измените вылет и сравните с таблицей.',loadHeight:1.6,slingHeight:1.2,initial:Object.freeze({r:14,boomLength:22,height:12,payload:9,rigging:0.12})}),
    Object.freeze({id:'crane-2',label:'На высокую отметку',title:'Какая стрела достанет до отметки?',description:'Низ оборудования должен оказаться на отметке 21 м. Сравните длины стрелы при одном вылете.',loadHeight:1.6,slingHeight:1.2,initial:Object.freeze({r:12,boomLength:22,height:21,payload:6,rigging:0.2})}),
    Object.freeze({id:'crane-3',label:'Дальний вылет',title:'Поможет ли удлинение стрелы?',description:'На вылете 16 м требуется поднять груз 8 т. Проверьте, даёт ли более длинная стрела нужную грузоподъёмность.',loadHeight:1.6,slingHeight:1.2,initial:Object.freeze({r:16,boomLength:27.3,height:7,payload:8,rigging:0.12})})
  ]);
  const conditions=Object.freeze([
    'Таблица Liebherr LTM 1050-3.1: противовес 9 т, работа на опорах, 360°, телескопическая стрела, демонтированный гусёк.',
    'Используются основные столбцы таблицы; телескопирование под нагрузкой не моделируется.',
    'В массу входят груз, оснастка и крюковая подвеска 0,28 т. Подвеска из брошюры имеет номинал 30,2 т.',
    'Грузоподъёмность определяется только в опубликованных строках. Между ними программа не интерполирует значения.',
    'Высота крюка приблизительно считана с заводской диаграммы. Высота груза 1,6 м и строповки 1,2 м заданы для примера.',
    'Для рабочего подъёма нужны руководство и грузовые таблицы конкретной машины, её конфигурация и условия площадки.'
  ]);
  function sceneAt(index) { return scenes[Number.isInteger(index)&&index>=0&&index<scenes.length?index:0]; }
  function initial(index=0) { return Object.assign({},sceneAt(index).initial); }
  function sanitize(value,index=0) {
    const fallback=initial(index),v=value&&typeof value==='object'?value:{};
    const boomLength=nearestBoom(finite(v.boomLength,fallback.boomLength));
    const limits=range(boomLength);
    return {
      r:Number(round(clamp(finite(v.r,fallback.r),limits.min,limits.max),0.1).toFixed(1)),
      boomLength,
      height:Number(round(clamp(finite(v.height,fallback.height),0,36),0.1).toFixed(1)),
      payload:Number(round(clamp(finite(v.payload,fallback.payload),0.1,40),0.1).toFixed(1)),
      rigging:Number(round(clamp(finite(v.rigging,fallback.rigging),0,2),0.01).toFixed(2))
    };
  }
  function nearestRow(length,radius) {
    const t=tableFor(length);
    // An equal-distance tie chooses the larger radius, but this is only an UI
    // snap destination. It is NOT a general conservative capacity rule.
    return t.rows.reduce((a,b)=>Math.abs(b.r-radius)<=Math.abs(a.r-radius)+EPS?b:a,t.rows[0]);
  }
  function snapToTable(value,index=0) {
    const v=sanitize(value,index);
    v.r=nearestRow(v.boomLength,v.r).r;
    return v;
  }
  function calculate(index,value) {
    const v=sanitize(value,index),scene=sceneAt(index),t=tableFor(v.boomLength);
    const row=t.rows.find(p=>Math.abs(p.r-v.r)<=EPS)||null;
    const nearest=nearestRow(v.boomLength,v.r);
    const totalMass=v.payload+v.rigging+constants.hookMass;
    const blockLoad=v.payload+v.rigging;
    const hookHeight=v.height+scene.loadHeight+scene.slingHeight;
    const maxHookHeight=heightAt(v.boomLength,v.r);
    const heightReserve=maxHookHeight-hookHeight;
    const geometryFits=heightReserve>=-EPS;
    const hookFits=blockLoad<=constants.hookCapacity+EPS;
    const capacity=row?row.capacity:null;
    const reserve=row?capacity-totalMass:null;
    const utilization=row?100*totalMass/capacity:null;
    const capacityFits=row?reserve>=-EPS:null;
    return Object.assign({},v,{
      model:constants.craneName,scene,hookMass:constants.hookMass,hookCapacity:constants.hookCapacity,
      totalMass,blockLoad,hookFits,loadHeight:scene.loadHeight,slingHeight:scene.slingHeight,
      hookHeight,maxHookHeight,heightReserve,geometryFits,
      exactRow:!!row,capacity,tableRadius:row?row.r:null,nearestRow:nearest,
      reserve,utilization,capacityFits,feasible:!!row&&capacityFits&&geometryFits&&hookFits,
      minRadius:t.minRadius,maxRadius:t.maxRadius,
      // The drawn boom end is schematic. The actual height check uses the
      // digitized maximum-hook-height envelope, not this visual offset.
      tipHeight:maxHookHeight+constants.diagramHeadroom,
      pivotX:constants.pivotX,pivotY:constants.pivotY,spectrum:table,
      approximateHeight:true
    });
  }
  const optionsCache=new Map();
  function assess(index,value) {
    const m=calculate(index,value);
    const cacheKey=[m.scene.id,m.payload,m.rigging,m.height].join('|');
    let options=optionsCache.get(cacheKey);
    if(!options){
      options=[];
      table.forEach(t=>t.rows.forEach(row=>{
        const required=m.height+m.loadHeight+m.slingHeight;
        if(row.capacity-m.totalMass>=-EPS&&row.height-required>=-EPS&&m.hookFits)options.push(Object.freeze({boomLength:t.length,r:row.r,capacity:row.capacity,height:row.height}));
      }));
      Object.freeze(options);
      if(optionsCache.size>=16)optionsCache.delete(optionsCache.keys().next().value);
      optionsCache.set(cacheKey,options);
    }
    return {m,feasible:m.feasible,optimal:m.feasible,possible:options.length>0,options};
  }
  const api=Object.freeze({constants,booms,table,spectrum:table,scenes,catalog:scenes,conditions,sourceUrl:SOURCE,productUrl:PRODUCT,initial,sanitize,calculate,assess,heightAt,nearestRow,tableFor,range,snapToTable});
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.CraneModel=api;
})(typeof window==='object'?window:typeof globalThis==='object'?globalThis:this);
