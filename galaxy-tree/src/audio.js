/* ============================================================
 *  Starry Christmas · audio.js  (v3 — studio-clean Jingle Bells & realistic fireworks)
 *  Zero-noise pure Christmas instrumental (Jingle Bells · warm felt piano & celesta),
 *  lightweight stereo delay ambience (no heavy convolver hiss/underruns),
 *  clean multi-layer outdoor firework acoustics, and playful interactive SFX.
 * ============================================================ */
(function () {
  'use strict';

  // Rich warm chord voicings in octave 3-4 (never muddy, never shrill)
  const CH = {
    C:  [48, 55, 60, 64],
    F:  [41, 48, 53, 57],
    G:  [43, 50, 55, 59],
    G7: [43, 50, 53, 59],
    Am: [45, 52, 57, 60],
    Dm: [50, 57, 62, 65],
    D7: [50, 57, 60, 66]
  };

  function buildTrack(def) {
    const beat = 60 / def.bpm, ev = [];
    def.melody.forEach((notes, bar) => {
      let cur = 0;
      notes.forEach(([m, d, v]) => {
        if (m > 0) {
          ev.push({ t: (bar * def.bpb + cur) * beat, midi: m, dur: d * beat, vel: v == null ? 1 : v, bass: false });
        }
        cur += d;
      });
    });
    def.chords.forEach((name, bar) => {
      const chord = CH[name] || CH.C;
      const pattern = (def.barArp && def.barArp[bar]) || def.arp;
      pattern.forEach(([b, ti, v, d]) => {
        ev.push({ t: (bar * def.bpb + b) * beat, midi: chord[ti], dur: d * beat, vel: v, bass: true });
      });
    });
    ev.sort((a, b) => a.t - b.t);
    return { events: ev, length: def.bars * def.bpb * beat + 0.12, bpm: def.bpm };
  }

  // Note pitches for Jingle Bells in bright, warm C Major (G4 .. A5)
  const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81;

  // Full 32-bar festive Jingle Bells (Chorus 16 bars + Verse 16 bars)
  const JINGLE_DEF = {
    title: '圣诞纯音乐 · Jingle Bells',
    bpm: 112, bpb: 4, bars: 32,
    // Buoyant warm felt-piano oom-pah / arpeggio accompaniment
    arp: [
      [0.0, 0, 0.34, 1.35],
      [1.0, 2, 0.20, 0.78],
      [2.0, 1, 0.26, 1.20],
      [3.0, 3, 0.19, 0.78]
    ],
    chords: [
      // Chorus (bars 0-15)
      'C', 'C', 'C', 'C',   'F', 'C', 'D7', 'G',
      'C', 'C', 'C', 'C',   'F', 'C', 'G7', 'C',
      // Verse: "Dashing through the snow..." (bars 16-31)
      'C', 'C', 'C', 'F',   'Dm', 'G', 'G7', 'C',
      'C', 'C', 'C', 'F',   'Dm', 'G', 'G7', 'C'
    ],
    melody: [
      // ---- Chorus ----
      [[E5, 1, 0.96], [E5, 1, 0.92], [E5, 2, 1.00]],
      [[E5, 1, 0.96], [E5, 1, 0.92], [E5, 2, 1.00]],
      [[E5, 1, 0.98], [G5, 1, 1.04], [C5, 1.5, 0.95], [D5, 0.5, 0.88]],
      [[E5, 3.6, 1.02], [0, 0.4]],

      [[F5, 1, 0.96], [F5, 1, 0.94], [F5, 1.5, 0.98], [F5, 0.5, 0.88]],
      [[F5, 1, 0.94], [E5, 1, 0.96], [E5, 1, 0.94], [E5, 0.5, 0.88], [E5, 0.5, 0.88]],
      [[E5, 1, 0.94], [D5, 1, 0.92], [D5, 1, 0.92], [E5, 1, 0.96]],
      [[D5, 2, 0.94], [G5, 2, 1.04]],

      [[E5, 1, 0.96], [E5, 1, 0.92], [E5, 2, 1.00]],
      [[E5, 1, 0.96], [E5, 1, 0.92], [E5, 2, 1.00]],
      [[E5, 1, 0.98], [G5, 1, 1.04], [C5, 1.5, 0.95], [D5, 0.5, 0.88]],
      [[E5, 3.6, 1.02], [0, 0.4]],

      [[F5, 1, 0.96], [F5, 1, 0.94], [F5, 1.5, 0.98], [F5, 0.5, 0.88]],
      [[F5, 1, 0.94], [E5, 1, 0.96], [E5, 1, 0.94], [E5, 0.5, 0.88], [E5, 0.5, 0.88]],
      [[G5, 1, 1.02], [G5, 1, 0.98], [F5, 1, 0.94], [D5, 1, 0.92]],
      [[C5, 3.6, 1.02], [0, 0.4]],

      // ---- Verse ("Dashing through the snow...") ----
      [[G4, 1, 0.88], [E5, 1, 0.98], [D5, 1, 0.94], [C5, 1, 0.92]],
      [[G4, 3, 0.90], [G4, 0.5, 0.82], [G4, 0.5, 0.84]],
      [[G4, 1, 0.88], [E5, 1, 0.98], [D5, 1, 0.94], [C5, 1, 0.92]],
      [[A4, 3.6, 0.94], [0, 0.4]],

      [[A4, 1, 0.90], [F5, 1, 1.00], [E5, 1, 0.95], [D5, 1, 0.92]],
      [[B4, 3.6, 0.94], [0, 0.4]],
      [[G5, 1, 1.02], [G5, 1, 0.98], [F5, 1, 0.95], [D5, 1, 0.92]],
      [[E5, 3.6, 0.98], [0, 0.4]],

      [[G4, 1, 0.88], [E5, 1, 0.98], [D5, 1, 0.94], [C5, 1, 0.92]],
      [[G4, 3.6, 0.90], [0, 0.4]],
      [[G4, 1, 0.88], [E5, 1, 0.98], [D5, 1, 0.94], [C5, 1, 0.92]],
      [[A4, 3, 0.94], [A4, 1, 0.90]],

      [[A4, 1, 0.92], [F5, 1, 1.00], [E5, 1, 0.96], [D5, 1, 0.94]],
      [[G5, 1, 1.00], [G5, 1, 1.00], [G5, 1, 1.02], [G5, 1, 1.02]],
      [[A5, 1, 1.06], [G5, 1, 1.00], [F5, 1, 0.96], [D5, 1, 0.94]],
      [[C5, 3.6, 1.02], [0, 0.4]]
    ]
  };

  const UNIFIED_TRACK = buildTrack(JINGLE_DEF);
  UNIFIED_TRACK.title = JINGLE_DEF.title;
  const TRACKS = { 'jingle-bells': UNIFIED_TRACK };

  function safeDisconnect(nodes) {
    for (let i = 0; i < nodes.length; i++) {
      try { if (nodes[i]) nodes[i].disconnect(); } catch (e) { /* ignore */ }
    }
  }

  class MusicBox {
    constructor() {
      this.ctx = null; this.ready = false; this.track = 'jingle-bells'; this.playing = false; this.muted = false;
      this.timer = null; this.idx = 0; this.loopStart = 0; this.volume = 0.82;
      this._lastBurstAt = 0; this._lastLaunchAt = 0;
    }

    ensure() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx = new AC();

      // Master output + soft safety limiter (prevents ANY digital clipping/crackle)
      this.master = ctx.createGain();
      this.master.gain.value = 0.0001;
      this.master.connect(ctx.destination);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 16;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.006;
      comp.release.value = 0.24;
      comp.connect(this.master);

      // ---- Pure Zero-Noise Music Bus (Felt Piano + Warm Celesta) ----
      // Gentle high-pass removes DC offset; 3400 Hz low-pass preserves sparkling bell clarity with zero hiss
      this.musicHP = ctx.createBiquadFilter();
      this.musicHP.type = 'highpass'; this.musicHP.frequency.value = 42; this.musicHP.Q.value = 0.7;
      this.musicLP = ctx.createBiquadFilter();
      this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 3400; this.musicLP.Q.value = 0.55;
      this.musicDuck = ctx.createGain(); this.musicDuck.gain.value = 1.0;
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.56;

      this.musicBus.connect(this.musicHP);
      this.musicHP.connect(this.musicLP);
      this.musicLP.connect(this.musicDuck);
      this.musicDuck.connect(comp);

      // Lightweight algorithmic stereo delay shimmer (ZERO ConvolverNode noise hiss, ZERO CPU underruns!)
      this.ambienceIn = ctx.createGain(); this.ambienceIn.gain.value = 0.20;
      const dL = ctx.createDelay(0.6); dL.delayTime.value = 0.165;
      const dR = ctx.createDelay(0.6); dR.delayTime.value = 0.235;
      const lpL = ctx.createBiquadFilter(); lpL.type = 'lowpass'; lpL.frequency.value = 2100;
      const lpR = ctx.createBiquadFilter(); lpR.type = 'lowpass'; lpR.frequency.value = 1950;
      const fbL = ctx.createGain(); fbL.gain.value = 0.24;
      const fbR = ctx.createGain(); fbR.gain.value = 0.24;
      const wetG = ctx.createGain(); wetG.gain.value = 0.34;
      const merger = ctx.createChannelMerger(2);

      this.ambienceIn.connect(dL);
      this.ambienceIn.connect(dR);
      dL.connect(lpL); lpL.connect(fbL); fbL.connect(dR); // gentle ping-pong cross-feed
      dR.connect(lpR); lpR.connect(fbR); fbR.connect(dL);
      lpL.connect(merger, 0, 0);
      lpR.connect(merger, 0, 1);
      merger.connect(wetG);
      wetG.connect(this.musicDuck);

      // ---- Dedicated Clean FX Bus + Lightweight Open-Sky Firework Echo ----
      this.fxBus = ctx.createGain(); this.fxBus.gain.value = 0.74;
      this.fxBus.connect(comp);

      // Warm distant outdoor slap/tail delay for aerial fireworks (zero convolver hiss)
      this.skyEchoIn = ctx.createGain(); this.skyEchoIn.gain.value = 0.36;
      const sd1 = ctx.createDelay(1.0); sd1.delayTime.value = 0.14;
      const sd2 = ctx.createDelay(1.0); sd2.delayTime.value = 0.29;
      const slp1 = ctx.createBiquadFilter(); slp1.type = 'lowpass'; slp1.frequency.value = 480;
      const slp2 = ctx.createBiquadFilter(); slp2.type = 'lowpass'; slp2.frequency.value = 340;
      const sfb1 = ctx.createGain(); sfb1.gain.value = 0.28;
      const sfb2 = ctx.createGain(); sfb2.gain.value = 0.24;
      const skyMerger = ctx.createChannelMerger(2);
      const skyOut = ctx.createGain(); skyOut.gain.value = 0.46;

      this.skyEchoIn.connect(sd1); this.skyEchoIn.connect(sd2);
      sd1.connect(slp1); slp1.connect(sfb1); sfb1.connect(sd2);
      sd2.connect(slp2); slp2.connect(sfb2); sfb2.connect(sd1);
      slp1.connect(skyMerger, 0, 0);
      slp2.connect(skyMerger, 0, 1);
      skyMerger.connect(skyOut);
      skyOut.connect(comp);

      // Pre-generate studio-clean true 1/f Pink Noise & Smooth Brown Noise buffers (NO harsh white static!)
      const len = Math.floor(ctx.sampleRate * 2.5);
      const pb = ctx.createBuffer(1, len, ctx.sampleRate);
      const pd = pb.getChannelData(0);
      const bb = ctx.createBuffer(1, len, ctx.sampleRate);
      const bd = bb.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        // Paul Kellet's warm, natural 1/f pink noise filter
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
        pd[i] = Math.max(-0.92, Math.min(0.92, pink));
        // Silky deep brownian noise for authentic outdoor aerial boom rumble
        br = (br + 0.045 * w) / 1.045;
        bd[i] = Math.max(-0.92, Math.min(0.92, br * 3.1));
      }
      this.pinkBuf = pb;
      this.brownBuf = bb;
      this.ready = true;
    }

    _duckMusic(level, holdSec) {
      if (!this.ctx || !this.musicDuck) return;
      const now = this.ctx.currentTime;
      const g = this.musicDuck.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.45, g.value), now);
      g.linearRampToValueAtTime(level, now + 0.04);
      g.setTargetAtTime(1.0, now + (holdSec || 0.24), 0.30);
    }

    async unlock() {
      this.ensure();
      if (this.ctx.state === 'suspended') {
        try { await this.ctx.resume(); } catch (e) { /* ignore */ }
      }
      this._rampMaster(this.muted ? 0.0001 : this.volume, 0.45);
    }

    _rampMaster(v, t) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(Math.max(0.0001, v), now + t);
    }

    setMuted(m) {
      this.muted = !!m;
      if (!this.ctx) return;
      this._rampMaster(this.muted ? 0.0001 : this.volume, 0.22);
    }

    setTrack() {
      this.track = 'jingle-bells';
      if (this.playing) {
        clearInterval(this.timer);
        this.idx = 0;
        this.loopStart = this.ctx.currentTime + 0.14;
        this.timer = setInterval(() => this._tick(), 80);
        this._tick();
      }
    }

    start() {
      this.ensure();
      this.track = 'jingle-bells';
      if (this.playing) return;
      this.playing = true;
      this.idx = 0;
      this.loopStart = this.ctx.currentTime + 0.16;
      this.timer = setInterval(() => this._tick(), 80);
      this._tick();
    }

    stop() {
      this.playing = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }

    _tick() {
      if (!this.playing || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime, tr = UNIFIED_TRACK;
      // If tab was backgrounded and loopStart fell far behind, snap cleanly forward so notes NEVER pile up in a burst!
      if (this.loopStart + tr.events[this.idx].t < now - 0.35) {
        this.loopStart = now + 0.08 - tr.events[this.idx].t;
      }
      let guard = 0;
      while (guard++ < 60) {
        const ev = tr.events[this.idx], t = this.loopStart + ev.t;
        if (t > now + 0.55) break;
        if (t >= now - 0.02) {
          this.note(Math.max(t, now + 0.015), ev.midi, ev.dur, ev.vel, ev.bass);
        }
        this.idx++;
        if (this.idx >= tr.events.length) {
          this.idx = 0;
          this.loopStart += tr.length;
        }
      }
    }

    /* Click-free, zero-noise warm felt-piano & celesta voice with finite smooth exponential-to-zero release */
    note(time, midi, dur, vel, bass, bus) {
      const ctx = this.ctx; if (!ctx) return;
      vel = vel == null ? 1 : vel;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      // Warm harmonic balance: pure fundamental + delicate octave overtone + subtle 3rd on melody
      const parts = bass
        ? [[1, 1.0, Math.min(1.65, dur * 1.15 + 0.35)], [2, 0.13, Math.min(0.85, dur * 0.65 + 0.18)]]
        : [[1, 1.0, Math.min(1.75, dur * 1.15 + 0.42)], [2, 0.22, Math.min(0.82, dur * 0.60 + 0.16)], [3, 0.045, Math.min(0.32, dur * 0.30 + 0.06)]];
      const peak = (bass ? 0.092 : 0.132) * vel;
      const dest = bus || this.musicBus;
      const atk = bass ? 0.016 : 0.011;

      for (let p = 0; p < parts.length; p++) {
        const [ratio, amp, decay] = parts[p];
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * ratio, time);
        const g = ctx.createGain();
        const peakVal = Math.max(0.0002, peak * amp);
        const endExp = time + atk + decay;
        const stopAt = endExp + 0.025;
        // Exact smooth envelope down to true 0.0 before stop() -> ZERO clicks/pops!
        g.gain.setValueAtTime(0.00001, time);
        g.gain.linearRampToValueAtTime(peakVal, time + atk);
        g.gain.exponentialRampToValueAtTime(0.00008, endExp);
        g.gain.linearRampToValueAtTime(0.0, stopAt - 0.004);
        o.connect(g);
        g.connect(dest);
        if (!bus && p === 0 && this.ambienceIn) g.connect(this.ambienceIn);
        o.onended = () => safeDisconnect([o, g]);
        o.start(time);
        o.stop(stopAt);
      }
    }

    _makePan(panVal) {
      const ctx = this.ctx;
      if (!ctx || typeof ctx.createStereoPanner !== 'function') return { node: this.fxBus, cleanup: () => {} };
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.72, Math.min(0.72, panVal || 0));
      p.connect(this.fxBus);
      return { node: p, cleanup: () => safeDisconnect([p]) };
    }

    _pinkBurst(time, dur, f0, f1, peak, q, type, dest, toEcho) {
      const ctx = this.ctx; if (!ctx || !this.pinkBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = type || 'bandpass';
      flt.Q.value = q || 0.9;
      flt.frequency.setValueAtTime(Math.max(30, f0), time);
      flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), time + dur);
      const g = ctx.createGain();
      const atk = Math.min(0.022, dur * 0.16);
      const stopAt = time + dur + 0.02;
      g.gain.setValueAtTime(0.00001, time);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), time + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      g.gain.linearRampToValueAtTime(0.0, stopAt - 0.004);
      src.connect(flt); flt.connect(g); g.connect(dest || this.fxBus);
      if (toEcho && this.skyEchoIn) g.connect(this.skyEchoIn);
      src.onended = () => safeDisconnect([src, flt, g]);
      src.start(time, Math.random() * 0.9, dur + 0.03);
    }

    /* ---------- Studio-clean, realistic outdoor aerial firework acoustics ---------- */
    sfxLaunch(pan) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this._lastLaunchAt < 0.16) return;
      this._lastLaunchAt = now;
      const t = now + 0.008;
      const panner = this._makePan(pan);
      const out = panner.node;

      // 1. Warm muffled mortar tube "thoomp"
      const th = this.ctx.createOscillator(), tg = this.ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(92, t);
      th.frequency.exponentialRampToValueAtTime(36, t + 0.10);
      tg.gain.setValueAtTime(0.00001, t);
      tg.gain.linearRampToValueAtTime(0.13, t + 0.010);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      tg.gain.linearRampToValueAtTime(0.0, t + 0.15);
      th.connect(tg); tg.connect(out);
      th.onended = () => safeDisconnect([th, tg]);
      th.start(t); th.stop(t + 0.16);

      // 2. Gentle silky rising trail (pink noise — zero harsh whistle)
      this._pinkBurst(t + 0.015, 0.42, 420, 960, 0.030, 1.15, 'bandpass', out, false);
      setTimeout(panner.cleanup, 650);
    }

    _crackle(t, dur, level, count, pan) {
      const ctx = this.ctx; if (!ctx || !this.pinkBuf) return;
      const panner = this._makePan(pan);
      const out = panner.node;
      for (let i = 0; i < count; i++) {
        const u = Math.pow(Math.random(), 1.25);
        const tt = t + u * dur;
        const f = 1550 + Math.random() * 2100;
        const popDur = 0.018 + Math.random() * 0.022;
        const src = ctx.createBufferSource(); src.buffer = this.pinkBuf;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.6 + Math.random() * 1.1;
        const g = ctx.createGain();
        const pk = level * (0.45 + Math.random() * 0.72) * (1 - u * 0.42);
        g.gain.setValueAtTime(0.00001, tt);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, pk), tt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, tt + popDur);
        g.gain.linearRampToValueAtTime(0.0, tt + popDur + 0.006);
        src.connect(bp); bp.connect(g); g.connect(out);
        src.onended = () => safeDisconnect([src, bp, g]);
        src.start(tt, Math.random() * 1.2, popDur + 0.012);
      }
      setTimeout(panner.cleanup, Math.round((dur + 0.4) * 1000));
    }

    sfxBurst(power, soft, info) {
      if (!this.ctx) return;
      const ctx = this.ctx, now = ctx.currentTime;
      if (now - this._lastBurstAt < 0.16) return;
      this._lastBurstAt = now;
      info = info || {};
      const type = info.type || 'chrys';
      const pan = info.pan || 0;
      const isDeep = type === 'kamuro' || type === 'willow' || type === 'palm';
      const isSparkle = type === 'strobe' || type === 'snowflake' || type === 'heart' || type === 'star' || type === 'naiwa' || type === 'tree' || type === 'crown' || type === 'candy';

      // Gently tuck background music just a hair so the aerial bloom feels wide & clean
      this._duckMusic(isDeep ? 0.70 : 0.76, isDeep ? 0.34 : 0.24);

      const t = now + 0.010;
      const k = (soft ? 0.42 : 0.85) * (power || 1);
      const panner = this._makePan(pan);
      const out = panner.node;

      // ---- Layer 1: Crisp Concussive Aerial Shell Break (warm punch, zero harsh hiss) ----
      const snap = ctx.createOscillator(), sg = ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(isDeep ? 132 : 168, t);
      snap.frequency.exponentialRampToValueAtTime(42, t + 0.065);
      sg.gain.setValueAtTime(0.00001, t);
      sg.gain.linearRampToValueAtTime(0.28 * k, t + 0.005);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      sg.gain.linearRampToValueAtTime(0.0, t + 0.10);
      snap.connect(sg); sg.connect(out);
      snap.onended = () => safeDisconnect([snap, sg]);
      snap.start(t); snap.stop(t + 0.11);

      // Clean low-passed pink-noise air crack (gives realistic outdoor "PA/BANG" clarity)
      this._pinkBurst(t, 0.105, isSparkle ? 1450 : 1080, 220, 0.36 * k, 0.65, 'lowpass', out, true);

      // ---- Layer 2: Deep Chest-Resonant Aerial Boom + Smooth Rolling Sky Decay ----
      const sub = ctx.createOscillator(), subG = ctx.createGain();
      sub.type = 'sine';
      const subDur = isDeep ? 0.46 : 0.34;
      sub.frequency.setValueAtTime(isDeep ? 62 : 70, t);
      sub.frequency.exponentialRampToValueAtTime(26, t + subDur);
      subG.gain.setValueAtTime(0.00001, t);
      subG.gain.linearRampToValueAtTime((isDeep ? 0.40 : 0.32) * k, t + 0.014);
      subG.gain.exponentialRampToValueAtTime(0.0001, t + subDur + 0.06);
      subG.gain.linearRampToValueAtTime(0.0, t + subDur + 0.09);
      sub.connect(subG); subG.connect(out);
      sub.onended = () => safeDisconnect([sub, subG]);
      sub.start(t); sub.stop(t + subDur + 0.10);

      // Smooth brown-noise outdoor sky roll (distant atmospheric thunder tail)
      const rDur = isDeep ? 1.18 : 0.86;
      const rSrc = ctx.createBufferSource(); rSrc.buffer = this.brownBuf;
      const rLP = ctx.createBiquadFilter(); rLP.type = 'lowpass'; rLP.Q.value = 0.6;
      rLP.frequency.setValueAtTime(isDeep ? 340 : 280, t);
      rLP.frequency.exponentialRampToValueAtTime(64, t + rDur);
      const rG = ctx.createGain();
      rG.gain.setValueAtTime(0.00001, t);
      rG.gain.linearRampToValueAtTime((isDeep ? 0.38 : 0.28) * k, t + 0.024);
      rG.gain.exponentialRampToValueAtTime(0.0001, t + rDur);
      rG.gain.linearRampToValueAtTime(0.0, t + rDur + 0.03);
      rSrc.connect(rLP); rLP.connect(rG); rG.connect(out);
      if (this.skyEchoIn) rG.connect(this.skyEchoIn);
      rSrc.onended = () => safeDisconnect([rSrc, rLP, rG]);
      rSrc.start(t, Math.random() * 0.8, rDur + 0.05);

      // ---- Layer 3: Velvety Star-Expansion Air Bloom ----
      this._pinkBurst(t + 0.018, isDeep ? 0.62 : 0.40, 1750, 520, 0.075 * k, 0.85, 'bandpass', out, false);

      // ---- Layer 4: Delicate Distant Burning-Star Crackle (crisp, sparse, zero static!) ----
      if (!soft) {
        const crCount = isDeep ? 10 : (isSparkle ? 11 : 7);
        const crDur = isDeep ? 0.92 : (isSparkle ? 0.82 : 0.62);
        const crLevel = (isSparkle ? 0.058 : (isDeep ? 0.052 : 0.042)) * k;
        this._crackle(t + 0.22, crDur, crLevel, crCount, pan);
      }

      // Gentle crystalline sparkle chime ONLY for special pattern shells
      if (type === 'naiwa' || type === 'tree' || type === 'crown') {
        [84, 88, 91].forEach((m, i) => this.note(t + 0.06 + i * 0.06, m, 0.55, 0.34, false, this.fxBus));
      }

      setTimeout(panner.cleanup, 1650);
    }

    sfxCrackle(level, pan) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.006;
      const panner = this._makePan(pan || 0);
      this._pinkBurst(t, 0.06, 1700, 580, 0.11 * (level || 1), 1.3, 'bandpass', panner.node, false);
      this._crackle(t + 0.035, 0.28, 0.038 * (level || 1), 5, pan || 0);
      setTimeout(panner.cleanup, 500);
    }

    /* ---------- gentle UI & gift opening chimes ---------- */
    sfxGift() {
      if (!this.ctx) return;
      this._duckMusic(0.74, 0.32);
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.075, m, 0.82, 0.58 - i * 0.04, false, this.fxBus));
    }
    sfxGiftClose() { /* intentionally silent */ }
    sfxHover() { /* intentionally silent */ }
    sfxSleigh() { /* intentionally silent during reindeer running & sleigh movement */ }
    sfxStar() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.085, m, 0.95, 0.44, false, this.fxBus));
    }

    /* ---------- playful interactive, Giant Naiwa & glass-shatter foley ---------- */
    sfxStringSnap() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(640, t);
      o.frequency.exponentialRampToValueAtTime(1180, t + 0.065);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.14);
      g.gain.setValueAtTime(0.00001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      g.gain.linearRampToValueAtTime(0.0, t + 0.17);
      o.connect(g); g.connect(this.fxBus);
      o.onended = () => safeDisconnect([o, g]);
      o.start(t); o.stop(t + 0.18);
    }

    sfxRollBounce(strength) {
      if (!this.ctx) return;
      const k = Math.max(0.25, Math.min(1, strength == null ? 0.7 : strength));
      const t = this.ctx.currentTime + 0.004;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const base = 240 + Math.random() * 110;
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 2.0, t + 0.055);
      o.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.12);
      g.gain.setValueAtTime(0.00001, t);
      g.gain.linearRampToValueAtTime(0.10 * k, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      g.gain.linearRampToValueAtTime(0.0, t + 0.145);
      o.connect(g); g.connect(this.fxBus);
      o.onended = () => safeDisconnect([o, g]);
      o.start(t); o.stop(t + 0.15);
    }

    sfxNaiwaSqueak() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      [0, 0.105].forEach((off, idx) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine';
        const f0 = idx ? 650 : 510;
        o.frequency.setValueAtTime(f0, t + off);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.68, t + off + 0.05);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.24, t + off + 0.095);
        g.gain.setValueAtTime(0.00001, t + off);
        g.gain.linearRampToValueAtTime(0.12, t + off + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.10);
        g.gain.linearRampToValueAtTime(0.0, t + off + 0.115);
        o.connect(g); g.connect(this.fxBus);
        o.onended = () => safeDisconnect([o, g]);
        o.start(t + off); o.stop(t + off + 0.12);
      });
    }

    sfxBossAppear() {
      if (!this.ctx) return;
      this._duckMusic(0.62, 0.75);
      const t = this.ctx.currentTime + 0.01;
      // Playful comedic cartoon pop-fanfare
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(560, t + 0.18);
      o.frequency.exponentialRampToValueAtTime(420, t + 0.28);
      g.gain.setValueAtTime(0.00001, t);
      g.gain.linearRampToValueAtTime(0.20, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.30);
      g.gain.linearRampToValueAtTime(0.0, t + 0.33);
      o.connect(g); g.connect(this.fxBus);
      o.onended = () => safeDisconnect([o, g]);
      o.start(t); o.stop(t + 0.34);
      [72, 76, 79, 84].forEach((m, i) => this.note(t + 0.08 + i * 0.065, m, 0.55, 0.52, false, this.fxBus));
    }

    sfxBoing(step) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const base = 260 + (step || 0) * 42;
      o.type = 'sine';
      o.frequency.setValueAtTime(base * 0.85, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.95, t + 0.08);
      o.frequency.exponentialRampToValueAtTime(base * 1.32, t + 0.17);
      g.gain.setValueAtTime(0.00001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      g.gain.linearRampToValueAtTime(0.0, t + 0.20);
      o.connect(g); g.connect(this.fxBus);
      o.onended = () => safeDisconnect([o, g]);
      o.start(t); o.stop(t + 0.21);
      // Cheerful ascending pentatonic sparkle note
      const scale = [72, 74, 76, 79, 81, 84, 88];
      this.note(t + 0.02, scale[(step || 0) % scale.length], 0.45, 0.46, false, this.fxBus);
    }

    sfxChomp(step) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      [0, 0.09].forEach((off, idx) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'triangle';
        const f0 = (idx ? 390 : 300) + (step || 0) * 18;
        o.frequency.setValueAtTime(f0, t + off);
        o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + off + 0.065);
        g.gain.setValueAtTime(0.00001, t + off);
        g.gain.linearRampToValueAtTime(0.15, t + off + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.075);
        g.gain.linearRampToValueAtTime(0.0, t + off + 0.09);
        o.connect(g); g.connect(this.fxBus);
        o.onended = () => safeDisconnect([o, g]);
        o.start(t + off); o.stop(t + off + 0.095);
      });
    }

    sfxBossWin() {
      if (!this.ctx) return;
      this._duckMusic(0.64, 0.8);
      const t = this.ctx.currentTime + 0.01;
      [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => this.note(t + i * 0.065, m, 0.85, 0.56 - i * 0.02, false, this.fxBus));
    }

    sfxMeteor() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      [96, 91, 88, 84, 79].forEach((m, i) => this.note(t + i * 0.055, m, 0.65, 0.36 - i * 0.03, false, this.fxBus));
    }

    sfxAurora() {
      if (!this.ctx) return;
      this._duckMusic(0.72, 0.9);
      const t = this.ctx.currentTime + 0.02;
      [72, 79, 83, 88, 91, 95].forEach((m, i) => this.note(t + i * 0.09, m, 1.35, 0.42, false, this.fxBus));
    }

    sfxRudolphBell() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      this.note(t + 0.02, 88, 0.55, 0.34, false, this.fxBus);
      this.note(t + 0.10, 95, 0.65, 0.36, false, this.fxBus);
    }

    sfxTreePulse() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      [79, 84, 88, 91, 96, 100].forEach((m, i) => this.note(t + i * 0.058, m, 0.88, 0.42 - i * 0.025, false, this.fxBus));
    }

    sfxWhoosh() {
      if (!this.ctx) return;
      this._duckMusic(0.62, 0.78);
      const t = this.ctx.currentTime + 0.01;
      this._pinkBurst(t, 0.78, 220, 1280, 0.19, 1.15, 'bandpass', this.fxBus, false);
    }

    sfxGlassShatter() {
      if (!this.ctx) return;
      this._duckMusic(0.48, 1.0);
      const t = this.ctx.currentTime + 0.008;
      // 1. Heavy comedic impact thud
      const thud = this.ctx.createOscillator(), tg = this.ctx.createGain();
      thud.type = 'sine'; thud.frequency.setValueAtTime(126, t); thud.frequency.exponentialRampToValueAtTime(34, t + 0.24);
      tg.gain.setValueAtTime(0.00001, t); tg.gain.linearRampToValueAtTime(0.55, t + 0.01); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); tg.gain.linearRampToValueAtTime(0.0, t + 0.35);
      thud.connect(tg); tg.connect(this.fxBus);
      thud.onended = () => safeDisconnect([thud, tg]);
      thud.start(t); thud.stop(t + 0.36);

      // 2. Clean crisp glass-fracture pink-noise bursts
      this._pinkBurst(t, 0.13, 3000, 1300, 0.42, 0.9, 'bandpass', this.fxBus, false);
      this._pinkBurst(t + 0.02, 0.22, 4600, 1900, 0.28, 1.2, 'bandpass', this.fxBus, false);
      this._pinkBurst(t + 0.07, 0.38, 3600, 1500, 0.14, 1.5, 'bandpass', this.fxBus, false);

      // 3. 26 cascading crystalline glass-shard pings
      for (let i = 0; i < 26; i++) {
        const isEarly = i < 12;
        const tt = t + (isEarly ? Math.random() * 0.13 : 0.11 + Math.pow(Math.random(), 1.4) * 0.85);
        const f = 2200 + Math.random() * 5200;
        const dur = 0.045 + Math.random() * 0.13;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i % 3 === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, tt);
        o.frequency.exponentialRampToValueAtTime(f * (0.94 + Math.random() * 0.04), tt + dur);
        const amp = (isEarly ? 0.072 : 0.040) * (0.45 + Math.random() * 0.65);
        g.gain.setValueAtTime(0.00001, tt);
        g.gain.linearRampToValueAtTime(amp, tt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
        g.gain.linearRampToValueAtTime(0.0, tt + dur + 0.012);
        o.connect(g); g.connect(this.fxBus);
        o.onended = () => safeDisconnect([o, g]);
        o.start(tt); o.stop(tt + dur + 0.018);
      }
    }
  }

  window.StarryAudio = { MusicBox, TRACKS };
})();
