import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const file = new URL('../portal/v12/site/assets/practice-lighting.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const model = html.match(/<script id="photometry">([\s\S]*?)<\/script>/)[1];
const { calculate, direct, base, profile } = runInNewContext(model + '\nLighting');
test('Документ V12, независимые идентификаторы сцены и элементов управления', () => {
  assert.equal(html.match(/<\/head>/g)?.length, 1);
  assert.ok(html.indexOf('</head>') < html.indexOf('window.TEEN_PRACTICE_EMBED'));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.doesNotMatch(html, /teen-practice-v5|<script[^>]*\bsrc=/);
  const preview = readFileSync(new URL('practice-previews/lighting.svg', file), 'utf8');
  assert.match(preview, /width="1040" height="640"/);
  assert.doesNotMatch(preview, /<script|href="(?!#)/);
});
function near(value, expected) {
  assert.ok(Math.abs(value - expected) < 1e-9, `${value} ≠ ${expected}`);
}

test('teen-lighting-v1 · один прибор HCY 3500 K, надир и наклонный луч', () => {
  assert.match(html, /teen-lighting-v1/);
  near(direct(90, 9, 0), 18702 / 81);
  near(direct(60, 6, 0), 31083 / 36);
  near(direct(60, 12, 0), direct(60, 6, 0) / 4);
  near(direct(90, 9, 9), 37.43355644323136);
});

test('Поток интерполированной КСС · фиксируем расхождение с Zonal Lumen Summary', () => {
  const radians = [0,5,15,25,35,45,55,65,75,85,90].map(v => v*Math.PI/180);
  for (const [beam,ref,expected] of [[60,37216.68,39784.47964455],[90,36028.04,37671.53399337]]) {
    const I = profile[beam].cd;
    let lm = 0;
    for (let j=1;j<I.length;j++) {
      // Точный интеграл линейной функции на сферическом поясе.
      const a = radians[j-1], b = radians[j];
      const slope = (I[j]-I[j-1])/(b-a);
      lm += 2*Math.PI*(I[j-1]*Math.cos(a)-I[j]*Math.cos(b)+slope*(Math.sin(b)-Math.sin(a)));
    }
    assert.ok(Math.abs(lm-expected)<0.00001);
    assert.equal(((lm/ref-1)*100).toFixed(1), beam===60 ? '6.9' : '4.6');
  }
});

test('HCY 11/26 · эталоны по 2592 точкам без округления', () => {
  for (const [row, h, count, beam, min, mean, ratio, point, kw, energy] of [
    [11.5,9,3,90,52.0295818545884,307.2592244443814,0.16933448279274216,191.8729731879901,1.92,15.104],
    [13.5,9,3,90,81.90212969716555,293.62176348995087,0.2789375308004668,272.46782305307033,1.92,15.104],
    [16.5,6,4,60,39.758824162045514,445.4837042446223,0.08924866113668953,764.3624211224751,2.4,18.4],
    [9.5,12,2,90,48.175991335681786,189.57826444521743,0.25412191358890324,103.88550254596774,1.44,11.328]
  ]) {
    const result = calculate({ row,h,count,beam,on:true });
    assert.equal(result.grid.length, 2592);
    near(result.min, min);
    near(result.mean, mean);
    near(result.ratio, ratio);
    near(result.grid[34*72+24], point);
    near(result.kw, kw);
    near(result.energy, energy);
    assert.equal(result.grid[result.darkest], result.min);
  }
});

test('Симметрия, стена, уникальность приборов и перестановка', () => {
  const a = calculate(base);
  const b = calculate({ ...base, row:13.5 });
  const more = calculate({ ...base, row:13.5, count:4 });
  assert.equal(a.kw, b.kw);
  assert.notDeepEqual(a.grid, b.grid);
  assert.equal(new Set(b.lamps.map(l => [l.x,l.y].join())).size, 8);
  for (let i = 0; i < b.grid.length; i++) {
    const x = i % 72, y = Math.floor(i/72);
    near(b.grid[i], b.grid[72*(35-y)+x]);
    near(b.grid[i], b.grid[72*y+(x<48 ? 47 : 119)-x]);
    if (x>=48) near(b.grid[i], more.grid[i]);
  }
});

test('Отключение не меняет установленную мощность', () => {
  const off = calculate({ ...base, on:false });
  assert.equal(off.kw, 1.92);
  assert.equal(off.energy, 0);
  assert.ok(off.grid.every(value => value === 0));
  assert.equal(off.min, 0);
  assert.equal(off.mean, 0);
  assert.equal(off.ratio, null);
});

test('Вне сетки параметров расчёт отклоняется', () => {
  for (const delta of [{row:9},{row:17},{h:Infinity},{h:5},{h:12.5},{h:8.1},
    {count:2.5},{count:5},{count:1},{beam:75},{beam:'90'},{on:1},{row:NaN}]) {
    assert.throws(() => calculate({ ...base, ...delta }), /параметры/);
  }
});
