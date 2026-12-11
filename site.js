'use strict';
const BALCAO_WHATSAPP = ''; // Exemplo de formato: codigo do país + DDD + número; deixe vazio na demo.
const form = document.querySelector('#quote-form');
const categoryField = document.querySelector('#category');
const note = document.querySelector('#form-note');
const result = document.querySelector('#result');
const message = document.querySelector('#message');
const status = document.querySelector('#form-status');
const whatsapp = document.querySelector('#whatsapp');
const copyBtn = document.querySelector('#copy');
const live = /^[1-9][0-9]{9,14}$/.test(BALCAO_WHATSAPP);

if (live) {
  note.textContent = 'Revise a mensagem antes de abrir o WhatsApp. Compatibilidade, estoque e retirada são confirmados pelo balcão.';
}

function clearResult() {
  result.hidden = true;
  message.value = '';
  whatsapp.hidden = true;
  whatsapp.removeAttribute('href');
  status.textContent = '';
}

document.querySelectorAll('[data-category]').forEach((link) => {
  link.addEventListener('click', () => {
    categoryField.value = link.dataset.category;
    clearResult();
  });
});

form.addEventListener('input', clearResult);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const get = (name) => String(data.get(name) || '').trim();
  const blank = ['vehicle', 'part'].find((key) => !get(key));
  if (blank) {
    status.textContent = 'Preencha a marca e o modelo e informe a peça ou o código.';
    form.elements.namedItem(blank).focus();
    return;
  }

  const yearRaw = get('year');
  const yearNum = Number(yearRaw);
  const maxYear = new Date().getFullYear() + 1;
  if (!/^[0-9]{4}$/.test(yearRaw) || yearNum < 1950 || yearNum > maxYear) {
    status.textContent = `Informe um ano válido com 4 dígitos (entre 1950 e ${maxYear}).`;
    form.elements.namedItem('year').focus();
    return;
  }

  const lines = [
    'Olá! Gostaria de consultar uma peça e a possibilidade de retirada.',
    'Veículo: ' + get('vehicle'),
    'Ano: ' + yearRaw,
    ...(get('engine') ? ['Motor: ' + get('engine')] : []),
    ...(get('category') ? ['Linha: ' + get('category')] : []),
    'Peça ou código: ' + get('part'),
    'Podem conferir compatibilidade, preço, disponibilidade e retirada?'
  ];

  message.value = lines.join('\n');
  result.hidden = false;
  if (live) {
    whatsapp.href = 'https://wa.me/' + BALCAO_WHATSAPP + '?text=' + encodeURIComponent(message.value);
    whatsapp.hidden = false;
  }
  status.textContent = live ? 'Mensagem pronta para revisão.' : 'Mensagem pronta. A demonstração não envia dados.';
  message.focus();
  message.setSelectionRange(0, 0);
  message.scrollTop = 0;
});

let copyTimer;
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = 'Mensagem copiada.';
    copyBtn.textContent = 'Copiado!';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.textContent = 'Copiar mensagem';
    }, 2000);
  } catch {
    message.select();
    status.textContent = 'Selecione Copiar no seu dispositivo.';
  }
});

form.querySelector('button[type="submit"]').disabled = false;
