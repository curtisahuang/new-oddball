// "Who's playing?" screen: one name box per player.

import { render, go } from '../ui/router.js';
import { $, $$, shake } from '../ui/dom.js';
import { actionBar, listClass, screenClass } from '../ui/components.js';
import { state } from '../game/state.js';
import { findDuplicateName } from '../game/rules.js';
import { startGame } from './words.js';
import { t } from '../i18n/index.js';
import { esc, hueFor } from '../utils.js';

const nameRow = (i) => `<label class="name-row card pop">
    <span class="badge" style="--h:${hueFor(i, state.count)}">${i + 1}</span>
    <input class="input" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false"
      enterkeyhint="${i === state.count - 1 ? 'done' : 'next'}" placeholder="${esc(t('player', { n: i + 1 }))}"
      value="${esc(state.names[i] || '')}" data-idx="${i}" aria-label="${esc(t('names.aria', { n: i + 1 }))}">
  </label>`;

// Keep whatever has been typed so far (e.g. before leaving or re-drawing the screen).
export function saveNames() {
  state.names = $$('#stage .input').map((input) => input.value.trim());
}

function deal() {
  saveNames();
  const dupe = findDuplicateName();
  if (dupe) {
    const err = $('#nameErr');
    err.textContent = t('names.dupe', { name: dupe });
    shake(err);
    return;
  }
  startGame();
}

// Enter jumps to the next box (or closes the keyboard on the last one).
function wireInputs() {
  const inputs = $$('#stage .input');
  inputs.forEach((input, i) => {
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (inputs[i + 1]) inputs[i + 1].focus();
      else input.blur();
    });
    input.addEventListener('input', () => ($('#nameErr').textContent = ''));
  });
}

export function namesScreen() {
  render(
    `<section class="${screenClass(state.count)}">
      <h2 class="h2 pop">${t('names.h')}</h2>
      <p class="lede pop">${t('names.lede')}</p>
      <div class="${listClass(state.count)}">${Array.from({ length: state.count }, (_, i) => nameRow(i)).join('')}</div>
      ${actionBar(`<p class="error" id="nameErr" role="alert"></p>
        <div class="actions">
          <button class="btn btn-ghost" data-act="back">${t('names.back')}</button>
          <button class="btn btn-primary btn-xl" data-act="deal">${t('names.deal')}</button>
        </div>`)}
    </section>`,
    {
      back: () => {
        saveNames();
        go('count');
      },
      deal,
    }
  );
  wireInputs();
}
