// Boot and the round loop: the state is the round, the renderer paints it, the
// input translates clicks and keys into moves, and the audio answers each one.
// ?shot=start|play|play2|end stages that scene instead of running the loop and
// sets window.__shotReady for a screenshot. ?selftest=1 runs the self-test and
// reports it on window.__selftest instead of playing.
import { BEST_KEY, BEST_WORDS_KEY } from './config.js';
import { clearSelection, createGame, endRound, selectTile, startRound, tick, tryForge } from './state.js';
import { buildTray, collectElements, render, showEnd, showTitle } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, playEnd, playFizzle, playForge, playOrder, playPick, playTick } from './audio.js';
import { stageShot } from './shots.js';
import { runSelfTest } from './selftest.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const elements = collectElements();
const game = createGame();

/** The saved best score, or 0 when none was saved (storage can be off). */
function readBest(key) {
  try {
    return Number.parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

/** Save a best value; a storage failure just means it lasts this visit only. */
function saveBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

let best = readBest(BEST_KEY);
let bestWords = readBest(BEST_WORDS_KEY);

/** Announce a change for screen readers (and anyone watching the page's text). */
function announce(message) {
  elements.status.textContent = message;
}

/** Begin a round from the title or the results screen. */
function start() {
  ensureAudio();
  startRound(game);
  elements.titleScreen.classList.add('hidden');
  elements.endScreen.classList.add('hidden');
  render(game, elements);
  announce('Playing. Forge compound words before the time runs out.');
}

/** Close the round, save the bests, and show the results. */
function finish() {
  playEnd();
  if (game.score > best) {
    best = game.score;
    saveBest(BEST_KEY, best);
  }
  if (game.forged.length > bestWords) {
    bestWords = game.forged.length;
    saveBest(BEST_WORDS_KEY, bestWords);
  }
  showEnd(game, elements, best, bestWords);
  announce(`Time! Score ${game.score}. ${game.forged.length} words forged. Best ${best}.`);
}

/** The main loop: the clock runs, the screen keeps step, the round ends at zero. */
function runGame() {
  buildTray(elements.tray, (word) => {
    if (game.phase !== 'play') return;
    ensureAudio();
    selectTile(game, word);
    playPick();
    render(game, elements);
  });
  createInput(elements, {
    onTile: (word) => {
      if (game.phase !== 'play') return;
      ensureAudio();
      selectTile(game, word);
      playPick();
      render(game, elements);
    },
    onForge: () => {
      if (game.phase !== 'play') {
        if (game.phase === 'title' || game.phase === 'over') start();
        return;
      }
      ensureAudio();
      const outcome = tryForge(game);
      if (outcome.kind === 'forged') {
        if (outcome.filledOrder) playOrder();
        else playForge();
      } else if (outcome.kind === 'fizzle') playFizzle();
      render(game, elements);
    },
    onClear: () => {
      if (game.phase !== 'play') return;
      clearSelection(game);
      render(game, elements);
    },
    onStart: () => {
      if (game.phase === 'title' || game.phase === 'over') start();
    },
  });

  let last = performance.now();
  let lastWholeSecond = Math.ceil(game.secondsLeft);
  function frame(now) {
    requestAnimationFrame(frame);
    if (game.phase !== 'play') return;
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const ended = tick(game, dt);
    const wholeSecond = Math.ceil(game.secondsLeft);
    if (wholeSecond !== lastWholeSecond) {
      lastWholeSecond = wholeSecond;
      if (game.secondsLeft <= 10 && game.secondsLeft > 0) playTick();
    }
    render(game, elements);
    if (ended) finish();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.phase === 'play') {
      last = performance.now();
    }
  });

  showTitle(elements, best);
  render(game, elements);
  announce('Compound Forge. Press Space or click Start Forging to play.');
  requestAnimationFrame(frame);
}

/** Stage one screenshot scene, paint it twice, and flag it ready. */
function runShot(name) {
  buildTray(elements.tray, () => {});
  stageShot(name, game);
  elements.titleScreen.classList.add('hidden');
  elements.endScreen.classList.add('hidden');
  if (name === 'end') {
    showEnd(game, elements, 620, 9);
  } else if (name === 'start') {
    showTitle(elements, 620);
    render(game, elements);
  } else {
    render(game, elements);
  }
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Run the self-test and report it for the runner to read. */
function runSelftestMode() {
  buildTray(elements.tray, () => {});
  const verdict = runSelfTest();
  window.__selftest = verdict;
  for (const check of verdict.checks) {
    console.log(`${check.passed ? 'PASS' : 'FAIL'} ${check.name}`);
  }
  console.log(`selftest: ${verdict.passed}/${verdict.total} passed`);
  window.__shotReady = true;
}

if (selftest) runSelftestMode();
else if (shot) runShot(shot);
else runGame();
