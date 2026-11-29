// "Who's the oddball?" screen: tally everyone's votes with +/− buttons.

import { render, go } from '../ui/router.js';
import { $, restartAnim, shake, toast } from '../ui/dom.js';
import { badge, chip, actionBar, listClass, screenClass } from '../ui/components.js';
import { voteOut } from './reveal.js';
import { state } from '../game/state.js';
import { alive, ensureVoteCounts, changeVote, totalVotes, topVoteCount, tallyVotes } from '../game/rules.js';
import { t } from '../i18n/index.js';
import { esc } from '../utils.js';

const voteRow = (p) => `<div class="vote-row card pop" data-id="${p.id}">
    ${badge(p)}
    <span class="pname">${esc(p.name)}</span>
    <button class="btn btn-round btn-sm" data-act="minus" data-id="${p.id}" aria-label="${t('vote.minus', { name: esc(p.name) })}">−</button>
    <span class="vote-count" aria-live="polite">${state.votes[p.id]}</span>
    <button class="btn btn-round btn-sm" data-act="plus" data-id="${p.id}" aria-label="${t('vote.plus', { name: esc(p.name) })}">+</button>
  </div>`;

// Highlight whoever's leading, and only allow locking in once every vote is cast.
function updateVoteUI() {
  const players = alive();
  const top = topVoteCount();
  players.forEach((p) => {
    $(`.vote-row[data-id="${p.id}"]`).classList.toggle('leading', top > 0 && state.votes[p.id] === top);
  });
  const total = totalVotes();
  const left = players.length - total;
  $('#voteProgress').textContent = left === 0 ? t('vote.allIn') : t('vote.progress', { total, count: players.length, left });
  $('#lockBtn').disabled = left !== 0;
}

function onVote(id, delta) {
  const row = $(`.vote-row[data-id="${id}"]`);
  const result = changeVote(id, delta);
  if (result === 'full') {
    toast(t('vote.tooMany', { max: alive().length }));
    shake($('#voteProgress'));
    return;
  }
  if (result === 'empty') {
    shake(row);
    return;
  }
  const countEl = $('.vote-count', row);
  countEl.textContent = state.votes[id];
  restartAnim(countEl, 'bump');
  updateVoteUI();
}

function lockIn() {
  const result = tallyVotes();
  if (result.tied) go('tie', t('wipe.tie'));
  else voteOut(result.out);
}

export function voteScreen() {
  ensureVoteCounts();
  render(
    `<section class="${screenClass(alive().length)}">
      <div class="chips pop">${chip(t('statement.round', { n: state.round }))}</div>
      <h2 class="h2 pop">${t('vote.h')}</h2>
      <p class="lede pop">${t('vote.lede')}</p>
      <div class="${listClass(alive().length)}">${alive().map(voteRow).join('')}</div>
      ${actionBar(`<p class="progress" id="voteProgress"></p>
        <button class="btn btn-primary btn-xl" data-act="lock" id="lockBtn">${t('vote.lock')}</button>`)}
    </section>`,
    {
      plus: (btn) => onVote(Number(btn.dataset.id), 1),
      minus: (btn) => onVote(Number(btn.dataset.id), -1),
      lock: lockIn,
    }
  );
  updateVoteUI();
}
