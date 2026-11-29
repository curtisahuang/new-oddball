// The language dropdown in the top-right corner: a button plus a listbox, styled to
// match the game. Works with mouse, touch and keyboard: arrows/Home/End move,
// Enter/Space choose, Escape/Tab close, and tapping anywhere else closes it.

import { $, $$ } from './dom.js';
import { LANGS, getLang, onLangChange, t } from '../i18n/index.js';

const CODES = Object.keys(LANGS);
const CHECK_ICON = `<svg class="lang-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>`;

let picker, button, menu, current;
let active = 0; // index of the highlighted option while the menu is open
let onChoose = () => {};

function optionHtml(code) {
  const l = LANGS[code];
  const on = code === getLang();
  return `<li class="lang-option ${on ? 'on' : ''}" role="option" id="lang-opt-${code}" data-lang="${code}" aria-selected="${on}" lang="${l.html}">
      <span class="lang-text"><span class="lang-name">${l.label}</span>${l.hint ? `<span class="lang-hint" lang="en">${l.hint}</span>` : ''}</span>
      ${CHECK_ICON}
    </li>`;
}

// Redraw the button label and options for the current language.
function refresh() {
  const { label } = LANGS[getLang()];
  button.setAttribute('aria-label', `${t('lang.aria')}: ${label}`);
  menu.setAttribute('aria-label', t('lang.aria'));
  current.textContent = label;
  menu.innerHTML = CODES.map(optionHtml).join('');
}

function setActive(i) {
  active = (i + CODES.length) % CODES.length;
  $$('.lang-option', menu).forEach((el, idx) => el.classList.toggle('active', idx === active));
  menu.setAttribute('aria-activedescendant', `lang-opt-${CODES[active]}`);
}

const isOpen = () => !menu.hidden;

function open() {
  menu.hidden = false;
  picker.classList.add('open');
  button.setAttribute('aria-expanded', 'true');
  setActive(CODES.indexOf(getLang()));
  menu.focus();
}

function close(returnFocus = false) {
  if (!isOpen()) return;
  menu.hidden = true;
  picker.classList.remove('open');
  button.setAttribute('aria-expanded', 'false');
  if (returnFocus) button.focus();
}

function choose(code) {
  close(true);
  if (code !== getLang()) onChoose(code);
}

function onMenuKey(e) {
  const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: CODES.length - 1 };
  if (e.key in moves) {
    e.preventDefault();
    setActive(moves[e.key]);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    choose(CODES[active]);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    close(true);
  } else if (e.key === 'Tab') {
    close();
  }
}

// Wire up the picker. `handleChoose(code)` is called when the user picks a new language.
export function initLangPicker(handleChoose) {
  picker = $('#langPicker');
  button = $('#langButton');
  menu = $('#langMenu');
  current = $('#langCurrent');
  onChoose = handleChoose;

  button.addEventListener('click', () => (isOpen() ? close() : open()));
  button.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      open();
    }
  });
  menu.addEventListener('click', (e) => {
    const opt = e.target.closest('.lang-option');
    if (opt) choose(opt.dataset.lang);
  });
  menu.addEventListener('mousemove', (e) => {
    const opt = e.target.closest('.lang-option');
    if (opt) setActive(CODES.indexOf(opt.dataset.lang));
  });
  menu.addEventListener('keydown', onMenuKey);
  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !picker.contains(e.target)) close();
  });

  onLangChange(refresh);
  refresh();
}
