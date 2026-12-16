/* r9: content below the hero fades and rises into view once, staggered. Visible without JS. */
(function () {
  'use strict';
  var root = document.documentElement;
  var main = document.getElementById('main');
  if (!main || !('IntersectionObserver' in window)) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  var hero = null;
  for (var i = 0; i < main.children.length; i++) {
    var c = main.children[i];
    if (c.getBoundingClientRect().height > 80) { hero = c; break; }
  }
  var heroBottom = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 0;

  var skip = 'form, .s4-form, .v7-entry, .s4-work, script, style, noscript, [hidden], dialog, .r9-dialog';
  var targets = [];
  var nodes = main.querySelectorAll('section, [data-si-reading] > div');
  for (var j = 0; j < nodes.length; j++) {
    var el = nodes[j];
    if (el === hero || (hero && hero.contains(el))) continue;
    if (el.getBoundingClientRect().top + window.scrollY < heroBottom - 4) continue;
    if (el.parentElement.closest('section') && el.parentElement.closest('section') !== hero) continue;
    if (el.matches(skip) || el.querySelector('form')) {
      var kids = el.querySelectorAll(':scope > *');
      var any = false;
      for (var q = 0; q < kids.length; q++) {
        if (!kids[q].matches(skip) && !kids[q].querySelector('form') && kids[q].getBoundingClientRect().height > 20) {
          targets.push(kids[q]); any = true;
        }
      }
      if (any) continue;
      if (el.querySelector('form')) continue;
    }
    targets.push(el);
  }
  if (!targets.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('r9-rise-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  targets.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return; // already on screen: leave as is
    var kids = [];
    for (var k = 0; k < el.children.length; k++) {
      var ch = el.children[k];
      if (ch.matches(skip) || ch.querySelector('form')) continue;
      kids.push(ch);
    }
    if (kids.length > 1 && kids.length <= 8 && !el.matches('figure')) {
      kids.forEach(function (ch, n) {
        ch.classList.add('r9-rise-kid');
        ch.style.setProperty('--r9-rise-delay', Math.min(n, 6) * 80 + 'ms');
      });
      el.classList.add('r9-rise-group');
    } else {
      el.classList.add('r9-rise');
    }
    io.observe(el);
  });

  if (reduced.addEventListener) reduced.addEventListener('change', function () {
    if (reduced.matches) {
      io.disconnect();
      document.querySelectorAll('.r9-rise,.r9-rise-group').forEach(function (e) { e.classList.add('r9-rise-in'); });
    }
  });
})();
