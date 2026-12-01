/* TE EN V5 · Fan / two-branch network. Educational coefficients, not a product curve. */
(function(root){
  'use strict';
  const EPS=1e-9;
  const constants=Object.freeze({
    minSpeed:60,maxSpeed:120,minOpening:5,maxOpening:100,
    referenceShutoffPressure:1000,referenceFreeFlow:20000,
    commonResistance:1.2e-6,baseResistanceA:1.2e-5,
    baseResistanceB:2.8e-5,damperResistance:1.2e-5,
    fanEfficiency:.68,motorEfficiency:.90,density:1.20,tolerance:.05
  });
  const sourceUrl='https://handbook.ashrae.org/Handbooks/S24/SI/S24_Ch21/S24_Ch21_si.aspx';
  const amcaUrl='https://www.amca.org/assets/resources/public/Standards%20for%20Member%20Download/amca-201-23.pdf';
  const scenarioData=[
    {label:'Две комнаты',title:'Сбалансируйте две ветки',goal:'Дайте каждой комнате по 4 000 м³/ч.',targetA:4000,targetB:4000,powerLimit:2.3,baseB:2.8e-5,addedResistanceB:0,initial:{speed:85,damperA:100,damperB:75},witness:{speed:84,damperA:64,damperB:95}},
    {label:'Дальняя ветка',title:'Воздух в дальней ветке',goal:'Сопротивление B выросло. Верните 4 000 м³/ч в обе ветки.',targetA:4000,targetB:4000,powerLimit:3.5,baseB:5e-5,addedResistanceB:2.2e-5,initial:{speed:85,damperA:65,damperB:75},witness:{speed:102,damperA:49,damperB:100}},
    {label:'Предел мощности',title:'Баланс и мощность',goal:'В A — 3 000, в B — 5 000 м³/ч. Уложитесь в 2,75 кВт.',targetA:3000,targetB:5000,powerLimit:2.75,baseB:2.8e-5,addedResistanceB:0,initial:{speed:105,damperA:60,damperB:70},witness:{speed:96,damperA:39,damperB:100}}
  ];
  const scenes=Object.freeze(scenarioData.map(s=>Object.freeze({...s,
    minA:s.targetA*(1-constants.tolerance),maxA:s.targetA*(1+constants.tolerance),
    minB:s.targetB*(1-constants.tolerance),maxB:s.targetB*(1+constants.tolerance),
    initial:Object.freeze(s.initial),witness:Object.freeze(s.witness)
  })));
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const sceneAt=i=>scenes[Number.isInteger(i)&&i>=0&&i<scenes.length?i:0];
  function initial(index=0){return {...sceneAt(index).initial};}
  function sanitize(v,index=0){
    const fallback=initial(index);v=v&&typeof v==='object'?v:{};
    const value=(key,min,max)=>{const n=Number(v[key]);return Number.isFinite(n)?clamp(Math.round(n),min,max):fallback[key];};
    return {speed:value('speed',60,120),damperA:value('damperA',5,100),damperB:value('damperB',5,100)};
  }
  function calculate(index=0,values){
    const s=sceneAt(index),v=sanitize(values,index),ratio=v.speed/100;
    const damperA=constants.damperResistance*((100/v.damperA)**2-1);
    const damperB=constants.damperResistance*((100/v.damperB)**2-1);
    const resistanceA=constants.baseResistanceA+damperA;
    const resistanceB=s.baseB+damperB;
    const conductanceA=1/Math.sqrt(resistanceA),conductanceB=1/Math.sqrt(resistanceB);
    const parallelResistance=1/(conductanceA+conductanceB)**2;
    const curveCoefficient=constants.referenceShutoffPressure/constants.referenceFreeFlow**2;
    const systemResistance=constants.commonResistance+parallelResistance;
    const totalQ=Math.sqrt(constants.referenceShutoffPressure*ratio**2/(curveCoefficient+systemResistance));
    const qA=totalQ*conductanceA/(conductanceA+conductanceB),qB=totalQ-qA;
    const pressureBranches=parallelResistance*totalQ**2;
    const lossCommon=constants.commonResistance*totalQ**2;
    const pressure=lossCommon+pressureBranches;
    const airPower=totalQ/3600*pressure/1000;
    const shaftPower=airPower/constants.fanEfficiency;
    const power=shaftPower/constants.motorEfficiency;
    const aOK=qA+EPS>=s.minA&&qA<=s.maxA+EPS;
    const bOK=qB+EPS>=s.minB&&qB<=s.maxB+EPS;
    const powerOK=power<=s.powerLimit+EPS;
    return {...v,index:scenes.indexOf(s),label:s.label,title:s.title,goal:s.goal,
      ratio,qA,qB,totalQ,pressure,power,airPower,shaftPower,
      pressureBranches,lossCommon,resistanceA,resistanceB,parallelResistance,systemResistance,curveCoefficient,
      damperLossA:damperA*qA**2,damperLossB:damperB*qB**2,
      baseLossA:constants.baseResistanceA*qA**2,baseLossB:s.baseB*qB**2,
      addedResistanceB:s.addedResistanceB,addedLossB:s.addedResistanceB*qB**2,
      targetA:s.targetA,targetB:s.targetB,minA:s.minA,maxA:s.maxA,minB:s.minB,maxB:s.maxB,powerLimit:s.powerLimit,
      aOK,bOK,powerOK,feasible:aOK&&bOK&&powerOK,
      imbalance:100*(qA/s.targetA-qB/s.targetB),fanEfficiency:constants.fanEfficiency,motorEfficiency:constants.motorEfficiency
    };
  }
  function assess(index=0,values){
    const m=calculate(index,values),witness=sceneAt(index).witness;
    // A verified witness proves feasibility. options is not an exhaustive list.
    const possible=calculate(index,witness).feasible;
    return {m,feasible:m.feasible,optimal:m.feasible,possible,options:possible?[{...witness}]:[]};
  }
  const api=Object.freeze({scenes,initial,sanitize,calculate,assess,constants,sourceUrl,amcaUrl});
  root.FanModel=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
