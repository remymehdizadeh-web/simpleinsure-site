(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const main = document.getElementById('main');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let observer = null;
  let frame = 0;
  let compact = header?.classList.contains('v7-compact') || false;

  function paintHeader() {
    frame = 0;

    if (!header) return;

    const next = !reduced.matches && window.scrollY > 32;

    if (next !== compact) {
      compact = next;
      header.classList.toggle('v7-compact', next);
    }
  }

  function scheduleHeader() {
    if (!frame && !reduced.matches) {
      frame = window.requestAnimationFrame(paintHeader);
    }
  }

  function configureMotion() {
    observer?.disconnect();
    observer = null;

    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    window.removeEventListener('scroll', scheduleHeader);
    root.classList.remove('v7-motion');

    paintHeader();

    if (reduced.matches) return;

    if (header) {
      window.addEventListener('scroll', scheduleHeader, { passive: true });
    }

    if (!main || !('IntersectionObserver' in window)) return;

    const candidates = main.querySelectorAll(
      '[data-v7], [data-v7-seq] > *, [data-s4]'
    );

    if (!candidates.length) return;

    const approaching = new WeakSet();
    let count = 0;

    const current = new IntersectionObserver((entries, instance) => {
      if (instance !== observer || reduced.matches) return;

      for (const entry of entries) {
        const element = entry.target;

        if (!entry.isIntersecting) {
          const bottom = entry.rootBounds?.bottom ?? window.innerHeight;

          if (entry.boundingClientRect.top >= bottom) {
            approaching.add(element);
          } else if (entry.boundingClientRect.bottom <= 0) {
            instance.unobserve(element);
          }

          continue;
        }

        instance.unobserve(element);

        // Never replay an entrance on content visible at initialization.
        if (!approaching.has(element)) continue;

        // Fast scrolls and anchor jumps should show the final state immediately.
        if (entry.boundingClientRect.top < window.innerHeight * 0.35) continue;
        if (element.matches(':focus, :focus-within')) continue;

        element.classList.add('v7-in');
      }
    }, {
      rootMargin: '0px 0px 36px 0px',
      threshold: 0
    });

    observer = current;

    for (const element of candidates) {
      if (element.classList.contains('v7-in')) continue;

      // The form subsystem owns all forms, steps, fields and their containers.
      if (element.closest(
        'form, .s4-form, .v7-entry, .s4-work, #check, [hidden], ' +
        '.v7-cover, .v7-lp, .s4-hero, .s4-tabs, details'
      )) continue;

      if (element.querySelector('form')) continue;

      // Avoid animating both a parent reveal and its nested reveal.
      const parent = element.parentElement;

      if (parent?.closest('[data-v7], [data-s4]') &&
          !parent.matches('[data-v7-seq]')) continue;

      current.observe(element);
      count++;
    }

    if (count) {
      root.classList.add('v7-motion');
    } else {
      current.disconnect();
      observer = null;
    }
  }

  window.addEventListener('pageshow', paintHeader);

  if (reduced.addEventListener) {
    reduced.addEventListener('change', configureMotion);
  } else {
    reduced.addListener(configureMotion);
  }

  configureMotion();
})();
