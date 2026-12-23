/* ============================================================
 *  Starry Christmas · audio.js  (v2 — pure noise-free Christmas instrumental)
 *  Unified warm celesta/felt-piano Christmas music with zero static/hiss,
 *  smooth music ducking during soft atmospheric fireworks, and playful SFX.
 * ============================================================ */
(function () {
  'use strict';

  const CH = {
    C:  [48, 55, 60, 64],
    F:  [41, 48, 53, 57],
    G:  [43, 50, 55, 59],
    Am: [45, 52, 57, 60],
    Dm: [50, 57, 62, 65]
  };

  function buildTrack(def) {
    const beat = 60 / def.bpm, ev = [];
    def.melody.forEach((notes, bar) => {
      let cur = 0;
      notes.forEach(([m, d, v]) => {
        ev.push({ t: (bar * def.bpb + cur) * beat, midi: m, dur: d * beat, vel: v == null ? 1 : v, bass: false });
        cur += d;
      });
    });
    def.chords.forEach((name, bar) => {
      const chord = CH[name] || CH.C;
      def.arp.forEach(([b, ti, v, d]) => {
        ev.push({ t: (bar * def.bpb + b) * beat, midi: chord[ti], dur: d * beat, vel: v, bass: true });
      });
    });
    ev.sort((a, b) => a.t - b.t);
    return { events: ev, length: def.bars * def.bpb * beat + 0.35, bpm: def.bpm };
  }

  const G5 = 79, A5 = 81, B5 = 83, C6 = 84, D6 = 86, E6 = 88, F6 = 89, E5 = 76, F5 = 77, C5 = 72, D5 = 74;
  // Unified pure Christmas instrumental arrangement (Silent Night · warm felt piano & celesta)
  const UNIFIED_DEF = {
    title: '圣诞纯音乐 · Silent Night',
    bpm: 78, bpb: 3, bars: 16,
    arp: [[0, 0, 0.34, 2.6], [1, 1, 0.24, 1.8], [2, 2, 0.22, 1.5], [2.5, 3, 0.16, 1.1]],
    chords: ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C'],
    melody: [
      [[G5, 1.5], [A5, 0.5], [G5, 1]], [[E5, 2.85]], [[G5, 1.5], [A5, 0.5], [G5, 1]], [[E5, 2.85]],
      [[D6, 1.5], [D6, 0.5], [B5, 1]], [[C6, 2.85]], [[C6, 1.5], [C6, 0.5], [G5, 1]], [[A5, 2], [A5, 1]],
      [[A5, 1.5], [A5, 0.5], [C6, 1]], [[B5, 1.5], [A5, 0.5], [G5, 1]], [[A5, 1.5], [A5, 0.5], [C6, 1]], [[B5, 1.5], [A5, 0.5], [G5, 1]],
      [[D6, 1.5], [D6, 0.5], [F6, 1]], [[B5, 1], [C6, 2]], [[C6, 1.5], [C6, 0.5], [G5, 1]], [[C6, 2.85]]
    ]
  };
  const UNIFIED_TRACK = buildTrack(UNIFIED_DEF);
  UNIFIED_TRACK.title = UNIFIED_DEF.title;
  const TRACKS = { 'silent-night': UNIFIED_TRACK };

  class MusicBox {
    constructor() {
      this.ctx = null; this.ready = false; this.track = 'silent-night'; this.playing = false; this.muted = false;
      this.timer = null; this.idx = 0; this.loopStart = 0; this.volume = 0.85;
      this._lastBurstAt = 0; this._lastLaunchAt = 0;
    }
    ensure() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = 0.0001; this.master.connect(ctx.destination);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 20; comp.ratio.value = 2.6; comp.attack.value = 0.012; comp.release.value = 0.30;
      comp.connect(this.master);

      // Pure noise-free Music Bus: warm 2600 Hz low-pass filter + gentle sidechain ducking node!
      this.musicLP = ctx.createBiquadFilter();
      this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 2600; this.musicLP.Q.value = 0.5;
      this.musicDuck = ctx.createGain(); this.musicDuck.gain.value = 1.0;
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.62;
      this.musicBus.connect(this.musicLP);
      this.musicLP.connect(this.musicDuck);
      this.musicDuck.connect(comp);

      // Silky low-passed reverb ONLY with smooth filtered decay (zero high-frequency hiss!)
      const conv = ctx.createConvolver(); conv.buffer = this._makeWarmImpulse(2.2, 2.8);
      const revLP = ctx.createBiquadFilter(); revLP.type = 'lowpass'; revLP.frequency.value = 1900;
      const wet = ctx.createGain(); wet.gain.value = 0.28;
      this.reverbIn = ctx.createGain(); this.reverbIn.gain.value = 0.32;
      this.reverbIn.connect(conv); conv.connect(revLP); revLP.connect(wet); wet.connect(this.musicDuck);

      // Separate clean FX Bus + dedicated outdoor open-sky firework echo (never muddies music!)
      this.fxBus = ctx.createGain(); this.fxBus.gain.value = 0.78;
      this.fxBus.connect(comp);

      const skyConv = ctx.createConvolver(); skyConv.buffer = this._makeOutdoorImpulse(2.6, 2.3);
      const skyLP = ctx.createBiquadFilter(); skyLP.type = 'lowpass'; skyLP.frequency.value = 950;
      const skyWet = ctx.createGain(); skyWet.gain.value = 0.42;
      this.skyReverb = ctx.createGain(); this.skyReverb.gain.value = 0.55;
      this.skyReverb.connect(skyConv); skyConv.connect(skyLP); skyLP.connect(skyWet); skyWet.connect(comp);

      // Clean white/pink/brown noise buffers for lifelike multi-layered firework acoustics
      const len = Math.floor(ctx.sampleRate * 2.0);
      const nb = ctx.createBuffer(1, len, ctx.sampleRate);
      const nd = nb.getChannelData(0);
      const bb = ctx.createBuffer(1, len, ctx.sampleRate);
      const bd = bb.getChannelData(0);
      let lp = 0, br = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        lp += (w - lp) * 0.48;
        nd[i] = lp * 1.4;
        // Deep smooth brownian rumble for natural open-sky thunder/boom tail
        br = (br + 0.06 * w) / 1.06;
        bd[i] = Math.max(-1, Math.min(1, br * 3.4));
      }
      this.noiseBuf = nb;
      this.brownBuf = bb;
      this.ready = true;
    }

    /* Warm distant outdoor sky-echo impulse (simulates aerial shell booming across open night air) */
    _makeOutdoorImpulse(dur, decay) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let y = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          // Early air-reflection delay (~45ms) + smooth rolling distant decay
          const env = t < 0.025 ? (t / 0.025) * 0.35 : Math.pow(1 - t, decay) * (0.85 + 0.15 * Math.sin(t * 28 + ch * 1.7));
          y += ((Math.random() * 2 - 1) * env - y) * 0.14;
          d[i] = y * 2.4;
        }
      }
      return buf;
    }

    /* Velvet-warm low-passed stereo impulse (completely eliminates white-noise static!) */
    _makeWarmImpulse(dur, decay) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let y1 = 0, y2 = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          const raw = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (1 - Math.exp(-t * 45));
          // Two-pole warm low-pass smoothing removes ALL grainy high-frequency hiss
          y1 += (raw - y1) * 0.16;
          y2 += (y1 - y2) * 0.16;
          d[i] = y2 * 2.2;
        }
      }
      return buf;
    }

    /* Smoothly dip background music briefly when fireworks bloom so the mix stays crystal-clear */
    _duckMusic(level, holdSec) {
      if (!this.ctx || !this.musicDuck) return;
      const now = this.ctx.currentTime;
      const g = this.musicDuck.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.45, g.value), now);
      g.linearRampToValueAtTime(level, now + 0.045);
      g.setTargetAtTime(1.0, now + (holdSec || 0.25), 0.34);
    }

    async unlock() {
      this.ensure();
      if (this.ctx.state === 'suspended') { try { await this.ctx.resume(); } catch (e) { /* ignore */ } }
      this._rampMaster(this.muted ? 0.0001 : this.volume, 0.55);
    }
    _rampMaster(v, t) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(Math.max(0.0001, v), now + t);
    }
    setMuted(m) { this.muted = !!m; if (!this.ctx) return; this._rampMaster(this.muted ? 0.0001 : this.volume, 0.25); }
    setTrack() {
      this.track = 'silent-night';
      if (this.playing) { clearInterval(this.timer); this.idx = 0; this.loopStart = this.ctx.currentTime + 0.15; this.timer = setInterval(() => this._tick(), 100); this._tick(); }
    }
    start() {
      this.ensure(); this.track = 'silent-night';
      if (this.playing) return;
      this.playing = true; this.idx = 0; this.loopStart = this.ctx.currentTime + 0.18;
      this.timer = setInterval(() => this._tick(), 100); this._tick();
    }
    stop() { this.playing = false; if (this.timer) clearInterval(this.timer); this.timer = null; }

    _tick() {
      if (!this.playing || !this.ctx) return;
      const now = this.ctx.currentTime, tr = UNIFIED_TRACK;
      let guard = 0;
      while (guard++ < 80) {
        const ev = tr.events[this.idx], t = this.loopStart + ev.t;
        if (t > now + 0.85) break;
        this.note(Math.max(t, now + 0.02), ev.midi, ev.dur, ev.vel, ev.bass);
        this.idx++;
        if (this.idx >= tr.events.length) { this.idx = 0; this.loopStart += tr.length; }
      }
    }

    /* Warm, pure, click-free felt-piano & celesta voice (zero metallic buzz / zero static) */
    note(time, midi, dur, vel, bass, bus) {
      const ctx = this.ctx; if (!ctx) return;
      vel = vel == null ? 1 : vel;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      // Pure warm harmonic recipe: fundamental + gentle octave (NO harsh 4x/6x clang!)
      const parts = bass
        ? [[1, 1.0, 0.72], [2, 0.14, 0.34]]
        : [[1, 1.0, 0.56], [2, 0.18, 0.28], [3, 0.035, 0.12]];
      const peak = (bass ? 0.10 : 0.145) * vel;
      const dest = bus || this.musicBus;
      const atk = bass ? 0.022 : 0.014;
      for (const [ratio, amp, tau] of parts) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * ratio;
        const g = ctx.createGain();
        const stopAt = time + atk + tau * 6.5 + 0.15;
        g.gain.setValueAtTime(0.00001, time);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * amp), time + atk);
        g.gain.setTargetAtTime(0.00001, time + atk, tau);
        g.gain.setValueAtTime(0.00001, stopAt - 0.02);
        o.connect(g); g.connect(dest);
        if (!bus) g.connect(this.reverbIn);
        o.start(time); o.stop(stopAt);
      }
    }

    _noise(time, dur, f0, f1, peak, q, bus) {
      const ctx = this.ctx; if (!ctx) return;
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || 1.0;
      bp.frequency.setValueAtTime(Math.max(20, f0), time);
      bp.frequency.exponentialRampToValueAtTime(Math.max(20, f1), time + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), time + Math.min(0.04, dur * 0.22));
      g.gain.exponentialRampToValueAtTime(0.0004, time + dur);
      src.connect(bp); bp.connect(g); g.connect(bus || this.fxBus);
      src.start(time, Math.random() * 0.25, dur + 0.04);
    }

    _panDest(panVal) {
      if (!this.ctx || typeof this.ctx.createStereoPanner !== 'function') return this.fxBus;
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.75, Math.min(0.75, panVal || 0));
      p.connect(this.fxBus);
      return p;
    }

    /* ---------- realistic multi-stage aerial firework foley (stereo + shell-typed + music-friendly) ---------- */
    sfxLaunch(pan) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this._lastLaunchAt < 0.14) return;
      this._lastLaunchAt = now;
      const t = now + 0.008;
      const out = this._panDest(pan);
      // 1. Authentic muffled mortar lift "thoomp" (subtle low air-cannon kick)
      const th = this.ctx.createOscillator(), tg = this.ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(102, t);
      th.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.linearRampToValueAtTime(0.14, t + 0.012);
      tg.gain.exponentialRampToValueAtTime(0.0004, t + 0.14);
      th.connect(tg); tg.connect(out); th.start(t); th.stop(t + 0.16);
      // 2. Soft airy rising shell trail (filtered silk rush, zero harsh whistle)
      this._noise(t + 0.02, 0.46, 520, 1280, 0.038, 1.9, out);
    }

    /* Realistic organic dragon-egg / star-sparkle crackle cluster */
    _crackle(t, dur, level, count, pan) {
      const ctx = this.ctx; if (!ctx) return;
      const out = this._panDest(pan);
      for (let i = 0; i < count; i++) {
        // Cluster timings naturally like real cascading sparks (more near start, tapering tail)
        const u = Math.pow(Math.random(), 1.25);
        const tt = t + u * dur;
        const f = 1900 + Math.random() * 3400;
        const popDur = 0.014 + Math.random() * 0.022;
        const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 3.2 + Math.random() * 2.8;
        const g = ctx.createGain();
        const pk = level * (0.4 + Math.random() * 0.85) * (1 - u * 0.45);
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, pk), tt + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0003, tt + popDur);
        src.connect(bp); bp.connect(g); g.connect(out);
        if (this.skyReverb) { const rs = ctx.createGain(); rs.gain.value = 0.25; g.connect(rs); rs.connect(this.skyReverb); }
        src.start(tt, Math.random() * 0.8, popDur + 0.02);
      }
    }

    sfxBurst(power, soft, info) {
      if (!this.ctx) return;
      const ctx = this.ctx, now = ctx.currentTime;
      if (now - this._lastBurstAt < 0.14) return;
      this._lastBurstAt = now;
      info = info || {};
      const type = info.type || 'chrys';
      const pan = info.pan || 0;
      const isDeep = type === 'kamuro' || type === 'willow' || type === 'palm';
      const isSparkle = type === 'strobe' || type === 'snowflake' || type === 'heart' || type === 'star';

      // Smoothly duck background music just enough so the boom feels spacious and never chaotic
      this._duckMusic(isDeep ? 0.66 : 0.72, isDeep ? 0.38 : 0.26);

      const t = now + 0.012;
      const k = (soft ? 0.42 : 0.88) * (power || 1);
      const out = this._panDest(pan);

      // ---- Layer 1: Crisp Concussive Shell Break ("PA!" — tight atmospheric transient) ----
      const snap = ctx.createOscillator(), sg = ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(isDeep ? 145 : 195, t);
      snap.frequency.exponentialRampToValueAtTime(46, t + 0.055);
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.linearRampToValueAtTime(0.32 * k, t + 0.004);
      sg.gain.exponentialRampToValueAtTime(0.0004, t + 0.075);
      snap.connect(sg); sg.connect(out); snap.start(t); snap.stop(t + 0.09);

      // Sharp pressurized air-crack burst (gives authentic "bang" clarity!)
      const crackSrc = ctx.createBufferSource(); crackSrc.buffer = this.noiseBuf;
      const crackBP = ctx.createBiquadFilter(); crackBP.type = 'bandpass';
      crackBP.frequency.setValueAtTime(isSparkle ? 1850 : 1250, t);
      crackBP.frequency.exponentialRampToValueAtTime(280, t + 0.09);
      crackBP.Q.value = 0.8;
      const crackG = ctx.createGain();
      crackG.gain.setValueAtTime(0.0001, t);
      crackG.gain.linearRampToValueAtTime(0.42 * k, t + 0.004);
      crackG.gain.exponentialRampToValueAtTime(0.0004, t + 0.11);
      crackSrc.connect(crackBP); crackBP.connect(crackG); crackG.connect(out);
      if (this.skyReverb) crackG.connect(this.skyReverb);
      crackSrc.start(t, Math.random() * 0.5, 0.14);

      // ---- Layer 2: Deep Chest-Resonant Aerial Boom + Open-Sky Rolling Thunder Tail ----
      const sub = ctx.createOscillator(), subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(isDeep ? 64 : 74, t);
      sub.frequency.exponentialRampToValueAtTime(27, t + (isDeep ? 0.44 : 0.32));
      subG.gain.setValueAtTime(0.0001, t);
      subG.gain.linearRampToValueAtTime((isDeep ? 0.44 : 0.34) * k, t + 0.014);
      subG.gain.exponentialRampToValueAtTime(0.0004, t + (isDeep ? 0.54 : 0.40));
      sub.connect(subG); subG.connect(out); sub.start(t); sub.stop(t + 0.58);

      // Rolling open-sky brown-noise boom body (sounds like real outdoor aerial echo!)
      const rSrc = ctx.createBufferSource(); rSrc.buffer = this.brownBuf;
      const rLP = ctx.createBiquadFilter(); rLP.type = 'lowpass';
      rLP.frequency.setValueAtTime(isDeep ? 460 : 380, t);
      rLP.frequency.exponentialRampToValueAtTime(75, t + (isDeep ? 1.35 : 0.95));
      const rG = ctx.createGain();
      rG.gain.setValueAtTime(0.0001, t);
      rG.gain.linearRampToValueAtTime((isDeep ? 0.48 : 0.36) * k, t + 0.025);
      rG.gain.exponentialRampToValueAtTime(0.0005, t + (isDeep ? 1.42 : 1.02));
      rSrc.connect(rLP); rLP.connect(rG); rG.connect(out);
      if (this.skyReverb) rG.connect(this.skyReverb);
      rSrc.start(t, Math.random() * 0.4, 1.5);

      // ---- Layer 3: Velvety Star-Spread Air Shimmer ("Shhhh..." as stars fan out) ----
      const spreadDur = isDeep ? 0.85 : 0.52;
      const spSrc = ctx.createBufferSource(); spSrc.buffer = this.noiseBuf;
      const spBP = ctx.createBiquadFilter(); spBP.type = 'bandpass';
      spBP.frequency.setValueAtTime(2400, t + 0.02);
      spBP.frequency.exponentialRampToValueAtTime(680, t + spreadDur);
      spBP.Q.value = 1.1;
      const spG = ctx.createGain();
      spG.gain.setValueAtTime(0.0001, t + 0.015);
      spG.gain.linearRampToValueAtTime(0.11 * k, t + 0.075);
      spG.gain.exponentialRampToValueAtTime(0.0003, t + spreadDur);
      spSrc.connect(spBP); spBP.connect(spG); spG.connect(out);
      spSrc.start(t + 0.015, Math.random() * 0.6, spreadDur + 0.05);

      // ---- Layer 4: Authentic Delayed Burning-Star Crackle & Sizzle Tail ----
      if (!soft) {
        const crCount = isDeep ? 18 : (isSparkle ? 20 : 12);
        const crDur = isDeep ? 1.15 : (isSparkle ? 1.05 : 0.78);
        const crDelay = isDeep ? 0.28 : 0.22;
        const crLevel = (isSparkle ? 0.082 : (isDeep ? 0.072 : 0.058)) * k;
        this._crackle(t + crDelay, crDur, crLevel, crCount, pan);
      }
    }
    sfxCrackle(level, pan) {
      if (!this.ctx) return;
      // Crisp secondary split pop for crossettes!
      const t = this.ctx.currentTime + 0.006;
      const out = this._panDest(pan || 0);
      this._noise(t, 0.065, 2400, 720, 0.14 * (level || 1), 1.8, out);
      this._crackle(t + 0.04, 0.34, 0.052 * (level || 1), 7, pan || 0);
    }

    /* ---------- gentle UI & gift opening chimes ---------- */
    sfxGift() {
      if (!this.ctx) return;
      this._duckMusic(0.72, 0.35);
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.08, m, 0.9, 0.62 - i * 0.05, false, this.fxBus));
    }
    sfxGiftClose() { /* intentionally silent for clean audio */ }
    sfxHover() { /* intentionally subtle/silent */ }
    sfxSleigh() { /* intentionally silent during reindeer running & sleigh movement */ }
    sfxStar() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.09, m, 1.1, 0.48, false, this.fxBus));
    }

    /* ---------- playful interactive & glass-shatter foley ---------- */
    sfxStringSnap() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(640, t);
      o.frequency.exponentialRampToValueAtTime(1240, t + 0.07);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.15);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.17);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.19);
    }
    sfxRollBounce(strength) {
      if (!this.ctx) return;
      const k = Math.max(0.25, Math.min(1, strength == null ? 0.7 : strength));
      const t = this.ctx.currentTime + 0.004;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const base = 240 + Math.random() * 120;
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 2.05, t + 0.06);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.13);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11 * k, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.14);
      o.connect(g); g.connect(this.fxBus); o.start(t); o.stop(t + 0.16);
    }
    sfxNaiwaSqueak() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      [0, 0.11].forEach((off, idx) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine';
        const f0 = idx ? 660 : 520;
        o.frequency.setValueAtTime(f0, t + off);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.72, t + off + 0.055);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.25, t + off + 0.10);
        g.gain.setValueAtTime(0.0001, t + off);
        g.gain.linearRampToValueAtTime(0.13, t + off + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0004, t + off + 0.11);
        o.connect(g); g.connect(this.fxBus); o.start(t + off); o.stop(t + off + 0.13);
      });
    }
    sfxRudolphBell() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      this.note(t + 0.02, 88, 0.6, 0.36, false, this.fxBus);
      this.note(t + 0.10, 95, 0.7, 0.38, false, this.fxBus);
    }
    sfxTreePulse() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      [79, 84, 88, 91, 96, 100].forEach((m, i) => this.note(t + i * 0.06, m, 0.95, 0.45 - i * 0.03, false, this.fxBus));
    }
    sfxWhoosh() {
      if (!this.ctx) return;
      this._duckMusic(0.60, 0.85);
      const t = this.ctx.currentTime + 0.01;
      this._noise(t, 0.85, 220, 1550, 0.24, 1.4, this.fxBus);
    }
    sfxGlassShatter() {
      if (!this.ctx) return;
      this._duckMusic(0.45, 1.1);
      const t = this.ctx.currentTime + 0.008;
      // 1. Heavy comedic impact thud
      const thud = this.ctx.createOscillator(), tg = this.ctx.createGain();
      thud.type = 'sine'; thud.frequency.setValueAtTime(132, t); thud.frequency.exponentialRampToValueAtTime(36, t + 0.24);
      tg.gain.setValueAtTime(0.0001, t); tg.gain.linearRampToValueAtTime(0.62, t + 0.01); tg.gain.exponentialRampToValueAtTime(0.0005, t + 0.34);
      thud.connect(tg); tg.connect(this.fxBus); thud.start(t); thud.stop(t + 0.38);

      // 2. Crisp glass-fracture bursts
      this._noise(t, 0.14, 3400, 1500, 0.56, 1.0, this.fxBus);
      this._noise(t + 0.02, 0.24, 5400, 2200, 0.36, 1.4, this.fxBus);
      this._noise(t + 0.08, 0.46, 4200, 1700, 0.18, 1.9, this.fxBus);

      // 3. 36 cascading crystalline glass-shard resonator pings
      for (let i = 0; i < 36; i++) {
        const isEarly = i < 15;
        const tt = t + (isEarly ? Math.random() * 0.14 : 0.12 + Math.pow(Math.random(), 1.4) * 0.98);
        const f = 2200 + Math.random() * 6400;
        const dur = 0.045 + Math.random() * 0.15;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i % 3 === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, tt);
        o.frequency.exponentialRampToValueAtTime(f * (0.94 + Math.random() * 0.04), tt + dur);
        const amp = (isEarly ? 0.088 : 0.048) * (0.45 + Math.random() * 0.65);
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime(amp, tt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0003, tt + dur);
        o.connect(g); g.connect(this.fxBus);
        o.start(tt); o.stop(tt + dur + 0.03);
      }
    }
  }
  function ctxSafe(ctx) { return ctx.createOscillator(); }

  window.StarryAudio = { MusicBox, TRACKS };
})();
