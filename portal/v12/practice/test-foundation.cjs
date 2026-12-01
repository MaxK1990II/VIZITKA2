'use strict';
const assert = require('node:assert/strict');
const F = require('./foundation-model.js');
let count = 0;
const test = (name, body) => { body(); count++; };
const close = (a, b, tolerance = 1e-8, context = '') =>
  assert.ok(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)), `${context}: ${a} != ${b}`);
const base = { B: 2.4, L: 2.5, N: 600, ex: 0, ey: 0 };
const calc = change => F.calculate(0, { ...base, ...change });

// Independent degree-two triangle quadrature integrates p, xp and yp exactly
// for the model's clipped affine pressure. It does not call its moment solver.
function integrate(m) {
  let force = 0, xMoment = 0, yMoment = 0, area = 0;
  const a = m.polygon[0];
  for (let i = 1; i < m.polygon.length - 1; i++) {
    const b = m.polygon[i], c = m.polygon[i + 1];
    const ar = ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2;
    area += ar;
    for (const w of [[2/3,1/6,1/6],[1/6,2/3,1/6],[1/6,1/6,2/3]]) {
      const x = w[0] * a.x + w[1] * b.x + w[2] * c.x;
      const y = w[0] * a.y + w[1] * b.y + w[2] * c.y;
      const p = F.pressureAt(m, x, y);
      force += ar * p / 3; xMoment += ar * p * x / 3; yMoment += ar * p * y / 3;
    }
  }
  return { force, xMoment, yMoment, area };
}
function balance(m, tolerance = 2e-8) {
  assert.equal(m.equilibrium, true);
  const q = integrate(m);
  close(q.force, m.N, tolerance, 'force');
  close(q.xMoment, m.N * m.ex, tolerance, 'x moment');
  close(q.yMoment, m.N * m.ey, tolerance, 'y moment');
  close(q.area, m.contactArea, tolerance, 'contact area');
  assert.ok(m.contactArea > 0 && m.contactArea <= m.area + 1e-10);
  for (const p of m.polygon) {
    assert.ok(Math.abs(p.x) <= m.B / 2 + 1e-10 && Math.abs(p.y) <= m.L / 2 + 1e-10);
    assert.ok(F.pressureAt(m, p.x, p.y) >= 0);
  }
}

