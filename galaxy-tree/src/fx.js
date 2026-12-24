/* ============================================================
 *  Starry Christmas · fx.js  (v3 — silk-trail Hanabi fireworks)
 *  Real-time fireworks on a 2D canvas overlay with per-particle ribbon trails,
 *  jewel-sharp incandescent cores, double-layer blooms & delicate katamono patterns.
 *  Zero smoke: once finished the overlay wipes 100% clean.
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
    gold: [255, 202, 102], champagne: [255, 228, 174], white: [246, 248, 255], silver: [216, 230, 248],
    red: [255, 76, 72], crimson: [255, 62, 114], pink: [255, 134, 200], rose: [255, 174, 198],
    violet: [188, 136, 255], purple: [228, 122, 255], blue: [96, 168, 255], ice: [158, 218, 255], cyan: [104, 232, 255],
    green: [110, 248, 156], lime: [196, 252, 122], mint: [134, 244, 212], orange: [255, 156, 76], amber: [255, 182, 86]
  };
  const SETS = [
    ['gold', 'champagne'], ['crimson', 'gold'], ['rose', 'champagne'], ['pink', 'ice'], ['violet', 'champagne'],
    ['cyan', 'silver'], ['mint', 'gold'], ['blue', 'ice'], ['purple', 'pink'], ['red', 'champagne'],
    ['amber', 'white'], ['green', 'gold'], ['ice', 'white'], ['crimson', 'pink'], ['gold', 'ice']
  ];
  const CHANGE = ['gold', 'champagne', 'crimson', 'pink', 'violet', 'cyan', 'ice', 'mint', 'white', 'amber', 'rose'];
  const TYPES = [
    ['chrys', 18], ['peony', 13], ['kamuro', 13], ['willow', 11], ['ring', 10],
    ['crossette', 8], ['palm', 7], ['strobe', 8], ['snowflake', 7], ['heart', 6], ['star', 6],
    ['naiwa', 6], ['tree', 5], ['candy', 5], ['crown', 4]
  ];
  function pickType() {
    let tot = 0; TYPES.forEach(t => tot += t[1]);
    let r = rnd(tot);
    for (const [n, w] of TYPES) { if ((r -= w) <= 0) return n; }
    return 'chrys';
  }
  function pickSet() { return SETS[Math.floor(rnd(SETS.length))]; }
  function differentColor(a, b) { for (let i = 0; i < 6; i++) { const c = CHANGE[Math.floor(rnd(CHANGE.length))]; if (c !== a && c !== b) return c; } return 'champagne'; }

  const STYLE = {};
  function makeColorSprite(r, g, b) {
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    // Crisp jewel pinpoint core + rich saturated inner aura (zero milky washout)
    gr.addColorStop(0, 'rgba(255,252,244,1)');
    gr.addColorStop(0.11, `rgba(${Math.min(255, r + 42)},${Math.min(255, g + 40)},${Math.min(255, b + 36)},.96)`);
    gr.addColorStop(0.28, `rgba(${r},${g},${b},.62)`);
    gr.addColorStop(0.56, `rgba(${r},${g},${b},.16)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, S, S);
    return c;
  }
  function makeGlintSprite() {
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    const beam = (horiz) => {
      const g = horiz ? x.createLinearGradient(4, 0, 60, 0) : x.createLinearGradient(0, 4, 0, 60);
      g.addColorStop(0, 'rgba(255,245,220,0)'); g.addColorStop(0.42, 'rgba(255,244,216,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(0.58, 'rgba(255,244,216,.55)'); g.addColorStop(1, 'rgba(255,245,220,0)');
      x.fillStyle = g;
      if (horiz) x.fillRect(4, 30.8, 56, 2.4); else x.fillRect(30.8, 4, 2.4, 56);
    };
    beam(true); beam(false);
    return c;
  }
  function style(name) {
    if (STYLE[name]) return STYLE[name];
    const [r, g, b] = RGB[name] || RGB.gold;
    const hot = [Math.min(255, r + 64), Math.min(255, g + 62), Math.min(255, b + 56)];
    const late = [Math.round(r * 0.92), Math.round(g * 0.66), Math.round(b * 0.50)];
    const ember = [Math.round(r * 0.65), Math.round(g * 0.42), Math.round(b * 0.28)];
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
      this.trailTau = 0.12;
      this.sc = 1; this.density = 1; this.maxParticles = 7600;
      this.onLaunch = null; this.onBurst = null; this.onCrackle = null;
      this.enabled = true;
      this.t = 0;
    }
    resize(w, h, dpr) {
      this.W = w; this.H = h; this.dpr = Math.min(dpr || 1, 2);
      this.cv.width = Math.max(2, Math.round(w * this.dpr)); this.cv.height = Math.max(2, Math.round(h * this.dpr));
      this.sc = clamp(Math.min(w, h) / 880, 0.62, 1.2);
      this.maxParticles = Math.round(clamp(7200 * (w * h) / (1440 * 900), 3000, 8200));
    }
    clear() { this.ps.length = 0; this.rockets.length = 0; this.flashes.length = 0; this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); }
    get count() { return this.ps.length; }

    /* ---------- particle helpers ---------- */
    _push(p) { if (this.ps.length < this.maxParticles) this.ps.push(p); }
    _star(x, y, vx, vy, o) {
      const tLen = o.trailLen == null ? 6 : o.trailLen;
      const trail = tLen > 1 ? [[x, y]] : null;
      this._push({
        x, y, px: x, py: y, vx, vy, trail, tLen,
        age: 0, life: o.life || 1.7, size: o.size || 2.0, w: o.w || 1.45,
        drag: o.drag == null ? 1.72 : o.drag, grav: (o.grav == null ? 64 : o.grav) * this.sc,
        st: o.st, stAlt: o.stAlt && Math.random() < (o.altMix || 0.16) ? o.stAlt : null,
        st2c: o.st2c || null, changeAt: o.changeAt || 0.44,
        fadeIn: o.fadeIn == null ? 0.025 : o.fadeIn, fadeStart: o.fadeStart == null ? 0.52 : o.fadeStart,
        base: o.base == null ? 1 : o.base, alpha0: o.alpha0 == null ? 1 : o.alpha0,
        glitter: o.glitter || 0, gfreq: o.gfreq || 24, phase: rnd(TAU),
        strobe: o.strobe || 0, strobeFreq: o.strobeFreq || 8.5,
        shed: o.shed || 0, shedSt: o.shedSt || style('amber'), shedLife: o.shedLife || [0.32, 0.78],
        dust: o.dust || 0,
        splitAt: o.splitAt || 0, splitFn: o.splitFn || null,
        hotPhase: o.hotPhase == null ? 0.12 : o.hotPhase, glint: o.glint || 0, type: o.type || 'star'
      });
    }
    _ember(x, y, vx, vy, st, o) {
      o = o || {};
      this._push({
        x, y, px: x, py: y, vx, vy, trail: null, tLen: 0, age: 0, life: o.life || rnd(0.32, 0.78), size: o.size || rnd(0.6, 1.15), w: o.w || 0.75,
        drag: o.drag == null ? 1.45 : o.drag, grav: (o.grav == null ? 52 : o.grav) * this.sc, st,
        fadeIn: 0.01, fadeStart: 0.16, base: o.base == null ? 0.92 : o.base, alpha0: o.alpha0 == null ? 0.86 : o.alpha0,
        glitter: o.glitter || 0, gfreq: o.gfreq || 28, phase: rnd(TAU), strobe: 0, strobeFreq: 8, shed: 0, dust: 0,
        stAlt: null, st2c: null, changeAt: 0.5, splitAt: 0, splitFn: null, hotPhase: 0.22, glint: 0, type: 'ember'
      });
    }
    _pistil(x, y, base, n, st, o) {
      o = o || {};
      const cnt = Math.round(n * this.density);
      for (let i = 0; i < cnt; i++) {
        const z = rnd(-1, 1), phi = rnd(TAU), lat = Math.sqrt(Math.max(0, 1 - z * z));
        const v = base * (0.86 + 0.18 * rnd());
        this._star(x, y, Math.cos(phi) * lat * v, Math.sin(phi) * lat * v, Object.assign({
          life: rnd(1.15, 1.55), size: rnd(1.3, 1.9), w: 1.1, trailLen: 5, drag: 2.15, grav: 76, st, fadeStart: 0.42, glitter: 0.52, gfreq: rnd(20, 32), dust: 0.16, alpha0: 1
        }, o));
      }
    }

    /* ---------- burst ---------- */
    burst(x, y, type, cfg) {
      cfg = cfg || {};
      const sc = this.sc, d = this.density * (cfg.density || 1);
      const set = cfg.palette || pickSet();
      const st1 = style(set[0]), st2 = style(set[1]);
      type = type || 'chrys';

      // Soft sky illumination bloom + crisp central diffraction flash (zero smoke!)
      this.flashes.push({ x, y, age: 0, life: 0.22, r: 155 * sc, rgb: st1.hotRgb, str: 0.62 });
      if (this.onBurst) this.onBurst({ x, y, type });

      const sphereDir = () => { const z = rnd(-1, 1), phi = rnd(TAU), lat = Math.sqrt(Math.max(0, 1 - z * z)); return [Math.cos(phi) * lat, Math.sin(phi) * lat]; };
      const chColor = Math.random() < 0.72 ? style(differentColor(set[0], set[1])) : null;

      if (type === 'peony' || type === 'dahlia') {
        const isD = type === 'dahlia';
        const n = Math.round((isD ? 56 : 168) * d);
        const base = (isD ? 590 : 545) * sc;
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.86 + 0.18 * rnd());
          const ch = chColor && i % 4 === 0;
          this._star(x, y, dx * v, dy * v, {
            life: rnd(1.55, 2.2), size: isD ? rnd(2.8, 3.8) : rnd(1.4, 2.2), w: isD ? 2.0 : rnd(1.05, 1.55), trailLen: isD ? 7 : 6,
            drag: 2.04, grav: 88, st: i % 5 === 0 ? st2 : st1, stAlt: st2, altMix: 0.12,
            st2c: ch ? chColor : null, changeAt: rnd(0.38, 0.52),
            fadeStart: 0.42, glitter: 0.34, gfreq: rnd(18, 28), dust: 0.24 * d, glint: i % 11 === 0 ? 1 : 0, alpha0: 1
          });
        }
        if (Math.random() < (cfg.pistil == null ? 0.78 : cfg.pistil)) this._pistil(x, y, base * 0.43, 52, st2, { stAlt: style('white'), altMix: 0.22 });
      } else if (type === 'chrys' || type === 'kamuro') {
        // Exquisite Hanabi Chrysanthemum / Brocade Crown with silky long tapering trails & sparkling tips
        const kam = type === 'kamuro';
        const n = Math.round((kam ? 156 : 148) * d);
        const base = (kam ? 455 : 535) * sc;
        const gSt = kam ? style('gold') : st1, gAlt = kam ? style('champagne') : st2;
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.84 + 0.20 * rnd());
          const ch = chColor && !kam && i % 5 === 0;
          this._star(x, y, dx * v, dy * v, {
            life: rnd(kam ? 2.6 : 2.1, kam ? 3.5 : 2.75), size: rnd(1.5, 2.3), w: rnd(1.2, 1.75), trailLen: kam ? 10 : 8,
            drag: kam ? 1.38 : 1.76, grav: kam ? 142 : 108, st: i % 5 === 0 ? gAlt : gSt, stAlt: gAlt, altMix: 0.14,
            st2c: kam ? style('champagne') : (ch ? chColor : null), changeAt: rnd(0.45, 0.62),
            fadeStart: 0.34, glitter: kam ? 0.95 : 0.72, gfreq: rnd(22, 36), shed: kam ? 0.24 : 0.12,
            shedSt: kam ? style('champagne') : style('amber'), shedLife: [0.35, 0.82], dust: 0.30 * d, glint: i % 9 === 0 ? 1 : 0, alpha0: 1
          });
        }
        this._pistil(x, y, base * 0.40, kam ? 38 : 48, kam ? style('ice') : st2, { glitter: 0.65 });
      } else if (type === 'willow') {
        // Cascading gossamer golden/silver willow filaments
        const n = Math.round(124 * d);
        const base = 398 * sc;
        const wSt = Math.random() < 0.24 ? style('silver') : (Math.random() < 0.52 ? style('gold') : style('champagne'));
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.82 + 0.22 * rnd());
          this._star(x, y, dx * v, dy * v, {
            life: rnd(2.9, 3.9), size: rnd(1.6, 2.4), w: rnd(1.3, 1.85), trailLen: 10, drag: 1.24, grav: 162,
            st: wSt, stAlt: style('gold'), altMix: 0.18, fadeStart: 0.24, glitter: 0.68, gfreq: rnd(16, 26),
            shed: 0.14, shedSt: style('amber'), shedLife: [0.45, 1.05], hotPhase: 0.08, dust: 0.28 * d, glint: i % 10 === 0 ? 1 : 0, alpha0: 1
          });
        }
        if (Math.random() < 0.65) this._pistil(x, y, base * 0.44, 48, st1 === wSt ? st2 : st1, { stAlt: style('champagne'), altMix: 0.18, glitter: 0.78, gfreq: 28 });
      } else if (type === 'ring') {
        // Twin tilted luminous Saturn rings + jewel pistil core
        const n = Math.round(96 * d);
        const a0 = rnd(TAU), squash = rnd(0.32, 0.85), base = 510 * sc;
        const drawRing = (a, sq, b, cnt, st, stAlt) => {
          const ux = Math.cos(a), uy = Math.sin(a), wx = -uy * sq, wy = ux * sq;
          for (let i = 0; i < cnt; i++) {
            const phi = (i / cnt) * TAU + rnd(-0.015, 0.015); const v = b * (0.97 + 0.05 * rnd());
            const dx = ux * Math.cos(phi) + wx * Math.sin(phi), dy = uy * Math.cos(phi) + wy * Math.sin(phi);
            this._star(x, y, dx * v, dy * v, {
              life: rnd(1.75, 2.2), size: rnd(1.6, 2.3), w: 1.4, trailLen: 7, drag: 1.92, grav: 84, st: i % 4 === 0 ? stAlt : st, stAlt, altMix: 0.12,
              fadeStart: 0.44, glitter: 0.45, gfreq: 24, dust: 0.22 * d, glint: i % 8 === 0 ? 1 : 0, alpha0: 1
            });
          }
        };
        drawRing(a0, squash, base, n, st1, st2);
        drawRing(a0 + rnd(0.85, 1.55), rnd(0.34, 0.82), base * 0.68, Math.round(58 * d), st2, style('white'));
        this._pistil(x, y, base * 0.34, 34, style('champagne'), { glitter: 0.7 });
      } else if (type === 'crossette') {
        // Refined crisp crossette: slender comets splitting cleanly into delicate sparkling starlets
        const n = Math.round(rnd(16, 21) * Math.max(0.7, d));
        const base = 445 * sc;
        const splitter = (p) => {
          const sp = Math.hypot(p.vx, p.vy) * 0.72 + 42 * sc;
          const ba = Math.atan2(p.vy, p.vx) + p.spin;
          for (let k = 0; k < 4; k++) {
            const a = ba + k * Math.PI / 2 + rnd(-0.04, 0.04);
            this._star(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, {
              life: rnd(1.0, 1.42), size: rnd(1.4, 2.0), w: 1.15, trailLen: 6, drag: 2.35, grav: 88, st: p.stAlt || style('champagne'), stAlt: style('white'), altMix: 0.3,
              fadeStart: 0.36, glitter: 0.96, gfreq: rnd(26, 38), dust: 0.28, glint: k % 2 === 0 ? 1 : 0, alpha0: 1
            });
          }
          this.flashes.push({ x: p.x, y: p.y, age: 0, life: 0.11, r: 34 * sc, rgb: [255, 246, 224], str: 0.42 });
          if (this.onCrackle) this.onCrackle(1);
        };
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rnd(-0.08, 0.08); const v = base * (0.92 + 0.10 * rnd());
          this._push({
            x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, trail: [[x, y]], tLen: 8, age: 0, life: 2.4, size: rnd(2.0, 2.6), w: 1.65,
            drag: 1.88, grav: 82 * sc, st: i % 3 === 0 ? st2 : st1, stAlt: i % 3 === 0 ? st1 : st2, altMix: 0, st2c: null, changeAt: 0.5,
            fadeIn: 0.02, fadeStart: 0.34, base: 1, alpha0: 1,
            glitter: 0.35, gfreq: 22, phase: rnd(TAU), strobe: 0, strobeFreq: 8, shed: 0.14, shedSt: style('champagne'), shedLife: [0.28, 0.65], dust: 0.22,
            splitAt: rnd(0.52, 0.72), splitFn: splitter, spin: rnd(-0.7, 0.7) + (Math.random() < 0.5 ? 0.42 : -0.42), hotPhase: 0.05, glint: 0, type: 'star'
          });
        }
        this._pistil(x, y, base * 0.36, 34, style('gold'), { glitter: 0.75 });
      } else if (type === 'palm') {
        const arms = Math.round(rnd(9, 13));
        const base = 475 * sc; const up = -Math.PI / 2;
        const armSt = style('gold');
        for (let i = 0; i < arms; i++) {
          const a = up + (i / (arms - 1) - 0.5) * 2.55 + rnd(-0.06, 0.06); const v = base * (0.84 + 0.22 * rnd());
          this._star(x, y, Math.cos(a) * v, Math.sin(a) * v, {
            life: rnd(2.3, 3.0), size: rnd(2.5, 3.3), w: 2.1, trailLen: 10, drag: 1.20, grav: 168, st: armSt, stAlt: style('champagne'), altMix: 0.1,
            fadeStart: 0.28, glitter: 0.68, gfreq: rnd(18, 28), shed: 0.85, shedSt: style('amber'), shedLife: [0.42, 0.95], hotPhase: 0.06, dust: 0.32, glint: 1, alpha0: 1, type: 'comet'
          });
        }
        this._pistil(x, y, base * 0.44, 48, st2 === armSt ? style('crimson') : st2, { glitter: 0.55 });
      } else if (type === 'strobe') {
        const n = Math.round(148 * d);
        const base = 435 * sc;
        const names = ['white', 'ice', 'champagne', 'gold', 'mint'];
        for (let i = 0; i < n; i++) {
          const [dx, dy] = sphereDir(); const v = base * (0.80 + 0.24 * rnd());
          const nm = Math.random() < 0.45 ? names[0] : names[1 + Math.floor(rnd(4))];
          this._star(x, y, dx * v, dy * v, {
            life: rnd(2.5, 3.3), size: rnd(1.7, 2.4), w: 0.8, trailLen: 4, drag: 2.55, grav: 56, st: style(nm), stAlt: style(pick(['ice', 'gold'])), altMix: 0.25,
            fadeStart: 0.25, strobe: 1, strobeFreq: rnd(7.0, 12.0), base: 1.55, glitter: 0, dust: 0.14, glint: i % 5 === 0 ? 1 : 0, alpha0: 1
          });
        }
      } else if (type === 'snowflake' || type === 'heart' || type === 'star') {
        // Exquisite Katamono pattern shells: 6-fold crystal snowflake / heart / 5-point star with inner echo
        const isHeart = type === 'heart', isSnow = type === 'snowflake';
        const n = Math.round((isSnow ? 132 : (isHeart ? 112 : 120)) * d);
        const base = (isSnow ? 340 : (isHeart ? 296 : 304)) * sc;
        const pts = [];
        if (isSnow) {
          // 6 crisp dendritic arms + side chevrons
          for (let arm = 0; arm < 6; arm++) {
            const a = -Math.PI / 2 + arm * Math.PI / 3;
            const ca = Math.cos(a), sa = Math.sin(a);
            for (let j = 2; j <= 10; j++) {
              const r = j / 10;
              pts.push([ca * r, sa * r]);
            }
            for (const [fr, bl] of [[0.48, 0.28], [0.74, 0.20]]) {
              for (const sg of [-1, 1]) {
                const ba = a + sg * Math.PI / 3;
                for (let j = 1; j <= 3; j++) {
                  const u = j / 3;
                  pts.push([ca * fr + Math.cos(ba) * bl * u, sa * fr + Math.sin(ba) * bl * u]);
                }
              }
            }
          }
        } else if (isHeart) {
          for (let i = 0; i < n; i++) {
            const u = (i / n) * TAU + rnd(-0.015, 0.015);
            const hx = 16 * Math.pow(Math.sin(u), 3) / 17;
            const hy = (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) / 17;
            pts.push([hx, -hy]);
          }
        } else {
          const R = 1, r = 0.44, verts = [];
          for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const rad = k % 2 === 0 ? R : r; verts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
          const per = Math.max(1, Math.floor(n / 10));
          for (let k = 0; k < 10; k++) {
            const A = verts[k], B = verts[(k + 1) % 10];
            for (let j = 0; j < per; j++) { const t = j / per; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
          }
        }
        const hSt = isSnow ? style(pick(['ice', 'white', 'cyan'])) : (isHeart ? style(Math.random() < 0.55 ? 'pink' : 'crimson') : style(pick(['gold', 'champagne', 'cyan', 'mint'])));
        const hAlt = isSnow ? style('champagne') : (isHeart ? style('rose') : style('white'));
        const ch = Math.random() < 0.55 ? style(differentColor(hSt.name, '')) : null;
        pts.forEach(([px, py], i) => {
          const jitter = 1 + gauss() * 0.010;
          const vx = px * base * jitter, vy = py * base * jitter;
          this._star(x, y, vx, vy, {
            life: rnd(2.1, 2.7), size: rnd(1.5, 2.2), w: 1.25, trailLen: 6, drag: 1.94, grav: 76, st: i % 5 === 0 ? hAlt : hSt, stAlt: hAlt, altMix: 0.14,
            st2c: (ch && i % 4 === 0) ? ch : null, changeAt: rnd(0.46, 0.58),
            fadeStart: 0.38, glitter: 0.55, gfreq: rnd(20, 30), dust: 0.22 * d, glint: i % 8 === 0 ? 1 : 0, alpha0: 1
          });
        });
        if (!isSnow) {
          const m = Math.round(36 * d), b2 = base * 0.40;
          for (let i = 0; i < m; i++) {
            const p = pts[Math.floor(rnd(pts.length))];
            this._star(x, y, p[0] * b2, p[1] * b2, { life: rnd(1.35, 1.75), size: 1.5, w: 1.1, trailLen: 5, drag: 2.1, grav: 68, st: ch || hAlt, fadeStart: 0.4, glitter: 0.62, gfreq: 28, alpha0: 1 });
          }
        }
        this._pistil(x, y, base * 0.22, 22, style('champagne'), { glitter: 0.7 });
      } else if (type === 'naiwa') {
        // Surprise Katamono: Smiling Santa-Hat Naiwa portrait in the night sky!
        const base = 315 * sc;
        const emitPt = (px, py, st, sz, gl) => {
          const j = 1 + gauss() * 0.008;
          this._star(x, y, px * base * j, py * base * j, {
            life: rnd(2.25, 2.75), size: sz || rnd(1.7, 2.3), w: 1.25, trailLen: 5, drag: 2.38, grav: 40,
            st, fadeStart: 0.48, glitter: gl == null ? 0.45 : gl, gfreq: rnd(18, 28), dust: 0.14 * d, glint: Math.random() < 0.12 ? 1 : 0, alpha0: 1
          });
        };
        const ySt = style('gold'), yAlt = style('amber'), wSt = style('white'), gSt = style('green'), rSt = style('red'), pSt = style('pink');
        // Plump Naiwa head contour (slightly fuller rosy cheeks)
        const nHead = Math.round(48 * Math.max(0.7, d));
        for (let i = 0; i < nHead; i++) {
          const a = (i / nHead) * TAU;
          const cheek = Math.sin(a) > 0 ? 1 + 0.12 * Math.sin(a) : 1;
          emitPt(Math.cos(a) * 0.84 * cheek, Math.sin(a) * 0.72 + 0.08, i % 3 === 0 ? yAlt : ySt, 2.0, 0.38);
        }
        // Big expressive emerald-rimmed eyes + gleaming white pupils
        for (const sx of [-0.33, 0.33]) {
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * TAU;
            emitPt(sx + Math.cos(a) * 0.13, -0.02 + Math.sin(a) * 0.13, gSt, 1.75, 0.55);
          }
          emitPt(sx - 0.03, -0.05, wSt, 2.5, 0.85);
          // Cute pink blush cheeks
          emitPt(sx * 1.62, 0.22, pSt, 2.1, 0.5);
          emitPt(sx * 1.48, 0.25, pSt, 1.8, 0.5);
        }
        // Sweet wide smile curve
        for (let i = 0; i <= 10; i++) {
          const u = (i / 10) * 2 - 1;
          emitPt(u * 0.30, 0.22 + (1 - u * u) * 0.15, style('champagne'), 1.85, 0.5);
        }
        // Festive red Santa hat + white fur trim + pompom!
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          emitPt(-0.62 + u * 1.24, -0.56 - Math.sin(u * Math.PI) * 0.10, wSt, 2.1, 0.65);
        }
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          emitPt(-0.52 + u * 0.62, -0.64 - u * 0.52, rSt, 1.9, 0.45);
          emitPt(0.52 - u * 0.42, -0.64 - u * 0.52, rSt, 1.9, 0.45);
        }
        emitPt(0.18, -1.14, rSt, 1.9, 0.5);
        emitPt(0.32, -1.04, wSt, 2.7, 0.9);
      } else if (type === 'tree') {
        // Surprise Katamono: Glowing layered emerald Christmas tree with golden topper!
        const base = 325 * sc;
        const emitT = (px, py, st, sz) => {
          const j = 1 + gauss() * 0.009;
          this._star(x, y, px * base * j, py * base * j, {
            life: rnd(2.25, 2.75), size: sz || 1.9, w: 1.25, trailLen: 5, drag: 2.34, grav: 42,
            st, fadeStart: 0.46, glitter: 0.58, gfreq: rnd(20, 32), dust: 0.16 * d, glint: Math.random() < 0.14 ? 1 : 0, alpha0: 1
          });
        };
        const g1 = style('green'), g2 = style('mint'), gld = style('gold'), red = style('crimson'), wht = style('white');
        const tiers = [[-0.92, -0.34, 0.46], [-0.46, 0.18, 0.74], [0.02, 0.72, 1.02]];
        tiers.forEach(([yTop, yBot, halfW]) => {
          for (let i = 0; i <= 10; i++) {
            const u = i / 10;
            emitT(-halfW * u, yTop + (yBot - yTop) * u, i % 3 === 0 ? g2 : g1, 1.85);
            emitT(halfW * u, yTop + (yBot - yTop) * u, i % 3 === 0 ? g2 : g1, 1.85);
          }
          for (let i = -4; i <= 4; i++) emitT((i / 4) * halfW, yBot, g1, 1.7);
        });
        // Trunk + festive baubles + bright star apex
        for (let i = 0; i < 6; i++) emitT(rnd(-0.14, 0.14), 0.76 + i * 0.055, style('amber'), 1.8);
        [[-0.22, -0.45, red], [0.18, -0.36, gld], [-0.38, 0.06, gld], [0.34, 0.12, red], [-0.54, 0.56, red], [0.02, 0.44, gld], [0.52, 0.58, style('cyan')]].forEach(([bx, by, bs]) => emitT(bx, by, bs, 2.6));
        for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; emitT(Math.cos(a) * 0.14, -1.04 + Math.sin(a) * 0.14, wht, 2.3); }
        emitT(0, -1.04, gld, 3.0);
      } else if (type === 'candy') {
        // Surprise Katamono: Twin crimson & champagne peppermint galaxy spiral!
        const n = Math.round(118 * d), base = 355 * sc;
        const sA = style('crimson'), sB = style('white'), sC = style('champagne');
        for (let arm = 0; arm < 2; arm++) {
          for (let i = 0; i < Math.floor(n / 2); i++) {
            const u = (i + 1) / (n / 2);
            const ang = arm * Math.PI + u * TAU * 1.85;
            const r = 0.12 + 0.92 * u;
            this._star(x, y, Math.cos(ang) * r * base, Math.sin(ang) * r * base, {
              life: rnd(2.0, 2.6), size: rnd(1.6, 2.3), w: 1.35, trailLen: 7, drag: 2.02, grav: 56,
              st: arm === 0 ? sA : (i % 3 === 0 ? sC : sB), fadeStart: 0.40, glitter: 0.62, gfreq: rnd(20, 30), dust: 0.20 * d, glint: i % 8 === 0 ? 1 : 0, alpha0: 1
            });
          }
        }
        this._pistil(x, y, base * 0.22, 24, style('gold'), { glitter: 0.78 });
      } else if (type === 'crown') {
        // Surprise Katamono: Sparkling 3-peak Royal Golden Crown!
        const base = 320 * sc;
        const gld = style('gold'), chm = style('champagne'), gem = style('crimson'), ice = style('ice');
        const verts = [[-0.86, 0.42], [-0.94, -0.34], [-0.38, 0.04], [0, -0.58], [0.38, 0.04], [0.94, -0.34], [0.86, 0.42]];
        const emitC = (px, py, st, sz) => {
          const j = 1 + gauss() * 0.008;
          this._star(x, y, px * base * j, py * base * j, {
            life: rnd(2.15, 2.65), size: sz || 1.95, w: 1.3, trailLen: 5, drag: 2.30, grav: 44,
            st, fadeStart: 0.46, glitter: 0.65, gfreq: rnd(20, 32), dust: 0.18 * d, glint: Math.random() < 0.16 ? 1 : 0, alpha0: 1
          });
        };
        for (let k = 0; k < verts.length - 1; k++) {
          const A = verts[k], B = verts[k + 1];
          for (let j = 0; j < 11; j++) { const u = j / 11; emitC(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, j % 3 === 0 ? chm : gld, 1.95); }
        }
        for (let j = 0; j <= 16; j++) { const u = j / 16; emitC(-0.86 + u * 1.72, 0.42 + Math.sin(u * Math.PI) * 0.08, gld, 2.0); }
        emitC(-0.94, -0.46, ice, 2.9); emitC(0, -0.72, gem, 3.2); emitC(0.94, -0.46, ice, 2.9);
      }
    }

    /* ---------- rocket ---------- */
    launch(x, y, cfg) {
      cfg = cfg || {};
      const W = this.W, H = this.H;
      const mortarX = cfg.mortarX != null ? cfg.mortarX : clamp(x + rnd(-0.20, 0.20) * W, W * 0.06, W * 0.94);
      const dist = Math.hypot(x - mortarX, y - (H + 14));
      const dur = clamp(0.48 + (dist / H) * 0.40, 0.48, 0.92) * (cfg.speedK || 1);
      this.rockets.push({
        sx: mortarX, sy: H + 14, ex: x, ey: y, t: 0, dur, bow: rnd(-0.05, 0.05) * dist,
        px: mortarX, py: H + 14, x: mortarX, y: H + 14, acc: 0, cfg
      });
      this.flashes.push({ x: mortarX, y: H - 2, age: 0, life: 0.18, r: 72 * this.sc, rgb: [255, 224, 168], str: 0.4 });
      if (this.onLaunch) this.onLaunch(cfg);
    }

    /* ---------- update ---------- */
    update(dt) {
      this.t += dt;
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.px = r.x; r.py = r.y; r.t += dt;
        const e = clamp(r.t / r.dur, 0, 1), ease = 1 - Math.pow(1 - e, 1.82);
        const dx = r.ex - r.sx, dy = r.ey - r.sy, L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L, ny = dx / L, bow = Math.sin(e * Math.PI) * r.bow;
        r.x = r.sx + dx * ease + nx * bow;
        r.y = r.sy + dy * ease + ny * bow;
        r.acc += dt * (68 + 36 * this.density);
        while (r.acc >= 1) {
          r.acc -= 1;
          this._ember(r.x + rnd(-2.5, 2.5), r.y + rnd(-2.5, 2.5), rnd(-14, 14) - (r.x - r.px) * 6, rnd(10, 44), Math.random() < 0.48 ? style('champagne') : style('gold'), { life: rnd(0.24, 0.60), size: rnd(0.55, 1.2), drag: 1.15, grav: 50, alpha0: 0.9, glitter: 0.65, gfreq: 32 });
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
        if (p.trail) {
          p.trail.push([p.x, p.y]);
          if (p.trail.length > p.tLen) p.trail.shift();
        }
        if (p.shed && Math.random() < p.shed * dt * 60) {
          this._ember(p.x + rnd(-2, 2), p.y + rnd(-2, 2), p.vx * 0.16 + rnd(-20, 20), p.vy * 0.16 + rnd(-6, 30), p.shedSt, { life: rnd(p.shedLife[0], p.shedLife[1]), size: rnd(0.55, 1.15), drag: 1.55, grav: 58, alpha0: 0.84, glitter: 0.72, gfreq: 32 });
        }
        if (p.dust && Math.random() < p.dust * dt * 60) {
          this._ember(p.x + rnd(-4, 4), p.y + rnd(-4, 4), p.vx * 0.05 + rnd(-6, 6), p.vy * 0.05 + rnd(-4, 8), p.st || style('champagne'), { life: rnd(0.20, 0.48), size: rnd(0.4, 0.85), drag: 1.65, grav: 16, alpha0: 0.82, base: 0.85, glitter: 0.96, gfreq: 38 });
        }
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) { const f = this.flashes[i]; f.age += dt; if (f.age >= f.life) this.flashes.splice(i, 1); }
    }

    /* ---------- render ---------- */
    render(dt) {
      const ctx = this.ctx, dpr = this.dpr;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      // Wipe 100% clean when idle: zero smudges or residue
      if (!this.enabled || (!this.rockets.length && !this.ps.length && !this.flashes.length)) {
        ctx.clearRect(0, 0, this.cv.width, this.cv.height);
        ctx.restore();
        return;
      }
      ctx.globalCompositeOperation = 'destination-out';
      const fade = 1 - Math.exp(-Math.min(dt, 0.05) / this.trailTau);
      ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(4) + ')';
      ctx.fillRect(0, 0, this.cv.width, this.cv.height);
      ctx.restore();
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (!this._glintSprite) this._glintSprite = makeGlintSprite();
      if (!this._whiteSprite) this._whiteSprite = makeColorSprite(255, 248, 234);

      // flashes (+ crisp 4-point diffraction starlight flash)
      for (let i = 0; i < this.flashes.length; i++) {
        const f = this.flashes[i], k = f.age / f.life, a = Math.pow(1 - k, 2.2) * f.str;
        const r = f.r * (0.45 + 0.65 * Math.sqrt(k));
        const [cr, cg, cb] = f.rgb;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, `rgba(255,252,242,${a.toFixed(3)})`);
        g.addColorStop(0.18, `rgba(${cr},${cg},${cb},${(a * 0.64).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${cr},${cg},${cb},${(a * 0.14).toFixed(3)})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
        if (k < 0.55) {
          const ga = (1 - k / 0.55) * a * 0.68;
          for (let s = 0; s < 2; s++) {
            const ang = s === 0 ? 0.28 : 0.28 + Math.PI / 2;
            const len = r * 1.45;
            const lg = ctx.createLinearGradient(f.x - Math.cos(ang) * len, f.y - Math.sin(ang) * len, f.x + Math.cos(ang) * len, f.y + Math.sin(ang) * len);
            lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.46, `rgba(${cr},${cg},${cb},${ga.toFixed(3)})`); lg.addColorStop(0.5, `rgba(255,252,242,${ga.toFixed(3)})`); lg.addColorStop(0.54, `rgba(${cr},${cg},${cb},${ga.toFixed(3)})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.strokeStyle = lg; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(ang) * len, f.y - Math.sin(ang) * len); ctx.lineTo(f.x + Math.cos(ang) * len, f.y + Math.sin(ang) * len); ctx.stroke();
          }
        }
      }

      // rockets (slender golden comet)
      const rocketSprite = this._hotSprite || (this._hotSprite = makeColorSprite(255, 236, 190));
      for (let i = 0; i < this.rockets.length; i++) {
        const r = this.rockets[i];
        ctx.globalAlpha = 0.88; ctx.strokeStyle = 'rgb(255,232,178)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
        ctx.globalAlpha = 1; ctx.drawImage(rocketSprite, r.x - 10, r.y - 10, 20, 20);
      }

      // stars with smooth tapering silk trails & jewel cores
      const ps = this.ps;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const t = p.age / p.life;
        let env = Math.min(1, p.age / p.fadeIn) * (1 - 0.28 * t) * (1 - smooth(p.fadeStart, 1, t));
        let twVal = 1;
        if (p.glitter) {
          const gs = smooth(0.28, 0.62, t);
          twVal = Math.pow(Math.abs(Math.sin(p.age * p.gfreq + p.phase)), 1.8);
          env *= (1 - gs) + gs * (0.12 + p.glitter * 1.48 * twVal);
        }
        if (p.strobe) {
          const sp = Math.sin(p.age * p.strobeFreq * TAU + p.phase);
          env *= 0.04 + 1.65 * Math.pow(Math.max(0, sp), 4);
        }
        env *= p.base * p.alpha0;
        if (env <= 0.012) continue;

        const st0 = p.st || style('gold');
        let stCur = st0, tt = t;
        if (p.st2c && t > p.changeAt) { stCur = p.st2c; tt = (t - p.changeAt) / (1 - p.changeAt); }
        const col = tt < (stCur === st0 ? p.hotPhase : 0.18) ? stCur.hot : (tt < 0.58 ? stCur.main : stCur.late);
        const alpha = Math.min(1, env * 1.15);

        // Draw smooth multi-point tapering silk ribbon trail
        if (p.trail && p.trail.length >= 2) {
          const tr = p.trail, n = tr.length;
          // Outer soft color filament (tail -> tip)
          ctx.globalAlpha = alpha * 0.42;
          ctx.strokeStyle = stCur.late;
          ctx.lineWidth = Math.max(0.5, p.w * (0.36 + 0.45 * Math.min(1, env)));
          ctx.beginPath();
          ctx.moveTo(tr[0][0], tr[0][1]);
          for (let j = 1; j < n; j++) ctx.lineTo(tr[j][0], tr[j][1]);
          ctx.stroke();
          // Brighter inner forward half (crisp hot tip)
          const mid = Math.max(0, n - Math.ceil(n * 0.55) - 1);
          ctx.globalAlpha = alpha * 0.88;
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.55, p.w * (0.48 + 0.52 * Math.min(1, env)));
          ctx.beginPath();
          ctx.moveTo(tr[mid][0], tr[mid][1]);
          for (let j = mid + 1; j < n; j++) ctx.lineTo(tr[j][0], tr[j][1]);
          ctx.stroke();
        } else {
          const dxs = p.x - p.px, dys = p.y - p.py;
          if (dxs * dxs + dys * dys > 0.04) {
            ctx.globalAlpha = alpha * 0.82;
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(0.45, p.w * (0.4 + 0.55 * Math.min(1, env)));
            ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
        }

        // Crisp jewel incandescent head
        const r = p.size * (0.72 + 0.34 * Math.min(1, env)) * (this.sc < 0.8 ? 0.92 : 1);
        ctx.globalAlpha = alpha;
        ctx.drawImage(stCur.sprite, p.x - r * 1.55, p.y - r * 1.55, r * 3.1, r * 3.1);
        if (t < 0.10 || (p.strobe && env > 0.52)) {
          ctx.globalAlpha = Math.min(1, alpha * 0.65);
          ctx.drawImage(this._whiteSprite, p.x - r * 0.95, p.y - r * 0.95, r * 1.9, r * 1.9);
        }
        // Subtle 4-point diamond star glint on sparkling highlights
        if (p.glint && alpha > 0.45 && twVal > 0.68) {
          const gr = r * 4.0;
          ctx.globalAlpha = Math.min(0.85, alpha * 0.72);
          ctx.drawImage(this._glintSprite, p.x - gr, p.y - gr, gr * 2, gr * 2);
        }
      }
      ctx.restore();
    }
  }

  function showForClick(x, y) { return { type: pickType(), palette: pickSet() }; }

  window.StarryFX = { Fireworks, showForClick, style, pickSet, pickType, SETS, RGB };
})();
