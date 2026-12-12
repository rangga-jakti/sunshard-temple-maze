// Tiny synthesized temple sounds: no audio files, no network.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playEvent(name) {
  if (!ctx) return;
  if (name === 'step') tone(190, 0.05, 'triangle', 0.015);
  else if (name === 'bump') tone(90, 0.09, 'square', 0.03, 60);
  else if (name === 'key') { tone(880, 0.14, 'sine', 0.06); tone(1318, 0.2, 'sine', 0.05); }
  else if (name === 'crystal') { tone(1174, 0.16, 'sine', 0.06); tone(1760, 0.24, 'sine', 0.045); }
  else if (name === 'gate') tone(140, 0.45, 'sawtooth', 0.035, 320);
  else if (name === 'mirror') tone(520, 0.12, 'triangle', 0.05, 760);
  else if (name === 'sun') { tone(659, 0.3, 'sine', 0.06); tone(988, 0.4, 'sine', 0.06); tone(1318, 0.55, 'sine', 0.05); }
  else if (name === 'snare') tone(320, 0.25, 'sawtooth', 0.04, 110);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.06), i * 110));
}
