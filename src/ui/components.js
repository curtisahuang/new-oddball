// Reusable bits of UI shared by several screens.

import { esc } from '../utils.js';
import { shake } from './dom.js';

// Split text into individually animated letters. Words separated by spaces stay
// unbreakable; text without spaces (e.g. Chinese/Japanese) may wrap between characters.
export function letters(text) {
  let i = 0;
  const chars = (word) => [...word].map((ch) => `<span class="ltr" style="--i:${i++}">${esc(ch)}</span>`).join('');
  if (!/\s/.test(text.trim())) return chars(text);
  return text
    .split(' ')
    .map((word) => `<span class="word">${chars(word)}</span>`)
    .join(' ');
}

const initial = (name) => esc([...name.trim()][0] || '?').toUpperCase();

// A round coloured avatar with the player's first letter.
export const badge = (p) => `<span class="badge" style="--h:${p.hue}">${initial(p.name)}</span>`;

// A screen's main button(s), grouped with any progress text above them. It sits in the
// page after the list and scrolls with it.
export const actionBar = (inner) => `<div class="action-bar pop">${inner}</div>`;

// With lots of players, lists get compact rows (and two columns on wider screens).
export const MANY_PLAYERS = 8;
export const listClass = (count) => (count >= MANY_PLAYERS ? 'list many' : 'list');
export const screenClass = (count) => (count >= MANY_PLAYERS ? 'screen wide' : 'screen');

// A tilted pill label. variant: '' (pink), 'alt' (cyan) or 'cat' (yellow).
export const chip = (text, variant = '', extraClass = '') =>
  `<span class="chip${variant ? ` chip-${variant}` : ''}${extraClass ? ` ${extraClass}` : ''}">${text}</span>`;

// Ask for a second tap within a few seconds before running `action`, so nobody
// triggers it by accident. The button shows `label` while it's waiting.
export function confirmTap(btn, label, action) {
  if (btn.dataset.armed) return action();
  const original = btn.textContent;
  btn.dataset.armed = '1';
  btn.textContent = label;
  btn.classList.add('armed');
  shake(btn);
  setTimeout(() => {
    if (!btn.isConnected) return;
    delete btn.dataset.armed;
    btn.textContent = original;
    btn.classList.remove('armed');
  }, 3000);
}
