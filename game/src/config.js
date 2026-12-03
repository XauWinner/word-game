// Round length, scoring and combo rules for Compound Forge. One place, so the numbers
// the screens show and the self-test checks can never drift apart.

/** How long a round lasts, in seconds. */
export const ROUND_SECONDS = 180;

/** Bonus points for forging the word the current order asks for. */
export const ORDER_BONUS_POINTS = 25;

/** Bonus seconds for forging the word the current order asks for. */
export const ORDER_BONUS_SECONDS = 10;

/** The highest combo multiplier a streak can reach. */
export const MAX_COMBO = 5;

/** Points for re-forging a word already found: none, the forge just says so. */
export const DUPLICATE_POINTS = 0;

/** localStorage key for the best score. */
export const BEST_KEY = 'compound-forge-best';

/** localStorage key for the most words forged in one round. */
export const BEST_WORDS_KEY = 'compound-forge-best-words';

/** Tiles across the tray's grid. */
export const TRAY_COLUMNS = 5;

/**
 * Keyboard keys that pick the tray's tiles, in tray order: the top row of the
 * keyboard after the digits, so 1-9, 0, then Q-P cover all 20 tiles.
 */
export const TILE_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
