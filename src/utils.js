// Small, framework-free helpers shared across the app.

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Escape text for safe insertion into HTML.
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Resolve after `ms` milliseconds (much shorter when the user prefers reduced motion).
export const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 120) : ms));

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// A shuffled copy of `arr` (Fisher–Yates).
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Length of the longest single word, so long words can shrink instead of breaking mid-word.
export const longestWord = (text) => Math.max(...text.split(/\s+/).map((w) => [...w].length));

// A colour hue for player `i` of `count`, spread evenly around the colour wheel.
export const hueFor = (i, count) => Math.round((i * 360) / count);
