// Lanterns of the Ninth Tide — match state machine, input, and screenshot staging.
import { buildDeck, makeRng, cardName, suitById } from './cards.js';
import { START_LIFE, HAND_SIZE, legalCards, trickWinner, trickDamage, shedHeal, sortHand } from './rules.js';
import { chooseAiCard } from './ai.js';
import { render, floatText } from './render.js';
import { sounds, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const rng = makeRng(Number(params.get('seed')) || (Date.now() % 100000));
const other = (who) => (who === 'you' ? 'foe' : 'you');
const label = (who) => (who === 'you' ? 'You' : 'The Keeper');

let state;
function freshState() {
  return {
    screen: 'title', winner: null, round: 0, trump: 'ember',
    life: { you: START_LIFE, foe: START_LIFE },
    tricks: { you: 0, foe: 0 },
    hands: { you: [], foe: [] },
    trick: { lead: null, follow: null, winner: null },
    leader: 'you', turn: 'you', busy: false, selected: -1,
    streak: { who: null, count: 0 },
    message: 'Light the lanterns to begin the duel.',
  };
}

function newHand(firstLeader) {
  const deck = buildDeck(rng);
  state.round += 1;
  state.trump = deck[HAND_SIZE * 2].suit; // the turned-up lantern card names trump
  state.hands.you = sortHand(deck.slice(0, HAND_SIZE), state.trump);
  state.hands.foe = sortHand(deck.slice(HAND_SIZE, HAND_SIZE * 2), state.trump);
  state.trick = { lead: null, follow: null, winner: null };
  state.streak = { who: null, count: 0 };
  state.leader = firstLeader;
  state.turn = firstLeader;
  state.busy = false;
  state.selected = -1;
  state.message = `Hand ${state.round}: ${suitById(state.trump).name} is the lantern suit. ${label(firstLeader)} lead${firstLeader === 'you' ? '' : 's'}.`;
  sounds.deal();
  draw();
  maybeAiTurn();
}

function startMatch() {
  state = freshState();
  state.screen = 'playing';
  newHand('you');
}

function draw() { render(state, playCard); }

function playCard(card) {
  if (state.screen !== 'playing' || state.busy || state.turn !== 'you') return;
  const led = state.trick.lead ? state.trick.lead.card : null;
  if (!legalCards(state.hands.you, led).some((c) => c.id === card.id)) return;
  commitPlay('you', card);
}

function commitPlay(who, card) {
  state.hands[who] = state.hands[who].filter((c) => c.id !== card.id);
  const slot = state.trick.lead ? 'follow' : 'lead';
  state.trick[slot] = { who, card };
  state.selected = -1;
  sounds.play();
  if (slot === 'lead') {
    state.turn = other(who);
    state.message = `${label(who)} lead${who === 'you' ? '' : 's'} ${cardName(card)}. ${state.turn === 'you' ? 'Follow suit if you can.' : 'The Keeper ponders…'}`;
    draw();
    maybeAiTurn();
  } else {
    state.busy = true;
    draw();
    setTimeout(resolveTrick, 950);
  }
}

function maybeAiTurn() {
  if (state.screen !== 'playing' || state.turn !== 'foe' || state.busy) return;
  state.busy = true;
  draw();
  setTimeout(() => {
    state.busy = false;
    if (state.screen === 'playing' && state.turn === 'foe') commitPlay('foe', chooseAiCard(state));
  }, 780);
}

function resolveTrick() {
  const { lead, follow } = state.trick;
  const winner = trickWinner(lead.card, follow.card, state.trump) === 'lead' ? lead.who : follow.who;
  const loser = other(winner);
  const winCard = winner === lead.who ? lead.card : follow.card;
  const loseCard = winner === lead.who ? follow.card : lead.card;
  state.streak = state.streak.who === winner
    ? { who: winner, count: state.streak.count + 1 }
    : { who: winner, count: 1 };
  const { damage, notes } = trickDamage(winCard, loseCard, state.streak.count);
  state.life[loser] = Math.max(0, state.life[loser] - damage);
  state.tricks[winner] += 1;
  state.trick.winner = winner;

  const heal = shedHeal(loseCard, lead.card, state.trump);
  let healNote = '';
  if (heal && loser === follow.who && state.life[loser] > 0) {
    state.life[loser] = Math.min(START_LIFE, state.life[loser] + heal);
    healNote = ` ${label(loser)} bank${loser === 'you' ? '' : 's'} a spark and heal${loser === 'you' ? '' : 's'} 1.`;
  }
  state.message = `${cardName(winCard)} takes the trick — ${label(loser)} lose${loser === 'you' ? '' : 's'} ${damage} light (${notes.join(', ')}).${healNote}`;
  floatText(`−${damage} 🏮`, loser);
  if (state.streak.count >= 2) sounds.kindle();
  else if (winner === 'you') sounds.winTrick(); else sounds.loseTrick();
  draw();

  setTimeout(() => {
    if (state.life.you <= 0 || state.life.foe <= 0) return endMatch();
    state.trick = { lead: null, follow: null, winner: null };
    state.busy = false;
    if (state.hands.you.length === 0) {
      state.message = `Hand ${state.round} done — light stands ${state.life.you} to ${state.life.foe}. Dealing again…`;
      draw();
      setTimeout(() => newHand(loser), 1100);
    } else {
      state.leader = winner;
      state.turn = winner;
      state.message = `${label(winner)} lead${winner === 'you' ? '' : 's'} the next trick.`;
      draw();
      maybeAiTurn();
    }
  }, 1250);
}

function endMatch() {
  state.screen = 'over';
  state.winner = state.life.foe <= 0 ? 'you' : 'foe';
  state.busy = false;
  if (state.winner === 'you') sounds.victory(); else sounds.defeat();
  draw();
}

// ---- screenshot staging: real states reached through the game's own data ----
function stageShot(kind) {
  state = freshState();
  const c = (suit, value) => ({ suit, value, id: `${suit}-${value}` });
  if (kind === 'title') { newHandPreview(); state.screen = 'title'; draw(); return; }
  state.screen = 'playing';
  state.round = 2;
  state.trump = 'tide';
  // No Gale in hand: the staged choice is real — trump the Great Lantern,
  // bank the Star 2 spark, or feed it a card and lose extra light.
  state.hands.you = sortHand([c('ember', 9), c('ember', 3), c('tide', 7), c('tide', 4), c('star', 8), c('star', 2)], 'tide');
  state.hands.foe = sortHand([c('ember', 7), c('tide', 9), c('tide', 3), c('gale', 5), c('star', 9), c('star', 1)], 'tide');
  state.life = { you: 15, foe: 11 };
  state.tricks = { you: 6, foe: 5 };
  state.streak = { who: 'you', count: 2 };
  if (kind === 'play') {
    state.trick = { lead: { who: 'foe', card: c('gale', 9) }, follow: null, winner: null };
    state.turn = 'you';
    state.message = 'The Keeper leads Gale 9 — trump it with Tide, bank your Star 2 spark, or feed it?';
  } else {
    state.trick = { lead: { who: 'you', card: c('tide', 8) }, follow: { who: 'foe', card: c('ember', 9) }, winner: 'you' };
    state.life = kind === 'win' ? { you: 13, foe: 0 } : { you: 0, foe: 9 };
    state.tricks = kind === 'win' ? { you: 11, foe: 8 } : { you: 7, foe: 12 };
    state.winner = kind === 'win' ? 'you' : 'foe';
    state.screen = 'over';
    state.message = kind === 'win' ? 'Tide 8 trumps the Great Lantern — the last light goes out!' : 'The Keeper captures your Great Lantern and your light fails.';
  }
  draw();
}
function newHandPreview() {
  const deck = buildDeck(makeRng(7));
  state.trump = deck[HAND_SIZE * 2].suit;
  state.hands.you = sortHand(deck.slice(0, HAND_SIZE), state.trump);
  state.hands.foe = sortHand(deck.slice(HAND_SIZE, HAND_SIZE * 2), state.trump);
  state.round = 1;
}

// ---- input ----
document.getElementById('btn-start').addEventListener('click', startMatch);
document.getElementById('btn-again').addEventListener('click', startMatch);
document.getElementById('btn-restart').addEventListener('click', startMatch);
document.getElementById('btn-help').addEventListener('click', () => document.getElementById('overlay-help').classList.add('show'));
document.getElementById('btn-close-help').addEventListener('click', () => document.getElementById('overlay-help').classList.remove('show'));
const muteBtn = document.getElementById('btn-mute');
muteBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  muteBtn.textContent = isMuted() ? '🔇 Muted (M)' : '🔊 Sound (M)';
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') return startMatch();
  if (e.key === 'm' || e.key === 'M') return muteBtn.click();
  if (e.key === 'h' || e.key === 'H') return document.getElementById('overlay-help').classList.toggle('show');
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) return startMatch();
  if (state.screen !== 'playing' || state.turn !== 'you' || state.busy) return;
  const led = state.trick.lead ? state.trick.lead.card : null;
  const legal = legalCards(state.hands.you, led);
  if (/^[1-7]$/.test(e.key)) {
    const card = state.hands.you[Number(e.key) - 1];
    if (card) playCard(card);
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const step = e.key === 'ArrowRight' ? 1 : -1;
    let i = state.selected;
    do { i = (i + step + state.hands.you.length) % state.hands.you.length; }
    while (!legal.some((c) => c.id === state.hands.you[i].id));
    state.selected = i;
    draw();
  } else if (e.key === 'Enter' && state.selected >= 0) {
    playCard(state.hands.you[state.selected]);
  }
});

state = freshState();
const shot = params.get('shot');
if (shot) stageShot(shot);
else { newHandPreview(); draw(); }
