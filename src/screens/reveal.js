// The dramatic "...is OUTTA HERE!" reveal after someone is voted out.

import { render, go } from '../ui/router.js';
import { $, restartAnim, shake, flash } from '../ui/dom.js';
import { burst } from '../ui/confetti.js';
import { state } from '../game/state.js';
import { eliminate, nextRound } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc, reduceMotion } from '../utils.js';

const SUSPENSE_MS = 2400;

// Vote a player out and head to the reveal.
export function voteOut(p) {
  eliminate(p);
  go('reveal', t('wipe.dun'));
}

function nextLabel() {
  if (state.winner === 'crew') return t('reveal.seeWho');
  if (state.winner === 'oddball') return t('reveal.uhoh');
  return t('reveal.next', { n: state.round + 1 });
}

// Never show the eliminated player's word here: it would tip off the oddball.
// Both words are revealed on the game over screen.
function verdictMessage(p) {
  if (p.isOddball) return t('reveal.caught');
  return state.winner === 'oddball' ? t('reveal.lastTwo') : t('reveal.still');
}

function next() {
  if (state.winner === 'crew') go('gameOver', t('wipe.crewWins'));
  else if (state.winner === 'oddball') go('gameOver', t('wipe.oddWins'));
  else {
    nextRound();
    go('statement', t('wipe.round', { n: state.round }));
  }
}

// After the drumroll: swap the dots for the verdict, with a flash and shake.
function revealVerdict() {
  const suspense = $('#suspense');
  const verdict = $('#verdict');
  if (!suspense || !verdict || state.revealed) return;
  state.revealed = true;
  suspense.hidden = true;
  verdict.hidden = false;
  restartAnim(verdict, 'slam-in');
  flash();
  shake($('#stage'));
  if (state.out.isOddball) burst(120);
}

export function revealScreen() {
  const p = state.out;
  render(
    `<section class="screen center reveal">
      <p class="lede pop">${t('reveal.lede')}</p>
      <div class="big-name pop" style="--h:${p.hue}">${esc(p.name)}</div>
      <p class="lede pop">${t('reveal.out')}</p>
      <div class="suspense" id="suspense" aria-label="${t('reveal.aria')}" ${state.revealed ? 'hidden' : ''}><span></span><span></span><span></span></div>
      <div class="verdict-wrap" id="verdict" ${state.revealed ? '' : 'hidden'}>
        <div class="verdict ${p.isOddball ? 'good' : 'bad'}">${p.isOddball ? t('reveal.odd') : t('reveal.notOdd')}</div>
        <p class="lede">${verdictMessage(p)}</p>
        <button class="btn btn-primary btn-xl" data-act="next">${nextLabel()}</button>
      </div>
    </section>`,
    { next }
  );
  // Re-drawn after the big moment (e.g. a language switch): don't replay it.
  if (!state.revealed) setTimeout(revealVerdict, reduceMotion ? 300 : SUSPENSE_MS);
}
