'use strict';

(() => {
  const track = document.querySelector('[data-hero-reel]');
  if (!track || !window.matchMedia) return;
  const hero = track.querySelector('.hero');
  const video = track.querySelector('.work-video');
  const toggle = track.querySelector('.work-video-toggle');
  const fallback = track.querySelector('.work-video-error');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 620px)');
  let queued = 0;
  let nearby = !('IntersectionObserver' in window);
  let manual = false;
  let pin = 0;
  let progress = 0;

  const hasReel = () => motion.matches && !video.error;
  const isScrubbing = () => hasReel() && !manual;

  function seek() {
    if (!nearby || !isScrubbing() || video.seeking || !Number.isFinite(video.duration)) return;
    const target = Math.max(0, Math.min(progress * video.duration, video.duration - 1 / 24));
    if (Math.abs(video.currentTime - target) > 1 / 24) video.currentTime = target;
  }

  function update() {
    queued = 0;
    if (!nearby || !isScrubbing()) return;
    const length = Math.max(1, track.clientHeight - hero.offsetHeight);
    progress = Math.max(0, Math.min(1, (pin - track.getBoundingClientRect().top) / length));
    track.style.setProperty('--work-progress', progress);
    seek();
  }

  function queue() {
    if (!queued && nearby && isScrubbing()) queued = requestAnimationFrame(update);
  }

  function measure() {
    // Let the copy pass naturally on small screens, then hold the complete film.
    pin = Math.min(0, window.innerHeight - hero.offsetHeight - 12);
    track.style.setProperty('--hero-pin-top', `${pin}px`);
    queue();
  }

  function configure() {
    const available = hasReel();
    video.controls = !isScrubbing() && !video.error;
    toggle.hidden = !available;
    toggle.textContent = manual ? 'Voltar à rolagem' : 'Reproduzir vídeo';
    track.classList.toggle('hero-reel-ready', available);
    track.classList.toggle('hero-reel-scrub', isScrubbing());
    video.preload = available ? 'auto' : 'metadata';
    if (!manual || !available) video.pause();
    measure();
  }

  toggle.addEventListener('click', () => {
    manual = !manual;
    configure();
    if (manual) {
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
      if (!nearby) video.pause();
      queue();
    }, { rootMargin: '160px' });
    observer.observe(hero);
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(hero);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  if (motion.addEventListener) motion.addEventListener('change', configure);
  else if (motion.addListener) motion.addListener(configure);
  configure();
})();
