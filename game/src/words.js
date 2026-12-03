// The compound-word dictionary behind Compound Forge: every forgeable word is two tray
// tiles joined into one real English compound word (SUN + FLOWER = SUNFLOWER).
// The tray holds 20 tiles: 10 START words (orange, they begin a compound) and 10
// END words (blue, they finish one). A fuse is one START + one END in either order.
// This list is every real compound the 20 tiles make — 27 of them — so the forge
// is never wrong about a word, and forging one can even teach you a new word.

/** Words that begin a compound (shown orange). */
export const START_WORDS = ['SUN', 'FIRE', 'RAIN', 'MOON', 'STAR', 'SEA', 'SNOW', 'HONEY', 'BUTTER', 'BOOK'];

/** Words that finish a compound (shown blue). */
export const END_WORDS = ['FLOWER', 'FLY', 'BOW', 'LIGHT', 'FISH', 'SHELL', 'FLAKE', 'BEE', 'CUP', 'WORM'];

/** Every tile on the tray, START words first, then END words. */
export const TRAY_WORDS = [...START_WORDS, ...END_WORDS];

/**
 * Every forgeable compound: the two tiles that fuse into it, in the order the word
 * is spelled. A fuse accepts the pair in either order (SUN + FLOWER, or FLOWER + SUN).
 */
export const COMPOUNDS = [
  { a: 'SUN', b: 'FLOWER', word: 'SUNFLOWER' },
  { a: 'SUN', b: 'LIGHT', word: 'SUNLIGHT' },
  { a: 'SUN', b: 'FISH', word: 'SUNFISH' },
  { a: 'SUN', b: 'BOW', word: 'SUNBOW' },
  { a: 'SUN', b: 'CUP', word: 'SUNCUP' },
  { a: 'FIRE', b: 'FLY', word: 'FIREFLY' },
  { a: 'FIRE', b: 'LIGHT', word: 'FIRELIGHT' },
  { a: 'FIRE', b: 'WORM', word: 'FIREWORM' },
  { a: 'RAIN', b: 'BOW', word: 'RAINBOW' },
  { a: 'MOON', b: 'LIGHT', word: 'MOONLIGHT' },
  { a: 'MOON', b: 'FLOWER', word: 'MOONFLOWER' },
  { a: 'MOON', b: 'FISH', word: 'MOONFISH' },
  { a: 'MOON', b: 'BOW', word: 'MOONBOW' },
  { a: 'MOON', b: 'CUP', word: 'MOONCUP' },
  { a: 'MOON', b: 'SHELL', word: 'MOONSHELL' },
  { a: 'STAR', b: 'FISH', word: 'STARFISH' },
  { a: 'STAR', b: 'LIGHT', word: 'STARLIGHT' },
  { a: 'STAR', b: 'FLOWER', word: 'STARFLOWER' },
  { a: 'SEA', b: 'SHELL', word: 'SEASHELL' },
  { a: 'SEA', b: 'WORM', word: 'SEAWORM' },
  { a: 'SNOW', b: 'FLAKE', word: 'SNOWFLAKE' },
  { a: 'HONEY', b: 'BEE', word: 'HONEYBEE' },
  { a: 'BUTTER', b: 'FLY', word: 'BUTTERFLY' },
  { a: 'BUTTER', b: 'CUP', word: 'BUTTERCUP' },
  { a: 'BUTTER', b: 'FISH', word: 'BUTTERFISH' },
  { a: 'BOOK', b: 'WORM', word: 'BOOKWORM' },
  { a: 'BOOK', b: 'LIGHT', word: 'BOOKLIGHT' },
];

/**
 * One-line glosses for the compounds a player may not know, so a successful
 * forge never reads like a mistake. Familiar words (SUNFLOWER, RAINBOW) need
 * none; the forge feedback appends the gloss when one exists.
 */
export const GLOSSES = {
  BOOKLIGHT: 'a clip-on reading light',
  BUTTERFISH: 'a small silvery fish',
  FIREWORM: 'a glowing marine worm',
  MOONBOW: 'a rainbow made by moonlight',
  MOONCUP: 'a reusable cup',
  MOONFISH: 'a silvery ocean fish',
  MOONFLOWER: 'a flower that blooms at night',
  MOONSHELL: 'a round sea-snail shell',
  SEAWORM: 'a worm that lives in the sea',
  STARFLOWER: 'a star-shaped flower',
  SUNBOW: 'a rainbow in sunlight',
  SUNCUP: 'a yellow wildflower',
  SUNFISH: 'a round ocean fish',
};

/** The gloss for `word`, or undefined when the word is familiar enough. */
export function glossFor(word) {
  return GLOSSES[word];
}

/** The compound `first` + `second` make, in either order, or null when it is no word. */
export function findCompound(first, second) {
  for (const compound of COMPOUNDS) {
    if ((compound.a === first && compound.b === second) || (compound.a === second && compound.b === first)) return compound;
  }
  return null;
}

/** True when `word` is one of the START tiles. */
export function isStartWord(word) {
  return START_WORDS.includes(word);
}

/** True when `word` is one of the END tiles. */
export function isEndWord(word) {
  return END_WORDS.includes(word);
}

/** How many compounds the tray hides in all. */
export function compoundCount() {
  return COMPOUNDS.length;
}
