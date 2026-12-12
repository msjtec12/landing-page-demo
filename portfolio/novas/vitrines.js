'use strict';

const form = document.querySelector('#demo-form');
const service = form.elements.servico;
const time = form.elements.periodo;
const status = document.querySelector('#resultado');
const text = status.querySelector('p');

for (const optionLink of document.querySelectorAll('[data-service]')) {
  optionLink.addEventListener('click', () => {
    service.value = optionLink.dataset.service;
    status.hidden = true;
  });
}

form.addEventListener('change', () => { status.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault();
  text.textContent = 'Olá! Gostaria de consultar sobre ' +
    service.selectedOptions[0].text.toLocaleLowerCase('pt-BR') +
    ', de preferência ' + time.selectedOptions[0].text.toLocaleLowerCase('pt-BR') +
    '. Quais horários estão disponíveis?';
  status.hidden = false;
  status.focus({preventScroll: true});
});

const motion = window.konnexyMotion;
const hero = document.querySelector('.hero');
const nav = [...document.querySelectorAll('header nav a')].map(link => ({
  link, section: document.querySelector(link.hash)
})).reverse();
let frame = 0;
let currentLink;
function drawPage() {
  frame = 0;
  // Read geometry before updating styles. The scene starts on the first scroll gesture.
  const start = Math.max(0, hero.offsetTop - 160);
  const distance = Math.min(320, Math.max(230, innerHeight * .36));
  const progress = Math.max(0, Math.min(1, (scrollY - start) / distance));
  const active = nav.find(({section}) => section.getBoundingClientRect().top <= 116);
  if (motion?.matches) hero.style.setProperty('--hero-progress', progress.toFixed(4));
  if (currentLink !== active?.link) {
    currentLink?.removeAttribute('aria-current');
    currentLink = active?.link;
    currentLink?.setAttribute('aria-current', 'location');
  }
}
function queuePage() {
  if (!frame) frame = requestAnimationFrame(drawPage);
}
window.addEventListener('scroll', queuePage, {passive:true});
window.addEventListener('resize', queuePage, {passive:true});
window.addEventListener('pageshow', queuePage);
window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; });
motion?.addEventListener('change', queuePage);
queuePage();
