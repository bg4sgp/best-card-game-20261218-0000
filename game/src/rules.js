// Trick-taking rules for Lanterns of the Ninth Tide.
// Follow the led suit if you can; the trump (lantern) suit beats any other;
// the trick winner snuffs lantern-light from the loser and leads next.

export const START_LIFE = 24;
export const HAND_SIZE = 7;

export function legalCards(hand, ledCard) {
  if (!ledCard) return hand.slice();
  const follow = hand.filter((c) => c.suit === ledCard.suit);
  return follow.length ? follow : hand.slice();
}

// Returns 'lead' or 'follow': who takes the trick.
export function trickWinner(leadCard, followCard, trump) {
  if (followCard.suit === leadCard.suit) {
    return followCard.value > leadCard.value ? 'follow' : 'lead';
  }
  if (followCard.suit === trump) return 'follow';
  return 'lead';
}

// Lantern-light snuffed by a trick win, with the reasons spelled out for the banner.
export function trickDamage(winningCard, losingCard, streak) {
  let damage = 2;
  const notes = ['trick won'];
  if (winningCard.value - losingCard.value >= 5) { damage += 1; notes.push('overwhelming +1'); }
  if (winningCard.value === 9) { damage += 1; notes.push('Great Lantern +1'); }
  if (losingCard.value === 9) { damage += 2; notes.push('captured a Great Lantern +2'); }
  if (streak >= 2) { damage += 2; notes.push('kindled streak +2'); }
  return { damage, notes };
}

// Shedding a low off-suit card banks its spark: heal 1. A real choice when
// you cannot follow and would rather not spend a trump.
export function shedHeal(card, ledCard, trump) {
  if (!ledCard) return 0;
  if (card.suit === ledCard.suit || card.suit === trump) return 0;
  return card.value <= 2 ? 1 : 0;
}

// Would this trick win snuff the loser's last light?
export function isLethal(damage, loserLife) {
  return damage >= loserLife;
}

export function sortHand(hand, trump) {
  const order = { ember: 0, tide: 1, gale: 2, star: 3 };
  return hand.slice().sort((a, b) =>
    (a.suit === trump) - (b.suit === trump) ||
    order[a.suit] - order[b.suit] ||
    a.value - b.value);
}
