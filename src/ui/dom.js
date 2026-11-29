// DOM shortcuts and small visual effects.

export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

// Replay a CSS animation class, even if it's already applied.
export function restartAnim(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

export const shake = (el) => restartAnim(el, 'shake');

// A quick white flash over the whole screen.
export const flash = () => restartAnim(document.body, 'flash');

let toastTimer;
// Show a short message at the bottom of the screen.
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  restartAnim(el, 'show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
