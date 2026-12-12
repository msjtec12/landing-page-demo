'use strict';

(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate || !window.matchMedia) return;

  const motion = window.konnexyMotion ?? matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 960px) and (min-height: 700px)');
  const canClip = CSS.supports('clip-path', 'inset(0 0 0 25%)');
  const unit = 1000;
  const anticipation = .035;
  const revealStart = .08;
  const revealEnd = .55;
  const revealEase = 'cubic-bezier(.18,.75,.35,1)';
  const clamp = value => Math.max(0, Math.min(1, value));

  const scenes = {
    'auto-intro': { tilt: -4, scale: 1.06, mask: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] },
    'detail-intro': { tilt: -3, scale: 1.04, mask: ['inset(0 0 0 100%)', 'inset(0 0 0 0%)'] },
    'pet-intro': { tilt: -1, scale: 1.025 },
    'nail-intro': { tilt: 2, scale: 1.04, mask: ['inset(100% 0 0 0)', 'inset(0% 0 0 0)'] },
    'wood-intro': { tilt: -2, scale: 1.03, mask: ['inset(0 0 0 100%)', 'inset(0 0% 0 0)'] }
  };

  function keyframesFor(profile, desktop) {
    const { tilt, scale, mask } = profile;
    return {
      copy: desktop ? [
        { offset: 0, transform: 'translateY(0)' },
        { offset: anticipation, transform: 'translateY(0)' },
        { offset: revealEnd, transform: 'translateY(-8px)' },
        { offset: 1, transform: 'translateY(-16px)' }
      ] : null,
      frame: desktop ? [
        { offset: 0, transform: 'perspective(1000px) rotateY(0deg)' },
        { offset: anticipation, transform: 'perspective(1000px) rotateY(0deg)' },
        { offset: revealStart, transform: `perspective(1000px) rotateY(${tilt}deg)` },
        { offset: revealEnd, transform: `perspective(1000px) rotateY(${tilt / 4}deg)` },
        { offset: 1, transform: 'perspective(1000px) translateY(-18px) rotateY(0deg)' }
      ] : null,
      depth: desktop ? [
        { transform: 'translate3d(0,0,0)', opacity: .26 },
        { transform: 'translate3d(7px,10px,0)', opacity: .75, offset: revealStart },
        { transform: 'translate3d(0,-5px,0)', opacity: .22 }
      ] : null,
      photo: desktop ? [
        { offset: 0, transform: 'scale(1)' },
        { offset: anticipation, transform: 'scale(1)' },
        { offset: revealStart, transform: `scale(${scale})` },
        { offset: revealEnd, transform: `scale(${(scale - 1) * 2 / 3 + 1})` },
        { offset: 1, transform: 'scale(1)' }
      ] : null,
      reveal: desktop && canClip && mask ? [
        { offset: 0, opacity: 0, clipPath: mask[0] },
        { offset: revealStart, opacity: 0, clipPath: mask[0], easing: revealEase },
        { offset: revealEnd, opacity: 1, clipPath: mask[1] },
        { offset: 1, opacity: 1, clipPath: mask[1] }
      ] : [
        { offset: 0, opacity: 0 }, { offset: revealStart, opacity: 0, easing: revealEase },
        { offset: revealEnd, opacity: 1 }, { offset: 1, opacity: 1 }
      ],
      progress: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }]
    };
  }

  function mount(root) {
    const definition = scenes[root.dataset.motionScene];
    const stage = root.querySelector('[data-motion-stage]');
    const media = root.querySelector('[data-motion-src]');
    const cover = root.querySelector('.motion-product');
    if (!definition || !stage) return () => {};
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    let effects = [];
    let active = false;
    let queued = 0;
    let last = -1;
    let travel = 1;
    let start = 0;
    let needsMeasure = true;

    const wipe = () => {
      effects.forEach(effect => effect.cancel());
      effects = [];
      last = -1;
      cancelAnimationFrame(queued);
      queued = 0;
    };

    function render() {
      queued = 0;
      if (!active || !motion.matches) return;
      if (needsMeasure) {
        // Count scrolling through the navigation too; otherwise the first few wheel steps
        // only move the header and visitors can miss the change before leaving the scene.
        start = clamp((root.getBoundingClientRect().top + window.scrollY) / 200) * 200;
        travel = wide.matches ? Math.max(1, root.offsetHeight - stage.offsetHeight + start)
          : Math.max(140, stage.offsetHeight * .48);
        needsMeasure = false;
      }
      const progress = clamp((start - root.getBoundingClientRect().top) / travel);
      if (media && !media.getAttribute('src') && progress >= anticipation && (!cover || cover.complete)) {
        media.src = media.dataset.motionSrc;
      }
      if (Math.abs(progress - last) < .001 && progress > 0 && progress < 1) return;
      if (progress === last) return;
      last = progress;
      effects.forEach(effect => { effect.currentTime = progress * unit; });
    }

    function queue() {
      if (active && motion.matches && !queued) queued = requestAnimationFrame(render);
    }

    function configure() {
      wipe();
      root.toggleAttribute('data-motion-ready', motion.matches);
      if (!motion.matches) return;
      needsMeasure = true;
      if (active) startEffects();
    }

    function startEffects() {
      effects = Object.entries(keyframesFor(definition, wide.matches)).flatMap(([name, keyframes]) => {
        const part = root.querySelector(`[data-motion-part="${name}"]`);
        if (!part || !keyframes) return [];
        const effect = part.animate(keyframes, { duration: unit, fill: 'both' });
        effect.pause();
        effect.currentTime = 0;
        return [effect];
      });
      queue();
    }

    const view = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (!active) {
        cancelAnimationFrame(queued);
        queued = 0;
        return;
      }
      if (effects.length) queue();
      else if (motion.matches) startEffects();
    }, { rootMargin: '40px' });
    const resize = () => { needsMeasure = true; queue(); };
    const sizes = window.ResizeObserver ? new ResizeObserver(resize) : null;
    sizes?.observe(stage);
    view.observe(root);
    if (media) {
      const loaded = () => {
        if (media.naturalWidth) media.parentElement.removeAttribute('data-motion-pending');
      };
      media.addEventListener('load', loaded, { signal: controller.signal });
      if (media.complete) loaded();
      cover?.addEventListener('load', queue, { signal: controller.signal });
    }
    window.addEventListener('scroll', queue, options);
    window.addEventListener('resize', resize, options);
    motion.addEventListener('change', configure, options);
    wide.addEventListener('change', configure, options);
    configure();
    return preserveLayout => {
      controller.abort();
      view.disconnect();
      sizes?.disconnect();
      wipe();
      if (!preserveLayout) root.removeAttribute('data-motion-ready');
    };
  }

  let cleanup = [];
  function start() {
    if (!cleanup.length) cleanup = [...document.querySelectorAll('[data-motion-scene]')].map(mount);
  }
  start();
  window.addEventListener('pagehide', event => {
    cleanup.forEach(destroy => destroy(event.persisted));
    cleanup = [];
  });
  window.addEventListener('pageshow', start);
})();
