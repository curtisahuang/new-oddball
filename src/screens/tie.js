// "It's a tie!" screen: the tied players debate, then the group taps who goes.

import { render, go } from '../ui/router.js';
import { badge } from '../ui/components.js';
import { voteOut } from './reveal.js';
import { state } from '../game/state.js';
import { resetVotes } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc } from '../utils.js';

// "A and B" or "A, B and C", in the current language.
function joinNames(players) {
  const names = players.map((p) => `<b>${esc(p.name)}</b>`);
  const and = t('tie.and');
  if (names.length <= 2) return names.join(and);
  return `${names.slice(0, -1).join(t('tie.comma'))}${and}${names[names.length - 1]}`;
}

const tieButton = (p) =>
  `<button class="btn tie-btn pop" style="--h:${p.hue}" data-act="out" data-id="${p.id}">${badge(p)}<span>${esc(p.name)}</span></button>`;

export function tieScreen() {
  render(
    `<section class="screen center">
      <h2 class="h2 pop">${t('tie.h')}</h2>
      <p class="lede pop">${t('tie.lede', { names: joinNames(state.tied) })}</p>
      <p class="fine pop">${t('tie.fine')}</p>
      <div class="tie-grid">${state.tied.map(tieButton).join('')}</div>
      <button class="btn btn-ghost pop" data-act="revote">${t('tie.revote')}</button>
    </section>`,
    {
      out: (btn) => voteOut(state.players[Number(btn.dataset.id)]),
      revote: () => {
        resetVotes();
        go('vote', t('wipe.revote'));
      },
    }
  );
}
