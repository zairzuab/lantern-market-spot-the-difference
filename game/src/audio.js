// Synthesized sound for Lantern Market: soft chimes for finds, a low
// thud for misclicks, a little pentatonic arpeggio for level complete.
// No audio files, everything is oscillators through one shared context.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  try {
    const a = ac();
    const t = a.currentTime + when;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch { /* audio is decoration; never break the game for it */ }
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export const sfx = {
  find(combo = 0) {
    const base = PENTA[Math.min(combo, PENTA.length - 1)];
    tone(base, 0.35, 'sine', 0.18);
    tone(base * 2, 0.28, 'sine', 0.07, 0.02);
  },
  miss() {
    tone(160, 0.22, 'triangle', 0.2, 0, 90);
  },
  hint() {
    tone(1174.7, 0.3, 'sine', 0.1);
    tone(1568, 0.36, 'sine', 0.08, 0.09);
  },
  tick() {
    tone(880, 0.06, 'square', 0.04);
  },
  complete() {
    PENTA.forEach((f, i) => tone(f, 0.5, 'sine', 0.15, i * 0.11));
    tone(1318.5, 0.9, 'sine', 0.14, PENTA.length * 0.11);
  },
  gameOver() {
    [392, 329.63, 261.63].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, i * 0.22));
  },
  click() {
    tone(660, 0.07, 'sine', 0.08);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() { return muted; },
};
