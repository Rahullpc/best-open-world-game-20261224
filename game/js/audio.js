// Procedural WebAudio: a soft pentatonic chime per season, no audio files.
let ctx = null, muted = false;
const SCALE = { spring: [523, 587, 659, 784], summer: [587, 659, 740, 880],
  autumn: [440, 523, 587, 659], winter: [659, 740, 880, 988] };

export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx?.state === 'suspended') ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }

export function seasonChime(season) {
  if (!ctx || muted) return;
  const notes = SCALE[season] || SCALE.spring;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    const t = ctx.currentTime + i * 0.11;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + 0.6);
  });
}
export function coinSound() { seasonChime('summer'); }
