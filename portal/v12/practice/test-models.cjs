const assert=require('node:assert/strict');
const m=require('./models.js');
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const e=m.catalog.electrical.scenes;
assert.deepEqual(m.available('electrical',e[0]),[{inA:16,icn:4.5},{inA:16,icn:6},{inA:16,icn:10}]);
assert.deepEqual(m.available('electrical',e[1]),[{inA:20,icn:6},{inA:20,icn:10},{inA:25,icn:6},{inA:25,icn:10}]);
assert.deepEqual(m.available('electrical',e[2]),[]);
assert.equal(m.assess('electrical',{Ib:16,Iz:16,Ik:4.5},{inA:16,icn:4.5}).optimal,true);
assert.equal(m.assess('electrical',{Ib:16,Iz:16,Ik:4.501},{inA:16,icn:4.5}).optimal,false);
const f=m.catalog.fan.scenes;
assert.deepEqual(m.available('fan',f[0]),[{speed:115}]);
assert.deepEqual(m.available('fan',f[1]),[]);
assert.deepEqual(m.available('fan',f[2]),[{speed:110},{speed:111}]);
assert.equal(m.assess('fan',f[2],{speed:111}).optimal,false);
assert.equal(m.assess('fan',f[2],{speed:110}).optimal,true);
for(const [speed,q,p,pressure] of [[80,8000,2.048,512],[100,10000,4,800],[115,11500,6.0835,1058],[116,11600,6.243584,1076.48],[120,12000,6.912,1152]]){
  const v=m.calculate('fan',f[0],{speed});eq(v.q,q);eq(v.p,p);eq(v.pressure,pressure);
  eq((v.q/3600)*v.pressure/(v.p*1000),5/9);
}
const b=m.catalog.foundation.scenes;
assert.equal(m.available('foundation',b[0])[0].tick,52);
assert.equal(m.available('foundation',b[1])[0].tick,43);
assert.deepEqual(m.available('foundation',b[2]),[]);
assert.equal(m.assess('foundation',b[0],{tick:51}).feasible,false);
assert.equal(m.assess('foundation',b[0],{tick:52}).optimal,true);
assert.equal(m.assess('foundation',b[0],{tick:53}).feasible,true);
assert.equal(m.assess('foundation',b[0],{tick:53}).optimal,false);
for(const s of b)for(let tick=40;tick<=60;tick++){
  const v=m.calculate('foundation',s,{tick});eq(v.B*v.L,6);eq((v.pMin+v.pMax)/2*v.B*v.L,s.N);eq((v.pMax-v.pMin)*v.L*v.B*v.B/12,s.M);assert.ok(v.fullContact&&v.pMin>=0);
}
assert.deepEqual(m.sanitize('foundation',{tick:39}),{tick:40});
assert.deepEqual(m.sanitize('fan',{speed:Infinity}),{speed:100});
console.log('Passed: breaker choices and boundaries, fan operating points and efficiency, foundation equilibrium across all 63 states, discrete minima and impossible conditions.');
