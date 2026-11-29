// The rules of Oddball: dealing words, taking turns, voting someone out and deciding who
// wins. No HTML here; screens call these and then draw whatever changed.

import { state } from './state.js';
import { groupsForRegion } from '../words/index.js';
import { t } from '../i18n/index.js';
import { pick, shuffle, hueFor } from '../utils.js';

export const alive = () => state.players.filter((p) => p.alive);
export const oddball = () => state.players.find((p) => p.isOddball);

// The category hint for the current words, in the current language.
export const categoryName = () => t(`cat.${state.pair.category}`);

// Player i's name, or a default like "Player 3" if they left it blank.
export const playerName = (i) => (state.names[i] || '').trim() || t('player', { n: i + 1 });

// The first name that's used twice (ignoring case), or null if all are different.
export function findDuplicateName() {
  const seen = new Set();
  for (let i = 0; i < state.count; i++) {
    const name = playerName(i);
    const key = name.toLowerCase();
    if (seen.has(key)) return name;
    seen.add(key);
  }
  return null;
}

// ---------- Dealing ----------

// Draw a group of related words, then pick two different words from it at random:
// one for the crew, one for the oddball. Any word can end up on either side.
function drawPair() {
  if (!state.deck.length) state.deck = shuffle(groupsForRegion(state.region));
  const { category, words } = state.deck.pop();
  const [crew, odd] = shuffle(words);
  return { crew, oddball: odd, category };
}

// Deal a fresh group of words and pick a new oddball for the current players,
// resetting the game back to the start of round 1.
export function dealWords() {
  state.pair = drawPair();
  const oddIdx = Math.floor(Math.random() * state.players.length);
  state.players.forEach((p, i) => {
    p.isOddball = i === oddIdx;
    p.word = p.isOddball ? state.pair.oddball : state.pair.crew;
    p.alive = true;
  });
  state.round = 1;
  state.starterRound = 0;
  state.voteChoice = null;
  state.peeked = new Set();
  state.shown = null;
  state.winner = null;
  state.out = null;
}

// Seat the players from the names entered and deal the first words.
export function setUpGame() {
  state.players = Array.from({ length: state.count }, (_, i) => ({
    id: i,
    name: playerName(i),
    hue: hueFor(i, state.count),
  }));
  dealWords();
}

// ---------- Statements ----------

// Who speaks first this round, and the order everyone goes in. The starter is picked
// once per round, so asking again (e.g. after a language switch) gives the same answer.
export function speakingOrder() {
  const list = alive();
  if (state.starterRound !== state.round || !list.some((p) => p.id === state.starterId)) {
    state.starterId = pick(list).id;
    state.starterRound = state.round;
  }
  const idx = list.findIndex((p) => p.id === state.starterId);
  return { starter: list[idx], order: [...list.slice(idx), ...list.slice(0, idx)] };
}

// ---------- Voting ----------
// Players vote out loud (and settle any tie by talking it over); the app just records
// who the group picked. Tapping the picked player again clears the choice.

export const clearVoteChoice = () => {
  state.voteChoice = null;
};

export function toggleVoteChoice(id) {
  state.voteChoice = state.voteChoice === id ? null : id;
  return state.voteChoice;
}

// The player currently picked to be voted out, or null.
export const votedPlayer = () => (state.voteChoice === null ? null : state.players[state.voteChoice]);

// ---------- Elimination ----------

// Vote a player out and decide whether the game is over: the crew wins if they caught
// the oddball; the oddball wins once only two players are left.
export function eliminate(p) {
  p.alive = false;
  state.out = p;
  state.revealed = false;
  if (p.isOddball) state.winner = 'crew';
  else if (alive().length <= 2) state.winner = 'oddball';
  else state.winner = null;
}

export const nextRound = () => {
  state.round += 1;
};
