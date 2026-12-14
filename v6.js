(() => {
  'use strict';

  const root = document.documentElement;
  const home = document.querySelector('#main.s6-home');
  const photo = home?.querySelector('.s6-float');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const small = window.matchMedia('(max-width: 640px)');
  const supportsObserver = 'IntersectionObserver' in window;

  let frame = 0;
  let compact = null;
  let photoVisible = Boolean(photo);
  let offset = -1;
  let observer;

  function paint() {
    frame = 0;

    const y = Math.max(0, window.scrollY);
    const next = y > 24;

    if (compact !== next) {
      compact = next;
      root.classList.toggle('s6-compact', next);
    }

    if (!photo || !photoVisible || motion.matches) return;

    const limit = small.matches ? 12 : 18;
    const value = Math.round(Math.min(limit, y * 0.035) * 10) / 10;

    if (value !== offset) {
      offset = value;
      photo.style.transform = `translate3d(0,${value}px,0)`;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  /*
   * The final value remains in the document.
   * Only the decorative, absolutely positioned reel is added.
   */
  function prepareCounter(element) {
    const digit = element.querySelector('[data-s6-from]');
    if (!digit || digit.classList.contains('s6-ready')) return;

    const wheel = digit.firstElementChild;
    if (!wheel) return;

    const from = Number(digit.dataset.s6From);
    const to = Number(wheel.textContent);

    if (!Number.isInteger(from) || !Number.isInteger(to) ||
        from < 0 || to > 9 || to <= from) return;

    const reel = document.createElement('span');
    const numbers = [];

    for (let n = from; n < to; n++) numbers.push(n);

    reel.setAttribute('aria-hidden', 'true');
    reel.textContent = numbers.join('\n');
    wheel.prepend(reel);
    digit.style.setProperty('--s6-travel', `${numbers.length * 100}%`);
    digit.classList.add('s6-ready');
  }

  function observe() {
    observer?.disconnect();

    if (photo) {
      photo.style.removeProperty('transform');
      offset = -1;
      photoVisible = true;
    }

    if (!home || motion.matches || !supportsObserver) {
      schedule();
      return;
    }

    const portrait = photo?.parentElement;

    observer = new IntersectionObserver((entries, current) => {
      for (const entry of entries) {
        const el = entry.target;

        if (el === portrait) {
          photoVisible = entry.isIntersecting;
          if (photoVisible) schedule();
          continue;
        }

        if (!entry.isIntersecting) continue;

        current.unobserve(el);

        if (el.classList.contains('s6-stat')) prepareCounter(el);

        el.classList.add('s6-in');
      }
    }, {
      rootMargin: '0px 0px -4% 0px',
      threshold: 0
    });

    if (portrait) observer.observe(portrait);

    home.querySelectorAll('[data-s6]:not(.s6-in)').forEach(el => {
      observer.observe(el);
    });

    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  window.addEventListener('resize', schedule, { passive: true });

  if (motion.addEventListener) {
    motion.addEventListener('change', observe);
  } else {
    motion.addListener(observe);
  }

  paint();
  observe();
})();
