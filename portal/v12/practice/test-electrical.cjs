/* Behavioral checks: scene transitions, protection distinctions, and interruption. */
'use strict';
const assert = require('node:assert/strict');
const E = require('./electrical-model.js');
const M = require('./models.js');
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const m = (values = {}, scenario = 0) => M.calculate('electrical', E.scenes[scenario], {inA: 16, icn: 6, ...values});
const step = (s, event, model = m()) => E.transition(s, event, model);
const power = (model = m()) => step(E.initial(), 'MAIN', model);
const fault = model => step(power(model), 'SHORT', model);

test('new experiment is isolated while breaker is armed', () => {
  const s = E.initial();
  assert.equal(s.phase, 'off'); assert.equal(s.mains, false); assert.equal(s.breaker, 'on');
  assert.equal(s.flow, false); assert.equal(s.fault, false); assert.equal(E.delay(s), 0);
});
test('three presets isolate normal load, thermal overload and inadequate breaking capacity', () => {
  assert.equal(E.scenes.length, 3);
  const models = E.scenes.map(s => M.calculate('electrical', s, s.initial));
  assert.equal(models[0].loadOK && models[0].cableOK && models[0].capacityOK, true);
  assert.ok(models[1].Ib >= 1.45 * models[1].inA); assert.equal(models[1].capacityOK, true);
  assert.equal(models[2].loadOK && models[2].cableOK, true); assert.equal(models[2].capacityOK, false);
  assert.equal(M.calculate('electrical', E.scenes[2], {inA: 16, icn: 10}).capacityOK, true);
});
test('normal current starts with the isolator and stops when it opens', () => {
  const on = power(); assert.equal(on.phase, 'running'); assert.equal(on.flow, true); assert.equal(on.spark, false);
  const off = step(on, 'MAIN'); assert.equal(off.phase, 'off'); assert.equal(off.flow, false); assert.equal(off.mains, false);
});
test('manual breaker opens the load while input remains energized', () => {
  const off = step(power(), 'BREAKER'); assert.equal(off.breaker, 'off'); assert.equal(off.mains, true); assert.equal(off.flow, false);
  const on = step(off, 'BREAKER'); assert.equal(on.phase, 'running'); assert.equal(on.flow, true);
});
test('rated short circuit produces a bounded fault then a latched trip', () => {
  const arc = fault(m()); assert.equal(arc.phase, 'fault'); assert.equal(arc.spark, true); assert.equal(arc.shortCurrent, true);
  assert.equal(E.delay(arc), 900);
  const tripped = step(arc, 'SETTLE'); assert.equal(tripped.phase, 'tripped'); assert.equal(tripped.tripReason, 'short');
  assert.equal(tripped.breaker, 'tripped'); assert.equal(tripped.mains, true); assert.equal(tripped.flow, false);
  assert.equal(tripped.spark, false); assert.equal(tripped.fault, true); assert.equal(tripped.testResult, 'passed');
});
test('Icn below Ik does not interrupt normal load or manufacture a fault', () => {
  const model = m({icn: 3}); const on = power(model);
  assert.equal(on.phase, 'running'); assert.equal(on.spark, false); assert.equal(on.flow, true);
  assert.equal(step(on, 'SETTLE', model), on);
});
test('insufficient Icn stops the lesson without inventing a successful trip or an explosion', () => {
  const model = m({icn: 3}); const stopped = step(fault(model), 'SETTLE', model);
  assert.equal(stopped.phase, 'unrated'); assert.equal(stopped.breaker, 'unknown'); assert.equal(stopped.mains, false);
  assert.equal(stopped.flow, false); assert.equal(stopped.spark, false); assert.equal(stopped.tripReason, null);
  assert.equal(stopped.testResult, 'unrated'); assert.match(E.present(stopped, model).explanation, /не предсказывает/);
});
test('19A through 13A gives an accelerated thermal trip without sparks', () => {
  const model = m({inA: 13}, 1); const on = power(model);
  assert.equal(on.phase, 'overload'); assert.equal(on.spark, false); assert.equal(on.heat, 0); assert.ok(on.breakerHeat > 0);
  assert.equal(E.delay(on), 2400);
  const tripped = step(on, 'SETTLE', model); assert.equal(tripped.breaker, 'tripped'); assert.equal(tripped.tripReason, 'overload');
  assert.equal(tripped.fault, false); assert.equal(tripped.mains, true); assert.equal(tripped.flow, false);
});
test('14A through 13A never becomes an invented guaranteed thermal trip', () => {
  const model = m({inA: 13}); const settled = step(power(model), 'SETTLE', model);
  assert.equal(settled.phase, 'overload'); assert.equal(settled.breaker, 'on'); assert.equal(settled.flow, true);
  assert.equal(settled.settled, true); assert.equal(E.delay(settled), 0);
  assert.match(E.present(settled, model).explanation, /1,13/);
});
test('14A through 10A is an indeterminate thermal band, not an invented trip time', () => {
  const model = m({inA: 10}); const settled = step(power(model), 'SETTLE', model);
  assert.equal(settled.breaker, 'on'); assert.equal(settled.flow, true); assert.equal(settled.spark, false);
  assert.match(E.present(settled, model).explanation, /между контрольными/);
});
test('cable overload appears even when the breaker nominal covers the load', () => {
  const model = {...m({inA: 20}), Ib: 19, Iz: 18}; const on = power(model);
  assert.equal(on.phase, 'running'); assert.ok(on.heat > 0); assert.equal(on.breakerHeat, 0);
  assert.equal(E.present(on, model).tone, 'warn'); assert.equal(step(on, 'SETTLE', model).breaker, 'on');
});
test('oversized breaker is a protection error, not proof the cable is currently overheating', () => {
  const model = m({inA: 25}); const on = power(model);
  assert.equal(on.phase, 'running'); assert.equal(on.heat, 0); assert.equal(on.flow, true);
  assert.equal(E.present(on, model).tone, 'warn'); assert.equal(on.fault, false);
});
test('opening the input cancels a pending fault and retains the fault mark', () => {
  const arc = fault(m()); const off = step(arc, 'MAIN'); const stale = step(off, {type: 'SETTLE', revision: arc.revision});
  assert.equal(off.mains, false); assert.equal(off.spark, false); assert.equal(off.fault, true); assert.equal(stale, off);
  assert.equal(step(off, 'MAIN').mains, false);
});
test('old timer cannot settle a new experiment', () => {
  const oldArc = fault(m()); let newArc = step(oldArc, 'RESET'); newArc = step(newArc, 'MAIN'); newArc = step(newArc, 'SHORT');
  assert.notEqual(oldArc.revision, newArc.revision);
  assert.equal(step(newArc, {type: 'SETTLE', revision: oldArc.revision}), newArc);
});
test('latched short cannot be reclosed with breaker or input', () => {
  const trip = step(fault(m()), 'SETTLE');
  assert.equal(step(trip, 'BREAKER').breaker, 'tripped');
  const off = step(trip, 'MAIN'); assert.equal(off.breaker, 'tripped'); assert.equal(off.fault, true);
  assert.equal(step(off, 'MAIN').mains, false);
});
test('reset clears fault, unknown/tripped state and all current animation', () => {
  for (const model of [m(), m({icn: 3})]) {
    const s = step(step(fault(model), 'SETTLE', model), 'RESET', model);
    assert.equal(s.phase, 'off'); assert.equal(s.mains, false); assert.equal(s.breaker, 'on'); assert.equal(s.fault, false);
    assert.equal(s.flow, false); assert.equal(s.spark, false); assert.equal(s.testResult, 'none');
  }
});
test('changing a part deenergizes and clears the dynamic experience', () => {
  const s = step(power(), 'CHANGE'); assert.equal(s.phase, 'off'); assert.equal(s.mains, false); assert.equal(s.reason, 'changed');
  assert.equal(s.flow, false); assert.equal(s.breaker, 'on');
});
test('KZ button cannot energize an isolated or manually opened circuit', () => {
  const off = E.initial(); assert.equal(step(off, 'SHORT'), off);
  const open = step(power(), 'BREAKER'); assert.equal(step(open, 'SHORT'), open);
});
test('low prospective fault current requires the actual curve rather than a false magnetic trip', () => {
  const model = {...m(), Ik: .08}; const stopped = step(fault(model), 'SETTLE', model);
  assert.equal(stopped.phase, 'unrated'); assert.equal(stopped.reason, 'trip-curve'); assert.equal(stopped.tripReason, null);
});
test('all available nominal/capacity pairs keep the two KZ checks separate', () => {
  for (const scenario of [0, 1, 2]) for (const inA of M.nominal) for (const icn of M.capacity) {
    const model = m({inA, icn}, scenario); const result = step(fault(model), 'SETTLE', model);
    assert.equal(result.phase, icn >= model.Ik ? 'tripped' : 'unrated');
    assert.equal(result.spark, false); assert.equal(result.flow, false);
  }
});
test('transitions never mutate the prior state or model', () => {
  const s = Object.freeze(E.initial()); const model = Object.freeze(m());
  const next = step(s, 'MAIN', model); assert.notEqual(next, s); assert.equal(s.phase, 'off'); assert.equal(model.inA, 16);
});
test('thermal trip reset requires the input to be opened, then preserves the selected parts', () => {
  const model = m({inA: 13}, 1); const trip = step(power(model), 'SETTLE', model);
  assert.equal(step(trip, 'BREAKER', model).breaker, 'tripped');
  const reset = step(step(trip, 'MAIN', model), 'BREAKER', model);
  assert.equal(reset.breaker, 'on'); assert.equal(reset.mains, false); assert.equal(reset.tripReason, null);
});
let passed = 0;
for (const [name, fn] of tests) { try { fn(); passed++; } catch (error) { console.error(`FAIL: ${name}`); throw error; } }
console.log(`Passed ${passed} electrical behavior checks, including all 60 catalogue combinations.`);
