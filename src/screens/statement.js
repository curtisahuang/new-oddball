// "Statement time!" screen: everyone says one true thing about their word, in order.

import { render, go } from '../ui/router.js';
import { chip, actionBar } from '../ui/components.js';
import { openPeekModal } from '../ui/peek-modal.js';
import { rerollButton, rerollTap } from './words.js';
import { state } from '../game/state.js';
import { alive, categoryName, speakingOrder, resetVotes } from '../game/rules.js';
import { t, list } from '../i18n/index.js';
import { esc, pick } from '../utils.js';

const orderList = (order) =>
  order.map((p, i) => `<li class="order-item pop" style="--h:${p.hue}"><span class="order-num">${i + 1}</span>${esc(p.name)}</li>`).join('');

export function statementScreen() {
  const { starter, order } = speakingOrder();
  resetVotes();
  render(
    `<section class="screen center">
      <div class="chips pop">
        ${chip(t('statement.round', { n: state.round }))}${chip(t('statement.left', { n: alive().length }), 'alt')}${chip(t('secret.category') + esc(categoryName()), 'cat')}
      </div>
      <h2 class="h2 pop">${t('statement.h')}</h2>
      <p class="lede pop">${t('statement.lede', { quip: pick(list('quips')) })}</p>
      <div class="spotlight pop">${t('statement.starter', { name: esc(starter.name) })}</div>
      <ol class="order">${orderList(order)}</ol>
      ${actionBar(`<button class="btn btn-primary btn-xl" data-act="vote">${t('statement.vote')}</button>`)}
      <button class="btn btn-link pop" data-act="peek">${t('statement.forgot')}</button>
      ${state.round === 1 ? rerollButton() : ''}
    </section>`,
    {
      vote: () => go('vote', t('wipe.vote')),
      peek: openPeekModal,
      reroll: rerollTap,
    }
  );
}
