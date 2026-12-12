'use strict';

(() => {
  const surfaces = [...document.querySelectorAll('[data-scroll-depth]')];
  if (!surfaces.length || !window.matchMedia) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 680px)');
  const visible = new Set();
  let observer;
  let frame = 0;
  const properties = ['--depth-x', '--depth-y', '--depth-shift'];

  function reset(surface) {
    surface.classList.remove('depth-active');
    properties.forEach((property) => surface.style.removeProperty(property));
  }

  function paint() {
    frame = 0;
    if (reducedMotion.matches) return;

    const viewport = window.innerHeight;
    const mobile = compact.matches;
    // Read geometry before writing styles. The frame and caption never transform.
    const samples = [...visible].map((surface) => [surface, surface.getBoundingClientRect()]);
    for (const [surface, rect] of samples) {
      if (!rect.height || rect.bottom <= 0 || rect.top >= viewport) continue;
      const travel = (viewport + rect.height) / 2;
      const progress = Math.max(-1, Math.min(1, (viewport / 2 - rect.top - rect.height / 2) / travel));
      const shift = Math.min(mobile ? 8 : 18, rect.height * (mobile ? 0.026 : 0.038));
      surface.style.setProperty('--depth-x', (progress * (mobile ? 4 : 8)).toFixed(2) + 'deg');
      surface.style.setProperty('--depth-y', (progress * (mobile ? -1 : -3)).toFixed(2) + 'deg');
      surface.style.setProperty('--depth-shift', (-progress * shift).toFixed(2) + 'px');
      surface.classList.add('depth-active');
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
    surfaces.forEach(reset);
    if (reducedMotion.matches) return;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else {
            visible.delete(entry.target);
            reset(entry.target);
          }
        }
        schedule();
      });
      surfaces.forEach((surface) => observer.observe(surface));
    } else {
      surfaces.forEach((surface) => visible.add(surface));
      schedule();
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  }

  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', configure);
  else if (reducedMotion.addListener) reducedMotion.addListener(configure);
  configure();
})();
