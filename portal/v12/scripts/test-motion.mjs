import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { create } = require('../src/motion.js');

class Events {
  listeners = new Map();
  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(callback);
  }
  emit(type) { for (const callback of this.listeners.get(type) || []) callback({ type }); }
}

class FakeNode {
  constructor({ hidden = false, animation = true, top = 100, bottom = 220 } = {}) {
    this.hidden = hidden;
    this.isConnected = true;
    this.textContent = '';
    this.parent = null;
    this.children = [];
    this.style = { opacity: '', transform: '' };
    this.bounds = { top, bottom };
    this.animations = [];
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      contains: name => classes.has(name)
    };
    if (!animation) this.animate = undefined;
  }
  append(child) { child.parent = this; this.children.push(child); return child; }
  contains(node) { return this === node || this.children.some(child => child.contains(node)); }
  querySelector(selector) {
    const name = selector.slice(1);
    for (const child of this.children) {
      if (child.classList.contains(name)) return child;
      const match = child.querySelector(selector);
      if (match) return match;
    }
    return null;
  }
  getClientRects() {
    for (let node = this; node; node = node.parent) if (node.hidden || !node.isConnected) return [];
    return [this.bounds];
  }
  getBoundingClientRect() { return this.bounds; }
  animate(keyframes, options) {
    const animation = {
      keyframes, options, cancelled: false, onfinish: null, oncancel: null,
      cancel() { this.cancelled = true; this.oncancel?.(); },
      finish() { this.onfinish?.(); }
    };
    this.animations.push(animation);
    return animation;
  }
}

function setup({ reduced = false, observer = true } = {}) {
  const environment = new Events();
  environment.document = Object.assign(new Events(), { hidden: false });
  environment.innerHeight = 800;
  environment.getComputedStyle = node => ({ opacity: node.mockOpacity ?? (node.hidden ? '0' : '1') });
  const reducedMotion = Object.assign(new Events(), {
    matches: reduced,
    set(value) { this.matches = value; this.emit('change'); }
  });
  let now = 0, sequence = 0;
  const timers = new Map();
  environment.setTimeout = (callback, delay) => {
    const id = ++sequence;
    timers.set(id, { callback, at: now + delay });
    return id;
  };
  environment.clearTimeout = id => timers.delete(id);
  const tick = milliseconds => {
    const end = now + milliseconds;
    while (true) {
      const next = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      const [id, timer] = next;
      timers.delete(id);
      now = timer.at;
      timer.callback();
    }
    now = end;
  };
  const observers = [];
  if (observer) environment.IntersectionObserver = class {
    observed = new Set();
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe(node) { this.observed.add(node); }
    unobserve(node) { this.observed.delete(node); }
    disconnect() { this.observed.clear(); }
    // Delivery may already be queued when unobserve/disconnect is called.
    deliver(...nodes) { this.callback(nodes.map(target => ({ target, isIntersecting: true }))); }
  };
  return { motion: create({ reducedMotion, environment }), environment, reducedMotion, observers, tick };
}

test('a new notice during exit survives a queued completion from the old notice', () => {
  const { motion, tick } = setup();
  const toast = new FakeNode({ hidden: true });
  motion.notify(toast, 'First');
  toast.animations[0].finish();
  tick(3200);
  const oldExit = toast.animations.at(-1);
  const queuedOldFinish = oldExit.onfinish;
  toast.mockOpacity = '.4';

  motion.notify(toast, 'Second');
  assert.equal(oldExit.cancelled, true);
  queuedOldFinish();
  assert.equal(toast.hidden, false);
  assert.equal(toast.textContent, 'Second');
  assert.equal(toast.classList.contains('is-visible'), true);

  toast.animations.at(-1).finish();
  tick(3199);
  assert.equal(toast.hidden, false);
  tick(1);
  assert.equal(toast.hidden, false, 'the current exit remains visible until it finishes');
  toast.animations.at(-1).finish();
  assert.equal(toast.hidden, true);
  assert.equal(toast.classList.contains('is-visible'), false);
});

test('updating a visible notice resets its lifetime instead of letting the old timer hide it', () => {
  const { motion, tick } = setup();
  const toast = new FakeNode({ hidden: true });
  motion.notify(toast, 'First');
  toast.animations[0].finish();
  tick(3000);
  motion.notify(toast, 'Second');
  tick(200);
  assert.equal(toast.hidden, false);
  assert.equal(toast.animations.length, 1, 'replacing a visible message does not replay the entrance');
  tick(3000);
  toast.animations.at(-1).finish();
  assert.equal(toast.hidden, true);
});

test('a repeated button action cancels the old icon animation and ignores its late completion', () => {
  const { motion } = setup();
  const button = new FakeNode();
  const icon = button.append(new FakeNode());
  icon.classList.add('icon');
  motion.feedback(button);
  const first = icon.animations[0], queuedFinish = first.onfinish;
  motion.feedback(button);
  const second = icon.animations[1];
  assert.equal(first.cancelled, true);
  queuedFinish();
  motion.cancelWithin(button);
  assert.equal(second.cancelled, true, 'a stale finish must not remove the newer animation from cancellation tracking');
  assert.equal(icon.style.opacity, '');
  assert.equal(icon.style.transform, '');
});

