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
  note.textContent = 'Revise a mensagem antes de abrir o WhatsApp. Duração da sessão, valor e horários são confirmados pelo estúdio.';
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
  const blank = ['current', 'details'].find((key) => !get(key));
  if (blank) {
    status.textContent = 'Informe como estão suas unhas hoje e descreva o acabamento desejado.';
    form.elements.namedItem(blank).focus();
    return;
  }

  const shape = get('shape');
  const lines = [
    'Olá! Gostaria de consultar um horário para atendimento de unhas.',
    'Estado atual: ' + get('current'),
    ...(shape && shape !== 'Ainda não decidi' ? ['Formato desejado: ' + shape] : []),
    ...(get('schedule') ? ['Preferência de horário: ' + get('schedule')] : []),
    ...(get('category') ? ['Procedimento: ' + get('category')] : []),
    'Acabamento / dúvidas: ' + get('details'),
    'Podem informar os horários disponíveis, o tempo de sessão e o valor?'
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
