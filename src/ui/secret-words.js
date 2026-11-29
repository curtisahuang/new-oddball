// The list of players with a Peek/Hide toggle for each secret word. Used on the
// secret words screen and in the "Forgot your word?" pop-up. Only one word shows at a time.

import { $, $$ } from './dom.js';
import { badge } from './components.js';
import { state } from '../game/state.js';
import { categoryName } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc } from '../utils.js';

export function wordRows(players) {
  return players
    .map(
      (p) => `<div class="word-row card pop ${state.peeked.has(p.id) ? 'peeked' : ''}" data-id="${p.id}">
          ${badge(p)}
          <span class="pname">${esc(p.name)}</span>
          <button class="btn btn-toggle" data-act="toggle" data-id="${p.id}" aria-pressed="false">${t('peek')}</button>
          <div class="secret"><div><div class="secret-inner"></div></div></div>
        </div>`
    )
    .join('');
}

const secretCard = (word) =>
  `<span class="secret-label">${t('secret.label')}</span>` +
  `<span class="secret-word">${esc(word)}</span>` +
  `<span class="category-tag">${t('secret.category')}<b>${esc(categoryName())}</b></span>` +
  `<span class="secret-hint">${t('secret.hint')}</span>`;

function hideRow(row) {
  row.classList.remove('showing');
  const btn = $('.btn-toggle', row);
  btn.textContent = t('peek');
  btn.setAttribute('aria-pressed', 'false');
  // Remove the word once the collapse animation has finished.
  setTimeout(() => {
    if (!row.classList.contains('showing')) $('.secret-inner', row).innerHTML = '';
  }, 350);
}

// Show player `id`'s word (hiding any other), or hide it if it's already showing.
export function toggleWord(root, id) {
  const wasShowing = state.shown === id;
  $$('.word-row.showing', root).forEach(hideRow);
  state.shown = null;
  if (wasShowing) return;

  const row = $(`.word-row[data-id="${id}"]`, root);
  $('.secret-inner', row).innerHTML = secretCard(state.players[id].word);
  row.classList.add('showing', 'peeked');
  const btn = $('.btn-toggle', row);
  btn.textContent = t('hide');
  btn.setAttribute('aria-pressed', 'true');
  state.shown = id;
  state.peeked.add(id);
}
