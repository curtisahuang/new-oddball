// "How many players?" screen, with the word bank region picker.

import { render, go } from '../ui/router.js';
import { $, $$, restartAnim, shake, toast } from '../ui/dom.js';
import { state, setRegion } from '../game/state.js';
import { MIN_PLAYERS, MAX_PLAYERS } from '../game/config.js';
import { WORD_PACKS } from '../words/index.js';
import { t } from '../i18n/index.js';
import { esc, hueFor } from '../utils.js';

// One coloured dot per player, using the same hues as the player badges.
const faces = () =>
  Array.from({ length: state.count }, (_, i) => `<span class="face" style="--i:${i};--h:${hueFor(i, state.count)}"></span>`).join('');

// A region's name in the current language, falling back to its label in the word pack.
const regionName = (code) => {
  const key = `region.${code}`;
  const name = t(key);
  return name === key ? WORD_PACKS[code].label : name;
};

const regionChips = () =>
  Object.entries(WORD_PACKS)
    .map(([code, pack]) => {
      const on = code === state.region;
      return `<button class="region-chip ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-act="region" data-region="${code}"><span class="flag">${pack.flag}</span>${esc(regionName(code))}</button>`;
    })
    .join('');

function changeCount(delta) {
  const next = state.count + delta;
  if (next < MIN_PLAYERS || next > MAX_PLAYERS) {
    shake($('#stepper'));
    toast(next < MIN_PLAYERS ? t('count.tooFew', { min: MIN_PLAYERS }) : t('count.tooMany', { max: MAX_PLAYERS }));
    return;
  }
  state.count = next;
  const num = $('#countNum');
  num.textContent = next;
  restartAnim(num, 'bump');
  $('#faces').innerHTML = faces();
}

function pickRegion(btn) {
  setRegion(btn.dataset.region);
  $$('.region-chip').forEach((chip) => {
    const on = chip.dataset.region === state.region;
    chip.classList.toggle('on', on);
    chip.setAttribute('aria-checked', on);
  });
  restartAnim(btn, 'bump');
}

export function countScreen() {
  render(
    `<section class="screen center">
      <h2 class="h2 pop">${t('count.h')}</h2>
      <p class="lede pop">${t('count.lede', { min: MIN_PLAYERS, max: MAX_PLAYERS })}</p>
      <div class="region pop">
        <span class="region-label">${t('count.where')}</span>
        <div class="region-chips" role="radiogroup" aria-label="${t('count.regionAria')}">${regionChips()}</div>
      </div>
      <div class="stepper pop" id="stepper">
        <button class="btn btn-round" data-act="dec" aria-label="${t('count.fewer')}">−</button>
        <div class="count-num" id="countNum" aria-live="polite">${state.count}</div>
        <button class="btn btn-round" data-act="inc" aria-label="${t('count.more')}">+</button>
      </div>
      <div class="faces pop" id="faces">${faces()}</div>
      <button class="btn btn-primary btn-xl pop" data-act="next">${t('count.next')}</button>
    </section>`,
    {
      dec: () => changeCount(-1),
      inc: () => changeCount(1),
      region: pickRegion,
      next: () => go('names'),
    }
  );
}
