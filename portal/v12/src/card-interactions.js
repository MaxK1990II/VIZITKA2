/* TE EN v9.1 — native media links, independent controls and quiet motion. */
(() => {
  'use strict';
  function create({ reducedMotion }) {
    const selector = '[data-card-article]';
    const controls = 'a,button,input,textarea,select,option,label,summary,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="link"],[role="slider"],[data-no-card-open]';
    let gesture = null;
    let returnCard = null;
    let returnTimer = 0;
    const targetOf = event => event.target instanceof Element ? event.target : null;
    const cardOf = target => target && target.closest(selector);
    const primaryLink = card => card && Array.from(card.querySelectorAll('a[data-article]:not(.media-article-link)')).find(link => link.dataset.article === card.dataset.cardArticle);
    function selectionSnapshot() {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) return null;
      return { anchor: selection.anchorNode, anchorOffset: selection.anchorOffset, focus: selection.focusNode, focusOffset: selection.focusOffset, text: selection.toString() };
    }
    function selectionChanged() {
      const current = selectionSnapshot(), before = gesture && gesture.selection;
      if (!current) return false;
      return !before || current.anchor !== before.anchor || current.anchorOffset !== before.anchorOffset || current.focus !== before.focus || current.focusOffset !== before.focusOffset || current.text !== before.text;
    }
    function independentControl(target, card) {
      const control = target && target.closest(controls);
      return !!(control && !(control.matches('a[data-article]') && control.dataset.article === card.dataset.cardArticle));
    }
    function clearPress() {
      if (gesture && gesture.card) gesture.card.classList.remove('is-card-pressed');
    }
    function cancelGesture() {
      if (!gesture) return;
      gesture.cancelled = true;
      clearPress();
    }
    document.addEventListener('pointerdown', event => {
      clearPress();
      gesture = null;
      const target = targetOf(event), card = cardOf(target);
      if (!card || event.button !== 0 || event.isPrimary === false || independentControl(target, card)) return;
      gesture = { card, pointerId: event.pointerId, type: event.pointerType, x: event.clientX, y: event.clientY, started: performance.now(), ended: 0, cancelled: false, selection: selectionSnapshot() };
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) card.classList.add('is-card-pressed');
    }, { passive: true });
    document.addEventListener('pointermove', event => {
      if (!gesture || gesture.ended || gesture.pointerId !== event.pointerId) return;
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10) cancelGesture();
    }, { passive: true });
    document.addEventListener('pointerup', event => {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      gesture.ended = performance.now();
      if (gesture.type !== 'mouse' && gesture.ended - gesture.started > 600) gesture.cancelled = true;
      clearPress();
    }, { passive: true });
    document.addEventListener('pointercancel', cancelGesture, { passive: true });
    document.addEventListener('dragstart', cancelGesture);
    document.addEventListener('scroll', () => { if (gesture && !gesture.ended) cancelGesture(); }, { passive: true, capture: true });
    window.addEventListener('blur', () => { clearPress(); gesture = null; });

    function selectedTextIn(card) {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) return false;
      for (let index = 0; index < selection.rangeCount; index++) {
        try { if (selection.getRangeAt(index).intersectsNode(card)) return true; } catch (_) { /* Detached range. */ }
      }
      return false;
    }
    function ignoreClick(event) {
      // Enter and assistive activation must not be blocked by an old pointer gesture.
      if (event.detail === 0) return false;
      const card = cardOf(targetOf(event));
      if (!card) return false;
      // An existing selection can survive a click on an image. Only a selection
      // made by this gesture may suppress the new reading action.
      if (selectedTextIn(card) && (!gesture || gesture.card !== card || selectionChanged())) return true;
      return !!(gesture && gesture.card === card && gesture.cancelled && performance.now() - (gesture.ended || gesture.started) < 1000);
    }
    function openFromCard(event, openArticle) {
      const target = targetOf(event), card = cardOf(target);
      if (!card || event.defaultPrevented || event.button !== 0 || target.closest(controls)) return;
      if (ignoreClick(event)) { event.preventDefault(); return; }
      const link = primaryLink(card);
      if (!link) return;
      event.preventDefault();
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        // Delegate modifier behavior to the real URL; do not enter the local reader.
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: event.detail, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey, altKey: event.altKey }));
      } else openArticle(link.dataset.article, link);
    }
    document.addEventListener('auxclick', event => {
      const target = targetOf(event), card = cardOf(target);
      if (!card || event.button !== 1 || event.defaultPrevented || target.closest(controls) || selectedTextIn(card)) return;
      const link = primaryLink(card);
      if (!link) return;
      event.preventDefault();
      window.open(link.href, '_blank', 'noopener');
    });
    function resetMotion() {
      clearTimeout(returnTimer);
      if (returnCard) returnCard.classList.remove('is-card-returning');
      returnCard = null;
    }
    function markReturn(link) {
      resetMotion();
      const card = cardOf(link);
      if (!card || reducedMotion.matches) return;
      returnCard = card;
      card.classList.add('is-card-returning');
      returnTimer = setTimeout(() => { card.classList.remove('is-card-returning'); returnCard = null; }, 540);
    }
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', resetMotion);
    return Object.freeze({ ignoreClick, openFromCard, markReturn, resetMotion });
  }
  window.TEEN_CARDS = Object.freeze({ create });
})();
