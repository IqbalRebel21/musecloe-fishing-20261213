// Sunspire Lagoon — every sound is synthesised, no audio files.
// AudioContext starts on the first user gesture; the game runs silent without it.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { ctx = null; }
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(f0, f1, dur, type = 'sine', vol = 0.12, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, freq, vol = 0.1, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

const vary = f => f * (0.97 + Math.random() * 0.06);

export const sfx = {
  cast()    { noiseBurst(0.35, 2400, 0.05); tone(vary(700), 1400, 0.22, 'sine', 0.03); },
  splash()  { noiseBurst(0.28, 900, 0.14); tone(vary(320), 90, 0.2, 'sine', 0.06); },
  bite()    { tone(vary(1180), 1180, 0.09, 'square', 0.05); tone(vary(1560), 1560, 0.12, 'square', 0.05, 0.1); },
  hook()    { tone(vary(500), 980, 0.16, 'triangle', 0.12); noiseBurst(0.2, 1200, 0.1); },
  reel()    { tone(vary(900), 1150, 0.05, 'square', 0.018); },
  strain()  { tone(vary(140), 110, 0.18, 'sawtooth', 0.035); },
  snap()    { noiseBurst(0.12, 3600, 0.16); tone(900, 120, 0.3, 'sawtooth', 0.06); },
  catchIt() { [523, 659, 784, 1047].forEach((f, i) => tone(vary(f), f, 0.16, 'triangle', 0.11, i * 0.1)); noiseBurst(0.4, 700, 0.08); },
  coin()    { tone(vary(1320), 1320, 0.07, 'square', 0.045); tone(vary(1760), 1760, 0.14, 'square', 0.045, 0.07); },
  click()   { tone(vary(840), 840, 0.05, 'triangle', 0.05); },
  dayEnd()  { [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.3, 'sine', 0.09, i * 0.16)); },
};
