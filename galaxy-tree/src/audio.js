/* ============================================================
 *  Starry Christmas · audio.js
 *  Web Audio music box + fireworks / gift / sleigh foley (no audio files)
 * ============================================================ */
(function () {
  'use strict';

  const CH = { C: [48, 55, 60, 64], F: [41, 48, 53, 57], G: [43, 50, 55, 59], Am: [45, 52, 57, 60] };

  function buildTrack(def) {
    const beat = 60 / def.bpm, ev = [];
    def.melody.forEach((notes, bar) => {
      let cur = 0;
      notes.forEach(([m, d, v]) => { ev.push({ t: (bar * def.bpb + cur) * beat, midi: m, dur: d * beat, vel: v == null ? 1 : v, bass: false }); cur += d; });
    });
    def.chords.forEach((name, bar) => {
      const chord = CH[name];
      def.arp.forEach(([b, ti, v, d]) => ev.push({ t: (bar * def.bpb + b) * beat, midi: chord[ti], dur: d * beat, vel: v, bass: true }));
    });
    ev.sort((a, b) => a.t - b.t);
    return { events: ev, length: def.bars * def.bpb * beat + 0.25, bpm: def.bpm };
  }

  const G5 = 79, A5 = 81, B5 = 83, C6 = 84, D6 = 86, E6 = 88, F6 = 89, E5 = 76, F5 = 77, C5 = 72, D5 = 74;
  const TRACK_DEFS = {
    'silent-night': {
      title: 'Silent Night · 平安夜', bpm: 84, bpb: 3, bars: 16,
      arp: [[0, 0, 0.36, 2.4], [1, 1, 0.26, 1.5], [2, 2, 0.24, 1.3], [2.5, 3, 0.17, 0.8]],
      chords: ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C'],
      melody: [
        [[G5, 1.5], [A5, 0.5], [G5, 1]], [[E5, 2.85]], [[G5, 1.5], [A5, 0.5], [G5, 1]], [[E5, 2.85]],
        [[D6, 1.5], [D6, 0.5], [B5, 1]], [[C6, 2.85]], [[C6, 1.5], [C6, 0.5], [G5, 1]], [[A5, 2], [A5, 1]],
        [[A5, 1.5], [A5, 0.5], [C6, 1]], [[B5, 1.5], [A5, 0.5], [G5, 1]], [[A5, 1.5], [A5, 0.5], [C6, 1]], [[B5, 1.5], [A5, 0.5], [G5, 1]],
        [[D6, 1.5], [D6, 0.5], [F6, 1]], [[B5, 1], [C6, 2]], [[C6, 1.5], [C6, 0.5], [G5, 1]], [[C6, 2.85]]
      ]
    },
    'jingle-bells': {
      title: 'Jingle Bells · 铃儿响叮当', bpm: 112, bpb: 4, bars: 17,
      arp: [[0, 0, 0.34, 2.0], [1, 1, 0.25, 1.2], [2, 2, 0.25, 1.2], [3, 1, 0.20, 1.0]],
      chords: ['C', 'C', 'C', 'C', 'F', 'C', 'C', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'G', 'C'],
      melody: [
        [[E5, 1], [E5, 1], [E5, 2]], [[E5, 1], [E5, 1], [E5, 2]], [[E5, 1], [G5, 1], [C5, 1], [D5, 1]], [[E5, 3.5]],
        [[F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5]], [[F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5]], [[E5, 1], [D5, 1], [D5, 1], [E5, 1]], [[D5, 2], [G5, 2]],
        [[E5, 1], [E5, 1], [E5, 2]], [[E5, 1], [E5, 1], [E5, 2]], [[E5, 1], [G5, 1], [C5, 1], [D5, 1]], [[E5, 3.5]],
        [[F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5]], [[F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5]], [[E5, 1], [D5, 1], [D5, 1], [E5, 1]], [[D5, 2], [G5, 1], [G5, 1]], [[C6, 3]]
      ]
    },
    'we-wish': {
      title: 'We Wish You a Merry Christmas', bpm: 100, bpb: 3, bars: 16,
      arp: [[0, 0, 0.34, 2.2], [1, 1, 0.26, 1.4], [2, 2, 0.24, 1.3], [2.5, 3, 0.16, 0.8]],
      chords: ['C', 'F', 'C', 'C', 'C', 'F', 'C', 'G', 'C', 'F', 'C', 'C', 'C', 'F', 'C', 'F'],
      melody: [
        [[C5, 1], [C5, 0.5], [D5, 0.5], [C5, 1]], [[F5, 1], [E5, 2]], [[C5, 1], [C5, 0.5], [D5, 0.5], [C5, 1]], [[G5, 1], [F5, 2]],
        [[C5, 1], [C5, 1], [C6, 1]], [[A5, 1], [F5, 1], [D5, 1]], [[C5, 1], [C5, 1], [C6, 1]], [[A5, 1], [F5, 1], [D5, 1]],
        [[C5, 1], [C5, 0.5], [D5, 0.5], [C5, 1]], [[F5, 1], [E5, 2]], [[C5, 1], [C5, 0.5], [D5, 0.5], [C5, 1]], [[G5, 1], [F5, 2]],
        [[C5, 1], [C5, 1], [C6, 1]], [[A5, 1], [F5, 1], [D5, 1]], [[C5, 1], [C5, 1], [C6, 1]], [[A5, 1], [G5, 1], [F5, 1]]
      ]
    }
  };
  const TRACKS = {};
  Object.keys(TRACK_DEFS).forEach(k => { TRACKS[k] = buildTrack(TRACK_DEFS[k]); TRACKS[k].title = TRACK_DEFS[k].title; });

  class MusicBox {
    constructor() {
      this.ctx = null; this.ready = false; this.track = 'silent-night'; this.playing = false; this.muted = false;
      this.timer = null; this.idx = 0; this.loopStart = 0; this.volume = 0.88; this.musicLevel = 1;
    }
    ensure() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = 0.0001; this.master.connect(ctx.destination);
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.25;
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.56; this.musicBus.connect(comp);
      this.fxBus = ctx.createGain(); this.fxBus.gain.value = 0.86; this.fxBus.connect(comp);
      comp.connect(this.master);
      const conv = ctx.createConvolver(); conv.buffer = this._makeImpulse(2.8, 2.2);
      const wet = ctx.createGain(); wet.gain.value = 0.5; conv.connect(wet); wet.connect(comp);
      this.reverbIn = ctx.createGain(); this.reverbIn.gain.value = 0.5; this.reverbIn.connect(conv);
      const nb = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate); const nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb; this.ready = true;
    }
    _makeImpulse(dur, decay) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (1 - Math.exp(-t * 60)); } }
      return buf;
    }
    async unlock() {
      this.ensure();
      if (this.ctx.state === 'suspended') { try { await this.ctx.resume(); } catch (e) { /* ignore */ } }
      this._rampMaster(this.muted ? 0.0001 : this.volume, 0.5);
    }
    _rampMaster(v, t) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(Math.max(0.0001, v), now + t);
    }
    setMuted(m) { this.muted = !!m; if (!this.ctx) return; this._rampMaster(this.muted ? 0.0001 : this.volume, 0.25); }
    setTrack(id) {
      if (!TRACKS[id]) return;
      this.track = id;
      if (this.playing) { clearInterval(this.timer); this.idx = 0; this.loopStart = this.ctx.currentTime + 0.15; this.timer = setInterval(() => this._tick(), 100); this._tick(); }
    }
    start(trackId) {
      this.ensure(); if (trackId) this.track = trackId;
      if (this.playing) return;
      this.playing = true; this.idx = 0; this.loopStart = this.ctx.currentTime + 0.18;
      this.timer = setInterval(() => this._tick(), 100); this._tick();
    }
    stop() { this.playing = false; if (this.timer) clearInterval(this.timer); this.timer = null; }
    _tick() {
      if (!this.playing || !this.ctx) return;
      const now = this.ctx.currentTime, tr = TRACKS[this.track];
      let guard = 0;
      while (guard++ < 80) {
        const ev = tr.events[this.idx], t = this.loopStart + ev.t;
        if (t > now + 0.85) break;
        this.note(Math.max(t, now + 0.02), ev.midi, ev.dur, ev.vel, ev.bass);
        this.idx++;
        if (this.idx >= tr.events.length) { this.idx = 0; this.loopStart += tr.length; }
      }
    }
    note(time, midi, dur, vel, bass, bus) {
      const ctx = this.ctx; if (!ctx) return;
      vel = vel == null ? 1 : vel;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const parts = bass ? [[1, 1, 0.62], [2, 0.22, 0.32], [3, 0.07, 0.2]] : [[1, 1, 0.44], [2.0, 0.30, 0.26], [4.01, 0.13, 0.12], [6.03, 0.055, 0.07]];
      const peak = (bass ? 0.105 : 0.165) * vel;
      const dest = bus || this.musicBus;
      for (const [ratio, amp, tau] of parts) {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio;
        if (!bass && ratio === 1) o.detune.value = 3;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * amp), time + 0.005);
        g.gain.setTargetAtTime(0.00001, time + 0.005, tau);
        o.connect(g); g.connect(dest); g.connect(this.reverbIn);
        o.start(time); o.stop(time + tau * 7 + 0.5);
      }
    }
    _noise(time, dur, f0, f1, peak, q, bus, send) {
      const ctx = this.ctx; if (!ctx) return;
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || 0.9;
      bp.frequency.setValueAtTime(Math.max(20, f0), time);
      bp.frequency.exponentialRampToValueAtTime(Math.max(20, f1), time + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), time + dur * 0.18);
      g.gain.exponentialRampToValueAtTime(0.0006, time + dur);
      src.connect(bp); bp.connect(g); g.connect(bus || this.fxBus);
      if (send !== 0) { const s = ctx.createGain(); s.gain.value = send == null ? 0.5 : send; g.connect(s); s.connect(this.reverbIn); }
      src.start(time, Math.random() * 0.3, dur + 0.05);
    }
    /* ---------- firework foley ---------- */
    sfxLaunch() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(360, t); o.frequency.exponentialRampToValueAtTime(1250, t + 0.55);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.6);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.65);
      this._noise(t, 0.55, 700, 1800, 0.05, 1.6, this.fxBus, 0.25);
    }
    _crackle(t, dur, level, count) {
      for (let i = 0; i < count; i++) {
        const tt = t + Math.random() * dur, f = 2400 + Math.random() * 3600;
        this._noise(tt, 0.03 + Math.random() * 0.035, f, f * 0.75, level * (0.35 + Math.random() * 0.8), 4.2, this.fxBus, 0.2);
      }
    }
    sfxBurst(power, soft) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02, k = (soft ? 0.42 : 1) * (power || 1);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.34);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * k, t + 0.014); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.5);
      o.connect(g); g.connect(this.fxBus); g.connect(this.reverbIn); o.start(t); o.stop(t + 0.55);
      this._noise(t, 0.7, 1100, 170, 0.46 * k, 0.7, this.fxBus, 0.7);
      this._crackle(t + 0.2 + Math.random() * 0.15, 0.9, 0.14 * k, Math.round(12 + 6 * k));
      if (!soft) { const self = this, delay = 620 + Math.random() * 500; setTimeout(() => { if (self.ctx) self._crackle(self.ctx.currentTime + 0.03, 0.75, 0.085 * k, 9); }, delay); }
    }
    sfxCrackle(level) { if (!this.ctx) return; this._crackle(this.ctx.currentTime + 0.02, 0.3, 0.07 * (level || 1), 6); }
    /* ---------- gift & sleigh foley ---------- */
    sfxGift() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02;
      this._noise(t, 0.5, 520, 2300, 0.3, 0.8, this.fxBus, 0.35);
      this._noise(t + 0.16, 0.42, 2200, 900, 0.2, 0.9, this.fxBus, 0.35);
      [84, 88, 91, 96, 100].forEach((m, i) => this.note(t + 0.3 + i * 0.075, m, 1, 0.82 - i * 0.06, false, this.fxBus));
      this._crackle(t + 0.42, 0.5, 0.05, 8);
    }
    sfxGiftClose() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      this._noise(t, 0.28, 1600, 700, 0.13, 0.9, this.fxBus, 0.3);
      this.note(t + 0.03, 84, 0.5, 0.4, false, this.fxBus); this.note(t + 0.11, 79, 0.6, 0.35, false, this.fxBus);
    }
    sfxHover() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(1760, t); o.frequency.exponentialRampToValueAtTime(2300, t + 0.06);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0003, t + 0.11);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.13);
    }
    sfxSleigh() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.05;
      for (let i = 0; i < 26; i++) {
        const tt = t + i * 0.07 + Math.random() * 0.03, f = 2700 + Math.random() * 1900;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        const peak = (i % 2 ? 0.028 : 0.045) * (1 - i / 40);
        g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(peak, tt + 0.006); g.gain.exponentialRampToValueAtTime(0.0003, tt + 0.16);
        o.connect(g); g.connect(this.fxBus); g.connect(this.reverbIn); o.start(tt); o.stop(tt + 0.2);
      }
    }
    sfxStar() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.09, m, 1.2, 0.55, false, this.fxBus));
    }
    /* ---------- playful interactive & glass-shatter foley ---------- */
    sfxStringSnap() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(640, t);
      o.frequency.exponentialRampToValueAtTime(1280, t + 0.075);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.18);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.2);
      this._noise(t, 0.05, 2200, 900, 0.12, 2.2, this.fxBus, 0.15);
    }
    sfxRollBounce(strength) {
      if (!this.ctx) return;
      const k = Math.max(0.25, Math.min(1, strength == null ? 0.7 : strength));
      const t = this.ctx.currentTime + 0.004;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const base = 240 + Math.random() * 140;
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 2.15, t + 0.065);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14 * k, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.15);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.17);
    }
    sfxNaiwaSqueak() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      [0, 0.11].forEach((off, idx) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine';
        const f0 = idx ? 660 : 520;
        o.frequency.setValueAtTime(f0, t + off);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.75, t + off + 0.055);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.25, t + off + 0.105);
        g.gain.setValueAtTime(0.0001, t + off);
        g.gain.linearRampToValueAtTime(0.16, t + off + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0004, t + off + 0.115);
        o.connect(g); g.connect(this.fxBus); o.start(t + off); o.stop(t + off + 0.13);
      });
    }
    sfxRudolphBell() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      for (let i = 0; i < 8; i++) {
        const tt = t + i * 0.045, f = 3100 + Math.random() * 1800;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.06, tt + 0.005); g.gain.exponentialRampToValueAtTime(0.0003, tt + 0.16);
        o.connect(g); g.connect(this.fxBus); g.connect(this.reverbIn); o.start(tt); o.stop(tt + 0.19);
      }
      this.note(t + 0.04, 88, 0.7, 0.45, false, this.fxBus);
      this.note(t + 0.12, 95, 0.8, 0.48, false, this.fxBus);
    }
    sfxTreePulse() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      [79, 84, 88, 91, 96, 100, 103].forEach((m, i) => this.note(t + i * 0.055, m, 1.1, 0.58 - i * 0.03, false, this.fxBus));
    }
    sfxWhoosh() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      this._noise(t, 0.95, 240, 1850, 0.34, 1.2, this.fxBus, 0.4);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(640, t + 0.88);
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(420, t); lp.frequency.exponentialRampToValueAtTime(2200, t + 0.88);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.065, t + 0.55); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.95);
      o.connect(lp); lp.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.98);
    }
    sfxGlassShatter() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.008;
      // 1. Heavy comedic impact thud + sharp glass fracture crack
      const thud = this.ctx.createOscillator(), tg = this.ctx.createGain();
      thud.type = 'sine'; thud.frequency.setValueAtTime(135, t); thud.frequency.exponentialRampToValueAtTime(36, t + 0.24);
      tg.gain.setValueAtTime(0.0001, t); tg.gain.linearRampToValueAtTime(0.68, t + 0.01); tg.gain.exponentialRampToValueAtTime(0.0006, t + 0.34);
      thud.connect(tg); tg.connect(this.fxBus); tg.connect(this.reverbIn); thud.start(t); thud.stop(t + 0.38);

      // 2. Sharp crisp glass-snap noise bursts (primary smash + trailing crunch)
      this._noise(t, 0.14, 3800, 1600, 0.65, 0.9, this.fxBus, 0.55);
      this._noise(t + 0.02, 0.26, 6200, 2400, 0.42, 1.3, this.fxBus, 0.65);
      this._noise(t + 0.08, 0.52, 4800, 1800, 0.22, 1.8, this.fxBus, 0.7);

      // 3. 38 cascading crystalline glass-shard resonator pings (realistic glass tinkle!)
      for (let i = 0; i < 38; i++) {
        const isEarly = i < 16;
        const tt = t + (isEarly ? Math.random() * 0.14 : 0.12 + Math.pow(Math.random(), 1.4) * 1.05);
        const f = 2200 + Math.random() * 6800;
        const dur = 0.045 + Math.random() * 0.16;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i % 3 === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, tt);
        o.frequency.exponentialRampToValueAtTime(f * (0.94 + Math.random() * 0.04), tt + dur);
        const amp = (isEarly ? 0.095 : 0.055) * (0.45 + Math.random() * 0.65);
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime(amp, tt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0003, tt + dur);
        o.connect(g); g.connect(this.fxBus); g.connect(this.reverbIn);
        o.start(tt); o.stop(tt + dur + 0.03);
      }
    }
  }

  window.StarryAudio = { MusicBox, TRACKS };
})();
