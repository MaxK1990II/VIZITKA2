import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

const html = readFileSync(new URL('../portal/v12/site/assets/practice-yard.html', import.meta.url), 'utf8')
const source = html.match(/<script id="yard-model">([\s\S]*?)<\/script>/)[1]
const { initial, valid, transfer, calculate } = Function(source + '; return Yard')()
const near = (actual, expected) => assert.ok(Number.isFinite(actual) && Math.abs(actual-expected)<1e-8, actual+' ≠ '+expected)

test('teen-yard-v1 · баланс с грузом и без, моменты относительно задней оси', () => {
  const state = initial(0)
  const a = calculate(0,state)
  near(a.front,563.094)
  near(a.rear,202.086)
  near(a.moment,599.391)
  near(a.wheel,140.7735)
  near(a.wheelPressure,703.8675)
  near(a.corner,24.525)
  near(a.cornerPressure,613.125)
  for (const reach of [2.2,4.7,7.2]) for (const air of [true,false,true]) {
    const s=calculate(0,{...state,air,reach})
    near(s.front+s.rear+s.weight,863.28)
    near(s.front*6.5,637.65*3.5+(air?127.53*(reach+6.5):0))
    if(!air) {
      near(s.front,343.35)
      near(s.rear,294.3)
      near(s.corner,56.4075)
    }
  }
})

test('Toplift · границы, эксцентриситет и отсутствие экстраполяции',()=>{
  const s=initial(0)
  s.reach=7.2
  assert.equal(calculate(0,s).chart,'within')
  s.boxes[1].m=13.00001
  assert.equal(calculate(0,s).chart,'over')
  s.boxes[1].e=.23
  assert.equal(calculate(0,s).chart,'offset')
  s.air=false
  near(calculate(0,s).corner,62.78402943)
  assert.throws(()=>calculate(0,{...s,reach:4.70001}))
  assert.throws(()=>calculate(0,{...s,boxes:[]}))
  s.boxes[0].m=NaN
  assert.throws(()=>calculate(0,s))
})

test('ветер · штиль, симметрия, отражение и смещение',()=>{
  const s=initial(1)
  const calm=calculate(1,{...s,v:0})
  near(calm.left,98.1)
  near(calm.right,98.1)
  near(calm.net,0)
  near(calm.pull,2.4)
  const a=calculate(1,s)
  near(a.force,9.041056128)
  near(a.moment,23.425376427648)
  near(a.left,87.91505372710955)
  near(a.left,calculate(1,{...s,dir:-1}).right)
  s.boxes[1].e=.23
  near(calculate(1,{...s,v:0}).left,88.29)
  assert.throws(()=>calculate(1,{...s,v:-1}))
})

test('две линии опирания · граница контакта отдельно от предела трения',()=>{
  const s=initial(1)
  s.boxes.forEach(b=>b.m=3)
  const limit=33.997403953930466
  const at=v=>calculate(1,{...s,v})
  assert.ok(at(limit-.00001).left>0)
  near(at(limit).left,0)
  assert.equal(at(limit).contact,'edge')
  assert.equal(at(limit+.00001).left,null)
  assert.equal(at(32).slip,'over')
  assert.equal(at(32).contact,'both')
  s.mu=.6
  assert.equal(at(34).slip,'below')
  assert.equal(at(34).contact,'lost')
})

test('сетка · баланс двух тросов и мачт, направление и область провиса',()=>{
  const s=initial(1)
  const a=calculate(1,s)
  near(a.net,5.76)
  near(a.pull,7.58946638440411)
  near(a.tension,7.7397674383666075)
  near(a.baseMoment,61.79895144741535)
  near(a.vertical,.96)
  near(a.transverse,2.88)
  const b=calculate(1,{...s,dir:-1})
  near(b.transverse,-2.88)
  near(b.tension,a.tension)
  for(const sag of [3,10]) {
    const z=calculate(1,{...s,sag})
    near(z.pull*4*z.dip/12,Math.hypot(1.44,.48))
  }
  for (const sag of [0,2.999,10.001,Infinity]) assert.throws(()=>calculate(1,{...s,sag}))
})

test('копия · только уложенное, независимая геометрия и настройки',()=>{
  const a=initial(0), b={...initial(1),v:7,span:16,sag:9}
  assert.deepEqual(transfer(a,b).boxes,[a.boxes[0]])
  a.air=false
  a.boxes[1].m=14.7
  a.boxes[1].e=-.15
  const c=transfer(a,b)
  assert.deepEqual(c,{...b,boxes:a.boxes})
  c.boxes[1].e=0
  c.boxes.pop()
  assert.equal(a.boxes[1].e,-.15)
  assert.equal(b.boxes[1].m,10)
  a.boxes.pop()
  a.air=true
  assert.throws(()=>transfer(a,b))
  for(const patch of [{version:0},{boxes:[{}]},{boxes:[{...a.boxes[0],z:1}]},{v:'7'},{dir:0},{span:null}]) {
    assert.equal(valid(1,{...b,...patch}),false)
    assert.throws(()=>transfer(a,{...b,...patch}))
  }
})

test('контакт и трение · точная граница, смена ведущей проверки и отрицательный момент',()=>{
  const s=initial(1)
  s.boxes.forEach(b=>b.m=3)
  s.v=20*Math.sqrt(20.601/9.041056128)
  assert.equal(calculate(1,s).slip,'edge')
  s.dir=-1
  s.v=33.997403953930466
  near(calculate(1,s).right,0)
  s.v=50
  assert.equal(calculate(1,s).right,null)
  s.v=0
  s.span=16
  s.sag=10
  const r=calculate(1,s)
  near(r.dx,0)
  near(r.dz,1.6)
  near(r.baseMoment,12.8)
})

test('пустая площадка и условная потеря опоры машины',()=>{
  const s=initial(0)
  s.boxes.pop()
  const r=calculate(0,s)
  near(r.weight,0)
  near(r.corner,0)
  s.boxes[0].m=30.48
  s.reach=7.2
  assert.throws(()=>calculate(0,s),/равновесия/)
  s.air=false
  near(calculate(0,s).weight,299.0088)
  s.boxes[0].m=30.480001
  assert.equal(valid(0,s),false)
})
