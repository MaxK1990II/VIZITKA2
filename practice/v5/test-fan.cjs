'use strict';
const assert=require('node:assert/strict');
const F=require('./fan-model.js');
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);
let tests=0;function test(name,fn){fn();tests++;console.log('✓ '+name);}
test('Conservation of flow at the branch junction',()=>{
 for(let i=0;i<3;i++)for(const v of [{speed:60,damperA:5,damperB:100},{speed:120,damperA:100,damperB:5},{speed:87,damperA:42,damperB:69}]){const m=F.calculate(i,v);near(m.qA+m.qB,m.totalQ);}
});
test('Both parallel branches have the same pressure drop',()=>{
 const m=F.calculate(0,{speed:98,damperA:48,damperB:83});near(m.resistanceA*m.qA*m.qA,m.pressureBranches);near(m.resistanceB*m.qB*m.qB,m.pressureBranches);
});
test('Analytical operating point lies on both fan and system curves',()=>{
 for(let i=0;i<3;i++){const m=F.calculate(i,F.initial(i));near(m.pressure,1000*m.ratio**2-m.curveCoefficient*m.totalQ**2);near(m.pressure,m.systemResistance*m.totalQ**2);}
});
test('Fixed openings obey Q~n, pressure~n², electrical power~n³ under fixed efficiency',()=>{
 const a=F.calculate(0,{speed:80,damperA:64,damperB:95}),b=F.calculate(0,{speed:100,damperA:64,damperB:95});near(b.totalQ/a.totalQ,1.25);near(b.pressure/a.pressure,1.25**2);near(b.power/a.power,1.25**3);
});
test('Closing A reduces A flow and increases B flow at the same speed',()=>{
 const a=F.calculate(0,{speed:90,damperA:100,damperB:100}),b=F.calculate(0,{speed:90,damperA:50,damperB:100});assert.ok(b.qA<a.qA);assert.ok(b.qB>a.qB);assert.ok(b.totalQ<a.totalQ);
});
test('Added B resistance reduces B and raises A when controls are unchanged',()=>{
 const v={speed:90,damperA:65,damperB:90},a=F.calculate(0,v),b=F.calculate(1,v);assert.ok(b.qB<a.qB);assert.ok(b.qA>a.qA);assert.ok(b.addedLossB>0);
});
test('Power accounts separately for air, fan shaft and motor efficiency',()=>{
 const m=F.calculate(0,F.initial(0));near(m.airPower,m.totalQ/3600*m.pressure/1000);near(m.shaftPower*m.fanEfficiency,m.airPower);near(m.power*m.motorEfficiency,m.shaftPower);
});
test('Damper loss vanishes at fully open, while branch resistance remains positive',()=>{
 const m=F.calculate(0,{speed:100,damperA:100,damperB:100});near(m.damperLossA,0);near(m.damperLossB,0);assert.ok(m.resistanceA>0&&m.resistanceB>0);
});
test('Each scenario has a verified feasible witness and an unsolved initial state',()=>{
 F.scenes.forEach((s,i)=>{assert.ok(F.assess(i,s.witness).feasible);assert.ok(F.assess(i,F.initial(i)).possible);assert.equal(F.assess(i,F.initial(i)).feasible,false);});
});
test('Scenario 3 rejects balanced airflows when electrical power is too high',()=>{
 const m=F.calculate(2,{speed:100,damperA:39,damperB:100});assert.ok(m.aOK&&m.bOK);assert.equal(m.powerOK,false);assert.equal(m.feasible,false);
});
test('All control-range corners are finite and have positive flows',()=>{
 for(let i=0;i<3;i++)for(const speed of [60,120])for(const damperA of [5,100])for(const damperB of [5,100]){
  const m=F.calculate(i,{speed,damperA,damperB});for(const key of ['qA','qB','totalQ','pressure','power'])assert.ok(Number.isFinite(m[key])&&m[key]>0,key);
 }
});
test('Sanitize clamps rounded values and replaces non-finite input',()=>{
 assert.deepEqual(F.sanitize({speed:999,damperA:-10,damperB:NaN},0),{speed:120,damperA:5,damperB:75});assert.deepEqual(F.sanitize(null,1),F.initial(1));
});
console.log(`${tests} fan-network tests passed.`);
