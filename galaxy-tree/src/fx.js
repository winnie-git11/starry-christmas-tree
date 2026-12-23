/* ============================================================
 *  Starry Christmas · fx.js  (v2)
 *  Real-time fireworks on a 2D canvas overlay (additive + trail buffer)
 *  Shells follow real display fireworks: peony / chrysanthemum / dahlia /
 *  pistil / willow / kamuro / ring / crossette / palm / strobe / heart / star.
 *  No smoke at all: once a firework is over the overlay is wiped, leaving zero residue.
 * ============================================================ */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const rnd = (a, b) => (a === undefined ? Math.random() : (b === undefined ? Math.random() * a : a + Math.random() * (b - a)));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  const RGB = {
    gold: [255, 196, 92], champagne: [255, 224, 166], white: [244, 246, 255], silver: [214, 226, 245],
    red: [255, 72, 64], crimson: [255, 58, 110], pink: [255, 128, 196], rose: [255, 168, 190],
    violet: [182, 128, 255], purple: [228, 116, 255], blue: [96, 162, 255], ice: [150, 212, 255], cyan: [96, 226, 255],
    green: [112, 255, 152], lime: [198, 255, 112], mint: [132, 244, 208], orange: [255, 150, 70], amber: [255, 176, 80]
  };
  const SETS = [
    ['gold', 'champagne'], ['red', 'gold'], ['crimson', 'champagne'], ['pink', 'violet'], ['violet', 'blue'],
    ['cyan', 'ice'], ['green', 'lime'], ['lime', 'gold'], ['blue', 'white'], ['purple', 'pink'], ['rose', 'gold'],
    ['green', 'gold'], ['amber', 'gold'], ['mint', 'cyan'], ['white', 'gold'], ['red', 'white'], ['pink', 'ice'], ['lime', 'mint']
  ];
  const CHANGE = ['gold', 'champagne', 'red', 'pink', 'crimson', 'violet', 'cyan', 'lime', 'green', 'white', 'amber', 'ice'];
  const TYPES = [
    ['peony', 14], ['chrys', 15], ['willow', 9], ['kamuro', 8], ['ring', 9], ['crossette', 9], ['palm', 8], ['strobe', 9], ['dahlia', 5], ['heart', 7], ['star', 7]
  ];
  function pickType() {
    let tot = 0; TYPES.forEach(t => tot += t[1]);
    let r = rnd(tot);
    for (const [n, w] of TYPES) { if ((r -= w) <= 0) return n; }
    return 'peony';
  }
  function pickSet() { return SETS[Math.floor(rnd(SETS.length))]; }
  function differentColor(a, b) { for (let i = 0; i < 6; i++) { const c = CHANGE[Math.floor(rnd(CHANGE.length))]; if (c !== a && c !== b) return c; } return 'white'; }

  const STYLE = {};
  function makeColorSprite(r, g, b) {
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,244,226,.96)');
    gr.addColorStop(0.14, `rgba(${Math.min(255, r + 26)},${Math.min(255, g + 26)},${Math.min(255, b + 22)},.94)`);
    gr.addColorStop(0.36, `rgba(${r},${g},${b},.52)`);
    gr.addColorStop(0.68, `rgba(${r},${g},${b},.12)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, S, S);
    return c;
  }
  function style(name) {
    if (STYLE[name]) return STYLE[name];
    const [r, g, b] = RGB[name] || RGB.gold;
    const hot = [Math.min(255, r + 58), Math.min(255, g + 56), Math.min(255, b + 50)];
    const late = [Math.round(r * 0.9), Math.round(g * 0.62), Math.round(b * 0.46)];
    const ember = [Math.round(r * 0.55), Math.round(g * 0.34), Math.round(b * 0.24)];
    const st = {
      name, rgb: [r, g, b], hotRgb: hot, lateRgb: late, emberRgb: ember,
      hot: `rgb(${hot[0]},${hot[1]},${hot[2]})`, main: `rgb(${r},${g},${b})`, late: `rgb(${late[0]},${late[1]},${late[2]})`, ember: `rgb(${ember[0]},${ember[1]},${ember[2]})`,
      sprite: makeColorSprite(r, g, b)
    };
    STYLE[name] = st; return st;
  }

  class Fireworks {
    constructor(canvas) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.W = 1; this.H = 1; this.dpr = 1;
      this.ps = []; this.rockets = []; this.flashes = [];
      this.trailTau = 0.17;
      this.sc = 1; this.density = 1; this.maxParticles = 7200;
      this.onLaunch = null; this.onBurst = null; this.onCrackle = null;
      this.enabled = true;
      this.t = 0;
    }
    resize(w, h, dpr) {
      this.W = w; this.H = h; this.dpr = Math.min(dpr || 1, 2);
      this.cv.width = Math.max(2, Math.round(w * this.dpr)); this.cv.height = Math.max(2, Math.round(h * this.dpr));
      this.sc = clamp(Math.min(w, h) / 880, 0.62, 1.2);
      this.maxParticles = Math.round(clamp(6800 * (w * h) / (1440 * 900), 2800, 7800));
    }
    clear() { this.ps.length = 0; this.rockets.length = 0; this.flashes.length = 0; this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); }
    get count() { return this.ps.length; }

    /* ---------- particle helpers ---------- */
    _push(p) { if (this.ps.length < this.maxParticles) this.ps.push(p); }
    _star(x, y, vx, vy, o) {
      this._push({
        x, y, px: x, py: y, vx, vy,
        age: 0, life: o.life || 1.6, size: o.size || 2.2, w: o.w || 1.8,
        drag: o.drag == null ? 1.7 : o.drag, grav: (o.grav == null ? 62 : o.grav) * this.sc,
        st: o.st, stAlt: o.stAlt && Math.random() < (o.altMix || 0.16) ? o.stAlt : null,
        st2c: o.st2c || null, changeAt: o.changeAt || 0.42,
        fadeIn: o.fadeIn == null ? 0.02 : o.fadeIn, fadeStart: o.fadeStart == null ? 0.55 : o.fadeStart,
        base: o.base == null ? 1 : o.base, alpha0: o.alpha0 == null ? 1 : o.alpha0,
        glitter: o.glitter || 0, gfreq: o.gfreq || 22, phase: rnd(TAU),
        strobe: o.strobe || 0, strobeFreq: o.strobeFreq || 8,
        shed: o.shed || 0, shedSt: o.shedSt || style('amber'), shedLife: o.shedLife || [0.35, 0.8],
        dust: o.dust || 0,
        splitAt: o.splitAt || 0, splitFn: o.splitFn || null,
        hotPhase: o.hotPhase == null ? 0.13 : o.hotPhase, type: o.type || 'star'
      });
    }
    _ember(x, y, vx, vy, st, o) {
      o = o || {};
      this._push({
        x, y, px: x, py: y, vx, vy, age: 0, life: o.life || rnd(0.35, 0.8), size: o.size || rnd(0.7, 1.3), w: o.w || 0.9,
        drag: o.drag == null ? 1.4 : o.drag, grav: (o.grav == null ? 55 : o.grav) * this.sc, st,
        fadeIn: 0.01, fadeStart: 0.15, base: o.base == null ? 0.9 : o.base, alpha0: o.alpha0 == null ? 0.85 : o.alpha0,
        glitter: o.glitter || 0, gfreq: o.gfreq || 26, phase: rnd(TAU), strobe: 0, strobeFreq: 8, shed: 0, dust: 0,
        stAlt: null, st2c: null, changeAt: 0.5, splitAt: 0, splitFn: null, hotPhase: 0.25, type: 'ember'
      });
    }
    _pistil(x, y, base, n, st, o) {
      o = o || {};
      const d = this.density;
      const cnt = Math.round(n * d);
      for (let i = 0; i < cnt; i++) {
        const z = rnd(-1, 1), phi = rnd(TAU), lat = Math.sqrt(Math.max(0, 1 - z * z));
        const v = base * (0.82 + 0.22 * rnd());
        this._star(x, y, Math.cos(phi) * lat * v, Math.sin(phi) * lat * v, Object.assign({
          life: rnd(1.1, 1.5), size: rnd(1.5, 2.1), w: 1.3, drag: 2.15, grav: 82, st, fadeStart: 0.4, glitter: 0.4, gfreq: rnd(18, 30), dust: 0.16, alpha0: 1
        }, o));
      }
    }

    /* ---------- burst ---------- */
    burst(x, y, type, cfg) {
      cfg = cfg || {};
      const sc = this.sc, d = this.density * (cfg.density || 1);
      const set = cfg.palette || pickSet();
      const st1 = style(set[0]), st2 = style(set[1]);
      type = type || 'peony';

      // flash only — no smoke puffs at all, so a finished firework leaves the sky perfectly clean
      this.flashes.push({ x, y, age: 0, life: 0.17, r: 130 * sc, rgb: st1.hotRgb, str: 0.72 });
      if (this.onBurst) this.onBurst({ x, y, type });

      const sphereDir = () => { const z = rnd(-1, 1), phi = rnd(TAU), lat = Math.sqrt(Math.max(0, 1 - z * z)); return [Math.cos(phi) * lat, Math.sin(phi) * lat]; };
      const chColor = Math.random() < 0.02 ? null : style(differentColor(set[0], set[1]));

      if (type === 'peony' || type === 'dahlia') {
        const isD = type === 'dahlia';
        const n = Math.round((isD ? 46 : 150) * d);
        const base = (isD ? 610 : 565) * sc;
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.80 + 0.24 * rnd());
          const ch = chColor && i % 7 === 0;
          this._star(x, y, dx * v, dy * v, {
            life: rnd(1.5, 2.1), size: isD ? rnd(3.5, 4.5) : rnd(1.5, 2.5), w: isD ? 2.4 : rnd(1.15, 1.9),
            drag: 2.06, grav: 95, st: i % 5 === 0 ? st2 : st1, stAlt: st2, altMix: isD ? 0.1 : 0.10,
            st2c: ch ? (chColor === st2 ? st1 : chColor) : null, changeAt: rnd(0.4, 0.52),
            fadeStart: 0.4, glitter: 0.26, gfreq: rnd(16, 26), dust: 0.26 * d, alpha0: 1
          });
        }
        if (Math.random() < (cfg.pistil == null ? 0.7 : cfg.pistil)) this._pistil(x, y, base * 0.42, 44, st2, { stAlt: st1, altMix: 0.1 });
      } else if (type === 'chrys' || type === 'kamuro') {
        const kam = type === 'kamuro';
        const n = Math.round((kam ? 140 : 126) * d);
        const base = (kam ? 445 : 540) * sc;
        const gSt = kam ? style('gold') : st1, gAlt = kam ? style('amber') : st2;
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.78 + 0.26 * rnd());
          const ch = chColor && i % 8 === 0;
          this._star(x, y, dx * v, dy * v, {
            life: rnd(kam ? 2.5 : 2.0, kam ? 3.3 : 2.6), size: rnd(1.8, 2.7), w: rnd(1.55, 2.25),
            drag: kam ? 1.34 : 1.74, grav: kam ? 150 : 118, st: i % 6 === 0 ? gAlt : gSt, stAlt: gAlt, altMix: 0.10,
            st2c: ch ? chColor : null, changeAt: rnd(0.42, 0.55),
            fadeStart: 0.34, glitter: kam ? 0.9 : 0.66, gfreq: rnd(20, 36), shed: kam ? 0.28 : 0.15,
            shedSt: style('amber'), shedLife: [0.35, 0.8], dust: 0.32 * d, alpha0: 1
          });
        }
        if (!kam && Math.random() < 0.5) this._pistil(x, y, base * 0.42, 34, st2);
      } else if (type === 'willow') {
        const n = Math.round(108 * d);
        const base = 392 * sc;
        const wSt = Math.random() < 0.2 ? style('silver') : (Math.random() < 0.55 ? style('gold') : style('champagne'));
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.8 + 0.25 * rnd());
          this._star(x, y, dx * v, dy * v, {
            life: rnd(2.9, 3.8), size: rnd(2.0, 2.9), w: rnd(1.8, 2.5), drag: 1.22, grav: 172,
            st: wSt, stAlt: style('gold'), altMix: 0.16, fadeStart: 0.2, glitter: 0.55, gfreq: rnd(14, 22),
            shed: 0.15, shedSt: style('amber'), shedLife: [0.5, 1.1], hotPhase: 0.08, dust: 0.3 * d, alpha0: 1
          });
        }
        if (Math.random() < 0.55) this._pistil(x, y, base * 0.45, 44, st1 === wSt ? st2 : st1, { stAlt: style('gold'), altMix: 0.14, glitter: 0.7, gfreq: 28 });
      } else if (type === 'ring') {
        const n = Math.round(88 * d);
        const a0 = rnd(TAU), squash = rnd(0.3, 0.98), base = 520 * sc;
        const drawRing = (a, sq, b, cnt, st, stAlt) => {
          const ux = Math.cos(a), uy = Math.sin(a), wx = -uy * sq, wy = ux * sq;
          for (let i = 0; i < cnt; i++) {
            const phi = (i / cnt) * TAU + rnd(-0.02, 0.02); const v = b * (0.96 + 0.075 * rnd());
            const dx = ux * Math.cos(phi) + wx * Math.sin(phi), dy = uy * Math.cos(phi) + wy * Math.sin(phi);
            this._star(x, y, dx * v, dy * v, {
              life: rnd(1.65, 2.1), size: rnd(1.8, 2.6), w: 1.7, drag: 1.9, grav: 90, st: i % 5 === 0 ? stAlt : st, stAlt, altMix: 0.1,
              fadeStart: 0.44, glitter: 0.32, gfreq: 22, dust: 0.22 * d, alpha0: 1
            });
          }
        };
        drawRing(a0, squash, base, n, st1, st2);
        if (Math.random() < 0.42) drawRing(a0 + rnd(0.7, 1.6), rnd(0.35, 0.9), base * 0.62, Math.round(46 * d), st2, st1);
        this._pistil(x, y, base * 0.38, 26, st2, { particle: true });
      } else if (type === 'crossette') {
        const n = Math.round(rnd(17, 22) * Math.max(0.65, d));
        const base = 462 * sc;
        const splitter = (p) => {
          const sp = Math.hypot(p.vx, p.vy) * 0.74 + 28 * sc;
          const ba = Math.atan2(p.vy, p.vx) + p.spin;
          for (let k = 0; k < 4; k++) {
            const a = ba + k * Math.PI / 2 + rnd(-0.05, 0.05);
            this._star(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, {
              life: rnd(0.95, 1.35), size: rnd(1.8, 2.4), w: 1.6, drag: 2.36, grav: 95, st: p.stAlt || style('gold'), stAlt: style('white'), altMix: 0.25,
              fadeStart: 0.38, glitter: 0.98, gfreq: rnd(26, 38), dust: 0.3, alpha0: 1
            });
          }
          this.flashes.push({ x: p.x, y: p.y, age: 0, life: 0.11, r: 42 * sc, rgb: [255, 244, 220], str: 0.5 });
          if (this.onCrackle) this.onCrackle(1);
        };
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rnd(-0.1, 0.1); const v = base * (0.9 + 0.13 * rnd());
          this._push({
            x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 2.6, size: rnd(2.6, 3.3), w: 2.3,
            drag: 1.9, grav: 86 * sc, st: i % 3 === 0 ? st2 : st1, stAlt: i % 3 === 0 ? st1 : st2, altMix: 0, st2c: null, changeAt: 0.5,
            fadeIn: 0.02, fadeStart: 0.34, base: 1, alpha0: 1,
            glitter: 0.25, gfreq: 22, phase: rnd(TAU), strobe: 0, strobeFreq: 8, shed: 0.14, shedSt: style('amber'), shedLife: [0.3, 0.7], dust: 0.22,
            splitAt: rnd(0.55, 0.78), splitFn: splitter, spin: rnd(-0.9, 0.9) + (Math.random() < 0.5 ? 0.42 : -0.42), hotPhase: 0.03, type: 'star'
          });
        }
      } else if (type === 'palm') {
        const arms = Math.round(rnd(8, 12));
        const base = 482 * sc; const up = -Math.PI / 2;
        const armSt = style('gold');
        for (let i = 0; i < arms; i++) {
          const a = up + (i / (arms - 1) - 0.5) * 2.55 + rnd(-0.07, 0.07); const v = base * (0.82 + 0.26 * rnd());
          this._star(x, y, Math.cos(a) * v, Math.sin(a) * v, {
            life: rnd(2.3, 2.9), size: rnd(3.2, 4.0), w: 2.9, drag: 1.18, grav: 178, st: armSt, stAlt: style('champagne'), altMix: 0.05,
            fadeStart: 0.28, glitter: 0.6, gfreq: rnd(18, 28), shed: 0.95, shedSt: style('amber'), shedLife: [0.45, 1.0], hotPhase: 0.05, dust: 0.35, alpha0: 1, type: 'comet'
          });
        }
        this._pistil(x, y, base * 0.44, 42, st2 === armSt ? style('crimson') : st2, { glitter: 0.45 });
      } else if (type === 'strobe') {
        const n = Math.round(132 * d);
        const base = 432 * sc;
        const names = ['white', 'ice', 'gold', 'mint', 'champagne'];
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.8 + 0.26 * rnd());
          const nm = Math.random() < 0.5 ? names[0] : names[1 + Math.floor(rnd(4))];
          this._star(x, y, dx * v, dy * v, {
            life: rnd(2.5, 3.2), size: rnd(1.9, 2.6), w: 0.9, drag: 2.6, grav: 58, st: style(nm), stAlt: style(pick(['ice', 'gold'])), altMix: 0.25,
            fadeStart: 0.25, strobe: 1, strobeFreq: rnd(6.5, 11.5), base: 1.6, glitter: 0, dust: 0.12, alpha0: 1
          });
        }
      } else if (type === 'heart' || type === 'star') {
        // pattern shells (katamono): stars placed along a heart / five-point star outline
        const isHeart = type === 'heart';
        const n = Math.round((isHeart ? 104 : 118) * d);
        const base = (isHeart ? 292 : 300) * sc;
        const pts = [];
        if (isHeart) {
          for (let i = 0; i < n; i++) {
            const u = (i / n) * TAU + rnd(-0.02, 0.02);
            const hx = 16 * Math.pow(Math.sin(u), 3) / 17;
            const hy = (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) / 17;
            pts.push([hx, -hy]); // screen y down
          }
        } else {
          // five-point star outline
          const R = 1, r = 0.44, verts = [];
          for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const rad = k % 2 === 0 ? R : r; verts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
          const per = Math.max(1, Math.floor(n / 10));
          for (let k = 0; k < 10; k++) {
            const A = verts[k], B = verts[(k + 1) % 10];
            for (let j = 0; j < per; j++) { const t = j / per; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
          }
        }
        const hSt = isHeart ? style(Math.random() < 0.55 ? 'pink' : 'crimson') : style(pick(['gold', 'champagne', 'cyan', 'lime']));
        const hAlt = isHeart ? style('rose') : style('white');
        const ch = Math.random() < 0.5 ? style(differentColor(hSt.name, '')) : null;
        pts.forEach(([px, py], i) => {
          const jitter = 1 + gauss() * 0.012;
          const vx = px * base * jitter * (0.98 + 0.04 * rnd()), vy = py * base * jitter * (0.98 + 0.04 * rnd());
          this._star(x, y, vx, vy, {
            life: rnd(2.0, 2.6), size: rnd(1.7, 2.4), w: 1.5, drag: 1.92, grav: 82, st: i % 6 === 0 ? hAlt : hSt, stAlt: hAlt, altMix: 0.12,
            st2c: (ch && i % 4 === 0) ? ch : null, changeAt: rnd(0.45, 0.58),
            fadeStart: 0.36, glitter: 0.42, gfreq: rnd(18, 28), dust: 0.24 * d, alpha0: 1
          });
        });
        // small inner echo of the shape for depth
        const m = Math.round(34 * d), b2 = base * 0.38;
        for (let i = 0; i < m; i++) {
          const p = pts[Math.floor(rnd(pts.length))];
          this._star(x, y, p[0] * b2, p[1] * b2, { life: rnd(1.3, 1.7), size: 1.8, w: 1.3, drag: 2.1, grav: 70, st: ch || hAlt, fadeStart: 0.4, glitter: 0.5, gfreq: 26, alpha0: 1 });
        }
        this._pistil(x, y, base * 0.2, 18, style('champagne'));
      }
    }

    /* ---------- rocket ---------- */
    launch(x, y, cfg) {
      cfg = cfg || {};
      const W = this.W, H = this.H;
      const mortarX = cfg.mortarX != null ? cfg.mortarX : clamp(x + rnd(-0.22, 0.22) * W, W * 0.06, W * 0.94);
      const dist = Math.hypot(x - mortarX, y - (H + 14));
      const dur = clamp(0.5 + (dist / H) * 0.42, 0.5, 0.95) * (cfg.speedK || 1);
      this.rockets.push({
        sx: mortarX, sy: H + 14, ex: x, ey: y, t: 0, dur, bow: rnd(-0.055, 0.055) * dist,
        px: mortarX, py: H + 14, x: mortarX, y: H + 14, acc: 0, cfg
      });
      this.flashes.push({ x: mortarX, y: H - 2, age: 0, life: 0.2, r: 80 * this.sc, rgb: [255, 220, 160], str: 0.45 });
      if (this.onLaunch) this.onLaunch(cfg);
    }

    /* ---------- update ---------- */
    update(dt) {
      this.t += dt;
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.px = r.x; r.py = r.y; r.t += dt;
        const e = clamp(r.t / r.dur, 0, 1), ease = 1 - Math.pow(1 - e, 1.75);
        const dx = r.ex - r.sx, dy = r.ey - r.sy, L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L, ny = dx / L, bow = Math.sin(e * Math.PI) * r.bow;
        r.x = r.sx + dx * ease + nx * bow;
        r.y = r.sy + dy * ease + ny * bow;
        r.acc += dt * (64 + 34 * this.density);
        while (r.acc >= 1) {
          r.acc -= 1;
          this._ember(r.x + rnd(-3, 3), r.y + rnd(-3, 3), rnd(-15, 15) - (r.x - r.px) * 7, rnd(8, 46), Math.random() < 0.4 ? style('champagne') : style('amber'), { life: rnd(0.26, 0.66), size: rnd(0.65, 1.35), drag: 1.1, grav: 55, alpha0: 0.9, glitter: 0.55, gfreq: 30 });
        }
        if (e >= 1) {
          this.rockets.splice(i, 1);
          const c = r.cfg || {};
          this.burst(r.ex, r.ey, c.type || pickType(), c);
        }
      }
      const ps = this.ps;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.age += dt;
        if (p.splitAt && p.age >= p.splitAt) { p.splitFn(p); ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
        if (p.age >= p.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
        p.px = p.x; p.py = p.y;
        const f = Math.exp(-p.drag * dt);
        p.vx *= f; p.vy = p.vy * f + p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.shed && Math.random() < p.shed * dt * 60) {
          this._ember(p.x + rnd(-2, 2), p.y + rnd(-2, 2), p.vx * 0.18 + rnd(-22, 22), p.vy * 0.18 + rnd(-6, 34), p.shedSt, { life: rnd(p.shedLife[0], p.shedLife[1]), size: rnd(0.6, 1.25), drag: 1.5, grav: 62, alpha0: 0.82, glitter: 0.6, gfreq: 30 });
        }
        if (p.dust && Math.random() < p.dust * dt * 60) {
          this._ember(p.x + rnd(-5, 5), p.y + rnd(-5, 5), p.vx * 0.06 + rnd(-7, 7), p.vy * 0.06 + rnd(-5, 9), p.st || style('champagne'), { life: rnd(0.22, 0.5), size: rnd(0.45, 0.9), drag: 1.6, grav: 18, alpha0: 0.8, base: 0.85, glitter: 0.95, gfreq: 36 });
        }
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) { const f = this.flashes[i]; f.age += dt; if (f.age >= f.life) this.flashes.splice(i, 1); }
    }

    /* ---------- render ---------- */
    render(dt) {
      const ctx = this.ctx, dpr = this.dpr;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      // when nothing is burning, wipe the overlay completely: a finished firework leaves ZERO residue (no ghost trails / smudges)
      if (!this.enabled || (!this.rockets.length && !this.ps.length && !this.flashes.length)) {
        ctx.clearRect(0, 0, this.cv.width, this.cv.height);
        ctx.restore();
        return;
      }
      // long-exposure trail buffer: fade existing light a little every frame (tau 0.17s)
      ctx.globalCompositeOperation = 'destination-out';
      const fade = 1 - Math.exp(-Math.min(dt, 0.05) / this.trailTau);
      ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(4) + ')';
      ctx.fillRect(0, 0, this.cv.width, this.cv.height);
      ctx.restore();
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // flashes (+ quick diffraction glint)
      for (let i = 0; i < this.flashes.length; i++) {
        const f = this.flashes[i], k = f.age / f.life, a = Math.pow(1 - k, 2.3) * f.str;
        const r = f.r * (0.5 + 0.62 * Math.sqrt(k));
        const [cr, cg, cb] = f.rgb;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, `rgba(255,252,240,${a.toFixed(3)})`);
        g.addColorStop(0.2, `rgba(${cr},${cg},${cb},${(a * 0.72).toFixed(3)})`);
        g.addColorStop(0.58, `rgba(${cr},${cg},${cb},${(a * 0.18).toFixed(3)})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
        if (k < 0.6) {
          const ga = (1 - k / 0.6) * a * 0.7;
          for (let s = 0; s < 2; s++) {
            const ang = s === 0 ? 0.35 : -0.35 + Math.PI / 2;
            const len = r * 1.75;
            const lg = ctx.createLinearGradient(f.x - Math.cos(ang) * len, f.y - Math.sin(ang) * len, f.x + Math.cos(ang) * len, f.y + Math.sin(ang) * len);
            lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.46, `rgba(${cr},${cg},${cb},${ga.toFixed(3)})`); lg.addColorStop(0.5, `rgba(255,250,238,${ga.toFixed(3)})`); lg.addColorStop(0.54, `rgba(${cr},${cg},${cb},${ga.toFixed(3)})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.strokeStyle = lg; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(ang) * len, f.y - Math.sin(ang) * len); ctx.lineTo(f.x + Math.cos(ang) * len, f.y + Math.sin(ang) * len); ctx.stroke();
          }
        }
      }

      // rockets
      const rocketSprite = this._hotSprite || (this._hotSprite = makeColorSprite(255, 236, 190));
      for (let i = 0; i < this.rockets.length; i++) {
        const r = this.rockets[i];
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgb(255,228,170)'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
        ctx.globalAlpha = 1; ctx.drawImage(rocketSprite, r.x - 11, r.y - 11, 22, 22);
      }

      // stars
      const ps = this.ps;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const t = p.age / p.life;
        let env = Math.min(1, p.age / p.fadeIn) * (1 - 0.3 * t) * (1 - smooth(p.fadeStart, 1, t));
        if (p.glitter) {
          const gs = smooth(0.32, 0.66, t);
          const tw = Math.pow(Math.abs(Math.sin(p.age * p.gfreq + p.phase)), 1.7);
          env *= (1 - gs) + gs * (0.10 + p.glitter * 1.5 * tw);
        }
        if (p.strobe) {
          const sp = Math.sin(p.age * p.strobeFreq * TAU + p.phase);
          env *= 0.03 + 1.7 * Math.pow(Math.max(0, sp), 4);
        }
        env *= p.base * p.alpha0;
        if (env <= 0.012) continue;
        const st0 = p.st || style('gold');
        let stCur = st0, tt = t;
        if (p.st2c && t > p.changeAt) { stCur = p.st2c; tt = (t - p.changeAt) / (1 - p.changeAt); }
        const col = tt < (stCur === st0 ? p.hotPhase : 0.2) ? stCur.hot : (tt < 0.55 ? stCur.main : stCur.late);
        const alpha = Math.min(1, env * 1.2);
        const dxs = p.x - p.px, dys = p.y - p.py;
        if (dxs * dxs + dys * dys > 0.04) {
          ctx.globalAlpha = alpha * 0.9;
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.55, p.w * (0.42 + 0.58 * Math.min(1, env)));
          ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
        const r = p.size * (0.74 + 0.36 * Math.min(1, env)) * (this.sc < 0.8 ? 0.92 : 1);
        ctx.globalAlpha = alpha;
        ctx.drawImage(stCur.sprite, p.x - r * 1.62, p.y - r * 1.62, r * 3.24, r * 3.24);
        if (t < 0.09 || (p.strobe && env > 0.55)) {
          if (!this._whiteSprite) this._whiteSprite = makeColorSprite(255, 246, 230);
          ctx.globalAlpha = Math.min(1, alpha * 0.6);
          ctx.drawImage(this._whiteSprite, p.x - r * 1.05, p.y - r * 1.05, r * 2.1, r * 2.1);
        }
      }
      ctx.restore();
    }
  }

  function showForClick(x, y) { return { type: pickType(), palette: pickSet() }; }

  window.StarryFX = { Fireworks, showForClick, style, pickSet, pickType, SETS, RGB };
})();
