// The rules of Oddball: dealing words, taking turns, counting votes and deciding who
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
  state.votes = {};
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

export const resetVotes = () => {
  state.votes = {};
};

export const totalVotes = () =>
  Object.entries(state.votes).reduce((sum, [id, v]) => sum + (state.players[id].alive ? v : 0), 0);

// Make sure every player still in the game has a vote count (starting at 0).
export const ensureVoteCounts = () => alive().forEach((p) => (state.votes[p.id] = state.votes[p.id] || 0));

// Add (+1) or remove (-1) a vote for a player. Each player still in has one vote.
// Returns 'ok', 'full' (all votes already cast) or 'empty' (they have none to remove).
export function changeVote(id, delta) {
  if (delta > 0 && totalVotes() >= alive().length) return 'full';
  if (delta < 0 && state.votes[id] === 0) return 'empty';
  state.votes[id] += delta;
  return 'ok';
}

// The most votes anyone has, or 0 if nobody has voted yet.
export const topVoteCount = () => Math.max(0, ...alive().map((p) => state.votes[p.id]));

// Who's out: { out: player } for a clear result, or { tied: [players] } for a tie.
export function tallyVotes() {
  const top = topVoteCount();
  const leaders = alive().filter((p) => state.votes[p.id] === top);
  if (leaders.length > 1) {
    state.tied = leaders;
    return { tied: leaders };
  }
  return { out: leaders[0] };
}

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
