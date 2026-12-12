'use strict';

(() => {
  const section = document.querySelector('[data-cinema]');
  if (!section || !window.matchMedia || !('IntersectionObserver' in window)) return;
  const scene = section.querySelector('.cinema-scene');
  const video = scene.querySelector('.work-video');
  const toggle = scene.querySelector('.work-video-toggle');
  const fallback = scene.querySelector('.work-video-error');
  const steps = [...scene.querySelectorAll('.work-step')];
  const flow = section.hasAttribute('data-cinema-flow');
  const motion = window.konnexyMotion ?? matchMedia('(prefers-reduced-motion: no-preference)');
  const size = matchMedia('(min-width: 360px) and (min-height: 660px)');
  const frameDuration = 1 / 24;
  const clamp = value => Math.max(0, Math.min(1, value));
  let nearby = false;
  let visible = false;
  let manual = false;
  let target = 0;
  let displayed = 0;
  let job = 0;
  let changed = true;
  let active = -1;

  const cinematic = () => motion.matches && (flow || size.matches) && !video.error;
  const scrubbing = () => cinematic() && !manual;

  function readScroll() {
    const range = section.offsetHeight - scene.offsetHeight;
    if (!flow) return range > 0 ? clamp(-section.getBoundingClientRect().top / range) : 0;
    // In a compact scene, measure only the sticky portion. In normal flow, track the film as it enters.
    const style = getComputedStyle(scene);
    if (style.position === 'sticky' && range > 0) {
      const inset = parseFloat(style.top) || 0;
      return clamp((inset - section.getBoundingClientRect().top) / Math.max(1, range));
    }
    const top = video.parentElement.getBoundingClientRect().top;
    return clamp((innerHeight * .80 - top) / Math.max(1, innerHeight * .68));
  }

  function paint(progress) {
    section.style.setProperty('--work-progress', progress);
    section.style.setProperty('--cinema-zoom', 1.08 - .08 * progress);
    const next = Math.min(steps.length - 1, Math.floor(progress * steps.length));
    if (next === active) return;
    steps.forEach((step, i) => {
      if (i === next) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    active = next;
  }

  function queue() {
    if (!job && visible && scrubbing()) job = requestAnimationFrame(update);
  }

  function update() {
    job = 0;
    if (!visible || !scrubbing()) return;
    if (changed) {
      target = readScroll();
      changed = false;
    }
    displayed += (target - displayed) * .10;
    const moving = Math.abs(target - displayed) > .001;
    if (!moving) displayed = target;
    if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
      // Render titles and progress from the displayed video time, not the scroll target.
      if (!video.seeking) {
        paint(clamp(video.currentTime / video.duration));
        const time = Math.max(0, Math.min(displayed * video.duration, video.duration - frameDuration));
        if (Math.abs(video.currentTime - time) > frameDuration) video.currentTime = time;
      }
    }
    if (moving) queue();
  }

  function onScroll() {
    changed = true;
    queue();
  }

  function configure() {
    const enabled = cinematic();
    if (!enabled) manual = false;
    section.classList.toggle('cinema-active', enabled);
    section.classList.toggle('cinema-manual', manual);
    video.controls = !enabled || manual;
    if (video.error) video.controls = false;
    toggle.hidden = !enabled;
    toggle.textContent = manual ? 'Voltar à rolagem' : 'Reproduzir vídeo';
    video.preload = enabled && nearby ? 'auto' : flow ? 'none' : 'metadata';
    if (!enabled || !manual) video.pause();
    cancelAnimationFrame(job);
    job = 0;
    if (!enabled) {
      steps.forEach(step => step.removeAttribute('aria-current'));
      active = -1;
      return;
    }
    paint(Number.isFinite(video.duration) && video.duration > 0 ? clamp(video.currentTime / video.duration) : 0);
    onScroll();
  }

  toggle.addEventListener('click', () => {
    manual = !manual;
    if (!manual && Number.isFinite(video.duration) && video.duration > 0) displayed = clamp(video.currentTime / video.duration);
    configure();
    if (manual) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
  });

  video.addEventListener('loadedmetadata', queue);
  video.addEventListener('seeked', queue);
  video.addEventListener('timeupdate', () => {
    if (manual && Number.isFinite(video.duration) && video.duration > 0) paint(clamp(video.currentTime / video.duration));
  });
  video.addEventListener('error', () => {
    fallback.hidden = false;
    configure();
  });

  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    video.preload = cinematic() && nearby ? 'auto' : flow ? 'none' : 'metadata';
  }, { rootMargin: '600px' }).observe(section);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      cancelAnimationFrame(job);
      job = 0;
      video.pause();
    }
    onScroll();
  }).observe(section);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (motion.addEventListener) motion.addEventListener('change', configure);
  else if (motion.addListener) motion.addListener(configure);
  if (!flow) size.addEventListener('change', configure);
  if (video.error) fallback.hidden = false;
  configure();
})();
