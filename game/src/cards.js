// The Ninth Tide deck: four lantern suits, values 1-9, each suit told apart by
// colour AND shape so a card reads at thumbnail size.

export const SUITS = [
  { id: 'ember', name: 'Ember', color: '#e2492f', soft: '#ffd9cf', glyph: 'flame' },
  { id: 'tide', name: 'Tide', color: '#1f7fc1', soft: '#cfe9fb', glyph: 'wave' },
  { id: 'gale', name: 'Gale', color: '#2e9e5b', soft: '#d3f2dd', glyph: 'leaf' },
  { id: 'star', name: 'Star', color: '#c98a12', soft: '#fbeecb', glyph: 'star' },
];

export const suitById = (id) => SUITS.find((s) => s.id === id);

// Small deterministic RNG so ?seed= deals the same hand every load.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck(rng) {
  const deck = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 9; value += 1) {
      deck.push({ suit: suit.id, value, id: `${suit.id}-${value}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const cardName = (card) => `${suitById(card.suit).name} ${card.value}`;

// Face titles: the 9 is the Great Lantern, the 1 a banked spark.
export function cardTitle(card) {
  if (card.value === 9) return 'Great Lantern';
  if (card.value === 8) return 'Lantern Keeper';
  if (card.value === 1) return 'Banked Spark';
  if (card.value === 2) return 'Low Wick';
  return '';
}

// A row of value pips under the suit art, so strength reads even at a glance.
export function pipRow(card) {
  return `<div class="pips">${'<i></i>'.repeat(card.value)}</div>`;
}

// Inline SVG suit art, drawn fresh for this game (no image files, no network).
export function suitSvg(suitId, size = 54) {
  const c = suitById(suitId).color;
  const paths = {
    flame: `<path d="M32 4 C40 16 50 22 50 36 a18 18 0 1 1 -36 0 C14 24 24 16 32 4Z" fill="${c}"/><path d="M32 26 C37 33 41 36 41 42 a9 9 0 1 1 -18 0 C23 36 27 33 32 26Z" fill="#ffb03a"/>`,
    wave: `<path d="M6 26 q9-14 18 0 t18 0 t18 0" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M6 42 q9-14 18 0 t18 0 t18 0" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".55"/>`,
    leaf: `<path d="M50 8 C28 10 12 26 12 50 C36 50 50 34 50 8Z" fill="${c}"/><path d="M16 48 C26 34 36 24 48 14" fill="none" stroke="#eafff1" stroke-width="4" stroke-linecap="round"/>`,
    star: `<path d="M32 4 L39 24 L60 24 L43 37 L49 58 L32 45 L15 58 L21 37 L4 24 L25 24Z" fill="${c}"/>`,
  };
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${paths[suitById(suitId).glyph]}</svg>`;
}
