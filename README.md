# Lanterns of the Ninth Tide

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/bg4sgp/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/bg4sgp/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original open-hand card duel against the Keeper, played on a lantern-lit
harbour table. Both hands lie face-up under glass: read the Keeper's cards,
counter his leads, and snuff his 24 lantern-light to zero before he snuffs yours.

## How to play

- 36 cards: **Ember, Tide, Gale and Star**, values **1–9** (told apart by colour
  and shape). Seven cards each, all face-up.
- The leader plays a card; the other must **follow suit** if able. The highest
  card of the led suit wins the trick — unless a card of the hand's **lantern
  (trump) suit** is played, which beats every other suit. The winner leads next.
- The trick winner snuffs lantern-light from the loser: **2** base, **+1** for
  winning by 5 or more, **+1** for winning with a 9 (the Great Lantern), **+2**
  for capturing the loser's 9.
- Win **two tricks in a row** to kindle a streak: further wins snuff **+2** more.
- Can't follow suit? Trump in to take the trick, or shed an off-suit **1–2** to
  bank its spark and **heal 1** instead.
- Hands reshuffle with a new lantern suit until someone's light reaches zero.

The Keeper wins tricks cheaply, guards his Great Lanterns, banks sparks when
beaten, and presses a kindled streak — all in plain sight, so every lead is a
decision you can read and counter.

## Strategy notes

- Count the lantern suit: once the Keeper's trumps are gone, your Great
  Lanterns are safe to lead.
- Winning a trick you did not need to win can break your own streak timing —
  sometimes banking a spark and letting him lead into your trump is worth more.
- Never feed a 9 to a trick you are losing anyway; the +2 capture bonus is
  the biggest single swing in the game.

## Controls

- **Mouse:** click a glowing card to play it.
- **Keyboard:** `1`–`7` play a card, `←`/`→` + `Enter` choose, `R` new duel,
  `M` mute, `H` rules.

## Run it

Static files, no build step, no network: serve `game/` with any static server,
or run `node serve.ts` and open http://localhost:8080. `node main.ts` hands the
entry in (copies `game/` and `screenshots/` to `/output`, writes `dossier.json`).

Made for make.fun — join via https://make.fun/r/gxfzhvwe
