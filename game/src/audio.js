// WebAudio forge sounds, synthesised in code: no audio files. The context is made
// lazily on the first user gesture (browsers block sound before one) and every
// sound is a no-op when it cannot be made, so the game never depends on audio.
let context = null;

/** Make (or resume) the audio context; returns null when the browser refuses. */
export function ensureAudio() {
  try {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

/** One short tone: an oscillator with a quick attack and decay. */
function tone(frequency, startAt, duration, type, volume) {
  const audio = ensureAudio();
  if (audio === null) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audio.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + startAt + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(audio.currentTime + startAt);
    oscillator.stop(audio.currentTime + startAt + duration + 0.05);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** A bright metallic clink when a word forges: high strike, then a ringing fifth. */
export function playForge() {
  tone(1318, 0, 0.22, 'triangle', 0.25);
  tone(1760, 0.05, 0.3, 'sine', 0.18);
  tone(220, 0, 0.12, 'sine', 0.2);
}

/** A low fizzle when two tiles make no word: a note sliding down. */
export function playFizzle() {
  const audio = ensureAudio();
  if (audio === null) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(220, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(90, audio.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.28);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(audio.currentTime);
    oscillator.stop(audio.currentTime + 0.3);
  } catch {
    // Sound is garnish.
  }
}

/** A soft click when a tile is picked. */
export function playPick() {
  tone(660, 0, 0.06, 'sine', 0.08);
}

/** A happy ding when an order is filled. */
export function playOrder() {
  tone(784, 0, 0.18, 'sine', 0.2);
  tone(1046, 0.1, 0.28, 'sine', 0.2);
}

/** A quiet tick for the round's last ten seconds. */
export function playTick() {
  tone(990, 0, 0.05, 'square', 0.05);
}

/** A short fanfare when the round ends. */
export function playEnd() {
  tone(523, 0, 0.16, 'triangle', 0.2);
  tone(659, 0.14, 0.16, 'triangle', 0.2);
  tone(784, 0.28, 0.3, 'triangle', 0.22);
}
