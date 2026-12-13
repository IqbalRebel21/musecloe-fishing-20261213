# Sunspire Lagoon

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/IqbalRebel21/musecloe-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/IqbalRebel21/musecloe-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Cast at the shadow fish. Read the bite. Fight the tension line — never the red.

A complete fishing game in the browser: three spots (Sunspire Pier, Reed
Shallows, Lantern Deep), twelve original species that bite at different hours
of a dawn-to-dusk day, a charge-and-release cast aimed at visible shadow fish,
a bobber you must read in a split second, and a reel fight where holding gains
line, releasing lets the fish run, and the green zone of the tension meter is
the only safe place to be. Every catch is counted, logged with its weight and
worth, stamped into the species journal, and sold at the pier shop for gear
that changes the cast — a longer rod, braided line, a firefly lure, honey bait.

## Play

Open `game/index.html` in desktop Chrome (any static server works; no network
requests, no build step).

- Mouse / A, D — aim at a shadow fish
- Hold SPACE / mouse, release — charge and throw the cast
- SPACE the instant the bobber dives — set the hook
- Hold to reel, release when it runs — keep tension in the green
- 1 / 2 / 3 — change spot · L — catch log & pier shop · S — sell · M — mute

## Structure

- `game/src/config.js` — species, spots, gear and tuning tables
- `game/src/render.js` — the painted lagoon, pier, angler and fish
- `game/src/panels.js` — HUD, tension meter, catch card, shop/log/journal
- `game/src/main.js` — loop, input, casting, bite and tension fight
- `game/src/audio.js` — synthesised sound, no audio files
- `main.ts` — hands `game/` + `screenshots/` in with a dossier
- `vendor/makefun-game.ts` — the kit library, unchanged

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
