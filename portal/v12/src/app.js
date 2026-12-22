/* TE EN editorial portal v12. Local reader state is isolated from the public site. */
(() => {
  'use strict';

  function boot() {
    const DATA = window.TEEN_NEWS || { issue: {}, articles: [] };
    const ISSUE_DATE = (DATA.issue && (DATA.issue.dateISO || DATA.issue.id || DATA.issue.date)) || ''; 
    const MEDIA = window.TEEN_MEDIA || {};
    const FOCUS = window.TEEN_FOCUS;
    const GUIDES = DATA.actionGuides || {};
    let focusStorage;
    try { focusStorage = FOCUS.storageAdapter(window.localStorage); } catch (_) { focusStorage = FOCUS.storageAdapter(null); }
    let focusProfile = focusStorage.load().profile;
    let focusFormDirty = false;
    let focusLimit = 5;
    let focusHasMore = false;
    let focusAppendFrame = 0;
    const CONFIG = window.TEEN_CONFIG || { mode: 'standalone', basePath: '', siteUrl: 'https://technoparken.ru' };
    const staticMode = CONFIG.mode === 'static' && /^https?:$/.test(window.location.protocol);
    const basePath = '/' + String(CONFIG.basePath || '').replace(/^\/+|\/+$/g, '');
    const basePrefix = basePath === '/' ? '' : basePath;
    const routeNames = { issue: '', personal: 'for-you', practice: 'practice', archive: 'archive', saved: 'saved', about: 'about' };
    const articles = Array.isArray(DATA.articles)
      ? DATA.articles.filter(a => a && typeof a.id === 'string') : [];
    const byId = new Map(articles.map(a => [a.id, a]));
    const order = new Map(articles.map((a, i) => [a.id, i]));
    const STORAGE_KEY = 'teen-prototype-v1';
    const LIST_VIEWS = ['issue', 'personal', 'practice', 'archive', 'saved', 'about'];
    const VIEWS = [...LIST_VIEWS, 'article', 'lab'];
    const VIEW_LABELS = { issue: 'Новости', personal: 'Мой фокус', practice: 'Практика', archive: 'Все материалы', saved: 'Моё', about: 'О журнале', lab: 'Инженерная практика' };
    const BASE_TITLE = 'TE EN — новости для проектной команды';
    const TOPICS = ['all', 'construction', 'water', 'norms', 'region', 'tim', 'software', 'hvac', 'electrical'];
    const ARCHIVE_TOPICS = [...TOPICS, 'tools', 'systems'];
    const ROLES = { general: 'Общая подборка', pm: 'Руководитель проекта', engineer: 'Инженер', hvac: 'Инженер ОВиК' };
    const topicNames = { construction: 'Строительство', water: 'Водоснабжение', norms: 'Нормы', region: 'Регион', tim: 'ТИМ', software: 'Софт и ИИ', hvac: 'ОВиК', electrical: 'Электрика' };
    const $ = selector => document.querySelector(selector);
    const $$ = selector => Array.from(document.querySelectorAll(selector));
    const articleView = $('#view-article');
    const preferencesDialog = $('#preferences-dialog');
    const sourcesDialog = $('#sources-dialog');
    const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const uiMotion = window.TEEN_MOTION.create({ reducedMotion });
    const cardInteractions = window.TEEN_CARDS.create({ reducedMotion });
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    let storageOK = true;
    let storageNoticeShown = false;
    let currentView = 'issue';
    let currentArticleId = null;
    let articleOrigin = null;
    let currentEntryKey = null;
    let currentRouteStamp = '';
    let historySequence = 0;
    let routeFrame = 0;
    let restoringRoute = false;
    let historyReturnPending = false;
    let preferenceDraft = { role: 'general', interests: new Set() };
    const dialogReturnFocus = new WeakMap();
    const viewScroll = new Map();
    const entryPositions = new Map();
    const fallbackEntries = new Map();
    const sessionId = 'teen-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const mediaRecords = new Map();
    const mediaIntent = new Map();
    let mediaSequence = 0;
    let fallbackFrame = 0;
    let myTab = 'agenda';
    const practiceStates = new Map();
    let labOrigin = null, labClosePending = false;
    const practicePortal = window.TEEN_PRACTICE_PORTAL.create({
      host: $('#view-lab'), onClose: requestCloseLab, onRoute: updateLabRoute
    });

    const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
    const text = (selector, value) => { const node = $(selector); if (node) node.textContent = value; };
    function safeURL(value) {
      if (typeof value !== 'string') return '';
      try { const url = new URL(value); return /^(https?:)$/.test(url.protocol) ? url.href : ''; } catch (_) { return ''; }
    }
    function plain(value, depth = 0) {
      if (value == null || depth > 5) return '';
      if (typeof value === 'string' || typeof value === 'number') return String(value);
      if (Array.isArray(value)) return value.map(v => plain(v, depth + 1)).join(' ');
      if (typeof value === 'object') return Object.values(value).map(v => plain(v, depth + 1)).join(' ');
      return '';
    }
    function normal(value) {
      return plain(value).normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[‐‑‒–—−]/g, '-').replace(/\s+/g, ' ').trim();
    }
    const compact = value => normal(value).replace(/[\s.\-/«»"']/g, '');
    function plural(number, forms) {
      const n = Math.abs(number) % 100;
      return number + ' ' + (n > 10 && n < 20 ? forms[2] : n % 10 === 1 ? forms[0] : n % 10 >= 2 && n % 10 <= 4 ? forms[1] : forms[2]);
    }
    function dateValue(value) {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return -Infinity;
      const timestamp = Date.parse(value + 'T00:00:00Z');
      return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : -Infinity;
    }
    function formatDate(value, withYear = true) {
      const stamp = dateValue(value);
      if (!Number.isFinite(stamp)) return value || 'Дата не указана';
      return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'Europe/Moscow' }).format(stamp).replace(/\s?г\.$/, '');
    }
    function readStored() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const result = raw ? JSON.parse(raw) : {};
        return result && typeof result === 'object' && !Array.isArray(result) ? result : {};
      } catch (_) { storageOK = false; return {}; }
    }
    const stored = readStored();
    myTab = stored.myTab === 'saved' ? 'saved' : 'agenda';
    const stringArray = value => Array.isArray(value) ? value.filter(v => typeof v === 'string' && v.length < 160).slice(0, 2000) : [];
    const state = {
      // The home edition is editorial. Legacy topic filters must not silently
      // narrow it after their controls have moved to the full catalog.
      topic: 'all',
      role: Object.prototype.hasOwnProperty.call(ROLES, stored.role) ? stored.role : 'general',
      interests: new Set(stringArray(stored.interests).filter(t => TOPICS.includes(t) && t !== 'all')),
      focusFilter: ['all', 'unopened', 'work'].includes(stored.focusFilter) ? stored.focusFilter : 'all',
      saved: new Set(stringArray(stored.saved)),
      viewed: new Set(stringArray(stored.viewed || stored.read)),
      motion: typeof stored.motion === 'boolean' ? stored.motion : null,
      feedLayout: stored.feedLayout === 'list' ? 'list' : 'visual',
      archiveSearch: typeof stored.archiveSearch === 'string' ? stored.archiveSearch.slice(0, 500) : '',
      archiveTopic: ARCHIVE_TOPICS.includes(stored.archiveTopic) ? stored.archiveTopic : 'all',
      archiveRegion: ['all', 'Россия', 'Нижегородская область', 'Международный'].includes(stored.archiveRegion) ? stored.archiveRegion : 'all'
    };
    const stateForStorage = () => ({ version: 1, myTab, topic: state.topic, role: state.role, interests: [...state.interests], focusFilter: state.focusFilter, saved: [...state.saved], viewed: [...state.viewed], motion: state.motion, feedLayout: state.feedLayout, archiveSearch: state.archiveSearch, archiveTopic: state.archiveTopic, archiveRegion: state.archiveRegion });
    let lastLocalSnapshot = stateForStorage();
    let archiveInputEdited = false;
    function announce(message) {
      const node = $('#live-status');
      if (!node) return;
      node.textContent = '';
      window.setTimeout(() => { node.textContent = message; }, 25);
    }
    function toast(message) {
      const node = $('#toast');
      if (!node) { announce(message); return; }
      uiMotion.notify(node, message);
    }
    function persist() {
      try {
        // Several same-origin previews may share this key. An unrelated action
        // must not overwrite another document's newer query with an old copy.
        let latest = {};
        try { latest = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { latest = {}; }
        if (!latest || typeof latest !== 'object' || Array.isArray(latest)) latest = {};
        const local = stateForStorage();
        const next = { ...latest, version: 1 };
        Object.keys(local).forEach(key => {
          if (JSON.stringify(local[key]) !== JSON.stringify(lastLocalSnapshot[key])) next[key] = local[key];
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        lastLocalSnapshot = local;
        storageOK = true;
        return true;
      } catch (_) {
        storageOK = false;
        if (!storageNoticeShown) { storageNoticeShown = true; toast('Хранилище браузера недоступно. Изменения сохранены только на этот сеанс.'); }
        return false;
      }
    }
    function routeURL(view, articleId = null) {
      const url = new URL(window.location.href);
      if (staticMode) {
        url.pathname = basePrefix + '/' + (articleId ? 'article/' + encodeURIComponent(articleId) + '/' : routeNames[view] ? routeNames[view] + '/' : '');
        url.search = ''; url.hash = '';
      } else { url.hash = articleId ? 'article/' + encodeURIComponent(articleId) : 'view=' + view; }
      return url;
    }
    function routeHref(view, articleId = null) {
      const url = routeURL(view, articleId);
      return staticMode ? url.pathname : url.hash;
    }
    function labURL(task, index = 0) {
      const url = routeURL('practice');
      const params = staticMode ? url.searchParams : new URLSearchParams('view=practice');
      params.set('lab', task); params.set('case', String(index));
      if (!staticMode) url.hash = params.toString();
      return url;
    }
    function labHref(task, index = 0) {
      const url = labURL(task, index);
      return staticMode ? url.pathname + url.search : url.hash;
    }
    function labRoute(view, params) {
      const lab = view === 'practice' ? window.TEEN_PRACTICE_PORTAL.normalize(params.get('lab'), params.get('case')) : null;
      return lab ? { article: null, view: 'lab', ...lab } : { article: null, view };
    }
    function routeKey(url = new URL(window.location.href)) { return url.pathname + url.search + url.hash; }
    function articleLink(article, classes, label) {
      return '<a class="' + classes + '" data-article="' + esc(article.id) + '" href="' + esc(routeHref('article', article.id)) + '">' + (label || esc(article.title)) + '</a>';
    }
    function saveButton(article) {
      const saved = state.saved.has(article.id);
      return '<button type="button" class="save-button' + (saved ? ' is-saved' : '') + '" data-save="' + esc(article.id) + '" aria-pressed="' + saved + '" aria-label="' + esc((saved ? 'Удалить из сохранённого: ' : 'Сохранить: ') + article.title) + '" title="' + (saved ? 'Сохранено' : 'Сохранить') + '">' + icon(saved ? 'check' : 'bookmark') + '</button>';
    }
    function storyMeta(article) {
      const source = article.source && article.source.name ? article.source.name.split(' · ')[0] : '';
      const unknownDateLabel = /ИУС.*11.*2026/i.test(article.publishedLabel || '') ? 'ИУС 11/2026' : article.publishedLabel;
      const date = article.cardDateLabel || (article.publishedAtISO ? formatDate(article.publishedAtISO, false) : unknownDateLabel);
      const items = [source, date].filter(Boolean);
      return '<div class="story-meta">' + items.map((item, i) => '<span class="' + (i === 0 ? 'meta-source' : 'meta-date') + '"' + (i ? ' title="' + esc(article.publishedLabel || item) + '"' : '') + '>' + esc(item) + '</span>').join('<span class="meta-dot" aria-hidden="true">·</span>') + (state.viewed.has(article.id) ? '<span class="viewed-badge read-mark">' + icon('check') + 'Просмотрено</span>' : '') + '</div>';
    }
    function cardSummary(article) {
      return article.cardSummary || String(article.summary || '').split(/(?<=[.!?])\s+(?=[А-ЯA-Z«])/)[0];
    }
    function agendaButton(article, compactButton = false) {
      const added = !!(window.TEEN_WORKSPACE && window.TEEN_WORKSPACE.has(article.id));
      return '<button type="button" class="agenda-button' + (added ? ' is-added' : '') + (compactButton ? ' is-compact' : '') + '" data-agenda-add="' + esc(article.id) + '" aria-label="' + esc((added ? 'Открыть повестку: ' : 'Добавить в повестку: ') + article.title) + '">' + icon(added ? 'check' : 'plus') + '<span>' + (added ? 'В повестке' : 'К планёрке') + '</span></button>';
    }
    function comparisonHTML(article, compactTable = false) {
      const rows = Array.isArray(article.comparison) ? article.comparison : [];
      if (!rows.length) return '';
      const documentName = (Array.isArray(article.documents) ? article.documents : []).find(item => /^СП |^ГОСТ /i.test(item)) || 'Изменение документа';
      const download = article.id === 'kranovye-puti-sp314' ? '<button class="text-button comparison-download" data-download-graphic="sp314_landscape">' + icon('download') + 'Скачать сравнение · SVG</button>' : '';
      return '<section class="change-comparison' + (compactTable ? ' is-compact' : '') + '" aria-label="Подтверждённые замены документов"><div class="comparison-heading"><span>' + (compactTable ? 'Замены из карточки' : 'Было / стало') + '</span><span class="comparison-stamp">' + esc(documentName) + '</span></div><div class="comparison-scroll"><table><thead><tr><th scope="col">Прежняя ссылка</th><th scope="col">Новая ссылка</th></tr></thead><tbody>' + rows.map(row => '<tr><td>' + esc(row.before) + '</td><td>' + esc(row.after) + '</td></tr>').join('') + '</tbody></table></div>' + (!compactTable ? '<p class="comparison-note">Выборка из официальной карточки. Полный перечень — в первоисточнике.</p>' + download : '') + '</section>';
    }
    function highlightsHTML(article) {
      return Array.isArray(article.highlights) && article.highlights.length ? '<section class="article-highlights"><p class="eyebrow">' + esc(article.highlightsLabel || 'Главное') + '</p><ul>' + article.highlights.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></section>' : '';
    }
    function resolvedMedia(key, variant = 'landscape') {
      const item = MEDIA[key];
      return item && item.variants && item.variants[variant] ? { ...item, ...item.variants[variant] } : item;
    }
    // A source page is never used as an iframe unless it is a player endpoint.
    function videoAddress(value, player = false) {
      if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return null;
      let url;
      try { url = new URL(value); } catch (_) { return null; }
      if (url.username || url.password || url.port) return null;
      if (/\.mp4$/i.test(url.pathname)) return { url: url.href, direct: true };
      const host = url.hostname.replace(/^www\./, '');
      const path = url.pathname, query = url.searchParams;
      let endpoint;
      switch (host) {
        case 'youtube.com':
        case 'youtube-nocookie.com':
          endpoint = /^\/embed\/[\w-]+\/?$/.test(path);
          break;
        case 'vk.com':
        case 'vkvideo.ru':
          endpoint = path === '/video_ext.php' && /^-?\d+$/.test(query.get('oid')) && /^\d+$/.test(query.get('id'));
          break;
        case 'rutube.ru':
          endpoint = /^\/play\/embed\/[\w-]+\/?$/.test(path);
          break;
        case 'vimeo.com':
        case 'player.vimeo.com':
          endpoint = host === 'player.vimeo.com' && /^\/video\/\d+\/?$/.test(path);
          break;
        case 'fast.wistia.net':
          endpoint = /^\/embed\/iframe\/[a-z0-9]+\/?$/.test(path);
          break;
        default: return null;
      }
      if (player) {
        if (!endpoint) return null;
        for (const key of [...query.keys()]) {
          if (!['oid', 'id', 'hash', 'h', 'p', 'start', 't', 'hd', 'si'].includes(key)) query.delete(key);
        }
        url.hash = '';
      }
      return { url: url.href, direct: false };
    }
    function videoInfo(article) {
      const source = article && article.videoSource;
      const link = source && videoAddress(source.url);
      if (!link) return null;
      const player = videoAddress(source.embedUrl, true) || videoAddress(source.url, true);
      const original = [article.source, ...(article.additionalSources || [])]
        .find(ref => ref.url === source.originalUrl && /^https:\/\//.test(ref.url));
      return { name: source.name || 'Видео', url: original?.url || link.url, player };
    }
    function videoAction(article, video) {
      const modal = video.player && typeof HTMLDialogElement !== 'undefined';
      return '<a class="film-link" href="' + esc(video.url) + '" target="_blank" rel="noopener noreferrer"' +
        (modal ? ' data-film="' + esc(article.id) + '" aria-haspopup="dialog"' : '') +
        ' aria-label="' + esc('Смотреть видео · ' + video.name) + '">' + icon('play') +
        '<span>Смотреть видео</span>' + (modal ? '' : icon('external')) + '</a>';
    }
    let filmDialog = null;
    function closeFilm() {
      if (!filmDialog) return;
      const dialog = filmDialog;
      filmDialog = null;
      const movie = dialog.querySelector('video');
      if (movie) movie.pause();
      closeDialogElement(dialog);
      dialog.remove();
    }
    function openFilm(trigger) {
      const article = byId.get(trigger.dataset.film);
      const video = videoInfo(article);
      if (!video || !video.player) return;
      closeFilm();
      const dialog = document.createElement('dialog');
      filmDialog = dialog;
      const poster = resolvedMedia(article.mediaKey)?.poster;
      dialog.className = 'film-dialog';
      dialog.setAttribute('aria-labelledby', 'film-title');
      dialog.innerHTML = '<header><h2 id="film-title">' + esc(video.name) + '</h2>' +
        '<button class="icon-button" type="button" aria-label="Закрыть видео" autofocus>' + icon('close') + '</button></header>' +
        '<div class="film-stage"></div><footer>' + (poster ? '<img src="' + esc(poster) + '" alt="">' : '') +
        '<div><p role="status">Если плеер не открылся, посмотрите видео у источника.</p>' +
        '<a href="' + esc(video.url) + '" target="_blank" rel="noopener noreferrer">Открыть оригинал ' + icon('external') + '</a></div></footer>';
      dialog.querySelector('button').onclick = closeFilm;
      dialog.oncancel = event => { event.preventDefault(); closeFilm(); };
      dialog.onclick = event => { if (event.target === dialog) closeFilm(); };
      document.body.append(dialog);
      showDialog(dialog);
      const stage = dialog.querySelector('.film-stage');
      const failed = () => {
        stage.replaceChildren();
        dialog.querySelector('[role=status]').textContent = 'Видео не загрузилось. Проверьте соединение или откройте оригинал.';
      };
      if (!navigator.onLine) { failed(); return; }
      const player = document.createElement(video.player.direct ? 'video' : 'iframe');
      if (video.player.direct) {
        player.controls = true;
        player.playsInline = true;
        if (poster) player.poster = poster;
      } else {
        player.title = video.name;
        player.allow = "autoplay 'none'; fullscreen; picture-in-picture; encrypted-media";
        player.referrerPolicy = 'strict-origin-when-cross-origin';
      }
      player.onerror = failed;
      player.src = video.player.url;
      stage.append(player);
      // A slow provider can still deliver the first frame. Keep the player mounted while it loads.
      const status = dialog.querySelector('[role=status]');
      const hint = status.textContent;
      const timeout = setTimeout(() => {
        if (player.isConnected) status.textContent = 'Видео загружается дольше обычного. Можно подождать или открыть его у источника.';
      }, 10000);
      player.addEventListener(video.player.direct ? 'loadedmetadata' : 'load', () => {
        clearTimeout(timeout);
        if (player.isConnected) status.textContent = hint;
      }, { once: true });
      const onPolicy = event => {
        if (event.effectiveDirective === 'frame-src' && event.disposition === 'enforce') failed();
      };
      document.addEventListener('securitypolicyviolation', onPolicy);
      window.addEventListener('offline', failed);
      dialog.onclose = () => {
        clearTimeout(timeout);
        document.removeEventListener('securitypolicyviolation', onPolicy);
        window.removeEventListener('offline', failed);
      };
    }
    function mediaHTML(article, classes) {
      const key = article.practice && MEDIA.equipment ? 'equipment' : article.mediaKey;
      const variant = /feed-media/.test(classes) ? 'portrait' : 'landscape';
      const media = resolvedMedia(key, variant);
      const film = videoInfo(article);
      if (!media || !media.poster) return film ? videoAction(article, film) : '';
      const hasVideo = !article.videoSource && typeof media.src === 'string' &&
        (media.src.startsWith('data:video/') || (!/^(?:[a-z]+:|[/\\]{2})/i.test(media.src) && /\.(mp4|webm)(?:[?#]|$)/i.test(media.src)));
      const staticPreview = /brief-media|list-media|editorial-media/.test(classes);
      const playable = hasVideo && !staticPreview;
      const instance = 'teen-media-' + (++mediaSequence);
      const description = media.description || ('Иллюстрация к материалу «' + (article.shortTitle || article.title) + '»');
      const hasVariant = !!(MEDIA[key].variants && MEDIA[key].variants[variant]);
      const fit = media.fit === 'contain' || media.type === 'diagram' || /nanocad|renga|modelstudio|map|^plan$|zoning|gas|hvac|electrical|tunnel|ifc/.test(key) ? 'contain' : 'cover';
      const geometry = media.width && media.height ? ' width="' + Number(media.width) + '" height="' + Number(media.height) + '"' : '';
      const mediaLink = /(?:^|\s)reader-media(?:\s|$)/.test(classes) ? '' : '<a class="media-article-link" data-article="' + esc(article.id) + '" href="' + esc(routeHref('article', article.id)) + '" tabindex="-1" draggable="false" aria-label="' + esc('Открыть материал: ' + article.title) + '"></a>';
      // The phone's reading controls can leave a landscape slot on a portrait display.
      const phone = variant === 'portrait' && media.variants?.portrait?.sha256 && hasVariant && !playable;
      const picture = phone ? '<picture><source media="(min-aspect-ratio: 10/21), (max-height: 740px)" srcset="' + esc(MEDIA[key].poster) + '">' : '';
      return '<figure class="media ' + classes + (playable ? ' has-video' : ' is-static-media') + (mediaLink ? ' has-article-link' : '') + '" data-media-fit="' + fit + '"' + (hasVariant ? ' data-media-variant="' + variant + '"' : '') + ' data-media-key="' + esc(key) + '" data-media-instance="' + instance + '">' + picture + '<img class="media-poster" src="' + esc(media.poster) + '" alt="' + esc(description) + '" loading="' + (/hero-media|reader-media/.test(classes) || (phone && article.id === DATA.issue.leadId && matchMedia('(max-width: 760px)').matches) ? 'eager' : 'lazy') + '" decoding="async"' + (mediaLink ? ' draggable="false"' : '') + geometry + '>' + (phone ? '</picture>' : '') + (playable ? '<video class="loop-video" data-media-key="' + esc(key) + '" data-media-variant="' + variant + '" preload="none" muted loop playsinline aria-hidden="true" tabindex="-1"' + geometry + '></video>' : '') + mediaLink + (film ? videoAction(article, film) : '') + (playable ? '<button type="button" class="media-control" data-toggle-video aria-pressed="false" aria-label="Воспроизвести видеоиллюстрацию">' + icon('play') + '</button>' : '') + '</figure>';
    }
    function mediaCreditHTML(article) {
      const media = MEDIA[article.mediaKey] || {};
      if (!media.poster) return '';
      const key = article.mediaKey;
      const originalCredits = {
        'ai-object': 'Обложка: nanoCAD',
        renga: 'Изображение: Renga',
        modelstudio: 'Изображение: СиСофт'
      };
      const documentImage = ['plan_lenina', 'zso_kazakovo', 'boundary_zhelnino', 'boundary_yamskaya'].includes(key);
      const own = /^TE EN\b/i.test(media.credit || '');
      let label = originalCredits[key] || media.credit || 'Иллюстрация';
      if (documentImage) label = 'Фрагмент документа · Нижегородская правда';
      else if (own && media.type === 'video' && !article.videoSource) label = '3D-иллюстрация TE EN';
      else if (own && (media.type === 'diagram' || /схема|Разбор документа/i.test(media.label || ''))) label = 'Схема TE EN';
      else if (own) label = 'Иллюстрация TE EN';
      const url = safeURL(media.creditUrl);
      return '<p class="reader-media-note">' + (media.license && media.description ? esc(media.description) + ' ' : '') + (url && !own ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + icon('external') + '</a>' : esc(label)) + '</p>';
    }
    function heroHTML(article) {
      return '<article class="hero-card" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) + '"><div class="hero-visual">' + mediaHTML(article, 'hero-media') + '</div><div class="hero-copy"><p class="eyebrow"><span class="lead-label">Главное</span>' + rubric(article) + '</p><h2 class="hero-title">' + articleLink(article, 'story-link', esc(article.title)) + '</h2><p class="hero-summary">' + esc(cardSummary(article)) + '</p><div class="hero-bottom">' + storyMeta(article) + '<div class="hero-actions">' + articleLink(article, 'text-button', 'Читать материал ' + icon('arrow')) + saveButton(article) + '</div></div></div></article>';
    }
    function rubric(article) {
      const symbols = { construction: 'building', water: 'drop', norms: 'note', region: 'home', tim: 'layers', software: 'grid', hvac: 'sliders', electrical: 'bolt' };
      const lesson = article.kind === 'lesson';
      return '<span class="rubric">' + icon(lesson ? 'layers' : symbols[article.topic] || 'note') +
        esc(lesson ? 'Разбор' : article.category || topicNames[article.topic] || 'Новости') + '</span>';
    }
    function briefHTML(article, index) {
      return '<article class="brief-card" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) + '">' +
        '<span class="brief-number" aria-hidden="true">' + String(index + 2).padStart(2, '0') + '</span>' +
        '<div class="brief-copy"><p class="eyebrow">' + rubric(article) + '</p>' +
        '<h3 class="brief-title">' + articleLink(article, 'story-link', esc(article.shortTitle || article.title)) + '</h3>' +
        (videoInfo(article) ? mediaHTML(article, 'brief-media') : '') + storyMeta(article) + '</div>' + saveButton(article) + '</article>';
    }

    // Build a single reading order. Only news takes a number in the issue.
    function issueModel() {
      const ids = Array.isArray(DATA.issue.articleIds) ? DATA.issue.articleIds : articles.filter(a => a.inIssue).map(a => a.id);
      const news = [...new Set(ids)].map(id => byId.get(id)).filter(a => a && a.kind !== 'lesson');
      const lead = news.slice(0, 5);
      const sections = [];
      const remaining = new Set(news.slice(5));
      const lessons = new Set();
      for (const section of DATA.issue.sections || []) {
        const stories = [];
        for (const id of section.articleIds || []) {
          const article = byId.get(id);
          if (remaining.delete(article)) stories.push(article);
        }
        const lesson = byId.get(section.lessonId);
        if (lesson && lesson.kind === 'lesson' && !lessons.has(lesson)) {
          stories.push(lesson);
          lessons.add(lesson);
        }
        if (stories.length) sections.push({ ...section, stories });
      }
      if (remaining.size) sections.push({ title: 'Ещё в выпуске', stories: [...remaining] });
      const entries = lead.map(article => ({ article }));
      sections.forEach(section => section.stories.forEach((article, i) => {
        entries.push({ article, section, first: !i, lab: article.kind === 'lesson' ? section.lab : null });
      }));
      entries.forEach(entry => { entry.number = news.indexOf(entry.article) + 1; });
      return { news, lead, sections, entries, lessonCount: lessons.size };
    }
    function experimentHTML(lab) {
      if (!lab || !lab.task) return '';
      const index = Number(lab.index) || 0;
      return '<a class="experiment-link" data-open-lab="' + esc(lab.task) + '" data-lab-case="' + index +
        '" href="' + esc(labHref(lab.task, index)) + '">' + icon('sliders') +
        '<span><strong>Эксперимент</strong>' + esc(lab.label || 'Открыть модель') + '</span>' + icon('arrow') + '</a>';
    }
    function magazineCard(article, style, lab) {
      const visual = style !== 'compact' || videoInfo(article);
      return '<article class="mag-story mag-' + style + '" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) + '">' +
        (visual ? mediaHTML(article, 'editorial-media mag-photo') : '') +
        '<div class="mag-copy"><div class="mag-meta"><p class="eyebrow">' + rubric(article) + '</p>' + saveButton(article) + '</div>' +
        '<h3>' + articleLink(article, 'story-link', esc(article.shortTitle || article.title)) + '</h3>' +
        '<p class="mag-summary">' + esc(cardSummary(article)) + '</p>' + storyMeta(article) + '</div>' +
        experimentHTML(lab) + '</article>';
    }
    function renderEditorialSections(sections) {
      const host = $('#editorial-sections');
      if (!host) return;
      host.hidden = !sections.length;
      replaceContent(host, sections.map(({ title, kicker, stories, lab }, index) => {
        const style = ['spread', 'triptych', 'wide', 'digest'][index % 4];
        const news = stories.filter(a => a.kind !== 'lesson');
        const lesson = stories.find(a => a.kind === 'lesson');
        const cards = news.map((article, i) => {
          const layout = style === 'triptych' || (style === 'wide' && i) ? 'tile' : !i ? 'feature' : 'compact';
          return magazineCard(article, layout);
        });
        const grid = style === 'spread' || style === 'digest'
          ? (cards.shift() || '') + '<div class="mag-rail">' + cards.join('') + '</div>' : cards.join('');
        return '<section class="mag-section mag-' + style + '"><header>' +
          (kicker ? '<p class="eyebrow">' + esc(kicker) + '</p>' : '') + '<h2>' + esc(title) + '</h2></header>' +
          '<div class="mag-grid">' + grid + '</div>' + (lesson ? magazineCard(lesson, 'lesson', lab) : '') + '</section>';
      }).join(''));
    }
    function listHTML(article, entry, total) {
      const number = entry?.number ? '<span class="list-counter">' + entry.number + ' из ' + total + '</span>' : '';
      return (entry?.first ? '<h2 class="mobile-section-title">' + esc(entry.section.title) + '</h2>' : '') +
        '<article class="list-card" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) + '">' +
        mediaHTML(article, 'list-media') + '<div class="list-copy"><p class="eyebrow">' + rubric(article) + number + '</p>' +
        '<h3 class="list-title">' + articleLink(article, 'story-link', esc(article.shortTitle || article.title)) + '</h3>' +
        '<p class="list-summary">' + esc(cardSummary(article)) + '</p>' + storyMeta(article) + '</div>' + saveButton(article) +
        experimentHTML(entry?.lab) + '</article>';
    }
    function feedStoryHTML({ article, number, section, lab }, index, total) {
      const headingId = 'feed-issue-' + index + '-title';
      const sourceName = article.source && article.source.name ? article.source.name.split(' · ')[0] : 'Первоисточник';
      const sourceURL = safeURL(article.source && article.source.url);
      const unknownDate = /ИУС.*11.*2026/i.test(article.publishedLabel || '') ? 'ИУС 11/2026' : article.publishedLabel;
      const date = article.cardDateLabel || (article.publishedAtISO ? formatDate(article.publishedAtISO, false) : unknownDate);
      const feedDate = String(date || '').replace(/^Опубликовано\s+/i, '');
      const feedMedia = MEDIA[article.mediaKey] || {};
      const mediaKind = videoInfo(article) ? 'Видео' : feedMedia.type === 'video' ? '3D-иллюстрация' : feedMedia.type === 'diagram' ? 'Схема' : '';
      const source = sourceURL ? '<a href="' + esc(sourceURL) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc('Первоисточник: ' + sourceName) + '">' + esc(sourceName) + '</a>' : '<span>' + esc(sourceName) + '</span>';
      const counter = number ? '<span class="feed-counter" aria-label="Новость ' + number + ' из ' + total + '">' + number + ' из ' + total + '</span>' : '';
      return '<article class="feed-story" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) +
        '" data-feed-index="' + index + '" aria-labelledby="' + headingId + '">' +
        '<div class="feed-topline">' + (section ? '<span class="feed-section">' + esc(section.title) + '</span>' : '') +
        '<span class="feed-category">' + rubric(article) + '</span>' +
        (date ? '<span class="feed-date" title="' + esc(article.publishedLabel || date) + '">' + esc(feedDate) + '</span>' : '') + counter + '</div>' +
        mediaHTML(article, 'feed-media') + '<div class="feed-copy"><h2 class="feed-title" id="' + headingId + '">' +
        articleLink(article, 'story-link', esc(article.feedTitle || article.shortTitle || article.title)) + '</h2>' +
        '<p class="feed-summary">' + esc(article.feedSummary || cardSummary(article)) + '</p>' +
        '<div class="feed-source story-meta">' + source + (mediaKind ? '<span class="feed-media-kind">' + esc(mediaKind) + '</span>' : '') +
        (state.viewed.has(article.id) ? '<span class="viewed-badge read-mark">' + icon('check') + 'Просмотрено</span>' : '') + '</div>' +
        '<div class="feed-actions">' + articleLink(article, 'button button-light feed-read', esc(article.actionLabel || 'Читать')) +
        agendaButton(article, true) + saveButton(article) + '</div>' + experimentHTML(lab) + '</div></article>';
    }
    function renderMobileFeed(entries, total, count) {
      const feed = $('#mobile-feed'), list = $('#mobile-issue-list');
      const archive = '<button class="text-button" data-view="archive">Все материалы ' + icon('arrow') + '</button>';
      const finish = entries.length ? 'Конец выпуска' : 'Подборка ещё готовится';
      const date = esc(formatDate(ISSUE_DATE, false));
      replaceContent(feed, entries.map((entry, i) => feedStoryHTML(entry, i, total)).join('') +
        '<section class="feed-end"><div class="feed-end-copy"><p class="eyebrow">Выпуск от ' + date +
        '</p><h2 class="feed-end-title">' + finish + '</h2><p class="feed-end-summary">' + count + '</p>' +
        '<div class="feed-end-actions">' + archive + '<button class="text-button" data-view="practice">Открыть практику</button>' +
        '<button class="text-button" data-open-sources>Источники и редакция</button></div></div></section>');
      replaceContent(list, '<div class="mobile-list-heading"><span>' + count + '</span><span>' + date + '</span></div>' +
        entries.map(entry => listHTML(entry.article, entry, total)).join('') +
        '<div class="compact-finish"><p>' + finish + '</p>' + archive + '</div>');
    }
    function emptyHTML(title, message, action = '') {
      const marker = /найден|теме/.test(title) ? 'search' : 'bookmark';
      return '<div class="empty-state"><div class="empty-icon" aria-hidden="true">' + icon(marker) + '</div><h3>' + esc(title) + '</h3><p>' + esc(message) + '</p>' + action + '</div>';
    }
    function replaceContent(node, html) {
      if (!node) return;
      uiMotion.cancelWithin(node);
      unregisterMedia(node);
      node.innerHTML = html;
      if (window.TEEN_TYPOGRAPHY) window.TEEN_TYPOGRAPHY.apply(node);
      registerMedia(node);
    }
    function replaceList(node, html) {
      if (!node) return;
      const active = document.activeElement;
      const hadFocus = node.contains(active);
      const descriptor = hadFocus ? focusDescriptor(active) : null;
      const card = hadFocus ? active.closest('.list-card') : null;
      const index = card ? Array.from(node.children).indexOf(card) : 0;
      replaceContent(node, html);
      if (!hadFocus) return;
      const matching = descriptor && ['article', 'save'].includes(descriptor.kind)
        ? Array.from(node.querySelectorAll('[data-' + descriptor.kind + ']')).find(button => button.dataset[descriptor.kind] === descriptor.id && isVisible(button)) : null;
      const cards = node.querySelectorAll('.list-card');
      const nextCard = cards[Math.min(Math.max(index, 0), cards.length - 1)];
      const nextControl = nextCard && (nextCard.querySelector('[data-' + (descriptor && descriptor.kind === 'save' ? 'save' : 'article') + ']') || nextCard.querySelector('button,a'));
      focusSafely(matching || nextControl || node.querySelector('button,a') || node.querySelector('h2,h3') || resolveFocus(null, currentView));
    }
    function practicePreviewHTML() {
      return '<div class="practice-preview" aria-label="Учебный пример: два несоответствия в кодах оборудования"><div class="preview-windowbar"><span>Свойства оборудования</span><span>Учебный пример</span></div><div class="preview-data"><div class="preview-row preview-labels"><span>Марка</span><span>Код позиции</span><span>Статус</span></div><div class="preview-row has-error"><span>В-01</span><strong>Не заполнено</strong><span>Пропуск</span></div><div class="preview-row has-error"><span>В-02</span><strong>OV_002</strong><span>Значение</span></div><div class="preview-row"><span>В-03</span><strong>OV-003</strong><span>Верно</span></div></div><div class="preview-verdict">' + icon('search') + '<span>Найдите 2 ошибки до выдачи модели</span></div></div>';
    }
    function renderPractice() {
      const lessons = articles.filter(a => a.kind === 'lesson');
      const host = $('#practice-list');
      replaceContent($('#practice-models'), window.TEEN_PRACTICE_PORTAL.catalog(labHref));
      if (!host) return;
      replaceContent(host, lessons.map(lesson => lesson.practice ? '<article class="practice-feature" data-card-article="' + esc(lesson.id) + '"><div class="practice-feature-copy"><p class="eyebrow">ТИМ · интерактивный разбор</p><h2>' + articleLink(lesson, 'story-link', esc(lesson.title)) + '</h2><p>' + esc(lesson.summary) + '</p><div class="practice-outcomes"><span>' + icon('check') + 'Исходные данные</span><span>' + icon('check') + 'Проверка в браузере</span><span>' + icon('download') + 'Готовый пример</span></div>' + articleLink(lesson, 'button', 'Начать разбор') + '</div>' + practicePreviewHTML() + '</article>' : '<article class="practice-reading" data-card-article="' + esc(lesson.id) + '"><div>' + mediaHTML(lesson,'practice-reading-media') + '</div><div><p class="eyebrow">' + esc(lesson.category || 'Практика') + ' · памятка</p><h2>' + articleLink(lesson,'story-link',esc(lesson.title)) + '</h2><p>' + esc(lesson.summary) + '</p>' + articleLink(lesson,'text-button','Разобраться ' + icon('arrow')) + '</div></article>').join('') || emptyHTML('Разборы появятся здесь', 'Пока можно прочитать выпуск.', '<button class="button" data-view="issue">К новостям</button>'));
    }
    function syncFeedLayout() {
      document.body.dataset.feedLayout = state.feedLayout;
      $$('button[data-feed-layout]').forEach(button => { const active = button.dataset.feedLayout === state.feedLayout; button.setAttribute('aria-pressed', String(active)); button.classList.toggle('is-active', active); });
      if (!observer) measureMedia();
      reconcileMedia();
    }
    function myTabSelect(tab, animate = false) {
      const previousTab = myTab;
      myTab = tab === 'saved' ? 'saved' : 'agenda';
      persist();
      const workspace = $('#workspace-host'), bookmarks = $('#saved-bookmarks');
      if (workspace) workspace.hidden = myTab !== 'agenda';
      if (bookmarks) bookmarks.hidden = myTab !== 'saved';
      $$('[data-my-tab]').forEach(button => { const selected = button.dataset.myTab === myTab; button.classList.toggle('is-active', selected); button.setAttribute('aria-pressed', String(selected)); });
      if (animate && previousTab !== myTab) uiMotion.reveal(myTab === 'agenda' ? workspace : bookmarks, 'results');
    }
    function syncAgenda() {
      const workspace = window.TEEN_WORKSPACE;
      const count = workspace ? workspace.count() : 0;
      $$('[data-agenda-count]').forEach(node => { node.textContent = String(count); });
      $$('[data-agenda-badge]').forEach(node => { node.textContent = String(count); node.hidden = !count; });
      $$('[data-agenda-add]').forEach(button => {
        const added = !!(workspace && workspace.has(button.dataset.agendaAdd));
        const article = byId.get(button.dataset.agendaAdd);
        button.classList.toggle('is-added', added);
        button.innerHTML = icon(added ? 'check' : 'plus') + '<span>' + (added ? 'В повестке' : 'К планёрке') + '</span>';
        if (article) button.setAttribute('aria-label', (added ? 'Открыть повестку: ' : 'Добавить в повестку: ') + article.title);
      });
      renderFocusResume(); renderWorkBridge();
      if (currentView === 'personal') renderPersonal();
    }
    function renderIssue() {
      const { news, lead, sections, entries, lessonCount } = issueModel();
      const count = plural(news.length, ['новость', 'новости', 'новостей']) +
        (lessonCount ? ' · ' + plural(lessonCount, ['разбор', 'разбора', 'разборов']) : '');
      text('#issue-date', formatDate(ISSUE_DATE));
      const issueTime = $('#issue-date');
      const issueISO = DATA.issue && (Number.isFinite(dateValue(DATA.issue.date)) ? DATA.issue.date : DATA.issue.id);
      if (issueTime && Number.isFinite(dateValue(issueISO))) issueTime.setAttribute('datetime', issueISO);
      text('#issue-count', count);
      const wordCount = entries.reduce((sum, { article: a }) => sum + plain([a.title, a.summary, a.paragraphs, a.comparison, a.highlights]).split(/\s+/).filter(Boolean).length, 0);
      const readingNode = $('#issue-read-time');
      if (readingNode) {
        readingNode.textContent = entries.length ? '≈ ' + (DATA.issue.readingMinutes || Math.max(1, Math.ceil(wordCount / 180))) + ' мин' : 'Выпуск готовится';
        readingNode.title = entries.length ? 'Время чтения без видео и экспериментов' : '';
      }
      const grid = $('#edition-grid');
      if (grid) grid.classList.toggle('single-story', lead.length < 2);
      if (!lead.length) {
        replaceContent(grid, emptyHTML('Подборка ещё готовится', 'В каталоге остаются все опубликованные новости и разборы.', '<button type="button" class="button" data-view="archive">Все материалы</button>'));
      } else {
        replaceContent(grid, heroHTML(lead[0]) + (lead.length > 1 ? '<aside class="brief-column"><h2 class="aside-title">Ещё в подборке</h2>' + lead.slice(1).map(briefHTML).join('') + '</aside>' : ''));
      }
      const end = $('#issue-end');
      if (end) end.textContent = news.length ? 'Конец выпуска · ' + count : 'Предыдущие материалы в архиве';
      renderEditorialSections(sections);
      renderWorkBridge();
      renderMobileFeed(entries, news.length, count);
    }
    function dateSort(a, b) {
      const aa = dateValue(a.publishedAtISO), bb = dateValue(b.publishedAtISO);
      if (aa !== bb) return bb > aa ? 1 : -1;
      return (order.get(a.id) || 0) - (order.get(b.id) || 0);
    }
    function workItems() {
      const workspace = window.TEEN_WORKSPACE;
      return workspace && workspace.exportData ? workspace.exportData().items : [];
    }
    function focusSelection() {
      return FOCUS.select(FOCUS.rank(articles, GUIDES, focusProfile, state), state.focusFilter, state.viewed, workItems().filter(item => item.status !== 'done').map(item => item.articleId), focusLimit);
    }
    function scheduleFocusAppend() {
      if (focusAppendFrame || !focusHasMore || currentView !== 'personal' || document.hidden || restoringRoute || topDialog()) return;
      focusAppendFrame = requestAnimationFrame(() => {
        focusAppendFrame = 0;
        const sentinel = $('#focus-sentinel');
        if (!sentinel || sentinel.hidden || !focusHasMore || currentView !== 'personal' || document.hidden || restoringRoute || topDialog()) return;
        const bounds = sentinel.getBoundingClientRect();
        if (!sentinel.getClientRects().length || bounds.top > window.innerHeight + 320) return;
        const before = $('#focus-list').querySelectorAll('.focus-card').length;
        focusLimit += 5;
        renderPersonal({ append: true });
        savePosition(true);
        const added = $('#focus-list').querySelectorAll('.focus-card').length - before;
        if (added > 0) announce('Добавлено ' + plural(added, ['материал', 'материала', 'материалов']) + '.');
      });
    }
    function syncFocusForm(force = false) {
      if (focusFormDirty && !force) return;
      [['#focus-name', 'name'], ['#focus-object', 'objectType'], ['#focus-stage', 'stage'], ['#focus-region', 'region']].forEach(([selector, key]) => { const input = $(selector); if (input) input.value = focusProfile[key]; });
    }
    function profileLabel() {
      return FOCUS.describe(focusProfile).join(' · ') || (state.role !== 'general' ? ROLES[state.role] : state.interests.size ? [...state.interests].map(t => topicNames[t]).join(' · ') : 'Настроить под свою работу');
    }
    function focusCardHTML(entry) {
      const article = entry.article, item = window.TEEN_WORKSPACE && window.TEEN_WORKSPACE.get ? window.TEEN_WORKSPACE.get(article.id) : null;
      const progress = item && Array.isArray(item.checklist) ? item.checklist.filter(step => step.done).length + ' из ' + item.checklist.length + ' шагов' : '';
      const reasons = entry.reasons.filter(reason => !['Выбор редакции', 'Из каталога материалов'].includes(reason));
      return '<article class="focus-card" data-story-id="' + esc(article.id) + '" data-card-article="' + esc(article.id) + '"><div class="focus-card-visual">' + mediaHTML(article, 'focus-card-media') + '</div><div class="focus-card-copy"><div class="focus-reasons">' + '<span class="focus-signal">' + esc(article.category || topicNames[article.topic] || 'Новости') + '</span>' + reasons.map(reason => '<span>' + esc(reason) + '</span>').join('') + '</div><h3>' + articleLink(article, 'story-link', esc(article.shortTitle || article.title)) + '</h3><p class="focus-card-summary">' + esc(article.cardSummary || article.summary) + '</p>' + storyMeta(article) + '<div class="focus-card-actions">' + articleLink(article, 'text-button', 'Открыть материал') + (item ? '<span class="focus-progress">' + icon(item.status === 'done' ? 'check' : 'note') + esc(item.status === 'done' ? 'Решено' : progress && item.checklist.length ? progress : 'В повестке') + '</span>' : '') + saveButton(article) + '</div></div></article>';
    }
    function renderWorkBridge() {
      const host = $('#work-bridge');
      if (!host) return;
      const configured = FOCUS.configured(focusProfile, state), active = workItems().filter(item => item.status !== 'done');
      host.innerHTML = '<div class="work-bridge-copy">' + icon('layers') + '<div><strong>' + (configured ? 'Ваш рабочий фокус' : 'Новости под ваш проект') + '</strong><span>' + esc(configured ? profileLabel() : 'Выберите роль и темы — подходящие материалы будут выше в «Моём фокусе».') + '</span></div></div><div class="work-bridge-actions">' + (active.length ? '<button class="text-button bridge-resume" data-open-agenda>' + esc(plural(active.length, ['незавершённый пункт', 'незавершённых пункта', 'незавершённых пунктов'])) + '</button>' : '') + '<button class="text-button" ' + (configured ? 'data-view="personal"' : 'data-open-preferences') + '>' + (configured ? 'Открыть фокус' : 'Выбрать интересы') + '</button></div>';
    }
    function renderFocusResume() {
      const host = $('#focus-resume');
      if (!host) return;
      const all = workItems(), active = all.filter(item => item.status !== 'done');
      const item = active.find(entry => entry.status === 'doing') || active[0];
      host.hidden = !item;
      if (!item) { host.innerHTML = ''; return; }
      const steps = item.checklist || [], count = steps.filter(step => step.done).length;
      host.innerHTML = '<section class="focus-resume"><p class="eyebrow">Продолжить начатое</p><h2>' + esc(item.snapshot.title) + '</h2>' + (item.projectLabel ? '<p class="focus-project-name">' + esc(item.projectLabel) + '</p>' : '') + '<div class="focus-resume-state"><span>' + (item.status === 'doing' ? 'В работе' : 'К обсуждению') + '</span>' + (steps.length ? '<span>' + count + ' из ' + steps.length + ' шагов</span>' : '') + '</div>' + (steps.length ? '<progress value="' + count + '" max="' + steps.length + '" aria-label="Выполненные шаги проверки"></progress>' : '') + (item.dueDate ? '<p class="focus-due">Ваш срок: ' + esc(formatDate(item.dueDate)) + '</p>' : '') + '<button class="button button-outline" data-open-agenda>Продолжить в «Моё»</button><small>' + esc(plural(active.length, ['незавершённый пункт', 'незавершённых пункта', 'незавершённых пунктов'])) + '</small></section>';
    }
    function renderPersonal(options = {}) {
      const selected = focusSelection();
      const minutes = selected.items.reduce((sum, entry) => sum + Math.max(1, Math.ceil(plain([entry.article.title, entry.article.summary, entry.article.paragraphs, entry.article.comparison, entry.article.highlights]).split(/\s+/).filter(Boolean).length / 180)), 0);
      text('#focus-context-label', profileLabel());
      text('#personal-status', selected.items.length ? plural(selected.items.length, ['материал', 'материала', 'материалов']) + ' · около ' + minutes + ' мин чтения' : 'Подборка по вашему рабочему контексту');
      const host = $('#focus-list');
      if (host) {
        const existing = Array.from(host.querySelectorAll('.focus-card'));
        const append = options.append && existing.length > 0 && existing.every((card, index) => selected.items[index] && card.dataset.storyId === selected.items[index].article.id);
        if (append) {
          // Keep the current reading position, keyboard focus and video frame.
          host.insertAdjacentHTML('beforeend', selected.items.slice(existing.length).map(focusCardHTML).join(''));
          if (window.TEEN_TYPOGRAPHY) window.TEEN_TYPOGRAPHY.apply(host);
          registerMedia(host);
          if (!restoringRoute) uiMotion.observeAppended(Array.from(host.querySelectorAll('.focus-card')).slice(existing.length));
        } else replaceList(host, selected.items.length ? selected.items.map(focusCardHTML).join('') : emptyHTML(state.focusFilter === 'work' ? 'Пока нет незавершённых планов' : state.focusFilter === 'unopened' ? 'Все материалы уже открыты' : 'Материалы появятся здесь', state.focusFilter === 'work' ? 'Добавьте материал в повестку кнопкой «К планёрке». Он появится в разделе «Моё».' : 'Можно вернуться к подборке или открыть весь каталог.', '<button class="button button-outline" data-focus-filter="all">Показать подборку</button>'));
      }
      $$('.focus-filters [data-focus-filter]').forEach(button => { const active = button.dataset.focusFilter === state.focusFilter; button.setAttribute('aria-pressed', String(active)); });
      focusHasMore = selected.total > selected.items.length;
      text('#focus-finish-label', focusHasMore ? 'Показано ' + selected.items.length + ' из ' + selected.total + '. Следующие материалы появятся при прокрутке.' : selected.items.length ? 'Вы дошли до конца подборки · ' + plural(selected.total, ['материал', 'материала', 'материалов']) : 'Все материалы остаются в каталоге.');
      const sentinel = $('#focus-sentinel'); if (sentinel) sentinel.hidden = !focusHasMore;
      const catalogLink = $('#focus-catalog-link'), workLink = $('#focus-work-link');
      if (catalogLink) catalogLink.hidden = state.focusFilter === 'work';
      if (workLink) workLink.hidden = state.focusFilter !== 'work';
      if (!options.append) { syncFocusForm(); renderFocusResume(); renderWorkBridge(); }
      syncBookmarks();
      if (options.animate && !options.append) uiMotion.reveal(host, 'results');
      scheduleFocusAppend();
    }
    function ensureWorkspaceItem(id) {
      const workspace = window.TEEN_WORKSPACE;
      if (!workspace) return false;
      if (!workspace.has(id)) workspace.add(id, { projectLabel: focusProfile.name || '', prefillEditorial: false });
      return workspace.has(id);
    }
    function openFocusSettings() {
      navigateView('personal', false, { reset: true });
      const settings = $('#focus-settings'); if (settings) settings.open = true;
      requestAnimationFrame(() => focusSafely($('#focus-name')));
    }
    function saveFocusProfile(next) {
      focusProfile = FOCUS.cleanProfile(next);
      const result = focusStorage.save(focusProfile);
      focusFormDirty = false; focusLimit = 5; state.focusFilter = 'all'; persist(); syncFocusForm(true); renderPersonal({ animate: true });
      const settings = $('#focus-settings'); if (settings) { settings.open = false; focusSafely(settings.querySelector('summary')); }
      toast(result.ok ? 'Рабочий фокус сохранён. Подборка обновлена.' : 'Подборка обновлена. Контекст сохранён только в этой вкладке.');
    }
    function copyFocusOverview() {
      const selected = focusSelection();
      if (!selected.items.length) { toast('В этой подборке пока нет материалов.'); return; }
      const lines = ['TE EN · Мой фокус', 'Подборка от ' + formatDate(ISSUE_DATE), FOCUS.configured(focusProfile, state) ? profileLabel() : 'Общая подборка', '', ...selected.items.map((entry, index) => {
        const article = entry.article;
        return [(index + 1) + '. ' + article.title, article.summary, article.publishedLabel || '', 'Первоисточник: ' + safeURL(article.source && article.source.url), 'TE EN: ' + new URL(basePrefix + '/article/' + encodeURIComponent(article.id) + '/', CONFIG.siteUrl || 'https://technoparken.ru').href].filter(Boolean).join('\n');
      })];
      const value = lines.join('\n\n');
      const fallback = () => {
        let dialog = $('#focus-copy-dialog');
        if (!dialog) { dialog = document.createElement('dialog'); dialog.id = 'focus-copy-dialog'; dialog.className = 'focus-copy-dialog'; dialog.setAttribute('aria-labelledby', 'focus-copy-title'); document.body.appendChild(dialog); dialog.addEventListener('cancel', event => { event.preventDefault(); closeAuxiliary(dialog); }); dialog.addEventListener('close', syncDialogState); }
        dialog.innerHTML = '<div class="dialog-header"><h2 id="focus-copy-title">Ваш обзор</h2><button class="icon-button" data-close-dialog aria-label="Закрыть обзор">' + icon('close') + '</button></div><div class="dialog-body"><p>Выделите текст и скопируйте его командой браузера.</p><textarea readonly aria-label="Текст обзора">' + esc(value) + '</textarea></div>';
        openAuxiliary(dialog); const field = dialog.querySelector('textarea'); field.focus(); field.select();
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(() => toast('Обзор скопирован вместе с датами и источниками.')).catch(fallback); else fallback();
    }
    const searchIndex = new Map(articles.map(a => {
      const content = [a.title, a.shortTitle, a.feedTitle, a.feedSummary, a.cardSummary, a.summary, a.cardRelevance, a.relevance, a.question, a.category, a.topic, topicNames[a.topic], a.region, a.documents, a.tags, a.source, a.paragraphs, a.publishedLabel, a.effectiveLabel, a.comparison, a.highlights, a.appliesTo, a.practice];
      return [a.id, { text: normal(content), compact: compact(content) }];
    }));
    function renderArchive(options = {}) {
      const query = normal(state.archiveSearch);
      const cq = compact(query);
      const terms = query.split(' ').filter(Boolean);
      const found = articles.filter(article => {
        if (state.archiveTopic === 'tools' && !['software','tim'].includes(article.topic)) return false;
        if (state.archiveTopic === 'systems' && !['norms','hvac','electrical','construction'].includes(article.topic)) return false;
        if (!['all','tools','systems'].includes(state.archiveTopic) && article.topic !== state.archiveTopic) return false;
        if (state.archiveRegion !== 'all' && plain(article.region) !== state.archiveRegion) return false;
        if (!query) return true;
        const entry = searchIndex.get(article.id);
        return entry.text.includes(query) || (cq.length > 1 && entry.compact.includes(cq)) || terms.every(term => entry.text.includes(term));
      }).sort(dateSort);
      text('#archive-count', 'Найдено: ' + plural(found.length, ['материал', 'материала', 'материалов']));
      replaceList($('#archive-list'), found.length ? found.map(listHTML).join('') : emptyHTML('Ничего не найдено', 'Попробуйте другую формулировку или сбросьте ограничения по теме и региону.', '<button type="button" class="button" data-reset-archive>Сбросить поиск и фильтры</button>'));
      if (options.animate) uiMotion.reveal($('#archive-list'), 'results');
    }
    function renderSaved() {
      const saved = articles.filter(a => state.saved.has(a.id)).sort(dateSort);
      text('#saved-count', plural(saved.length, ['материал', 'материала', 'материалов']) + (storageOK ? ' · в этом браузере' : ' · только на этот сеанс'));
      replaceList($('#saved-list'), saved.length ? saved.map(listHTML).join('') : emptyHTML('Здесь будут сохранённые материалы', 'Нажмите на закладку у новости, чтобы вернуться к ней позже.', '<button type="button" class="button" data-view="issue">К выпуску</button>'));
    }
    function renderAll() { renderIssue(); renderPractice(); renderPersonal(); renderArchive(); renderSaved(); syncBookmarks(); syncFeedLayout(); syncAgenda(); }
    function syncBookmarks() {
      const savedCount = articles.filter(a => state.saved.has(a.id)).length;
      $$('[data-bookmark-count]').forEach(node => { node.textContent = String(savedCount); });
      $$('[data-saved-badge]').forEach(badge => { badge.hidden = savedCount === 0; badge.textContent = String(savedCount); });
      $$('[data-save]').forEach(button => {
        const article = byId.get(button.dataset.save);
        if (!article) return;
        const saved = state.saved.has(article.id);
        button.classList.toggle('is-saved', saved);
        button.setAttribute('aria-pressed', String(saved));
        button.setAttribute('aria-label', (saved ? 'Удалить из сохранённого: ' : 'Сохранить: ') + article.title);
        button.title = saved ? 'Сохранено' : 'Сохранить';
        button.innerHTML = icon(saved ? 'check' : 'bookmark');
      });
    }
    function syncViewed(id) {
      $$('[data-story-id]').filter(node => node.dataset.storyId === id).forEach(node => {
        const meta = node.querySelector('.story-meta');
        if (!meta) return;
        const mark = meta.querySelector('.viewed-badge');
        if (!state.viewed.has(id)) { if (mark) mark.remove(); return; }
        if (!mark) meta.insertAdjacentHTML('beforeend', '<span class="viewed-badge read-mark">' + icon('check') + 'Просмотрено</span>');
      });
    }
    function toggleSave(id, trigger = null) {
      const article = byId.get(id);
      if (!article) return;
      const wasSaved = state.saved.has(id);
      if (wasSaved) state.saved.delete(id); else state.saved.add(id);
      const durable = persist();
      syncBookmarks();
      renderSaved();
      uiMotion.feedback(trigger);
      toast(wasSaved ? 'Материал удалён из сохранённого' : durable ? 'Материал сохранён в этом браузере' : 'Материал сохранён только на этот сеанс');
      if (!wasSaved) announce('Сохранено: ' + article.title);
    }

    // Media playback is governed by intent and eligibility, never by a pause event alone.
    function globalMotion() { return state.motion === null ? !reducedMotion.matches && !(connection && connection.saveData) : state.motion; }
    function intentFor(key) {
      if (!mediaIntent.has(key)) mediaIntent.set(key, { explicitPlay: false, userPaused: false });
      return mediaIntent.get(key);
    }
    function topDialog() { return Array.from(document.querySelectorAll('dialog[open]')).pop() || null; }
    function mediaEligible(record) {
      const dialog = topDialog();
      const intent = intentFor(record.key);
      return record.video.isConnected && !document.hidden && record.inViewport && record.figure.getClientRects().length > 0 && !record.figure.closest('[hidden]') && (!dialog || dialog.contains(record.video)) && !record.failed && !intent.userPaused && (intent.explicitPlay || (globalMotion() && !record.autoplayBlocked));
    }
    function syncMediaButton(record) {
      const playing = !record.video.paused || record.pendingPlay;
      record.figure.classList.toggle('is-playing', playing);
      record.figure.classList.toggle('is-paused', !playing && record.hasFrame);
      const button = record.figure.querySelector('[data-toggle-video]');
      if (button) { button.innerHTML = icon(playing ? 'pause' : 'play'); button.setAttribute('aria-pressed', String(playing)); button.setAttribute('aria-label', playing ? 'Приостановить видеоиллюстрацию' : 'Воспроизвести видеоиллюстрацию'); button.title = playing ? 'Пауза' : 'Воспроизвести'; }
    }
    function pauseMedia(record) {
      record.generation += 1;
      record.pendingPlay = false;
      record.video.pause();
      syncMediaButton(record);
    }
    function reconcileRecord(record) {
      if (!mediaEligible(record)) { if (!record.video.paused || record.pendingPlay) pauseMedia(record); return; }
      if (!record.video.paused || record.pendingPlay) return;
      const media = resolvedMedia(record.key, record.variant);
      if (!media || !media.src) return;
      if (!record.srcAttached) { record.video.src = media.src; record.srcAttached = true; }
      const generation = ++record.generation;
      record.pendingPlay = true;
      syncMediaButton(record);
      let promise;
      try { promise = record.video.play(); } catch (error) { promise = Promise.reject(error); }
      Promise.resolve(promise).then(() => {
        if (!mediaEligible(record)) pauseMedia(record);
      }).catch(error => {
        if (generation !== record.generation || (error && error.name === 'AbortError')) return;
        record.autoplayBlocked = true;
        if (error && error.name !== 'NotAllowedError') record.failed = true;
        record.figure.classList.toggle('media-error', record.failed);
        if (intentFor(record.key).explicitPlay) toast('Видео не удалось запустить. Иллюстрация и текст остаются доступны.');
      }).finally(() => {
        if (generation === record.generation) { record.pendingPlay = false; syncMediaButton(record); }
      });
    }
    function reconcileMedia() { mediaRecords.forEach(reconcileRecord); }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => { const record = mediaRecords.get(entry.target); if (record) { record.inViewport = entry.isIntersecting && entry.intersectionRatio >= record.visibilityThreshold; reconcileRecord(record); } });
    }, { threshold: [0, 0.15, 0.5, 0.55, 0.75] }) : null;
    function visibleMediaRatio(record) {
      const rect = record.video.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return 0;
      let left = 0, top = 0, right = window.innerWidth, bottom = window.innerHeight;
      const feed = record.figure.closest('.mobile-feed');
      if (feed) {
        const bounds = feed.getBoundingClientRect();
        left = Math.max(left, bounds.left); top = Math.max(top, bounds.top);
        right = Math.min(right, bounds.right); bottom = Math.min(bottom, bounds.bottom);
      }
      return Math.max(0, Math.min(rect.right, right) - Math.max(rect.left, left)) * Math.max(0, Math.min(rect.bottom, bottom) - Math.max(rect.top, top)) / (rect.width * rect.height);
    }
    function measureMedia() {
      if (observer) return;
      mediaRecords.forEach(record => { record.inViewport = visibleMediaRatio(record) >= record.visibilityThreshold; });
      reconcileMedia();
    }
    function registerMedia(root) {
      root.querySelectorAll('video.loop-video').forEach(video => {
        if (mediaRecords.has(video)) return;
        const figure = video.closest('.media');
        const record = { video, figure, key: video.dataset.mediaKey, variant: video.dataset.mediaVariant || 'landscape', inViewport: false, visibilityThreshold: figure.classList.contains('feed-media') ? 0.55 : 0.15, srcAttached: false, autoplayBlocked: false, failed: false, pendingPlay: false, hasFrame: false, generation: 0 };
        video.muted = true; video.defaultMuted = true; video.playsInline = true; video.loop = true;
        mediaRecords.set(video, record);
        video.addEventListener('playing', () => { record.hasFrame = true; figure.classList.add('has-frame'); syncMediaButton(record); if (!mediaEligible(record)) pauseMedia(record); });
        video.addEventListener('pause', () => syncMediaButton(record));
        video.addEventListener('error', () => { record.failed = true; record.pendingPlay = false; record.hasFrame = false; figure.classList.add('media-error'); figure.classList.remove('has-frame'); syncMediaButton(record); });
        if (observer) observer.observe(video); else measureMedia();
      });
    }
    function unregisterMedia(root) {
      if (!root) return;
      root.querySelectorAll('video.loop-video').forEach(video => {
        const record = mediaRecords.get(video);
        if (!record) return;
        pauseMedia(record);
        if (observer) observer.unobserve(video);
        mediaRecords.delete(video);
        video.removeAttribute('src');
        video.load();
      });
    }
    function toggleVideo(button) {
      const figure = button.closest('.media');
      const video = figure && figure.querySelector('video.loop-video');
      const record = video && mediaRecords.get(video);
      if (!record) return;
      const intent = intentFor(record.key);
      if (!video.paused || record.pendingPlay) { intent.userPaused = true; intent.explicitPlay = false; }
      else {
        intent.userPaused = false; intent.explicitPlay = true; record.autoplayBlocked = false;
        if (record.failed) { record.failed = false; record.figure.classList.remove('media-error'); video.load(); }
        record.inViewport = visibleMediaRatio(record) >= record.visibilityThreshold;
      }
      reconcileMedia();
    }
    function syncMotionControls() {
      const enabled = globalMotion();
      text('#motion-label', enabled ? 'Автовидео: вкл.' : 'Автовидео: выкл.');
      $$('[data-toggle-motion]').forEach(button => {
        button.setAttribute('aria-pressed', String(enabled));
        button.setAttribute('aria-label', enabled ? 'Выключить автоматическое воспроизведение видео' : 'Включить автоматическое воспроизведение видео');
        const symbol = button.querySelector('svg use');
        if (symbol) symbol.setAttribute('href', enabled ? '#i-pause' : '#i-play');
      });
    }
    function toggleMotion() {
      state.motion = !globalMotion();
      if (!state.motion) mediaIntent.forEach(intent => { intent.explicitPlay = false; });
      else mediaRecords.forEach(record => { record.autoplayBlocked = false; });
      persist(); syncMotionControls(); reconcileMedia();
      toast(state.motion ? 'Автовидео включено. Воспроизводятся только видимые ролики.' : 'Автовидео выключено. Любой ролик можно запустить отдельно.');
    }

    // A full article is a route. Modal controls temporarily suspend background clips.
    function syncDialogState() {
      document.body.classList.toggle('dialog-open', !!topDialog());
      reconcileMedia();
      scheduleFocusAppend();
    }
    function isVisible(element) {
      return !!(element && element.isConnected && element.getClientRects().length && !element.closest('[hidden],[inert]') && (!element.closest('dialog') || element.closest('dialog').open));
    }
    function focusSafely(element) {
      if (!isVisible(element) || typeof element.focus !== 'function') return false;
      if (element.matches('h1,h2,h3,section,main') && !element.hasAttribute('tabindex')) element.tabIndex = -1;
      element.focus({ preventScroll: true });
      return document.activeElement === element;
    }
    function focusArchiveSearch() {
      const input = $('#archive-search');
      if (currentView !== 'archive' || !isVisible(input)) return;
      // An explicit search request must reveal the field, including when the
      // catalog resumes a scrolled visit. Ordinary article returns keep their position.
      input.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      focusSafely(input);
      savePosition(true);
    }
    function focusDescriptor(element) {
      if (!element || !element.dataset) return null;
      if (element.dataset.article) return { kind: 'article', id: element.dataset.article, cta: element.classList.contains('button') };
      if (element.dataset.openLab) return { kind: 'open-lab', id: element.dataset.openLab, index: element.dataset.labCase };
      if (element.dataset.save) return { kind: 'save', id: element.dataset.save };
      if (element.id) return { kind: 'id', id: element.id };
      if (element.dataset.view) return { kind: 'view', id: element.dataset.view };
      return null;
    }
    function resolveFocus(descriptor, view) {
      const panel = $('#view-' + view);
      if (descriptor && descriptor.kind === 'id') {
        const match = document.getElementById(descriptor.id);
        if (isVisible(match)) return match;
      }
      if (descriptor && ['article', 'save', 'view', 'open-lab'].includes(descriptor.kind)) {
        const name = descriptor.kind;
        const root = name === 'view' ? document : panel;
        const matches = root ? Array.from(root.querySelectorAll('[data-' + name + ']')).filter(node => node.getAttribute('data-' + name) === descriptor.id && (name !== 'open-lab' || descriptor.index == null || node.dataset.labCase === descriptor.index) && !node.classList.contains('media-article-link') && isVisible(node)) : [];
        const preferred = name === 'article' ? matches.find(node => node.classList.contains('button') === !!descriptor.cta) : null;
        if (preferred || matches[0]) return preferred || matches[0];
      }
      if (view === 'issue') {
        const scroller = [$('#mobile-feed'), $('#mobile-issue-list')].find(isVisible);
        if (scroller) return scroller;
      }
      if (panel) return Array.from(panel.querySelectorAll('.mobile-feed,h1,h2,[data-article],button')).find(isVisible) || panel;
      return $('#main');
    }
    function showDialog(dialog) {
      if (!dialog || dialog.open) return;
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
      syncDialogState();
    }
    function closeDialogElement(dialog) {
      if (!dialog || !dialog.open) return;
      if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
      syncDialogState();
    }
    function normalPosition(value) {
      const coordinate = n => typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(n, 10000000)) : 0;
      const visibleCount = value && Number.isFinite(value.focusLimit) ? Math.max(5, Math.min(articles.length, Math.floor(value.focusLimit))) : 5;
      const ref = value && value.anchor;
      const anchor = ref && typeof ref.id === 'string' ? {
        id: ref.id, index: Math.floor(coordinate(ref.index)), mobile: !!ref.mobile,
        offset: Number.isFinite(ref.offset) ? ref.offset : 0, height: coordinate(ref.height),
        width: coordinate(ref.width), layout: ref.layout
      } : null;
      return { windowY: coordinate(value && value.windowY), feedY: coordinate(value && value.feedY),
        layout: value && ['visual','list'].includes(value.layout) ? value.layout : state.feedLayout, focusLimit: visibleCount, anchor };
    }
    function issueFeed() {
      if (currentView !== 'issue') return null;
      const feed = $(state.feedLayout === 'list' ? '#mobile-issue-list' : '#mobile-feed');
      return isVisible(feed) ? feed : null;
    }
    function issueCards(feed) {
      return feed ? Array.from(feed.querySelectorAll('[data-story-id]')) :
        $$('#edition-grid [data-story-id], #editorial-sections [data-story-id]');
    }
    // The last list cards cannot always scroll to the top. Retain the requested
    // card at that boundary until the reader actually moves the list.
    let boundaryCard = null;
    function readingAnchor(feed) {
      if (currentView !== 'issue') return null;
      const cards = issueCards(feed);
      const top = feed ? feed.getBoundingClientRect().top : $('.masthead').getBoundingClientRect().bottom;
      const pinned = feed && boundaryCard?.feed === feed && Math.abs(boundaryCard.y - feed.scrollTop) < 1;
      if (!pinned) boundaryCard = null;
      const index = pinned ? cards.indexOf(boundaryCard.card) : cards.findIndex(card => card.getBoundingClientRect().bottom > top + 48);
      if (index < 0) return null;
      const card = cards[index], rect = card.getBoundingClientRect();
      return { id: card.dataset.storyId, index, offset: top - rect.top, mobile: !!feed,
        layout: state.feedLayout, height: rect.height, width: window.innerWidth };
    }
    function takePosition() {
      const feed = issueFeed();
      return normalPosition({ windowY: window.scrollY, feedY: feed ? feed.scrollTop : 0,
        layout: state.feedLayout, focusLimit, anchor: readingAnchor(feed) });
    }
    function switchLayout(layout) {
      const position = takePosition();
      state.feedLayout = layout;
      syncFeedLayout();
      if (currentView === 'issue') {
        restorePosition({ ...position, layout });
        savePosition(true);
      }
    }
    function savePosition(write = false) {
      if (!currentEntryKey || restoringRoute) return;
      const position = takePosition();
      entryPositions.set(currentEntryKey, position);
      if (LIST_VIEWS.includes(currentView)) viewScroll.set(currentView, position);
      if (write && history.state && history.state.teenKey === currentEntryKey) {
        try { history.replaceState({ ...history.state, teenPosition: position }, '', window.location.href); } catch (_) { /* Memory still preserves this visit. */ }
      }
    }
    function restorePosition(position) {
      const safe = normalPosition(position);
      if (currentView === 'personal' && safe.focusLimit > focusLimit) {
        focusLimit = safe.focusLimit;
        renderPersonal({ append: true });
      }
      if (['issue','personal'].includes(currentView) && safe.layout !== state.feedLayout) { state.feedLayout = safe.layout; syncFeedLayout(); persist(); }
      const feed = issueFeed();
      let y = feed ? safe.feedY : safe.windowY;
      const anchor = safe.anchor;
      boundaryCard = null;
      if (currentView === 'issue' && anchor) {
        const cards = issueCards(feed);
        const card = cards.find(node => node.dataset.storyId === anchor.id) || cards[Math.min(anchor.index, cards.length - 1)];
        const changed = anchor.mobile !== !!feed || anchor.width !== window.innerWidth || anchor.layout !== state.feedLayout;
        if (card && (feed || changed)) {
          const rect = card.getBoundingClientRect();
          const offset = changed && anchor.height ? Math.max(0, anchor.offset / anchor.height * rect.height) : anchor.offset;
          const top = feed ? feed.getBoundingClientRect().top : $('.masthead').getBoundingClientRect().bottom;
          y = (feed ? feed.scrollTop : window.scrollY) + rect.top - top + Math.min(offset, Math.max(0, rect.height - 64));
          if (changed && !anchor.index && anchor.offset <= 0) y = 0;
          if (feed && state.feedLayout === 'list' && y >= feed.scrollHeight - feed.clientHeight - 1) {
            boundaryCard = { feed, card, y: feed.scrollHeight - feed.clientHeight };
          }
        }
      }
      if (feed) feed.scrollTo({ top: y, behavior: 'instant' });
      window.scrollTo({ top: feed ? 0 : y, left: 0, behavior: 'instant' });
    }
    function defaultOrigin() { return { view: 'issue', position: { windowY: 0, feedY: 0 }, focus: null, entryKey: null }; }
    function normalOrigin(value) {
      if (!value || !LIST_VIEWS.includes(value.view)) return defaultOrigin();
      return { view: value.view, position: normalPosition(value.position), focus: value.focus && typeof value.focus === 'object' ? value.focus : null, entryKey: typeof value.entryKey === 'string' ? value.entryKey : null };
    }
    function newHistoryEntry(extra = {}) {
      return { teenApp: 'te-en-v2', teenKey: sessionId + '-' + (++historySequence), teenPosition: { windowY: 0, feedY: 0 }, teenDepth: 0, ...extra };
    }
    function writeHistory(url, entry, replace = false) {
      const prepared = { ...entry, teenURL: routeKey(url), teenHash: url.hash };
      fallbackEntries.set(routeKey(url), prepared);
      try { history[replace ? 'replaceState' : 'pushState'](prepared, '', url); return true; }
      catch (_) {
        try { if (window.location.hash !== url.hash) window.location.hash = url.hash; } catch (_) { /* The local view remains available. */ }
        return false;
      }
    }
    function currentHistoryEntry() {
      if (history.state && history.state.teenApp === 'te-en-v2' && typeof history.state.teenKey === 'string' && (!history.state.teenURL || history.state.teenURL === routeKey())) return history.state;
      if (fallbackEntries.has(routeKey())) return fallbackEntries.get(routeKey());
      const entry = newHistoryEntry();
      writeHistory(new URL(window.location.href), entry, true);
      return entry;
    }
    function setView(view, refreshPersonal = false) {
      if (!VIEWS.includes(view)) view = 'issue';
      if (view !== 'lab') practicePortal.dispose();
      if (currentView === 'article' && view !== 'article') unregisterMedia($('#article-content'));
      currentView = view;
      if (view !== 'article') currentArticleId = null;
      document.body.dataset.view = view;
      $$('.view[data-view-panel]').forEach(panel => { const active = panel.dataset.viewPanel === view || panel.id === 'view-' + view; panel.hidden = !active; panel.classList.toggle('is-active', active); });
      const parentView = view === 'article' ? (articleOrigin || defaultOrigin()).view : view === 'lab' ? 'practice' : view;
      $$('[data-main-nav] [data-view]').forEach(button => {
        const active = button.dataset.view === parentView;
        button.classList.toggle('is-active', active);
        if (active) button.setAttribute('aria-current', view === 'article' ? 'true' : 'page'); else button.removeAttribute('aria-current');
      });
      $$('[data-open-search]').forEach(button => {
        const active = parentView === 'archive';
        button.classList.toggle('is-active', active);
        if (active) button.setAttribute('aria-current', view === 'article' ? 'true' : 'page'); else button.removeAttribute('aria-current');
      });
      if (view === 'personal') renderPersonal();
      if (view === 'saved' && window.TEEN_WORKSPACE) { window.TEEN_WORKSPACE.render(); myTabSelect(myTab); }
      if (view !== 'article') document.title = view === 'issue' ? BASE_TITLE : VIEW_LABELS[view] + ' — TE EN';
      if (!observer) measureMedia();
      reconcileMedia();
    }
    function practiceState(article) {
      if (!practiceStates.has(article.id)) practiceStates.set(article.id, { rows: JSON.parse(JSON.stringify(article.practice.sample || [])), checked: false });
      return practiceStates.get(article.id);
    }
    function practiceIssues(article, rows) {
      const issues = [];
      rows.forEach(row => (article.practice.properties || []).forEach(property => {
        const value = String((row.properties || {})[property.key] == null ? '' : row.properties[property.key]).trim();
        if (property.required && !value) issues.push({ elementId: row.id, property: property.key, message: row.name + ': заполните «' + property.label + '».' });
        else if (value && Array.isArray(property.allowedValues) && !property.allowedValues.includes(value)) issues.push({ elementId: row.id, property: property.key, message: row.name + ': значение свойства «' + property.label + '» не входит в согласованный список.' });
      }));
      return issues;
    }
    function practiceLabHTML(article) {
      if (!article.practice || article.practice.type !== 'property-check') return '';
      const practice = article.practice, current = practiceState(article);
      const properties = practice.properties || [];
      const issues = current.checked ? practiceIssues(article, current.rows) : [];
      const result = !current.checked ? '<p class="lab-awaiting">Запустите проверку, чтобы увидеть пропуски и недопустимые значения.</p>' : '<div class="lab-result ' + (issues.length ? 'has-issues' : 'is-passed') + '" role="status"><strong>' + (issues.length ? 'Найдено: ' + plural(issues.length, ['несоответствие', 'несоответствия', 'несоответствий']) : 'Учебные требования выполнены') + '</strong>' + (issues.length ? '<ul>' + issues.map(issue => '<li>' + esc(issue.message) + '</li>').join('') + '</ul>' : '<p>Все три элемента содержат обязательные свойства и допустимые значения этого примера.</p>') + '</div>';
      return '<section class="practice-lab" data-practice-id="' + esc(article.id) + '" aria-label="Учебная проверка свойств"><div class="lab-heading"><div><p class="eyebrow">Попробуйте прямо здесь</p><h2>' + esc(practice.title || 'Проверка свойств оборудования') + '</h2></div><span class="lab-badge">Интерактивный пример</span></div><p>' + esc(practice.intro || 'Измените значения или запустите проверку готового набора.') + '</p><details class="lab-rules"><summary>Какие требования проверяем</summary><ul>' + properties.map(property => '<li><strong>' + esc(property.label) + ':</strong> ' + (property.required ? 'обязательное свойство' : 'необязательное свойство') + (property.allowedValues ? '; допустимо: ' + property.allowedValues.map(esc).join(', ') : '') + '.</li>').join('') + '</ul></details><div class="lab-table-scroll" tabindex="0" role="region" aria-label="Редактируемые свойства оборудования"><table class="lab-table"><thead><tr><th scope="col">Элемент</th>' + properties.map(property => '<th scope="col">' + esc(property.label) + '</th>').join('') + '</tr></thead><tbody>' + current.rows.map(row => '<tr><th scope="row">' + esc(row.name) + '</th>' + properties.map(property => { const invalid = issues.some(issue => issue.elementId === row.id && issue.property === property.key); return '<td' + (invalid ? ' class="has-issue"' : '') + '><input data-lab-row="' + esc(row.id) + '" data-lab-property="' + esc(property.key) + '" value="' + esc((row.properties || {})[property.key] || '') + '" placeholder="Не заполнено" maxlength="100" aria-label="' + esc(row.name + ': ' + property.label) + '"' + (invalid ? ' aria-invalid="true"' : '') + '></td>'; }).join('') + '</tr>').join('') + '</tbody></table></div><div class="lab-actions"><button class="button" data-lab-action="check">' + icon('check') + 'Проверить свойства</button><button class="button button-outline" data-lab-action="correct">Показать исправленный пример</button></div>' + result + '<div class="lab-secondary"><button class="text-button" data-lab-action="download">' + icon('download') + 'Скачать данные · JSON</button><button class="text-button" data-lab-action="reset">Начать заново</button></div><p class="lab-scope">' + esc(practice.scopeNote || 'Учебная проверка набора свойств. Это не проверка IFC-файла и не полноценный IDS-валидатор.') + '</p></section>';
    }
    function handleLabAction(button) {
      const host = button.closest('[data-practice-id]');
      const article = host && byId.get(host.dataset.practiceId);
      if (!article || !article.practice) return;
      const current = practiceState(article), action = button.dataset.labAction;
      if (action === 'download') {
        const data = { format: 'TE_EN_PROPERTY_EXAMPLE', version: 1, educational: true, rules: article.practice.properties, elements: current.rows, scope: article.practice.scopeNote };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob), link = document.createElement('a');
        link.href = url; link.download = 'TE_EN_equipment_example.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000);
        toast('Учебный набор подготовлен для скачивания'); return;
      }
      if (action === 'correct') current.rows = JSON.parse(JSON.stringify(article.practice.correctedSample));
      if (action === 'reset') current.rows = JSON.parse(JSON.stringify(article.practice.sample));
      current.checked = action !== 'reset';
      host.outerHTML = practiceLabHTML(article);
      const next = Array.from(document.querySelectorAll('[data-practice-id]')).find(node => node.dataset.practiceId === article.id);
      if (next) focusSafely(next.querySelector('[data-lab-action="' + action + '"]'));
      if (current.checked) announce(practiceIssues(article, current.rows).length ? 'Есть несоответствия. Результат показан под таблицей.' : 'Учебные требования выполнены.');
    }
    function relatedHTML(article) {
      const relevance = other => (other.topic === article.topic ? 4 : 0) + (other.region === article.region ? 2 : 0) + (other.inIssue ? 1 : 0);
      const related = articles.filter(other => other.id !== article.id).sort((a, b) => relevance(b) - relevance(a) || dateSort(a, b)).slice(0, 2);
      return related.length ? '<section class="reader-related"><h2>Ещё материалы</h2>' + related.map(other => '<div class="reader-related-item" data-card-article="' + esc(other.id) + '"><p class="eyebrow">' + esc(other.category || topicNames[other.topic] || 'Новости') + '</p>' + articleLink(other, 'reader-related-link', esc(other.shortTitle || other.title)) + '</div>').join('') + '</section>' : '';
    }
    function renderReader(article) {
      const sourceURL = safeURL(article.source && article.source.url);
      const paragraphs = Array.isArray(article.paragraphs) ? article.paragraphs : [];
      const body = paragraphs.map(p => '<section>' + (p.heading ? '<h2>' + esc(p.heading) + '</h2>' : '') + '<p>' + esc(p.text) + '</p></section>').join('');
      const dates = [article.publishedLabel ? article.publishedLabel.replace(/^Официально опубликовано /, 'Опубликовано ') : (article.publishedAtISO ? formatDate(article.publishedAtISO) : null), article.effectiveLabel].filter(Boolean);
      const minutes = Math.max(1, Math.ceil(plain([article.title, article.summary, article.paragraphs, article.comparison, article.highlights]).split(/\s+/).filter(Boolean).length / 180));
      const sourceLabels = { 'zso-vodnik-tonshaevo': 'Открыть приказ с приложением · PDF', 'kadastr-nn-2026': 'Открыть приказ · PDF без приложения', 'kranovye-puti-sp314': 'Карточка изменения СП 314', 'kleevye-soedineniya-gost': 'Карточка поправки ГОСТ 33120', 'nanocad-bim-26': 'Анонс разработчика', 'model-studio-sp3': 'Анонс разработчика', 'renga-9-4': 'Анонс разработчика', 'ids-proverka-modeli': 'Стандарт IDS на buildingSMART' };
      const sourceLabel = sourceLabels[article.id] || (article.source && article.source.name) || 'Открыть оригинал';
      const sourceExtras = [...(Array.isArray(article.additionalSources) ? article.additionalSources : []), videoInfo(article)].filter(item => item && safeURL(item.url));
      const sourceLinks = sourceExtras.length ? '<div class="additional-sources">' + sourceExtras.map(item => '<a href="' + esc(safeURL(item.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(item.name || 'Дополнительный источник') + icon('external') + '</a>').join('') + '</div>' : '';
      const sourceCard = '<section class="source-card" aria-label="Источники"><p class="eyebrow">Источники</p>' + (sourceURL ? '<a class="source-link" href="' + esc(sourceURL) + '" target="_blank" rel="noopener noreferrer">' + esc(sourceLabel) + icon('external') + '</a>' : '') + sourceLinks + '</section>';
      const hasComparison = Array.isArray(article.comparison) && article.comparison.length;
      const visual = article.practice ? practicePreviewHTML() : hasComparison ? comparisonHTML(article) : mediaHTML(article, 'reader-media');
      const extraVideo = (article.practice || hasComparison) && videoInfo(article) ? mediaHTML(article, 'reader-media') : '';
      const mediaNote = extraVideo || (!article.practice && !hasComparison) ? mediaCreditHTML(article) : '';
      const html = '<article class="reader-article' + (hasComparison ? ' has-comparison' : '') + (article.kind === 'lesson' ? ' is-practice' : '') + '"><div class="reader-lead"><header class="reader-heading"><p class="reader-category">' + rubric(article) + (article.region ? ' · ' + esc(plain(article.region)) : '') + '</p><h1 class="reader-title" id="reader-title" tabindex="-1">' + esc(article.title) + '</h1><p class="reader-summary">' + esc(article.summary) + '</p>' + highlightsHTML(article) + '<div class="reader-meta">' + dates.map(d => '<span>' + esc(d) + '</span>').join('') + '<span class="reader-read-time">≈ ' + minutes + ' мин чтения</span></div></header><div class="reader-visual">' + visual + extraVideo + mediaNote + '</div>' + '</div><div class="reader-details"><div class="reader-body">' + body + practiceLabHTML(article) + sourceCard + '</div><aside class="reader-sidebar">' + relatedHTML(article) + window.TEEN_PRACTICE_PORTAL.related(article.id, labHref) + '</aside></div></article>';
      replaceContent($('#article-content'), html);
      const saveHost = $('#reader-top-save');
      if (saveHost) { saveHost.hidden = false; saveHost.innerHTML = '<button class="icon-button share-button" data-share-article="' + esc(article.id) + '" aria-label="Скопировать ссылку на статью" title="Скопировать ссылку">' + icon('share') + '</button>' + agendaButton(article, true) + saveButton(article); }
      syncBookmarks(); syncAgenda();
      if (articleView) articleView.setAttribute('aria-labelledby', 'reader-title');
    }
    function showArticle(id) {
      if (!articleView) return false;
      const article = byId.get(id);
      const changed = currentView !== 'article' || currentArticleId !== id;
      currentArticleId = id;
      setView('article');
      text('#view-article .reader-back span', { issue: 'К выпуску', archive: 'К поиску', personal: 'К подборке', saved: 'К моим материалам', practice: 'К практике' }[(articleOrigin || defaultOrigin()).view]);
      if (article) {
        if (changed) renderReader(article);
        if (!state.viewed.has(id)) { state.viewed.add(id); persist(); syncViewed(id); }
        document.title = article.title + ' — TE EN';
      } else {
        replaceContent($('#article-content'), '<section class="empty-state article-not-found"><p class="eyebrow">Материал недоступен</p><h1 id="reader-title" class="reader-title" tabindex="-1">Такой статьи здесь нет</h1><p>В этой версии не найден материал по указанной ссылке. Можно открыть архив или вернуться к выпуску.</p><button type="button" class="button" data-view="archive">Открыть архив</button></section>');
        const saveHost = $('#reader-top-save');
        if (saveHost) { saveHost.innerHTML = ''; saveHost.hidden = true; }
        articleView.setAttribute('aria-labelledby', 'reader-title');
        document.title = 'Материал не найден — TE EN';
      }
      return true;
    }
    function hashRoute() {
      const hash = window.location.hash.slice(1);
      if (staticMode && !/^(article\/|article=|view=)/.test(hash)) {
        const path = window.location.pathname.replace(new RegExp('^' + basePrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '').replace(/^\/+|\/+$/g, '').replace(/\/index\.html$/, '');
        if (path.startsWith('article/')) { try { return { view: 'article', article: decodeURIComponent(path.slice(8)) }; } catch (_) { return { view: 'article', article: path.slice(8) }; } }
        const view = Object.keys(routeNames).find(key => routeNames[key] === path);
        return labRoute(path === 'personal' ? 'personal' : view || (path === '' || path === 'index.html' ? 'issue' : 'archive'), new URLSearchParams(location.search));
      }
      if (hash.startsWith('article/')) {
        try { return { article: decodeURIComponent(hash.slice(8)), view: 'article' }; }
        catch (_) { return { article: hash.slice(8), view: 'article' }; }
      }
      try {
        const params = new URLSearchParams(hash);
        if (params.has('article')) return { article: params.get('article'), view: 'article' };
        const view = params.get('view');
        return labRoute(LIST_VIEWS.includes(view) ? view : 'issue', params);
      } catch (_) { return { article: null, view: 'issue' }; }
    }
    function applyRoute(options = {}) {
      closeReadingMenu();
      const route = hashRoute();
      const entry = currentHistoryEntry();
      const stamp = entry.teenKey + '|' + routeKey();
      if (stamp === currentRouteStamp && !options.force) return;
      const hadRoute = !!currentRouteStamp;
      closeFilm();
      cardInteractions.resetMotion();
      uiMotion.cancelWithin($('#main'));
      historyReturnPending = false;
      const previousView = currentView;
      const previousOrigin = articleOrigin;
      const previousLabOrigin = labOrigin;
      labClosePending = false;
      savePosition(false);
      currentEntryKey = entry.teenKey;
      currentRouteStamp = stamp;
      restoringRoute = true;
      closeAuxiliary(preferencesDialog, false); closeAuxiliary(sourcesDialog, false);
      if (route.view === 'lab') {
        labOrigin = entry.teenLabOrigin || null;
        setView('lab');
        const returnLabel = labOrigin && labOrigin.view === 'article' ? 'К материалу' : labOrigin && labOrigin.view !== 'practice' ? 'К новостям' : 'К практике';
        practicePortal.open(route.task, route.index, returnLabel);
        document.title = window.TEEN_PRACTICE_PORTAL.task(route.task).title + ' — Практика TE EN';
      } else if (route.view === 'article') {
        articleOrigin = normalOrigin(entry.teenOrigin);
        const latestOriginPosition = articleOrigin.entryKey && entryPositions.get(articleOrigin.entryKey);
        if (latestOriginPosition && (latestOriginPosition.windowY !== articleOrigin.position.windowY || latestOriginPosition.feedY !== articleOrigin.position.feedY)) {
          // Forward may revisit an article after its origin was scrolled again.
          // Persist the new origin once on entry, so a reload keeps this return
          // position without writing History API state on every scroll event.
          articleOrigin.position = normalPosition(latestOriginPosition);
          writeHistory(new URL(window.location.href), { ...entry, teenOrigin: articleOrigin }, true);
        }
        showArticle(route.article);
      } else {
        setView(route.view, !!options.refreshPersonal);
      }
      const returningFromLab = previousView === 'lab' && previousLabOrigin && previousLabOrigin.url === routeKey();
      const returning = previousView === 'article' && previousOrigin && route.view === previousOrigin.view && (!previousOrigin.entryKey || previousOrigin.entryKey === entry.teenKey);
      const position = options.position || entryPositions.get(entry.teenKey) || (returningFromLab ? previousLabOrigin.position : returning ? previousOrigin.position : entry.teenPosition);
      const frame = ++routeFrame;
      requestAnimationFrame(() => {
        if (frame !== routeFrame) return;
        restorePosition(position);
        restoringRoute = false;
        savePosition(true);
        if (options.focusSearch) focusArchiveSearch();
        else if (options.focus !== false && route.view !== 'lab') {
          if (returningFromLab) focusSafely(resolveFocus(previousLabOrigin.focus, route.view));
          else if (route.view === 'article') focusSafely($('#reader-title'));
          else if (returning || options.returnFocus) {
            const descriptor = options.returnFocus || previousOrigin.focus;
            // Resolve this history entry's trigger. A live DOM reference from a
            // later visit can point at a different card in the same reused feed.
            const restoredLink = resolveFocus(descriptor, route.view);
            focusSafely(restoredLink);
            cardInteractions.markReturn(restoredLink);
          } else focusSafely(resolveFocus(null, route.view));
        }
        if (!observer) measureMedia();
        reconcileMedia();
        scheduleFocusAppend();
        if (route.view === 'article' && (options.animateArticle || (hadRoute && previousView !== 'article'))) {
          uiMotion.reveal($('#article-content .reader-lead') || $('#article-content'), 'article');
        } else if (route.view !== 'lab' && hadRoute && previousView !== route.view && !returningFromLab && !returning && !options.returnFocus && !options.focusSearch) {
          uiMotion.reveal($('#view-' + route.view), 'page');
        }
      });
      announce(route.view === 'article' ? (byId.has(route.article) ? 'Открыт материал: ' + byId.get(route.article).title : 'Материал не найден') : VIEW_LABELS[route.view]);
    }
    function navigateView(view, focusSearch = false, options = {}) {
      if (!LIST_VIEWS.includes(view)) return;
      closeReadingMenu();
      savePosition(true);
      closeAuxiliary(preferencesDialog, false); closeAuxiliary(sourcesDialog, false);
      const url = routeURL(view);
      const sameRoute = currentView === view && hashRoute().view === view;
      if (!sameRoute) {
        const position = options.reset ? { windowY: 0, feedY: 0 } : viewScroll.get(view) || { windowY: 0, feedY: 0 };
        writeHistory(url, newHistoryEntry({ teenPosition: position }));
        applyRoute({ focusSearch, refreshPersonal: view === 'personal' });
      } else {
        if (options.reset) restorePosition({ windowY: 0, feedY: 0 });
        if (view === 'personal') scheduleFocusAppend();
        if (focusSearch) requestAnimationFrame(focusArchiveSearch);
        else focusSafely(resolveFocus(null, view));
      }
    }
    function navigateLab(task, index = 0, trigger = null) {
      const next = window.TEEN_PRACTICE_PORTAL.normalize(task, index);
      if (!next) return;
      savePosition(true);
      const origin = { view: currentView, url: routeKey(), position: takePosition(), focus: focusDescriptor(trigger || document.activeElement), entryKey: currentEntryKey };
      writeHistory(labURL(next.task, next.index), newHistoryEntry({ teenLabOrigin: origin }));
      applyRoute();
    }
    function updateLabRoute(next) {
      if (currentView !== 'lab') return;
      const url = labURL(next.task, next.index);
      if (routeKey(url) !== routeKey()) {
        const entry = currentHistoryEntry();
        writeHistory(url, entry, true);
        currentRouteStamp = entry.teenKey + '|' + routeKey(url);
      }
      document.title = window.TEEN_PRACTICE_PORTAL.task(next.task).title + ' — Практика TE EN';
    }
    function requestCloseLab() {
      if (currentView !== 'lab' || labClosePending) return;
      const entry = currentHistoryEntry();
      if (labOrigin && labOrigin.entryKey && history.length > 1 && history.state && history.state.teenKey === entry.teenKey) {
        labClosePending = true; history.back(); return;
      }
      writeHistory(routeURL('practice'), newHistoryEntry(), true);
      applyRoute();
    }
    function navigateArticle(id, trigger = null) {
      if (!byId.has(id) || (currentView === 'article' && currentArticleId === id)) return;
      savePosition(true);
      const previousEntry = currentHistoryEntry();
      let origin, depth;
      if (currentView === 'article') {
        origin = normalOrigin(articleOrigin);
        depth = origin.entryKey ? (Number.isInteger(previousEntry.teenDepth) ? previousEntry.teenDepth : 0) + 1 : 0;
      } else {
        const returnFocus = trigger || document.activeElement;
        origin = { view: currentView, position: takePosition(), focus: focusDescriptor(returnFocus), entryKey: currentEntryKey };
        depth = 1;
      }
      const url = routeURL('article', id);
      writeHistory(url, newHistoryEntry({ teenOrigin: origin, teenDepth: depth }));
      applyRoute({ animateArticle: true });
    }
    function requestCloseArticle() {
      if (currentView !== 'article' || historyReturnPending) return;
      savePosition(true);
      const origin = normalOrigin(articleOrigin);
      const entry = currentHistoryEntry();
      if (origin.entryKey && Number.isInteger(entry.teenDepth) && entry.teenDepth > 0 && entry.teenDepth < history.length && history.state && history.state.teenKey === entry.teenKey) {
        historyReturnPending = true;
        history.go(-entry.teenDepth);
        return;
      }
      // A direct article URL has no in-app predecessor. Never go to an unrelated site.
      const url = routeURL(origin.view);
      writeHistory(url, newHistoryEntry({ teenPosition: origin.position }), true);
      applyRoute({ position: origin.position, returnFocus: origin.focus });
    }
    function closeAuxiliary(dialog, restoreFocus = true) {
      if (!dialog || !dialog.open) return;
      closeDialogElement(dialog);
      if (restoreFocus) requestAnimationFrame(() => focusSafely(dialogReturnFocus.get(dialog)));
    }
    function openAuxiliary(dialog) {
      if (!dialog) return;
      dialogReturnFocus.set(dialog, $('#reading-menu[open] summary') || document.activeElement);
      closeReadingMenu();
      [preferencesDialog, sourcesDialog].filter(d => d && d !== dialog).forEach(d => closeAuxiliary(d, false));
      showDialog(dialog);
      requestAnimationFrame(() => focusSafely(dialog.querySelector('[data-close-dialog]') || dialog.querySelector('button')));
    }
    function syncPreferences() {
      $$('#role-options [data-role]').forEach(button => { const active = button.dataset.role === preferenceDraft.role; button.setAttribute('aria-pressed', String(active)); button.classList.toggle('is-active', active); });
      $$('#interest-options [data-interest]').forEach(button => { const active = preferenceDraft.interests.has(button.dataset.interest); button.setAttribute('aria-pressed', String(active)); button.classList.toggle('is-active', active); });
    }
    function openPreferences() { preferenceDraft = { role: state.role, interests: new Set(state.interests) }; syncPreferences(); openAuxiliary(preferencesDialog); }
    function applyPreferences() {
      state.role = preferenceDraft.role;
      state.interests = new Set(preferenceDraft.interests);
      persist(); renderPersonal(); closeAuxiliary(preferencesDialog, false);
      viewScroll.set('personal', { windowY: 0, feedY: 0 });
      navigateView('personal', false, { reset: true });
      toast('Подборка обновлена');
    }
    function resetPreferencesDraft() {
      preferenceDraft = { role: 'general', interests: new Set() };
      syncPreferences();
      announce('Выбор сброшен. Нажмите «Применить», чтобы обновить подборку.');
    }
    function renderCredits() {
      const host = $('#media-credits');
      if (!host) return;
      host.innerHTML = '<ul class="credits-list">' + Object.entries(MEDIA).map(([key, item]) => {
        const url = safeURL(item.creditUrl);
        return '<li><strong>' + esc(articles.find(article => article.mediaKey === key)?.title || topicNames[key] || 'Иллюстрация TE EN') + '</strong><span>' + esc(item.label || 'Иллюстрация') + '</span>' + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.credit || 'Источник медиа') + icon('external') + '</a>' : '<span>' + esc(item.credit || 'Редакционная иллюстрация') + '</span>') + '</li>';
      }).join('') + '</ul>';
    }
    function syncArchiveControls(force = false) {
      const search = $('#archive-search'), topic = $('#archive-topic'), region = $('#archive-region');
      // Navigation and unrelated updates never replace a query being edited.
      if (search && (force || (!archiveInputEdited && document.activeElement !== search))) search.value = state.archiveSearch;
      if (topic) topic.value = state.archiveTopic;
      if (region) region.value = state.archiveRegion;
    }

    function closeReadingMenu(restoreFocus = false) {
      const menu = $('#reading-menu');
      if (!menu || !menu.open) return;
      menu.open = false;
      if (restoreFocus) focusSafely(menu.querySelector('summary'));
    }
    const readingMenu = $('#reading-menu');
    if (readingMenu) readingMenu.addEventListener('toggle', () => {
      const panel = readingMenu.querySelector('.reading-menu-panel');
      if (readingMenu.open) uiMotion.reveal(panel, 'menu');
      else uiMotion.cancelWithin(panel);
    });
    document.addEventListener('focusin', event => {
      const menu = $('#reading-menu');
      if (menu && menu.open && !menu.contains(event.target)) closeReadingMenu();
    });

    document.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (!target.closest('#reading-menu')) closeReadingMenu();
      let button;
      if ((button = target.closest('[data-film]'))) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); openFilm(button); return;
      }
      if ((button = target.closest('[data-open-lab]'))) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); navigateLab(button.dataset.openLab, Number(button.dataset.labCase) || 0, button); return;
      }
      if (target.closest('[data-close-lab]')) { event.preventDefault(); requestCloseLab(); return; }
      if (target.closest('a[href="#main"]')) { event.preventDefault(); focusSafely($('#main')); return; }
      if (target.closest('[data-open-focus]')) { openFocusSettings(); return; }
      if (target.closest('[data-reset-focus]')) { saveFocusProfile({}); return; }
      if (target.closest('[data-copy-focus]')) { copyFocusOverview(); return; }
      if ((button = target.closest('[data-focus-filter]'))) {
        state.focusFilter = ['all', 'unopened', 'work'].includes(button.dataset.focusFilter) ? button.dataset.focusFilter : 'all';
        focusLimit = 5; persist(); renderPersonal({ animate: true }); announce($('#personal-status').textContent); return;
      }
      if ((button = target.closest('[data-share-article]'))) {
        const url = new URL(basePrefix + '/article/' + encodeURIComponent(button.dataset.shareArticle) + '/', CONFIG.siteUrl || 'https://technoparken.ru').href;
        const copy = () => { const field = document.createElement('textarea'); field.value = url; field.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(field); field.select(); const ok = document.execCommand('copy'); field.remove(); focusSafely(button); toast(ok ? 'Ссылка на материал скопирована' : 'Скопируйте ссылку из адресной строки браузера'); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => toast('Ссылка на материал скопирована')).catch(copy); else copy();
        return;
      }
      if ((button = target.closest('[data-archive-topic]'))) {
        const topic = button.dataset.archiveTopic;
        state.archiveSearch = ''; state.archiveTopic = topic === 'region' ? 'all' : topic; state.archiveRegion = topic === 'region' ? 'Нижегородская область' : 'all';
        syncArchiveControls(true); persist(); renderArchive(); navigateView('archive', false, { reset: true }); return;
      }
      if ((button = target.closest('[data-search-term]'))) {
        state.archiveSearch = button.dataset.searchTerm; state.archiveTopic = 'all'; state.archiveRegion = 'all'; syncArchiveControls(true); persist(); renderArchive(); focusSafely($('#archive-search')); return;
      }
      if ((button = target.closest('[data-download-graphic]'))) {
        const graphic = MEDIA[button.dataset.downloadGraphic];
        if (!graphic || !graphic.poster) { toast('Сравнение доступно в таблице статьи.'); return; }
        const download = blob => { const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'TE_EN_SP314_comparison.svg'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000); toast('Векторное сравнение подготовлено для скачивания'); };
        if (graphic.poster.startsWith('data:image/svg+xml;base64,')) { const bytes = Uint8Array.from(atob(graphic.poster.split(',')[1]), char => char.charCodeAt(0)); download(new Blob([bytes], { type: 'image/svg+xml;charset=utf-8' })); }
        else fetch(graphic.poster).then(r => { if (!r.ok) throw new Error('Media unavailable'); return r.blob(); }).then(download).catch(() => toast('Не удалось скачать файл. Таблица остаётся доступна в статье.'));
        return;
      }
      if ((button = target.closest('button[data-feed-layout]'))) {
        switchLayout(button.dataset.feedLayout === 'list' ? 'list' : 'visual');
        persist(); closeReadingMenu(true);
        announce(state.feedLayout === 'list' ? 'Компактный список' : 'Визуальная лента');
        return;
      }
      if ((button = target.closest('[data-my-tab]'))) { myTabSelect(button.dataset.myTab, true); return; }
      if (target.closest('[data-open-agenda]')) { myTabSelect('agenda'); navigateView('saved'); return; }
      if ((button = target.closest('[data-agenda-add]'))) {
        const workspace = window.TEEN_WORKSPACE, id = button.dataset.agendaAdd;
        if (workspace) {
          if (workspace.has(id)) { myTabSelect('agenda'); navigateView('saved'); }
          else {
            const hadFocus = document.activeElement === button;
            ensureWorkspaceItem(id); syncAgenda();
            const liveButton = button.isConnected ? button : $$('#view-' + currentView + ' [data-agenda-add]').find(node => node.dataset.agendaAdd === id);
            if (hadFocus && liveButton !== button) focusSafely(liveButton);
            uiMotion.feedback(liveButton);
          }
        }
        return;
      }
      if ((button = target.closest('[data-lab-action]'))) { handleLabAction(button); return; }
      if ((button = target.closest('[data-toggle-video]'))) { event.preventDefault(); toggleVideo(button); return; }
      if ((button = target.closest('[data-save]'))) { event.preventDefault(); toggleSave(button.dataset.save, button); return; }
      if ((button = target.closest('[data-article]'))) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (cardInteractions.ignoreClick(event)) { event.preventDefault(); return; }
        event.preventDefault(); navigateArticle(button.dataset.article, button); return;
      }
      if (target.closest('[data-close-article]')) { event.preventDefault(); requestCloseArticle(); return; }
      if ((button = target.closest('[data-close-dialog]'))) {
        const dialog = button.closest('dialog');
        closeAuxiliary(dialog);
        return;
      }
      if ((button = target.closest('[data-role]'))) { if (Object.prototype.hasOwnProperty.call(ROLES, button.dataset.role)) preferenceDraft.role = button.dataset.role; syncPreferences(); return; }
      if ((button = target.closest('[data-interest]'))) { const topic = button.dataset.interest; if (TOPICS.includes(topic) && topic !== 'all') { if (preferenceDraft.interests.has(topic)) preferenceDraft.interests.delete(topic); else preferenceDraft.interests.add(topic); } syncPreferences(); return; }
      if (target.closest('#apply-preferences')) { applyPreferences(); return; }
      if (target.closest('#reset-preferences')) { resetPreferencesDraft(); return; }
      if (target.closest('[data-open-preferences]')) { openPreferences(); return; }
      if (target.closest('[data-open-search]')) { navigateView('archive', true); return; }
      if (target.closest('[data-open-sources]')) { openAuxiliary(sourcesDialog); return; }
      if (target.closest('[data-toggle-motion]')) { toggleMotion(); return; }
      if (target.closest('[data-reset-archive]')) { clearTimeout(searchTimer); state.archiveSearch = ''; state.archiveTopic = 'all'; state.archiveRegion = 'all'; syncArchiveControls(true); persist(); renderArchive(); focusSafely($('#archive-search')); return; }
      if ((button = target.closest('button[data-view]'))) { event.preventDefault(); navigateView(button.dataset.view); return; }
      cardInteractions.openFromCard(event, navigateArticle);
    });
    document.addEventListener('input', event => {
      if (event.target instanceof Element && event.target.closest('#focus-form')) focusFormDirty = true;
      const input = event.target instanceof Element ? event.target.closest('[data-lab-row][data-lab-property]') : null;
      if (!input) return;
      const host = input.closest('[data-practice-id]');
      const article = host && byId.get(host.dataset.practiceId);
      if (!article || !article.practice) return;
      const current = practiceState(article), row = current.rows.find(r => r.id === input.dataset.labRow);
      if (!row) return;
      row.properties[input.dataset.labProperty] = input.value.slice(0, 100);
      current.checked = false;
      host.querySelectorAll('[aria-invalid]').forEach(node => node.removeAttribute('aria-invalid'));
      host.querySelectorAll('.has-issue').forEach(node => node.classList.remove('has-issue'));
      const result = host.querySelector('.lab-result');
      if (result) result.outerHTML = '<p class="lab-awaiting">Значения изменены. Запустите проверку ещё раз.</p>';
    });
    const focusForm = $('#focus-form');
    if (focusForm) focusForm.addEventListener('submit', event => {
      event.preventDefault();
      saveFocusProfile({ name: $('#focus-name').value, objectType: $('#focus-object').value, stage: $('#focus-stage').value, region: $('#focus-region').value });
    });
    let searchTimer;
    const searchInput = $('#archive-search');
    if (searchInput) searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      archiveInputEdited = true;
      state.archiveSearch = searchInput.value.slice(0, 500);
      // Only result rendering and persistence are delayed; the query is live now.
      searchTimer = setTimeout(() => { persist(); renderArchive(); announce($('#archive-count') ? $('#archive-count').textContent : 'Поиск обновлён'); }, 120);
    });
    const archiveTopic = $('#archive-topic'), archiveRegion = $('#archive-region');
    if (archiveTopic) archiveTopic.addEventListener('change', () => { state.archiveTopic = ARCHIVE_TOPICS.includes(archiveTopic.value) ? archiveTopic.value : 'all'; persist(); renderArchive({ animate: true }); });
    if (archiveRegion) archiveRegion.addEventListener('change', () => { state.archiveRegion = archiveRegion.value; persist(); renderArchive({ animate: true }); });
    [preferencesDialog, sourcesDialog].filter(Boolean).forEach(dialog => {
      dialog.addEventListener('cancel', event => { event.preventDefault(); closeAuxiliary(dialog); });
      dialog.addEventListener('close', syncDialogState);
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeAuxiliary(dialog);
      });
    });
    window.addEventListener('popstate', () => applyRoute());
    window.addEventListener('pageshow', event => { if (event.persisted) applyRoute({force:true, focus:false}); });
    window.addEventListener('hashchange', () => applyRoute());
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && $('#reading-menu[open]') && !topDialog()) { event.preventDefault(); closeReadingMenu(true); return; }
      if (event.key === 'Escape' && currentView === 'lab' && !event.defaultPrevented) { event.preventDefault(); requestCloseLab(); return; }
      if (event.key === 'Escape' && !topDialog() && currentView === 'article' && !event.defaultPrevented) { event.preventDefault(); requestCloseArticle(); return; }
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || topDialog()) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest('input,textarea,select,[contenteditable="true"]')) return;
      event.preventDefault(); navigateView('archive', true);
    });
    document.addEventListener('visibilitychange', () => { reconcileMedia(); scheduleFocusAppend(); });
    let positionFrame = 0;
    let positionCommitTimer = 0;
    document.addEventListener('scroll', () => {
      if (!positionFrame && !restoringRoute) positionFrame = requestAnimationFrame(() => { positionFrame = 0; savePosition(false); });
      if (!restoringRoute) {
        clearTimeout(positionCommitTimer);
        positionCommitTimer = setTimeout(() => savePosition(true), 160);
      }
      scheduleFocusAppend();
    }, { passive: true, capture: true });
    window.addEventListener('pagehide', () => {
      closeFilm();
      practicePortal.dispose();
      clearTimeout(positionCommitTimer);
      savePosition(true);
      mediaRecords.forEach(pauseMedia);
      if (archiveInputEdited && state.archiveSearch !== lastLocalSnapshot.archiveSearch) { clearTimeout(searchTimer); persist(); }
    });
    window.addEventListener('pageshow', () => { if (!observer) measureMedia(); reconcileMedia(); scheduleFocusAppend(); });
    window.addEventListener('resize', scheduleFocusAppend, { passive: true });
    window.addEventListener('resize', () => {
      if (currentView !== 'issue' || restoringRoute) return;
      const position = entryPositions.get(currentEntryKey);
      if (position?.anchor && (position.anchor.width !== window.innerWidth || position.anchor.mobile)) {
        restorePosition(position);
        savePosition(false);
      }
    });
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', () => { syncMotionControls(); reconcileMedia(); });
    if (connection && connection.addEventListener) connection.addEventListener('change', () => { syncMotionControls(); reconcileMedia(); });
    if (!observer) {
      const scheduleMeasurement = () => { if (!fallbackFrame) fallbackFrame = requestAnimationFrame(() => { fallbackFrame = 0; measureMedia(); }); };
      document.addEventListener('scroll', scheduleMeasurement, { passive: true, capture: true });
      window.addEventListener('resize', scheduleMeasurement, { passive: true });
    }
    window.addEventListener('storage', event => {
      if (event.key === FOCUS.KEY) { focusProfile = focusStorage.load().profile; renderPersonal(); return; }
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue);
        state.saved = new Set(stringArray(next.saved));
        state.viewed = new Set(stringArray(next.viewed || next.read));
        if (typeof next.motion === 'boolean' || next.motion === null) {
          if (next.motion === false && state.motion !== false) mediaIntent.forEach(intent => { intent.explicitPlay = false; });
          state.motion = next.motion;
        }
        if (Object.prototype.hasOwnProperty.call(ROLES, next.role)) state.role = next.role;
        if (['visual','list'].includes(next.feedLayout) && next.feedLayout !== state.feedLayout) switchLayout(next.feedLayout);
        state.interests = new Set(stringArray(next.interests).filter(t => TOPICS.includes(t) && t !== 'all'));
        syncBookmarks(); articles.forEach(article => syncViewed(article.id)); renderSaved(); renderPersonal({ updateFeed: false }); syncMotionControls(); reconcileMedia();
      } catch (_) { /* A malformed entry from another tab must not break reading. */ }
    });

    try { history.scrollRestoration = 'manual'; } catch (_) { /* Native restoration remains the fallback. */ }
    if (window.TEEN_WORKSPACE) window.TEEN_WORKSPACE.init({ articles, host: $('#workspace-host'), getArticleUrl: a => new URL(basePrefix + '/article/' + encodeURIComponent(a.id) + '/', CONFIG.siteUrl || 'https://technoparken.ru').href, onOpenArticle: id => navigateArticle(id), onToast: toast, onOpen: () => { myTabSelect('agenda'); navigateView('saved'); }, onChange: syncAgenda });
    const topicSelect = $('#archive-topic');
    if (topicSelect) { ['hvac','electrical','tools','systems'].forEach(key => { const option = document.createElement('option'); option.value = key; option.textContent = topicNames[key] || ({ tools: 'Софт и ТИМ', systems: 'Нормы и системы' }[key]); topicSelect.appendChild(option); }); }
    const rss = $('[data-rss]');
    if (rss) { if (staticMode) rss.href = basePrefix + '/rss.xml'; else rss.hidden = true; }
    syncArchiveControls();
    renderAll();
    const focusAppendObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) scheduleFocusAppend();
    }, { rootMargin: '0px 0px 320px 0px', threshold: 0 }) : null;
    if (focusAppendObserver && $('#focus-sentinel')) focusAppendObserver.observe($('#focus-sentinel'));
    renderCredits();
    syncMotionControls();
    applyRoute({ focus: hashRoute().view === 'article' });
    const updateChromeHeights = () => {
      const bottom = $('.bottom-nav');
      const bottomHeight = bottom && bottom.getBoundingClientRect().height;
      if (bottomHeight > 0) document.documentElement.style.setProperty('--bottom-nav-actual', Math.ceil(bottomHeight) + 'px');
    };
    if (typeof ResizeObserver === 'function') { const chromeObserver = new ResizeObserver(updateChromeHeights); const bottom = $('.bottom-nav'); if (bottom) chromeObserver.observe(bottom); }
    window.addEventListener('resize', updateChromeHeights, { passive: true });
    updateChromeHeights();
    // Useful for focused checks without leaking source text or creating a network API.
    if (window.TEEN_TYPOGRAPHY) window.TEEN_TYPOGRAPHY.start(document);
    window.TEEN_APP = Object.freeze({ version: '12.0', openLab: navigateLab, openArticle: navigateArticle, showView: navigateView, refreshMedia: reconcileMedia });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
