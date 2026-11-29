// Entry point: wire up the screens and language picker, then start.

import { registerScreens, onLeave, show, go, isBusy, currentScreen } from './ui/router.js';
import { screens } from './screens/index.js';
import { saveNames } from './screens/names.js';
import { closePeekModal } from './ui/peek-modal.js';
import { initLangPicker } from './ui/lang-picker.js';
import { loadRegion } from './game/state.js';
import { setLang } from './i18n/index.js';

registerScreens(screens);
onLeave(closePeekModal);
loadRegion();

// Switching language re-draws the current screen in place; the game carries on.
initLangPicker(async (code) => {
  if (isBusy()) return; // mid-transition: pick again in a moment
  if (currentScreen() === 'names') saveNames(); // keep anything typed so far
  setLang(code);
  await go(currentScreen());
});

show('title');
