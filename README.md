[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/XauWinner/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/XauWinner/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Compound Forge — Forge new words from two old ones

An original word game for the make.fun bounty **Build a Word Game People Want to Play**. A browser game in plain static files (`game/`), no build step, no network.

## The twist

Every compound word is a **START** word + an **END** word. Fuse them in the forge and a brand-new word is born — **SUN + FLOWER = SUNFLOWER**. The tray hides **27 real English compound words** to discover, from familiar ones (RAINBOW, BUTTERFLY) to ones that teach you something new (MOONBOW, FIREWORM). Obscure ones carry a one-line gloss, so a forge never reads like a mistake ("MOONCUP forged! +20 pts — a reusable cup").

## How to play

1. Click two word tiles (or press their keys) to load the forge.
2. Press **FORGE** (or **F**) — if the pair is a real compound word, it forges and scores.
3. Fill the **ORDER** for +25 pts and +10 seconds.
4. Chain forges without a fizzle to raise your combo, up to ×5.
5. Forge all 27 compounds before the 3:00 clock runs out.

Mouse: click tiles, FORGE, CLEAR. Keyboard: 1–0, Q–P pick tiles · F forge · C clear · Space start. Orange tiles start a word, blue tiles end one. All art is drawn in code and all sounds are WebAudio-synthesised.

## Play it

Serve `game/` and open `index.html` (or `node serve.ts`, then http://localhost:8080). Screenshots live in `screenshots/` (how-to-play, two rounds in progress, round end).

## Files

- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` + `game/src/*.js` — the game, split into files with one clear job each: `config` (rules), `words` (the compound dictionary), `state` (the round), `audio` (synth sounds), `render` (the DOM), `input` (mouse + keyboard), `shots` (screenshot scenes), `selftest` (logic checks), `main` (boot + loop).
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit.
- `screenshots/` — 4 real renders of the game in a browser.
