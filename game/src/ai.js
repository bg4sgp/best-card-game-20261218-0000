// The Keeper, the AI opponent. Both hands are face-up ("glass lanterns"), so
// its choices are meant to be read and countered: it wins cheaply, guards its
// Great Lanterns, banks sparks when beaten, and leads low from long suits.
import { legalCards, trickWinner, trickDamage, shedHeal, isLethal } from './rules.js';

function cardWorth(card, trump) {
  let worth = card.value;
  if (card.suit === trump) worth += 6;
  if (card.value === 9) worth += 5;
  if (card.value === 8) worth += 2;
  return worth;
}

export function chooseAiCard(state) {
  const hand = state.hands.foe;
  const led = state.trick.lead ? state.trick.lead.card : null;
  const legal = legalCards(hand, led);
  let best = legal[0];
  let bestScore = -Infinity;
  for (const card of legal) {
    let score = -cardWorth(card, state.trump) * 0.6;
    if (!led) {
      // Leading: probe low, but press a kindled streak with a strong card.
      score += state.streak.who === 'foe' && state.streak.count >= 1 ? card.value * 1.4 : -card.value;
      if (card.suit === state.trump) score -= 4; // keep trumps for answers
      const suitCount = hand.filter((c) => c.suit === card.suit).length;
      score += suitCount; // lead from length
    } else {
      const wins = trickWinner(led, card, state.trump) === 'follow';
      if (wins) {
        const { damage } = trickDamage(card, led, state.streak.who === 'foe' ? state.streak.count + 1 : 1);
        score += 30 + damage * 6;
        if (led.value === 9) score += 18; // snatch the Great Lantern
        if (isLethal(damage, state.life.you)) score += 100; // lethal: take it
      } else {
        // Bank a spark; worth far more when the Keeper's own light runs low.
        score += shedHeal(card, led, state.trump) * (state.life.foe <= 6 ? 22 : 9);
        if (card.value === 9) score -= 60; // never feed a Great Lantern
      }
    }
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}
