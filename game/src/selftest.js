// The self-test behind ?selftest=1: it drives the real dictionary, fusing, scoring,
// orders and timer through their own functions and reports each check. It runs in
// the browser, writes its verdict to the console and to window.__selftest, and
// sets window.__shotReady so a screenshot runner knows it finished.
import { MAX_COMBO, ORDER_BONUS_POINTS, ORDER_BONUS_SECONDS, ROUND_SECONDS } from './config.js';
import { clearSelection, createGame, endRound, forgePoints, selectTile, startRound, tick, tryForge } from './state.js';
import { COMPOUNDS, TRAY_WORDS, compoundCount, findCompound } from './words.js';

/** One check's result: its name and whether it passed. */
function check(results, name, passed) {
  results.push({ name, passed });
  return passed;
}

/** Run every check against a fresh game and return the verdict. */
export function runSelfTest() {
  const results = [];
  const game = createGame();

  // The dictionary: every compound's word is its two tiles joined, its tiles are
  // on the tray, and no compound is listed twice.
  const words = new Set();
  let dictionaryOk = COMPOUNDS.length === compoundCount();
  for (const compound of COMPOUNDS) {
    if (compound.a + compound.b !== compound.word) dictionaryOk = false;
    if (!TRAY_WORDS.includes(compound.a) || !TRAY_WORDS.includes(compound.b)) dictionaryOk = false;
    if (words.has(compound.word)) dictionaryOk = false;
    words.add(compound.word);
  }
  check(results, 'dictionary: every compound is its two tray tiles joined, no duplicates', dictionaryOk);
  check(results, `dictionary: ${compoundCount()} compounds on a ${TRAY_WORDS.length}-tile tray`, compoundCount() === 27 && TRAY_WORDS.length === 20);

  // Fusing: every compound forges through the real select + forge path.
  startRound(game);
  game.order = null;
  let forgedAll = true;
  for (const compound of COMPOUNDS) {
    selectTile(game, compound.a);
    selectTile(game, compound.b);
    const outcome = tryForge(game);
    if (outcome.kind !== 'forged' || outcome.word !== compound.word) forgedAll = false;
  }
  check(results, 'fusing: all 27 compounds forge through select + tryForge', forgedAll);
  check(results, 'fusing: 27 words forged, none repeated', game.forged.length === 27 && new Set(game.forged).size === 27);

  // The four compounds added after the first build forge too, through the same path.
  const gameNew = createGame();
  startRound(gameNew);
  gameNew.order = null;
  let newOnesForge = true;
  for (const [a, b, word] of [['SUN', 'BOW', 'SUNBOW'], ['BOOK', 'LIGHT', 'BOOKLIGHT'], ['SUN', 'CUP', 'SUNCUP'], ['MOON', 'SHELL', 'MOONSHELL']]) {
    selectTile(gameNew, a);
    selectTile(gameNew, b);
    const outcome = tryForge(gameNew);
    if (outcome.kind !== 'forged' || outcome.word !== word) newOnesForge = false;
  }
  check(results, 'fusing: the 4 new compounds (SUNBOW, BOOKLIGHT, SUNCUP, MOONSHELL) forge', newOnesForge);

  // A pair that is no word fizzles, scores nothing and resets the combo.
  const game2 = createGame();
  startRound(game2);
  game2.order = null;
  selectTile(game2, 'SUN');
  selectTile(game2, 'FIRE');
  const fizzle = tryForge(game2);
  check(results, 'fizzle: SUN + FIRE is no word, scores 0, combo back to x1', fizzle.kind === 'fizzle' && fizzle.points === 0 && game2.combo === 1 && game2.score === 0);

  // A duplicate forge scores nothing and leaves the combo alone.
  const game3 = createGame();
  startRound(game3);
  game3.order = null;
  selectTile(game3, 'SUN');
  selectTile(game3, 'FLOWER');
  tryForge(game3);
  const scoreAfterFirst = game3.score;
  const comboAfterFirst = game3.combo;
  selectTile(game3, 'SUN');
  selectTile(game3, 'FLOWER');
  const duplicate = tryForge(game3);
  check(results, 'duplicate: re-forging SUNFLOWER scores 0 and keeps the combo', duplicate.kind === 'duplicate' && duplicate.points === 0 && game3.score === scoreAfterFirst && game3.combo === comboAfterFirst);

  // Scoring and combo: a 9-letter word at x1 pays 18, the combo then climbs to x2.
  const game4 = createGame();
  startRound(game4);
  game4.order = null;
  selectTile(game4, 'SUN');
  selectTile(game4, 'FLOWER');
  const first = tryForge(game4);
  check(results, 'scoring: SUNFLOWER at x1 pays 18 (9 letters x 2 x 1)', first.points === forgePoints('SUNFLOWER', 1) && first.points === 18 && game4.score === 18);
  check(results, 'combo: a forge lifts the combo to x2, capped at x5', game4.combo === 2 && MAX_COMBO === 5);

  // Orders: filling one pays the bonus points and the bonus seconds.
  const game5 = createGame();
  startRound(game5);
  game5.order = 'RAINBOW';
  const beforeScore = game5.score;
  const beforeSeconds = game5.secondsLeft;
  selectTile(game5, 'RAIN');
  selectTile(game5, 'BOW');
  const orderOutcome = tryForge(game5);
  check(results, 'order: filling RAINBOW pays +25 pts and +10s', orderOutcome.filledOrder === true && game5.score === beforeScore + orderOutcome.points + ORDER_BONUS_POINTS && game5.secondsLeft === beforeSeconds + ORDER_BONUS_SECONDS && game5.ordersDone === 1);

  // Selection: picking a third tile replaces the most recent pick; clear empties.
  const game6 = createGame();
  startRound(game6);
  selectTile(game6, 'SUN');
  selectTile(game6, 'FIRE');
  selectTile(game6, 'RAIN');
  check(results, 'selection: a third pick replaces the second slot', game6.selection.length === 2 && game6.selection[0] === 'SUN' && game6.selection[1] === 'RAIN');
  clearSelection(game6);
  check(results, 'selection: clear empties both slots', game6.selection.length === 0);

  // Selection: picking a new tile after a forge clears the last forge result,
  // so the result box never shows a word from an earlier pair.
  const game9 = createGame();
  startRound(game9);
  game9.order = null;
  selectTile(game9, 'SUN');
  selectTile(game9, 'FLOWER');
  tryForge(game9);
  const forgedBefore = game9.lastForged === 'SUNFLOWER';
  selectTile(game9, 'RAIN');
  check(results, 'selection: a new pick clears the stale forge result', forgedBefore && game9.lastForged === null && game9.selection.length === 1 && game9.selection[0] === 'RAIN');

  // Timer: a round ends at zero and the phase becomes over.
  const game7 = createGame();
  startRound(game7);
  game7.secondsLeft = 1.5;
  tick(game7, 1);
  const stillPlaying = game7.phase === 'play' && game7.secondsLeft === 0.5;
  tick(game7, 1);
  check(results, 'timer: the round plays at 0.5s left and ends at zero', stillPlaying && game7.phase === 'over' && game7.secondsLeft === 0);
  check(results, 'timer: a fresh round lasts 180 seconds', ROUND_SECONDS === 180);

  // The dictionary lookup: a compound is found in either order, a non-word is not.
  check(results, 'lookup: SUNFLOWER is found as FLOWER + SUN too', findCompound('FLOWER', 'SUN')?.word === 'SUNFLOWER');
  check(results, 'lookup: SUN + FIRE finds nothing', findCompound('SUN', 'FIRE') === null);

  // End of round without a forge: endRound closes the phase.
  const game8 = createGame();
  startRound(game8);
  endRound(game8);
  check(results, 'end: endRound closes the phase to over', game8.phase === 'over');

  const passed = results.filter((result) => result.passed).length;
  const verdict = { passed, failed: results.length - passed, total: results.length, checks: results };
  return verdict;
}
