/* TE EN — bounded Russian nonbreaking spaces, applied only to read-only text nodes.
 * Source data, attributes, editable fields, code and exported strings stay intact. */
(function (root) {
  'use strict';
  const NBSP = '\u00a0';
  const NARROW_NBSP = '\u202f';
  const MAX_GROUP_LENGTH = 24;
  const SHORT_GROUP_LENGTH = 18;
  const MAX_GROUP_WORDS = 4;
  const MAX_FUNCTIONAL_CHAIN_LENGTH = 12;
  const SKIP = 'script,style,textarea,input,select,option,pre,code,kbd,samp,svg,math,template,noscript,[contenteditable],[data-no-typography]';
  const PREFIXES = new Set(('в во на к ко с со у о об обо от по до из за без для при под над про перед после через между около не ни а и но или либо как что').split(' '));
  const POSTFIXES = new Set(['бы', 'б', 'же', 'ж', 'ли', 'ль']);
  const MONTHS = new Set('января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' '));
  const UNITS = new Set(('мм см дм м км м² м³ мм² мм³ см² см³ м2 м3 га л мл мг г кг т кН Н Па кПа МПа В кВ А мА Вт кВт МВт кВт·ч Гц кГц МГц ГГц °C °С % ₽ руб руб. тыс тыс. млн млрд с сек сек. мин мин. ч час часа часов шт шт. байт байта байтов КБ МБ ГБ ТБ кб мб гб тб пикселей px').split(' '));
  const COUNTS = new Set('год года году лет материал материала материалов новость новости новостей шаг шага шагов пункт пункта пунктов ошибка ошибки ошибок элемент элемента элементов минута минуты минут'.split(' '));
  const EXACT_PAIRS = new Set(['Model\tStudio', 'Studio\tCS', 'Service\tPack', 'nanoCAD\tBIM', 'TE\tEN', 'TECHNOPARK\tENGINE', 'т.\tд.', 'т.\tп.', 'т.\tе.', 'том\tчисле', 'а\tтакже']);
  const number = /^[+−-]?\d+(?:[.,]\d+)?(?:[–—-]\d+(?:[.,]\d+)?)?$/u;
  const documentNumber = /^\d[\dA-Za-zА-Яа-яЁё.\/-]*(?:[–—-]\d[\d.]*)?$/u;
  const documentPrefix = /^(?:СП|ГОСТ|СНиП|СанПиН|ИСО|ISO|EN|DIN|№|п\.|пп\.|рис\.|табл\.|стр\.)$/u;
  const protectedToken = /^(?:https?:\/\/|ftp:\/\/|file:\/\/|mailto:|www\.|[A-Za-z]:[\\/]|[\w.+-]+@)/iu;
  const startsWord = /^[«“„"'([{]*[\p{L}\p{N}№]/u;
  const stripOpening = value => value.replace(/^[«“„"'([{]+/u, '');
  const bare = value => stripOpening(value).replace(/[»”"')\]},.!?:;]+$/u, '');

  function formatSegment(input) {
    const chunks = input.match(/\s+|\S+/gu) || [];
    const words = [], separators = [], positions = [];
    chunks.forEach((value, index) => {
      if (/^\s+$/u.test(value)) return;
      if (words.length) separators.push(chunks[index - 1]);
      words.push(value); positions.push(index);
    });
    if (words.length < 2) return input;
    const parent = words.map((_, index) => index);
    const groups = words.map((word, index) => ({ length: word.length, words: 1, last: index }));
    function find(index) { while (parent[index] !== index) { parent[index] = parent[parent[index]]; index = parent[index]; } return index; }
    function join(edge, preserve = false) {
      const left = find(edge), right = find(edge + 1);
      if (left === right) return true;
      const length = groups[left].length + 1 + groups[right].length;
      const count = groups[left].words + groups[right].words;
      // Short functional chains are safe; longer chains retain a normal break.
      if (!preserve && (length > MAX_GROUP_LENGTH || count > MAX_GROUP_WORDS)) return false;
      parent[right] = left;
      groups[left] = { length, words: count, last: groups[right].last };
      return true;
    }
    // Keep deliberate nonbreaking spaces. Never normalize author-supplied spacing.
    separators.forEach((space, index) => { if (space === NBSP || space === NARROW_NBSP) join(index, true); });
    const candidates = [];
    function propose(edge, priority, kind = 'pair') {
      if (separators[edge] === ' ') candidates.push({ edge, priority, kind });
    }
    words.forEach((word, index) => {
      if (index >= words.length - 1 || separators[index] !== ' ') return;
      const next = words[index + 1];
      if (protectedToken.test(stripOpening(word)) || protectedToken.test(stripOpening(next))) return;
      const left = stripOpening(word), right = bare(next), lowerLeft = left.toLocaleLowerCase('ru'), lowerRight = right.toLocaleLowerCase('ru');
      if (documentPrefix.test(left) && documentNumber.test(right)) propose(index, 10);
      if (left === 'ГОСТ' && /^(?:Р|ИСО)$/u.test(right)) propose(index, 10);
      if (left === 'Р' && index > 0 && bare(words[index - 1]) === 'ГОСТ' && (documentNumber.test(right) || right === 'ИСО')) propose(index, 10);
      if (number.test(left) && (UNITS.has(right) || UNITS.has(next) || COUNTS.has(lowerRight))) propose(index, 9);
      if (/^\d{1,2}$/u.test(left) && MONTHS.has(lowerRight)) propose(index, 9);
      if (/^\d{1,3}$/u.test(left) && /^\d{3}$/u.test(right)) propose(index, 8);
      if (left === 'Pack' && /^\d+$/u.test(right)) propose(index, 8);
      if (EXACT_PAIRS.has(left + '\t' + right) || EXACT_PAIRS.has(left + '\t' + next)) propose(index, 7);
      if (POSTFIXES.has(lowerRight) && startsWord.test(word)) propose(index, 6);
      if (PREFIXES.has(lowerLeft) && startsWord.test(next)) propose(index, 5, 'prefix');
      // Compact editorial combinations, such as “ИИ + nanoCAD”, keep their meaning.
      if (/^[+×]$/u.test(next) && index + 2 < words.length && separators[index + 1] === ' ' && startsWord.test(word) && startsWord.test(words[index + 2]) && !protectedToken.test(words[index + 2]) && (word.length + next.length + words[index + 2].length + 2) <= SHORT_GROUP_LENGTH) {
        propose(index, 7); propose(index + 1, 7);
      }
    });
    // Bind a chain from its meaningful right-hand word: “и в проекте”. This avoids
    // creating empty groups such as “а и” when the remaining phrase is too long.
    candidates.sort((a, b) => b.priority - a.priority || (a.kind === 'prefix' && b.kind === 'prefix' ? b.edge - a.edge : a.edge - b.edge));
    const done = new Set();
    candidates.forEach(({ edge, kind }) => {
      if (done.has(edge)) return;
      done.add(edge);
      if (kind === 'prefix') {
        const leftGroup = groups[find(edge)], rightStart = find(edge + 1), rightGroup = groups[rightStart];
        if (PREFIXES.has(bare(words[rightGroup.last]).toLocaleLowerCase('ru'))) return;
        let leadingPrefixes = 0;
        for (let index = rightStart; index <= rightGroup.last && PREFIXES.has(stripOpening(words[index]).toLocaleLowerCase('ru')); index += 1) leadingPrefixes += 1;
        // Preserve the direct pair, e.g. “после изменения”, without swallowing
        // the preceding “до и”. Only very short two-prefix groups may grow.
        if (leadingPrefixes && (leadingPrefixes >= 2 || leftGroup.length + rightGroup.length + 1 > MAX_FUNCTIONAL_CHAIN_LENGTH)) return;
      }
      if (join(edge)) chunks[positions[edge] + 1] = NBSP;
    });
    return chunks.join('');
  }

  function text(value) {
    const input = value == null ? '' : String(value);
    // Inline code can appear in explanatory prose; its bytes must remain untouched.
    return input.split(/(`+[^`]*`+)/gu).map((part, index) => index % 2 ? part : formatSegment(part)).join('');
  }

  const formattedNodes = new WeakMap();
  const controllers = new WeakMap();
  function excluded(node) {
    const element = node.nodeType === 1 ? node : node.parentElement;
    return !!(element && element.closest && element.closest(SKIP));
  }
  function apply(container) {
    if (!container || excluded(container)) return 0;
    const doc = container.nodeType === 9 ? container : container.ownerDocument;
    if (!doc || !doc.createTreeWalker) return 0;
    let changes = 0;
    function visit(node) {
      if (excluded(node)) return;
      const value = node.nodeValue || '';
      if (!value || formattedNodes.get(node) === value) return;
      const result = text(value);
      formattedNodes.set(node, result);
      if (result !== value) { node.nodeValue = result; changes += 1; }
    }
    if (container.nodeType === 3) visit(container);
    else {
      const tree = doc.createTreeWalker(container, 4 /* SHOW_TEXT */);
      let node;
      while ((node = tree.nextNode())) visit(node);
    }
    return changes;
  }
  function start(doc) {
    if (!doc || !doc.createTreeWalker) return null;
    if (controllers.has(doc)) return controllers.get(doc);
    if (!doc.body && !doc.documentElement) return null;
    const view = doc.defaultView || root;
    let observer = null;
    const controller = {
      apply: element => apply(element || doc.body || doc.documentElement),
      disconnect() { if (observer) observer.disconnect(); controllers.delete(doc); }
    };
    controllers.set(doc, controller);
    controller.apply();
    if (typeof view.MutationObserver === 'function') {
      observer = new view.MutationObserver(records => {
        const roots = new Set();
        records.forEach(record => {
          if (record.type === 'characterData') roots.add(record.target);
          else record.addedNodes.forEach(node => { if (node.nodeType === 1 || node.nodeType === 3 || node.nodeType === 11) roots.add(node); });
        });
        roots.forEach(node => { if (node.isConnected !== false) apply(node); });
      });
      observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true, characterData: true });
    }
    return controller;
  }
  const api = Object.freeze({ text, apply, start });
  root.TEEN_TYPOGRAPHY = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
