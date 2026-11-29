// "CREW WINS!" / "ODDBALL WINS!" screen, revealing both secret words.

import { render, go } from '../ui/router.js';
import { letters, chip } from '../ui/components.js';
import { burst } from '../ui/confetti.js';
import { feedbackButton } from '../ui/feedback.js';
import { startGame } from './words.js';
import { state } from '../game/state.js';
import { oddball, categoryName } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc, longestWord } from '../utils.js';

const wordCard = (cls, label, word) =>
  `<div class="word-card ${cls}"><span class="wc-label">${label}</span><span class="wc-word" style="--len:${longestWord(word)}">${esc(word)}</span></div>`;

export function gameOverScreen() {
  const odd = oddball();
  const crewWon = state.winner === 'crew';
  const name = esc(odd.name);
  render(
    `<section class="screen center gameover ${crewWon ? 'crew' : 'imp'}">
      <h2 class="headline pop"><span class="logo logo-sm">${letters(crewWon ? t('over.crew') : t('over.odd'))}</span></h2>
      <p class="lede pop">${crewWon ? t('over.crewLede', { name }) : t('over.oddLede', { name })}</p>
      ${chip(t('secret.category') + esc(categoryName()), 'cat', 'pop')}
      <div class="words-reveal pop">
        ${wordCard('crew-card', t('over.crewWord'), state.pair.crew)}
        <div class="vs">${t('over.vs')}</div>
        ${wordCard('imp-card', t('over.oddWord', { name }), state.pair.oddball)}
      </div>
      <div class="actions stack pop">
        <button class="btn btn-primary btn-xl" data-act="again">${t('over.again')}</button>
        <button class="btn btn-ghost" data-act="change">${t('over.change')}</button>
      </div>
      ${feedbackButton()}
    </section>`,
    {
      again: startGame,
      change: () => go('count'),
    }
  );
  setTimeout(() => burst(220), 300);
  setTimeout(() => burst(140), 1100);
}
