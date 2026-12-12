'use strict';

(() => {
  const surfaces = [...document.querySelectorAll('[data-scroll-depth]')].map((surface) => ({
    surface,
    scene: surface.closest('[data-film-sequence]')
  }));
  if (!surfaces.length || !window.matchMedia) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 680px)');
  const root = document.documentElement;
  const visible = new Set();
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let observer;
  let frame = 0;
  const props = ['--film-zoom', '--film-lift', '--film-tilt', '--film-mask', '--film-shade'];

  function clear({ surface }) {
    surface.classList.remove('depth-active');
    props.forEach((prop) => surface.style.removeProperty(prop));
  }

  function paint() {
    frame = 0;
    if (reduced.matches) return;
    const height = window.innerHeight;
    const mobile = compact.matches;
    const samples = [...visible].map((entry) => [
      entry, (entry.scene || entry.surface).getBoundingClientRect()
    ]);
    for (const [entry, rect] of samples) {
      if (rect.bottom <= 0 || rect.top >= height) continue;
      const isHero = Boolean(entry.scene);
      // Open the frame while it approaches the middle; hold the finished image briefly.
      const start = height * (isHero ? (mobile ? .90 : .87) : .96);
      const distance = height * (isHero ? (mobile ? .69 : .86) : .84);
      const progress = clamp((start - rect.top) / distance);
      const eased = .65 * progress + .35 * (1 - (1 - progress) ** 2);
      const remaining = 1 - eased;
      const style = entry.surface.style;
      style.setProperty('--film-zoom', (1 + remaining * (isHero ? .30 : .20)).toFixed(3));
      style.setProperty('--film-lift', (remaining * (mobile ? 4 : 7)).toFixed(2) + '%');
      style.setProperty('--film-tilt', (remaining * (mobile ? 5 : 12)).toFixed(2) + 'deg');
      style.setProperty('--film-mask', (remaining * (isHero ? (mobile ? 9 : 13) : 9)).toFixed(2) + '%');
      style.setProperty('--film-shade', (remaining * (isHero ? .37 : .23)).toFixed(3));
      entry.surface.classList.add('depth-active');
    }
  }

  function schedule() {
    if (!frame && visible.size) frame = requestAnimationFrame(paint);
  }

  function configure() {
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    visible.clear();
    surfaces.forEach(clear);
    root.classList.toggle('motion-story', !reduced.matches);
    if (reduced.matches) return;

    if ('IntersectionObserver' in window) {
      const byTarget = new Map(surfaces.map((entry) => [entry.scene || entry.surface, entry]));
      observer = new IntersectionObserver((entries) => {
        for (const observation of entries) {
          const entry = byTarget.get(observation.target);
          if (observation.isIntersecting) visible.add(entry);
          else visible.delete(entry);
        }
        schedule();
      });
      byTarget.forEach((_, target) => observer.observe(target));
    } else {
      surfaces.forEach((entry) => visible.add(entry));
      schedule();
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  }

  if (reduced.addEventListener) reduced.addEventListener('change', configure);
  else if (reduced.addListener) reduced.addListener(configure);
  configure();
})();
