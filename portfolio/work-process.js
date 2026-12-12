'use strict';

(() => {
  const section = document.querySelector('[data-work-process]');
  if (!section || !window.matchMedia) return;
  const timeline = section.querySelector('.work-timeline');
  const steps = [...section.querySelectorAll('.work-step')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = 0;
  let nearby = false;
  let observer;

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const phase = (p, a, b) => clamp((p - a) / (b - a));
  const vars = ['--work-progress', '--action', '--finish', '--tool', '--bubbles', '--marks', '--tool-distance', '--brush-distance', '--part-distance', '--assembly'];

  function update() {
    queued = 0;
    if (!nearby || reduced.matches) return;
    const first = steps[0].getBoundingClientRect();
    const last = steps.at(-1).getBoundingClientRect();
    const cursor = window.innerHeight * .65;
    const start = first.top + first.height * .36;
    const end = last.top + last.height * .28;
    const p = phase(cursor, start, end);
    const perform = phase(p, .17, .77);
    const finish = phase(p, .75, .97);
    const tool = phase(p, .14, .26) * (1 - phase(p, .69, .83));
    const bubbles = phase(p, .12, .33) * (1 - phase(p, .51, .77));
    const index = p < .23 ? 0 : p < .75 ? 1 : 2;

    const values = [p, perform, finish, tool, bubbles, 1 - perform,
      `${perform * 165}px`, `${perform * -229}px`, `${(1 - perform) * 65}px`, `${(1 - perform) * 54}px`];
    vars.forEach((name, i) => section.style.setProperty(name, values[i]));
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
  }

  function queue() {
    if (!queued && nearby) queued = requestAnimationFrame(update);
  }

  function configure() {
    observer?.disconnect();
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    cancelAnimationFrame(queued);
    queued = 0;
    nearby = false;
    section.classList.toggle('work-motion', !reduced.matches);
    if (reduced.matches) {
      vars.forEach((name) => section.style.removeProperty(name));
      steps.forEach((step) => step.removeAttribute('aria-current'));
      return;
    }
    nearby = true;
    // Update the starting pose before the first scroll.
    update();
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        queue();
      }, { rootMargin: '180px' });
      observer.observe(timeline);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
  }

  if (reduced.addEventListener) reduced.addEventListener('change', configure);
  else if (reduced.addListener) reduced.addListener(configure);
  configure();
})();
