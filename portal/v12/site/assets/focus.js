/* TE EN: transparent editorial ranking, with no network or inferred personal data. */
(function (root) {
  'use strict';
  const KEY = 'teen-focus-v1';
  const OBJECTS = { all: 'Любой объект', industrial: 'Промышленный объект', civil: 'Жилой или общественный', infrastructure: 'Инфраструктура и сети' };
  const STAGES = { all: 'Любой этап', concept: 'Исходные данные', design: 'Проектная документация', working: 'Рабочая документация', construction: 'Строительство' };
  const REGIONS = { all: 'Без привязки к региону', nn: 'Нижегородская область', russia: 'Другой регион России' };
  const TOPICS = { construction: 'Строительство', water: 'Водоснабжение', norms: 'Нормы', region: 'Регион', tim: 'ТИМ', software: 'Софт и ИИ', hvac: 'ОВиК', electrical: 'Электрика' };
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  function cleanProfile(raw) {
    const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return { version: 1, name: typeof value.name === 'string' ? value.name.trim().slice(0, 160) : '',
      objectType: own(OBJECTS, value.objectType) ? value.objectType : 'all',
      stage: own(STAGES, value.stage) ? value.stage : 'all',
      region: own(REGIONS, value.region) ? value.region : 'all' };
  }
  function configured(profile, reader = {}) {
    const p = cleanProfile(profile);
    return !!(p.name || p.objectType !== 'all' || p.stage !== 'all' || p.region !== 'all' || (reader.role && reader.role !== 'general') || Array.from(reader.interests || []).length);
  }
  function describe(profile) {
    const p = cleanProfile(profile);
    return [p.name, p.objectType !== 'all' ? OBJECTS[p.objectType] : '', p.stage !== 'all' ? STAGES[p.stage] : '', p.region !== 'all' ? REGIONS[p.region] : ''].filter(Boolean);
  }
  function assess(article, guide, profile, reader = {}) {
    const p = cleanProfile(profile), g = guide || {}, reasons = [], interests = new Set(reader.interests || []);
    let score = 0, matches = 0;
    const local = article.region === 'Нижегородская область';
    const editorialTopics = [...new Set([article.topic, ...(Array.isArray(g.topics) ? g.topics : [])])];
    const matchedTopic = editorialTopics.find(topic => interests.has(topic) && topic !== 'region');
    const regionalInterest = local && interests.has('region');
    const roleTopic = reader.role === 'hvac' && editorialTopics.includes('hvac');
    const topicMatches = !!matchedTopic || regionalInterest || roleTopic;
    if (matchedTopic) { score += 20; matches++; reasons.push('Ваша тема: ' + TOPICS[matchedTopic]); }
    else if (regionalInterest) { score += 20; matches++; reasons.push('Ваш интерес: Нижегородская область'); }
    else if (roleTopic) { score += 16; matches++; reasons.push('Направление вашей роли: ОВиК'); }
    if (reader.role && reader.role !== 'general' && Array.isArray(article.roles) && article.roles.includes(reader.role)) {
      score += 3;
      if (!topicMatches) reasons.push(reader.role === 'hvac' ? (roleTopic ? 'Для инженера ОВиК' : 'Смежная инженерная практика') : reader.role === 'pm' ? 'Для руководителя проекта' : 'Для инженерной работы');
      matches++;
    }
    else if (reader.role === 'hvac' && Array.isArray(article.roles) && article.roles.includes('engineer')) score += 1;
    if (p.region === 'nn' && local) { score += 5; matches++; if (!regionalInterest) reasons.push('Документ по вашему региону'); }
    if (p.region === 'russia' && local) score -= 10;
    if (p.objectType !== 'all' && Array.isArray(g.objectTypes)) {
      if (!g.objectTypes.includes(p.objectType)) score -= 7;
      else if (g.objectTypes.length < 3) { score += 3; matches++; reasons.push(OBJECTS[p.objectType]); }
    }
    if (p.stage !== 'all' && Array.isArray(g.stages)) {
      if (!g.stages.includes(p.stage)) score -= 4;
      else if (g.stages.length < 4) { score += 3; matches++; reasons.push('Этап: ' + STAGES[p.stage].toLocaleLowerCase('ru')); }
    }
    if (article.inIssue) score += 2;
    // A project name never affects matching. It is only a private label.
    if (!reasons.length) reasons.push(article.inIssue ? 'Выбор редакции' : 'Из каталога материалов');
    return { score, matches, reasons: reasons.slice(0, 2), scope: typeof g.why === 'string' ? g.why : String(article.appliesTo || '') };
  }
  function rank(articles, guides, profile, reader = {}) {
    return articles.map((article, index) => ({ article, index, ...assess(article, guides && guides[article.id], profile, reader) }))
      .sort((a, b) => b.score - a.score || Number(b.article.inIssue) - Number(a.article.inIssue) || String(b.article.publishedAtISO || '').localeCompare(String(a.article.publishedAtISO || '')) || a.index - b.index);
  }
  function select(ranked, filter = 'all', viewed = [], workIds = [], limit = 5) {
    const seen = new Set(viewed), working = new Set(workIds);
    const filtered = ranked.filter(item => filter === 'unopened' ? !seen.has(item.article.id) : filter === 'work' ? working.has(item.article.id) : true);
    return { items: filtered.slice(0, limit), total: filtered.length };
  }
  function storageAdapter(storage) {
    return {
      load() { try { const raw = storage.getItem(KEY); return { ok: true, profile: cleanProfile(raw ? JSON.parse(raw) : {}) }; } catch (_) { return { ok: false, profile: cleanProfile({}) }; } },
      save(profile) { try { storage.setItem(KEY, JSON.stringify(cleanProfile(profile))); return { ok: true }; } catch (_) { return { ok: false }; } }
    };
  }
  const api = { KEY, OBJECTS, STAGES, REGIONS, TOPICS, cleanProfile, configured, describe, assess, rank, select, storageAdapter };
  root.TEEN_FOCUS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
