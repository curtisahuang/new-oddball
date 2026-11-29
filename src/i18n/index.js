// Interface text for every supported language.
//
// t('key', { var: value }) looks up a string in the current language (falling back to
// English) and fills in {var} placeholders. Placeholder values are inserted as-is, so
// callers must escape anything user-typed (player names) before passing it in.
// Some strings contain simple HTML (<b>, <i>) and are meant to be inserted as HTML.
//
// The secret words themselves live in ../words and are not translated.

import en from './en.js';
import zhHant from './zh-hant.js';
import zhHans from './zh-hans.js';
import ja from './ja.js';

// label: the language's own name; hint: its English name, shown under it in the menu.
export const LANGS = {
  en: { label: 'English', hint: '', html: 'en' },
  'zh-Hant': { label: '繁體中文', hint: 'Traditional Chinese', html: 'zh-Hant' },
  'zh-Hans': { label: '简体中文', hint: 'Simplified Chinese', html: 'zh-Hans' },
  ja: { label: '日本語', hint: 'Japanese', html: 'ja' },
};

export const STRINGS = { en, 'zh-Hant': zhHant, 'zh-Hans': zhHans, ja };

const STORAGE_KEY = 'oddball.lang';
const listeners = [];

// Use a saved choice if there is one, otherwise guess from the browser's languages.
function detect() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGS[saved]) return saved;
  } catch (e) {}
  for (const raw of navigator.languages || [navigator.language || 'en']) {
    const l = String(raw).toLowerCase();
    if (l.startsWith('ja')) return 'ja';
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-Hant' : 'zh-Hans';
    if (l.startsWith('en')) return 'en';
  }
  return 'en';
}

let lang = detect();
document.documentElement.lang = LANGS[lang].html;

export const getLang = () => lang;

// Run `fn(code)` whenever the language changes.
export const onLangChange = (fn) => listeners.push(fn);

export function setLang(code) {
  if (!LANGS[code] || code === lang) return;
  lang = code;
  document.documentElement.lang = LANGS[code].html;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch (e) {}
  listeners.forEach((fn) => fn(code));
}

export function t(key, vars = {}) {
  const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return String(s).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

// A list of strings (e.g. 'quips') in the current language.
export const list = (key) => STRINGS[lang][key] || STRINGS.en[key] || [];
