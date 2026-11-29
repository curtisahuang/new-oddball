// "Let's play ODDBALL!" start screen.

import { render, go } from '../ui/router.js';
import { letters } from '../ui/components.js';
import { feedbackButton } from '../ui/feedback.js';
import { MIN_PLAYERS, MAX_PLAYERS } from '../game/config.js';
import { t } from '../i18n/index.js';

export function titleScreen() {
  render(
    `<section class="screen center">
      <h1 class="headline pop">
        <span class="small-line">${t('title.small')}</span>
        <span class="logo">${letters('ODDBALL!')}</span>
      </h1>
      <p class="lede pop">${t('title.lede')}</p>
      <button class="btn btn-primary btn-xl pop" data-act="start">${t('title.go')}</button>
      <p class="fine pop">${t('title.fine', { min: MIN_PLAYERS, max: MAX_PLAYERS })}</p>
      ${feedbackButton()}
    </section>`,
    { start: () => go('count') }
  );
}
