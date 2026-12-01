/* TE EN — local meeting agenda. No account, network request or external dependency. */
(function (root) {
  'use strict';
  const KEY = 'teen-workspace-v1';
  const FORMAT = 'TEEN_WORKSPACE';
  const LIMITS = Object.freeze({ items: 200, question: 1600, note: 8000, title: 600, url: 3000, json: 2000000, owner: 160, dueDate: 10, decision: 4000, projectLabel: 160, checklist: 10, stepText: 800, stepId: 80 });
  const STATUSES = Object.freeze({ discuss: 'К обсуждению', doing: 'В работе', done: 'Решено' });
  const clone = value => JSON.parse(JSON.stringify(value));
  const escapeHTML = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowISO = () => new Date().toISOString();
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const stamp = Date.parse(value + 'T00:00:00Z');
    return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value;
  }
  function todayMoscow(at = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
    const part = type => parts.find(value => value.type === type).value;
    return part('year') + '-' + part('month') + '-' + part('day');
  }
  function dateLabel(value) {
    return validDate(value) ? new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value + 'T00:00:00Z')).replace(/\s?г\.$/, '') : '';
  }
  function summarize(list, today = todayMoscow()) {
    const summary = { total: list.length, discuss: 0, doing: 0, done: 0, overdue: 0 };
    list.forEach(item => {
      const status = Object.prototype.hasOwnProperty.call(STATUSES, item.status) ? item.status : 'discuss';
      summary[status] += 1;
      if (status !== 'done' && validDate(item.dueDate) && item.dueDate < today) summary.overdue += 1;
    });
    return summary;
  }
  function safeURL(value) {
    if (typeof value !== 'string' || !value || value.length > LIMITS.url) return '';
    try { const url = new URL(value); return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : ''; } catch (_) { return ''; }
  }
  function stableJSON(value) {
    if (Array.isArray(value)) return '[' + value.map(stableJSON).join(',') + ']';
    if (isObject(value)) return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stableJSON(value[key])).join(',') + '}';
    return JSON.stringify(value == null ? null : value);
  }
  function articleVersion(article) {
    const explicit = article && (article.articleVersion || article.version);
    if ((typeof explicit === 'string' || typeof explicit === 'number') && String(explicit).length <= 200) return String(explicit);
    const fields = ['title', 'summary', 'relevance', 'question', 'paragraphs', 'source', 'sourceNotes', 'publishedAtISO', 'publishedLabel', 'effectiveLabel', 'documents', 'changes', 'documentChanges', 'comparison'];
    const content = {};
    fields.forEach(key => { content[key] = article && article[key]; });
    const input = stableJSON(content);
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) { hash ^= input.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    return 'content-' + (hash >>> 0).toString(16).padStart(8, '0');
  }
  function snapshotFor(article, articleURL = '') {
    return {
      title: String(article.title || article.shortTitle || 'Материал без названия'),
      sourceName: String(article.source && article.source.name || 'Источник не указан'),
      sourceUrl: safeURL(article.source && article.source.url),
      articleUrl: safeURL(articleURL || article.canonicalUrl || article.url),
      publishedLabel: String(article.publishedLabel || (article.publishedAtISO ? 'Дата публикации: ' + article.publishedAtISO : 'Точная дата публикации не установлена')),
      effectiveLabel: String(article.effectiveLabel || ''),
      editorialQuestion: String(article.question || '')
    };
  }
  function makeItem(article, articleURL = '', at = nowISO(), options = {}) {
    const snapshot = snapshotFor(article, articleURL);
    if (options.prefillEditorial === false) snapshot.editorialQuestion = '';
    return {
      articleId: article.id, articleVersion: articleVersion(article),
      addedAt: at, updatedAt: at, snapshot,
      question: snapshot.editorialQuestion, note: '',
      status: 'discuss', owner: '', dueDate: '', decision: '', projectLabel: options.projectLabel || '',
      checklist: Array.isArray(options.steps) ? options.steps.map(step => ({ id: step.id, text: step.text, done: false })) : []
    };
  }
  function readText(value, max, label, required = false) {
    if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw new Error('Некорректное поле «' + label + '».');
    return value;
  }
  function cleanItem(raw) {
    if (!isObject(raw) || !isObject(raw.snapshot)) throw new Error('У пункта нет сведений об исходном материале.');
    const snapshot = raw.snapshot;
    const sourceUrl = readText(snapshot.sourceUrl, LIMITS.url, 'ссылка на источник');
    const articleUrl = readText(snapshot.articleUrl || '', LIMITS.url, 'ссылка на материал');
    if ((sourceUrl && !safeURL(sourceUrl)) || (articleUrl && !safeURL(articleUrl))) throw new Error('Ссылки должны начинаться с https:// или http:// и не содержать логин или пароль.');
    const addedAt = readText(raw.addedAt, 40, 'дата добавления', true);
    const updatedAt = readText(raw.updatedAt, 40, 'дата изменения', true);
    if (!Number.isFinite(Date.parse(addedAt)) || !Number.isFinite(Date.parse(updatedAt))) throw new Error('Не удалось прочитать дату пункта.');
    const status = raw.status === undefined ? 'discuss' : raw.status;
    if (!Object.prototype.hasOwnProperty.call(STATUSES, status)) throw new Error('Неизвестный статус пункта.');
    const dueDate = raw.dueDate === undefined ? '' : raw.dueDate;
    if (dueDate !== '' && !validDate(dueDate)) throw new Error('Срок должен быть существующей датой в формате ГГГГ-ММ-ДД.');
    const steps = raw.checklist === undefined ? [] : raw.checklist;
    if (!Array.isArray(steps) || steps.length > LIMITS.checklist) throw new Error('В плане проверки должно быть не более ' + LIMITS.checklist + ' шагов.');
    const checklist = steps.map(step => {
      if (!isObject(step) || typeof step.done !== 'boolean') throw new Error('Не удалось прочитать отметку шага проверки.');
      return { id: readText(step.id, LIMITS.stepId, 'ID шага', true), text: readText(step.text, LIMITS.stepText, 'шаг проверки', true), done: step.done };
    });
    if (new Set(checklist.map(step => step.id)).size !== checklist.length) throw new Error('В плане проверки повторяются ID шагов.');
    return {
      articleId: readText(raw.articleId, 160, 'ID материала', true),
      articleVersion: readText(raw.articleVersion, 200, 'версия материала', true),
      addedAt, updatedAt,
      snapshot: {
        title: readText(snapshot.title, LIMITS.title, 'название', true),
        sourceName: readText(snapshot.sourceName, 300, 'источник', true),
        sourceUrl: safeURL(sourceUrl), articleUrl: safeURL(articleUrl),
        publishedLabel: readText(snapshot.publishedLabel, 600, 'дата публикации'),
        effectiveLabel: readText(snapshot.effectiveLabel, 600, 'дата действия'),
        editorialQuestion: readText(snapshot.editorialQuestion, LIMITS.question, 'редакционный вопрос')
      },
      question: readText(raw.question, LIMITS.question, 'вопрос'),
      note: readText(raw.note, LIMITS.note, 'заметка'),
      status, dueDate,
      owner: readText(raw.owner === undefined ? '' : raw.owner, LIMITS.owner, 'ответственный'),
      decision: readText(raw.decision === undefined ? '' : raw.decision, LIMITS.decision, 'решение'),
      projectLabel: readText(raw.projectLabel === undefined ? '' : raw.projectLabel, LIMITS.projectLabel, 'проект'),
      checklist
    };
  }
  function parseEnvelope(input) {
    try {
      if (typeof input === 'string' && input.length > LIMITS.json) throw new Error('Файл слишком большой. Допустимо не более 2 МБ.');
      const raw = typeof input === 'string' ? JSON.parse(input) : input;
      if (!isObject(raw) || raw.format !== FORMAT) throw new Error('Это не файл повестки TE EN.');
      if (raw.version !== 1 && raw.version !== 2) throw new Error('Версия формата не поддерживается. Ваши текущие записи не изменены.');
      if (!Array.isArray(raw.items) || raw.items.length > LIMITS.items) throw new Error('В одном файле должно быть не более ' + LIMITS.items + ' пунктов.');
      const items = raw.items.map((item, index) => {
        try { return cleanItem(item); } catch (error) { throw new Error('Пункт ' + (index + 1) + ': ' + error.message); }
      });
      if (new Set(items.map(item => item.articleId)).size !== items.length) throw new Error('В файле несколько пунктов с одинаковым ID материала. Импорт остановлен, чтобы не потерять заметки.');
      return { ok: true, items };
    } catch (error) {
      return { ok: false, error: error instanceof SyntaxError ? 'Не удалось прочитать JSON. Выберите файл, экспортированный из TE EN.' : error.message };
    }
  }
  // The v2 envelope prevents older tabs from parsing and dropping work fields.
  // The storage key is retained so v1 records can migrate without duplication.
  function envelope(items, at = nowISO()) { return { format: FORMAT, version: 2, exportedAt: at, items: clone(items) }; }
  function addItem(items, article, articleURL = '', at = nowISO(), options = {}) {
    const existing = items.find(item => item.articleId === article.id);
    if (existing) {
      try {
        const enriched = clone(existing);
        let changed = false;
        if ((!enriched.checklist || !enriched.checklist.length) && Array.isArray(options.steps) && options.steps.length) {
          enriched.checklist = options.steps.map(step => ({ id: step.id, text: step.text, done: false })); changed = true;
        }
        if (!enriched.projectLabel && options.projectLabel) { enriched.projectLabel = options.projectLabel; changed = true; }
        if (!changed) return { ok: true, changed: false, items: clone(items) };
        enriched.updatedAt = at;
        const checked = cleanItem(enriched);
        return { ok: true, changed: true, enriched: true, items: items.map(item => item.articleId === article.id ? checked : clone(item)) };
      } catch (error) { return { ok: false, error: error.message }; }
    }
    if (items.length >= LIMITS.items) return { ok: false, error: 'В повестке уже ' + LIMITS.items + ' пунктов. Уберите ненужные или сохраните их в файл.' };
    try { const item = cleanItem(makeItem(article, articleURL, at, options)); return { ok: true, changed: true, items: [...clone(items), item] }; }
    catch (error) { return { ok: false, error: error.message }; }
  }
  function moveItem(items, id, direction) {
    const result = clone(items), index = result.findIndex(item => item.articleId === id);
    const target = index + (direction < 0 ? -1 : 1);
    if (index < 0 || target < 0 || target >= result.length) return { changed: false, items: result };
    [result[index], result[target]] = [result[target], result[index]];
    return { changed: true, items: result };
  }
  function removeItem(items, id) {
    const index = items.findIndex(item => item.articleId === id);
    return { changed: index >= 0, items: clone(items.filter(item => item.articleId !== id)), removed: index < 0 ? null : { item: clone(items[index]), index } };
  }
  function restoreItem(items, removed) {
    if (!removed || !removed.item) return { ok: false, error: 'Нет удалённого пункта.' };
    if (items.some(item => item.articleId === removed.item.articleId)) return { ok: false, reason: 'exists', error: 'Этот материал уже добавлен. Текущая заметка не будет заменена.' };
    if (items.length >= LIMITS.items) return { ok: false, error: 'Сначала освободите место в повестке.' };
    const result = clone(items);
    result.splice(Math.max(0, Math.min(removed.index, result.length)), 0, clone(removed.item));
    return { ok: true, items: result };
  }
  function refreshItem(item, article, articleURL = '', at = nowISO()) {
    const snapshot = snapshotFor(article, articleURL);
    // Refresh the source without reintroducing an unrequested editorial prompt.
    if (item.snapshot.editorialQuestion === '') snapshot.editorialQuestion = '';
    return { ...clone(item), articleVersion: articleVersion(article), snapshot, updatedAt: at };
  }
  function itemContent(item) { const value = clone(item); delete value.addedAt; delete value.updatedAt; return stableJSON(value); }
  function importPlan(current, incoming) {
    const existing = new Map(current.map(item => [item.articleId, item]));
    const additions = [], conflicts = [];
    let identical = 0;
    incoming.forEach(item => {
      const previous = existing.get(item.articleId);
      if (!previous) additions.push(clone(item));
      else if (itemContent(previous) === itemContent(item)) identical += 1;
      else conflicts.push({ existing: clone(previous), incoming: clone(item) });
    });
    return { additions, conflicts, identical };
  }
  function importNoteBlock(existing, incoming) {
    const parts = [];
    if (incoming.question.trim() && incoming.question !== existing.question) parts.push('Вопрос: ' + incoming.question);
    if (incoming.note.trim() && incoming.note !== existing.note) parts.push('Заметка: ' + incoming.note);
    if (incoming.status !== existing.status) parts.push('Статус: ' + (STATUSES[incoming.status] || STATUSES.discuss));
    [['projectLabel', 'Проект'], ['owner', 'Ответственный'], ['dueDate', 'Срок'], ['decision', 'Решение']].forEach(([key, label]) => {
      if ((incoming[key] || '') !== (existing[key] || '')) parts.push(label + ': ' + (incoming[key] || 'не указан'));
    });
    if (stableJSON(incoming.checklist || []) !== stableJSON(existing.checklist || [])) parts.push('План проверки из файла:\n' + ((incoming.checklist || []).map(step => (step.done ? '[✓] ' : '[ ] ') + step.text).join('\n') || 'Шаги не указаны'));
    return parts.length ? '— Импортированная запись —\n' + parts.join('\n\n') : '';
  }
  function workDetailsText(item) {
    return ['Статус: ' + (STATUSES[item.status] || STATUSES.discuss), item.projectLabel ? 'Проект: ' + item.projectLabel : '', item.owner ? 'Ответственный: ' + item.owner : '', item.dueDate ? 'Наш срок: ' + dateLabel(item.dueDate) : '', item.decision ? 'Решение / следующий шаг: ' + item.decision : '', item.checklist && item.checklist.length ? 'План проверки:\n' + item.checklist.map(step => (step.done ? '[✓] ' : '[ ] ') + step.text).join('\n') : ''].filter(Boolean).join('\n\n');
  }
  function mergeImport(current, incoming, choices = {}, at = nowISO()) {
    const plan = importPlan(current, incoming);
    const selected = new Set(choices.addIds || plan.additions.map(item => item.articleId));
    const append = new Set(choices.appendIds || []);
    const additions = plan.additions.filter(item => selected.has(item.articleId));
    if (current.length + additions.length > LIMITS.items) return { ok: false, error: 'После импорта получится больше ' + LIMITS.items + ' пунктов. Снимите часть отметок.' };
    const result = clone(current);
    let appended = 0;
    for (const conflict of plan.conflicts) {
      if (!append.has(conflict.incoming.articleId)) continue;
      const target = result.find(item => item.articleId === conflict.incoming.articleId);
      const block = importNoteBlock(target, conflict.incoming);
      if (!block || target.note.includes(block)) continue;
      const combined = [target.note, block].filter(Boolean).join('\n\n');
      if (combined.length > LIMITS.note) return { ok: false, error: 'Объединённая заметка к «' + target.snapshot.title + '» длиннее ' + LIMITS.note + ' знаков. Импорт не выполнен; скопируйте нужный фрагмент отдельно.' };
      target.note = combined;
      target.updatedAt = at;
      appended += 1;
    }
    result.push(...clone(additions));
    return { ok: true, items: result, added: additions.length, appended, changed: additions.length + appended > 0 };
  }
  function formatAgenda(items, options = {}) {
    const heading = options.heading || 'TE EN · К планёрке';
    return heading + '\n' + '='.repeat(Math.min(heading.length, 40)) + '\n\n' + items.map((item, index) => {
      const lines = [(index + 1) + '. ' + item.snapshot.title];
      lines.push('Статус: ' + (STATUSES[item.status] || STATUSES.discuss));
      if (item.projectLabel) lines.push('Проект: ' + item.projectLabel);
      if (item.owner) lines.push('Ответственный: ' + item.owner);
      if (item.dueDate) lines.push('Наш срок: ' + dateLabel(item.dueDate));
      if (item.decision) lines.push('Решение / следующий шаг:\n' + item.decision);
      if (item.checklist && item.checklist.length) lines.push('План проверки:\n' + item.checklist.map(step => (step.done ? '[✓] ' : '[ ] ') + step.text).join('\n'));
      if (item.question.trim()) lines.push('Вопрос для обсуждения: ' + item.question.trim());
      if (item.question !== item.snapshot.editorialQuestion && item.snapshot.editorialQuestion.trim()) lines.push('Исходный вопрос редакции: ' + item.snapshot.editorialQuestion.trim());
      if (item.note.trim()) lines.push('Личная заметка:\n' + item.note.trim());
      lines.push('Источник: ' + item.snapshot.sourceName);
      if (item.snapshot.publishedLabel) lines.push(item.snapshot.publishedLabel);
      if (item.snapshot.effectiveLabel) lines.push(item.snapshot.effectiveLabel);
      if (item.snapshot.sourceUrl) lines.push('Первоисточник: ' + item.snapshot.sourceUrl);
      if (item.snapshot.articleUrl) lines.push('Материал TE EN: ' + item.snapshot.articleUrl);
      if (options.isUpdated && options.isUpdated(item)) lines.push('Материал обновлён после сохранения. Перед обсуждением проверьте актуальную статью.');
      return lines.join('\n\n');
    }).join('\n\n' + '—'.repeat(24) + '\n\n');
  }
  function createStorageAdapter(storage) {
    return {
      load() {
        try {
          const raw = storage.getItem(KEY);
          if (raw == null) return { ok: true, items: [], raw: null };
          const parsed = parseEnvelope(raw);
          return parsed.ok ? { ok: true, items: parsed.items, raw } : { ok: false, kind: 'invalid', error: parsed.error, raw };
        } catch (_) { return { ok: false, kind: 'unavailable', error: 'Хранилище браузера недоступно.', raw: null }; }
      },
      save(items) {
        const raw = JSON.stringify(envelope(items));
        const parsed = parseEnvelope(raw);
        if (!parsed.ok) return { ok: false, error: parsed.error };
        try { storage.setItem(KEY, raw); return { ok: true, raw }; }
        catch (_) { return { ok: false, error: 'Не удалось записать повестку в хранилище браузера.' }; }
      }
    };
  }

  let host, doc, callbacks = {}, articles = new Map(), items = [], adapter, baseRaw = null;
  let dirty = false, saveState = 'saved', saveMessage = '', corrupt = false, initialized = false;
  let persistTimer = 0, returnFocus = null, dialog = null, printArea = null, importInput = null;
  let undoStack = [], pendingImport = null, lastImportPlan = '', externalPending = false;
  let statusFilter = 'all';
  const expandedDetails = new Set();
  const bound = {};
  const itemById = id => items.find(item => item.articleId === id);
  const notify = message => { if (callbacks.onToast) callbacks.onToast(message); else if (host) { const live = host.querySelector('.ws-live'); if (live) live.textContent = message; } };
  const plural = n => n + ' ' + (n % 100 >= 11 && n % 100 <= 14 ? 'пунктов' : n % 10 === 1 ? 'пункт' : n % 10 >= 2 && n % 10 <= 4 ? 'пункта' : 'пунктов');
  function getArticleURL(article) {
    if (callbacks.getArticleUrl) { try { return safeURL(callbacks.getArticleUrl(article)); } catch (_) { return ''; } }
    return safeURL(article.canonicalUrl || article.url);
  }
  function updated(item) { const article = articles.get(item.articleId); return !!(article && articleVersion(article) !== item.articleVersion); }
  function emitChange(reason) {
    const detail = { count: items.length, ids: items.map(item => item.articleId), reason, durable: saveState === 'saved' };
    if (callbacks.onChange) callbacks.onChange(detail);
    if (root.CustomEvent) root.dispatchEvent(new root.CustomEvent('teen-workspace-change', { detail }));
  }
  function setSaveState(state, message = '') {
    saveState = state; saveMessage = message;
    if (!host) return;
    const status = host.querySelector('.ws-save-status');
    const warning = host.querySelector('.ws-storage-warning');
    if (status) {
      status.dataset.state = state;
      status.textContent = state === 'saved' ? 'Сохранено в этом браузере' : state === 'saving' ? 'Сохраняем изменения…' : 'Изменения только в этой вкладке';
    }
    if (warning) {
      warning.hidden = !['error', 'conflict'].includes(state);
      const text = warning.querySelector('[data-ws-storage-message]');
      if (text) text.textContent = message || 'Не удалось сохранить изменения. Скопируйте повестку или скачайте файл, чтобы не потерять записи.';
      const recover = warning.querySelector('[data-ws-recover]');
      if (recover) recover.hidden = state !== 'conflict';
    }
  }
  function persist() {
    root.clearTimeout(persistTimer); persistTimer = 0;
    if (!dirty) return saveState === 'saved';
    if (corrupt) { setSaveState('error', 'Сохранённые данные не удалось прочитать; исходная запись не изменена. Новые записи доступны в этой вкладке. Скопируйте или экспортируйте их.'); return false; }
    const latest = adapter.load();
    if (latest.ok && latest.raw !== baseRaw) {
      externalPending = true;
      setSaveState('conflict', 'Повестку изменили в другой вкладке. Ваш черновик остаётся здесь и не перезапишет сохранённые записи. Скопируйте или экспортируйте его перед обновлением.');
      return false;
    }
    if (!latest.ok) {
      setSaveState(latest.kind === 'invalid' ? 'conflict' : 'error', latest.kind === 'invalid' ? 'Сохранённые данные изменились и не читаются. Ваши записи остались в этой вкладке; сохраните копию.' : 'Хранилище браузера недоступно. Ваши записи остались в этой вкладке; скопируйте или экспортируйте повестку.');
      return false;
    }
    const result = adapter.save(items);
    if (result.ok) { baseRaw = result.raw; dirty = false; externalPending = false; setSaveState('saved'); return true; }
    setSaveState('error', result.error + ' Изменения доступны в этой вкладке. Скопируйте или экспортируйте повестку.');
    return false;
  }
  function markDirty(immediate = false) {
    dirty = true; setSaveState('saving');
    root.clearTimeout(persistTimer);
    if (immediate) return persist();
    persistTimer = root.setTimeout(persist, 280);
    return false;
  }
  function preserveFocus() {
    const active = doc.activeElement;
    if (!active || !host.contains(active)) return null;
    const card = active.closest('[data-ws-card]');
    const action = ['data-ws-copy', 'data-ws-print', 'data-ws-export', 'data-ws-import', 'data-ws-recover', 'data-ws-undo'].find(name => active.hasAttribute(name));
    const result = { key: active.dataset.wsFocus, cardId: card && card.dataset.wsCard, action, heading: active.id === 'ws-title', start: active.selectionStart, end: active.selectionEnd, direction: active.selectionDirection, scroll: active.scrollTop };
    return result.key || result.cardId || result.action || result.heading ? result : null;
  }
  function restoreFocus(saved) {
    if (!saved) return;
    let target = saved.key ? Array.from(host.querySelectorAll('[data-ws-focus]')).find(node => node.dataset.wsFocus === saved.key) : null;
    if (!target && saved.action) target = host.querySelector('[' + saved.action + ']');
    if (!target && saved.heading) target = host.querySelector('#ws-title');
    if (!target && saved.cardId) {
      const card = Array.from(host.querySelectorAll('[data-ws-card]')).find(node => node.dataset.wsCard === saved.cardId);
      if (card) target = card.querySelector('[data-ws-open],textarea');
    }
    if (!target) return;
    if (target.disabled) {
      const card = target.closest('.ws-card');
      target = card ? card.querySelector('[data-ws-move]:not(:disabled),[data-ws-open],textarea') : host.querySelector('#ws-title');
    }
    if (!target) return;
    target.focus({ preventScroll: true });
    if (typeof saved.start === 'number' && target.setSelectionRange) {
      try { target.setSelectionRange(saved.start, saved.end, saved.direction || 'none'); target.scrollTop = saved.scroll; } catch (_) { /* Non-text controls only need focus. */ }
    }
  }
  function fieldHTML(item, key, label, placeholder, rows) {
    const id = 'ws-' + key + '-' + items.indexOf(item);
    return '<label class="ws-field" for="' + id + '"><span>' + label + '</span><textarea id="' + id + '" data-ws-field="' + key + '" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="' + key + ':' + escapeHTML(item.articleId) + '" rows="' + rows + '" maxlength="' + LIMITS[key] + '" placeholder="' + placeholder + '">' + escapeHTML(item[key]) + '</textarea></label>';
  }
  function inputHTML(item, key, label, type = 'text', placeholder = '') {
    const id = 'ws-' + key + '-' + items.indexOf(item);
    return '<label class="ws-field" for="' + id + '"><span>' + escapeHTML(label) + '</span><input id="' + id + '" type="' + type + '" data-ws-field="' + key + '" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="' + key + ':' + escapeHTML(item.articleId) + '" maxlength="' + LIMITS[key] + '" value="' + escapeHTML(item[key] || '') + '" placeholder="' + escapeHTML(placeholder) + '"></label>';
  }
  function taskMeta(item) {
    return [item.projectLabel, item.owner, item.dueDate ? 'до ' + dateLabel(item.dueDate) : ''].filter(Boolean).join(' · ');
  }
  function checklistHTML(item) {
    if (!item.checklist.length) return '';
    const completed = item.checklist.filter(step => step.done).length;
    const key = 'checklist:' + item.articleId;
    return '<details class="ws-checklist-details" data-ws-details="' + escapeHTML(key) + '"' + (expandedDetails.has(key) ? ' open' : '') + '><summary>План проверки <span>' + completed + ' из ' + item.checklist.length + '</span></summary><div class="ws-step-list">' + item.checklist.map(step => '<label class="ws-step' + (step.done ? ' is-done' : '') + '"><input type="checkbox" data-ws-check="' + escapeHTML(step.id) + '" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="step:' + escapeHTML(item.articleId) + ':' + escapeHTML(step.id) + '"' + (step.done ? ' checked' : '') + '><span>' + escapeHTML(step.text) + '</span></label>').join('') + '</div></details>';
  }
  function cardHTML(item, index) {
    const article = articles.get(item.articleId);
    const changed = updated(item);
    const title = article ? '<button type="button" class="ws-story-title" data-ws-open="' + escapeHTML(item.articleId) + '" data-ws-focus="open:' + escapeHTML(item.articleId) + '">' + escapeHTML(item.snapshot.title) + '</button>' : '<span>' + escapeHTML(item.snapshot.title) + '</span>';
    const source = item.snapshot.sourceUrl ? '<a href="' + escapeHTML(item.snapshot.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(item.snapshot.sourceName) + '</a>' : '<span>' + escapeHTML(item.snapshot.sourceName) + '</span>';
    const detailsKey = 'decision:' + item.articleId;
    const overdue = item.status !== 'done' && item.dueDate && item.dueDate < todayMoscow();
    const statusOptions = Object.entries(STATUSES).map(([key, label]) => '<option value="' + key + '"' + (item.status === key ? ' selected' : '') + '>' + label + '</option>').join('');
    return '<article class="ws-card ws-card-' + item.status + '" data-ws-card="' + escapeHTML(item.articleId) + '">' +
      '<div class="ws-card-top"><span class="ws-number" aria-label="Пункт ' + (index + 1) + '">' + (index + 1) + '</span><div class="ws-card-heading"><div class="ws-status-line"><label class="ws-status-select"><span class="sr-only">Статус: ' + escapeHTML(item.snapshot.title) + '</span><select data-ws-field="status" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="status:' + escapeHTML(item.articleId) + '">' + statusOptions + '</select></label>' + (overdue ? '<span class="ws-overdue">Срок прошёл</span>' : '') + '</div><h2>' + title + '</h2><p class="ws-task-meta"' + (!taskMeta(item) ? ' hidden' : '') + '>' + escapeHTML(taskMeta(item)) + '</p></div><div class="ws-reorder" aria-label="Порядок пункта"><button type="button" data-ws-move="-1" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="up:' + escapeHTML(item.articleId) + '" aria-label="Поднять пункт «' + escapeHTML(item.snapshot.title) + '»"' + (index === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-ws-move="1" data-ws-id="' + escapeHTML(item.articleId) + '" data-ws-focus="down:' + escapeHTML(item.articleId) + '" aria-label="Опустить пункт «' + escapeHTML(item.snapshot.title) + '»"' + (index === items.length - 1 ? ' disabled' : '') + '>↓</button></div></div>' +
      (!article ? '<p class="ws-update ws-unavailable">Материал отсутствует в этой версии. Сохранённые сведения и ваши записи доступны.</p>' : changed ? '<div class="ws-update"><p><strong>Материал обновлён.</strong> Здесь сохранено прежнее основание. Ваши записи и отметки не изменены.</p><button type="button" class="text-button" data-ws-refresh="' + escapeHTML(item.articleId) + '">Обновить сведения об источнике</button></div>' : '') +
      '<div class="ws-fields">' + fieldHTML(item, 'question', 'Вопрос на планёрку', 'Какой вопрос нужно обсудить?', 2) + fieldHTML(item, 'note', 'Моя заметка', 'Контекст проекта и то, что важно уточнить', 3) + '</div><div class="ws-original-question"' + (item.question === item.snapshot.editorialQuestion || !item.snapshot.editorialQuestion ? ' hidden' : '') + '><details><summary>Исходный вопрос редакции</summary><p>' + escapeHTML(item.snapshot.editorialQuestion) + '</p></details></div>' +
      '<div class="ws-follow-through">' + checklistHTML(item) + '<details class="ws-decision-details" data-ws-details="' + escapeHTML(detailsKey) + '"' + (expandedDetails.has(detailsKey) ? ' open' : '') + '><summary>Решение и поручение' + (item.decision || item.owner || item.dueDate ? '<span>Заполнено</span>' : '<span>После обсуждения</span>') + '</summary><div class="ws-decision-fields">' + fieldHTML(item, 'decision', 'Что решили / следующий шаг', 'Зафиксируйте договорённость или конкретное действие', 3) + '<div class="ws-assignment-fields">' + inputHTML(item, 'owner', 'Кто займётся', 'text', 'Имя или роль') + inputHTML(item, 'dueDate', 'Наш срок', 'date') + inputHTML(item, 'projectLabel', 'Проект', 'text', 'Название, удобное вам') + '</div></div><p class="ws-field-hint">Сохранится в вашей повестке и её выгрузке. Срок — ваша договорённость с командой.</p></details></div>' +
      '<div class="ws-card-footer"><div class="ws-source">' + source + '<span>' + escapeHTML(item.snapshot.publishedLabel) + '</span>' + (item.snapshot.effectiveLabel ? '<span>' + escapeHTML(item.snapshot.effectiveLabel) + '</span>' : '') + '</div><button type="button" class="ws-remove" data-ws-remove="' + escapeHTML(item.articleId) + '" data-ws-focus="remove:' + escapeHTML(item.articleId) + '">Убрать из повестки</button></div></article>';
  }
  function render() {
    if (!host) return api;
    const focus = preserveFocus();
    host.querySelectorAll('[data-ws-details]').forEach(node => { if (node.open) expandedDetails.add(node.dataset.wsDetails); else expandedDetails.delete(node.dataset.wsDetails); });
    const lastUndo = undoStack[undoStack.length - 1];
    const counts = summarize(items);
    const visible = items.filter(item => statusFilter === 'all' || item.status === statusFilter);
    const filters = [['all', 'Все', counts.total], ['discuss', STATUSES.discuss, counts.discuss], ['doing', STATUSES.doing, counts.doing], ['done', STATUSES.done, counts.done]].map(([key, label, count]) => '<button type="button" data-ws-filter="' + key + '" data-ws-focus="filter:' + key + '" aria-pressed="' + (statusFilter === key) + '">' + label + '<span>' + count + '</span></button>').join('');
    host.classList.add('teen-workspace');
    host.innerHTML = '<header class="ws-heading"><div><p class="overline">От вопроса к решению</p><h2 id="ws-title" tabindex="-1">Планы и решения</h2><p>Уточните вопрос. После встречи запишите решение и следующий шаг.</p></div><div class="ws-count">' + plural(items.length) + '</div></header><div class="ws-toolbar"><div class="ws-actions"><button type="button" class="button" data-ws-copy' + (!items.length ? ' disabled' : '') + '>Скопировать повестку</button><button type="button" class="button button-outline" data-ws-print' + (!items.length ? ' disabled' : '') + '>Печать / PDF</button></div><div class="ws-file-actions"><button type="button" class="text-button" data-ws-export' + (!items.length ? ' disabled' : '') + '>Экспорт</button><button type="button" class="text-button" data-ws-import>Импорт из файла</button></div></div><div class="ws-local-note"><span class="ws-save-status" role="status"></span><span>Без регистрации. Данные хранятся в этом браузере.</span></div><div class="ws-storage-warning" role="status" hidden><p data-ws-storage-message></p><button type="button" class="text-button" data-ws-recover hidden>Разобраться с сохранением</button></div>' +
      (items.length ? '<div class="ws-progress-bar"><div class="ws-filters" role="group" aria-label="Статус пунктов">' + filters + '</div>' + (counts.overdue ? '<p class="ws-overdue-summary">Пунктов с прошедшим сроком: ' + counts.overdue + '. Проверьте ваши договорённости.</p>' : '') + '</div>' : '') +
      (lastUndo ? '<div class="ws-undo" role="status"><span>Убран пункт «' + escapeHTML(lastUndo.item.snapshot.title) + '».</span><button type="button" class="text-button" data-ws-undo>' + (itemById(lastUndo.item.articleId) ? 'Показать удалённую запись' : 'Восстановить') + '</button></div>' : '') + '<div class="ws-list">' +
      (visible.length ? visible.map(item => cardHTML(item, items.indexOf(item))).join('') : items.length ? '<section class="ws-empty ws-filter-empty"><h2>Пока нет пунктов «' + STATUSES[statusFilter] + '»</h2><p>Поменяйте статус в карточке, когда работа продвинется.</p><button type="button" class="text-button" data-ws-filter="all">Показать все пункты</button></section>' : '<section class="ws-empty"><div class="ws-empty-mark" aria-hidden="true">+</div><h2>Начните с одного вопроса</h2><p>В статье нажмите «К планёрке» или сохраните план проверки. Здесь можно уточнить вопрос, назначить следующий шаг и зафиксировать решение.</p><p class="ws-empty-hint">Если у вас уже есть сохранённый файл, импортируйте его. Текущие записи не будут заменены без вашего выбора.</p></section>') + '</div><p class="ws-live sr-only" aria-live="polite"></p>';
    setSaveState(saveState, saveMessage);
    restoreFocus(focus);
    if (focus && focus.cardId && !Array.from(host.querySelectorAll('[data-ws-card]')).some(card => card.dataset.wsCard === focus.cardId)) {
      const filter = host.querySelector('[data-ws-filter="' + statusFilter + '"]');
      if (filter) filter.focus({ preventScroll: true });
    }
    return api;
  }
  function buildDialog(content, label = 'ws-dialog-title') {
    if (!dialog.open) returnFocus = doc.activeElement;
    dialog.innerHTML = '<div class="ws-dialog-header"><h2 id="' + label + '"></h2><button type="button" class="ws-dialog-close" data-ws-dialog-close aria-label="Закрыть">×</button></div>' + content;
    dialog.setAttribute('aria-labelledby', label);
  }
  function showDialog(title) {
    dialog.querySelector('h2').textContent = title;
    if (!dialog.open) { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', ''); }
    root.requestAnimationFrame(() => {
      const target = dialog.querySelector('[data-ws-autofocus]') || dialog.querySelector('[data-ws-dialog-close]');
      if (target) { target.focus(); if (target.matches('textarea[readonly]')) target.select(); }
    });
  }
  function closeDialog() {
    cleanupPrint();
    if (dialog.open) { if (dialog.close) dialog.close(); else dialog.removeAttribute('open'); }
    pendingImport = null;
    if (returnFocus && returnFocus.isConnected && returnFocus.getClientRects().length) returnFocus.focus({ preventScroll: true });
  }
  function textDialog(value, title = 'Скопировать повестку', explanation = 'Автоматическое копирование недоступно. Выделите текст и скопируйте его обычной командой браузера.') {
    buildDialog('<div class="ws-dialog-body"><p>' + escapeHTML(explanation) + '</p><label class="ws-field"><span>Текст повестки</span><textarea class="ws-copy-text" readonly data-ws-autofocus>' + escapeHTML(value) + '</textarea></label></div><div class="ws-dialog-actions"><button type="button" class="button" data-ws-select>Выделить весь текст</button><button type="button" class="text-button" data-ws-dialog-close>Готово</button></div>');
    showDialog(title);
  }
  async function copyAgenda() {
    if (!items.length) return;
    persist();
    const value = formatAgenda(items, { isUpdated: updated });
    try {
      if (!root.navigator.clipboard || !root.navigator.clipboard.writeText) throw new Error('Unavailable');
      await root.navigator.clipboard.writeText(value);
      notify('Повестка со ссылками и датами скопирована.');
    } catch (_) { textDialog(value); }
  }
  function exportData() { return envelope(items); }
  function downloadJSON() {
    persist();
    const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = doc.createElement('a');
    link.href = url; link.download = 'TE_EN_povestka_' + new Date().toISOString().slice(0, 10) + '.json';
    doc.body.appendChild(link); link.click(); link.remove();
    root.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Файл повестки подготовлен к скачиванию.');
  }
  function printContentHTML(preview = false, printItems = items, isUpdated = updated) {
    const titleTag = preview ? 'h3' : 'h1', itemTag = preview ? 'h3' : 'h2', labelTag = preview ? 'h4' : 'h3';
    const textSection = (label, value) => value ? '<' + labelTag + '>' + label + '</' + labelTag + '><p>' + escapeHTML(value) + '</p>' : '';
    const sourceLink = (label, url) => url ? '<p>' + label + ': <a href="' + escapeHTML(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(url) + '</a></p>' : '';
    return '<header class="ws-print-heading"><p>TE EN · TECHNOPARK ENGINE</p><' + titleTag + '>К планёрке</' + titleTag + '><p>' + plural(printItems.length) + '</p></header>' + printItems.map((item, index) => '<section class="ws-print-item"><' + itemTag + '>' + (index + 1) + '. ' + escapeHTML(item.snapshot.title) + '</' + itemTag + '>' + textSection('Вопрос для обсуждения', item.question) + (item.question !== item.snapshot.editorialQuestion ? textSection('Исходный вопрос редакции', item.snapshot.editorialQuestion) : '') + textSection('Личная заметка', item.note) + textSection('Решение и работа по материалу', workDetailsText(item)) + '<div class="ws-print-source"><strong>' + escapeHTML(item.snapshot.sourceName) + '</strong><p>' + escapeHTML(item.snapshot.publishedLabel) + (item.snapshot.effectiveLabel ? '\n' + escapeHTML(item.snapshot.effectiveLabel) : '') + '</p>' + sourceLink('Первоисточник', item.snapshot.sourceUrl) + sourceLink('Материал TE EN', item.snapshot.articleUrl) + (isUpdated(item) ? '<p>Материал обновлён после сохранения. Перед обсуждением проверьте актуальную статью.</p>' : '') + '</div></section>').join('');
  }
  function previewPrint() {
    if (!items.length) return;
    persist(); cleanupPrint();
    buildDialog('<div class="ws-dialog-body ws-print-preview-body"><p>Проверьте вопросы и заметки. Чтобы получить PDF, выберите «Сохранить в PDF» в окне печати браузера, если эта возможность доступна.</p><div class="ws-print-preview">' + printContentHTML(true) + '</div><p class="ws-print-feedback" data-ws-print-feedback role="status" hidden></p></div><div class="ws-dialog-actions ws-print-preview-actions"><button type="button" class="text-button" data-ws-dialog-close>Закрыть</button><button type="button" class="text-button" data-ws-preview-copy>Скопировать текст</button><button type="button" class="button" data-ws-print-confirm data-ws-autofocus>Печать / сохранить PDF</button></div>');
    showDialog('Предпросмотр повестки');
  }
  function printAgenda() {
    if (!items.length) return;
    persist();
    printArea.innerHTML = printContentHTML();
    doc.body.classList.add('ws-printing');
    printArea.setAttribute('aria-hidden', 'false');
    const feedback = dialog.querySelector('[data-ws-print-feedback]');
    if (feedback) { feedback.hidden = false; feedback.textContent = 'Если окно печати не появилось, повестка остаётся в этом предпросмотре. Её можно скопировать в документ.'; }
    try { root.print(); } catch (_) {
      cleanupPrint();
      if (feedback) feedback.textContent = 'Браузер не открыл печать. Скопируйте текст повестки в документ и распечатайте его.';
      else textDialog(formatAgenda(items, { isUpdated: updated }), 'Текст для печати', 'Браузер не открыл печать. Скопируйте текст в документ и распечатайте его.');
    }
  }
  function cleanupPrint() {
    const wasPrinting = doc && doc.body.classList.contains('ws-printing');
    if (doc) doc.body.classList.remove('ws-printing');
    if (printArea) printArea.setAttribute('aria-hidden', 'true');
    const button = wasPrinting && dialog && dialog.open && dialog.querySelector('[data-ws-print-confirm]');
    if (button) button.focus({ preventScroll: true });
  }
  function importPreview(incoming, filename) {
    pendingImport = { incoming, filename };
    const plan = importPlan(items, incoming);
    lastImportPlan = stableJSON(plan);
    const additions = plan.additions.map(item => '<li class="ws-import-item"><label class="ws-check"><input type="checkbox" data-ws-import-add="' + escapeHTML(item.articleId) + '" checked><span><strong>' + escapeHTML(item.snapshot.title) + '</strong>' + (!articles.has(item.articleId) ? '<small>Статьи нет в этой версии; заметка и основание сохранятся.</small>' : '') + '</span></label><details><summary>Запись целиком</summary><p>' + escapeHTML(item.question || 'Вопрос не заполнен') + '</p><p class="ws-import-note">' + escapeHTML(item.note || 'Заметка не заполнена') + '</p><p>' + escapeHTML(workDetailsText(item)) + '</p></details></li>').join('');
    const conflicts = plan.conflicts.map(({ existing, incoming: candidate }) => {
      const block = importNoteBlock(existing, candidate);
      return '<li class="ws-import-item ws-import-conflict"><strong>' + escapeHTML(existing.snapshot.title) + '</strong><p>Этот материал уже есть. По умолчанию оставим ваш пункт без изменений.</p><details><summary>Сравнить записи</summary><div class="ws-import-compare"><div><h3>В этом браузере</h3><p>' + escapeHTML(existing.question || 'Вопрос не заполнен') + '</p><p>' + escapeHTML(existing.note || 'Заметка не заполнена') + '</p><p>' + escapeHTML(workDetailsText(existing)) + '</p></div><div><h3>Из файла</h3><p>' + escapeHTML(candidate.question || 'Вопрос не заполнен') + '</p><p>' + escapeHTML(candidate.note || 'Заметка не заполнена') + '</p><p>' + escapeHTML(workDetailsText(candidate)) + '</p></div></div></details>' + (block && !existing.note.includes(block) ? '<label class="ws-check"><input type="checkbox" data-ws-import-append="' + escapeHTML(candidate.articleId) + '"><span>Добавить отличия из файла к моей заметке. Мои поля решения, ответственного и срока сохранятся.</span></label>' : '<p>Дополнять личную заметку не требуется. Сведения источника не заменяются импортом.</p>') + '</li>';
    }).join('');
    buildDialog('<div class="ws-dialog-body"><p class="ws-import-filename">' + escapeHTML(filename) + '</p><p>Новых пунктов: <strong>' + plan.additions.length + '</strong>. Существующих с отличиями: <strong>' + plan.conflicts.length + '</strong>. Совпадающих: <strong>' + plan.identical + '</strong>.</p><p>Новые пункты добавятся в конец. Существующие записи не перезаписываются; дополнение заметки выбирается отдельно.</p><p class="ws-import-error" role="status" hidden></p>' + (additions ? '<h3>Добавить новые</h3><ul class="ws-import-list">' + additions + '</ul>' : '') + (conflicts ? '<h3>Уже в повестке</h3><ul class="ws-import-list">' + conflicts + '</ul>' : '') + (!additions && !conflicts ? '<p class="ws-import-empty">Все записи уже есть. Повестка останется без изменений.</p>' : '') + '</div><div class="ws-dialog-actions"><button type="button" class="text-button" data-ws-dialog-close>Отмена</button><button type="button" class="button" data-ws-import-confirm>Добавить выбранное</button></div>');
    showDialog('Импорт повестки');
    syncImportButton();
  }
  function syncImportButton() {
    const button = dialog.querySelector('[data-ws-import-confirm]');
    if (!button) return;
    const count = dialog.querySelectorAll('[data-ws-import-add]:checked,[data-ws-import-append]:checked').length;
    button.disabled = count === 0;
    button.textContent = count ? 'Применить выбранное · ' + count : 'Нет изменений';
  }
  function applyImport() {
    if (!pendingImport) return;
    const freshPlan = importPlan(items, pendingImport.incoming);
    if (stableJSON(freshPlan) !== lastImportPlan) {
      const pending = pendingImport; importPreview(pending.incoming, pending.filename);
      notify('Повестка изменилась. Проверьте объединение ещё раз.'); return;
    }
    const addIds = Array.from(dialog.querySelectorAll('[data-ws-import-add]:checked')).map(node => node.dataset.wsImportAdd);
    const appendIds = Array.from(dialog.querySelectorAll('[data-ws-import-append]:checked')).map(node => node.dataset.wsImportAppend);
    const result = mergeImport(items, pendingImport.incoming, { addIds, appendIds });
    if (!result.ok) { const error = dialog.querySelector('.ws-import-error'); error.hidden = false; error.textContent = result.error; return; }
    if (!result.changed) { closeDialog(); notify('Повестка не изменилась.'); return; }
    items = result.items;
    const durable = markDirty(true);
    closeDialog(); render(); emitChange('import');
    notify('Добавлено: ' + result.added + '. Дополнено заметок: ' + result.appended + (durable ? '. Изменения сохранены.' : '. Изменения доступны в этой вкладке; сохраните копию.'));
  }
  function recoveryDialog() {
    buildDialog('<div class="ws-dialog-body"><p>В другой вкладке сохранена другая версия повестки. Здесь остался ваш черновик.</p><p><strong>Перед загрузкой сохранённой версии скопируйте или экспортируйте черновик.</strong> Кнопка ниже заменит записи только в этой вкладке содержимым хранилища.</p><label class="ws-field"><span>Ваш текущий черновик</span><textarea class="ws-copy-text" readonly data-ws-autofocus>' + escapeHTML(formatAgenda(items, { isUpdated: updated })) + '</textarea></label></div><div class="ws-dialog-actions"><button type="button" class="text-button" data-ws-dialog-export>Скачать черновик</button><button type="button" class="button button-outline" data-ws-load-remote>Загрузить сохранённую версию</button></div>');
    showDialog('Две версии повестки');
  }
  function loadRemote() {
    const latest = adapter.load();
    if (!latest.ok) { notify(latest.error + ' Черновик не изменён.'); return; }
    root.clearTimeout(persistTimer); persistTimer = 0;
    items = latest.items; baseRaw = latest.raw; dirty = false; corrupt = false; externalPending = false; undoStack = [];
    closeDialog(); setSaveState('saved'); render(); emitChange('storage');
  }
  function onHostClick(event) {
    const target = event.target.closest && event.target.closest('button');
    if (!target || !host.contains(target)) return;
    if (target.hasAttribute('data-ws-filter')) {
      statusFilter = Object.prototype.hasOwnProperty.call(STATUSES, target.dataset.wsFilter) ? target.dataset.wsFilter : 'all';
      render(); return;
    }
    if (target.hasAttribute('data-ws-copy')) { copyAgenda(); return; }
    if (target.hasAttribute('data-ws-print')) { previewPrint(); return; }
    if (target.hasAttribute('data-ws-export')) { downloadJSON(); return; }
    if (target.hasAttribute('data-ws-import')) { importInput.click(); return; }
    if (target.hasAttribute('data-ws-recover')) { recoveryDialog(); return; }
    if (target.dataset.wsOpen) { persist(); if (callbacks.onOpenArticle) callbacks.onOpenArticle(target.dataset.wsOpen); return; }
    if (target.dataset.wsRefresh) {
      const item = itemById(target.dataset.wsRefresh), article = articles.get(target.dataset.wsRefresh);
      if (!item || !article) return;
      items = items.map(entry => entry.articleId === item.articleId ? refreshItem(entry, article, getArticleURL(article)) : entry);
      markDirty(true); render(); emitChange('refresh'); notify('Сведения об источнике обновлены. Ваш вопрос и заметка не изменены.'); return;
    }
    if (target.hasAttribute('data-ws-move')) {
      const moved = moveItem(items, target.dataset.wsId, Number(target.dataset.wsMove));
      if (!moved.changed) return;
      items = moved.items; markDirty(true); render(); emitChange('reorder');
      const card = Array.from(host.querySelectorAll('[data-ws-card]')).find(node => node.dataset.wsCard === target.dataset.wsId);
      if (card) card.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      notify('Порядок изменён.'); return;
    }
    if (target.dataset.wsRemove) {
      const result = removeItem(items, target.dataset.wsRemove);
      if (!result.changed) return;
      items = result.items; undoStack.push(result.removed); undoStack = undoStack.slice(-20);
      markDirty(true); render(); emitChange('remove');
      const undo = host.querySelector('[data-ws-undo]'); if (undo) undo.focus({ preventScroll: true });
      notify('Пункт убран из повестки. Его можно восстановить.'); return;
    }
    if (target.hasAttribute('data-ws-undo')) {
      const removed = undoStack[undoStack.length - 1];
      const restored = restoreItem(items, removed);
      if (!restored.ok) {
        if (restored.reason === 'exists') textDialog(formatAgenda([removed.item]), 'Удалённая запись', 'Материал уже добавлен заново. Чтобы не заменить текущий текст, скопируйте нужное из удалённой записи.');
        else notify(restored.error);
        return;
      }
      undoStack.pop(); items = restored.items; markDirty(true); render(); emitChange('undo');
      const heading = host.querySelector('#ws-title'); if (heading) heading.focus({ preventScroll: true });
      notify('Пункт восстановлен вместе с вопросом и заметкой.');
    }
  }
  function onHostInput(event) {
    const input = event.target;
    if (!input.matches('[data-ws-field]')) return;
    const key = input.dataset.wsField, item = itemById(input.dataset.wsId);
    if (!item || !['question', 'note', 'owner', 'decision', 'projectLabel', 'dueDate'].includes(key)) return;
    if (key === 'dueDate' && input.value && !validDate(input.value)) return;
    item[key] = input.value.slice(0, LIMITS[key]); item.updatedAt = nowISO();
    const original = input.closest('.ws-card').querySelector('.ws-original-question');
    if (original && key === 'question') original.hidden = item.question === item.snapshot.editorialQuestion || !item.snapshot.editorialQuestion;
    const card = input.closest('.ws-card');
    const meta = card.querySelector('.ws-task-meta');
    if (meta) { meta.textContent = taskMeta(item); meta.hidden = !taskMeta(item); }
    const decisionState = card.querySelector('.ws-decision-details > summary > span');
    if (decisionState) decisionState.textContent = item.decision || item.owner || item.dueDate ? 'Заполнено' : 'После обсуждения';
    markDirty(false);
  }
  function onHostChange(event) {
    const input = event.target;
    if (input.matches('[data-ws-check]')) { setChecklist(input.dataset.wsId, input.dataset.wsCheck, input.checked); return; }
    if (!input.matches('[data-ws-field]')) return;
    const item = itemById(input.dataset.wsId), key = input.dataset.wsField;
    if (!item) return;
    if (key === 'status' && Object.prototype.hasOwnProperty.call(STATUSES, input.value)) {
      item.status = input.value; item.updatedAt = nowISO(); markDirty(true); render(); emitChange('status');
      notify('Статус: ' + STATUSES[item.status] + '.');
    } else if (['question', 'note', 'owner', 'decision', 'projectLabel', 'dueDate'].includes(key)) {
      persist(); emitChange('edit');
      if (key === 'dueDate') render();
    }
  }
  async function onFileChange() {
    const file = importInput.files && importInput.files[0];
    importInput.value = '';
    if (!file) return;
    if (file.size > LIMITS.json) { notify('Файл больше 2 МБ. Текущая повестка не изменена.'); return; }
    try {
      const raw = await file.text();
      const result = parseEnvelope(raw);
      if (!result.ok) {
        buildDialog('<div class="ws-dialog-body"><p>' + escapeHTML(result.error) + '</p><p>Текущая повестка не изменена.</p></div><div class="ws-dialog-actions"><button type="button" class="button" data-ws-dialog-close>Понятно</button></div>');
        showDialog('Импорт не выполнен'); return;
      }
      importPreview(result.items, file.name);
    } catch (_) { notify('Не удалось прочитать файл. Текущая повестка не изменена.'); }
  }
  function onDialogClick(event) {
    const button = event.target.closest && event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-ws-dialog-close')) { closeDialog(); return; }
    if (button.hasAttribute('data-ws-print-confirm')) { printAgenda(); return; }
    if (button.hasAttribute('data-ws-preview-copy')) { copyAgenda(); return; }
    if (button.hasAttribute('data-ws-select')) { const input = dialog.querySelector('textarea'); if (input) { input.focus(); input.select(); } return; }
    if (button.hasAttribute('data-ws-import-confirm')) { applyImport(); return; }
    if (button.hasAttribute('data-ws-dialog-export')) { downloadJSON(); return; }
    if (button.hasAttribute('data-ws-load-remote')) loadRemote();
  }
  function onStorage(event) {
    if (event.key !== KEY && event.key !== null) return;
    const latest = adapter.load();
    if (!latest.ok) { externalPending = true; setSaveState('conflict', 'Сохранённая версия изменилась и не читается. Ваши записи остались в этой вкладке.'); return; }
    if (latest.raw === baseRaw) return;
    if (dirty || (dialog && dialog.open) || (host.contains(doc.activeElement) && doc.activeElement.matches('textarea,input,select'))) {
      externalPending = true;
      setSaveState('conflict', 'Повестка обновлена в другой вкладке. Здесь сохранён ваш текущий текст. Скопируйте или экспортируйте его перед загрузкой новой версии.');
      return;
    }
    items = latest.items; baseRaw = latest.raw; setSaveState('saved'); render(); emitChange('storage');
  }
  function init(options) {
    if (!options || !options.host) throw new Error('TEEN_WORKSPACE.init: передайте host.');
    let retainedDraft = null;
    if (initialized) {
      persist();
      if (dirty) retainedDraft = { items, baseRaw, dirty, undoStack, externalPending, corrupt, saveState, saveMessage };
      host.removeEventListener('click', bound.click); host.removeEventListener('input', bound.input); host.removeEventListener('change', bound.change);
      root.removeEventListener('storage', bound.storage); root.removeEventListener('pagehide', bound.pagehide);
      doc.removeEventListener('visibilitychange', bound.visibility); root.removeEventListener('afterprint', bound.afterprint);
      if (dialog) dialog.remove(); if (printArea) printArea.remove(); if (importInput) importInput.remove();
    }
    doc = root.document;
    host = typeof options.host === 'string' ? doc.querySelector(options.host) : options.host;
    if (!host) throw new Error('Не найден контейнер повестки.');
    callbacks = options;
    articles = new Map((Array.isArray(options.articles) ? options.articles : []).filter(article => article && typeof article.id === 'string').map(article => [article.id, article]));
    let storage;
    try { storage = root.localStorage; } catch (_) { storage = { getItem() { throw new Error('Unavailable'); }, setItem() { throw new Error('Unavailable'); } }; }
    adapter = createStorageAdapter(storage);
    const stored = adapter.load();
    items = stored.ok ? stored.items : [];
    baseRaw = stored.raw; dirty = false; undoStack = []; externalPending = false; corrupt = !stored.ok && stored.kind === 'invalid';
    saveState = stored.ok ? 'saved' : 'error';
    saveMessage = stored.ok ? '' : stored.kind === 'invalid' ? 'Не удалось прочитать прежнюю повестку. Исходные данные не изменены. Новые записи сохраняются только в этой вкладке; экспортируйте их.' : 'Хранилище браузера недоступно. Записи будут доступны только в этой вкладке — используйте копирование или экспорт.';
    if (retainedDraft) ({ items, baseRaw, dirty, undoStack, externalPending, corrupt, saveState, saveMessage } = retainedDraft);
    dialog = doc.createElement('dialog'); dialog.className = 'ws-dialog'; doc.body.appendChild(dialog);
    dialog.addEventListener('click', onDialogClick);
    dialog.addEventListener('change', syncImportButton);
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
    printArea = doc.createElement('section'); printArea.className = 'ws-print-area'; printArea.setAttribute('aria-hidden', 'true'); doc.body.appendChild(printArea);
    importInput = doc.createElement('input'); importInput.type = 'file'; importInput.accept = '.json,application/json'; importInput.hidden = true;
    doc.body.appendChild(importInput); importInput.addEventListener('change', onFileChange);
    bound.click = onHostClick; bound.input = onHostInput; bound.change = onHostChange; bound.storage = onStorage; bound.afterprint = cleanupPrint;
    bound.pagehide = persist; bound.visibility = () => { if (doc.hidden) persist(); };
    host.addEventListener('click', bound.click); host.addEventListener('input', bound.input); host.addEventListener('change', bound.change);
    root.addEventListener('storage', bound.storage); root.addEventListener('pagehide', bound.pagehide);
    doc.addEventListener('visibilitychange', bound.visibility); root.addEventListener('afterprint', bound.afterprint);
    initialized = true; render(); emitChange('init');
    return api;
  }
  function add(id, options = {}) {
    if (!initialized) return { added: false, id, reason: 'not-initialized' };
    const article = articles.get(id);
    if (!article) { notify('Материал не найден. Повестка не изменена.'); return { added: false, id, reason: 'unknown' }; }
    const result = addItem(items, article, getArticleURL(article), nowISO(), options);
    if (!result.ok) { notify(result.error); return { added: false, id, reason: 'invalid' }; }
    if (!result.changed) { notify('Этот материал уже в повестке. Ваш вопрос и заметка сохранены.'); return { added: false, id, reason: 'exists' }; }
    items = result.items;
    const durable = markDirty(true); render(); emitChange(result.enriched ? 'plan' : 'add');
    notify(durable ? (result.enriched ? 'План проверки добавлен. Ваши прежние записи сохранены.' : 'Добавлено к планёрке. Вопрос можно уточнить в повестке.') : 'Изменения только в этой вкладке. Скопируйте или экспортируйте повестку.');
    return { added: !result.enriched, enriched: !!result.enriched, id, durable };
  }
  function setChecklist(id, stepId, done) {
    const item = itemById(id);
    const step = item && item.checklist.find(entry => entry.id === stepId);
    if (!initialized || !step || typeof done !== 'boolean') return { changed: false, id, reason: !initialized ? 'not-initialized' : 'unknown-step' };
    if (step.done === done) return { changed: false, id, reason: 'unchanged' };
    step.done = done; item.updatedAt = nowISO();
    const durable = markDirty(true); render(); emitChange('checklist');
    return { changed: true, id, durable };
  }
  function open() {
    if (!initialized) return api;
    const result = callbacks.onOpen ? callbacks.onOpen() : null;
    Promise.resolve(result).then(() => {
      render();
      root.requestAnimationFrame(() => {
        const heading = host.querySelector('#ws-title');
        if (heading && heading.getClientRects().length) { heading.focus({ preventScroll: true }); if (!callbacks.onOpen) host.scrollIntoView({ block: 'start', behavior: 'auto' }); }
      });
    });
    return api;
  }
  const api = Object.freeze({
    init, add, render, open, setChecklist, get: id => itemById(id) ? clone(itemById(id)) : null, summary: () => summarize(items), has: id => items.some(item => item.articleId === id), count: () => items.length,
    exportData, flush: persist,
    __test: Object.freeze({ KEY, FORMAT, LIMITS, STATUSES, escapeHTML, safeURL, validDate, todayMoscow, summarize, articleVersion, snapshotFor, makeItem, cleanItem, parseEnvelope, envelope, addItem, moveItem, removeItem, restoreItem, refreshItem, importPlan, importNoteBlock, mergeImport, formatAgenda, workDetailsText, printContentHTML, createStorageAdapter })
  });
  root.TEEN_WORKSPACE = api;
})(typeof window !== 'undefined' ? window : globalThis);
