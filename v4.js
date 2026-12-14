(() => {
  "use strict";

  const main = document.querySelector("#main.s4-page");
  if (!main) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const all = (selector, root = main) =>
    Array.from(root.querySelectorAll(selector));

  const clamp = value => Math.max(0, Math.min(1, value));

  const heroImage = main.querySelector(".s4-hero--photo .s4-hero__media img");
  const hero = heroImage && heroImage.closest(".s4-hero");

  const steps = all(".s4-steps");
  const strips = all(".s4-marquee > span");

  const reveals = all("[data-s4], [data-s4-count], .s4-arc")
    .filter(node => !node.matches(".s4-steps .s4-arc"));

  const sections = all(
    ":scope > section, :scope > [data-si-reading] > section, :scope > .s4-band"
  );

  const toc = all(".s4-toc a[href^='#']")
    .map(link => {
      const id = link.getAttribute("href").slice(1);
      return { link, target: document.getElementById(id) };
    })
    .filter(item => item.target && main.contains(item.target));

  let observer;
  let resizeObserver;
  let progress;
  let segments = [];
  let frame = 0;
  let enabled = false;
  let currentLink = null;

  function reveal(entries) {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const node = entry.target;
      observer.unobserve(node);

      // Never replace the published figure or expose intermediate claims.
      // The numeral reel moves only between the two supplied values.
      if (node.hasAttribute("data-s4-count")) {
        const from = node.dataset.s4Count;
        const to = node.textContent.trim();

        if (!/^\d+$/.test(from) || !/^\d+$/.test(to)) continue;
        if (!node.firstElementChild || from === to) continue;
      }

      node.classList.add("s4-in");
    }
  }

  function buildProgress() {
    if (sections.length < 2) return;

    progress = document.createElement("div");
    progress.className = "s4-progress";
    progress.setAttribute("aria-hidden", "true");

    segments = sections.map(() => {
      const segment = document.createElement("i");
      progress.appendChild(segment);
      return segment;
    });

    main.appendChild(progress);
  }

  function update() {
    frame = 0;
    if (!enabled) return;

    const height = window.innerHeight;
    const y = window.scrollY;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - height
    );

    // Batch geometry reads before applying any transforms.
    const heroBox = hero && hero.getBoundingClientRect();
    const sectionBoxes = segments.length
      ? sections.map(section => section.getBoundingClientRect())
      : [];

    const stepBoxes = steps.map(node => node.getBoundingClientRect());

    const stripBoxes = strips.map(node => ({
      box: node.parentElement.getBoundingClientRect(),
      overflow: Math.max(0, node.scrollWidth - node.parentElement.clientWidth)
    }));

    const tocBoxes = toc.map(item => item.target.getBoundingClientRect());

    if (heroBox && heroBox.bottom > 0 && heroBox.top < height) {
      const p = clamp(-heroBox.top / Math.max(1, heroBox.height));
      const shift = (p * 3.8).toFixed(3);

      heroImage.style.transform =
        `translate3d(0,${shift}%,0) scale(1.08)`;
    }

    // Each visible segment represents an actual section, not a timer.
    const readingLine = height * clamp(y / maxScroll);

    sectionBoxes.forEach((box, index) => {
      const p = clamp((readingLine - box.top) / Math.max(1, box.height));
      segments[index].style.transform = `scaleX(${p.toFixed(4)})`;
    });

    stepBoxes.forEach((box, index) => {
      const p = clamp(
        (height * .9 - box.top) / Math.max(1, height * .35 + box.height * .55)
      );

      const cut = `${((1 - p) * 100).toFixed(2)}%`;
      const node = steps[index];

      if (node.style.getPropertyValue("--s4-cut") !== cut) {
        node.style.setProperty("--s4-cut", cut);
      }
    });

    stripBoxes.forEach(({ box, overflow }, index) => {
      if (box.bottom < 0 || box.top > height) return;

      const p = clamp((height - box.top) / (height + box.height));
      const shift = (p * overflow).toFixed(2);
      strips[index].style.transform = `translate3d(-${shift}px,0,0)`;
    });

    if (toc.length) {
      let active = null;

      tocBoxes.forEach((box, index) => {
        if (box.top <= Math.max(128, height * .3)) {
          active = toc[index].link;
        }
      });

      if (active !== currentLink) {
        if (currentLink) currentLink.removeAttribute("aria-current");
        if (active) active.setAttribute("aria-current", "location");
        currentLink = active;
      }
    }
  }

  function schedule() {
    if (enabled && !frame) {
      frame = window.requestAnimationFrame(update);
    }
  }

  function start() {
    if (enabled || motion.matches) return;
    enabled = true;

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(reveal, {
        threshold: 0,
        rootMargin: "0px 0px -5% 0px"
      });

      const viewport = window.innerHeight;

      for (const node of reveals) {
        const box = node.getBoundingClientRect();

        // Initial viewport content is immediately readable.
        // Decorative arcs may still draw above the fold.
        if (box.top < viewport && box.bottom > 0 &&
            !node.classList.contains("s4-arc")) {
          continue;
        }

        observer.observe(node);
      }
    }

    buildProgress();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pageshow", schedule);
    main.addEventListener("toggle", schedule, true);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(main);
    }

    schedule();
  }

  function stop() {
    enabled = false;

    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;

    if (observer) observer.disconnect();
    if (resizeObserver) resizeObserver.disconnect();

    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("pageshow", schedule);
    main.removeEventListener("toggle", schedule, true);

    if (progress) progress.remove();
    progress = null;
    segments = [];

    if (heroImage) heroImage.style.removeProperty("transform");

    for (const node of reveals) node.classList.remove("s4-in");
    for (const node of steps) node.style.removeProperty("--s4-cut");
    for (const node of strips) node.style.removeProperty("transform");

    if (currentLink) currentLink.removeAttribute("aria-current");
    currentLink = null;
  }

  function syncMotion() {
    if (motion.matches) stop();
    else start();
  }

  if (motion.addEventListener) {
    motion.addEventListener("change", syncMotion);
  } else {
    motion.addListener(syncMotion);
  }

  start();
})();
