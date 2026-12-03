// The round itself: score, timer, combo, forged words, orders and fusing. Pure
// logic, no DOM and no sound, so the self-test and the screenshot stager can drive
// the exact same rules a player drives with clicks and keys.
import { DUPLICATE_POINTS, MAX_COMBO, ORDER_BONUS_POINTS, ORDER_BONUS_SECONDS, ROUND_SECONDS } from './config.js';
import { COMPOUNDS, compoundCount, findCompound, glossFor } from './words.js';

/** The neutral prompt the feedback line shows when nothing is forged yet. */
const IDLE_MESSAGE = { kind: 'info', text: 'Pick two word tiles to fuse them in the forge.' };

/** A fresh round, on the title screen, nothing forged yet. */
export function createGame() {
  return {
    phase: 'title',
    secondsLeft: ROUND_SECONDS,
    score: 0,
    combo: 1,
    maxCombo: 1,
    forged: [],
    order: null,
    ordersDone: 0,
    selection: [],
    lastForged: null,
    message: { kind: 'info', text: 'Pick two word tiles to fuse them in the forge.' },
  };
}

/** Start (or restart) a round: a clean tray, a fresh timer and the first order. */
export function startRound(game) {
  game.phase = 'play';
  game.secondsLeft = ROUND_SECONDS;
  game.score = 0;
  game.combo = 1;
  game.maxCombo = 1;
  game.forged = [];
  game.ordersDone = 0;
  game.selection = [];
  game.lastForged = null;
  game.message = { kind: 'info', text: 'Pick two word tiles to fuse them in the forge.' };
  pickOrder(game);
  return game;
}

/** The word the current order asks for, or null when every compound is forged. */
export function pickOrder(game) {
  const remaining = COMPOUNDS.filter((compound) => !game.forged.includes(compound.word));
  if (remaining.length === 0) {
    game.order = null;
    return null;
  }
  game.order = remaining[Math.floor(Math.random() * remaining.length)].word;
  return game.order;
}

/**
 * Toggle a tile in the forge's two slots: picking it fills a free slot, picking it
 * again empties it, and picking a third tile replaces the most recent pick.
 * Any change to the selection clears the last forge result, so the result box
 * never shows a word from an earlier pair, and returns the feedback to the
 * neutral prompt (no live preview of the answer is shown).
 */
export function selectTile(game, word) {
  const at = game.selection.indexOf(word);
  if (at !== -1) {
    game.selection.splice(at, 1);
  } else if (game.selection.length < 2) {
    game.selection.push(word);
  } else {
    game.selection[1] = word;
  }
  game.lastForged = null;
  game.message = { ...IDLE_MESSAGE };
  return game.selection;
}

/** Empty both forge slots, and clear the last forge result with them. */
export function clearSelection(game) {
  game.selection = [];
  game.lastForged = null;
  game.message = { ...IDLE_MESSAGE };
  return game.selection;
}

/** Points a fresh forge of `word` earns at the current combo. */
export function forgePoints(word, combo) {
  return word.length * 2 * combo;
}

/**
 * Fuse the two selected tiles. Returns what happened: 'forged' (a new word, with
 * its points and whether it filled the order), 'duplicate' (already forged),
 * 'fizzle' (no such word), 'need-two' (fewer than two tiles picked) or
 * 'not-playing' (the round is not in its play phase, so nothing can fuse).
 */
export function tryForge(game) {
  if (game.phase !== 'play') return { kind: 'not-playing', points: 0 };
  if (game.selection.length < 2) {
    game.message = { kind: 'info', text: 'Pick two tiles first — the forge needs a pair.' };
    return { kind: 'need-two', points: 0 };
  }
  const [first, second] = game.selection;
  const compound = findCompound(first, second);
  game.selection = [];
  if (compound === null) {
    game.combo = 1;
    game.message = { kind: 'bad', text: `${first} + ${second} is no word — the forge fizzles.` };
    return { kind: 'fizzle', points: 0 };
  }
  if (game.forged.includes(compound.word)) {
    game.message = { kind: 'info', text: `${compound.word} is already forged — no points for a repeat.` };
    return { kind: 'duplicate', points: DUPLICATE_POINTS, word: compound.word };
  }
  const points = forgePoints(compound.word, game.combo);
  game.score += points;
  game.forged.push(compound.word);
  game.lastForged = compound.word;
  game.combo = Math.min(game.combo + 1, MAX_COMBO);
  if (game.combo > game.maxCombo) game.maxCombo = game.combo;
  let filledOrder = false;
  if (game.order === compound.word) {
    filledOrder = true;
    game.score += ORDER_BONUS_POINTS;
    game.secondsLeft += ORDER_BONUS_SECONDS;
    game.ordersDone += 1;
    pickOrder(game);
  }
  const gloss = glossFor(compound.word);
  const glossText = gloss === undefined ? '' : ` — ${gloss}`;
  game.message = {
    kind: 'good',
    text: filledOrder
      ? `${compound.word} forged! +${points} pts — order filled! +${ORDER_BONUS_POINTS} pts, +${ORDER_BONUS_SECONDS}s${glossText}`
      : `${compound.word} forged! +${points} pts${glossText}`,
  };
  return { kind: 'forged', points, word: compound.word, filledOrder };
}

/** Advance the round clock by `dt` seconds; at zero the round ends. */
export function tick(game, dt) {
  if (game.phase !== 'play') return false;
  game.secondsLeft -= dt;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    endRound(game);
    return true;
  }
  return false;
}

/** Close the round: the results screen reads score, forged words and best word. */
export function endRound(game) {
  game.phase = 'over';
  game.selection = [];
  game.message = { kind: 'info', text: `Time! You forged ${game.forged.length} of ${compoundCount()} compounds.` };
  return game;
}

/** The longest word forged this round, or null when none was forged. */
export function bestWord(game) {
  if (game.forged.length === 0) return null;
  return game.forged.reduce((best, word) => (word.length > best.length ? word : best), game.forged[0]);
}
