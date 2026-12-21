// Procedural music + sfx with WebAudio. Styles: house, reggaeton, dnb.
export class Music {
  constructor() { this.ctx = null; this.style = 'house'; this.muted = false; this.step = 0; this.next = 0; }
  start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.55; this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.7; this.music.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.next = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.tick(), 25);
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.55; }
  setStyle(s) { if (s !== this.style) { this.style = s; this.step = 0; } }
  bpm() { return { house: 124, reggaeton: 96, dnb: 172, breakbeat: 135, techno: 180, jungle: 190 }[this.style] * (this.slow ? 0.5 : 1); }
  setSlow(v) { this.slow = v; }
  tick() {
    const ctx = this.ctx; if (!ctx) return;
    const sp = 60 / this.bpm() / 4;
    while (this.next < ctx.currentTime + 0.12) { this.play(this.step % 32, this.next); this.next += sp; this.step++; }
  }
  kick(t, v = 1) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); const pf = this.slow ? 0.6 : 1; o.frequency.setValueAtTime(150 * pf, t); o.frequency.exponentialRampToValueAtTime(42 * pf, t + 0.12 / pf); g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.32); }
  noiseHit(t, dur, freq, type, v) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; if (this.slow) { s.playbackRate.value = 0.5; dur *= 1.8; freq *= 0.6; } const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = this.ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
  snare(t, v = 0.5) { this.noiseHit(t, 0.18, 1800, 'bandpass', v); const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = 190; g.gain.setValueAtTime(0.25 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.12); }
  hat(t, v = 0.12, open = false) { this.noiseHit(t, open ? 0.18 : 0.04, 8000, 'highpass', v); }
  synth(t, freq, dur, type, v, cutoff = 1200) { if (this.slow) { freq *= 0.6; dur *= 1.8; cutoff *= 0.6; } const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); o.type = type; o.frequency.value = freq; if (this.slow) o.detune.setValueAtTime(0, t), o.detune.linearRampToValueAtTime(-60, t + dur); f.type = 'lowpass'; f.frequency.setValueAtTime(cutoff, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff / 6), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(f); f.connect(g); g.connect(this.music); o.start(t); o.stop(t + dur + 0.05); }
  acid(t, freq, dur, v, cut, slide) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(slide || freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
    f.type = 'lowpass'; f.Q.value = 16; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(150, cut / 8), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(this.music); o.start(t); o.stop(t + dur + 0.05);
  }
  play(s, t) {
    const n = m => 440 * Math.pow(2, (m - 69) / 12);
    const bar = Math.floor(s / 16) % 2;
    if (this.style === 'house') {
      if (s % 4 === 0) this.kick(t);
      if (s % 4 === 2) this.hat(t, 0.14, true);
      if (s % 8 === 4) this.noiseHit(t, 0.12, 2500, 'bandpass', 0.18);
      const root = [45, 45, 41, 43][Math.floor(s / 8) % 4];
      if ([0, 3, 6, 10, 14].includes(s % 16)) this.synth(t, n(root - 12 + 24), 0.18, 'sawtooth', 0.09, 900);
      if (s % 8 === 2 || s % 8 === 5) for (const iv of [0, 3, 7]) this.synth(t, n(root + 24 + iv), 0.2, 'square', 0.025, 2400);
    } else if (this.style === 'reggaeton') {
      const p = s % 8;
      if (p === 0 || p === 4) this.kick(t, 0.9);
      if (p === 3 || p === 6) this.snare(t, 0.45);
      if (s % 2 === 0) this.hat(t, 0.07);
      const root = [50, 50, 46, 48][Math.floor(s / 16) % 4];
      if (p === 0 || p === 3 || p === 6) this.synth(t, n(root - 12), 0.22, 'triangle', 0.16, 600);
      if (s % 16 === 8) for (const iv of [0, 3, 7]) this.synth(t, n(root + 12 + iv), 0.35, 'sawtooth', 0.02, 1800);
    } else if (this.style === 'jungle') {
      // jungle a 190: breaks troceados tipo amen, sub reese y acid 303 chillón
      const p = s % 16, b4 = Math.floor(s / 16) % 4;
      const kicks = [[0, 10], [0, 2, 10], [0, 10, 11], [0, 6, 10]][b4], snr = [[4, 12], [4, 12, 15], [4, 7, 12], [4, 12, 14]][b4];
      if (kicks.includes(p)) this.kick(t, 0.95);
      if (snr.includes(p)) this.snare(t, p === 4 || p === 12 ? 0.6 : 0.3);
      if ([1, 9, 13].includes(p)) this.snare(t, 0.1);
      if (b4 === 3 && p >= 12) this.snare(t, 0.22 + (p - 12) * 0.08);
      this.hat(t, p % 2 ? 0.05 : 0.1, p === 6 || p === 14);
      const root = [36, 36, 39, 34][Math.floor(s / 32) % 4];
      if (p === 0) this.synth(t, n(root - 12), 0.6, 'sine', 0.3, 300);
      if (p === 0 || p === 8) this.synth(t, n(root), 0.4, 'sawtooth', 0.07, 380);
      const aseq = [0, 12, 0, 15, 0, 12, 10, 0, 3, 0, 12, 0, 15, 12, 7, 10];
      const cut = 700 + 2600 * (0.5 + 0.5 * Math.sin(this.step / 10));
      if (p % 2 === 0 || p === 7 || p === 13) this.acid(t, n(root + 24 + aseq[p]), 0.12, 0.08, cut, p === 7 ? n(root + 36) : 0);
    } else if (this.style === 'techno') {
      // hard fast techno at 180: four on the floor, offbeat hats, rolling acid bass
      const p = s % 16;
      if (p % 4 === 0) this.kick(t, 1.05);
      if (p % 4 === 2) this.hat(t, 0.16, true);
      else this.hat(t, 0.05);
      if (p === 4 || p === 12) this.noiseHit(t, 0.14, 1400, 'bandpass', 0.3);
      const seq = [36, 36, 48, 36, 39, 36, 46, 36, 36, 43, 36, 48, 41, 36, 46, 39];
      const cut = 500 + 2200 * (0.5 + 0.5 * Math.sin(this.step / 24));
      this.synth(t, n(seq[p] + (bar ? 2 : 0)), 0.11, 'sawtooth', 0.12, cut);
      if (p === 0 && bar) for (const iv of [0, 7, 12]) this.synth(t, n(60 + iv), 0.4, 'square', 0.025, 3000);
    } else if (this.style === 'breakbeat') {
      // broken beat at 135: kick 1 · 2.3 · 3.4, snare 2 & 4 with ghost notes
      const p = s % 16;
      if (p === 0 || p === 6 || p === 10 || (bar && p === 11)) this.kick(t, p === 0 ? 1 : 0.85);
      if (p === 4 || p === 12) this.snare(t, 0.55);
      if (p === 7 || p === 15 || (bar && p === 9)) this.snare(t, 0.16);
      if (s % 2 === 0) this.hat(t, p % 4 === 2 ? 0.13 : 0.07, p === 14);
      else if (p === 3 || p === 13) this.hat(t, 0.05);
      const root = [43, 43, 46, 41][Math.floor(s / 32) % 4];
      if (p === 0 || p === 6) this.synth(t, n(root), 0.3, 'sawtooth', 0.15, 700);
      if (p === 10) this.synth(t, n(root + 7), 0.18, 'sawtooth', 0.12, 900);
      if (p === 14 && bar) this.synth(t, n(root + 10), 0.15, 'square', 0.05, 1600);
      if (p === 2 && !bar) for (const iv of [0, 3, 7, 10]) this.synth(t, n(root + 24 + iv), 0.28, 'sawtooth', 0.018, 2600);
    } else {
      // drum and bass: two-step
      const p = s % 16;
      if (p === 0 || p === 10) this.kick(t);
      if (p === 4 || p === 12) this.snare(t, 0.6);
      if (p === 7 && bar) this.snare(t, 0.2);
      if (s % 2 === 0) this.hat(t, 0.08);
      if (p === 14) this.hat(t, 0.12, true);
      const root = [38, 38, 41, 36][Math.floor(s / 32) % 4];
      if (p === 0) this.synth(t, n(root), 0.55, 'sawtooth', 0.2, 500);
      if (p === 10) this.synth(t, n(root + 3), 0.3, 'sawtooth', 0.16, 500);
      if (p === 6 && !bar) this.synth(t, n(root + 36), 0.4, 'triangle', 0.04, 4000);
    }
  }
  sfx(kind) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const n = m => 440 * Math.pow(2, (m - 69) / 12);
    const s = (f, d, ty, v, at = 0) => { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + d); o.connect(g); g.connect(this.master); o.start(t + at); o.stop(t + at + d + 0.02); };
    if (kind === 'pick') { [79, 84, 88, 91].forEach((m, i) => s(n(m), 0.14, 'square', 0.11, i * 0.045)); s(n(96), 0.25, 'triangle', 0.1, 0.18); }
    if (kind === 'near') { s(n(76), 0.12, 'sine', 0.18); s(n(83), 0.2, 'sine', 0.16, 0.09); }
    if (kind === 'yes') { [72, 76, 79, 84, 88].forEach((m, i) => s(n(m), 0.22, 'triangle', 0.16, i * 0.07)); [84, 88, 91].forEach(m => s(n(m), 0.5, 'square', 0.04, 0.38)); }
    if (kind === 'no') { s(n(52), 0.3, 'sawtooth', 0.1); s(n(47), 0.4, 'sawtooth', 0.1, 0.15); }
    if (kind === 'tap') s(n(79), 0.05, 'square', 0.05);
    if (kind === 'sms') { [88, 93, 88, 96].forEach((m, i) => s(n(m), 0.09, 'square', 0.1, i * 0.1)); }
    if (kind === 'hic') { s(n(55), 0.18, 'sawtooth', 0.12); s(n(50), 0.25, 'triangle', 0.1, 0.12); }
    if (kind === 'nitro') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.7); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.85); [84, 88, 91, 96].forEach((m, i) => s(n(m), 0.12, 'square', 0.07, 0.5 + i * 0.05)); }
    if (kind === 'tick') s(n(88), 0.06, 'square', 0.09);
  }
}
