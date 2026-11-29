// "Who's the oddball?" screen: the group votes out loud (and talks any tie through),
// then taps the player they picked and confirms to vote them out.

import { render } from '../ui/router.js';
import { $, $$, restartAnim } from '../ui/dom.js';
import { badge, chip, actionBar, screenClass } from '../ui/components.js';
import { voteOut } from './reveal.js';
import { state } from '../game/state.js';
import { alive, toggleVoteChoice, votedPlayer } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc, longestWord } from '../utils.js';

const pickButton = (p) => {
  const on = state.voteChoice === p.id;
  return `<button class="vote-pick pop ${on ? 'on' : ''}" style="--h:${p.hue}" data-act="pick" data-id="${p.id}" aria-pressed="${on}">
      ${badge(p)}<span class="pname" style="--len:${longestWord(p.name)}">${esc(p.name)}</span>
    </button>`;
};

// Highlight the picked player and name them on the confirm button.
function updateChoice() {
  const chosen = votedPlayer();
  $$('.vote-pick').forEach((btn) => {
    const on = chosen && Number(btn.dataset.id) === chosen.id;
    btn.classList.toggle('on', !!on);
    btn.setAttribute('aria-pressed', !!on);
  });
  const confirm = $('#confirmVote');
  confirm.disabled = !chosen;
  confirm.textContent = chosen ? t('vote.confirm', { name: chosen.name }) : t('vote.pick');
}

function pick(btn) {
  const chosen = toggleVoteChoice(Number(btn.dataset.id));
  updateChoice();
  // Same bounce for every card (deselecting just eases back via the CSS transition).
  if (chosen !== null) restartAnim(btn, 'just-picked');
}

function confirm() {
  const chosen = votedPlayer();
  if (chosen) voteOut(chosen);
}

export function voteScreen() {
  render(
    `<section class="${screenClass(alive().length)}">
      <div class="chips pop">${chip(t('statement.round', { n: state.round }))}</div>
      <h2 class="h2 pop">${t('vote.h')}</h2>
      <p class="lede pop">${t('vote.lede')}</p>
      <div class="vote-grid">${alive().map(pickButton).join('')}</div>
      ${actionBar(`<button class="btn btn-primary btn-xl" data-act="confirm" id="confirmVote"></button>`)}
    </section>`,
    { pick, confirm }
  );
  updateChoice();
}
