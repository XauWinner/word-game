// Mouse and keyboard: tile clicks, number and letter keys for tiles, F or Enter
// to forge, C or Escape to clear, Space or Enter to start and to play again.
// Every handler is handed in by main.js, so this file only translates gestures
// into game actions and never owns the round's state.
import { TILE_KEYS } from './config.js';
import { TRAY_WORDS } from './words.js';

/**
 * Wire the page's controls. `handlers` hears: onTile(word), onForge(), onClear()
 * and onStart(). Returns nothing; the listeners live for the page's lifetime.
 */
export function createInput(elements, handlers) {
  elements.forgeButton.addEventListener('click', () => handlers.onForge());
  elements.clearButton.addEventListener('click', () => handlers.onClear());
  elements.startButton.addEventListener('click', () => handlers.onStart());
  elements.againButton.addEventListener('click', () => handlers.onStart());

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const tileIndex = TILE_KEYS.indexOf(key);
    if (tileIndex !== -1) {
      handlers.onTile(TRAY_WORDS[tileIndex]);
      return;
    }
    if (key === 'f' || key === 'enter') {
      handlers.onForge();
      return;
    }
    if (key === 'c' || key === 'escape') {
      handlers.onClear();
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      handlers.onStart();
    }
  });
}
