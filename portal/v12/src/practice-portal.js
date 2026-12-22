/* TE EN V12. Isolated workbenches share one navigation protocol. */
(function (root) {
  'use strict';
  const CHANNEL = 'teen-practice-v12';
  const TASKS = Object.freeze([
    { id: 'yard', topic: 'Логистика', title: 'Контейнерная площадка', text: 'Поставьте контейнер в штабель. Проследите, куда передаётся нагрузка, и испытайте копию штабеля на ветру.', details: 'Ричстакер · плиты · штабель · мачты',
      cases: [
        { related: 'yard-load', action: 'Уложить контейнер' },
        { related: 'yard-wind', action: 'Проверить на ветру', text: 'Сравните действие ветра на штабель и сетку. Проследите, как меняются усилия в тросах и нагрузка на опоры.' }
      ] },
    { id: 'lighting', topic: 'Светотехника', title: 'Свет между рядами', text: 'Измените расстановку светильников склада и навеса. Сравните карты освещённости и установленную мощность.', details: 'Освещённость · равномерность · мощность',
      cases: [{ related: 'warehouse-light', action: 'Настроить свет' }] },
    { id: 'electrical', topic: 'Электрика', title: 'Щит под нагрузкой', text: 'Включите рубильник, подберите защиту и проверьте цепь при коротком замыкании.', action: 'Включить щит', details: 'Номинал · перегрузка · КЗ', related: 'ispytaniya-elektriki' },
    { id: 'fan', topic: 'ОВиК', title: 'Воздух по двум веткам', text: 'Меняйте обороты и положение заслонок. Найдите нужный расход без лишней мощности.', action: 'Настроить вентиляцию', details: 'Два расхода · заслонки · мощность', related: 'ventilyaciya-vysotok' },
    { id: 'foundation', topic: 'Конструкции', title: 'Нагрузка и пятно контакта', text: 'Сместите колонну к краю. Измените размеры подошвы и посмотрите, как распределится давление.', action: 'Сместить нагрузку', details: 'Две оси · давление · отрыв края' },
    { id: 'crane', topic: 'Подъём груза', title: 'Поднимет ли кран?', text: 'Перемещайте груз и стрелу. Сравнивайте вылет и массу с заводской грузовой таблицей.', action: 'Подобрать вылет', details: '56 табличных значений · Liebherr', related: 'kranovye-puti-sp314' }
  ]);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const task = id => TASKS.find(item => item.id === id) || null;
  function normalize(id, index) {
    const item = task(id);
    if (!item) return null;
    const value = Number(index);
    const size = item.cases ? item.cases.length : 3;
    if (!Number.isInteger(value) || value < 0 || value >= size) return null;
    return { task: id, index: value };
  }
  function catalog(href) {
    const data = root.TEEN_PRACTICE_DATA || {};
    return TASKS.map(item => {
      const cases = item.cases || [{action: item.action}];
      const count = !item.cases ? '3 условия' : cases.length === 1 ? '1 опыт' : '2 опыта';
      const link = (idx) => ' data-open-lab="' + item.id + '" data-lab-case="' + idx + '" href="' + esc(href(item.id, idx)) + '"';
      return '<article class="lab-card">' +
      '<div class="lab-card-image"><img src="' + esc((data.previews || {})[item.id] || '') + '" alt="" width="1040" height="640" loading="lazy" decoding="async"></div>' +
      '<div class="lab-card-copy"><div class="lab-card-meta"><span>' + item.topic + '</span><span>' + count + '</span></div>' +
      '<h2>' + item.title + '</h2><p>' + item.text + '</p><span class="lab-card-details">' + item.details + '</span>' +
      '<div class="lab-actions">' + cases.map((entry, idx) =>
        '<a class="lab-card-action"' + link(idx) + '>' + entry.action + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg></a>').join('') +
        '</div></div></article>';
    }).join('');
  }
  function related(articleId, href) {
    const item = TASKS.find(value => value.related === articleId || value.cases?.some(c => c.related === articleId));
    if (!item) return '';
    const index = item.cases ? item.cases.findIndex(c => c.related === articleId) : 0;
    const entry = item.cases ? item.cases[index] : item;
    return '<section class="reader-lab-link"><p class="eyebrow">Попробуйте на модели</p><h3>' + item.title + '</h3><p>' + (entry.text || item.text) + '</p><a class="button button-outline" href="' + esc(href(item.id, index)) + '" data-open-lab="' + item.id + '" data-lab-case="' + index + '">' + entry.action + '</a></section>';
  }
  function create(options) {
    const host = options.host;
    let frame = null, active = null, controller = null, generation = 0;
    const documents = new Map();
    function dispose() {
      generation++;
      if (controller) controller.abort();
      controller = null;
      if (frame) {
        try { if (frame.contentWindow.TEEN_PRACTICE_HOST) frame.contentWindow.TEEN_PRACTICE_HOST.dispose(); } catch (_) { /* Detached documents cannot keep a live workbench. */ }
        frame.remove();
      }
      frame = null; active = null;
      host.replaceChildren();
      host.classList.remove('is-ready');
      host.removeAttribute('aria-busy');
    }
    function showError() {
      host.removeAttribute('aria-busy');
      host.innerHTML = '<div class="lab-loading lab-load-error"><h1>Не удалось открыть модель</h1><p>Вернитесь к практике и попробуйте ещё раз.</p><button class="button" type="button" data-close-lab>К практике</button></div>';
      const button = host.querySelector('button');
      if (button) button.focus({preventScroll:true});
    }
    async function open(id, index, returnLabel) {
      const next = normalize(id, index);
      if (!next) return;
      if (active && active.task === next.task && active.index === next.index && frame) return;
      dispose();
      active = next;
      const token = generation;
      const definition = task(next.task);
      host.setAttribute('aria-busy', 'true');
      host.innerHTML = '<div class="lab-loading" role="status"><span class="lab-loading-mark" aria-hidden="true">TE<span>EN</span></span><p>Открываем модель</p><button class="text-button" type="button" data-close-lab>Вернуться</button></div>';
      const data = root.TEEN_PRACTICE_DATA || {};
      try {
        const doc = definition.cases ? data.documents[definition.id] : data;
        let source = doc.html || documents.get(doc.url);
        if (!source) {
          controller = new AbortController();
          const response = await fetch(doc.url, { signal: controller.signal, credentials: 'same-origin' });
          if (!response.ok) throw new Error('Practice HTTP ' + response.status);
          source = await response.text();
          const marker = definition.cases ? 'teen-' + definition.id + '-v1' : 'practice-v5-interactive-2026-12-01';
          if (!source.includes(marker) || !source.includes('</head>')) throw new Error('Unexpected practice document');
          documents.set(doc.url, source);
        }
        if (token !== generation) return;
        const config = { channel: CHANNEL, task: next.task, index: next.index, returnLabel: returnLabel || 'К практике' };
        // JSON escaping prevents a source document from terminating the outer script.
        const initializer = '<script>window.TEEN_PRACTICE_EMBED=' + JSON.stringify(config).replace(/</g, '\\u003c') + ';<\/script>';
        source = source.replace('</head>', initializer + '</head>');
        frame = document.createElement('iframe');
        frame.className = 'lab-workbench-frame';
        frame.title = definition.title + ' — интерактивная практика';
        frame.setAttribute('allow', 'fullscreen');
        frame.setAttribute('referrerpolicy', 'no-referrer');
        frame.srcdoc = source;
        host.appendChild(frame);
      } catch (error) {
        if (token === generation && error.name !== 'AbortError') showError();
      }
    }
    function receive(event) {
      if (!frame || event.source !== frame.contentWindow) return;
      const message = event.data;
      if (!message || typeof message !== 'object' || message.channel !== CHANNEL) return;
      if (message.type === 'ready') {
        host.classList.add('is-ready'); host.removeAttribute('aria-busy');
        const loading = host.querySelector('.lab-loading'); if (loading) loading.remove();
        frame.focus({ preventScroll: true });
      } else if (message.type === 'close') {
        options.onClose();
      } else if (message.type === 'route') {
        const next = normalize(message.task, message.index);
        // Only the legacy document can switch between different models in place.
        if (next && (next.task === active.task || (!task(next.task).cases && !task(active.task).cases))) {
          active = next;
          options.onRoute(next);
        }
      }
    }
    root.addEventListener('message', receive);
    return Object.freeze({ open, dispose, current: () => active && { ...active } });
  }
  root.TEEN_PRACTICE_PORTAL = Object.freeze({ TASKS, task, normalize, catalog, related, create });
})(window);
