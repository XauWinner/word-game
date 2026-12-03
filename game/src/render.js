// Draws the forge, the tiles, the orders and the screens into the DOM. The page
// shell lives in index.html; this file builds the tile buttons once and then keeps
// every number, word and message on screen in step with the round's state.
import { TILE_KEYS } from './config.js';
import { bestWord, endRound } from './state.js';
import { compoundCount, isStartWord, TRAY_WORDS } from './words.js';

/** "3:00" for 180 seconds, "0:07" for 7. */
export function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/**
 * The forged-words list is rebuilt only when it can have changed: a different
 * round, or a different number of forged words. Rebuilding its DOM every frame
 * (~60 fps) is wasted work — the list only grows when a word is forged.
 */
let forgedListGame = null;
let forgedListCount = -1;

/** Build the tray's 20 tile buttons once; `onTile` hears each click. */
export function buildTray(tray, onTile) {
  tray.textContent = '';
  TRAY_WORDS.forEach((word, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `tile ${isStartWord(word) ? 'tile-start' : 'tile-end'}`;
    tile.dataset.word = word;
    tile.setAttribute('aria-label', `Tile ${word}, key ${TILE_KEYS[index].toUpperCase()}`);
    const key = document.createElement('span');
    key.className = 'tile-key';
    key.textContent = TILE_KEYS[index].toUpperCase();
    const label = document.createElement('span');
    label.className = 'tile-word';
    label.textContent = word;
    tile.append(key, label);
    tile.addEventListener('click', () => onTile(word));
    tray.append(tile);
  });
}

/**
 * Keep the whole play screen in step with `game`: the clock, the score, the combo,
 * the order, the two forge slots, the feedback line, the tray's picked tiles and
 * the list of forged words.
 */
export function render(game, elements) {
  elements.timer.textContent = formatTime(game.secondsLeft);
  elements.timer.classList.toggle('timer-low', game.phase === 'play' && game.secondsLeft <= 10);
  elements.score.textContent = String(game.score);
  elements.combo.textContent = `×${game.combo}`;
  elements.combo.classList.toggle('combo-hot', game.combo >= 3);
  elements.forgedCount.textContent = `${game.forged.length} / ${compoundCount()}`;

  if (game.phase === 'play' && game.order !== null) {
    elements.orderBanner.classList.remove('order-done');
    elements.orderText.textContent = `ORDER: Forge ${game.order}`;
    elements.orderBonus.textContent = `+25 pts, +10s`;
  } else if (game.phase === 'play') {
    elements.orderBanner.classList.add('order-done');
    elements.orderText.textContent = 'All 27 compounds forged — master smith!';
    elements.orderBonus.textContent = '';
  }

  const [first, second] = game.selection;
  elements.slotA.textContent = first ?? '?';
  elements.slotB.textContent = second ?? '?';
  elements.slotA.classList.toggle('slot-filled', first !== undefined);
  elements.slotB.classList.toggle('slot-filled', second !== undefined);
  elements.forgeResult.textContent = game.lastForged ?? '???';
  elements.forgeResult.classList.toggle('result-ready', game.lastForged !== null);
  elements.forgeButton.disabled = game.selection.length < 2 || game.phase !== 'play';
  elements.clearButton.disabled = game.selection.length === 0 || game.phase !== 'play';

  elements.feedback.textContent = game.message.text;
  elements.feedback.className = `feedback feedback-${game.message.kind}`;

  for (const tile of elements.tray.children) {
    tile.classList.toggle('tile-picked', game.selection.includes(tile.dataset.word));
    tile.disabled = game.phase !== 'play';
  }

  if (forgedListGame !== game || game.forged.length !== forgedListCount) {
    forgedListGame = game;
    forgedListCount = game.forged.length;
    elements.forgedList.textContent = '';
    if (game.forged.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'forged-empty';
      empty.textContent = 'No words forged yet — pick two tiles and strike the forge.';
      elements.forgedList.append(empty);
    } else {
      for (const word of game.forged) {
        const chip = document.createElement('span');
        chip.className = 'forged-chip';
        chip.textContent = word;
        elements.forgedList.append(chip);
      }
    }
  }
  const best = bestWord(game);
  elements.bestWord.textContent = best === null ? 'Best word: —' : `Best word: ${best} (${best.length} letters)`;
}

/** Show the title / how-to-play screen, with the saved best score. */
export function showTitle(elements, best) {
  elements.titleScreen.classList.remove('hidden');
  elements.endScreen.classList.add('hidden');
  elements.bestLine.textContent = best > 0 ? `Best score: ${best} pts` : 'No rounds played yet — be the first smith.';
}

/** Show the round-end screen with the round's results. */
export function showEnd(game, elements, best, bestWords) {
  endRound(game);
  render(game, elements);
  elements.titleScreen.classList.add('hidden');
  elements.endScreen.classList.remove('hidden');
  elements.endScore.textContent = `${game.score} pts`;
  elements.endWords.textContent = `${game.forged.length} / ${compoundCount()} compounds`;
  const topWord = bestWord(game);
  elements.endBest.textContent = topWord === null ? '—' : `${topWord} (${topWord.length} letters)`;
  elements.endCombo.textContent = `×${game.maxCombo}`;
  elements.endOrders.textContent = String(game.ordersDone);
  elements.endBestLine.textContent = best > 0 ? `Best score: ${best} pts · Most words: ${bestWords}` : '';
  elements.endList.textContent = '';
  for (const word of game.forged) {
    const chip = document.createElement('span');
    chip.className = 'forged-chip';
    chip.textContent = word;
    elements.endList.append(chip);
  }
  if (game.forged.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'forged-empty';
    empty.textContent = 'No words this round — the forge is still warm. Try again!';
    elements.endList.append(empty);
  }
}

/** Collect the play screen's elements by id, once. */
export function collectElements() {
  const byId = (id) => document.getElementById(id);
  return {
    timer: byId('timer'),
    score: byId('score'),
    combo: byId('combo'),
    forgedCount: byId('forged-count'),
    orderBanner: byId('order-banner'),
    orderText: byId('order-text'),
    orderBonus: byId('order-bonus'),
    slotA: byId('slot-a'),
    slotB: byId('slot-b'),
    forgeResult: byId('forge-result'),
    forgeButton: byId('forge-btn'),
    clearButton: byId('clear-btn'),
    feedback: byId('feedback'),
    tray: byId('tray'),
    forgedList: byId('forged-list'),
    bestWord: byId('best-word'),
    titleScreen: byId('title-screen'),
    endScreen: byId('end-screen'),
    bestLine: byId('best-line'),
    endScore: byId('end-score'),
    endWords: byId('end-words'),
    endBest: byId('end-best'),
    endCombo: byId('end-combo'),
    endOrders: byId('end-orders'),
    endBestLine: byId('end-best-line'),
    endList: byId('end-list'),
    startButton: byId('start-btn'),
    againButton: byId('again-btn'),
    status: byId('status'),
  };
}