test('centred pressure is uniform and balances all loads', () => {
  const m = calc({});
  close(m.pMax, 100); close(m.pMin, 100); close(m.contactArea, 6);
  assert.equal(m.fullContact, true); close(m.coeff.b, 0); close(m.coeff.c, 0); balance(m);
});
test('full contact matches biaxial closed form', () => {
  const m = calc({ ex: 0.12, ey: -0.08 });
  const q = 100, variation = 6 * 0.12 / 2.4 + 6 * 0.08 / 2.5;
  close(m.pMax, q * (1 + variation)); close(m.pMin, q * (1 - variation));
  close(m.coeff.b, 12 * q * 0.12 / (2.4 ** 2)); balance(m);
});
test('biaxial kern is a diamond rather than its bounding rectangle', () => {
  const inside = calc({ ex: 0.2, ey: 0.125 });
  const outside = calc({ ex: 0.3, ey: 0.3 });
  assert.equal(inside.fullContact, true); assert.equal(outside.fullContact, false);
  assert.equal(outside.pMin, 0); assert.equal(outside.kern.length, 4);
  close(outside.kern[0].x, base.B / 6); close(outside.kern[0].y, 0);
});
test('kern boundary remains a full-area triangular limit', () => {
  const m = calc({ ex: 0.4 });
  close(m.pMax, 200); close(m.pMin, 0); close(m.contactRatio, 1);
  assert.equal(m.fullContact, true); balance(m);
});
test('partial uniaxial compression matches FHWA triangular equation', () => {
  const m = calc({ ex: 0.65 });
  const width = 3 * (base.B / 2 - 0.65);
  close(m.contactArea, width * base.L); close(m.pMax, 2 * base.N / (base.L * width));
  close(F.pressureAt(m, base.B / 2 - width, 0), 0); close(m.coeff.c, 0);
  assert.equal(m.fullContact, false); balance(m);
});
test('uniaxial load about the second axis uses L rather than B', () => {
  const m = calc({ ey: -0.72 });
  const width = 3 * (base.L / 2 - 0.72);
  close(m.contactArea, width * base.B); close(m.pMax, 2 * base.N / (base.B * width));
  close(m.coeff.b, 0); assert.ok(m.coeff.c < 0); balance(m);
});
test('partial biaxial patch balances both moments without tensile pressure', () => {
  const m = calc({ ex: 0.35, ey: 0.35 });
  assert.equal(m.method, 'biaxial-equilibrium'); assert.ok(m.contactRatio < 1);
  assert.equal(F.pressureAt(m, -base.B / 2, -base.L / 2), 0);
  close(m.pMax, 284.32133597107565); balance(m);
});
test('reflection preserves area and peak while mirroring pressure', () => {
  const a = calc({ ex: 0.72, ey: 0.23 }), b = calc({ ex: -0.72, ey: 0.23 });
  close(a.contactArea, b.contactArea); close(a.pMax, b.pMax);
  for (const [x,y] of [[0.7,0.9],[-0.6,0.2],[0.5,-0.8],[0,0]])
    close(F.pressureAt(a, x, y), F.pressureAt(b, -x, y));
  balance(a); balance(b);
});
test('exchange of axes gives the same physical contact problem', () => {
  const a = calc({ ex: 0.72, ey: -0.22 });
  const b = calc({ B: base.L, L: base.B, ex: -0.22, ey: 0.72 });
  close(a.pMax, b.pMax); close(a.contactArea, b.contactArea);
  close(a.coeff.b, b.coeff.c); close(a.coeff.c, b.coeff.b); balance(b);
});
test('near-corner triangle has an analytical centroid and peak', () => {
  const m = calc({ ex: 1.08, ey: 1.125 });
  const dx = 4 * (base.B / 2 - m.ex), dy = 4 * (base.L / 2 - m.ey);
  close(m.contactArea, dx * dy / 2); close(m.pMax, 3 * m.N / m.contactArea);
  assert.equal(m.polygon.length, 3); assert.equal(m.method, 'corner-triangle'); balance(m);
});
test('near-edge biaxial equilibrium remains finite and conserves force', () => {
  const m = calc({ ex: 0.999 * base.B / 2, ey: 0.1 * base.L / 2 });
  assert.ok(Number.isFinite(m.pMax)); assert.ok(m.contactRatio < 0.01); balance(m);
});
test('outside or exactly on an edge does not fabricate pressure', () => {
  for (const change of [{ ex: 1.2 }, { ex: -1.21 }, { ey: 1.25 }, { ey: -1.3 }]) {
    const m = calc(change);
    assert.equal(m.valid, false); assert.equal(m.equilibrium, false);
    assert.equal(m.pMax, null); assert.equal(m.coeff, null); assert.deepEqual(m.polygon, []);
    assert.equal(F.pressureAt(m, 0, 0), null); assert.equal(m.reason, 'resultant-outside');
  }
});
test('tiny offsets preserve the centred limit continuously', () => {
  const m = calc({ ex: 1e-9, ey: -2e-9 });
  close(m.pMax, 100, 1e-8); close(m.pMin, 100, 1e-8); balance(m);
});
test('doubling N doubles pressure, not the contact geometry', () => {
  const a = calc({ ex: 0.63, ey: 0.22 }), b = calc({ N: 1200, ex: 0.63, ey: 0.22 });
  close(b.pMax, 2 * a.pMax); close(b.contactArea, a.contactArea);
  assert.deepEqual(b.polygon, a.polygon); balance(b);
});
test('resizing B preserves L, N and the absolute resultant', () => {
  const original = { ...base, ex: 0.91, ey: 0.12 };
  const m = calc({ ...original, B: 1.5 });
  assert.equal(m.B, 1.5); assert.equal(m.L, base.L); assert.equal(m.ex, 0.91);
  assert.equal(m.equilibrium, false); assert.deepEqual(original, { ...base, ex: 0.91, ey: 0.12 });
});
test('sanitization bounds input and does not convert missing values to zero', () => {
  const x = F.sanitize({ B: 999, L: 0, N: '', ex: Infinity, ey: -999 }, 1);
  assert.deepEqual(x, { B: 4, L: 1.5, N: 600, ex: 0.65, ey: -2.2 });
  assert.equal(F.sanitize({ B: 2.427, N: 617 }).B, 2.45);
  assert.equal(F.sanitize({ B: 2.427, N: 617 }).N, 620);
});
test('presets can be edited without mutating the shared scene', () => {
  const a = F.initial(0); a.B = 4;
  assert.equal(F.initial(0).B, 2.4);
  for (let i = 0; i < F.scenes.length; i++) balance(F.calculate(i, F.initial(i)));
});
test('comparison is with the stated pressure limit only', () => {
  assert.equal(F.assess(0, base).feasible, true);
  const overload = F.assess(1, F.initial(1));
  assert.equal(overload.feasible, false); assert.equal(overload.possible, true);
  assert.equal(F.assess(1, { ...F.initial(1), ex: 0 }).feasible, true);
  assert.equal(F.assess(2, { ...F.initial(2), B: 4, L: 4 }).feasible, true);
  assert.equal(F.assess(0, { ...base, ex: 2 }).feasible, false);
});
test('pressure query is zero outside the physical footprint', () => {
  const m = calc({ ex: 0.65, ey: -0.2 });
  assert.equal(F.pressureAt(m, 1.21, 0), 0);
  assert.equal(F.pressureAt(m, 0, -1.26), 0);
});
test('all quadrants and contact topologies satisfy equilibrium', () => {
  const offsets = [-0.98,-0.8,-0.5,-0.3,-0.1,0,0.1,0.3,0.5,0.8,0.98];
  for (const u of offsets) for (const v of offsets) {
    const m = calc({ ex: u * base.B / 2, ey: v * base.L / 2 });
    balance(m);
    for (const x of [-base.B / 2,0,base.B / 2]) for (const y of [-base.L / 2,0,base.L / 2])
      assert.ok(F.pressureAt(m, x, y) >= 0);
  }
});
console.log(`Passed ${count} foundation checks, including 121 biaxial contact states.`);
