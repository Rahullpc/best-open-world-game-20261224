// Procedural WebAudio — bell, river wash, stone thunk, errand fanfare.
// No audio files; everything is synthesized, started on first key/click.
'use strict';
TV.Audio = {
  ctx: null,
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext||window.webkitAudioContext)(); } catch(e) {} }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  bell() { this.tone(880, 0.9, 'sine', 0.07); this.tone(1318, 0.6, 'sine', 0.04); },
  thunk() { this.tone(90, 0.35, 'triangle', 0.16, 45); },
  pickup() { this.tone(220, 0.18, 'triangle', 0.08, 330); },
  blip() { this.tone(620, 0.09, 'square', 0.025, 760); },
  fanfare() { [523,659,784,1046].forEach((f,i)=>setTimeout(()=>this.tone(f,0.4,'triangle',0.08), i*110)); },
  creak() { this.tone(140, 0.7, 'sawtooth', 0.02, 90); },
};
