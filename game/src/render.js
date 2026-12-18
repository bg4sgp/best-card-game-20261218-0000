// DOM rendering: the felt table, both face-up hands, life lanterns, banners.
import { suitById, suitSvg, cardTitle, pipRow } from './cards.js';
import { legalCards } from './rules.js';

const $ = (id) => document.getElementById(id);

export function cardEl(card, { trump, playable = false, dimmed = false, selected = false, small = false, keyHint = 0 } = {}) {
  const suit = suitById(card.suit);
  const el = document.createElement('div');
  el.className = `card${small ? ' small' : ''}${playable ? ' playable' : ''}${dimmed ? ' dimmed' : ''}${selected ? ' selected' : ''}${card.suit === trump ? ' trump' : ''}`;
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--suit-soft', suit.soft);
  el.dataset.cardId = card.id;
  el.innerHTML = `
    <div class="corner tl"><b>${card.value}</b>${suitSvg(card.suit, 20)}</div>
    <div class="face">${suitSvg(card.suit, small ? 40 : 58)}
      <div class="suit-name">${suit.name}</div>
      ${cardTitle(card) ? `<div class="face-title">${cardTitle(card)}</div>` : ''}
      ${small ? '' : pipRow(card)}
    </div>
    ${keyHint ? `<div class="key-badge">${keyHint}</div>` : ''}
    <div class="corner br"><b>${card.value}</b>${suitSvg(card.suit, 20)}</div>
    ${card.suit === trump ? '<div class="trump-tag">LANTERN</div>' : ''}`;
  return el;
}

function lifeLanterns(life) {
  const lit = Math.max(0, Math.round(life / 3));
  return '🏮'.repeat(lit) + '<span class="unlit">' + '🏮'.repeat(Math.max(0, 8 - lit)) + '</span>';
}

export function render(state, onPlay) {
  $('life-you').innerHTML = `${state.life.you}`;
  $('life-foe').innerHTML = `${state.life.foe}`;
  $('lanterns-you').innerHTML = lifeLanterns(state.life.you);
  $('lanterns-foe').innerHTML = lifeLanterns(state.life.foe);
  $('bar-you').style.width = `${Math.max(0, state.life.you / 24 * 100)}%`;
  $('bar-foe').style.width = `${Math.max(0, state.life.foe / 24 * 100)}%`;
  $('tricks-you').textContent = `Tricks ${state.tricks.you}`;
  $('tricks-foe').textContent = `Tricks ${state.tricks.foe}`;
  $('round-label').textContent = `Hand ${state.round}`;
  const trump = suitById(state.trump);
  $('trump-chip').innerHTML = `${suitSvg(state.trump, 26)}<span>Lantern suit: <b style="color:${trump.color}">${trump.name}</b><br><small>beats every other suit</small></span>`;
  $('streak-chip').textContent = state.streak.count >= 2
    ? `🔥 Kindled streak ×${state.streak.count} (${state.streak.who === 'you' ? 'you' : 'the Keeper'}) — wins snuff +2`
    : state.streak.count === 1
      ? `${state.streak.who === 'you' ? 'You' : 'The Keeper'} won the last trick — one more kindles +2`
      : 'Win two tricks in a row to kindle a +2 streak';
  $('message').textContent = state.message;

  const led = state.trick.lead ? state.trick.lead.card : null;
  const yourTurn = state.screen === 'playing' && state.turn === 'you' && !state.busy;
  const legal = yourTurn ? legalCards(state.hands.you, led) : [];

  const foeHand = $('hand-foe');
  foeHand.innerHTML = '';
  state.hands.foe.forEach((card) => foeHand.appendChild(cardEl(card, { trump: state.trump, small: true })));

  const yourHand = $('hand-you');
  yourHand.innerHTML = '';
  state.hands.you.forEach((card, i) => {
    const playable = legal.some((c) => c.id === card.id);
    const el = cardEl(card, {
      trump: state.trump, playable, dimmed: yourTurn && !playable, selected: state.selected === i,
      keyHint: yourTurn ? i + 1 : 0,
    });
    el.title = playable ? `Play ${card.value} of ${suitById(card.suit).name} (key ${i + 1})` : '';
    if (playable) el.addEventListener('click', () => onPlay(card));
    yourHand.appendChild(el);
  });

  for (const side of ['you', 'foe']) {
    const slot = $(`slot-${side}`);
    slot.innerHTML = '';
    const played = [state.trick.lead, state.trick.follow].find((p) => p && p.who === side);
    if (played) {
      const el = cardEl(played.card, { trump: state.trump });
      el.classList.add('played');
      if (state.trick.winner === side) el.classList.add('winning');
      slot.appendChild(el);
    } else {
      slot.innerHTML = `<div class="slot-empty">${side === 'you' ? 'your card' : "Keeper's card"}</div>`;
    }
  }

  $('overlay-title').classList.toggle('show', state.screen === 'title');
  $('overlay-end').classList.toggle('show', state.screen === 'over');
  if (state.screen === 'over') {
    const won = state.winner === 'you';
    $('end-heading').textContent = won ? '🏮 THE NINTH TIDE IS YOURS' : '🌑 YOUR LANTERNS GO DARK';
    $('end-heading').className = won ? 'win' : 'loss';
    $('end-detail').textContent = won
      ? `You snuffed the Keeper's last light ${state.life.you}–0, winning ${state.tricks.you} tricks across ${state.round} hand${state.round > 1 ? 's' : ''}.`
      : `The Keeper snuffed your last light 0–${state.life.foe}. You took ${state.tricks.you} tricks — bank sparks, guard your Great Lanterns, and duel again.`;
  }
}

export function floatText(text, side) {
  const el = document.createElement('div');
  el.className = `float-text ${side}`;
  el.textContent = text;
  document.getElementById('table').appendChild(el);
  setTimeout(() => el.remove(), 1600);
}
