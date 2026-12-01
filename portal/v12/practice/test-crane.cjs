'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const C=require('./crane-model.js');
let passed=0;
const check=(label,fn)=>{fn();passed++;console.log('PASS',label);};
const close=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<=e,`${a} != ${b}`);
function at(boomLength,r,extra={}){return C.calculate(0,{...C.initial(0),boomLength,r,...extra});}
check('CommonJS and browser expose same model contract',()=>{
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./crane-model.js'),'utf8'),ctx);
 assert.equal(ctx.window.CraneModel.constants.craneName,C.constants.craneName);
 assert.deepEqual(Array.from(ctx.window.CraneModel.booms),[16.7,22,27.3,32.6]);
});
check('Sanitizing non-finite inputs keeps complete bounded state',()=>{
 assert.deepEqual(C.sanitize({r:NaN,boomLength:Infinity,height:-9,payload:80,rigging:-4}),{r:14,boomLength:22,height:0,payload:40,rigging:0});
 assert.deepEqual(C.sanitize(null,1),C.initial(1));
 assert.equal(C.sanitize({boomLength:16.7,r:28}).r,12);
});
check('Four genuine table columns have the correct ranges and 56 cells',()=>{
 assert.deepEqual(C.table.map(t=>[t.length,t.minRadius,t.maxRadius,t.rows.length]),[[16.7,3,12,10],[22,3,18,13],[27.3,3,24,16],[32.6,4,28,17]]);
 assert.equal(C.table.reduce((n,t)=>n+t.rows.length,0),56);
 C.table.forEach(t=>t.rows.forEach((p,i)=>{assert.ok(p.capacity>0);if(i)assert.ok(p.r>t.rows[i-1].r);}));
});
check('Critical printed capacities are not mixed with adjacent boom columns',()=>{
 assert.equal(at(22,10).capacity,13.4);assert.equal(at(22,12).capacity,10.1);
 assert.equal(at(22,14).capacity,7.8);assert.equal(at(22,16).capacity,6.3);assert.equal(at(22,18).capacity,5.2);
 assert.equal(at(27.3,16).capacity,6.4);assert.equal(at(27.3,18).capacity,5.3);
 assert.equal(at(32.6,12).capacity,8);assert.equal(at(32.6,28).capacity,2.2);
});
check('Near-vertical capacities retain real non-monotonic table values',()=>{
 assert.equal(at(16.7,3).capacity,24.7);assert.equal(at(16.7,4).capacity,26.5);assert.equal(at(16.7,5).capacity,27.8);assert.equal(at(16.7,6).capacity,26);
});
check('All 56 imported cells are returned only at their exact radii',()=>{
 C.table.forEach(t=>t.rows.forEach(p=>{const m=at(t.length,p.r);assert.equal(m.exactRow,true);assert.equal(m.tableRadius,p.r);assert.equal(m.capacity,p.capacity);}));
});
check('Intermediate radius never invents a capacity or a lifting approval',()=>{
 const m=at(22,13,{height:2,payload:1});assert.equal(m.capacity,null);assert.equal(m.reserve,null);assert.equal(m.utilization,null);assert.equal(m.capacityFits,null);assert.equal(m.feasible,false);assert.equal(m.exactRow,false);assert.equal(m.nearestRow.r,14);assert.equal(m.nearestRow.capacity,7.8);
});
check('Release snap selects a real row, with defined midpoint tie',()=>{
 assert.equal(C.snapToTable({...C.initial(),r:12.9}).r,12);
 assert.equal(C.snapToTable({...C.initial(),r:13}).r,14);
 assert.equal(C.snapToTable({...C.initial(),r:13.1}).r,14);
 for(const t of C.table)for(let i=t.minRadius*10;i<=t.maxRadius*10;i++)assert.ok(t.rows.some(p=>p.r===C.snapToTable({...C.initial(),boomLength:t.length,r:i/10}).r));
});
check('Total suspended mass includes rigging and the verified hook block',()=>{
 const m=at(22,12);close(m.totalMass,9.4);close(m.reserve,0.7);close(m.utilization,100*9.4/10.1);close(m.hookMass,0.28);assert.equal(m.hookCapacity,30.2);assert.equal(m.feasible,true);
});
check('A nominal payload below capacity may still exceed gross capacity',()=>{
 const m=at(22,12,{payload:9.9,rigging:0.12,height:2});assert.ok(m.payload<m.capacity);assert.ok(m.totalMass>m.capacity);assert.equal(m.capacityFits,false);assert.equal(m.feasible,false);
});
check('Capacity boundary includes equality and rejects the next mass step',()=>{
 const equal=at(22,12,{payload:9.7,rigging:0.12,height:2});close(equal.totalMass,10.1);assert.equal(equal.capacityFits,true);
 assert.equal(at(22,12,{payload:9.8,rigging:0.12,height:2}).capacityFits,false);
});
check('Digitized height envelope agrees with visible chart anchor heights',()=>{
 close(C.heightAt(16.7,3),16.3250076,1e-5);
 close(C.heightAt(22,3),21.9327494,1e-5);
 close(C.heightAt(22,12),16.70,0.03);
 close(C.heightAt(27.3,24),3.030305,1e-5);
 close(C.heightAt(32.6,4),32.62437,1e-5);
 assert.equal(C.heightAt(22,20),null);assert.equal(C.heightAt(32.6,3),null);
});
check('Height envelopes are finite and descending over the plotted ranges',()=>{
 for(const t of C.table){let prev=Infinity;for(let i=t.minRadius*10;i<=t.maxRadius*10;i++){const h=C.heightAt(t.length,i/10);assert.ok(Number.isFinite(h)&&h>0);assert.ok(h<=prev+1e-4);prev=h;}}
});
check('Actual load bottom height includes both load height and sling height',()=>{
 const m=at(22,12,{height:12});close(m.hookHeight,14.8);close(m.heightReserve,m.maxHookHeight-14.8);assert.equal(m.geometryFits,true);
 assert.equal(at(22,12,{height:14}).geometryFits,false);
 assert.equal(at(22,12,{height:14}).capacityFits,true);
});
check('Longer boom solves height case but does not manufacture extra capacity',()=>{
 const s=C.initial(1);assert.equal(C.calculate(1,s).geometryFits,false);
 const middle=C.calculate(1,{...s,boomLength:27.3});assert.equal(middle.geometryFits,false);
 const longer=C.calculate(1,{...s,boomLength:32.6});assert.equal(longer.geometryFits,true);assert.equal(longer.capacity,8);assert.equal(longer.feasible,true);
 assert.ok(longer.capacity<C.calculate(1,s).capacity);
});
check('At distant radius all available selected booms remain overloaded',()=>{
 const s=C.initial(2);
 for(const length of [22,27.3,32.6]){const m=C.calculate(2,{...s,boomLength:length});assert.equal(m.r,16);assert.equal(m.capacityFits,false);}
 const repositioned=C.calculate(2,{...s,r:12});assert.equal(repositioned.feasible,true);
});
check('Hook block rating and available options respect current mass/height',()=>{
 const huge={...C.initial(),payload:40,height:0};assert.equal(C.assess(0,huge).possible,false);assert.equal(C.calculate(0,huge).hookFits,false);
 const high={...C.initial(),height:36,payload:1};assert.equal(C.assess(0,high).possible,false);
 const a=C.assess(0,C.initial()),b=C.assess(0,{...C.initial(),r:12});assert.equal(a.options,b.options);assert.ok(a.options.length>0);
});
console.log(`${passed} crane model checks passed`);
