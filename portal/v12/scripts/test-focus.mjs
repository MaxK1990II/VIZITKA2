import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const focus = require('../src/focus.js');
const catalog = JSON.parse(fs.readFileSync(new URL('../content/catalog.json', import.meta.url), 'utf8'));
const guides = JSON.parse(fs.readFileSync(new URL('../content/action-guides.json', import.meta.url), 'utf8')).guides;

test('context is optional and invalid stored values are normalized safely', () => {
  assert.deepEqual(focus.cleanProfile(null), { version: 1, name: '', objectType: 'all', stage: 'all', region: 'all' });
  const profile = focus.cleanProfile({ name: '  A '.repeat(100), objectType: '__proto__', stage: 'yesterday', region: 'wrong' });
  assert.equal(profile.name.length, 160);
  assert.equal(profile.objectType, 'all');
  assert.equal(profile.stage, 'all');
  assert.equal(profile.region, 'all');
});

test('editorial steps cover every article, including items with incomplete source texts', () => {
  assert.deepEqual(Object.keys(guides).sort(), catalog.articles.map(a => a.id).sort());
  for (const [id, guide] of Object.entries(guides)) {
    assert.equal(guide.steps.length, 3, id);
    assert.equal(new Set(guide.steps.map(s => s.id)).size, 3, id);
    assert.ok(guide.steps.every(s => s.text.length <= 800 && /^[a-z][a-z0-9-]*$/.test(s.id)), id);
    assert.ok(guide.why && guide.outcome && guide.scopeNote, id);
  }
  assert.match(guides['kleevye-soedineniya-gost'].steps[0].text, /текст|поправк/);
});

test('a project name never changes relevance or claims applicability', () => {
  const reader = { role: 'pm', interests: ['norms'] };
  const a = focus.rank(catalog.articles, guides, { name: 'Секретный цех' }, reader);
  const b = focus.rank(catalog.articles, guides, {}, reader);
  assert.deepEqual(a.map(v => [v.article.id, v.score]), b.map(v => [v.article.id, v.score]));
  assert.ok(a.every(v => !v.reasons.some(r => r.includes('Секретный'))));
});

test('role and topics materially reorder the same complete catalog', () => {
  const hvac = focus.rank(catalog.articles, guides, { stage: 'design', objectType: 'civil' }, { role: 'hvac', interests: ['hvac'] });
  const digital = focus.rank(catalog.articles, guides, {}, { role: 'engineer', interests: ['tim', 'software'] });
  assert.notDeepEqual(hvac.slice(0, 5).map(v => v.article.id), digital.slice(0, 5).map(v => v.article.id));
  assert.ok(hvac.slice(0, 5).some(v => v.article.id === 'ventilyaciya-vysotok'));
  assert.ok(hvac.some(v => v.article.id === 'kranovye-puti-sp314'));
  assert.equal(hvac.length, catalog.articles.length);
  assert.match(hvac.find(v => v.article.topic === 'hvac').reasons.join(' '), /ОВиК/);
});

test('territory is only a ranking signal; federal and international materials remain', () => {
  const ranked = focus.rank(catalog.articles, guides, { region: 'nn' });
  assert.ok(ranked.some(v => v.article.region === 'Россия'));
  assert.ok(ranked.some(v => v.article.region === 'Международный'));
  const water = ranked.find(v => v.article.id === 'zso-vodnik-tonshaevo');
  assert.match(water.scope, /МУП «Водник»/);
  assert.match(water.reasons.join(' '), /регион/);
});

test('five-item view and unopened/work filters do not delete or mutate the catalog', () => {
  const ranked = focus.rank(catalog.articles, guides, {});
  const copy = JSON.stringify(ranked);
  const first = ranked[0].article.id;
  assert.equal(focus.select(ranked).items.length, 5);
  const unopened = focus.select(ranked, 'unopened', [first]);
  assert.equal(unopened.total, 23);
  assert.ok(!unopened.items.some(v => v.article.id === first));
  assert.equal(focus.select(ranked, 'work', [], [first]).items[0].article.id, first);
  assert.equal(focus.select(ranked, 'unopened', catalog.articles.map(a => a.id)).total, 0);
  assert.equal(JSON.stringify(ranked), copy);
});

test('storage failure preserves the usable session path without claiming durability', () => {
  const store = focus.storageAdapter({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } });
  assert.equal(store.load().ok, false);
  assert.equal(store.save({ name: 'Цех' }).ok, false);
  let raw;
  const working = focus.storageAdapter({ getItem() { return raw; }, setItem(key, value) { assert.equal(key, 'teen-focus-v1'); raw = value; } });
  assert.equal(working.save({ name: 'Цех', stage: 'working' }).ok, true);
  assert.equal(working.load().profile.stage, 'working');
});


test('HVAC role alone surfaces HVAC documents and regional interest never invents another topic', () => {
  const ranked = focus.rank(catalog.articles, guides, {}, { role: 'hvac' });
  assert.ok(ranked.slice(0, 2).some(v => v.article.id === 'ssylki-ovik'));
  assert.ok(ranked.slice(0, 2).some(v => v.article.id === 'ventilyaciya-vysotok'));
  const water = catalog.articles.find(a => a.id === 'zso-vodnik-tonshaevo');
  const reason = focus.assess(water, guides[water.id], { region: 'nn' }, { interests: ['region'] });
  assert.ok(reason.reasons.includes('Ваш интерес: Нижегородская область'));
  assert.ok(!reason.reasons.some(r => r.includes('Ваша тема: Водоснабжение')));
  assert.ok(!reason.reasons.includes('Документ по вашему региону'));
});
