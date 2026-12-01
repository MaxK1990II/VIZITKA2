/* Run: node scripts/test-workspace.mjs
 * Pure data/storage tests. Browser interaction, selection and print layout need UI QA.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/workspace.js', import.meta.url), 'utf8');
const context = vm.createContext({ URL });
vm.runInContext(source, context, { filename: 'workspace.js' });
const h = context.TEEN_WORKSPACE.__test;
const plain = value => JSON.parse(JSON.stringify(value));
const at = '2026-11-30T10:00:00.000Z';
const later = '2026-11-30T11:00:00.000Z';
const clone = value => JSON.parse(JSON.stringify(value));
const article = (id, extra = {}) => ({
  id, articleVersion: 2, title: 'Изменение документа ' + id,
  question: 'Какие ссылки проверить в проекте?',
  source: { name: 'Официальный каталог', url: 'https://example.org/document/' + id },
  publishedLabel: 'Опубликовано 27 ноября 2026',
  effectiveLabel: 'Действует с 1 декабря 2026',
  ...extra
});
const item = (id, extra = {}) => ({ ...plain(h.makeItem(article(id), '', at)), ...extra });
const ids = items => Array.from(items, entry => entry.articleId);

test('adding snapshots source/version/date and never replaces an existing note', () => {
  const first = h.addItem([], article('crane'), '', at);
  assert.equal(first.ok, true);
  assert.equal(first.items[0].articleVersion, '2');
  assert.equal(first.items[0].snapshot.sourceUrl, 'https://example.org/document/crane');
  assert.equal(first.items[0].snapshot.publishedLabel, 'Опубликовано 27 ноября 2026');
  assert.equal(first.items[0].snapshot.articleUrl, '');
  first.items[0].note = 'Наш проект: корпус № 2.\nСверить раздел КР.';
  first.items[0].question = 'Кто проверит раздел КР?';
  const before = plain(first.items);
  const duplicate = h.addItem(first.items, article('crane', { articleVersion: 3 }), '', later);
  assert.equal(duplicate.changed, false);
  assert.deepEqual(plain(duplicate.items), before);
  assert.deepEqual(plain(first.items), before);
});

test('neutral capture stores source details without an editorial question or generated checklist', () => {
  const source = article('neutral');
  const captured = h.addItem([], source, 'https://example.org/article/neutral/', at, { projectLabel: 'Корпус 2', prefillEditorial: false });
  assert.equal(captured.ok, true);
  const saved = captured.items[0];
  assert.equal(saved.question, '');
  assert.equal(saved.snapshot.editorialQuestion, '');
  assert.equal(saved.note, '');
  assert.deepEqual(plain(saved.checklist), []);
  assert.equal(saved.projectLabel, 'Корпус 2');
  assert.deepEqual(plain(saved.snapshot), { ...plain(h.snapshotFor(source, 'https://example.org/article/neutral/')), editorialQuestion: '' });
  const restored = h.parseEnvelope(JSON.stringify(h.envelope(captured.items, at)));
  assert.equal(restored.ok, true);
  assert.deepEqual(plain(restored.items), plain(captured.items));
});

test('neutral capture never clears an existing personal question, note or checklist', () => {
  const original = [item('kept', {
    question: 'Кто согласует уточнение?', note: 'Сохранить решение встречи', projectLabel: 'Наш проект',
    checklist: [{ id: 'our-step', text: 'Наша собственная проверка', done: true }]
  })];
  const before = clone(original);
  const repeated = h.addItem(original, article('kept', { articleVersion: 3 }), '', later, { prefillEditorial: false, projectLabel: 'Другой контекст' });
  assert.equal(repeated.ok, true);
  assert.equal(repeated.changed, false);
  assert.deepEqual(plain(repeated.items), before);
  assert.deepEqual(original, before);
});

test('refreshing a neutrally captured source does not restore an editorial prompt', () => {
  const original = plain(h.makeItem(article('neutral'), '', at, { prefillEditorial: false }));
  original.question = 'Мой собственный вопрос';
  original.note = 'Моя заметка';
  const refreshed = h.refreshItem(original, article('neutral', { articleVersion: 3, title: 'Уточнённая новость', question: 'Новая подсказка редакции' }), '', later);
  assert.equal(refreshed.articleVersion, '3');
  assert.equal(refreshed.snapshot.title, 'Уточнённая новость');
  assert.equal(refreshed.snapshot.editorialQuestion, '');
  assert.equal(refreshed.question, original.question);
  assert.equal(refreshed.note, original.note);
  assert.equal(original.articleVersion, '2');
});

test('reordering is immutable and keeps every question/note with its article', () => {
  const original = [item('a', { note: 'A' }), item('b', { note: 'B' }), item('c', { note: 'C' })];
  const moved = h.moveItem(original, 'b', -1);
  assert.equal(moved.changed, true);
  assert.deepEqual(ids(moved.items), ['b', 'a', 'c']);
  assert.equal(moved.items[0].note, 'B');
  assert.deepEqual(ids(original), ['a', 'b', 'c']);
  assert.equal(h.moveItem(moved.items, 'b', -1).changed, false);
  assert.equal(h.moveItem(moved.items, 'missing', 1).changed, false);
  assert.deepEqual(ids(h.moveItem(moved.items, 'b', 1).items), ['a', 'b', 'c']);
});

test('undo restores the original order and text but never replaces a re-added item', () => {
  const original = [item('a'), item('b', { note: 'Важный контекст' }), item('c')];
  const removed = h.removeItem(original, 'b');
  assert.deepEqual(ids(removed.items), ['a', 'c']);
  assert.equal(removed.removed.index, 1);
  const restored = h.restoreItem(removed.items, removed.removed);
  assert.equal(restored.ok, true);
  assert.deepEqual(plain(restored.items), original);
  const readded = [...plain(removed.items), item('b', { note: 'Новая заметка' })];
  assert.equal(h.restoreItem(readded, removed.removed).reason, 'exists');
  assert.equal(readded[2].note, 'Новая заметка');
});

test('JSON export/import roundtrip preserves order, Unicode, quotes and line breaks', () => {
  const original = [item('b', { question: 'Срок — 01.12?', note: '«ОВиК»\nСтрока 2: <проверить> & согласовать' }), item('a')];
  const exported = h.envelope(original, at);
  assert.equal(exported.format, 'TEEN_WORKSPACE');
  assert.equal(exported.version, 2);
  const parsed = h.parseEnvelope(JSON.stringify(exported));
  assert.equal(parsed.ok, true);
  assert.deepEqual(plain(parsed.items), original);
  exported.items[0].note = 'Изменено отдельно';
  assert.equal(original[0].note.includes('ОВиК'), true);
});

test('import preview separates new/conflicting/identical records; default merge preserves local data', () => {
  const local = [item('a', { note: 'Наше решение' }), item('b')];
  const incoming = [item('c'), item('a', { note: 'Чужая заметка' }), item('b', { updatedAt: later })];
  const before = clone(local);
  const plan = h.importPlan(local, incoming);
  assert.deepEqual(ids(plan.additions), ['c']);
  assert.equal(plan.conflicts.length, 1);
  assert.equal(plan.identical, 1);
  const merged = h.mergeImport(local, incoming, {}, later);
  assert.equal(merged.ok, true);
  assert.equal(merged.added, 1);
  assert.equal(merged.appended, 0);
  assert.deepEqual(ids(merged.items), ['a', 'b', 'c']);
  assert.equal(merged.items[0].note, 'Наше решение');
  assert.deepEqual(local, before);
  assert.equal(h.mergeImport(local, incoming, { addIds: [] }, later).changed, false);
});

test('explicit conflict merge appends incoming text without replacing question/source and is repeat-safe', () => {
  const local = [item('a', { note: 'Текущий контекст', question: 'Наш вопрос?' })];
  const incoming = [item('a', { note: 'Комментарий коллеги', question: 'Вопрос из файла?', articleVersion: '1' })];
  const choices = { appendIds: ['a'] };
  const merged = h.mergeImport(local, incoming, choices, later);
  assert.equal(merged.appended, 1);
  assert.equal(merged.items[0].question, 'Наш вопрос?');
  assert.equal(merged.items[0].articleVersion, '2');
  assert.equal(merged.items[0].note.startsWith('Текущий контекст'), true);
  assert.match(merged.items[0].note, /Комментарий коллеги/);
  assert.match(merged.items[0].note, /Вопрос из файла/);
  const again = h.mergeImport(merged.items, incoming, choices, later);
  assert.equal(again.changed, false);
  assert.equal(again.items[0].note, merged.items[0].note);
});

test('import limit failures are atomic and leave current data untouched', () => {
  const local = [item('a', { note: 'x'.repeat(h.LIMITS.note - 3) })];
  const before = clone(local);
  const oversized = h.mergeImport(local, [item('a', { note: 'Новый контекст' }), item('b')], { appendIds: ['a'] }, later);
  assert.equal(oversized.ok, false);
  assert.deepEqual(local, before);
  const full = Array.from({ length: h.LIMITS.items }, (_, index) => item('n' + index));
  assert.equal(h.mergeImport(full, [item('overflow')]).ok, false);
  assert.equal(h.addItem(full, article('overflow'), '', at).ok, false);
  assert.equal(full.length, h.LIMITS.items);
});

test('malformed, duplicate, unsafe or unsupported import data is rejected', () => {
  assert.equal(h.parseEnvelope('{').ok, false);
  assert.equal(h.parseEnvelope({ format: 'SOMETHING_ELSE', version: 1, items: [] }).ok, false);
  assert.equal(h.parseEnvelope({ format: h.FORMAT, version: 3, items: [] }).ok, false);
  assert.equal(h.parseEnvelope(h.envelope([item('a'), item('a')], at)).ok, false);
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'file:///tmp/test', 'https://user:password@example.org/']) {
    const bad = item('a'); bad.snapshot.sourceUrl = url;
    assert.equal(h.parseEnvelope(h.envelope([bad], at)).ok, false, url);
  }
  assert.equal(h.parseEnvelope(h.envelope([item('a', { note: 'x'.repeat(h.LIMITS.note + 1) })], at)).ok, false);
  assert.equal(h.parseEnvelope(h.envelope([item('a', { updatedAt: 'not-a-date' })], at)).ok, false);
});

test('version refresh updates source snapshot while retaining personal question/note', () => {
  const original = item('a', { note: 'Моя заметка', question: 'Мой вопрос?' });
  const changed = article('a', { articleVersion: 3, title: 'Уточнённая статья', question: 'Новый вопрос редакции' });
  const refreshed = h.refreshItem(original, changed, '', later);
  assert.equal(refreshed.articleVersion, '3');
  assert.equal(refreshed.note, 'Моя заметка');
  assert.equal(refreshed.question, 'Мой вопрос?');
  assert.equal(refreshed.snapshot.editorialQuestion, 'Новый вопрос редакции');
  assert.equal(refreshed.snapshot.title, 'Уточнённая статья');
  assert.equal(original.articleVersion, '2');
  const versionless = article('a'); delete versionless.articleVersion;
  assert.notEqual(h.articleVersion(versionless), h.articleVersion({ ...versionless, question: 'Изменён вопрос' }));
  assert.equal(h.articleVersion(versionless), h.articleVersion(clone(versionless)));
});

test('storage adapter uses only its dedicated key and survives failed writes without clearing data', () => {
  const map = new Map([['teen-prototype-v1', 'production preferences untouched']]);
  let failWrites = false;
  const storage = {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { if (failWrites) throw new Error('QuotaExceededError'); map.set(key, value); }
  };
  const adapter = h.createStorageAdapter(storage);
  assert.equal(adapter.load().ok, true);
  assert.equal(adapter.load().items.length, 0);
  assert.equal(adapter.save([item('a', { note: 'Сохранено' })]).ok, true);
  assert.equal(adapter.load().items[0].note, 'Сохранено');
  const raw = map.get(h.KEY);
  failWrites = true;
  assert.equal(adapter.save([item('a', { note: 'Не записано' })]).ok, false);
  assert.equal(map.get(h.KEY), raw);
  assert.equal(map.get('teen-prototype-v1'), 'production preferences untouched');
  map.set(h.KEY, '{broken');
  const corrupted = adapter.load();
  assert.equal(corrupted.ok, false);
  assert.equal(corrupted.kind, 'invalid');
  assert.equal(map.get(h.KEY), '{broken');
  const unavailable = h.createStorageAdapter({ getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); } });
  assert.equal(unavailable.load().kind, 'unavailable');
  assert.equal(unavailable.save([item('a')]).ok, false);
});

test('copy text contains source/dates/personal notes and flags later article changes', () => {
  const agenda = [item('a', { note: 'Уточнить у сметчика', question: 'Проверили свойства?' })];
  const text = h.formatAgenda(agenda, { isUpdated: () => true });
  for (const expected of ['Проверили свойства?', 'Уточнить у сметчика', 'https://example.org/document/a', '27 ноября 2026', '1 декабря 2026', 'Материал обновлён', 'Исходный вопрос редакции']) assert.ok(text.includes(expected), expected);
  assert.equal(text.includes('file:'), false);
  assert.equal(text.includes('localhost'), false);
});

test('user text is escaped for HTML and unsafe optional URLs cannot become links', () => {
  const raw = '</textarea><script>alert("test")</script> & \'quote\'';
  const escaped = h.escapeHTML(raw);
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('&lt;/textarea&gt;'), true);
  assert.equal(escaped.includes('&#39;quote&#39;'), true);
  assert.equal(h.snapshotFor(article('a'), 'file:///tmp/preview.html#article/a').articleUrl, '');
  assert.equal(h.safeURL('https://example.org/a?x=1&y=2'), 'https://example.org/a?x=1&y=2');
});

test('legacy v1 items migrate without changing source snapshots or user text', () => {
  const legacy = item('legacy', { question: 'Наш старый вопрос', note: 'Не потерять исходную заметку' });
  for (const key of ['status', 'owner', 'dueDate', 'decision', 'projectLabel', 'checklist']) delete legacy[key];
  const before = clone(legacy);
  const migrated = h.parseEnvelope({ format: h.FORMAT, version: 1, exportedAt: at, items: [legacy] });
  assert.equal(migrated.ok, true);
  assert.equal(migrated.items[0].status, 'discuss');
  assert.equal(migrated.items[0].owner, '');
  assert.equal(migrated.items[0].dueDate, '');
  assert.equal(migrated.items[0].decision, '');
  assert.equal(migrated.items[0].projectLabel, '');
  assert.deepEqual(plain(migrated.items[0].checklist), []);
  assert.deepEqual(plain(migrated.items[0].snapshot), before.snapshot);
  assert.equal(migrated.items[0].note, before.note);
  assert.deepEqual(legacy, before);
});

test('new checklist and project enrich a saved legacy item only when those fields are empty', () => {
  const original = item('crane', { note: 'Наш контекст', question: 'Наш вопрос', status: 'doing', owner: 'Анна', decision: 'Проверить КР', dueDate: '2026-12-04' });
  const steps = [{ id: 'list', text: 'Найти прежние обозначения в перечне НД' }, { id: 'resolve', text: 'Зафиксировать применимую редакцию с ответственным специалистом' }];
  const result = h.addItem([original], article('crane', { articleVersion: 7, title: 'Новое название' }), 'https://example.org/new', later, { projectLabel: 'Корпус № 2', steps });
  assert.equal(result.changed, true);
  assert.equal(result.enriched, true);
  const enriched = result.items[0];
  for (const key of ['note', 'question', 'status', 'owner', 'decision', 'dueDate', 'articleVersion', 'addedAt']) assert.equal(enriched[key], original[key], key);
  assert.deepEqual(plain(enriched.snapshot), original.snapshot);
  assert.equal(enriched.projectLabel, 'Корпус № 2');
  assert.equal(enriched.checklist[0].done, false);
  assert.equal(enriched.checklist.length, 2);
  enriched.checklist[0].done = true;
  const again = h.addItem(result.items, article('crane'), '', later, { projectLabel: 'Другой проект', steps: [{ id: 'replacement', text: 'Другой шаг' }] });
  assert.equal(again.changed, false);
  assert.equal(again.items[0].projectLabel, 'Корпус № 2');
  assert.equal(again.items[0].checklist[0].done, true);
  assert.equal(again.items[0].checklist[0].id, 'list');
  assert.deepEqual(original.checklist, []);
});

test('decisions, deadlines and completed checks survive export and source refresh', () => {
  const original = item('a', { status: 'doing', owner: 'Инженер ОВиК', dueDate: '2026-12-02', decision: 'Сверить ссылки.\nРезультат обсудить с ГИП.', projectLabel: 'Цех А', checklist: [{ id: 'doc', text: 'Получить полный текст изменения', done: true }, { id: 'refs', text: 'Сверить ссылки', done: false }] });
  const parsed = h.parseEnvelope(JSON.stringify(h.envelope([original], at)));
  assert.equal(parsed.ok, true);
  assert.deepEqual(plain(parsed.items), [original]);
  const refreshed = h.refreshItem(parsed.items[0], article('a', { articleVersion: 4 }), '', later);
  for (const key of ['status', 'owner', 'dueDate', 'decision', 'projectLabel']) assert.equal(refreshed[key], original[key]);
  assert.deepEqual(plain(refreshed.checklist), original.checklist);
});

test('invalid calendar dates and malformed work fields are rejected atomically', () => {
  assert.equal(h.validDate('2028-02-29'), true);
  for (const dueDate of ['2026-02-29', '2026-04-31', '2026-13-01', '2026-00-01', '30.11.2026', '2026-1-01', 20261130]) {
    assert.equal(h.parseEnvelope(h.envelope([item('a', { dueDate })], at)).ok, false, String(dueDate));
  }
  for (const extra of [{ status: 'complete' }, { owner: 'x'.repeat(161) }, { decision: 'x'.repeat(4001) }, { projectLabel: 123 }, { checklist: [{ id: 'a', text: 'Шаг', done: 'false' }] }, { checklist: [{ id: 'a', text: 'Шаг', done: false }, { id: 'a', text: 'Ещё шаг', done: true }] }, { checklist: Array.from({ length: 11 }, (_, i) => ({ id: String(i), text: 'Шаг', done: false })) }]) {
    assert.equal(h.parseEnvelope(h.envelope([item('a', extra)], at)).ok, false);
  }
  const local = [item('a', { note: 'Не менять' })];
  const result = h.addItem(local, article('a'), '', later, { steps: [{ id: 'bad', text: 'x'.repeat(801) }] });
  assert.equal(result.ok, false);
  assert.equal(local[0].note, 'Не менять');
  assert.deepEqual(local[0].checklist, []);
});

test('deadline summary uses Moscow calendar date and excludes completed work', () => {
  assert.equal(h.todayMoscow(new Date('2026-11-30T22:15:00Z')), '2026-12-01');
  const summary = h.summarize([
    item('a', { dueDate: '2026-11-29' }),
    item('b', { status: 'doing', dueDate: '2026-11-30' }),
    item('c', { status: 'done', dueDate: '2026-11-01' }),
    item('d', { status: 'doing', dueDate: '2026-12-01' }),
    item('e')
  ], '2026-11-30');
  assert.deepEqual(plain(summary), { total: 5, discuss: 2, doing: 2, done: 1, overdue: 1 });
});

test('import conflict includes decision-only and checklist-only differences without overwriting local fields', () => {
  const local = [item('a', { status: 'doing', decision: 'Наше решение', owner: 'Иван', dueDate: '2026-12-03', projectLabel: 'А', checklist: [{ id: 'one', text: 'Сверить документ', done: false }] })];
  const incoming = [item('a', { status: 'done', decision: 'Решение из файла', owner: 'Ольга', dueDate: '2026-12-05', projectLabel: 'Б', checklist: [{ id: 'one', text: 'Сверить документ', done: true }] })];
  assert.equal(local[0].question, incoming[0].question);
  assert.equal(local[0].note, incoming[0].note);
  assert.equal(h.importPlan(local, incoming).conflicts.length, 1);
  const safe = h.mergeImport(local, incoming);
  assert.deepEqual(plain(safe.items), local);
  const merged = h.mergeImport(local, incoming, { appendIds: ['a'] }, later);
  assert.equal(merged.appended, 1);
  for (const key of ['status', 'decision', 'owner', 'dueDate', 'projectLabel']) assert.equal(merged.items[0][key], local[0][key], key);
  assert.equal(merged.items[0].checklist[0].done, false);
  for (const expected of ['Решено', 'Решение из файла', 'Ольга', '2026-12-05', 'Проект: Б', '[✓] Сверить документ']) assert.ok(merged.items[0].note.includes(expected), expected);
  assert.equal(h.mergeImport(merged.items, incoming, { appendIds: ['a'] }, later).changed, false);
});

test('copied agenda and printable work details include decision, assignee, deadline and check results', () => {
  const entry = item('a', { status: 'done', decision: 'Выбрали пилотный объект', owner: 'BIM-координатор', dueDate: '2026-12-02', projectLabel: 'Сборочный корпус', checklist: [{ id: 'pilot', text: 'Проверить размеры объекта', done: true }, { id: 'ifc', text: 'Сверить выгрузку IFC', done: false }] });
  for (const text of [h.formatAgenda([entry]), h.workDetailsText(entry)]) {
    for (const expected of ['Решено', 'Выбрали пилотный объект', 'BIM-координатор', '2 декабря 2026', 'Сборочный корпус', '[✓] Проверить размеры объекта', '[ ] Сверить выгрузку IFC']) assert.ok(text.includes(expected), expected);
  }
});

test('actual print and print-preview HTML preserve new work fields and escape user content', () => {
  const entry = item('print', { status: 'doing', owner: 'Анна & Иван', dueDate: '2026-12-04', decision: '<Проверить> исходный документ', projectLabel: 'Цех «А»', checklist: [{ id: 'one', text: 'Получить полный текст', done: true }] });
  for (const preview of [false, true]) {
    const html = h.printContentHTML(preview, [entry], () => true);
    for (const expected of ['Решение и работа по материалу', 'Анна &amp; Иван', '4 декабря 2026', '&lt;Проверить&gt;', 'Цех «А»', '[✓] Получить полный текст', 'https://example.org/document/print', 'Материал обновлён']) assert.ok(html.includes(expected), expected);
    assert.equal(html.includes('<Проверить>'), false);
  }
});

test('v2 writes are explicitly versioned while reading v1 migration and rejecting future envelopes', () => {
  const record = item('versioned', { decision: 'Сохранить решение', owner: 'ГИП', checklist: [{ id: 'doc', text: 'Проверить источник', done: true }] });
  const exported = h.envelope([record], at);
  assert.equal(exported.version, 2);
  assert.equal(h.parseEnvelope(exported).ok, true);
  assert.deepEqual(plain(h.parseEnvelope(exported).items), [record]);
  const legacy = clone(record);
  for (const key of ['status', 'owner', 'dueDate', 'decision', 'projectLabel', 'checklist']) delete legacy[key];
  const migration = h.parseEnvelope({ format: h.FORMAT, version: 1, items: [legacy] });
  assert.equal(migration.ok, true);
  assert.equal(h.envelope(migration.items, at).version, 2);
  for (const version of [0, 3, 99, '2', null]) assert.equal(h.parseEnvelope({ ...exported, version }).ok, false);
  const map = new Map();
  const adapter = h.createStorageAdapter({ getItem: key => map.get(key) || null, setItem: (key, value) => map.set(key, value) });
  assert.equal(adapter.save([record]).ok, true);
  assert.equal(h.KEY, 'teen-workspace-v1');
  assert.equal(JSON.parse(map.get(h.KEY)).version, 2);
});
