// The "Gimme feedback!" button: opens an email to the developer. Shown on the home
// screen and the game over screen only, so it never gets in the way mid-game.

import { FEEDBACK_EMAIL } from '../game/config.js';
import { t } from '../i18n/index.js';

const MAILTO = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Oddball feedback')}`;

export const feedbackButton = () => `<a class="feedback-link pop" href="${MAILTO}">${t('feedback')}</a>`;
