// Screen switching. Screens register by name, and every change of screen plays the
// flashy wipe transition. Screens never import each other: they call go('name').

import { $, $$, restartAnim } from './dom.js';
import { wait } from '../utils.js';

let screens = {};
let current = null;
let busy = false;
const leaveHooks = [];

export const registerScreens = (map) => {
  screens = map;
};

// Run `fn` just before any screen is swapped out (e.g. to close a pop-up).
export const onLeave = (fn) => leaveHooks.push(fn);

// True while a transition is playing; taps are ignored then.
export const isBusy = () => busy;

export const currentScreen = () => current;

// Put a screen's HTML on stage. `actions` maps each data-act="name" to a click handler.
export function render(html, actions = {}) {
  const stage = $('#stage');
  stage.innerHTML = html;
  // Stagger the pop-in animation of each .pop element in order. Once an element has
  // popped in, drop the class: otherwise any later animation change on it (e.g. a vote
  // card being un-picked) makes the browser replay the pop-in from scratch.
  $$('.pop', stage).forEach((el, i) => {
    el.style.setProperty('--d', i);
    el.addEventListener('animationend', function done(e) {
      if (e.target !== el || !e.animationName.startsWith('popIn')) return;
      el.classList.remove('pop');
      el.removeEventListener('animationend', done);
    });
  });
  stage.onclick = (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || busy) return;
    const fn = actions[btn.dataset.act];
    if (fn) fn(btn, e);
  };
}

// Draw a screen straight away, with no transition (used at start-up).
export function show(name) {
  current = name;
  screens[name]();
}

// Wipe to a screen, optionally flashing a big `label` mid-wipe (e.g. "Round 2!").
export async function go(name, label = '') {
  if (busy) return;
  busy = true;
  const wipe = $('#wipe');
  const wipeLabel = $('#wipeLabel');
  wipeLabel.textContent = label;
  wipeLabel.classList.toggle('has', !!label);
  wipe.classList.remove('out');
  restartAnim(wipe, 'in');
  await wait(label ? 1150 : 720);
  leaveHooks.forEach((fn) => fn());
  show(name);
  window.scrollTo(0, 0);
  wipe.classList.remove('in');
  wipe.classList.add('out');
  await wait(720);
  wipe.classList.remove('out');
  busy = false;
}
