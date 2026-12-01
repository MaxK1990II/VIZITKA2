/* TE EN · Deterministic teaching models. All checks use unrounded values. */
(function(root){
  'use strict';
  const EPS=1e-9;
  const nominal=[10,13,16,20,25], capacity=[3,4.5,6,10];
  const catalog={
    electrical:{id:'electrical',topic:'Электрика',title:'Подберите автомат',short:'Две характеристики. Одна линия.',teaser:'Соберите сочетание, которое проходит обе проверки.',action:'Подобрать',scenes:[
      {label:'Нагрузка 14 А',Ib:14,Iz:18,Ik:4.2},
      {label:'Нагрузка 19 А',Ib:19,Iz:25,Ik:5.6},
      {label:'Другой кабель',Ib:19,Iz:18,Ik:4.2}
    ],source:'Schneider Electric · Electrical Installation Guide',url:'https://www.electrical-installation.org/enwiki/Practical_values_for_a_protective_scheme'},
    fan:{id:'fan',topic:'ОВиК',title:'Поймайте нужный расход',short:'Больше воздуха. В пределах мощности.',teaser:'Настройте обороты и найдите границу двух условий.',action:'Настроить',scenes:[
      {label:'Расход 11 500 м³/ч',targetQ:11500,limitP:6.2},
      {label:'Расход 12 000 м³/ч',targetQ:12000,limitP:6.2},
      {label:'Мощность до 5,5 кВт',targetQ:11000,limitP:5.5}
    ],source:'ASHRAE Handbook · Fans, § 5, Table 2',url:'https://handbook.ashrae.org/Handbooks/S24/SI/S24_Ch21/S24_Ch21_si.aspx'},
    foundation:{id:'foundation',topic:'Конструкции',title:'Измените форму подошвы',short:'Та же площадь. Другое давление.',teaser:'Найдите минимальную ширину в заданных границах.',action:'Исследовать',scenes:[
      {label:'Момент 180 кН·м',N:600,M:180,limit:170},
      {label:'Момент 150 кН·м',N:600,M:150,limit:170},
      {label:'Давление до 150 кПа',N:600,M:180,limit:150}
    ],source:'FHWA GEC 6 · § 6.6, формулы 6-9 и 6-10, с. 121',url:'https://www.fhwa.dot.gov/engineering/geotech/pubs/010943.pdf#page=127'}
  };
  function initial(id){return id==='electrical'?{inA:10,icn:3}:id==='fan'?{speed:100}:{tick:40};}
  function sanitize(id,v){const d=initial(id);if(!v||typeof v!=='object')return d;if(id==='electrical')return {inA:nominal.includes(v.inA)?v.inA:d.inA,icn:capacity.includes(v.icn)?v.icn:d.icn};if(id==='fan')return{speed:Number.isInteger(v.speed)&&v.speed>=80&&v.speed<=120?v.speed:100};return{tick:Number.isInteger(v.tick)&&v.tick>=40&&v.tick<=60?v.tick:40};}
  function calculate(id,s,v){
    if(id==='electrical')return{...s,...v,loadOK:v.inA+EPS>=s.Ib,cableOK:v.inA<=s.Iz+EPS,capacityOK:Math.round(v.icn*1000)>=Math.round(s.Ik*1000)};
    if(id==='fan'){const ratio=v.speed/100;return{...s,...v,ratio,q:10000*ratio,p:4*ratio**3,pressure:800*ratio**2};}
    const B=v.tick/20,L=6/B,e=s.M/s.N,mean=s.N/6,delta=mean*6*e/B;
    return{...s,...v,B,L,e,mean,pMin:mean-delta,pMax:mean+delta,fullContact:e<=B/6+EPS};
  }
  function meets(id,m){return id==='electrical'?m.loadOK&&m.cableOK&&m.capacityOK:id==='fan'?m.q+EPS>=m.targetQ&&m.p<=m.limitP+EPS:m.pMax<=m.limit+EPS&&m.fullContact;}
  function available(id,s){
    if(id==='electrical')return nominal.flatMap(inA=>capacity.map(icn=>({inA,icn}))).filter(v=>meets(id,calculate(id,s,v)));
    const low=id==='fan'?80:40,high=id==='fan'?120:60,key=id==='fan'?'speed':'tick';
    return Array.from({length:high-low+1},(_,i)=>({[key]:i+low})).filter(v=>meets(id,calculate(id,s,v)));
  }
  function assess(id,s,v){const m=calculate(id,s,v),options=available(id,s),feasible=meets(id,m);const optimal=feasible&&(id==='electrical'||v[id==='fan'?'speed':'tick']===options[0][id==='fan'?'speed':'tick']);return{m,options,feasible,optimal,possible:options.length>0};}
  root.LabModel=Object.freeze({catalog,nominal,capacity,initial,sanitize,calculate,meets,available,assess});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.LabModel;
})(typeof window==='undefined'?globalThis:window);
