// "Psst... secret words!" screen: pass the device round so everyone can peek.
// Also home to starting a game and re-rolling the words, which both end up here.

import { render, go } from '../ui/router.js';
import { $, shake, toast } from '../ui/dom.js';
import { confirmTap, actionBar, listClass, screenClass } from '../ui/components.js';
import { wordRows, toggleWord } from '../ui/secret-words.js';
import { state } from '../game/state.js';
import { setUpGame, dealWords } from '../game/rules.js';
import { t } from '../i18n/index.js';

export function startGame() {
  setUpGame();
  go('words', t('wipe.shhh'));
}

// ---------- Re-roll (also offered during round 1's statements) ----------

async function rerollWords() {
  dealWords();
  await go('words', t('wipe.newWords'));
  toast(t('reroll.toast'));
}

export const rerollButton = () => `<button class="btn btn-link pop" data-act="reroll">${t('reroll.btn')}</button>`;

// Needs a second tap to confirm, so nobody re-deals by accident.
export const rerollTap = (btn) => confirmTap(btn, t('reroll.confirm'), rerollWords);

// ---------- Screen ----------

function updatePeekProgress() {
  const n = state.peeked.size;
  const total = state.players.length;
  const left = total - n;
  $('#peekProgress').textContent = left === 0 ? t('words.allPeeked') : t('words.progress', { n, total, left });
  $('#readyBtn').disabled = left > 0;
}

function ready() {
  if (state.shown !== null) {
    toast(t('words.hideFirst'));
    shake($(`.word-row[data-id="${state.shown}"]`));
    return;
  }
  go('statement', t('wipe.round', { n: 1 }));
}

export function wordsScreen() {
  state.shown = null;
  render(
    `<section class="${screenClass(state.players.length)}">
      <h2 class="h2 pop">${t('words.h')}</h2>
      <p class="lede pop">${t('words.lede')}</p>
      <div class="${listClass(state.players.length)}" id="wordList">${wordRows(state.players)}</div>
      ${actionBar(`<p class="progress" id="peekProgress"></p>
        <button class="btn btn-primary btn-xl" data-act="ready" id="readyBtn">${t('words.ready')}</button>`)}
      ${rerollButton()}
    </section>`,
    {
      reroll: rerollTap,
      toggle: (btn) => {
        toggleWord($('#stage'), Number(btn.dataset.id));
        updatePeekProgress();
      },
      ready,
    }
  );
  updatePeekProgress();
}
