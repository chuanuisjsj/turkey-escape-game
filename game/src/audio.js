// All sound is synthesized with WebAudio: short oscillator blips, no audio files,
// no copied music. The context is created on the first user gesture; every call
// is safe to make before that (it just does nothing).

let ctx = null;
let muted = false;

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio is decoration: a failure here must never break the game.
  }
}

export const sfx = {
  jump() { tone(280, 0.18, 'square', 0.10, 0, 620); },
  land() { tone(140, 0.08, 'triangle', 0.08, 0, 90); },
  corn() { tone(880, 0.09, 'sine', 0.12); tone(1318, 0.12, 'sine', 0.10, 0.07); },
  feather() { tone(523, 0.12, 'sine', 0.12); tone(784, 0.12, 'sine', 0.12, 0.09); tone(1046, 0.18, 'sine', 0.12, 0.18); },
  chili() { tone(220, 0.10, 'sawtooth', 0.10, 0, 880); tone(440, 0.14, 'sawtooth', 0.08, 0.08, 1320); },
  hit() { tone(160, 0.25, 'sawtooth', 0.16, 0, 60); tone(90, 0.2, 'square', 0.10, 0.02, 50); },
  gobble() {
    tone(420, 0.09, 'square', 0.12, 0, 300);
    tone(360, 0.09, 'square', 0.12, 0.10, 260);
    tone(480, 0.14, 'square', 0.12, 0.20, 320);
  },
  alarm() { tone(660, 0.10, 'square', 0.09); tone(520, 0.10, 'square', 0.09, 0.12); },
  splash() { tone(300, 0.16, 'sine', 0.10, 0, 120); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.13));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.12, i * 0.16));
  },
  click() { tone(700, 0.05, 'sine', 0.08); },
};