test('reduced motion skips WAAPI while a notice still appears and expires', () => {
  const { motion, tick } = setup({ reduced: true });
  const toast = new FakeNode({ hidden: true });
  const panel = new FakeNode();
  motion.reveal(panel);
  motion.notify(toast, 'Saved');
  assert.equal(toast.hidden, false);
  assert.equal(toast.textContent, 'Saved');
  assert.equal(toast.animations.length + panel.animations.length, 0);
  tick(3199);
  assert.equal(toast.hidden, false);
  tick(1);
  assert.equal(toast.hidden, true);
});

test('enabling reduced motion during an exit settles its final hidden state', () => {
  const { motion, tick, reducedMotion } = setup();
  const toast = new FakeNode({ hidden: true });
  motion.notify(toast, 'Saved');
  toast.animations[0].finish();
  tick(3200);
  const exit = toast.animations.at(-1), queuedFinish = exit.onfinish;
  reducedMotion.set(true);
  assert.equal(exit.cancelled, true);
  assert.equal(toast.hidden, true);
  assert.equal(toast.classList.contains('is-visible'), false);
  queuedFinish();
  assert.equal(toast.hidden, true);
});

test('cancelWithin cancels only its own subtree and leaves a neighbouring notice operational', () => {
  const { motion, tick } = setup();
  const page = new FakeNode(), child = page.append(new FakeNode());
  const toast = new FakeNode({ hidden: true });
  motion.reveal(page);
  motion.reveal(child);
  motion.notify(toast, 'Saved');
  const noticeEntrance = toast.animations[0];
  motion.cancelWithin(page);
  assert.equal(page.animations[0].cancelled, true);
  assert.equal(child.animations[0].cancelled, true);
  assert.equal(noticeEntrance.cancelled, false);
  assert.equal(toast.hidden, false);
  noticeEntrance.finish();
  tick(3200);
  toast.animations.at(-1).finish();
  assert.equal(toast.hidden, true);
});

test('appended cards remain visible before observation and cancelled pending cards never revive', () => {
  const { motion, observers } = setup();
  const page = new FakeNode(), cancelled = page.append(new FakeNode());
  const visible = new FakeNode();
  motion.observeAppended([cancelled, visible]);
  const observer = observers[0];
  for (const node of [cancelled, visible]) {
    assert.equal(node.hidden, false);
    assert.equal(node.style.opacity, '');
    assert.equal(node.style.transform, '');
    assert.equal(node.animations.length, 0);
  }
  motion.cancelWithin(page);
  assert.equal(observer.observed.has(cancelled), false);
  observer.deliver(cancelled, visible);
  assert.equal(cancelled.animations.length, 0);
  assert.equal(visible.animations.length, 1);
  observer.deliver(visible);
  assert.equal(visible.animations.length, 1, 'each pending entrance is consumed once');
  assert.equal(visible.animations[0].options.fill, 'none');
});

test('stopAll prevents already queued observer delivery from starting a new animation', () => {
  const { motion, observers } = setup();
  const card = new FakeNode();
  motion.observeAppended([card]);
  motion.stopAll();
  assert.equal(observers[0].observed.size, 0);
  observers[0].deliver(card);
  assert.equal(card.animations.length, 0);
  assert.equal(card.hidden, false);
});

test('a browser without Element.animate can still show and dismiss feedback', () => {
  const { motion, tick } = setup({ observer: false });
  const toast = new FakeNode({ hidden: true, animation: false });
  const card = new FakeNode({ animation: false });
  assert.doesNotThrow(() => {
    motion.reveal(card);
    motion.observeAppended([card]);
    motion.notify(toast, 'Saved');
  });
  assert.equal(toast.hidden, false);
  assert.equal(card.hidden, false);
  tick(3200);
  assert.equal(toast.hidden, true);
  assert.equal(card.style.opacity, '');
});

test('an animate implementation that throws cannot prevent a notice from expiring', () => {
  const { motion, tick } = setup();
  const toast = new FakeNode({ hidden: true });
  toast.animate = () => { throw new Error('Animation unavailable'); };
  assert.doesNotThrow(() => motion.notify(toast, 'Saved'));
  assert.equal(toast.hidden, false);
  assert.doesNotThrow(() => tick(3200));
  assert.equal(toast.hidden, true);
});

test('without an observer only visible appended cards animate and no card is hidden', () => {
  const { motion } = setup({ observer: false });
  const visible = new FakeNode({ top: 120, bottom: 280 });
  const below = new FakeNode({ top: 900, bottom: 1080 });
  motion.observeAppended([visible, below]);
  assert.equal(visible.animations.length, 1);
  assert.equal(below.animations.length, 0);
  assert.equal(visible.hidden || below.hidden, false);
});

test('hiding the document cancels pending reveals and settles an outgoing notice', () => {
  const { motion, environment, observers, tick } = setup();
  const card = new FakeNode(), toast = new FakeNode({ hidden: true });
  motion.observeAppended([card]);
  motion.notify(toast, 'Saved');
  toast.animations[0].finish();
  tick(3200);
  environment.document.hidden = true;
  environment.document.emit('visibilitychange');
  assert.equal(toast.hidden, true);
  observers[0].deliver(card);
  assert.equal(card.animations.length, 0);
});
