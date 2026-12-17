/* Behaviour of the OEG website (no dependency, works without it: every feature is an enhancement).
 *  - [data-nav-toggle]          opens/closes the element named by aria-controls (mobile menu); Escape closes it
 *  - [data-filter]              text filter for the list named by the attribute (items: [data-filter-item]);
 *    [data-facet="name"] selects filter by item[data-name]; [data-filter-count] shows the number of matches
 *  - [data-deadline]            offers whose deadline has passed since the page was built are marked closed and
 *                               hidden from "open" lists ([data-open-list]); [data-none-open] is shown when none remains
 *  - [data-dialog]              opens the <dialog> with that id; [data-dialog-close] closes it
 */
(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.add('js');

  // mobile navigation
  doc.querySelectorAll('[data-nav-toggle]').forEach(function (btn) {
    var target = doc.getElementById(btn.getAttribute('aria-controls'));
    if (!target) return;
    var set = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      target.classList.toggle('is-open', open);
      doc.body.classList.toggle('nav-open', open);
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    target.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  });

  // list filters
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  doc.querySelectorAll('[data-filter]').forEach(function (input) {
    var list = doc.getElementById(input.getAttribute('data-filter'));
    if (!list) return;
    var form = input.closest('form') || input.parentElement;
    var facets = form ? form.querySelectorAll('[data-facet]') : [];
    var count = form ? form.querySelector('[data-filter-count]') : null;
    var empty = list.parentElement.querySelector('[data-filter-empty]');
    var items = Array.prototype.slice.call(list.querySelectorAll('[data-filter-item]'));
    items.forEach(function (it) { it._text = norm(it.getAttribute('data-search') || it.textContent); });
    var run = function () {
      var words = norm(input.value).split(/\s+/).filter(Boolean);
      var shown = 0;
      var idle = list.hasAttribute('data-search-only') && !words.length && !Array.prototype.some.call(facets, function (f) { return f.value; });
      list.hidden = idle;
      if (idle) {
        items.forEach(function (it) { it.hidden = true; });
        if (count) count.textContent = '';
        if (empty) empty.hidden = true;
        return;
      }
      items.forEach(function (it) {
        var ok = words.every(function (w) { return it._text.indexOf(w) !== -1; });
        Array.prototype.forEach.call(facets, function (f) { if (ok && f.value) ok = it.getAttribute('data-' + f.getAttribute('data-facet')) === f.value; });
        it.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = (count.getAttribute('data-template') || '{n}').replace('{n}', shown);
      if (empty) empty.hidden = shown !== 0;
      // groups whose items are all hidden
      list.querySelectorAll('[data-filter-group]').forEach(function (g) { g.hidden = !g.querySelector('[data-filter-item]:not([hidden])'); });
    };
    input.addEventListener('input', run);
    Array.prototype.forEach.call(facets, function (f) { f.addEventListener('change', run); });
    if (form && form.tagName === 'FORM') form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  });

  // offers: re-check deadlines against today's date in Madrid (the page may have been built days ago)
  var today;
  try { today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { today = new Date().toISOString().slice(0, 10); }
  doc.querySelectorAll('[data-deadline]').forEach(function (el) {
    var last = el.getAttribute('data-deadline');
    if (last && last < today && el.getAttribute('data-status') !== 'open') {
      el.setAttribute('data-expired', '');
      if (el.closest('[data-open-list]')) el.hidden = true;
      el.querySelectorAll('[data-open-label]').forEach(function (l) { l.textContent = l.getAttribute('data-closed-text') || l.textContent; });
    }
  });
  doc.querySelectorAll('[data-open-list]').forEach(function (list) {
    if (!list.querySelector('[data-deadline]:not([hidden])')) {
      list.hidden = true;
      var none = doc.querySelector(list.getAttribute('data-open-list') || '[data-none-open]');
      if (none) none.hidden = false;
    }
  });

  // dialogs (overlays of the one-page designs)
  doc.querySelectorAll('[data-dialog]').forEach(function (btn) {
    var d = doc.getElementById(btn.getAttribute('data-dialog'));
    if (!d || typeof d.showModal !== 'function') return;
    btn.addEventListener('click', function (e) { e.preventDefault(); d.showModal(); });
  });
  doc.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-dialog-close]')) d.close(); });
  });
})();
