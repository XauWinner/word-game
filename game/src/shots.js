// The screenshot scenes behind ?shot=start|play|play2|end. Each one plays the real
// rules forward from a fresh round — the same selectTile and tryForge a player
// drives — so the frame is what a short game really looks like. Staging is
// deterministic by construction: the forge sequence, the order and the clock are
// all fixed (no random pick, no seed), so the same scene always gives the same frame.
import { endRound, selectTile, startRound, tryForge } from './state.js';

/** Words the play scene forges, in order, before the frame is taken. */
const PLAY_WORDS = [
  ['SUN', 'FLOWER'],
  ['FIRE', 'FLY'],
  ['RAIN', 'BOW'],
  ['MOON', 'LIGHT'],
  ['STAR', 'FISH'],
  ['SEA', 'SHELL'],
  ['SNOW', 'FLAKE'],
];

/** Words the later play scene and the end scene forge. */
const LATE_WORDS = [
  ...PLAY_WORDS,
  ['HONEY', 'BEE'],
  ['BUTTER', 'FLY'],
  ['BUTTER', 'CUP'],
  ['BOOK', 'WORM'],
  ['MOON', 'FLOWER'],
];

/** Fuse `pairs` through the real rules, with the order pinned off so it cannot fire. */
function forgePairs(game, pairs) {
  game.order = null;
  for (const [first, second] of pairs) {
    selectTile(game, first);
    selectTile(game, second);
    tryForge(game);
  }
}

/**
 * Set `game` to the named scene (start, play, play2 or end; any other name is
 * start) and return the phase the renderer should show.
 */
export function stageShot(name, game) {
  startRound(game);
  if (name !== 'play' && name !== 'play2' && name !== 'end') {
    game.phase = 'title';
    game.secondsLeft = 180;
    game.order = 'SUNFLOWER';
    return game;
  }
  if (name === 'play') {
    forgePairs(game, PLAY_WORDS);
    game.secondsLeft = 135;
    game.order = 'HONEYBEE';
    selectTile(game, 'HONEY');
    selectTile(game, 'BEE');
    return game;
  }
  if (name === 'play2') {
    forgePairs(game, LATE_WORDS);
    game.secondsLeft = 95;
    game.order = 'BUTTERFISH';
    selectTile(game, 'BUTTER');
    selectTile(game, 'FISH');
    return game;
  }
  // The end scene: forge the late words, fill two orders on the way, then stop.
  game.order = 'BUTTERFLY';
  selectTile(game, 'BUTTER');
  selectTile(game, 'FLY');
  tryForge(game);
  game.order = 'BOOKWORM';
  selectTile(game, 'BOOK');
  selectTile(game, 'WORM');
  tryForge(game);
  forgePairs(game, PLAY_WORDS);
  game.order = null;
  game.secondsLeft = 0;
  endRound(game);
  return game;
}
