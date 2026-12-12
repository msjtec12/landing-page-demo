'use strict';

// This helper feeds the current form; validation and preview stay in the existing handler.
(() => {
  const button = document.querySelector('[data-example]');
  const demoForm = button?.form;
  if (!demoForm || document.querySelector('#quote-form #whatsapp') === null) return;
  // A real contact turns the same source into a live storefront. Never inject demo input there.
  if (typeof live !== 'boolean' || live) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    // Preserve anything the visitor has already filled or explicitly selected.
    for (const [name, value] of Object.entries(JSON.parse(button.dataset.example))) {
      const field = demoForm.elements.namedItem(name);
      if (field && !field.value.trim()) {
        field.value = value;
      }
    }
    demoForm.requestSubmit();
  });
})();

// Keep keyboard focus aligned with the selected option's destination.
document.querySelector('.editorial-demo #conteudo')?.addEventListener('click', event => {
  if (event.target.closest('a[data-category]')) {
    document.querySelector('#quote-title')?.focus({ preventScroll: true });
  }
});
