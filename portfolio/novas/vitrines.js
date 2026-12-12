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
let frame = 0;
function drawHero() {
  frame = 0;
  if (!motion?.matches) return;
  const {top, height} = hero.getBoundingClientRect();
  if (top < innerHeight && top > -height) {
    hero.style.setProperty('--hero-progress', Math.max(0, -top / height));
  }
}
function queueHero() {
  if (motion?.matches && !frame) frame = requestAnimationFrame(drawHero);
}
window.addEventListener('scroll', queueHero, {passive:true});
window.addEventListener('resize', queueHero, {passive:true});
window.addEventListener('pageshow', queueHero);
window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; });
motion?.addEventListener('change', queueHero);
queueHero();
