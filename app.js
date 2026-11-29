(() => {
  'use strict';

  // ---------- Helpers ----------
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const stage = $('#stage');
  const wipe = $('#wipe');
  const wipeLabel = $('#wipeLabel');
  const toastEl = $('#toast');
  const MIN_PLAYERS = 4;
  const MAX_PLAYERS = 12;
  const FEEDBACK_EMAIL = 'curtisahuang+oddball@gmail.com';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { t } = window.I18N;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 120) : ms));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Split text into individually animated letters. Words separated by spaces stay
  // unbreakable; text without spaces (e.g. Chinese/Japanese) may wrap between characters.
  const letters = (text) => {
    let i = 0;
    const chars = (word) => [...word].map((ch) => `<span class="ltr" style="--i:${i++}">${esc(ch)}</span>`).join('');
    if (!/\s/.test(text.trim())) return chars(text);
    return text
      .split(' ')
      .map((word) => `<span class="word">${chars(word)}</span>`)
      .join(' ');
  };
  // Length of the longest single word, so long words can shrink instead of breaking mid-word.
  const longestWord = (text) => Math.max(...text.split(/\s+/).map((w) => [...w].length));
  const initial = (name) => esc([...name.trim()][0] || '?').toUpperCase();
  const badge = (p) => `<span class="badge" style="--h:${p.hue}">${initial(p.name)}</span>`;
  const categoryName = () => t(`cat.${state.pair.category}`);
  const playerName = (i) => (state.names[i] || '').trim() || t('player', { n: i + 1 });

  function restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  const shake = (el) => restartAnim(el, 'shake');

  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    restartAnim(toastEl, 'show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function flash() {
    restartAnim(document.body, 'flash');
  }

  // ---------- State ----------
  const state = {
    region: 'UK',
    count: 6,
    names: [], // what was typed; blanks get a default "Player N" name
    players: [], // { id, name, hue, word, isOddball, alive }
    pair: null, // { crew, oddball, category }
    round: 1,
    starterRound: 0, // which round `starterId` was picked for
    starterId: null,
    votes: {},
    tied: [],
    out: null,
    revealed: false, // has the current elimination verdict been shown yet?
    winner: null, // 'crew' | 'oddball'
    peeked: new Set(),
    shown: null,
    deck: [],
  };

  const alive = () => state.players.filter((p) => p.alive);
  const oddball = () => state.players.find((p) => p.isOddball);

  // Remember the chosen region on this device (storage can be unavailable, e.g. private mode).
  const REGION_KEY = 'oddball.region';
  try {
    const saved = localStorage.getItem(REGION_KEY);
    if (saved && window.WORD_PACKS[saved]) state.region = saved;
  } catch (e) {}

  function setRegion(code) {
    if (!window.WORD_PACKS[code] || code === state.region) return;
    state.region = code;
    state.deck = []; // reshuffle from the new region's pack
    try {
      localStorage.setItem(REGION_KEY, code);
    } catch (e) {}
  }

  // Turn { Category: [[words], ...] } into [{ category, words }, ...].
  const withCategory = (byCategory = {}) =>
    Object.entries(byCategory).flatMap(([category, groups]) => groups.map((words) => ({ category, words })));

  // Draw a group of related words (2 or more), then pick two different words from it at
  // random: one for the crew, one for the oddball. Any word can end up on either side.
  function drawPair() {
    if (!state.deck.length) {
      // Everyday groups shared by every region, plus this region's local ones.
      state.deck = shuffle([...withCategory(window.COMMON_GROUPS), ...withCategory(window.WORD_PACKS[state.region].groups)]);
    }
    const { category, words } = state.deck.pop();
    const [crew, oddball] = shuffle(words);
    return { crew, oddball, category };
  }

  // ---------- Rendering + transitions ----------
  let busy = false;
  let currentScreen = null;

  function render(html, actions = {}) {
    stage.innerHTML = html;
    $$('.pop', stage).forEach((el, i) => el.style.setProperty('--d', i));
    stage.onclick = (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn || btn.disabled || busy) return;
      const fn = actions[btn.dataset.act];
      if (fn) fn(btn, e);
    };
  }

  async function go(screenFn, label = '') {
    if (busy) return;
    busy = true;
    wipeLabel.textContent = label;
    wipeLabel.classList.toggle('has', !!label);
    wipe.classList.remove('out');
    restartAnim(wipe, 'in');
    await wait(label ? 1150 : 720);
    closeModal();
    currentScreen = screenFn;
    screenFn();
    window.scrollTo(0, 0);
    wipe.classList.remove('in');
    wipe.classList.add('out');
    await wait(720);
    wipe.classList.remove('out');
    busy = false;
  }

  // ---------- Screens ----------
  // Every screen can be re-drawn at any time (e.g. after a language change) without
  // changing the game: anything random is decided once and kept in `state`.

  function titleScreen() {
    render(
      `<section class="screen center">
        <h1 class="headline pop">
          <span class="small-line">${t('title.small')}</span>
          <span class="logo">${letters('ODDBALL!')}</span>
        </h1>
        <p class="lede pop">${t('title.lede')}</p>
        <button class="btn btn-primary btn-xl pop" data-act="start">${t('title.go')}</button>
        <p class="fine pop">${t('title.fine', { min: MIN_PLAYERS, max: MAX_PLAYERS })}</p>
      </section>`,
      { start: () => go(countScreen) }
    );
  }

  // One coloured dot per player, using the same hues as the player badges.
  const faces = () =>
    Array.from({ length: state.count }, (_, i) => `<span class="face" style="--i:${i};--h:${Math.round((i * 360) / state.count)}"></span>`).join('');

  function countScreen() {
    render(
      `<section class="screen center">
        <h2 class="h2 pop">${t('count.h')}</h2>
        <p class="lede pop">${t('count.lede', { min: MIN_PLAYERS, max: MAX_PLAYERS })}</p>
        <div class="region pop">
          <span class="region-label">${t('count.where')}</span>
          <div class="region-chips" role="radiogroup" aria-label="${t('count.regionAria')}">
            ${Object.entries(window.WORD_PACKS)
              .map(
                ([code, pack]) =>
                  `<button class="region-chip ${code === state.region ? 'on' : ''}" role="radio" aria-checked="${code === state.region}" data-act="region" data-region="${code}"><span class="flag">${pack.flag}</span>${esc(t(`region.${code}`) === `region.${code}` ? pack.label : t(`region.${code}`))}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="stepper pop" id="stepper">
          <button class="btn btn-round" data-act="dec" aria-label="${t('count.fewer')}">−</button>
          <div class="count-num" id="countNum" aria-live="polite">${state.count}</div>
          <button class="btn btn-round" data-act="inc" aria-label="${t('count.more')}">+</button>
        </div>
        <div class="faces pop" id="faces">${faces()}</div>
        <button class="btn btn-primary btn-xl pop" data-act="next">${t('count.next')}</button>
      </section>`,
      {
        dec: () => setCount(-1),
        inc: () => setCount(1),
        region: (btn) => {
          setRegion(btn.dataset.region);
          $$('.region-chip', stage).forEach((chip) => {
            const on = chip.dataset.region === state.region;
            chip.classList.toggle('on', on);
            chip.setAttribute('aria-checked', on);
          });
          restartAnim(btn, 'bump');
        },
        next: () => go(namesScreen),
      }
    );
  }

  function setCount(delta) {
    const next = state.count + delta;
    if (next < MIN_PLAYERS || next > MAX_PLAYERS) {
      shake($('#stepper'));
      toast(next < MIN_PLAYERS ? t('count.tooFew', { min: MIN_PLAYERS }) : t('count.tooMany', { max: MAX_PLAYERS }));
      return;
    }
    state.count = next;
    const num = $('#countNum');
    num.textContent = next;
    restartAnim(num, 'bump');
    $('#faces').innerHTML = faces();
  }

  function namesScreen() {
    const rows = Array.from({ length: state.count }, (_, i) => {
      const hue = Math.round((i * 360) / state.count);
      return `<label class="name-row card pop">
          <span class="badge" style="--h:${hue}">${i + 1}</span>
          <input class="input" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false"
            enterkeyhint="${i === state.count - 1 ? 'done' : 'next'}" placeholder="${esc(t('player', { n: i + 1 }))}"
            value="${esc(state.names[i] || '')}" data-idx="${i}" aria-label="${esc(t('names.aria', { n: i + 1 }))}">
        </label>`;
    }).join('');

    render(
      `<section class="screen">
        <h2 class="h2 pop">${t('names.h')}</h2>
        <p class="lede pop">${t('names.lede')}</p>
        <div class="list">${rows}</div>
        <p class="error" id="nameErr" role="alert"></p>
        <div class="actions pop">
          <button class="btn btn-ghost" data-act="back">${t('names.back')}</button>
          <button class="btn btn-primary btn-xl" data-act="deal">${t('names.deal')}</button>
        </div>
      </section>`,
      {
        back: () => {
          saveNames();
          go(countScreen);
        },
        deal: () => {
          saveNames();
          const names = Array.from({ length: state.count }, (_, i) => playerName(i));
          const seen = new Set();
          const dupe = names.find((n) => {
            const k = n.toLowerCase();
            if (seen.has(k)) return true;
            seen.add(k);
            return false;
          });
          if (dupe) {
            const err = $('#nameErr');
            err.textContent = t('names.dupe', { name: dupe });
            shake(err);
            return;
          }
          startGame();
        },
      }
    );

    const inputs = $$('.input', stage);
    inputs.forEach((input, i) => {
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (inputs[i + 1]) inputs[i + 1].focus();
        else input.blur();
      });
      input.addEventListener('input', () => ($('#nameErr').textContent = ''));
    });
  }

  function saveNames() {
    state.names = $$('.input', stage).map((inp) => inp.value.trim());
  }

  function startGame() {
    const names = Array.from({ length: state.count }, (_, i) => playerName(i));
    state.players = names.map((name, i) => ({ id: i, name, hue: Math.round((i * 360) / names.length) }));
    dealWords();
    go(wordsScreen, t('wipe.shhh'));
  }

  // Deal a fresh group of words and pick a new oddball for the current players,
  // resetting the game back to the start of round 1.
  function dealWords() {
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

  // Re-roll needs a second tap within a few seconds, so nobody re-deals by accident.
  function confirmTap(btn, label, action) {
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

  async function rerollWords() {
    dealWords();
    await go(wordsScreen, t('wipe.newWords'));
    toast(t('reroll.toast'));
  }

  const rerollButton = () => `<button class="btn btn-link pop" data-act="reroll">${t('reroll.btn')}</button>`;
  const rerollTap = (btn) => confirmTap(btn, t('reroll.confirm'), rerollWords);

  // Secret word rows (used on the words screen and the "forgot your word" modal)
  function wordRows(players) {
    return players
      .map(
        (p) => `<div class="word-row card pop ${state.peeked.has(p.id) ? 'peeked' : ''}" data-id="${p.id}">
          ${badge(p)}
          <span class="pname">${esc(p.name)}</span>
          <button class="btn btn-toggle" data-act="toggle" data-id="${p.id}" aria-pressed="false">${t('peek')}</button>
          <div class="secret"><div><div class="secret-inner"></div></div></div>
        </div>`
      )
      .join('');
  }

  function toggleWord(root, id) {
    const showing = state.shown === id;
    // hide whatever is showing
    $$('.word-row.showing', root).forEach((row) => {
      row.classList.remove('showing');
      const b = $('.btn-toggle', row);
      b.textContent = t('peek');
      b.setAttribute('aria-pressed', 'false');
      setTimeout(() => {
        if (!row.classList.contains('showing')) $('.secret-inner', row).innerHTML = '';
      }, 350);
    });
    state.shown = null;
    if (showing) return;

    const p = state.players[id];
    const row = $(`.word-row[data-id="${id}"]`, root);
    $('.secret-inner', row).innerHTML = `<span class="secret-label">${t('secret.label')}</span><span class="secret-word">${esc(p.word)}</span><span class="category-tag">${t('secret.category')}<b>${esc(categoryName())}</b></span><span class="secret-hint">${t('secret.hint')}</span>`;
    row.classList.add('showing', 'peeked');
    const b = $('.btn-toggle', row);
    b.textContent = t('hide');
    b.setAttribute('aria-pressed', 'true');
    state.shown = id;
    state.peeked.add(id);
  }

  function wordsScreen() {
    state.shown = null;
    render(
      `<section class="screen">
        <h2 class="h2 pop">${t('words.h')}</h2>
        <p class="lede pop">${t('words.lede')}</p>
        <div class="list" id="wordList">${wordRows(state.players)}</div>
        <p class="progress pop" id="peekProgress"></p>
        <button class="btn btn-primary btn-xl pop" data-act="ready" id="readyBtn">${t('words.ready')}</button>
        ${rerollButton()}
      </section>`,
      {
        reroll: rerollTap,
        toggle: (btn) => {
          toggleWord(stage, Number(btn.dataset.id));
          updatePeekProgress();
        },
        ready: () => {
          if (state.shown !== null) {
            toast(t('words.hideFirst'));
            shake($(`.word-row[data-id="${state.shown}"]`));
            return;
          }
          go(statementScreen, t('wipe.round', { n: 1 }));
        },
      }
    );
    updatePeekProgress();
  }

  function updatePeekProgress() {
    const n = state.peeked.size;
    const total = state.players.length;
    const left = total - n;
    $('#peekProgress').textContent = left === 0 ? t('words.allPeeked') : t('words.progress', { n, total, left });
    $('#readyBtn').disabled = left > 0;
  }

  // "Forgot your word?" modal
  let modalEl = null;
  function openPeekModal() {
    closeModal();
    state.shown = null;
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.innerHTML = `<div class="modal-card">
        <h3 class="h3">${t('modal.h')}</h3>
        <p class="lede small">${t('modal.lede')}</p>
        <div class="list">${wordRows(alive())}</div>
        <button class="btn btn-primary" data-act="close">${t('modal.close')}</button>
      </div>`;
    $$('.pop', modalEl).forEach((el, i) => el.style.setProperty('--d', i));
    modalEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (e.target === modalEl || (btn && btn.dataset.act === 'close')) return closeModal();
      if (btn && btn.dataset.act === 'toggle') toggleWord(modalEl, Number(btn.dataset.id));
    });
    document.body.appendChild(modalEl);
  }
  function closeModal() {
    if (!modalEl) return;
    const el = modalEl;
    modalEl = null;
    state.shown = null;
    el.classList.add('closing');
    setTimeout(() => el.remove(), 250);
  }

  function statementScreen() {
    const list = alive();
    // Pick who goes first once per round, so re-drawing the screen keeps the same order.
    if (state.starterRound !== state.round || !list.some((p) => p.id === state.starterId)) {
      state.starterId = pick(list).id;
      state.starterRound = state.round;
    }
    const idx = list.findIndex((p) => p.id === state.starterId);
    const starter = list[idx];
    const order = [...list.slice(idx), ...list.slice(0, idx)];
    state.votes = {};
    render(
      `<section class="screen center">
        <div class="chips pop"><span class="chip">${t('statement.round', { n: state.round })}</span><span class="chip chip-alt">${t('statement.left', { n: list.length })}</span><span class="chip chip-cat">${t('secret.category')}${esc(categoryName())}</span></div>
        <h2 class="h2 pop">${t('statement.h')}</h2>
        <p class="lede pop">${t('statement.lede', { quip: pick(window.I18N.list('quips')) })}</p>
        <div class="spotlight pop">${t('statement.starter', { name: esc(starter.name) })}</div>
        <ol class="order">${order.map((p, i) => `<li class="order-item pop" style="--h:${p.hue}"><span class="order-num">${i + 1}</span>${esc(p.name)}</li>`).join('')}</ol>
        <button class="btn btn-primary btn-xl pop" data-act="vote">${t('statement.vote')}</button>
        <button class="btn btn-link pop" data-act="peek">${t('statement.forgot')}</button>
        ${state.round === 1 ? rerollButton() : ''}
      </section>`,
      {
        vote: () => go(voteScreen, t('wipe.vote')),
        peek: () => openPeekModal(),
        reroll: rerollTap,
      }
    );
  }

  function voteScreen() {
    const list = alive();
    list.forEach((p) => (state.votes[p.id] = state.votes[p.id] || 0));
    render(
      `<section class="screen">
        <div class="chips pop"><span class="chip">${t('statement.round', { n: state.round })}</span></div>
        <h2 class="h2 pop">${t('vote.h')}</h2>
        <p class="lede pop">${t('vote.lede')}</p>
        <div class="list">
          ${list
            .map(
              (p) => `<div class="vote-row card pop" data-id="${p.id}">
              ${badge(p)}
              <span class="pname">${esc(p.name)}</span>
              <button class="btn btn-round btn-sm" data-act="minus" data-id="${p.id}" aria-label="${t('vote.minus', { name: esc(p.name) })}">−</button>
              <span class="vote-count" aria-live="polite">${state.votes[p.id]}</span>
              <button class="btn btn-round btn-sm" data-act="plus" data-id="${p.id}" aria-label="${t('vote.plus', { name: esc(p.name) })}">+</button>
            </div>`
            )
            .join('')}
        </div>
        <p class="progress pop" id="voteProgress"></p>
        <button class="btn btn-primary btn-xl pop" data-act="lock" id="lockBtn">${t('vote.lock')}</button>
      </section>`,
      {
        plus: (btn) => changeVote(Number(btn.dataset.id), 1),
        minus: (btn) => changeVote(Number(btn.dataset.id), -1),
        lock: lockVotes,
      }
    );
    updateVoteUI();
  }

  const totalVotes = () => Object.entries(state.votes).reduce((s, [id, v]) => s + (state.players[id].alive ? v : 0), 0);

  function changeVote(id, delta) {
    const total = totalVotes();
    const max = alive().length;
    const row = $(`.vote-row[data-id="${id}"]`);
    if (delta > 0 && total >= max) {
      toast(t('vote.tooMany', { max }));
      shake($('#voteProgress'));
      return;
    }
    if (delta < 0 && state.votes[id] === 0) {
      shake(row);
      return;
    }
    state.votes[id] += delta;
    const countEl = $('.vote-count', row);
    countEl.textContent = state.votes[id];
    restartAnim(countEl, 'bump');
    updateVoteUI();
  }

  function updateVoteUI() {
    const list = alive();
    const total = totalVotes();
    const max = Math.max(0, ...list.map((p) => state.votes[p.id]));
    list.forEach((p) => {
      const row = $(`.vote-row[data-id="${p.id}"]`);
      row.classList.toggle('leading', max > 0 && state.votes[p.id] === max);
    });
    const left = list.length - total;
    $('#voteProgress').textContent = left === 0 ? t('vote.allIn') : t('vote.progress', { total, count: list.length, left });
    $('#lockBtn').disabled = left !== 0;
  }

  function lockVotes() {
    const list = alive();
    const max = Math.max(...list.map((p) => state.votes[p.id]));
    const top = list.filter((p) => state.votes[p.id] === max);
    if (top.length > 1) {
      state.tied = top;
      go(tieScreen, t('wipe.tie'));
    } else {
      eliminate(top[0]);
    }
  }

  function tieScreen() {
    const names = state.tied.map((p) => `<b>${esc(p.name)}</b>`);
    const and = t('tie.and');
    const nameList = names.length === 2 ? names.join(and) : `${names.slice(0, -1).join(t('tie.comma'))}${and}${names[names.length - 1]}`;
    render(
      `<section class="screen center">
        <h2 class="h2 pop">${t('tie.h')}</h2>
        <p class="lede pop">${t('tie.lede', { names: nameList })}</p>
        <p class="fine pop">${t('tie.fine')}</p>
        <div class="tie-grid">
          ${state.tied.map((p) => `<button class="btn tie-btn pop" style="--h:${p.hue}" data-act="out" data-id="${p.id}">${badge(p)}<span>${esc(p.name)}</span></button>`).join('')}
        </div>
        <button class="btn btn-ghost pop" data-act="revote">${t('tie.revote')}</button>
      </section>`,
      {
        out: (btn) => eliminate(state.players[Number(btn.dataset.id)]),
        revote: () => {
          state.votes = {};
          go(voteScreen, t('wipe.revote'));
        },
      }
    );
  }

  function eliminate(p) {
    p.alive = false;
    state.out = p;
    state.revealed = false;
    if (p.isOddball) state.winner = 'crew';
    else if (alive().length <= 2) state.winner = 'oddball';
    else state.winner = null;
    go(revealScreen, t('wipe.dun'));
  }

  function revealScreen() {
    const p = state.out;
    let nextLabel;
    if (state.winner === 'crew') nextLabel = t('reveal.seeWho');
    else if (state.winner === 'oddball') nextLabel = t('reveal.uhoh');
    else nextLabel = t('reveal.next', { n: state.round + 1 });

    render(
      `<section class="screen center reveal">
        <p class="lede pop">${t('reveal.lede')}</p>
        <div class="big-name pop" style="--h:${p.hue}">${esc(p.name)}</div>
        <p class="lede pop">${t('reveal.out')}</p>
        <div class="suspense" id="suspense" aria-label="${t('reveal.aria')}" ${state.revealed ? 'hidden' : ''}><span></span><span></span><span></span></div>
        <div class="verdict-wrap" id="verdict" ${state.revealed ? '' : 'hidden'}>
          <div class="verdict ${p.isOddball ? 'good' : 'bad'}">${p.isOddball ? t('reveal.odd') : t('reveal.notOdd')}</div>
          <p class="lede">${
            // Never show the eliminated player's word here: it would tip off the oddball.
            // Both words are revealed on the game over screen.
            p.isOddball ? t('reveal.caught') : state.winner === 'oddball' ? t('reveal.lastTwo') : t('reveal.still')
          }</p>
          <button class="btn btn-primary btn-xl" data-act="next">${nextLabel}</button>
        </div>
      </section>`,
      {
        next: () => {
          if (state.winner === 'crew') go(gameOverScreen, t('wipe.crewWins'));
          else if (state.winner === 'oddball') go(gameOverScreen, t('wipe.oddWins'));
          else {
            state.round += 1;
            go(statementScreen, t('wipe.round', { n: state.round }));
          }
        },
      }
    );

    if (state.revealed) return; // re-drawn after the big moment: no need to replay it
    setTimeout(() => {
      const s = $('#suspense');
      const v = $('#verdict');
      if (!s || !v || state.revealed) return;
      state.revealed = true;
      s.hidden = true;
      v.hidden = false;
      restartAnim(v, 'slam-in');
      flash();
      shake(stage);
      if (p.isOddball) confetti.burst(120);
    }, reduceMotion ? 300 : 2400);
  }

  function gameOverScreen() {
    const odd = oddball();
    const crewWon = state.winner === 'crew';
    render(
      `<section class="screen center gameover ${crewWon ? 'crew' : 'imp'}">
        <h2 class="headline pop"><span class="logo logo-sm">${letters(crewWon ? t('over.crew') : t('over.odd'))}</span></h2>
        <p class="lede pop">${crewWon ? t('over.crewLede', { name: esc(odd.name) }) : t('over.oddLede', { name: esc(odd.name) })}</p>
        <span class="chip chip-cat pop">${t('secret.category')}${esc(categoryName())}</span>
        <div class="words-reveal pop">
          <div class="word-card crew-card"><span class="wc-label">${t('over.crewWord')}</span><span class="wc-word" style="--len:${longestWord(state.pair.crew)}">${esc(state.pair.crew)}</span></div>
          <div class="vs">${t('over.vs')}</div>
          <div class="word-card imp-card"><span class="wc-label">${t('over.oddWord', { name: esc(odd.name) })}</span><span class="wc-word" style="--len:${longestWord(state.pair.oddball)}">${esc(state.pair.oddball)}</span></div>
        </div>
        <div class="actions stack pop">
          <button class="btn btn-primary btn-xl" data-act="again">${t('over.again')}</button>
          <button class="btn btn-ghost" data-act="change">${t('over.change')}</button>
        </div>
      </section>`,
      {
        again: () => startGame(),
        change: () => go(countScreen),
      }
    );
    setTimeout(() => confetti.burst(220), 300);
    setTimeout(() => confetti.burst(140), 1100);
  }

  // ---------- Language picker + feedback link ----------
  // A custom dropdown (button + listbox) in the game's style. Works with mouse, touch
  // and keyboard: arrows/Home/End move, Enter/Space choose, Escape/Tab close.
  const langPicker = $('#langPicker');
  const langButton = $('#langButton');
  const langMenu = $('#langMenu');
  const langCurrent = $('#langCurrent');
  const feedbackLink = $('#feedbackLink');
  const LANG_CODES = Object.keys(window.I18N.LANGS);
  let langActive = 0; // index of the highlighted option while the menu is open

  const CHECK_ICON = `<svg class="lang-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>`;

  function applyChrome() {
    const { LANGS, lang } = window.I18N;
    langButton.setAttribute('aria-label', `${t('lang.aria')}: ${LANGS[lang].label}`);
    langMenu.setAttribute('aria-label', t('lang.aria'));
    langCurrent.textContent = LANGS[lang].label;
    langMenu.innerHTML = LANG_CODES.map((code) => {
      const l = LANGS[code];
      const on = code === lang;
      return `<li class="lang-option ${on ? 'on' : ''}" role="option" id="lang-opt-${code}" data-lang="${code}" aria-selected="${on}" lang="${l.html}">
          <span class="lang-text"><span class="lang-name">${l.label}</span>${l.hint ? `<span class="lang-hint" lang="en">${l.hint}</span>` : ''}</span>
          ${CHECK_ICON}
        </li>`;
    }).join('');
    feedbackLink.textContent = t('feedback');
    feedbackLink.href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Oddball feedback')}`;
  }

  function setLangActive(i) {
    langActive = (i + LANG_CODES.length) % LANG_CODES.length;
    $$('.lang-option', langMenu).forEach((el, idx) => el.classList.toggle('active', idx === langActive));
    langMenu.setAttribute('aria-activedescendant', `lang-opt-${LANG_CODES[langActive]}`);
  }

  const langMenuOpen = () => !langMenu.hidden;

  function openLangMenu() {
    langMenu.hidden = false;
    langPicker.classList.add('open');
    langButton.setAttribute('aria-expanded', 'true');
    setLangActive(LANG_CODES.indexOf(window.I18N.lang));
    langMenu.focus();
  }

  function closeLangMenu(returnFocus = false) {
    if (!langMenuOpen()) return;
    langMenu.hidden = true;
    langPicker.classList.remove('open');
    langButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) langButton.focus();
  }

  async function chooseLang(code) {
    closeLangMenu(true);
    if (code === window.I18N.lang || busy) return; // mid-transition: just try again in a moment
    if (currentScreen === namesScreen) saveNames(); // keep anything typed so far
    window.I18N.set(code);
    applyChrome();
    await go(currentScreen);
  }

  langButton.addEventListener('click', () => (langMenuOpen() ? closeLangMenu() : openLangMenu()));
  langButton.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openLangMenu();
    }
  });
  langMenu.addEventListener('click', (e) => {
    const opt = e.target.closest('.lang-option');
    if (opt) chooseLang(opt.dataset.lang);
  });
  langMenu.addEventListener('mousemove', (e) => {
    const opt = e.target.closest('.lang-option');
    if (opt) setLangActive(LANG_CODES.indexOf(opt.dataset.lang));
  });
  langMenu.addEventListener('keydown', (e) => {
    const moves = { ArrowDown: langActive + 1, ArrowUp: langActive - 1, Home: 0, End: LANG_CODES.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      setLangActive(moves[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      chooseLang(LANG_CODES[langActive]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeLangMenu(true);
    } else if (e.key === 'Tab') {
      closeLangMenu();
    }
  });
  // Tap or click anywhere else closes it.
  document.addEventListener('pointerdown', (e) => {
    if (langMenuOpen() && !langPicker.contains(e.target)) closeLangMenu();
  });

  applyChrome();

  // ---------- Confetti ----------
  const confetti = (() => {
    const c = $('#confetti');
    const ctx = c.getContext('2d');
    const colors = ['#ff3d8b', '#ffd23f', '#3ee8ff', '#4dff9a', '#b388ff', '#ffffff'];
    let parts = [];
    let raf = null;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = innerWidth * dpr;
      c.height = innerHeight * dpr;
    }
    resize();
    window.addEventListener('resize', resize);

    function burst(n = 150) {
      if (reduceMotion) return;
      const w = innerWidth;
      const h = innerHeight;
      for (let i = 0; i < n; i++) {
        const fromLeft = i % 2 === 0;
        parts.push({
          x: fromLeft ? -10 : w + 10,
          y: h * (0.5 + Math.random() * 0.4),
          vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 9),
          vy: -(10 + Math.random() * 12),
          w: 6 + Math.random() * 8,
          h: 8 + Math.random() * 10,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: pick(colors),
          life: 0,
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function loop() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.life++;
        p.vy += 0.35;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, Math.cos(p.life * 0.15));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 400);
      raf = parts.length ? requestAnimationFrame(loop) : null;
      if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
    }

    return { burst };
  })();

  // ---------- Boot ----------
  currentScreen = titleScreen;
  titleScreen();
})();
