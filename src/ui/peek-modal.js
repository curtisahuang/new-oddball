// "Forgot your word?" pop-up: lets players still in the game peek at their word again.

import { $$ } from './dom.js';
import { wordRows, toggleWord } from './secret-words.js';
import { state } from '../game/state.js';
import { alive } from '../game/rules.js';
import { t } from '../i18n/index.js';

let modalEl = null;

export function openPeekModal() {
  closePeekModal();
  state.shown = null;
  modalEl = document.createElement('div');
  modalEl.className = 'modal';
  modalEl.innerHTML = `<div class="modal-card">
      <h3 class="h3">${t('modal.h')}</h3>
      <p class="lede small">${t('modal.lede')}</p>
      <div class="list">${wordRows(alive())}</div>
      <button class="btn btn-primary" data-act="close">${t('modal.close')}</button>
    </div>`;
  $$('.pop', modalEl).forEach((el, i) => el.style.setProperty('--d', i));
  modalEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    // Tapping the dimmed backdrop or "All good!" closes it.
    if (e.target === modalEl || btn?.dataset.act === 'close') return closePeekModal();
    if (btn?.dataset.act === 'toggle') toggleWord(modalEl, Number(btn.dataset.id));
  });
  document.body.appendChild(modalEl);
}

export function closePeekModal() {
  if (!modalEl) return;
  const el = modalEl;
  modalEl = null;
  state.shown = null;
  el.classList.add('closing');
  setTimeout(() => el.remove(), 250);
}
