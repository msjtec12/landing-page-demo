'use strict';

(() => {
  if (!window.matchMedia) return;
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const pref = new EventTarget();
  const key = 'konnexy-demo:motion';
  let choice;
  try { choice = sessionStorage.getItem(key); } catch {}
  Object.defineProperty(pref, 'matches', {
    get: () => choice === 'on' || (choice !== 'off' && !system.matches)
  });
  window.konnexyMotion = pref;

  const root = document.documentElement;
  const button = document.createElement('button');
  button.className = 'journey-toggle';
  button.type = 'button';
  button.setAttribute('aria-label', 'Movimento das vitrines');
  const track = document.createElement('span');
  track.className = 'journey-track';
  track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('span');
  track.append(fill);
  document.body.append(track, button);
  const updateMode = () => {
    root.dataset.kxMotion = pref.matches ? 'on' : 'off';
    button.textContent = pref.matches ? 'Movimento ligado' : 'Ativar movimento';
    button.setAttribute('aria-pressed', String(pref.matches));
    pref.dispatchEvent(new Event('change'));
  };
  button.addEventListener('click', () => {
    choice = pref.matches ? 'off' : 'on';
    try { sessionStorage.setItem(key, choice); } catch {}
    updateMode();
  });
  if (system.addEventListener) system.addEventListener('change', updateMode);
  else system.addListener(updateMode);
  updateMode();

  const groups = [
    ['#guia', '.guide-head', '.guide-list li'],
    ['.parts', '.section-head', '.catalog a'],
    ['#ambientes.gallery', '.section-head', '.card'],
    ['#processo[data-cinema-flow]', '.work-heading, .process-copy', ''],
    ['#consulta', '.quote-grid > div:first-child', ''],
    ['.studio-end', 'div:first-child', '']
  ].flatMap(([section, heading, item]) => {
    const el = document.querySelector(section);
    if (!el) return [];
    const head = el.querySelector(heading);
    const cards = item ? [...el.querySelectorAll(item)] : [];
    if (head) head.classList.add('journey-heading');
    cards.forEach(card => card.classList.add('journey-card'));
    return [{ el, head, cards }];
  });

  const near = new Set(window.IntersectionObserver ? [] : groups.map(g => g.el));
  const byElement = new Map(groups.map(g => [g.el, g]));
  const clamp = n => Math.max(0, Math.min(n, 1));
  let job = 0;
  function queue() {
    if (pref.matches && !job) job = requestAnimationFrame(paint);
  }
  function paint() {
    job = 0;
    if (!pref.matches) return;
    const height = window.innerHeight;
    const end = root.scrollHeight - height;
    // Read layout first, then write. The layout itself never shifts with the effects.
    const visible = [...near].map(el => [byElement.get(el), el.getBoundingClientRect().top]);
    fill.style.transform = 'scaleX(' + clamp(window.scrollY / Math.max(1, end)) + ')';
    for (const [{ el, cards }, top] of visible) {
      const progress = clamp((height * .98 - top) / (height * .62));
      el.style.setProperty('--journey-progress', progress);
      cards.forEach((card, i) => {
        const lag = Math.min(i * .085, .32);
        card.style.setProperty('--journey-card-progress', clamp((progress - lag) / (1 - lag)));
      });
    }
  }
  const observe = window.IntersectionObserver && new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => isIntersecting ? near.add(target) : near.delete(target));
    queue();
  }, { rootMargin: '120px 0px' });
  groups.forEach(({el}) => observe?.observe(el));
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue, {passive:true});
  window.addEventListener('pageshow', queue);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(job); job = 0; });
  pref.addEventListener('change', queue);
  queue();
})();
