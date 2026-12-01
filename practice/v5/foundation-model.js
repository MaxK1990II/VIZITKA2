(function (root, factory) {
  'use strict';
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.FoundationModel = model;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // Educational rigid-footing / compression-only contact model.
  // N is the total vertical resultant at the base, in kN. Lengths are m,
  // pressures kPa. No bearing-capacity or settlement model is implied.
  const constants = Object.freeze({
    B: Object.freeze({ min: 1.5, max: 4, step: 0.05 }),
    L: Object.freeze({ min: 1.5, max: 4, step: 0.05 }),
    N: Object.freeze({ min: 100, max: 1500, step: 10 }),
    ex: Object.freeze({ min: -2.2, max: 2.2, step: 0.01 }),
    ey: Object.freeze({ min: -2.2, max: 2.2, step: 0.01 }),
    residualTolerance: 1e-9,
    maxIterations: 72
  });
  const scenes = Object.freeze([
    Object.freeze({
      label: 'Нагрузка по центру', limit: 170,
      prompt: 'Сместите нагрузку. Найдите границу, за которой часть подошвы теряет контакт.',
      initial: Object.freeze({ B: 2.4, L: 2.5, N: 600, ex: 0, ey: 0 })
    }),
    Object.freeze({
      label: 'Нагрузка у края', limit: 250,
      prompt: 'Уменьшите пиковое давление до 250 кПа. Меняйте положение нагрузки и размеры подошвы.',
      initial: Object.freeze({ B: 2.4, L: 2.5, N: 600, ex: 0.65, ey: 0 })
    }),
    Object.freeze({
      label: 'Смещение к углу', limit: 250,
      prompt: 'Смещение действует по двум осям. Верните пиковое давление в заданный предел.',
      initial: Object.freeze({ B: 2.4, L: 2.5, N: 600, ex: 0.35, ey: 0.35 })
    })
  ]);

  const finite = (value, fallback) => {
    if (value === '' || value === null || typeof value === 'boolean') return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const sceneAt = index => scenes[Number.isInteger(index) && scenes[index] ? index : 0];
  function initial(index = 0) { return { ...sceneAt(index).initial }; }
  function sanitize(value, index = 0) {
    const base = initial(index);
    const input = value && typeof value === 'object' ? value : {};
    const result = {};
    for (const key of ['B', 'L', 'N', 'ex', 'ey']) {
      const bounds = constants[key];
      let n = clamp(finite(input[key], base[key]), bounds.min, bounds.max);
      // Keep the dragged resultant continuous; resize never silently moves it.
      if (key !== 'ex' && key !== 'ey') n = Math.round(n / bounds.step) * bounds.step;
      result[key] = Math.abs(n) < 1e-15 ? 0 : Number(n.toPrecision(14));
    }
    return result;
  }

  function rectangle(x0, x1, y0, y1) {
    return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  }
  function clip(poly, coeff) {
    const [a, b, c] = coeff;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const fp = a + b * p.x + c * p.y, fq = a + b * q.x + c * q.y;
      if (fp >= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
        const t = fp / (fp - fq);
        out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
      }
    }
    return out;
  }

  // Exact polygon integrals by triangle fans. Using coordinates centred at
  // the load avoids subtraction of large nearly equal moments near an edge.
  function moments(poly) {
    const r = { A: 0, x: 0, y: 0, xx: 0, xy: 0, yy: 0 };
    if (poly.length < 3) return r;
    const p = poly[0];
    for (let i = 1; i < poly.length - 1; i++) {
      const q = poly[i], s = poly[i + 1];
      const area = ((q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x)) / 2;
      const sx = p.x + q.x + s.x, sy = p.y + q.y + s.y;
      r.A += area;
      r.x += area * sx / 3;
      r.y += area * sy / 3;
      r.xx += area * (p.x * p.x + q.x * q.x + s.x * s.x + p.x * q.x + p.x * s.x + q.x * s.x) / 6;
      r.yy += area * (p.y * p.y + q.y * q.y + s.y * s.y + p.y * q.y + p.y * s.y + q.y * s.y) / 6;
      r.xy += area * (sx * sy + p.x * p.y + q.x * q.y + s.x * s.y) / 12;
    }
    return r;
  }
  function evaluate(poly, k) {
    const polygon = clip(poly, k), m = moments(polygon);
    const [a, b, c] = k;
    const force = a * m.A + b * m.x + c * m.y;
    const mx = a * m.x + b * m.xx + c * m.xy;
    const my = a * m.y + b * m.xy + c * m.yy;
    const residual = [force - 4, mx, my];
    return { polygon, moments: m, force, mx, my, residual, norm: Math.hypot(...residual) };
  }
  function solve3(matrix, rhs) {
    // Symmetric diagonal equilibration improves a narrow contact patch.
    const scale = matrix.map((row, i) => Math.sqrt(Math.max(row[i], 0)));
    if (scale.some(v => !(v > 0))) return null;
    const a = matrix.map((row, i) => row.map((v, j) => v / (scale[i] * scale[j])).concat(rhs[i] / scale[i]));
    for (let col = 0; col < 3; col++) {
      let pivot = col;
      for (let r = col + 1; r < 3; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
      if (Math.abs(a[pivot][col]) < 1e-14) return null;
      [a[col], a[pivot]] = [a[pivot], a[col]];
      const divisor = a[col][col];
      for (let j = col; j < 4; j++) a[col][j] /= divisor;
      for (let r = 0; r < 3; r++) {
        if (r === col) continue;
        const factor = a[r][col];
        for (let j = col; j < 4; j++) a[r][j] -= factor * a[col][j];
      }
    }
    return a.map((row, i) => row[3] / scale[i]);
  }
  function solveContact(u, v) {
    // Dimensionless q=p/(N/BL), u=2x/B, v=2y/L. Integrals of q over
    // [-1,1]² are [4,4u0,4v0]. Shift origin to (u0,v0) for the solve.
    const poly = rectangle(-1 - u, 1 - u, -1 - v, 1 - v);
    let k = [1 + 3 * u * u + 3 * v * v, 3 * u, 3 * v];
    let current = evaluate(poly, k), iterations = 0;
    for (; iterations < constants.maxIterations; iterations++) {
      if (current.norm <= constants.residualTolerance) break;
      const m = current.moments;
      const delta = solve3([[m.A, m.x, m.y], [m.x, m.xx, m.xy], [m.y, m.xy, m.yy]], current.residual.map(x => -x));
      if (!delta || delta.some(x => !Number.isFinite(x))) break;
      let accepted = false;
      for (let step = 1; step >= 1 / 16384; step /= 2) {
        const nextK = k.map((x, i) => x + step * delta[i]);
        const candidate = evaluate(poly, nextK);
        if (candidate.moments.A > 0 && candidate.norm < current.norm * (1 - 1e-5 * step)) {
          k = nextK; current = candidate; accepted = true; break;
        }
      }
      if (!accepted) break;
    }
    return {
      k: [k[0] - k[1] * u - k[2] * v, k[1], k[2]],
      iterations, converged: current.norm <= constants.residualTolerance,
      residual: current.norm
    };
  }

  function calculate(index, value) {
    const state = sanitize(value, index), scene = sceneAt(index);
    const { B, L, N, ex, ey } = state;
    const area = B * L, mean = N / area;
    const u = 2 * ex / B, v = 2 * ey / L;
    const kernRatio = 3 * (Math.abs(u) + Math.abs(v));
    const common = {
      ...state, state, limit: scene.limit, area, mean, pMean: mean,
      kernRatio, kern: [{ x: B / 6, y: 0 }, { x: 0, y: L / 6 }, { x: -B / 6, y: 0 }, { x: 0, y: -L / 6 }],
      momentY: N * ex, momentX: N * ey,
      footprint: rectangle(-B / 2, B / 2, -L / 2, L / 2)
    };
    function invalid(reason) {
      return { ...common, pMax: null, pMin: null, contactMean: null, contactArea: 0,
        contactRatio: 0, polygon: [], coeff: null, equilibrium: false, valid: false,
        fullContact: false, reason, iterations: 0, equilibriumError: null,
        resultant: null, method: 'none' };
    }
    // A nonnegative finite pressure field cannot have its centroid on or
    // outside a support edge; a boundary line would require a singular load.
    if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return invalid('resultant-outside');

    let k, iterations = 0, method;
    const fullContact = kernRatio <= 1 + 1e-12;
    if (fullContact) {
      k = [1, 3 * u, 3 * v]; method = 'full-contact';
    } else if (v === 0 || u === 0) {
      const e = Math.abs(v === 0 ? u : v), width = 3 * (1 - e);
      const peak = 4 / width, slope = peak / width;
      k = v === 0 ? [peak - slope, Math.sign(u) * slope, 0] : [peak - slope, 0, Math.sign(v) * slope];
      method = 'uniaxial-triangle';
    } else if (Math.abs(u) >= 0.5 && Math.abs(v) >= 0.5) {
      // A triangular corner patch: weighted centroid is one quarter of each
      // intercept from the loaded corner. This also stabilizes near-edge cases.
      const dx = 4 * (1 - Math.abs(u)), dy = 4 * (1 - Math.abs(v));
      const peak = 24 / (dx * dy);
      k = [peak * (1 - 1 / dx - 1 / dy), peak * Math.sign(u) / dx, peak * Math.sign(v) / dy];
      method = 'corner-triangle';
    } else {
      const solved = solveContact(u, v);
      if (!solved.converged) return { ...invalid('solver-limit'), iterations: solved.iterations };
      k = solved.k; iterations = solved.iterations; method = 'biaxial-equilibrium';
    }
    const normalized = rectangle(-1, 1, -1, 1);
    const poly = fullContact ? normalized : clip(normalized, k);
    const polygon = poly.map(p => ({ x: p.x * B / 2, y: p.y * L / 2 }));
    const coeff = { a: mean * k[0], b: mean * k[1] * 2 / B, c: mean * k[2] * 2 / L };
    // Evaluate balance in coordinates about the given resultant to avoid
    // cancellation. These are diagnostics, not another numerical model.
    const shifted = polygon.map(p => ({ x: p.x - ex, y: p.y - ey }));
    const integral = moments(shifted);
    const a0 = coeff.a + coeff.b * ex + coeff.c * ey;
    const force = a0 * integral.A + coeff.b * integral.x + coeff.c * integral.y;
    const mx = a0 * integral.x + coeff.b * integral.xx + coeff.c * integral.xy;
    const my = a0 * integral.y + coeff.b * integral.xy + coeff.c * integral.yy;
    const values = common.footprint.map(p => Math.max(0, coeff.a + coeff.b * p.x + coeff.c * p.y));
    const contactArea = Math.min(area, Math.max(0, integral.A));
    return { ...common, pMax: Math.max(...values), pMin: Math.min(...values),
      contactArea, contactRatio: contactArea / area, contactMean: N / contactArea,
      polygon, coeff, equilibrium: true, valid: true, fullContact,
      reason: fullContact ? 'full-contact' : 'partial-contact', method, iterations,
      equilibriumError: Math.max(Math.abs(force / N - 1), Math.abs(mx / (N * B)), Math.abs(my / (N * L))),
      resultant: { N: force, ex: ex + mx / force, ey: ey + my / force }
    };
  }
  function pressureAt(m, x, y) {
    if (!m || !m.equilibrium || !m.coeff) return null;
    if (Math.abs(x) > m.B / 2 + 1e-10 || Math.abs(y) > m.L / 2 + 1e-10) return 0;
    return Math.max(0, m.coeff.a + m.coeff.b * x + m.coeff.c * y);
  }
  function assess(index, value) {
    const m = calculate(index, value);
    const feasible = m.equilibrium && m.pMax <= m.limit + 1e-8;
    return { m, feasible, optimal: feasible, possible: true };
  }
  return Object.freeze({ constants, scenes, initial, sanitize, calculate, pressureAt, assess });
});
