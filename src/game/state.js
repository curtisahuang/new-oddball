// The single source of truth for the current game. Screens read from it and call
// the functions in ./rules.js to change it.

import { DEFAULT_PLAYERS, DEFAULT_REGION } from './config.js';
import { WORD_PACKS } from '../words/index.js';

export const state = {
  region: DEFAULT_REGION,
  count: DEFAULT_PLAYERS,
  names: [], // what was typed; blanks get a default "Player N" name
  players: [], // { id, name, hue, word, isOddball, alive }
  pair: null, // { crew, oddball, category }
  round: 1,
  starterRound: 0, // which round `starterId` was picked for
  starterId: null,
  votes: {}, // player id -> votes this round
  tied: [], // players tied for most votes
  out: null, // the player just voted out
  revealed: false, // has the current elimination verdict been shown yet?
  winner: null, // 'crew' | 'oddball'
  peeked: new Set(), // ids of players who have looked at their word
  shown: null, // id of the player whose word is showing right now
  deck: [], // word groups left to deal in this region, in random order
};

// Remember the chosen region on this device (storage can be unavailable, e.g. private mode).
const REGION_KEY = 'oddball.region';

export function loadRegion() {
  try {
    const saved = localStorage.getItem(REGION_KEY);
    if (saved && WORD_PACKS[saved]) state.region = saved;
  } catch (e) {}
}

export function setRegion(code) {
  if (!WORD_PACKS[code] || code === state.region) return;
  state.region = code;
  state.deck = []; // reshuffle from the new region's pack
  try {
    localStorage.setItem(REGION_KEY, code);
  } catch (e) {}
}
