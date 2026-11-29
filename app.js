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
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  // Split text into individually animated letters, keeping each word unbreakable.
  const letters = (text) => {
    let i = 0;
    return text
      .split(' ')
      .map((word) => `<span class="word">${[...word].map((ch) => `<span class="ltr" style="--i:${i++}">${esc(ch)}</span>`).join('')}</span>`)
      .join(' ');
  };
  // Length of the longest single word, so long words can shrink instead of breaking mid-word.
  const longestWord = (text) => Math.max(...text.split(/\s+/).map((w) => [...w].length));
  const initial = (name) => esc([...name.trim()][0] || '?').toUpperCase();
  const badge = (p) => `<span class="badge" style="--h:${p.hue}">${initial(p.name)}</span>`;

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
    names: [],
    players: [], // { id, name, hue, word, isOddball, alive }
    pair: null, // { crew, oddball }
    round: 1,
    votes: {},
    tied: [],
    out: null,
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

  // Draw a group of related words (2 or more), then pick two different words from it at
  // random: one for the crew, one for the oddball. Any word can end up on either side.
  // Turn { Category: [[words], ...] } into [{ category, words }, ...].
  const withCategory = (byCategory = {}) =>
    Object.entries(byCategory).flatMap(([category, groups]) => groups.map((words) => ({ category, words })));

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
    screenFn();
    window.scrollTo(0, 0);
    wipe.classList.remove('in');
    wipe.classList.add('out');
    await wait(720);
    wipe.classList.remove('out');
    busy = false;
  }

  // ---------- Screens ----------
  function titleScreen() {
    render(
      `<section class="screen center">
        <h1 class="headline pop">
          <span class="small-line">Let's play</span>
          <span class="logo">${letters('ODDBALL!')}</span>
        </h1>
        <p class="lede pop">Everyone gets a secret word... except one sneaky so-and-so who gets a <i>different</i> one. And they don't even know it!</p>
        <button class="btn btn-primary btn-xl pop" data-act="start">Let's go!</button>
        <p class="fine pop">4–12 players · one device · zero chill</p>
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
        <h2 class="h2 pop">How many players?</h2>
        <p class="lede pop">Round up the gang! You need at least ${MIN_PLAYERS}, and we can squeeze in up to ${MAX_PLAYERS}.</p>
        <div class="region pop">
          <span class="region-label">Where are you playing?</span>
          <div class="region-chips" role="radiogroup" aria-label="Word bank region">
            ${Object.entries(window.WORD_PACKS)
              .map(
                ([code, pack]) =>
                  `<button class="region-chip ${code === state.region ? 'on' : ''}" role="radio" aria-checked="${code === state.region}" data-act="region" data-region="${code}"><span class="flag">${pack.flag}</span>${esc(pack.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="stepper pop" id="stepper">
          <button class="btn btn-round" data-act="dec" aria-label="Fewer players">−</button>
          <div class="count-num" id="countNum" aria-live="polite">${state.count}</div>
          <button class="btn btn-round" data-act="inc" aria-label="More players">+</button>
        </div>
        <div class="faces pop" id="faces">${faces()}</div>
        <button class="btn btn-primary btn-xl pop" data-act="next">Next!</button>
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
      toast(next < MIN_PLAYERS ? `Need at least ${MIN_PLAYERS} for a proper game!` : `${MAX_PLAYERS} is the max — it's a party, not a stadium!`);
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
            enterkeyhint="${i === state.count - 1 ? 'done' : 'next'}" placeholder="Player ${i + 1}"
            value="${esc(state.names[i] || '')}" data-idx="${i}" aria-label="Player ${i + 1} name">
        </label>`;
    }).join('');

    render(
      `<section class="screen">
        <h2 class="h2 pop">Who's playing?</h2>
        <p class="lede pop">Pop your names in! Leave one blank and you'll just be "Player 3" or whatever. No pressure!</p>
        <div class="list">${rows}</div>
        <p class="error" id="nameErr" role="alert"></p>
        <div class="actions pop">
          <button class="btn btn-ghost" data-act="back">Back</button>
          <button class="btn btn-primary btn-xl" data-act="deal">Deal the words!</button>
        </div>
      </section>`,
      {
        back: () => {
          saveNames();
          go(countScreen);
        },
        deal: () => {
          const names = saveNames();
          const seen = new Map();
          let dupe = null;
          names.forEach((n) => {
            const k = n.toLowerCase();
            if (seen.has(k)) dupe = n;
            seen.set(k, true);
          });
          if (dupe) {
            const err = $('#nameErr');
            err.textContent = `Two "${dupe}"s? Ooh, confusing! Give someone a nickname`;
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
    const names = $$('.input', stage).map((inp, i) => inp.value.trim() || `Player ${i + 1}`);
    state.names = $$('.input', stage).map((inp) => inp.value.trim());
    return names;
  }

  function startGame() {
    const names = Array.from({ length: state.count }, (_, i) => (state.names[i] || '').trim() || `Player ${i + 1}`);
    state.players = names.map((name, i) => ({ id: i, name, hue: Math.round((i * 360) / names.length) }));
    dealWords();
    go(wordsScreen, 'Shhh!');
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
    await go(wordsScreen, 'New words!');
    toast('Fresh words dealt! Everyone peek again.');
  }

  const REROLL_BUTTON = `<button class="btn btn-link pop" data-act="reroll">Someone doesn't know their word? Re-roll</button>`;
  const rerollTap = (btn) => confirmTap(btn, 'Tap again to deal new words', rerollWords);

  // Secret word rows (used on the words screen and the "forgot your word" modal)
  function wordRows(players) {
    return players
      .map(
        (p) => `<div class="word-row card pop ${state.peeked.has(p.id) ? 'peeked' : ''}" data-id="${p.id}">
          ${badge(p)}
          <span class="pname">${esc(p.name)}</span>
          <button class="btn btn-toggle" data-act="toggle" data-id="${p.id}" aria-pressed="false">Peek</button>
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
      b.textContent = 'Peek';
      b.setAttribute('aria-pressed', 'false');
      setTimeout(() => {
        if (!row.classList.contains('showing')) $('.secret-inner', row).innerHTML = '';
      }, 350);
    });
    state.shown = null;
    if (showing) return;

    const p = state.players[id];
    const row = $(`.word-row[data-id="${id}"]`, root);
    $('.secret-inner', row).innerHTML = `<span class="secret-label">Your secret word is</span><span class="secret-word">${esc(p.word)}</span><span class="category-tag">Category: <b>${esc(state.pair.category)}</b></span><span class="secret-hint">Hide it before you pass it on!</span>`;
    row.classList.add('showing', 'peeked');
    const b = $('.btn-toggle', row);
    b.textContent = 'Hide';
    b.setAttribute('aria-pressed', 'true');
    state.shown = id;
    state.peeked.add(id);
  }

  function wordsScreen() {
    render(
      `<section class="screen">
        <h2 class="h2 pop">Psst... secret words!</h2>
        <p class="lede pop">Pass the device around. Find your name, tap <b>Peek</b> to see your word, then <b>Hide</b> it before handing it over. No peeking at other people's — we see you!</p>
        <div class="list" id="wordList">${wordRows(state.players)}</div>
        <p class="progress pop" id="peekProgress"></p>
        <button class="btn btn-primary btn-xl pop" data-act="ready" id="readyBtn">Everyone's seen it — let's go!</button>
        ${REROLL_BUTTON}
      </section>`,
      {
        reroll: rerollTap,
        toggle: (btn) => {
          toggleWord(stage, Number(btn.dataset.id));
          updatePeekProgress();
        },
        ready: () => {
          if (state.shown !== null) {
            toast('Hide that word first, sneaky!');
            shake($(`.word-row[data-id="${state.shown}"]`));
            return;
          }
          go(statementScreen, 'Round 1!');
        },
      }
    );
    updatePeekProgress();
  }

  function updatePeekProgress() {
    const n = state.peeked.size;
    const total = state.players.length;
    const left = total - n;
    $('#peekProgress').textContent =
      left === 0 ? `Everyone's had a look!` : `${n} of ${total} have peeked — ${left} to go!`;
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
        <h3 class="h3">Forgot your word?</h3>
        <p class="lede small">No worries, happens to the best of us. Peek, then hide!</p>
        <div class="list">${wordRows(alive())}</div>
        <button class="btn btn-primary" data-act="close">All good!</button>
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

  const STATEMENT_QUIPS = [
    'Be clever — too obvious and the oddball catches on, too vague and you look sus!',
    "Keep it sneaky! You want your crewmates to nod along, not the oddball.",
    "Pro tip: if your word feels a bit off from everyone else's... play it cool.",
  ];

  function statementScreen() {
    const list = alive();
    const starter = pick(list);
    const idx = list.indexOf(starter);
    const order = [...list.slice(idx), ...list.slice(0, idx)];
    state.votes = {};
    render(
      `<section class="screen center">
        <div class="chips pop"><span class="chip">Round ${state.round}</span><span class="chip chip-alt">${list.length} players left</span><span class="chip chip-cat">Category: ${esc(state.pair.category)}</span></div>
        <h2 class="h2 pop">Statement time!</h2>
        <p class="lede pop">Go around and each say <b>one true thing</b> about your secret word. ${pick(STATEMENT_QUIPS)}</p>
        <div class="spotlight pop"><b>${esc(starter.name)}</b> kicks things off!</div>
        <ol class="order">${order.map((p, i) => `<li class="order-item pop" style="--h:${p.hue}"><span class="order-num">${i + 1}</span>${esc(p.name)}</li>`).join('')}</ol>
        <button class="btn btn-primary btn-xl pop" data-act="vote">Time to vote!</button>
        <button class="btn btn-link pop" data-act="peek">Forgot your word?</button>
        ${state.round === 1 ? REROLL_BUTTON : ''}
      </section>`,
      {
        vote: () => go(voteScreen, 'Vote time!'),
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
        <div class="chips pop"><span class="chip">Round ${state.round}</span></div>
        <h2 class="h2 pop">Who's the oddball?</h2>
        <p class="lede pop">On three, everyone point at who you think is faking it! Then tally up the votes here. 1... 2... 3...</p>
        <div class="list">
          ${list
            .map(
              (p) => `<div class="vote-row card pop" data-id="${p.id}">
              ${badge(p)}
              <span class="pname">${esc(p.name)}</span>
              <button class="btn btn-round btn-sm" data-act="minus" data-id="${p.id}" aria-label="Remove a vote for ${esc(p.name)}">−</button>
              <span class="vote-count" aria-live="polite">${state.votes[p.id]}</span>
              <button class="btn btn-round btn-sm" data-act="plus" data-id="${p.id}" aria-label="Add a vote for ${esc(p.name)}">+</button>
            </div>`
            )
            .join('')}
        </div>
        <p class="progress pop" id="voteProgress"></p>
        <button class="btn btn-primary btn-xl pop" data-act="lock" id="lockBtn">Lock it in!</button>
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
      toast(`Only ${max} votes to go around — one each!`);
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
    $('#voteProgress').textContent =
      left === 0 ? 'All votes are in! Lock it in when ready' : `${total} of ${list.length} votes counted — ${left} still to go`;
    $('#lockBtn').disabled = left !== 0;
  }

  function lockVotes() {
    const list = alive();
    const max = Math.max(...list.map((p) => state.votes[p.id]));
    const top = list.filter((p) => state.votes[p.id] === max);
    if (top.length > 1) {
      state.tied = top;
      go(tieScreen, "It's a tie!");
    } else {
      eliminate(top[0]);
    }
  }

  function tieScreen() {
    const names = state.tied.map((p) => `<b>${esc(p.name)}</b>`);
    const nameList = names.length === 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    render(
      `<section class="screen center">
        <h2 class="h2 pop">It's a tie!</h2>
        <p class="lede pop">${nameList} are neck and neck! Time to <b>debate it out</b>! Make your case, throw some shade, and agree on who gets the boot.</p>
        <p class="fine pop">Once you've all agreed, tap the person you're eliminating:</p>
        <div class="tie-grid">
          ${state.tied.map((p) => `<button class="btn tie-btn pop" style="--h:${p.hue}" data-act="out" data-id="${p.id}">${badge(p)}<span>${esc(p.name)}</span></button>`).join('')}
        </div>
        <button class="btn btn-ghost pop" data-act="revote">Actually, let's re-vote</button>
      </section>`,
      {
        out: (btn) => eliminate(state.players[Number(btn.dataset.id)]),
        revote: () => {
          state.votes = {};
          go(voteScreen, 'Re-vote!');
        },
      }
    );
  }

  function eliminate(p) {
    p.alive = false;
    state.out = p;
    if (p.isOddball) state.winner = 'crew';
    else if (alive().length <= 2) state.winner = 'oddball';
    else state.winner = null;
    go(revealScreen, 'Dun dun dunnn...');
  }

  function revealScreen() {
    const p = state.out;
    let nextLabel;
    if (state.winner === 'crew') nextLabel = 'See who won';
    else if (state.winner === 'oddball') nextLabel = 'Uh oh...';
    else nextLabel = `On to round ${state.round + 1}!`;

    render(
      `<section class="screen center reveal">
        <p class="lede pop">The votes are in... and the group has decided...</p>
        <div class="big-name pop" style="--h:${p.hue}">${esc(p.name)}</div>
        <p class="lede pop">is OUTTA HERE!</p>
        <div class="suspense" id="suspense" aria-label="Revealing..."><span></span><span></span><span></span></div>
        <div class="verdict-wrap" id="verdict" hidden>
          <div class="verdict ${p.isOddball ? 'good' : 'bad'}">${p.isOddball ? 'THE ODDBALL!' : 'NOT the oddball'}</div>
          <p class="lede">${
            // Never show the eliminated player's word here: it would tip off the oddball.
            // Both words are revealed on the game over screen.
            p.isOddball
              ? `Nailed it! You caught the sneaky so-and-so!`
              : state.winner === 'oddball'
              ? `Oh no... and that leaves just two of you...`
              : `Oops! The oddball is still among you...`
          }</p>
          <button class="btn btn-primary btn-xl" data-act="next">${nextLabel}</button>
        </div>
      </section>`,
      {
        next: () => {
          if (state.winner === 'crew') go(gameOverScreen, 'Crew wins!');
          else if (state.winner === 'oddball') go(gameOverScreen, 'Oddball wins!');
          else {
            state.round += 1;
            go(statementScreen, `Round ${state.round}!`);
          }
        },
      }
    );

    setTimeout(() => {
      const s = $('#suspense');
      const v = $('#verdict');
      if (!s || !v) return;
      s.hidden = true;
      v.hidden = false;
      restartAnim(v, 'slam-in');
      flash();
      shake(stage);
      if (p.isOddball) confetti.burst(120);
    }, reduceMotion ? 300 : 2400);
  }

  function gameOverScreen() {
    const imp = oddball();
    const crewWon = state.winner === 'crew';
    render(
      `<section class="screen center gameover ${crewWon ? 'crew' : 'imp'}">
        <h2 class="headline pop"><span class="logo logo-sm">${letters(crewWon ? 'CREW WINS!' : 'ODDBALL WINS!')}</span></h2>
        <p class="lede pop">${
          crewWon
            ? `You sniffed out <b>${esc(imp.name)}</b>! Absolutely cracking detective work, team.`
            : `<b>${esc(imp.name)}</b> fooled the lot of you! Take a bow, you magnificent sneak.`
        }</p>
        <span class="chip chip-cat pop">Category: ${esc(state.pair.category)}</span>
        <div class="words-reveal pop">
          <div class="word-card crew-card"><span class="wc-label">Crew's word</span><span class="wc-word" style="--len:${longestWord(state.pair.crew)}">${esc(state.pair.crew)}</span></div>
          <div class="vs">VS</div>
          <div class="word-card imp-card"><span class="wc-label">${esc(imp.name)}'s word</span><span class="wc-word" style="--len:${longestWord(state.pair.oddball)}">${esc(state.pair.oddball)}</span></div>
        </div>
        <div class="actions stack pop">
          <button class="btn btn-primary btn-xl" data-act="again">Play again!</button>
          <button class="btn btn-ghost" data-act="change">Change players</button>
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
  titleScreen();
})();
