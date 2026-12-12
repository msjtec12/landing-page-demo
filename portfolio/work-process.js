'use strict';

(() => {
  const section = document.querySelector('[data-work-process]');
  if (!section || !window.matchMedia) return;
  const timeline = section.querySelector('.work-timeline');
  const steps = [...section.querySelectorAll('.work-step')];
  const video = section.querySelector('.work-video');
  const toggle = section.querySelector('.work-video-toggle');
  const fallback = section.querySelector('.work-video-error');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const tall = matchMedia('(min-height: 620px)');
  let queued = 0;
  let nearby = !('IntersectionObserver' in window);
  let manual = false;
  let progress = 0;

  const isScrubbing = () => motion.matches && tall.matches && !manual && !video.error;

  function seek() {
    if (!nearby || !isScrubbing() || video.seeking || !Number.isFinite(video.duration)) return;
    // Stop on the last decodable frame rather than requesting past the end.
    const target = Math.min(progress * video.duration, video.duration - 1 / 24);
    if (Math.abs(video.currentTime - target) > 1 / 24) video.currentTime = target;
  }

  function update() {
    queued = 0;
    if (!nearby || !isScrubbing()) return;
    video.preload = 'auto';
    const first = steps[0].getBoundingClientRect();
    const last = steps.at(-1).getBoundingClientRect();
    const cursor = window.innerHeight * .65;
    const start = first.top + first.height * .36;
    const end = last.top + last.height * .28;
    progress = Math.max(0, Math.min(1, (cursor - start) / Math.max(1, end - start)));
    section.style.setProperty('--work-progress', progress);
    const index = progress < .29 ? 0 : progress < .73 ? 1 : 2;
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    seek();
  }

  function queue() {
    if (!queued && nearby && isScrubbing()) queued = requestAnimationFrame(update);
  }

  function configure() {
    const active = isScrubbing();
    video.controls = !active;
    toggle.hidden = !motion.matches || !tall.matches || !!video.error;
    toggle.textContent = manual ? 'Voltar à rolagem' : 'Reproduzir vídeo';
    section.classList.toggle('work-motion', active);
    if (active) video.pause();
    else steps.forEach(step => step.removeAttribute('aria-current'));
    queue();
  }

  toggle.addEventListener('click', () => {
    manual = !manual;
    configure();
    if (manual) {
      // Manual playback starts from the beginning, even after scrolling to the end.
      video.currentTime = 0;
      video.play().catch(() => {}); // Native controls remain available if playback is blocked.
    }
  });

  video.addEventListener('loadedmetadata', queue);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => {
    fallback.hidden = false;
    configure();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      queue();
    }, { rootMargin: '250px' });
    observer.observe(timeline);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if (motion.addEventListener) motion.addEventListener('change', configure);
  else if (motion.addListener) motion.addListener(configure);
  if (tall.addEventListener) tall.addEventListener('change', configure);
  else if (tall.addListener) tall.addListener(configure);
  configure();
})();
