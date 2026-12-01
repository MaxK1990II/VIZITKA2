/* TE EN v10 — motion explains state; it never owns navigation or stored data. */
(function (root) {
  'use strict';
  const EASE = 'cubic-bezier(.22,.8,.2,1)';
  const PRESETS = Object.freeze({
    page: { opacity: .65, distance: 4, duration: 180 },
    article: { opacity: .55, distance: 6, duration: 210 },
    menu: { opacity: .65, distance: -4, duration: 160 },
    results: { opacity: .72, distance: 0, duration: 150 },
    append: { opacity: .6, distance: 4, duration: 180 }
  });

  function create({ reducedMotion = { matches: false }, environment = root } = {}) {
    const doc = environment.document;
    const running = new Map();
    const pending = new Set();
    const notices = new WeakMap();
    let appendObserver = null;
    const usable = node => !!(node && node.isConnected && !doc.hidden && node.getClientRects().length);

    function stop(node, settle = false) {
      const record = running.get(node);
      if (!record) return;
      running.delete(node);
      record.animation.onfinish = null;
      record.animation.oncancel = null;
      record.animation.cancel();
      if (settle && record.done) record.done();
    }
    function play(node, keyframes, options, done) {
      stop(node);
      if (!usable(node) || reducedMotion.matches || typeof node.animate !== 'function') {
        if (done) done();
        return null;
      }
      let animation;
      try { animation = node.animate(keyframes, { easing: EASE, fill: 'none', ...options }); }
      catch (_) { if (done) done(); return null; }
      const record = { animation, done };
      running.set(node, record);
      const finish = () => {
        if (running.get(node) !== record) return;
        running.delete(node);
        animation.onfinish = null;
        animation.oncancel = null;
        if (done) done();
      };
      animation.onfinish = finish;
      animation.oncancel = finish;
      return animation;
    }
    function reveal(node, kind = 'page', delay = 0) {
      const spec = PRESETS[kind] || PRESETS.page;
      const from = { opacity: spec.opacity }, to = { opacity: 1 };
      if (spec.distance) {
        from.transform = 'translateY(' + spec.distance + 'px)';
        to.transform = 'translateY(0)';
      }
      const stagger = Math.min(Math.max(delay, 0), 45);
      return play(node, [from, to], { duration: spec.duration, delay: stagger, fill: stagger ? 'backwards' : 'none' });
    }
    function feedback(control) {
      if (!usable(control)) return;
      const icon = control.querySelector('.icon');
      // A replaced or removed control is already represented by its new state.
      if (!icon) return;
      play(icon, [{ opacity: .55, transform: 'scale(.78)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 170 });
    }
    function cancelWithin(parent) {
      if (!parent) return;
      Array.from(running.keys()).forEach(node => { if (parent === node || parent.contains(node)) stop(node); });
      Array.from(pending).forEach(node => {
        if (parent === node || parent.contains(node)) {
          pending.delete(node);
          if (appendObserver) appendObserver.unobserve(node);
        }
      });
    }
    function observeAppended(nodes) {
      if (reducedMotion.matches || doc.hidden) return;
      const fresh = Array.from(nodes || []).filter(node => node && node.isConnected);
      if (typeof environment.IntersectionObserver !== 'function') {
        fresh.filter(node => {
          const bounds = node.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < environment.innerHeight;
        }).slice(0, 5).forEach((node, index) => reveal(node, 'append', index * 15));
        return;
      }
      if (!appendObserver) appendObserver = new environment.IntersectionObserver(entries => {
        let index = 0;
        entries.forEach(entry => {
          if (!entry.isIntersecting || !pending.has(entry.target)) return;
          pending.delete(entry.target);
          appendObserver.unobserve(entry.target);
          if (usable(entry.target)) reveal(entry.target, 'append', index++ * 15);
        });
      }, { threshold: .06, rootMargin: '0px 0px -12px 0px' });
      fresh.forEach(node => { if (!pending.has(node)) { pending.add(node); appendObserver.observe(node); } });
    }
    function notify(node, message) {
      if (!node) return;
      const state = notices.get(node) || { token: 0, timer: 0, phase: 'hidden' };
      notices.set(node, state);
      environment.clearTimeout(state.timer);
      const token = ++state.token;
      const visible = !node.hidden;
      const leaving = state.phase === 'leaving';
      const opacity = visible && leaving && environment.getComputedStyle ? environment.getComputedStyle(node).opacity : 0;
      state.phase = 'visible';
      node.textContent = message;
      node.hidden = false;
      node.classList.add('is-visible');
      if (!visible || leaving) {
        play(node, [{ opacity, transform: 'translate(-50%, ' + (visible ? 0 : 6) + 'px)' }, { opacity: 1, transform: 'translate(-50%, 0px)' }], { duration: 160 });
      }
      state.timer = environment.setTimeout(() => {
        if (state.token !== token) return;
        state.phase = 'leaving';
        play(node, [{ opacity: 1, transform: 'translate(-50%, 0px)' }, { opacity: 0, transform: 'translate(-50%, 4px)' }], { duration: 130 }, () => {
          // A late completion from an earlier message cannot hide a newer one.
          if (state.token !== token || state.phase !== 'leaving') return;
          node.hidden = true;
          node.classList.remove('is-visible');
          state.phase = 'hidden';
        });
      }, 3200);
    }
    function stopAll() {
      Array.from(running.keys()).forEach(node => stop(node, true));
      if (appendObserver) appendObserver.disconnect();
      pending.clear();
    }
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', stopAll);
    if (doc.addEventListener) doc.addEventListener('visibilitychange', () => { if (doc.hidden) stopAll(); });
    if (environment.addEventListener) environment.addEventListener('beforeprint', stopAll);
    return Object.freeze({ reveal, feedback, observeAppended, cancelWithin, notify, stopAll });
  }
  const api = Object.freeze({ create });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TEEN_MOTION = api;
})(typeof window !== 'undefined' ? window : globalThis);
