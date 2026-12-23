/* ============================================================
 *  Starry Christmas · app.js
 *  Galaxy particle tree · Santa sleigh with gift boxes · fireworks
 * ============================================================ */
(function () {
  'use strict';
  const TEMPLATE = '<!doctype html>\n' + document.documentElement.outerHTML;

  const SPR = window.StarrySprites, SANTA = window.StarrySanta, GIFTS = window.StarryGifts, FXM = window.StarryFX, AUDIO = window.StarryAudio;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const rnd = (a, b) => (a === undefined ? Math.random() : (b === undefined ? Math.random() * a : a + Math.random() * (b - a)));
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const params = new URLSearchParams(location.search);
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function loadImage(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
  function spring01(x) { if (x <= 0) return 0; if (x >= 1) return 1; return 1 - Math.exp(-6.2 * x) * Math.cos(7.4 * x); }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------------- data ---------------- */
  const DEFAULT_MSG = '圣诞快乐，愿你被这个世界温柔以待。';
  let embedded = {};
  try { embedded = JSON.parse($('#gift-data').textContent || '{}') || {}; } catch (e) { embedded = {}; }
  const IS_EXPORT = !!embedded.exported;
  const data = Object.assign({ v: 2, to: '亲爱的朋友', from: '圣诞老人', msg: DEFAULT_MSG, musicOn: true, track: 'silent-night', gifts: null }, embedded);
  if (!Array.isArray(data.gifts) || !data.gifts.length) data.gifts = GIFTS.defaultData();
  if (IS_EXPORT) data.exported = true;

  const state = {
    tier: 'high', quality: 'high', dprCap: 2,
    gifts: data.gifts.slice(0, 8).map((g, i) => ({ id: g.id || ('g' + Date.now() + i), name: String(g.name || '一份礼物').slice(0, 12), note: String(g.note || '').slice(0, 40), data: g.data })),
    activeGift: null, activeBox: -1, modalOpen: false, modalBusy: false,
    libCat: 'lover', ready: false, introDone: false, firstGesture: false, santaGiftId: null,
    preview: !IS_EXPORT && params.has('preview')
  };
  if (state.gifts.length > 8) state.gifts.length = 8;

  const GREETINGS = [
    { id: 'lover', name: '给恋人', lines: ['下雪的时候，第一个想分享的人还是你。圣诞快乐。', '把星星折进纸里，把想念放进树里，把你放在心里。圣诞快乐。', '今年圣诞不许愿了，因为你已经在身边。', '想和你把每个平安夜过成习惯：一盏灯，一棵树，一个你。', '你是我十二月的理由，也是往后每一年的期待。'] },
    { id: 'bestie', name: '给挚友', lines: ['世界很大，很高兴我的青春里全是你。圣诞快乐，明年也一起过。', '不用年年见面，只要年年想起。愿你平安，也愿你得偿所愿。', '愿你的冬天不太冷，烦恼不太多，钱包不太瘪，快乐特别多。', '又一个冬天过去了，还好我们都还在彼此身边。圣诞快乐。', '这一年辛苦啦。圣诞夜把烦恼交给雪，把好运留给你。'] },
    { id: 'family', name: '给家人', lines: ['愿家里常亮一盏灯，常有一桌热饭，常有笑声。圣诞快乐，平安喜乐。', '今年也要平平安安的。天冷了记得加衣，饺子记得多吃两个。', '长大以后才明白，最好的礼物是回家。圣诞快乐。', '把愿望写得朴素一点：愿你们身体健康，长命百岁。', '这一年谢谢你们替我挡过的风。往后的冬天，换我来。'] },
    { id: 'work', name: '给同事伙伴', lines: ['今年辛苦啦！愿年终奖和快乐一样，都超出预期。圣诞快乐。', '感谢这一年的并肩作战。愿你来年少加班、多好事、常被看见。', '敬认真生活的你：愿所有付出都有回响，所有努力都被看见。', '冬天到了，春天还会远吗？愿新一年顺顺利利，我们继续并肩。', '把烦恼清空，把好运缓存，愿你每天都能准点下班。圣诞快乐。'] },
    { id: 'far', name: '给远方的朋友', lines: ['好久不见。寄一棵不会凋谢的树给你，替我陪你过冬。', '隔着这么远，还是想跟你说一句：圣诞快乐，一切安好。', '见字如面。愿你那边的雪也很温柔，愿你想念的人刚好也在想你。', '距离没有让祝福变淡，反而让它更想被送到你身边。', '下次见面，要把没说完的话一次说完。在那之前，先祝你圣诞快乐。'] },
    { id: 'short', name: '简短通用', lines: ['圣诞快乐，愿你被这个世界温柔以待。', '愿所有美好，都在这个冬天如约而至。', 'Merry Christmas & 平安喜乐。', '把一整年的好运，都打包送给你。', '愿星光落在你肩上，愿快乐住在你心里。'] }
  ];

  /* ---------------- audio + fx ---------------- */
  const audio = new AUDIO.MusicBox();
  let fx = null;
  let elapsed = 0, lastNow = 0;
  let gateOpen = false, gateHideT = 0, coverUnsealed = false, coverTimer = 0; // two-step gate: 1) deep-pine cover -> 2) cream inner card -> 3) starry tree scene

  /* ---------------- DOM refs ---------------- */
  const el = {
    gate: $('#giftGate'), gateCover: $('#gateCover'), coverTo: $('#coverTo'), gateCard: $('#gateCard'), gateTo: $('#gateTo'), gateMsg: $('#gateMsg'), gateFrom: $('#gateFrom'),
    tools: $('#tools'), hint: $('#hint'), hintText: $('#hintText'),
    playDock: $('#playDock'), btnRehang: $('#btnRehang'), rehangLabel: $('#rehangLabel'), btnCrash: $('#btnCrash'), crashLabel: $('#crashLabel'),
    btnSound: $('#btnSound'), soundLabel: $('#soundLabel'), btnWrite: $('#btnWrite'),
    giftTip: $('#giftTip'), toast: $('#toast'),
    modal: $('#giftModal'), modalBackdrop: $('#giftBackdrop'), gbox: $('#gbox'), gcard: $('#gcard'),
    gcardImg: $('#gcardImg'), gcardName: $('#gcardName'), gcardNote: $('#gcardNote'), gcardFrom: $('#gcardFrom'), gcardBtn: $('#gcardBtn'), gcardClose: $('#gcardClose'),
    drawer: $('#drawer'), scrim: $('#scrim'), drawerClose: $('#drawerClose'),
    inTo: $('#inTo'), inFrom: $('#inFrom'), inMsg: $('#inMsg'), msgCount: $('#msgCount'),
    giftList: $('#giftList'), giftCount: $('#giftCount'), giftAdd: $('#giftAdd'), libCats: $('#libCats'), libList: $('#libList'),
    trackPills: $('#trackPills'), inMusic: $('#inMusic'), btnExport: $('#btnExport'), btnPreview: $('#btnPreview')
  };
  let drawerOpen = false, toastTimer = null;
  function toast(msg, ms) { el.toast.textContent = msg; el.toast.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), ms || 3200); }
  function updateText() {
    const to = data.to || '你', from = data.from || '我';
    // the recipient's name, the blessing and the sender's signature live on the greeting card (not on the web page itself)
    if (el.coverTo) el.coverTo.textContent = 'To ' + to;
    if (el.gateTo) el.gateTo.textContent = 'To ' + to;
    if (el.gateMsg) { el.gateMsg.textContent = data.msg || ''; el.gateMsg.style.display = data.msg ? '' : 'none'; }
    if (el.gateFrom) el.gateFrom.textContent = '—— ' + from;
    el.gcardFrom.textContent = '—— ' + from;
    document.title = '致' + to + ' · 星夜圣诞树';
    el.msgCount.textContent = (data.msg || '').length + ' / 80';
  }

  /* ============================================================
   *  Three.js scene
   * ============================================================ */
  const FOV = 38;
  const TIERS = [
    { yLow: 0.0,  yHigh: 1.85, Rb: 3.04, Rt: 0.56 },
    { yLow: 1.38, yHigh: 3.08, Rb: 2.60, Rt: 0.50 },
    { yLow: 2.58, yHigh: 4.18, Rb: 2.18, Rt: 0.44 },
    { yLow: 3.68, yHigh: 5.18, Rb: 1.78, Rt: 0.38 },
    { yLow: 4.70, yHigh: 6.12, Rb: 1.40, Rt: 0.30 },
    { yLow: 5.66, yHigh: 7.12, Rb: 1.04, Rt: 0.22 },
    { yLow: 6.62, yHigh: 8.36, Rb: 0.74, Rt: 0.02 }
  ];
  TIERS.forEach(T => { T.area = (T.Rb + T.Rt) * 0.5 * Math.hypot(T.yHigh - T.yLow, T.Rb - T.Rt); });
  const TIER_SUM = TIERS.reduce((a, T) => a + T.area, 0);
  const TIER_W = TIERS.map(T => T.area / TIER_SUM);
  function treeEnvRadius(y) {
    let m = 0;
    for (let i = 0; i < TIERS.length; i++) {
      const T = TIERS[i];
      if (y >= T.yLow && y <= T.yHigh) {
        const u = (y - T.yLow) / (T.yHigh - T.yLow);
        const r = T.Rt + (T.Rb - T.Rt) * Math.pow(1 - u, 0.86);
        if (r > m) m = r;
      }
    }
    return m || 0.04;
  }

  let renderer = null, scene = null, camera = null, post = null;
  let pointsMat = null, particleObjs = [];
  let galaxyObj = null, treeObj = null, dustObj = null;
  let starMesh = null, starRays = null, starGlow = null, starGlow2 = null;
  let snowGeo = null, snowMat = null, snowPts = null, flakes = [];
  let sleighGroup = null, caravanMesh = null, giftMeshes = [], giftScreens = [];
  let introBox = null, introGlow = null, introBoxTex = null, introBase = { x: 0, y: 0, z: 0 }, nebMats = [];
  // the entrance sparkles (ribbon & halo) live on their own overlay canvas without the long-exposure trail buffer,
  // so fast expanding sparkles never smear into streaks (fireworks keep their trail buffer on #fx)
  let introCv = document.getElementById('introFx'), introCtx = introCv ? introCv.getContext('2d') : null, introDpr = 1, introW = 1, introH = 1;
  let playCv = document.getElementById('playFx'), playCtx = playCv ? playCv.getContext('2d') : null, playDpr = 1, playW = 1, playH = 1;
  let dist = 17.4, camBaseY = 4.55, camLookY = 3.78;
  let camPar = { x: 0, y: 0 }, camParT = { x: 0, y: 0 }, lastPointer = -10, camShake = 0;
  // entrance timeline (seconds since page open):
  // 0–2.9s playful title letters (+music) → 2.75s glowing gift box → 3.45s ribbon swirl → 4.8s halo ring → 5.25–8.05s tree grows out of the swirling disc → 7.95s star → 8.55s sleigh departs
  const T = { TITLE_END: 2.9, BOX: 2.75, RIB0: 3.45, RIBDUR: 1.35, RING0: 4.8, RINGDUR: 1.15, TREE0: 5.25, TREE_END: 8.05, STAR: 7.95, SLEIGH: 8.55 };
  const sleigh = { state: 'wait', startAt: T.SLEIGH, t0: 0, dur: 3.0, scaleBase: 0.86, boxMul: 1.12, p0: null, p1: null, p2: null, emitAcc: 0, gaitPhase: 0.4, runBlend: 1, lastDraw: -1, pranceT: 0 };
  // interactive gift box (placed under the tree centre by Santa) + articulated Naiwa-Santa actor
  let placedBox = null, placedBoxTex = [], placedBoxBase = { x: 0, y: 0, z: 0 };
  const placedScreen = { x: 0, y: 0, r: 0, full: 0, vis: false };
  const boxState = { present: false, vis: 0, visT: 0, hover: 0, theme: 0, landedAt: 0 };
  let santaActor = null, santaCanvas = null, santaCtx = null, santaTex = null;
  let caravanCanvas = null, caravanCtx = null, caravanTex = null, caravanHasSanta = true;
  const santa = { startAt: Infinity, t0: 0, active: false, placed: false, walking: 0.55, walkDur: 2.05, asideDur: 0.5, stepPhase: 0, jumpT: 0, lastDraw: -1, mode: 'carry', facing: -1 };
  // finale after the gift is accepted: Santa walks back -> sleigh orbits tree 360° -> charges screen center -> glass shatter!
  const finale = { state: 'none', t0: 0, backDur: 1.55, orbitDur: 4.2, chargeDur: 1.12, p0: null, startAng: 0, whooshPlayed: false };
  let hoverBox = false, hoverPlay = false;
  const layout = {
    port: false,
    sleighPark: { fx: 0.795, fy: 0.685, z: 1.8 }, sleighStart: { fx: 1.0, fy: 0.94, z: 1.2 }, sleighCtrl: { fx: 0.92, fy: 0.80, z: 1.55 },
    sleighAwayCtrl: { fx: 0.46, fy: 0.85, z: 2.7 }, sleighAwayEnd: { fx: -0.45, fy: 0.74, z: 1.5 },
    box: { fx: 0.5, fy: 0.79, z: 2.3, size: 1.14 },
    santaStart: { fx: 0.862, fy: 0.785, z: 2.0, h: 1.62 }, santaStand: { fx: 0.588, fy: 0.795, z: 2.0 }
  };
  let starT = -1, starCheer = 0;
  let introHintShown = false, hintHideT = 0;

  const COL = {
    gold: ['#FFD580', '#FFC466', '#FFE3AD', '#F6B850', '#FFF0CF'].map(h => new THREE.Color(h)),
    champagne: ['#FFECD0', '#FFF4DE', '#FFDCA6'].map(h => new THREE.Color(h)),
    deepGreen: ['#1E7A52', '#2E9A68', '#1A6848', '#3EA874', '#26845A'].map(h => new THREE.Color(h)),
    green: ['#7AD88A', '#56C47E', '#A8E89C', '#42B078', '#C8F2B0'].map(h => new THREE.Color(h)),
    white: ['#FFFFFF', '#FFF8E8', '#EEF6FF'].map(h => new THREE.Color(h)),
    bauble: ['#FF586E', '#FFD47A', '#78C8FF', '#FFF2D6', '#D29CFF', '#FF8AB4'].map(h => new THREE.Color(h)),
    accent: ['#FF88B0', '#FF686E', '#B892FF', '#8CD8FF', '#8CF0D2', '#FFD68A'].map(h => new THREE.Color(h)),
    ice: ['#CFE8FF', '#ECF5FF', '#B8D8FF'].map(h => new THREE.Color(h)),
    violet: ['#C9B0FF', '#E6D9FF'].map(h => new THREE.Color(h))
  };
  function pickTier() { let r = Math.random(), acc = 0; for (let i = 0; i < TIERS.length; i++) { acc += TIER_W[i]; if (r <= acc) return i; } return TIERS.length - 1; }
  function foliageColor(isOuter) {
    const r = Math.random();
    if (isOuter) {
      if (r < 0.36) return pick(COL.gold);
      if (r < 0.62) return pick(COL.green);
      if (r < 0.80) return pick(COL.champagne);
      if (r < 0.90) return pick(COL.white);
      return pick(COL.accent);
    }
    if (r < 0.56) return pick(COL.deepGreen);
    if (r < 0.80) return pick(COL.green);
    if (r < 0.94) return pick(COL.gold);
    return pick(COL.champagne);
  }

  class PB {
    constructor() { this.pos = []; this.col = []; this.size = []; this.phase = []; this.speed = []; this.twk = []; this.kind = []; this.start = []; this.delay = []; this.swirl = []; this.n = 0; }
    add(x, y, z, c, s, o) {
      o = o || {};
      this.pos.push(x, y, z); const m = o.mult == null ? 1 : o.mult; this.col.push(c.r * m, c.g * m, c.b * m); this.size.push(s);
      this.phase.push(o.phase == null ? Math.random() * TAU : o.phase); this.speed.push(o.speed == null ? 1 : o.speed);
      this.twk.push(o.twk == null ? 0.4 : o.twk); this.kind.push(o.kind || 0);
      const st = o.start; if (st) this.start.push(st[0], st[1], st[2]); else this.start.push(x, y, z);
      this.delay.push(o.delay == null ? 0 : o.delay); this.swirl.push(o.swirl || 0); this.n++;
    }
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('aColor', new THREE.Float32BufferAttribute(this.col, 3));
      g.setAttribute('aSize', new THREE.Float32BufferAttribute(this.size, 1));
      g.setAttribute('aPhase', new THREE.Float32BufferAttribute(this.phase, 1));
      g.setAttribute('aSpeed', new THREE.Float32BufferAttribute(this.speed, 1));
      g.setAttribute('aTwinkle', new THREE.Float32BufferAttribute(this.twk, 1));
      g.setAttribute('aKind', new THREE.Float32BufferAttribute(this.kind, 1));
      g.setAttribute('aStart', new THREE.Float32BufferAttribute(this.start, 3));
      g.setAttribute('aDelay', new THREE.Float32BufferAttribute(this.delay, 1));
      g.setAttribute('aSwirl', new THREE.Float32BufferAttribute(this.swirl, 1));
      return g;
    }
  }

  const POINTS_VS = `
    uniform float uTime, uIntro, uPxPerWorld;
    attribute vec3 aColor, aStart;
    attribute float aSize, aPhase, aSpeed, aTwinkle, aKind, aDelay, aSwirl;
    varying vec3 vColor; varying float vBright; varying float vKind;
    void main(){
      // staggered per-particle window: low tiers / galaxy dust rise first, garlands wrap last
      float ip = clamp((uIntro - aDelay * 0.62) / 0.38, 0.0, 1.0);
      ip = ip * ip * (3.0 - 2.0 * ip);
      vec3 p = mix(aStart, position, ip);
      // spiral swirl around the tree axis that unwinds as the particle reaches its place
      float sw = aSwirl * (1.0 - ip);
      float cs = cos(sw), sn = sin(sw);
      p.xz = vec2(p.x * cs - p.z * sn, p.x * sn + p.z * cs);
      p.x += sin(uTime * 0.55 + aPhase * 1.7) * 0.012;
      p.y += cos(uTime * 0.45 + aPhase) * 0.012;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float tw = sin(uTime * aSpeed + aPhase);
      float twk = mix(1.0, 0.50 + 0.88 * pow(0.5 + 0.5 * tw, 2.3), aTwinkle);
      float sz = aSize * (0.84 + 0.26 * twk) * (0.35 + 0.65 * ip);
      gl_PointSize = clamp(sz * uPxPerWorld / max(0.1, -mv.z), 1.0, 150.0);
      vBright = mix(1.0, 0.55 + 0.85 * pow(0.5 + 0.5 * tw, 2.0), aTwinkle) * (0.22 + 0.78 * ip) * smoothstep(0.0, 0.08, ip);
      vColor = aColor; vKind = aKind;
    }`;
  const POINTS_FS = `
    varying vec3 vColor; varying float vBright; varying float vKind;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0;
      if (d > 1.0) discard;
      float core = smoothstep(0.46, 0.0, d);
      float halo = pow(max(0.0, 1.0 - d), 2.7) * 0.48;
      float inten = core * 0.90 + halo * 0.28;
      vec3 col = vColor * (0.62 + 0.80 * core);
      if (vKind > 1.5) {
        // Luminous glass ornament bauble: crisp glossy highlight + jewel body + soft aura
        float body = smoothstep(0.66, 0.36, d);
        float spec = smoothstep(0.24, 0.0, length(q - vec2(-0.12, -0.14)) * 2.0);
        inten = body * 0.86 + pow(max(0.0, 1.0 - d), 2.2) * 0.34;
        col = vColor * (0.72 + 0.48 * body) + vec3(1.0, 0.98, 0.94) * spec * 0.95;
      } else if (vKind > 0.5) {
        // Ultra-crisp 4-point diamond star glint + subtle diagonal diffraction
        vec2 a = abs(q);
        float cross4 = exp(-a.x * 26.0) * exp(-a.y * 5.4) + exp(-a.y * 26.0) * exp(-a.x * 5.4);
        vec2 qr = vec2(q.x + q.y, q.x - q.y) * 0.7071;
        vec2 ar = abs(qr);
        float crossD = (exp(-ar.x * 28.0) * exp(-ar.y * 9.5) + exp(-ar.y * 28.0) * exp(-ar.x * 9.5)) * 0.38;
        inten += (cross4 + crossD) * 0.62;
        col += vec3(1.0, 0.96, 0.88) * (cross4 + crossD) * 0.45;
      }
      gl_FragColor = vec4(col * inten * vBright, 1.0);
    }`;
  const SNOW_VS = `
    uniform float uPxPerWorld, uTime;
    attribute float aSize, aAlpha, aPhase, aType, aRot, aRotSpd, aTilt;
    varying float vAlpha, vType, vRot, vTilt, vDepthWarm;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float depth = max(0.2, -mv.z);
      gl_PointSize = clamp(aSize * uPxPerWorld / depth, 2.0, 96.0);
      vAlpha = aAlpha;
      vType = aType;
      vRot = aRot + uTime * aRotSpd;
      // gentle 3D tumbling foreshortening (never flattens completely)
      vTilt = 0.58 + 0.42 * abs(cos(uTime * aTilt + aPhase));
      // flakes passing near the warm golden tree catch a subtle champagne tint
      float nearTree = exp(-dot(position.xz, position.xz) * 0.045) * smoothstep(-0.8, 3.0, position.y) * smoothstep(10.0, 6.0, position.y);
      vDepthWarm = nearTree;
    }`;
  const SNOW_FS = `
    uniform sampler2D tSnow;
    varying float vAlpha, vType, vRot, vTilt, vDepthWarm;
    void main(){
      vec2 q = gl_PointCoord - 0.5;
      float cs = cos(vRot), sn = sin(vRot);
      vec2 qr = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
      // subtle 3D flutter foreshortening on crystal flakes (types 0,1,2)
      if (vType < 2.5) qr.y /= max(0.55, vTilt);
      if (abs(qr.x) > 0.49 || abs(qr.y) > 0.49) discard;
      float col = mod(vType, 2.0);
      float row = floor(vType * 0.5);
      vec2 uv = (qr + 0.5) * 0.5 + vec2(col * 0.5, (1.0 - row) * 0.5);
      vec4 tex = texture2D(tSnow, uv);
      float a = tex.a * vAlpha;
      if (a < 0.008) discard;
      // Cool crisp moonlight ice-white, gently kissed by warm tree candlelight nearby
      vec3 coolIce = vec3(0.88, 0.94, 1.0);
      vec3 warmBounce = vec3(1.0, 0.94, 0.84);
      vec3 rgb = mix(coolIce, warmBounce, vDepthWarm * 0.55) * (0.88 + 0.12 * tex.r);
      gl_FragColor = vec4(rgb, a);
    }`;

  /* ---------------- particle builders ---------------- */
  function buildFoliage(n) {
    const pb = new PB();
    // every particle rises out of a swirling vortex at the tree base (ribbon/disc → tree grows)
    const vortexStart = (rMin, rSpan, yMin, ySpan) => {
      const rad = rMin + Math.pow(Math.random(), 0.72) * rSpan, th = Math.random() * TAU;
      return [Math.cos(th) * rad, yMin + Math.random() * ySpan, Math.sin(th) * rad];
    };
    const sample = () => {
      const i = pickTier(), T = TIERS[i];
      const u = Math.pow(Math.random(), 1.08);
      const yBase = T.yLow + u * (T.yHigh - T.yLow);
      const rSurf = T.Rt + (T.Rb - T.Rt) * Math.pow(1 - u, 0.84);
      const th = Math.random() * TAU;
      // Sculpted drooping spruce-bough fronds (7-9 natural branch lobes per tier!)
      const nBoughs = 9 - Math.floor(i * 0.45);
      const boughWave = 0.5 + 0.5 * Math.cos(th * nBoughs + i * 1.45);
      const ruf = 1 + (0.04 + 0.085 * Math.pow(1 - u, 2.0)) * (boughWave - 0.35) + 0.018 * Math.sin(th * (nBoughs * 2 + 1) - i * 2.1);
      const q = Math.random(); let rad, isOuter = false;
      if (q < 0.64) { rad = rSurf * ruf * (1 + gauss() * 0.026) + gauss() * 0.016; isOuter = true; }
      else if (q < 0.92) { rad = rSurf * ruf * Math.pow(Math.random(), 0.58) * 0.96; isOuter = false; }
      else { rad = rSurf * ruf * (1.02 + Math.random() * 0.09); isOuter = true; }
      // Graceful outward bough droop (tips dip softly downward like real evergreen branches)
      const droop = -0.14 * Math.pow(clamp(rad / Math.max(0.25, T.Rb), 0, 1.1), 1.7) * (1 - u * 0.72) * (0.65 + 0.35 * boughWave);
      return [Math.cos(th) * rad, Math.max(-0.08, yBase + droop + gauss() * 0.020), Math.sin(th) * rad, isOuter];
    };
    for (let k = 0; k < n; k++) {
      const p = sample();
      const isOuter = p[3];
      let kind = 0, size, mult, twk, speed, col;
      const r0 = Math.random();
      if (isOuter && r0 < 0.011) {
        // Luminous jewel-toned glass ornament baubles nestled on outer boughs
        kind = 2;
        size = 0.082 + Math.random() * 0.055;
        col = pick(COL.bauble);
        mult = 1.05; twk = 0.25 + Math.random() * 0.35; speed = 0.8 + Math.random() * 1.2;
      } else if (isOuter && r0 < 0.024) {
        // Crisp 4-point diamond fairy-light sparkles
        kind = 1;
        size = 0.068 + Math.random() * 0.055;
        col = Math.random() < 0.65 ? pick(COL.champagne) : pick(COL.gold);
        mult = 1.10; twk = 0.85 + Math.random() * 0.5; speed = 1.3 + Math.random() * 2.0;
      } else {
        col = foliageColor(isOuter);
        size = isOuter ? (0.016 + Math.pow(Math.random(), 2.1) * 0.026) : (0.018 + Math.pow(Math.random(), 1.9) * 0.024);
        if (Math.random() < 0.04) size += 0.014;
        kind = isOuter && Math.random() < 0.012 ? 1 : 0;
        if (kind) { size = 0.058 + Math.random() * 0.045; mult = 0.98; twk = 0.7 + Math.random() * 0.5; }
        else { mult = isOuter ? (0.64 + Math.random() * 0.42) : (0.42 + Math.random() * 0.32); twk = Math.random() * 0.55 + 0.05; }
        speed = 0.55 + Math.random() * 1.85;
      }
      pb.add(p[0], p[1], p[2], col, size, { kind, mult, twk, speed, start: vortexStart(0.2, 3.5, 0.06, 0.55), swirl: 2.0 + Math.random() * 1.9, delay: clamp(0.08 + 0.80 * clamp(p[1] / 8.35, 0, 1) + rnd(-0.03, 0.03), 0, 0.98) });
    }
    // Silky draped double-helix champagne-gold & pearl ribbon garlands wrapping the tree
    const nG = Math.round(n * 0.095);
    for (let k = 0; k < nG; k++) {
      const g = k % 3, t = 0.015 + Math.random() * 0.965;
      const yRaw = 0.28 + t * 7.80;
      const swag = -0.075 * Math.abs(Math.sin(t * TAU * 4.5 + g * 1.1));
      const y = yRaw + swag;
      const env = treeEnvRadius(yRaw);
      const th = g * TAU / 3 + t * TAU * 2.08 + 0.3 + gauss() * 0.018;
      const rad = env * 1.032 + 0.04 + gauss() * 0.024;
      const spark = Math.random() < 0.19;
      const col = spark ? pick(COL.white) : (g === 2 ? (Math.random() < 0.65 ? pick(COL.champagne) : pick(COL.ice)) : (Math.random() < 0.64 ? pick(COL.gold) : pick(COL.champagne)));
      const size = spark ? 0.058 + Math.random() * 0.048 : 0.020 + Math.random() * 0.018;
      pb.add(Math.cos(th) * rad, y + gauss() * 0.016, Math.sin(th) * rad, col, size, {
        kind: spark ? 1 : 0, mult: spark ? 1.02 : 0.88, twk: spark ? 0.65 + Math.random() * 0.5 : 0.25 + Math.random() * 0.4,
        speed: 1 + Math.random() * 1.8, start: vortexStart(1.0, 2.6, 0.1, 0.5), swirl: 2.4 + Math.random() * 1.3, delay: clamp(0.80 + t * 0.19 + rnd(-0.015, 0.015), 0, 0.995)
      });
    }
    return pb.geometry();
  }

  function buildGalaxy(n) {
    const pb = new PB();
    const vortex = (rMin, rSpan, yMin, ySpan) => { const rad = rMin + Math.pow(Math.random(), 0.8) * rSpan, ang = Math.random() * TAU; return [Math.cos(ang) * rad, yMin + Math.random() * ySpan, Math.sin(ang) * rad]; };
    const nArms = Math.round(n * 0.46), nRings = Math.round(n * 0.26), nDust = n - nArms - nRings;
    const armCols = [pick(COL.gold), pick(COL.champagne), pick(COL.white), pick(COL.gold)];
    // spiral arms
    for (let k = 0; k < nArms; k++) {
      const arm = k % 4, t = Math.pow(Math.random(), 0.62), r = 0.55 + t * 6.9 + gauss() * 0.05;
      const spread = 0.14 + 0.30 * t, th = arm * Math.PI / 2 + 0.5 + t * 3.85 + gauss() * spread;
      const x = Math.cos(th) * r, z = Math.sin(th) * r, y = -0.035 + gauss() * 0.055 - Math.random() * 0.12;
      const rc = Math.random(); let col;
      if (rc < 0.55) col = pick(armCols); else if (rc < 0.80) col = pick(COL.green); else if (rc < 0.90) col = pick(COL.accent); else col = pick(COL.ice);
      const spark = Math.random() < 0.028;
      const size = spark ? 0.05 + Math.random() * 0.035 : 0.013 + Math.pow(Math.random(), 2.1) * 0.026;
      pb.add(x, y, z, col, size, {
        kind: spark ? 1 : 0, mult: spark ? 0.95 : 0.42 + Math.random() * 0.36, twk: 0.22 + Math.random() * 0.62, speed: 0.6 + Math.random() * 1.9,
        start: vortex(1.8, 1.7, 0.05, 0.35), swirl: 1.4 + Math.random() * 1.8, delay: Math.random() * 0.26
      });
    }
    // concentric ripple rings (the "12 rings" pedestal)
    const K = 12, rw = []; let rsum = 0;
    for (let k = 0; k < K; k++) { const w = Math.pow(1 - k / 15, 1.25); rw.push(w); rsum += w; }
    for (let k = 0; k < nRings; k++) {
      let rr = Math.random(), rk = 0; for (let i = 0; i < K; i++) { rr -= rw[i] / rsum; if (rr <= 0) { rk = i; break; } rk = i; }
      const base = 0.82 + rk * 0.5, th = Math.random() * TAU;
      const r = base + 0.045 * Math.sin(th * 6 + rk * 1.4) + gauss() * 0.03;
      const x = Math.cos(th) * r, z = Math.sin(th) * r, y = -0.075 - rk * 0.011 + gauss() * 0.02;
      const col = rk % 2 === 0 ? pick(COL.gold) : (Math.random() < 0.55 ? pick(COL.champagne) : pick(COL.green));
      pb.add(x, y, z, col, 0.014 + Math.random() * 0.016, {
        mult: 0.42 + Math.random() * 0.34, twk: 0.25 + Math.random() * 0.55, speed: 0.7 + Math.random() * 1.6,
        start: vortex(2.0, 1.6, 0.06, 0.3), swirl: 1.6 + Math.random() * 1.5, delay: Math.random() * 0.26
      });
    }
    // scattered dust
    for (let k = 0; k < nDust; k++) {
      const r = 1.0 + Math.pow(Math.random(), 1.9) * 7.2, th = Math.random() * TAU;
      const x = Math.cos(th) * r, z = Math.sin(th) * r, y = -0.06 + gauss() * 0.18;
      const col = Math.random() < 0.6 ? pick(COL.champagne) : (Math.random() < 0.5 ? pick(COL.white) : pick(COL.gold));
      pb.add(x, y, z, col, 0.013 + Math.pow(Math.random(), 2) * 0.02, {
        mult: 0.28 + Math.random() * 0.34, twk: 0.3 + Math.random() * 0.55, speed: 0.6 + Math.random() * 1.8,
        start: vortex(1.6, 2.6, 0.04, 0.5), swirl: 1.0 + Math.random() * 1.6, delay: Math.random() * 0.3
      });
    }
    return pb.geometry();
  }

  function buildDust(n) {
    const pb = new PB();
    const nFar = Math.round(n * 0.86), nNear = n - nFar;
    const farCols = [pick(COL.white), pick(COL.ice), pick(COL.gold), pick(COL.violet), pick(COL.champagne)];
    for (let k = 0; k < nFar; k++) {
      const x = rnd(-28, 28), y = rnd(-4, 17), z = rnd(-26, -6);
      const spark = Math.random() < 0.04;
      const col = pick(farCols);
      pb.add(x, y, z, col, spark ? 0.07 + Math.random() * 0.07 : 0.02 + Math.pow(Math.random(), 2) * 0.05, {
        kind: spark ? 1 : 0, mult: spark ? 0.85 : 0.30 + Math.random() * 0.44, twk: 0.45 + Math.random() * 0.55, speed: 0.4 + Math.random() * 2.2, delay: 0
      });
    }
    for (let k = 0; k < nNear; k++) {
      const x = rnd(-11, 11), y = rnd(-2, 10.5), z = rnd(-2.5, 6);
      pb.add(x, y, z, pick(COL.champagne), 0.02 + Math.random() * 0.026, { mult: 0.26 + Math.random() * 0.3, twk: 0.35 + Math.random() * 0.5, speed: 0.5 + Math.random() * 1.5, delay: 0 });
    }
    return pb.geometry();
  }

  function buildSnow(n) {
    flakes = [];
    const pos = new Float32Array(n * 3), aSize = new Float32Array(n), aAlpha = new Float32Array(n);
    const aPhase = new Float32Array(n), aType = new Float32Array(n), aRot = new Float32Array(n), aRotSpd = new Float32Array(n), aTilt = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const layer = Math.random();
      let z, type, size, alpha, vy;
      if (layer < 0.38) {
        // Far atmospheric flurries (tiny, slow, soft bokeh)
        z = rnd(-5.8, -1.6); type = Math.random() < 0.72 ? 3 : Math.floor(rnd(3));
        size = type === 3 ? rnd(0.055, 0.105) : rnd(0.11, 0.17);
        alpha = rnd(0.24, 0.48); vy = rnd(0.18, 0.36);
      } else if (layer < 0.84) {
        // Mid-field crisp realistic dendritic snow crystals (rotating & tumbling gently)
        z = rnd(-1.6, 2.8); type = Math.random() < 0.62 ? Math.floor(rnd(3)) : 3;
        size = type === 3 ? rnd(0.07, 0.13) : rnd(0.15, 0.27);
        alpha = type === 3 ? rnd(0.36, 0.68) : rnd(0.42, 0.76);
        vy = type === 3 ? rnd(0.28, 0.54) : rnd(0.16, 0.34);
      } else {
        // Near-camera foreground shallow-DOF soft bokeh flakes (larger, gentle parallax)
        z = rnd(2.8, 6.2); type = Math.random() < 0.78 ? 3 : Math.floor(rnd(3));
        size = type === 3 ? rnd(0.14, 0.26) : rnd(0.20, 0.30);
        alpha = type === 3 ? rnd(0.18, 0.40) : rnd(0.30, 0.56);
        vy = rnd(0.34, 0.68);
      }
      const f = {
        x: rnd(-12.5, 12.5), y: rnd(-3.4, 11.0), z, baseX: 0,
        vy, vxDrift: rnd(-0.18, -0.05), sway: rnd(0.30, 1.05), swaySpd: rnd(0.28, 0.82), phase: rnd(TAU),
        size, type, alpha, rot: rnd(TAU), rotSpd: (Math.random() < 0.5 ? -1 : 1) * rnd(0.18, 0.72), tilt: rnd(0.45, 1.25)
      };
      f.baseX = f.x; flakes.push(f);
      pos[i * 3] = f.x; pos[i * 3 + 1] = f.y; pos[i * 3 + 2] = f.z;
      aSize[i] = f.size; aAlpha[i] = f.alpha; aPhase[i] = f.phase; aType[i] = f.type;
      aRot[i] = f.rot; aRotSpd[i] = f.rotSpd; aTilt[i] = f.tilt;
    }
    snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snowGeo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
    snowGeo.setAttribute('aAlpha', new THREE.BufferAttribute(aAlpha, 1));
    snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(aPhase, 1));
    snowGeo.setAttribute('aType', new THREE.BufferAttribute(aType, 1));
    snowGeo.setAttribute('aRot', new THREE.BufferAttribute(aRot, 1));
    snowGeo.setAttribute('aRotSpd', new THREE.BufferAttribute(aRotSpd, 1));
    snowGeo.setAttribute('aTilt', new THREE.BufferAttribute(aTilt, 1));
    const snowAtlasTex = new THREE.CanvasTexture(SPR.makeSnowAtlasCanvas(512));
    snowAtlasTex.colorSpace = THREE.SRGBColorSpace;
    snowAtlasTex.minFilter = THREE.LinearMipmapLinearFilter;
    snowAtlasTex.magFilter = THREE.LinearFilter;
    snowMat = new THREE.ShaderMaterial({
      uniforms: { uPxPerWorld: { value: 1000 }, uTime: { value: 0 }, tSnow: { value: snowAtlasTex } },
      vertexShader: SNOW_VS, fragmentShader: SNOW_FS,
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.NormalBlending
    });
    snowPts = new THREE.Points(snowGeo, snowMat);
    snowPts.frustumCulled = false; snowPts.renderOrder = 50; scene.add(snowPts);
  }
  function updateSnow(dt) {
    if (!snowGeo) return;
    if (snowMat) snowMat.uniforms.uTime.value = elapsed;
    const pos = snowGeo.attributes.position.array;
    const gust = Math.sin(elapsed * 0.24) * 0.22 + Math.sin(elapsed * 0.63 + 1.4) * 0.09;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y -= f.vy * dt;
      f.baseX += (f.vxDrift + gust * 0.45) * dt;
      f.x = f.baseX + Math.sin(elapsed * f.swaySpd + f.phase) * f.sway + Math.cos(elapsed * f.swaySpd * 1.7 + f.phase * 1.3) * f.sway * 0.22;
      if (f.y < -3.4) { f.y = 10.8 + Math.random() * 0.8; f.baseX = rnd(-12.5, 13.5); }
      if (f.baseX < -13.5) f.baseX += 27.0;
      else if (f.baseX > 13.5) f.baseX -= 27.0;
      pos[i * 3] = f.x; pos[i * 3 + 1] = f.y; pos[i * 3 + 2] = f.z;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  /* ---------------- post-processing ---------------- */
  const POST_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function createPost() {
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadScene = new THREE.Scene();
    const quad = new THREE.Mesh(quadGeo, null); quad.frustumCulled = false; quadScene.add(quad);
    const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, type: THREE.HalfFloatType };
    const mk = () => new THREE.WebGLRenderTarget(4, 4, rtOpts);
    const main = mk(), hA = mk(), hB = mk(), qA = mk(), qB = mk(), eA = mk(), eB = mk();
    const extractMat = new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 0.62 }, uKnee: { value: 0.5 } },
      vertexShader: POST_VS,
      fragmentShader: `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold, uKnee;
        void main(){
          vec3 c = texture2D(tSrc, vUv + uTexel * vec2(0.5, 0.5)).rgb;
          c += texture2D(tSrc, vUv + uTexel * vec2(-0.5, 0.5)).rgb;
          c += texture2D(tSrc, vUv + uTexel * vec2(0.5, -0.5)).rgb;
          c += texture2D(tSrc, vUv + uTexel * vec2(-0.5, -0.5)).rgb;
          c *= 0.25;
          float br = max(c.r, max(c.g, c.b));
          c *= smoothstep(uThreshold, uThreshold + uKnee, br);
          gl_FragColor = vec4(c, 1.0);
        }`, depthTest: false, depthWrite: false
    });
    const blurMat = new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } },
      vertexShader: POST_VS,
      fragmentShader: `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uDir;
        void main(){
          vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
          c += (texture2D(tSrc, vUv + uDir * 1.3846).rgb + texture2D(tSrc, vUv - uDir * 1.3846).rgb) * 0.316216;
          c += (texture2D(tSrc, vUv + uDir * 3.2308).rgb + texture2D(tSrc, vUv - uDir * 3.2308).rgb) * 0.070270;
          gl_FragColor = vec4(c, 1.0);
        }`, depthTest: false, depthWrite: false
    });
    const compMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null }, tA: { value: null }, tB: { value: null }, tC: { value: null },
        uTime: { value: 0 }, uExposure: { value: 1.00 }, uA: { value: 0.16 }, uB: { value: 0.19 }, uC: { value: 0.20 },
        uGrain: { value: 0.014 }, uVig: { value: 0.6 }, uSat: { value: 1.15 }
      },
      vertexShader: POST_VS,
      fragmentShader: `varying vec2 vUv; uniform sampler2D tScene, tA, tB, tC;
        uniform float uTime, uExposure, uA, uB, uC, uGrain, uVig, uSat;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 c = texture2D(tScene, vUv).rgb;
          c += texture2D(tA, vUv).rgb * uA;
          c += texture2D(tB, vUv).rgb * uB;
          c += texture2D(tC, vUv).rgb * uC;
          c *= uExposure;
          c = c / (1.0 + c * 0.2);
          c = pow(max(c, 0.0), vec3(1.0 / 2.2));
          float l = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(vec3(l), c, uSat);
          vec2 q = vUv - 0.5;
          float vg = smoothstep(0.92, 0.28, length(q * vec2(1.12, 1.0)));
          c *= mix(1.0, vg, uVig);
          float n = hash(vUv * vec2(1247.0, 1663.0) + fract(uTime) * 41.0) - 0.5;
          c += n * uGrain;
          gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
        }`, depthTest: false, depthWrite: false
    });
    const sz = { full: [4, 4], half: [2, 2], q: [1, 1], e: [1, 1] };
    function setSize(w, h) {
      const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1);
      const qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2);
      const ew = Math.max(2, w >> 3), eh = Math.max(2, h >> 3);
      main.setSize(w, h); hA.setSize(hw, hh); hB.setSize(hw, hh); qA.setSize(qw, qh); qB.setSize(qw, qh); eA.setSize(ew, eh); eB.setSize(ew, eh);
      sz.full = [w, h]; sz.half = [hw, hh]; sz.q = [qw, qh]; sz.e = [ew, eh];
    }
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target || null); renderer.render(quadScene, quadCam); }
    function blur(src, tmp, dst, w, h, dir, scale) {
      blurMat.uniforms.tSrc.value = src.texture; blurMat.uniforms.uDir.value.set(scale / w, 0); pass(blurMat, tmp);
      blurMat.uniforms.tSrc.value = tmp.texture; blurMat.uniforms.uDir.value.set(0, scale / h); pass(blurMat, dst);
    }
    function render() {
      renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
      // bright extract + downsample to half
      extractMat.uniforms.tSrc.value = main.texture; extractMat.uniforms.uTexel.value.set(1 / sz.full[0], 1 / sz.full[1]);
      extractMat.uniforms.uThreshold.value = 0.80; extractMat.uniforms.uKnee.value = 0.45; pass(extractMat, hA);
      blur(hA, hB, hA, sz.half[0], sz.half[1], 0, 1.0);
      // quarter
      extractMat.uniforms.tSrc.value = hA.texture; extractMat.uniforms.uTexel.value.set(1 / sz.half[0], 1 / sz.half[1]);
      extractMat.uniforms.uThreshold.value = -1.0; extractMat.uniforms.uKnee.value = 0.001; pass(extractMat, qA);
      blur(qA, qB, qA, sz.q[0], sz.q[1], 0, 1.25);
      // eighth
      extractMat.uniforms.tSrc.value = qA.texture; extractMat.uniforms.uTexel.value.set(1 / sz.q[0], 1 / sz.q[1]);
      extractMat.uniforms.uThreshold.value = -1.0; extractMat.uniforms.uKnee.value = 0.001; pass(extractMat, eA);
      blur(eA, eB, eA, sz.e[0], sz.e[1], 0, 1.7);
      compMat.uniforms.tScene.value = main.texture; compMat.uniforms.tA.value = hA.texture; compMat.uniforms.tB.value = qA.texture; compMat.uniforms.tC.value = eA.texture;
      compMat.uniforms.uTime.value = elapsed;
      pass(compMat, null);
    }
    return { setSize, render };
  }

  /* ---------------- GL init & scene assembly ---------------- */
  function detectTier() {
    const q = IS_EXPORT ? null : params.get('tier');
    if (q === 'high' || q === 'mid' || q === 'low') return q;
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    const mobileUA = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    if (!coarse && cores >= 8 && !mobileUA) return 'high';
    if (cores <= 4 || mem <= 4) return 'low';
    return 'mid';
  }
  function initGL() {
    state.tier = detectTier();
    state.quality = state.tier;
    state.dprCap = state.tier === 'high' ? 2 : state.tier === 'mid' ? 1.5 : 1.25;
    const canvas = $('#gl');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x020405, 1);
    renderer.toneMapping = THREE.NoToneMapping;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

    const counts = state.tier === 'high' ? { foliage: 58000, galaxy: 32000, dust: 5200, snow: 320 }
      : state.tier === 'mid' ? { foliage: 36000, galaxy: 19000, dust: 3400, snow: 210 }
        : { foliage: 20000, galaxy: 10500, dust: 1900, snow: 130 };
    state.counts = counts;

    pointsMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uIntro: { value: 0 }, uPxPerWorld: { value: 1000 } },
      vertexShader: POINTS_VS, fragmentShader: POINTS_FS,
      transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor
    });

    // background nebula layers (very subtle)
    const neb = [
      { pos: [-9.0, 8.6, -24], size: [52, 40], stops: [[0, 'rgba(20,66,60,.5)'], [0.45, 'rgba(10,32,30,.2)'], [1, 'rgba(0,0,0,0)']], op: 0.40 },
      { pos: [1.0, 0.2, -23], size: [48, 30], stops: [[0, 'rgba(80,50,24,.46)'], [0.5, 'rgba(30,20,10,.16)'], [1, 'rgba(0,0,0,0)']], op: 0.30 },
      { pos: [10.5, 8.8, -25], size: [36, 36], stops: [[0, 'rgba(40,28,72,.42)'], [0.5, 'rgba(16,10,32,.14)'], [1, 'rgba(0,0,0,0)']], op: 0.30 }
    ];
    nebMats = [];
    neb.forEach((n, i) => {
      const tex = new THREE.CanvasTexture(SPR.makeRadial(256, n.stops)); tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(n.size[0], n.size[1]), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
      m.position.set(n.pos[0], n.pos[1], n.pos[2]); m.renderOrder = -10; scene.add(m);
      // layer #2 is the warm golden haze behind the tree: it fades away completely once the tree has finished growing
      m.material.userData = { baseOp: n.op, warm: i === 1 }; nebMats.push(m.material);
    });

    // particles
    const addPoints = (geo, order, rotY) => { const p = new THREE.Points(geo, pointsMat); p.frustumCulled = false; p.renderOrder = order; if (rotY) p.rotation.y = rotY; scene.add(p); return p; };
    dustObj = addPoints(buildDust(counts.dust), 1);
    galaxyObj = addPoints(buildGalaxy(counts.galaxy), 2);
    treeObj = addPoints(buildFoliage(counts.foliage), 3);

    // Refined 8-point Crystal Snowflake & Filigree Lantern Finial topper (smaller, crisp, restrained warm glow)
    const starTex = new THREE.CanvasTexture(SPR.makeTopperCanvas(512)); starTex.colorSpace = THREE.SRGBColorSpace;
    starMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.26), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, blending: THREE.NormalBlending, depthTest: false, depthWrite: false, toneMapped: false }));
    starMesh.position.set(0, 8.52, 0.28); starMesh.renderOrder = 12; scene.add(starMesh);
    const raysTex = new THREE.CanvasTexture(SPR.makeRaysCanvas(512)); raysTex.colorSpace = THREE.SRGBColorSpace;
    starRays = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), new THREE.MeshBasicMaterial({ map: raysTex, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
    starRays.position.set(0, 8.52, 0.24); starRays.renderOrder = 11; scene.add(starRays);
    const glowTex = new THREE.CanvasTexture(SPR.makeRadial(256, [[0, 'rgba(255,232,182,.78)'], [0.30, 'rgba(246,196,112,.34)'], [0.65, 'rgba(220,156,74,.08)'], [1, 'rgba(0,0,0,0)']])); glowTex.colorSpace = THREE.SRGBColorSpace;
    starGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
    starGlow.position.set(0, 8.52, 0.22); starGlow.renderOrder = 10; scene.add(starGlow);

    // snow
    buildSnow(counts.snow);

    // santa sleigh + live animated galloping reindeer caravan + decorative cargo boxes
    const maxAniso2 = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    sleighGroup = new THREE.Group(); sleighGroup.visible = false; scene.add(sleighGroup);
    caravanCanvas = document.createElement('canvas'); caravanCanvas.width = SANTA.ART.W; caravanCanvas.height = SANTA.ART.H;
    caravanCtx = caravanCanvas.getContext('2d');
    SANTA.drawCaravanFrame(caravanCtx, { withSanta: true, gaitPhase: sleigh.gaitPhase, runBlend: 1 });
    caravanTex = new THREE.CanvasTexture(caravanCanvas); caravanTex.colorSpace = THREE.SRGBColorSpace; caravanTex.anisotropy = maxAniso2;
    caravanHasSanta = true;
    caravanMesh = new THREE.Mesh(new THREE.PlaneGeometry(SANTA.ART.planeW, SANTA.ART.planeH), new THREE.MeshBasicMaterial({ map: caravanTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    caravanMesh.renderOrder = 30; caravanMesh.frustumCulled = false; sleighGroup.add(caravanMesh);
    const K = SANTA.ART.planeW / SANTA.ART.W; // world units per art pixel
    SANTA.CARGO.forEach((c, i) => {
      const bTex = new THREE.CanvasTexture(SANTA.makeGiftBoxCanvas(i)); bTex.colorSpace = THREE.SRGBColorSpace; bTex.anisotropy = maxAniso2;
      const w = c.size, h = c.size * 240 / 256;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: bTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      const lx = (c.x - SANTA.ART.W / 2) * K, ly = (SANTA.ART.H / 2 - c.y) * K;
      m.position.set(lx, ly, 0.02 + i * 0.01); m.rotation.z = c.rot; m.renderOrder = 31 + i; m.frustumCulled = false;
      m.userData = { lx, ly, rot: c.rot, w, h, idx: i };
      sleighGroup.add(m); giftMeshes.push(m);
    });
    // interactive gift box placed at the tree base centre
    placedBoxTex = BOX_MODAL.map((_, i) => { const t = new THREE.CanvasTexture(SANTA.makeGiftBoxCanvas(i)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso2; return t; });
    placedBox = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.14 * 240 / 256), new THREE.MeshBasicMaterial({ map: placedBoxTex[0], transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    placedBox.renderOrder = 36; placedBox.frustumCulled = false; placedBox.visible = false; scene.add(placedBox);
    // Live articulated Naiwa-Santa actor (independent stepping feet, swinging arms, jiggling pompom, blinking eyes!)
    santaCanvas = document.createElement('canvas'); santaCanvas.width = 480; santaCanvas.height = 560;
    santaCtx = santaCanvas.getContext('2d');
    SANTA.drawSantaActorFrame(santaCtx, { mode: 'carry', phase: 0, time: 0, facing: -1 });
    santaTex = new THREE.CanvasTexture(santaCanvas); santaTex.colorSpace = THREE.SRGBColorSpace; santaTex.anisotropy = maxAniso2;
    santaActor = new THREE.Mesh(new THREE.PlaneGeometry(1, 560 / 480), new THREE.MeshBasicMaterial({ map: santaTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    santaActor.renderOrder = 37; santaActor.frustumCulled = false; santaActor.visible = false; scene.add(santaActor);
    if (SANTA.onNaiwaReady) SANTA.onNaiwaReady(() => {
      if (caravanCtx && caravanTex) { SANTA.drawCaravanFrame(caravanCtx, { withSanta: caravanHasSanta, gaitPhase: sleigh.gaitPhase, runBlend: sleigh.runBlend }); caravanTex.needsUpdate = true; }
      if (santaCtx && santaTex) { SANTA.drawSantaActorFrame(santaCtx, { mode: santa.mode, phase: santa.stepPhase, time: elapsed, facing: santa.facing, jumpT: santa.jumpT }); santaTex.needsUpdate = true; }
    });
    // the glowing gift box that opens the entrance (before the ribbon swirl & the tree)
    introBoxTex = new THREE.CanvasTexture(SANTA.makeGiftBoxCanvas(0)); introBoxTex.colorSpace = THREE.SRGBColorSpace; introBoxTex.anisotropy = maxAniso2;
    introBox = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56 * 240 / 256), new THREE.MeshBasicMaterial({ map: introBoxTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    introBox.renderOrder = 44; introBox.frustumCulled = false; introBox.visible = false; scene.add(introBox);
    introGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
    introGlow.renderOrder = 43; introGlow.frustumCulled = false; scene.add(introGlow);

    post = createPost();
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) { try { new ResizeObserver(resize).observe(document.body); } catch (e) { /* ignore */ } }
  }

  function baseCam() { camera.position.set(0, camBaseY, dist); camera.lookAt(0, camLookY, 0); camera.updateMatrixWorld(); }
  function worldFromScreen(fx, fy, z) {
    const v = new THREE.Vector3(fx * 2 - 1, 1 - fy * 2, 0.5).unproject(camera);
    const dir = v.sub(camera.position).normalize();
    const t = (z - camera.position.z) / dir.z;
    return camera.position.clone().addScaledVector(dir, t);
  }
  let _right = new THREE.Vector3(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
  function resize() {
    if (!renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, state.dprCap);
    const bw = Math.max(2, Math.round(w * dpr)), bh = Math.max(2, Math.round(h * dpr));
    renderer.setSize(bw, bh, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const tanH = Math.tan(FOV * Math.PI / 360);
    const port = aspect < 0.8;
    const needH = port ? 6.85 : 6.0, needW = port ? 3.12 : 4.2;
    dist = Math.max(needH / tanH, needW / (aspect * tanH)) + 1.35;
    camBaseY = port ? 4.82 : 4.8; camLookY = port ? 3.88 : 4.02;
    camera.near = 0.1; camera.far = 220; camera.updateProjectionMatrix();
    baseCam();
    post.setSize(bw, bh);
    const pxPerWorld = bh / (2 * tanH);
    pointsMat.uniforms.uPxPerWorld.value = pxPerWorld;
    if (snowMat) snowMat.uniforms.uPxPerWorld.value = pxPerWorld;
    if (fx) { fx.resize(w, h, dpr); fx.density = state.tier === 'high' ? 1 : state.tier === 'mid' ? 0.78 : 0.55; }
    if (introCv && fx) { introDpr = fx.dpr; introW = w; introH = h; introCv.width = Math.max(2, Math.round(w * introDpr)); introCv.height = Math.max(2, Math.round(h * introDpr)); }
    if (playCv && fx) { playDpr = fx.dpr; playW = w; playH = h; playCv.width = Math.max(2, Math.round(w * playDpr)); playCv.height = Math.max(2, Math.round(h * playDpr)); }

    // ---- stage layout: sleigh rests at the bottom-right of the tree, box sits under the tree centre ----
    layout.port = port;
    if (port) {
      // Lifted upward on mobile portrait so tree, gift box, Santa, and sleigh frame cleanly above the bottom edge!
      Object.assign(layout.sleighPark, { fx: 0.73, fy: 0.595, z: 1.0 });
      Object.assign(layout.sleighStart, { fx: 1.06, fy: 0.82, z: 0.8 });
      Object.assign(layout.sleighCtrl, { fx: 0.92, fy: 0.70, z: 0.9 });
      Object.assign(layout.box, { fx: 0.5, fy: 0.705, z: 1.6, size: 1.18 });
      Object.assign(layout.santaStart, { fx: 0.76, fy: 0.695, z: 1.7, h: 1.24 });
      Object.assign(layout.santaStand, { fx: 0.635, fy: 0.708, z: 1.7 });
      Object.assign(layout.sleighAwayCtrl, { fx: 0.47, fy: 0.72, z: 2.25 });
      Object.assign(layout.sleighAwayEnd, { fx: -0.55, fy: 0.64, z: 1.4 });
      sleigh.scaleBase = 0.50; sleigh.boxMul = 1.40;
    } else {
      Object.assign(layout.sleighPark, { fx: w < 1180 ? 0.80 : 0.798, fy: 0.69, z: 1.8 });
      Object.assign(layout.sleighStart, { fx: 1.0, fy: 0.945, z: 1.2 });
      Object.assign(layout.sleighCtrl, { fx: 0.92, fy: 0.80, z: 1.5 });
      Object.assign(layout.box, { fx: 0.5, fy: 0.80, z: 2.3, size: w < 1180 ? 1.02 : 1.16 });
      Object.assign(layout.santaStart, { fx: 0.862, fy: 0.795, z: 2.0, h: w < 1180 ? 1.42 : 1.62 });
      Object.assign(layout.santaStand, { fx: 0.595, fy: 0.805, z: 2.0 });
      Object.assign(layout.sleighAwayCtrl, { fx: 0.46, fy: 0.85, z: 2.7 });
      Object.assign(layout.sleighAwayEnd, { fx: -0.45, fy: 0.74, z: 1.5 });
      sleigh.scaleBase = w < 1180 ? 0.72 : 0.86; sleigh.boxMul = 1.12;
    }
    sleigh.p2 = worldFromScreen(layout.sleighPark.fx, layout.sleighPark.fy, layout.sleighPark.z);
    sleigh.p1 = worldFromScreen(layout.sleighCtrl.fx, layout.sleighCtrl.fy, layout.sleighCtrl.z);
    sleigh.p0 = worldFromScreen(layout.sleighStart.fx, layout.sleighStart.fy, layout.sleighStart.z);
    if (placedBox) {
      const bs = layout.box.size; placedBox.geometry.dispose(); placedBox.geometry = new THREE.PlaneGeometry(bs, bs * 240 / 256);
      placedBoxBase = worldFromScreen(layout.box.fx, layout.box.fy, layout.box.z);
      placedBox.position.copy(placedBoxBase);
    }
    if (santaActor) { const hh = layout.santaStart.h * 1.12; santaActor.geometry.dispose(); santaActor.geometry = new THREE.PlaneGeometry(hh * 480 / 560, hh); }
    introBase = worldFromScreen(0.5, 0.505, 1.35);
    if (introBox) introBox.position.copy(introBase);
    if (introGlow) introGlow.position.copy(introBase);
  }

  /* ============================================================
   *  Sleigh & gifts
   * ============================================================ */
  function bez(a, b, c, t, out) {
    const u = 1 - t;
    out.set(u * u * a.x + 2 * u * t * b.x + t * t * c.x, u * u * a.y + 2 * u * t * b.y + t * t * c.y, u * u * a.z + 2 * u * t * b.z + t * t * c.z);
    return out;
  }
  const _sp = new THREE.Vector3();
  function startSleigh() {
    sleigh.state = 'flying'; sleigh.t0 = elapsed;
    sleighGroup.visible = true;
    santa.startAt = elapsed + sleigh.dur + 0.4;
  }
  function setCaravanSanta(on) {
    if (!caravanMesh || caravanHasSanta === on) return;
    caravanHasSanta = on;
    if (caravanCtx && caravanTex) {
      SANTA.drawCaravanFrame(caravanCtx, { withSanta: caravanHasSanta, gaitPhase: sleigh.gaitPhase, runBlend: sleigh.runBlend });
      caravanTex.needsUpdate = true;
      sleigh.lastDraw = elapsed;
    }
  }
  function startFinale() {
    // called once the gift has been accepted: Santa leaves the waving spot and walks back to the sleigh
    if (!santaActor || finale.state !== 'none' || !santa.active) return;
    finale.state = 'santaBack'; finale.t0 = elapsed;
  }
  function setSleighRenderOrder(behindTree) {
    if (!caravanMesh) return;
    const base = behindTree ? 1 : 30;
    caravanMesh.renderOrder = base;
    for (let i = 0; i < giftMeshes.length; i++) giftMeshes[i].renderOrder = base + 1 + i;
  }
  function startSleighAway() {
    // Santa has boarded: reindeer gallop a full 360° orbit around the tree, then charge straight into the center of the screen!
    finale.state = 'sleighOrbit'; finale.t0 = elapsed; finale.whooshPlayed = false;
    finale.p0 = sleighGroup.position.clone();
    finale.startAng = Math.atan2(finale.p0.z, finale.p0.x);
    sleigh.state = 'gone';
    sleighGroup.visible = true;
    setCaravanSanta(true);
    spawnBubble(window.innerWidth * 0.72, window.innerHeight * 0.62, '抓稳咯！绕圣诞树起飞~ 🛷✨', 2.4);
  }
  function triggerSleighCrash() {
    // On-demand replay of the epic orbit-tree -> charge-screen -> glass-shatter finale!
    if (!sleighGroup || finale.state === 'sleighOrbit' || finale.state === 'sleighCharge') return;
    if (state.modalOpen) closeGift();
    if (santa.active) { santa.active = false; if (santaActor) santaActor.visible = false; }
    setCaravanSanta(true);
    sleighGroup.visible = true;
    sleighGroup.position.copy(sleigh.p2 || worldFromScreen(layout.sleighPark.fx, layout.sleighPark.fy, layout.sleighPark.z));
    sleigh.runBlend = 0.6;
    startSleighAway();
  }
  function updateSleigh(dt) {
    if (!sleighGroup || !sleigh.p2) return;
    let op = 0, sc = sleigh.scaleBase, rz = 0, flying = false, flipX = 1;
    if (sleigh.pranceT > 0) sleigh.pranceT = Math.max(0, sleigh.pranceT - dt * 1.4);

    if (finale.state === 'sleighOrbit') {
      // Stage 1: Dramatic 360° 3D orbit around the Christmas tree (passes BEHIND the tree, then sweeps back in front!)
      const k = clamp((elapsed - finale.t0) / finale.orbitDur, 0, 1);
      const ease = k < 0.14 ? (k * k) / 0.14 : (k > 0.88 ? 1 - Math.pow(1 - k, 2) / 0.12 : k);
      const ang = finale.startAng - ease * TAU; // counter-clockwise: right -> behind tree -> left -> front -> right
      const blendOut = smoothstep(0.0, 0.16, k);
      const radX = lerp(Math.hypot(finale.p0.x, finale.p0.z), layout.port ? 4.3 : 5.4, blendOut);
      const radZ = lerp(Math.hypot(finale.p0.x, finale.p0.z), layout.port ? 3.8 : 4.6, blendOut);
      const ox = Math.cos(ang) * radX;
      const oz = Math.sin(ang) * radZ;
      const oy = lerp(finale.p0.y, camLookY + 0.35, blendOut) + Math.sin(ease * TAU) * 1.15 + Math.sin(elapsed * 9.5) * 0.08;
      // Tangent x-velocity: dx/dt = +sin(ang) * radX; default caravan faces LEFT (-x), so flip when moving RIGHT (+x)
      const dxDir = Math.sin(ang);
      flipX = dxDir > 0.05 ? -1 : 1;
      // Smoothly transition behind tree particles when z < -0.15!
      setSleighRenderOrder(oz < -0.15);
      // Slight perspective depth scale boost in front, shrink behind
      const depthK = clamp(1 + oz * 0.055, 0.72, 1.24);
      sleighGroup.position.set(ox, oy, oz);
      sc = sleigh.scaleBase * depthK;
      op = 1;
      rz = Math.sin(elapsed * 9.0) * 0.035 + (flipX > 0 ? 1 : -1) * Math.cos(ease * TAU) * 0.09;
      flying = true;
      if (k >= 1) {
        finale.state = 'sleighCharge'; finale.t0 = elapsed; finale.p0 = sleighGroup.position.clone();
        setSleighRenderOrder(false);
        if (audio.ctx) audio.sfxWhoosh();
        spawnBubble(window.innerWidth * 0.5, window.innerHeight * 0.38, '刹不住车啦！！小心屏幕！！😱💥', 1.3);
      }
    } else if (finale.state === 'sleighCharge') {
      // Stage 2: Charges straight toward the center of the screen!
      const k = clamp((elapsed - finale.t0) / finale.chargeDur, 0, 1);
      const ke = Math.pow(k, 2.05); // accelerating rush!
      const targetY = camLookY + (layout.port ? 0.0 : 0.12);
      const px = lerp(finale.p0.x, 0, smoothstep(0, 0.62, k));
      const py = lerp(finale.p0.y, targetY, smoothstep(0, 0.75, k)) + Math.sin(elapsed * 18) * 0.06 * (1 - k * 0.5);
      const pz = lerp(finale.p0.z, dist - 3.6, ke);
      sleighGroup.position.set(px, py, pz);
      sc = sleigh.scaleBase * lerp(1.05, 2.85, Math.pow(k, 1.65));
      op = 1;
      rz = Math.sin(elapsed * 22) * (0.04 + 0.06 * k);
      flipX = 1;
      flying = true;
      if (k >= 1) {
        // IMPACT! Smash right into the center of the screen!
        finale.state = 'done';
        sleighGroup.visible = false;
        caravanMesh.material.opacity = 0;
        for (let i = 0; i < giftMeshes.length; i++) { giftMeshes[i].visible = false; giftMeshes[i].material.opacity = 0; }
        startGlassShatter();
        return;
      }
    } else if (finale.state === 'done' || sleigh.state === 'gone') return;
    else if (sleigh.state === 'flying') {
      const e = clamp((elapsed - sleigh.t0) / sleigh.dur, 0, 1);
      const ee = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      bez(sleigh.p0, sleigh.p1, sleigh.p2, ee, _sp);
      _sp.y += Math.sin(elapsed * 7.6) * 0.05 * (1 - ee * 0.55); // gallop bounce
      sleighGroup.position.copy(_sp);
      sc = lerp(0.6, sleigh.scaleBase, ee);
      op = smoothstep(0, 0.1, e);
      rz = Math.sin(elapsed * 7.2) * 0.032 * (1 - ee * 0.5) + 0.05 * Math.sin(e * Math.PI) + Math.sin(elapsed * 1.2) * 0.01;
      flying = true;
      setSleighRenderOrder(false);
      if (e >= 1) { sleigh.state = 'parked'; sleigh.t0 = elapsed; }
    } else if (sleigh.state === 'parked') {
      const t = elapsed - sleigh.t0;
      const pr = sleigh.pranceT > 0 ? Math.sin(sleigh.pranceT * Math.PI * 3) * 0.14 * sleigh.pranceT : 0;
      sleighGroup.position.set(sleigh.p2.x + Math.sin(t * 0.5) * 0.03, sleigh.p2.y + Math.sin(t * 1.1) * 0.05 + pr, sleigh.p2.z);
      rz = -0.006 + Math.sin(t * 0.85) * 0.012 + pr * 0.25;
      op = 1; sc = sleigh.scaleBase;
      setSleighRenderOrder(false);
    } else return;
    sleighGroup.scale.set(sc * flipX, sc, 1);
    sleighGroup.rotation.z = rz;
    sleighGroup.rotation.x = Math.sin(elapsed * 0.7) * 0.01;
    caravanMesh.material.opacity = op;

    // Live articulated reindeer gallop & physically attached rein/trace animation
    if (caravanCtx && caravanTex && op > 0.01) {
      const targetRun = (flying || sleigh.pranceT > 0.1) ? 1 : 0;
      const speedMul = finale.state === 'sleighCharge' ? 15.5 : (finale.state === 'sleighOrbit' ? 11.2 : 9.2);
      sleigh.runBlend += (targetRun - sleigh.runBlend) * Math.min(1, dt * 4.5);
      sleigh.gaitPhase += dt * lerp(1.5, speedMul, sleigh.runBlend);
      const minStep = (flying || sleigh.runBlend > 0.04) ? (1 / 30) : (1 / 12);
      if (sleigh.lastDraw < 0 || (elapsed - sleigh.lastDraw) >= minStep) {
        SANTA.drawCaravanFrame(caravanCtx, { withSanta: caravanHasSanta, gaitPhase: sleigh.gaitPhase, runBlend: sleigh.runBlend });
        caravanTex.needsUpdate = true;
        sleigh.lastDraw = elapsed;
      }
    }
    for (let i = 0; i < giftMeshes.length; i++) {
      const m = giftMeshes[i], u = m.userData;
      const s = sleigh.boxMul || 1;
      m.scale.set(s, s, 1);
      m.position.set(u.lx, u.ly + Math.sin(elapsed * 1.6 + i * 1.7) * 0.018 + (flying ? Math.sin(elapsed * 9 + i) * 0.02 : 0), 0.02 + i * 0.01);
      m.rotation.z = u.rot + Math.sin(elapsed * (flying ? 6.5 : 1.2) + i * 1.3) * (flying ? 0.03 : 0.012);
      m.material.opacity = op;
      m.visible = op > 0.01;
    }
  }

  /* ---------- Santa dismounts, carries one gift box to the tree centre, places it and stands beside ---------- */
  function projectWorldToScreen(x, y, z) {
    _v1.set(x, y, z); _v2.copy(_v1).project(camera);
    return { x: (_v2.x * 0.5 + 0.5) * window.innerWidth, y: (1 - (_v2.y * 0.5 + 0.5)) * window.innerHeight };
  }
  function emitSparkleAtBox(n) {
    if (!fx) return;
    const g = projectWorldToScreen(placedBoxBase.x, placedBoxBase.y + layout.box.size * 0.15, placedBoxBase.z);
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU), sp = rnd(35, 140) * fx.sc;
      fx._ember(g.x + rnd(-10, 10), g.y + rnd(-8, 8), Math.cos(a) * sp, Math.sin(a) * sp - 34, Math.random() < 0.5 ? FXM.style('gold') : FXM.style('champagne'), { life: rnd(0.45, 1.0), size: rnd(0.7, 1.5), drag: 2.2, grav: 42, alpha0: 0.9, glitter: 0.85, gfreq: 30 });
    }
    fx.flashes.push({ x: g.x, y: g.y, age: 0, life: 0.26, r: 52 * fx.sc, rgb: [255, 236, 200], str: 0.42 });
  }
  function updateSantaAndBox(dt) {
    if (!santaActor) return;
    // ----- Santa -----
    if (sleigh.state === 'parked' && !santa.active && finale.state === 'none' && elapsed >= santa.startAt) {
      santa.active = true; santa.t0 = elapsed; santa.placed = false;
      setCaravanSanta(false); // ONE Santa only: the driver vanishes from the sleigh as the full-body Santa hops down
    }
    if (santa.active) {
      const tau = elapsed - santa.t0;
      const returning = finale.state === 'santaBack';
      const carry = !returning && tau < (santa.walking + santa.walkDur);
      const pStart = worldFromScreen(layout.santaStart.fx, layout.santaStart.fy, layout.santaStart.z);
      const pBox = worldFromScreen(layout.box.fx + 0.006, layout.box.fy + 0.006, layout.santaStand.z);
      const pStand = worldFromScreen(layout.santaStand.fx, layout.santaStand.fy, layout.santaStand.z);
      let px, py, pz, sc = 1, op = 1, bobY = 0, rot = 0, hide = false;
      let animMode = 'idle', animFacing = -1, walkingSpeed = 0;

      if (santa.jumpT > 0) santa.jumpT = Math.max(0, santa.jumpT - dt * 1.65);

      if (returning) {
        // Articulated Naiwa-Santa turns right, steps briskly back to the sleigh, and hops aboard!
        const w0 = elapsed - finale.t0, k = clamp(w0 / finale.backDur, 0, 1);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        px = lerp(pStand.x, pStart.x, e); py = lerp(pStand.y, pStart.y, e); pz = lerp(pStand.z, pStart.z, e);
        bobY = Math.sin(k * Math.PI) * 0.04;
        sc = 1 - 0.24 * smoothstep(0.84, 1, k);
        animMode = 'walk'; animFacing = 1; walkingSpeed = 12.2;
        if (k >= 1) {
          hide = true; santa.active = false;
          setCaravanSanta(true); // seated in the sleigh again — strictly one Naiwa-Santa
          startSleighAway();
        }
      } else if (tau < santa.walking) {
        // Hops down from the sleigh with bouncy articulated feet!
        const k = clamp(tau / santa.walking, 0, 1);
        sc = 0.35 + 0.65 * spring01(clamp(k * 1.15, 0, 1));
        px = pStart.x; py = pStart.y + (1 - k) * 0.45; pz = pStart.z; op = smoothstep(0, 0.25, k);
        animMode = 'carry'; animFacing = -1; walkingSpeed = 8.5;
      } else if (tau < santa.walking + santa.walkDur) {
        // Walks with articulated alternating feet & bouncing gift sack to the tree center!
        const w0 = tau - santa.walking, k = clamp(w0 / santa.walkDur, 0, 1);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        px = lerp(pStart.x, pBox.x, e); py = lerp(pStart.y, pBox.y, e); pz = lerp(pStart.z, pBox.z, e);
        animMode = 'carry'; animFacing = -1; walkingSpeed = 11.4;
        if (k >= 0.94 && !santa.placed) {
          santa.placed = true; boxState.present = true; boxState.visT = 1; boxState.landedAt = elapsed;
          pickSantaGift();
          boxState.theme = Math.floor(Math.random() * BOX_MODAL.length);
          if (placedBox) { placedBox.material.map = placedBoxTex[boxState.theme % placedBoxTex.length]; placedBox.material.needsUpdate = true; }
          emitSparkleAtBox(26);
          showHint('点树上吊线摇落奶蛙 · 戳奶蛙圣诞老人 · 点礼盒拆礼物', 14000);
        }
      } else {
        // Steps aside to the right of the box, then stands cheering & waving his articulated right paw!
        const k = clamp((tau - santa.walking - santa.walkDur) / santa.asideDur, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        px = lerp(pBox.x, pStand.x, e); py = lerp(pBox.y, pStand.y, e); pz = lerp(pBox.z, pStand.z, e);
        animMode = k < 0.92 ? 'walk' : (santa.jumpT > 0.04 ? 'jump' : 'idle');
        animFacing = k < 0.92 ? 1 : -1;
        walkingSpeed = k < 0.92 ? 10.5 : 0;
      }
      if (hide) santaActor.visible = false;
      else {
        santaActor.visible = true;
        santaActor.position.set(px, py + bobY, pz);
        santaActor.rotation.z = rot;
        santaActor.scale.set(sc, sc, 1);
        santaActor.material.opacity = op;
        santa.mode = animMode; santa.facing = animFacing;
        if (walkingSpeed > 0) santa.stepPhase += dt * walkingSpeed;
        const stepInterval = (walkingSpeed > 0 || santa.jumpT > 0) ? (1 / 30) : (1 / 18);
        if (santaCtx && santaTex && (santa.lastDraw < 0 || (elapsed - santa.lastDraw) >= stepInterval)) {
          SANTA.drawSantaActorFrame(santaCtx, { mode: animMode, phase: santa.stepPhase, time: elapsed, facing: animFacing, jumpT: santa.jumpT });
          santaTex.needsUpdate = true;
          santa.lastDraw = elapsed;
        }
      }
    }
    // ----- placed gift box -----
    if (!placedBox) return;
    boxState.vis += (boxState.visT - boxState.vis) * Math.min(1, dt * 8.5);
    const hs = (hoverBox && !state.modalOpen && boxState.visT > 0.5 && e_target(placedScreen)) ? 1 : 0;
    boxState.hover += (hs - boxState.hover) * Math.min(1, dt * 12);
    const land = clamp((elapsed - boxState.landedAt) / 0.95, 0, 1);
    const pop = boxState.present ? spring01(clamp(land, 0, 1)) : 0;
    const sc2 = Math.max(0.0001, boxState.vis) * (0.42 + 0.58 * pop) * (1 + 0.13 * boxState.hover);
    placedBox.visible = boxState.present && boxState.vis > 0.01;
    placedBox.scale.set(sc2, sc2, 1);
    placedBox.position.set(placedBoxBase.x, placedBoxBase.y + Math.sin(elapsed * 1.5) * 0.018 + boxState.hover * 0.05, placedBoxBase.z);
    placedBox.rotation.z = Math.sin(elapsed * 1.1) * 0.02 + boxState.hover * Math.sin(elapsed * 4.4) * 0.05;
    const b = 1 + 0.3 * boxState.hover + (1 - pop) * 0.5;
    placedBox.material.color.setRGB(b, b * 0.97, b * 0.9);
  }
  function e_target(ps) { return ps && ps.vis; }
  function updateScreens() {
    camera.updateMatrixWorld();
    if (placedBox && placedBox.visible) {
      const w = window.innerWidth, h = window.innerHeight;
      placedBox.getWorldPosition(_v1);
      _v2.copy(_v1).project(camera);
      const sx = (_v2.x * 0.5 + 0.5) * w, sy = (1 - (_v2.y * 0.5 + 0.5)) * h;
      _right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const halfW = layout.box.size * 0.5 * placedBox.scale.x;
      _v2.copy(_v1).addScaledVector(_right, halfW).project(camera);
      const ex = (_v2.x * 0.5 + 0.5) * w;
      const rpx = Math.abs(ex - sx);
      placedScreen.x = sx; placedScreen.y = sy; placedScreen.r = rpx * 1.12; placedScreen.full = rpx * 2;
      placedScreen.vis = boxState.visT > 0.5 && boxState.vis > 0.62 && !state.modalOpen;
    } else placedScreen.vis = false;
  }
  function hitBox(x, y) {
    if (state.modalOpen || drawerOpen || !boxState.present || boxState.visT < 0.5 || boxState.visT === 0) return false;
    if (!placedScreen.vis && boxState.vis < 0.6) return false;
    return Math.hypot(x - placedScreen.x, y - placedScreen.y) <= placedScreen.r;
  }

  /* ---------- entrance choreography: glowing gift box → ribbon swirl → halo ring (tree growth is in the particle shader) ---------- */
  function updateIntro(dt) {
    const hideIntroBox = () => {
      if (!introBox) return;
      // always switch BOTH off together: the box hides earlier (out >= 0.97) than the glow (out = 1), so testing only
      // introBox.visible used to leave the warm glow plane frozen behind the tree forever — the big halo bug.
      if (introBox.visible || introGlow.visible || introGlow.material.opacity > 0) {
        introBox.visible = false; introGlow.visible = false;
        introBox.material.opacity = 0; introGlow.material.opacity = 0;
      }
    };
    if (!introBox || reduceMotion) { hideIntroBox(); return; }
    const e = elapsed;
    const on = e >= T.BOX && e < T.RIB0 + 0.5;
    if (!on) { hideIntroBox(); return; }
    const k = e - T.BOX;
    const pop = spring01(clamp(k / 0.55, 0, 1));
    const out = clamp((e - T.RIB0) / 0.42, 0, 1);
    const sc = pop * (1 + 0.26 * out) * Math.max(0.0001, 1 - smoothstep(0.3, 1, out));
    introBox.visible = out < 0.97;
    introGlow.visible = true;
    introBox.position.set(introBase.x, introBase.y + Math.sin(e * 2.3) * 0.05, introBase.z);
    introBox.rotation.z = Math.sin(e * 2.7) * 0.04 + (1 - pop) * 0.35;
    introBox.scale.set(sc, sc, 1);
    introBox.material.opacity = 1 - out;
    const breathe = 0.68 + 0.22 * Math.sin(e * 3.2);
    introGlow.position.set(introBase.x, introBase.y, introBase.z - 0.02);
    const gs = pop * (1 + 0.08 * Math.sin(e * 2.6) + out * 0.7);
    introGlow.scale.set(gs, gs, 1);
    introGlow.material.opacity = pop * (breathe + out * 0.55) * (1 - out * 0.55);
    // golden stardust drifting off the box, then a little burst when the ribbon flies out
    if (fx) {
      const g = projectWorldToScreen(introBase.x, introBase.y, introBase.z);
      if (Math.random() < dt * (out > 0 && out < 0.5 ? 160 : 26)) {
        const a = rnd(TAU), sp = rnd(18, 90) * fx.sc;
        fx._ember(g.x + rnd(-18, 18), g.y + rnd(-14, 14), Math.cos(a) * sp, Math.sin(a) * sp - 26, Math.random() < 0.5 ? FXM.style('gold') : FXM.style('champagne'), { life: rnd(0.5, 1.2), size: rnd(0.7, 1.6), drag: 1.9, grav: 24, alpha0: 0.92, glitter: 0.9, gfreq: 30 });
      }
      if (out > 0 && out < 0.1) fx.flashes.push({ x: g.x, y: g.y, age: 0, life: 0.26, r: 70 * fx.sc, rgb: [255, 236, 200], str: 0.5 });
    }
  }
  function ribbonPoint(u, s, cx, cy) {
    const ang = -Math.PI * 0.5 + u * Math.PI * 4.9;
    const rad = s * (0.035 + 0.385 * Math.pow(u, 0.78) * (1 - 0.5 * u));
    const lift = -s * 0.085 * Math.sin(Math.min(1, u * 3.0) * Math.PI);
    return [cx + rad * Math.cos(ang), cy + rad * 0.42 * Math.sin(ang) + lift];
  }
  /* entrance FX sprites + seeds: the ribbon and the halo ring are built from twinkling sparkles (like the tree's garlands),
     not from thick neon strokes — a hair-thin gradient thread + irregular clumps of glitter + occasional 4-point glints.
     All geometry is precomputed in unit (s = 1) coordinates so the per-frame draw is only sprite blits + a few trig calls. */
  let introFx = null;
  function getIntroFx() {
    if (introFx) return introFx;
    // 4-point glint sprite (same family as the tree's 四芒星芒)
    const cs = 64, cc = document.createElement('canvas'); cc.width = cc.height = cs;
    const x = cc.getContext('2d');
    const g0 = x.createRadialGradient(32, 32, 0, 32, 32, 26);
    g0.addColorStop(0, 'rgba(255,252,240,.98)'); g0.addColorStop(0.16, 'rgba(255,232,176,.72)'); g0.addColorStop(0.42, 'rgba(255,196,110,.16)'); g0.addColorStop(1, 'rgba(255,180,90,0)');
    x.fillStyle = g0; x.fillRect(0, 0, cs, cs);
    const beam = (horiz) => {
      const g = horiz ? x.createLinearGradient(2, 0, 62, 0) : x.createLinearGradient(0, 2, 0, 62);
      g.addColorStop(0, 'rgba(255,236,190,0)'); g.addColorStop(0.36, 'rgba(255,236,196,.55)'); g.addColorStop(0.5, 'rgba(255,252,240,1)'); g.addColorStop(0.64, 'rgba(255,236,196,.55)'); g.addColorStop(1, 'rgba(255,236,190,0)');
      x.fillStyle = g;
      if (horiz) x.fillRect(2, 30.6, 60, 2.8); else x.fillRect(30.6, 2, 2.8, 60);
    };
    beam(true); beam(false);
    const h = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7 + 17.13) * 43758.5453; return v - Math.floor(v); };
    // ---- ribbon seeds (u along the thread; ax/ay = unit-space position, nx/ny = unit normal) ----
    const rib = [], N = 180;
    const colsFor = (u, n) => {
      if (u < 0.3) return n < 0.42 ? 'gold' : (n < 0.74 ? 'pink' : (n < 0.9 ? 'rose' : 'champagne'));
      if (u < 0.62) return n < 0.48 ? 'gold' : (n < 0.82 ? 'champagne' : (n < 0.93 ? 'rose' : 'white'));
      return n < 0.44 ? 'champagne' : (n < 0.76 ? 'gold' : (n < 0.9 ? 'white' : 'rose'));
    };
    for (let i = 0; i < N; i++) {
      const u0 = (i + 0.5) / N;
      // irregular density along the thread: bright clumps alternating with sparse wisps
      const cl = 0.5 + 0.3 * Math.sin(u0 * 47 + 1.3) + 0.2 * Math.sin(u0 * 113 + 0.4);
      const cnt = 1 + Math.floor(h(i, 1) * 2.3 * (0.45 + 0.8 * cl)) + (h(i, 2) < 0.14 ? 1 : 0);
      for (let k = 0; k < cnt; k++) {
        const a = h(i * 13 + k, 3), b = h(i * 17 + k, 4), c = h(i * 7 + k, 5), d = h(i * 11 + k, 6);
        const u = clamp(u0 + (a - 0.5) * 0.004, 0.001, 0.999);
        const pc = ribbonPoint(u, 1, 0, 0), pa = ribbonPoint(Math.max(0, u - 0.005), 1, 0, 0), pb = ribbonPoint(Math.min(1, u + 0.005), 1, 0, 0);
        let tx = pb[0] - pa[0], ty = pb[1] - pa[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const nx = ty, ny = -tx;
        const off = (a + b + c - 1.5) * 0.0118 + (d < 0.1 ? (d < 0.05 ? -1 : 1) * (0.012 + b * 0.011) : 0);
        rib.push({
          u, ax: pc[0], ay: pc[1], nx, ny, off, size: 0.0011 + Math.pow(b, 2.1) * 0.0030,
          a: 0.42 + c * 0.58, ph: h(i * 3 + k, 7) * TAU, fq: 3.2 + d * 5.2, sprite: FXM.style(colsFor(u0, h(i * 5 + k, 8))).sprite,
          star: h(i * 9 + k, 9) < 0.075, drift: Math.min(1, Math.abs(off) / 0.012)
        });
      }
    }
    // ---- halo ring seeds (ct/st = unit direction, dr = radial jitter) ----
    const ring = [], RN = 120;
    for (let i = 0; i < RN; i++) {
      const t = ((i + 0.5) / RN) * TAU;
      const cnt = 1 + Math.floor(h(i + 500, 1) * 1.8);
      for (let k = 0; k < cnt; k++) {
        const a = h(i * 7 + k + 500, 2), b = h(i * 11 + k + 500, 3), c = h(i * 5 + k + 500, 4), d = h(i * 3 + k + 500, 5);
        const col = d < 0.42 ? 'gold' : (d < 0.74 ? 'champagne' : (d < 0.88 ? 'white' : (d < 0.96 ? 'rose' : 'pink')));
        const th = t + (a - 0.5) * 0.05;
        ring.push({
          t: th, ct: Math.cos(th), st: Math.sin(th), dr: (b + c - 1) * 0.055, size: 0.0012 + Math.pow(b, 2.2) * 0.0031,
          a: 0.45 + c * 0.55, ph: h(i * 13 + k + 500, 6) * TAU, fq: 3.0 + a * 5.0, sprite: FXM.style(col).sprite,
          star: h(i * 17 + k + 500, 7) < 0.1
        });
      }
    }
    introFx = { cross: cc, rib, ring, white: FXM.style('white').sprite };
    return introFx;
  }
  function introColorAt(u) {
    // gradient along the ribbon: rose → warm gold → champagne → bright white
    const stops = [[0, [255, 146, 186]], [0.3, [255, 190, 116]], [0.62, [255, 222, 164]], [0.86, [255, 242, 208]], [1, [255, 252, 244]]];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i], b = stops[i + 1];
      if (u <= b[0]) { const k = clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1); return `rgb(${Math.round(a[1][0] + (b[1][0] - a[1][0]) * k)},${Math.round(a[1][1] + (b[1][1] - a[1][1]) * k)},${Math.round(a[1][2] + (b[1][2] - a[1][2]) * k)})`; }
    }
    return 'rgb(255,252,244)';
  }
  function drawIntroFX(e) {
    if (!introCv || !introCtx) return;
    const ctx = introCtx, dpr = introDpr, W = introW, H = introH;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, introCv.width, introCv.height);
    if (reduceMotion || !fx || !W) return;
    const s = Math.min(W, H), cx = W * 0.5, cy = H * 0.5, D = getIntroFx();
    const white = D.white;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    /* ---- sparkling ribbon: hair-thin gradient thread + irregular twinkling sparkles along it ---- */
    const ribA = T.RIB0, ribB = T.RIB0 + T.RIBDUR;
    if (e >= ribA && e < ribB + 0.95) {
      const prog = clamp((e - ribA) / T.RIBDUR, 0, 1);
      const ease = 1 - Math.pow(1 - prog, 2.2);
      const fade = 1 - smoothstep(ribB, ribB + 0.95, e);
      // thin gradient core (faint soft glow + crisp hair-line), chunked so its colour drifts along the thread
      const M = 96, pts = [];
      for (let i = 0; i <= M; i++) pts.push(ribbonPoint(ease * i / M, s, cx, cy));
      if (pts.length > 1) {
        const chunks = 6, per = Math.max(1, Math.floor(M / chunks));
        for (let pass = 0; pass < 2; pass++) {
          for (let ci = 0; ci < chunks; ci++) {
            const i0 = ci * per, i1 = ci === chunks - 1 ? M : Math.min(M, (ci + 1) * per + 1);
            if (i1 <= i0) continue;
            const uMid = ease * ((i0 + i1) * 0.5 / M);
            ctx.globalAlpha = clamp(fade * (pass === 0 ? 0.08 : 0.5), 0, 1);
            ctx.strokeStyle = pass === 0 ? 'rgb(255,200,140)' : introColorAt(uMid);
            ctx.lineWidth = pass === 0 ? Math.max(2.1, s * 0.0038) : Math.max(0.85, s * 0.0016);
            ctx.beginPath(); for (let i = i0; i <= i1; i++) { if (i === i0) ctx.moveTo(pts[i][0], pts[i][1]); else ctx.lineTo(pts[i][0], pts[i][1]); } ctx.stroke();
          }
        }
      }
      // twinkling sparkles clustered around the thread (colour follows the same gradient; sizes, gaps & drift vary)
      for (let i = 0; i < D.rib.length; i++) {
        const sd = D.rib[i];
        if (sd.u > ease) continue;
        const fresh = 1 - clamp((ease - sd.u) / 0.075, 0, 1);
        const o = sd.off + Math.sin(e * 0.9 + sd.ph) * 0.0022 * sd.drift;
        const px = cx + s * (sd.ax + sd.nx * o), py = cy + s * (sd.ay + sd.ny * o);
        const twk = Math.pow(0.5 + 0.5 * Math.sin(e * sd.fq * Math.PI + sd.ph), 2.0);
        const al = clamp(fade * sd.a * (0.2 + 0.8 * twk) * (1 + 0.95 * fresh), 0, 1);
        if (al < 0.03) continue;
        const r = Math.max(1.1, s * sd.size * (0.76 + 0.55 * twk + 0.65 * fresh));
        ctx.globalAlpha = al; ctx.drawImage(sd.sprite, px - r * 2.1, py - r * 2.1, r * 4.2, r * 4.2);
        if (twk > 0.6 || fresh > 0.45) { ctx.globalAlpha = Math.min(1, al * 0.9); ctx.drawImage(white, px - r * 1.1, py - r * 1.1, r * 2.2, r * 2.2); }
        if (sd.star && fade > 0.2) { const cr = r * (6.5 + 5 * fresh); ctx.globalAlpha = clamp(fade * sd.a * (0.3 + 0.7 * twk), 0, 1); ctx.drawImage(D.cross, px - cr, py - cr, cr * 2, cr * 2); }
      }
      // small glinting head (kept slim) + drifting embers while the ribbon is being drawn
      const hp = pts[pts.length - 1];
      if (fade > 0.15 && ease > 0.005) {
        const gr = ctx.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], s * 0.032);
        gr.addColorStop(0, 'rgba(255,252,240,' + (0.82 * fade).toFixed(3) + ')'); gr.addColorStop(0.32, 'rgba(255,220,158,' + (0.38 * fade).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,180,110,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hp[0], hp[1], s * 0.032, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.92 * fade; ctx.drawImage(D.cross, hp[0] - s * 0.019, hp[1] - s * 0.017, s * 0.038, s * 0.034);
      }
      if (prog < 1) {
        const n = 1 + (Math.random() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          const a = rnd(TAU), sp = rnd(12, 70) * fx.sc, c = Math.random();
          fx._ember(hp[0] + rnd(-6, 6), hp[1] + rnd(-4, 4), Math.cos(a) * sp, Math.sin(a) * sp - 16, FXM.style(c < 0.45 ? 'champagne' : (c < 0.8 ? 'gold' : 'rose')), { life: rnd(0.45, 1.0), size: rnd(0.6, 1.5), drag: 2.0, grav: 12, alpha0: 0.92, glitter: 0.95, gfreq: 30 });
        }
      }
    }

    /* ---- halo ring: a thin sparkling ellipse of lights (no thick neon tube) ---- */
    const ringA = T.RING0, ringB = T.RING0 + T.RINGDUR;
    if (e >= ringA - 0.12 && e < ringB + 0.36) {
      const k = clamp((e - ringA) / T.RINGDUR, 0, 1);
      const appear = smoothstep(0, 0.3, k), fade = 1 - smoothstep(0.72, 1, k);
      const rx = s * (0.15 + 0.2 * Math.pow(k, 1.7)), ry = rx * 0.34;
      // hair-thin gradient core + a faint dotted inner echo ring
      const lg = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
      lg.addColorStop(0, 'rgb(255,160,196)'); lg.addColorStop(0.34, 'rgb(255,206,136)'); lg.addColorStop(0.68, 'rgb(255,232,180)'); lg.addColorStop(1, 'rgb(255,250,236)');
      ctx.strokeStyle = lg;
      ctx.globalAlpha = 0.07 * appear * fade; ctx.lineWidth = Math.max(2, s * 0.0036); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 0.46 * appear * fade; ctx.lineWidth = Math.max(0.9, s * 0.0016); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 0.34 * appear * fade; ctx.lineWidth = Math.max(0.7, s * 0.0011); ctx.setLineDash([Math.max(2, s * 0.006), Math.max(4, s * 0.014)]); ctx.lineDashOffset = -e * s * 0.09; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.66, ry * 0.66, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      // twinkling sparkles around the ellipse, with two brighter knots slowly chasing each other around it
      const spin = e * 0.9, ra = spin * 0.28, ca = Math.cos(ra), sa = Math.sin(ra), ra3 = ra * 3, c3 = Math.cos(ra3), s3 = Math.sin(ra3), kc = Math.cos(spin * 2.3), ks = Math.sin(spin * 2.3);
      for (let i = 0; i < D.ring.length; i++) {
        const sd = D.ring[i];
        const cs = sd.ct * ca - sd.st * sa, sn = sd.st * ca + sd.ct * sa; // cos/sin of (t + ra)
        const px = cx + cs * rx * (1 + sd.dr), py = cy + sn * ry * (1 + sd.dr * 1.25) + (Math.sin(sd.t * 3 + sd.ph) * c3 + Math.cos(sd.t * 3 + sd.ph) * s3) * s * 0.0022;
        const twk = Math.pow(0.5 + 0.5 * Math.sin(e * sd.fq * Math.PI + sd.ph), 2.0);
        const knot = Math.pow(0.5 + 0.5 * (cs * kc + sn * ks), 6.0);
        const al = clamp(appear * fade * sd.a * (0.18 + 0.82 * twk) * (0.72 + 0.9 * knot), 0, 1);
        if (al < 0.03) continue;
        const r = Math.max(1.05, s * sd.size * (0.76 + 0.5 * twk + 0.42 * knot));
        ctx.globalAlpha = al; ctx.drawImage(sd.sprite, px - r * 2.1, py - r * 2.1, r * 4.2, r * 4.2);
        if (twk > 0.62 || knot > 0.4) { ctx.globalAlpha = Math.min(1, al * 0.9); ctx.drawImage(white, px - r * 1.1, py - r * 1.1, r * 2.2, r * 2.2); }
        if (sd.star && fade > 0.2) { const cr = r * (6.5 + 5 * knot); ctx.globalAlpha = clamp(fade * appear * sd.a * (0.3 + 0.7 * twk), 0, 1); ctx.drawImage(D.cross, px - cr, py - cr, cr * 2, cr * 2); }
      }
      if (Math.random() < 0.5) {
        const ang = rnd(TAU), px = cx + Math.cos(ang) * rx, py = cy + Math.sin(ang) * ry;
        const a = rnd(TAU), sp = rnd(10, 44) * fx.sc;
        fx._ember(px, py, Math.cos(a) * sp, Math.sin(a) * sp - 6, FXM.style(Math.random() < 0.5 ? 'champagne' : 'gold'), { life: rnd(0.4, 0.9), size: rnd(0.55, 1.3), drag: 1.8, grav: 10, alpha0: 0.9, glitter: 0.95, gfreq: 30 });
      }
    }
    ctx.restore();
  }

  function showHint(text, ms) {
    if (!el.hint || !el.hintText) return;
    if (text) el.hintText.textContent = text;
    el.hint.classList.add('is-on');
    clearTimeout(hintHideT);
    hintHideT = setTimeout(() => el.hint.classList.remove('is-on'), ms || 12000);
  }

  /* ---------------- gift bag & modal ---------------- */
  // the gift box holds ONE randomly chosen gift from the sender's list (chosen once when Santa sets the box down);
  // every later click on the same box always reveals that same gift (the box never re-rolls)
  function pickSantaGift() {
    if (!state.gifts.length) { state.santaGiftId = null; return null; }
    const g = state.gifts[Math.floor(Math.random() * state.gifts.length)];
    state.santaGiftId = g.id;
    return g;
  }
  function currentSantaGift() {
    let g = state.gifts.find(x => x.id === state.santaGiftId);
    if (!g) g = pickSantaGift();
    return g;
  }
  const BOX_MODAL = [
    { b1: '#E4574A', b2: '#8F221C', l1: '#F27362', l2: '#B3312A', r1: '#F7D488', r2: '#C99A4E', rhi: '#FFF1C9', pal: ['crimson', 'gold'] },
    { b1: '#2E9569', b2: '#0F4531', l1: '#3BAA7C', l2: '#176144', r1: '#F6E6C4', r2: '#CBB58C', rhi: '#FFF8E6', pal: ['green', 'gold'] },
    { b1: '#3F6BDD', b2: '#162E7A', l1: '#5882EC', l2: '#1E3E9B', r1: '#F7D488', r2: '#C99A4E', rhi: '#FFF1C9', pal: ['blue', 'champagne'] },
    { b1: '#9B49B6', b2: '#4E1C64', l1: '#B563CE', l2: '#682886', r1: '#FFC9D8', r2: '#D398AA', rhi: '#FFE9F0', pal: ['purple', 'pink'] },
    { b1: '#CE3A68', b2: '#70183A', l1: '#E55783', l2: '#8E234C', r1: '#F8E9C8', r2: '#CDB892', rhi: '#FFF8E8', pal: ['pink', 'champagne'] }
  ];
  function boxGlowRGB(themeIdx) {
    const p = BOX_MODAL[themeIdx % BOX_MODAL.length].pal[0];
    return p === 'gold' || p === 'champagne' ? '255,224,160' : (p === 'green' ? '180,255,190' : (p === 'blue' ? '170,205,255' : (p === 'purple' ? '230,190,255' : '255,196,214')));
  }
  function openGift() {
    if (state.modalOpen) return;
    if (!boxState.present || boxState.visT < 0.5 || !placedScreen.vis) return;
    const g = currentSantaGift(); if (!g) { toast('还没有准备礼物，点右上角「写一张卡」添加吧。'); return; }
    state.modalOpen = true; state.modalBusy = true; state.activeGift = g;
    const ti = boxState.theme % BOX_MODAL.length, th = BOX_MODAL[ti];
    el.gbox.style.setProperty('--b1', th.b1); el.gbox.style.setProperty('--b2', th.b2);
    el.gbox.style.setProperty('--l1', th.l1); el.gbox.style.setProperty('--l2', th.l2);
    el.gbox.style.setProperty('--r1', th.r1); el.gbox.style.setProperty('--r2', th.r2); el.gbox.style.setProperty('--rhi', th.rhi);
    el.gbox.style.setProperty('--glow', boxGlowRGB(ti));
    // anchor the DOM box exactly over the placed box under the tree; the gift card will rise out of it
    el.modal.style.setProperty('--bx', placedScreen.x.toFixed(1) + 'px');
    el.modal.style.setProperty('--by', placedScreen.y.toFixed(1) + 'px');
    el.modal.style.setProperty('--bs', Math.max(0.24, placedScreen.full / 210).toFixed(3));
    el.gcardImg.src = g.data; el.gcardImg.alt = g.name;
    el.gcardName.textContent = g.name; el.gcardNote.textContent = g.note || ''; el.gcardNote.style.display = g.note ? '' : 'none';
    el.gcardFrom.textContent = '—— ' + (data.from || '我');
    el.modal.classList.remove('phase-lid', 'phase-card', 'phase-close');
    el.modal.classList.add('is-open'); el.modal.setAttribute('aria-hidden', 'false');
    el.giftTip.classList.remove('is-on'); document.body.style.cursor = '';
    hoverBox = false; boxState.hover = 0; boxState.visT = 0;
    if (audio.ctx) { audio.unlock().then(() => {}).catch(() => {}); }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!state.modalOpen) return;
      el.modal.classList.add('phase-lid');
      // stardust spilling out of the opened box (embers only — no firework shells here)
      if (fx) {
        const mx = placedScreen.x, my = placedScreen.y - placedScreen.full * 0.32;
        for (let i = 0; i < 22; i++) {
          const a = rnd(TAU), sp = rnd(45, 160) * fx.sc;
          fx._ember(mx + rnd(-10, 10), my + rnd(-6, 6), Math.cos(a) * sp * 0.8, Math.sin(a) * sp * 0.72 - 42, i % 2 ? FXM.style('gold') : FXM.style('champagne'), { life: rnd(0.5, 1.1), size: rnd(0.75, 1.65), drag: 2.0, grav: 46, alpha0: 0.9, glitter: 0.85, gfreq: 30 });
        }
        fx.flashes.push({ x: mx, y: my, age: 0, life: 0.32, r: 64 * fx.sc, rgb: [255, 236, 200], str: 0.5 });
      }
      setTimeout(() => {
        if (!state.modalOpen) return;
        el.modal.classList.add('phase-card'); state.modalBusy = false;
        if (audio.ctx) { audio.sfxGift(); }
        try { el.gcardBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }, 540);
    }));
  }
  function closeGift() {
    if (!state.modalOpen || state.modalBusy) return;
    state.modalBusy = true;
    el.modal.classList.add('phase-close');
    setTimeout(() => {
      el.modal.classList.remove('is-open', 'phase-lid', 'phase-card', 'phase-close');
      el.modal.setAttribute('aria-hidden', 'true');
      state.modalOpen = false; state.modalBusy = false; state.activeGift = null;
      // the gift has been received: the opened box disappears from the front of the tree for good;
      // Santa walks back to the sleigh, climbs in, and the reindeer pull it across the front of the tree and off-screen
      if (boxState.present) {
        emitSparkleAtBox(24);
        boxState.present = false; boxState.visT = 0; boxState.landedAt = elapsed;
        placedScreen.vis = false; hoverBox = false;
        if (el.giftTip) el.giftTip.classList.remove('is-on');
        document.body.style.cursor = '';
        showHint('圣诞快乐 · 点击任意处放烟花', 8000);
        startFinale();
      }
    }, 430);
  }

  /* ============================================================
   *  Fireworks scheduling & pointer handling
   * ============================================================ */
  let musicStarted = false;
  function startMusic() {
    if (musicStarted || !audio.ctx || audio.ctx.state !== 'running') return;
    musicStarted = true;
    if (data.musicOn) { audio.setTrack(data.track || 'silent-night'); audio.start(data.track || 'silent-night'); }
    syncSoundBtn(); updateMusicCue();
  }
  function updateMusicCue() {
    const cue = document.getElementById('musicCue'); if (!cue) return;
    const running = !!(audio.ctx && audio.ctx.state === 'running' && musicStarted);
    cue.classList.toggle('is-on', !!data.musicOn && !running);
  }
  function unsealCover() {
    // Step 1: Dark-to-light "启封" ceremony (~1.05s) — cracks wax seal, floats cover away, rises cream inner card!
    if (coverUnsealed || gateOpen || !el.gate) return;
    coverUnsealed = true;
    el.gate.classList.remove('is-cover');
    el.gate.classList.add('is-unsealing');
    unlockAudio(); // softly starts the pure unified Christmas music as the seal opens
    clearTimeout(coverTimer);
    coverTimer = setTimeout(() => {
      if (!el.gate || gateOpen) return;
      el.gate.classList.remove('is-unsealing');
      el.gate.classList.add('is-inner');
      if (el.gateCover) { el.gateCover.setAttribute('aria-hidden', 'true'); el.gateCover.tabIndex = -1; }
      if (el.gateCard) {
        el.gateCard.setAttribute('aria-hidden', 'false'); el.gateCard.tabIndex = 0;
        try { el.gateCard.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }, reduceMotion ? 220 : 1050);
  }
  function openGate() {
    if (gateOpen) return;
    if (!coverUnsealed) { unsealCover(); return; }
    gateOpen = true; elapsed = 0; introHintShown = false;
    try { clearTimeout(hintHideT); el.hint.classList.remove('is-on'); } catch (e) { /* ignore */ }
    document.body.classList.add('is-started');
    if (el.gate) {
      el.gate.classList.add('is-open'); el.gate.setAttribute('aria-hidden', 'true');
      clearTimeout(gateHideT);
      gateHideT = setTimeout(() => { el.gate.hidden = true; }, reduceMotion ? 260 : 900);
    }
    unlockAudio();
  }
  function unlockAudio() {
    state.firstGesture = true;
    try {
      audio.muted = !data.musicOn;
      const p = audio.unlock();
      if (p && p.then) p.then(() => { startMusic(); updateMusicCue(); }).catch(() => {});
      else { startMusic(); updateMusicCue(); }
    } catch (e) { /* ignore */ }
  }
  function tryAutoplay() {
    try {
      audio.muted = !data.musicOn;
      audio.ensure();
      const p = audio.unlock();
      if (p && p.then) p.then(() => { startMusic(); updateMusicCue(); }).catch(() => {});
      setTimeout(() => { if (audio.ctx && audio.ctx.state === 'running') startMusic(); updateMusicCue(); }, 320);
    } catch (e) { /* ignore */ }
    setTimeout(updateMusicCue, 450);
  }
  function syncSoundBtn() {
    if (!el.btnSound) return;
    el.btnSound.classList.toggle('is-off', !data.musicOn);
    el.btnSound.setAttribute('aria-pressed', String(!!data.musicOn));
    if (el.soundLabel) el.soundLabel.textContent = data.musicOn ? '音乐' : '静音';
  }
  function handlePointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!gateOpen) return; // the greeting card gate handles its own tap
    const t = e.target;
    if (t && t.closest && t.closest('.tools,.play-dock,.drawer,.scrim,.gift-modal,.toast')) return;
    if (drawerOpen) return;
    unlockAudio();
    el.hint.classList.remove('is-on');
    if (state.modalOpen) return;
    const gi = hitBox(e.clientX, e.clientY);
    if (gi) { openGift(); return; }
    // fireworks appear only here: right where the mouse / finger taps
    if (handlePlayClick(e.clientX, e.clientY)) return;
    if (fx) {
      const cfg = FXM.showForClick(e.clientX, e.clientY);
      cfg.pan = clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -0.75, 0.75);
      fx.launch(e.clientX, e.clientY, cfg);
    }
  }
  let pointerDown = false, lastWandX = -999, lastWandY = -999;
  function handlePointerMove(e) {
    if (!gateOpen) return;
    camParT.x = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
    camParT.y = clamp(1 - (e.clientY / window.innerHeight) * 2, -1, 1);
    lastPointer = elapsed;
    // Interactive fairy-wand stardust ribbon when dragging across the night sky!
    if ((e.buttons & 1) && !state.modalOpen && !drawerOpen && !(e.target && e.target.closest && e.target.closest('.tools,.play-dock,.drawer,.scrim,.gift-modal'))) {
      if (Math.hypot(e.clientX - lastWandX, e.clientY - lastWandY) > 7) {
        addWandSpark(e.clientX, e.clientY);
        lastWandX = e.clientX; lastWandY = e.clientY;
      }
    }
    if (e.pointerType === 'touch') { setHover(false, e); return; }
    if (e.target && e.target.closest && e.target.closest('.tools,.play-dock,.drawer,.scrim,.gift-modal')) { setHover(false, e); updatePlayHover(-999, -999); return; }
    if (state.modalOpen || drawerOpen) { setHover(false, e); updatePlayHover(-999, -999); return; }
    const hb = hitBox(e.clientX, e.clientY);
    setHover(hb, e);
    if (!hb) updatePlayHover(e.clientX, e.clientY);
    else updatePlayHover(-999, -999);
  }
  let lastHoverSound = 0;
  function setHover(hb, e) {
    if (hb !== hoverBox) {
      hoverBox = hb;
      if (hb) {
        document.body.style.cursor = 'pointer';
        if (audio.ctx && elapsed - lastHoverSound > 0.25) { lastHoverSound = elapsed; audio.sfxHover(); }
      } else { document.body.style.cursor = ''; el.giftTip.classList.remove('is-on'); }
    }
    if (hb) {
      el.giftTip.classList.add('is-on');
      const tw = el.giftTip.offsetWidth || 130;
      const flip = e.clientX + 18 + tw > window.innerWidth - 8;
      el.giftTip.classList.toggle('is-left', flip);
      el.giftTip.style.left = (flip ? e.clientX - 14 : e.clientX + 18) + 'px';
      el.giftTip.style.top = Math.max(8, e.clientY - 16) + 'px';
    }
  }

  /* ============================================================
   *  Drawer / authoring / export
   * ============================================================ */
  function openDrawer() {
    drawerOpen = true; el.drawer.classList.add('is-open'); el.scrim.classList.add('is-on'); el.drawer.setAttribute('aria-hidden', 'false');
    setHover(false, { clientX: -999, clientY: -999 });
    if (audio.ctx) audio.page && audio.page();
  }
  function closeDrawer() { drawerOpen = false; el.drawer.classList.remove('is-open'); el.scrim.classList.remove('is-on'); el.drawer.setAttribute('aria-hidden', 'true'); }

  function renderLib() {
    $$('.pill', el.libCats).forEach(b => b.classList.toggle('is-active', b.dataset.cat === state.libCat));
    const cat = GREETINGS.find(c => c.id === state.libCat) || GREETINGS[0];
    el.libList.innerHTML = '';
    cat.lines.forEach(line => {
      const li = document.createElement('li'); const b = document.createElement('button');
      b.type = 'button'; b.className = 'lib-item'; b.textContent = line;
      if ((data.msg || '') === line) b.classList.add('is-current');
      b.addEventListener('click', () => { data.msg = line; el.inMsg.value = line; updateText(); renderLib(); if (audio.ctx) audio.page && audio.page(); });
      li.appendChild(b); el.libList.appendChild(li);
    });
  }
  function buildDrawerUI() {
    el.libCats.innerHTML = '';
    GREETINGS.forEach(cat => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.dataset.cat = cat.id; b.textContent = cat.name;
      b.addEventListener('click', () => { state.libCat = cat.id; renderLib(); });
      el.libCats.appendChild(b);
    });
    renderLib();
    el.trackPills.innerHTML = '';
    Object.keys(AUDIO.TRACKS).forEach(id => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.dataset.track = id; b.textContent = AUDIO.TRACKS[id].title;
      b.addEventListener('click', () => {
        data.track = id; syncTrackPills(); if (audio.tick) audio.tick();
        if (audio.ctx && audio.playing) audio.setTrack(id);
      });
      el.trackPills.appendChild(b);
    });
    syncTrackPills();
    renderGiftList();
  }
  function syncTrackPills() { $$('.pill', el.trackPills).forEach(b => b.classList.toggle('is-active', b.dataset.track === (data.track || 'silent-night'))); }
  let giftInput = null;
  function ensureGiftInput() {
    if (giftInput) return giftInput;
    giftInput = document.createElement('input'); giftInput.type = 'file'; giftInput.accept = 'image/*'; giftInput.multiple = true; giftInput.style.display = 'none';
    document.body.appendChild(giftInput);
    giftInput.addEventListener('change', async () => {
      const files = Array.from(giftInput.files || []); giftInput.value = '';
      let added = 0;
      for (const f of files) {
        if (state.gifts.length >= 8) { toast('最多准备 8 件礼物。'); break; }
        if (!/^image\//.test(f.type)) continue;
        try { const item = await processGiftImage(f); state.gifts.push(item); data.gifts = null; added++; } catch (err) { toast('这张图片没能读取，换一张试试。'); }
      }
      if (added) { renderGiftList(); toast('礼物已加入清单，圣诞老人会从中随机挑一件放进树下的礼盒。'); }
    });
    return giftInput;
  }
  async function processGiftImage(file) {
    const url = URL.createObjectURL(file);
    let img; try { img = await loadImage(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 1500); }
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const sc = Math.min(1, 760 / Math.max(iw, ih));
    const cw = Math.max(1, Math.round(iw * sc)), ch = Math.max(1, Math.round(ih * sc));
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d');
    x.fillStyle = '#101a22'; x.fillRect(0, 0, cw, ch); x.drawImage(img, 0, 0, cw, ch);
    return { id: 'g' + Date.now() + Math.floor(Math.random() * 999), name: '一份神秘礼物', note: '拆开看看是什么吧。', data: c.toDataURL('image/jpeg', 0.85) };
  }
  function renderGiftList() {
    el.giftList.innerHTML = '';
    state.gifts.forEach((g, i) => {
      const row = document.createElement('div'); row.className = 'gift-row';
      const im = document.createElement('img'); im.src = g.data; im.alt = g.name; row.appendChild(im);
      const fields = document.createElement('div'); fields.className = 'gift-fields';
      const n = document.createElement('input'); n.type = 'text'; n.className = 'g-name'; n.maxLength = 12; n.placeholder = '礼物名字'; n.value = g.name;
      n.addEventListener('input', () => { g.name = n.value.slice(0, 12); });
      const nt = document.createElement('input'); nt.type = 'text'; nt.className = 'g-note'; nt.maxLength = 40; nt.placeholder = '拆开时想说的话（可选）'; nt.value = g.note;
      nt.addEventListener('input', () => { g.note = nt.value.slice(0, 40); });
      fields.appendChild(n); fields.appendChild(nt); row.appendChild(fields);
      const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'gift-remove'; rm.textContent = '×'; rm.setAttribute('aria-label', '移除这份礼物');
      rm.addEventListener('click', () => {
        if (state.gifts.length <= 1) { toast('至少留一件礼物，不然雪橇就空啦。'); return; }
        state.gifts.splice(i, 1); renderGiftList();
      });
      row.appendChild(rm); el.giftList.appendChild(row);
    });
    el.giftCount.textContent = state.gifts.length + ' / 8';
    el.giftAdd.style.display = state.gifts.length >= 8 ? 'none' : '';
  }
  function syncInputs() {
    el.inTo.value = data.to || ''; el.inFrom.value = data.from || ''; el.inMsg.value = data.msg || '';
    el.inMusic.checked = !!data.musicOn;
  }

  function buildExportHTML() {
    const out = Object.assign({}, data);
    out.v = 2; out.exported = true;
    out.gifts = state.gifts.map(g => ({ id: g.id, name: g.name, note: g.note, data: g.data }));
    const json = JSON.stringify(out).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const startTag = '<script type="application/json" id="gift-data">';
    const endTag = '<' + '/script>';
    const a = TEMPLATE.indexOf(startTag), b = TEMPLATE.indexOf(endTag, a);
    if (a < 0 || b < 0) throw new Error('template not found');
    let html = TEMPLATE.slice(0, a + startTag.length) + json + TEMPLATE.slice(b);
    html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + escapeHtml('致' + (out.to || '你') + ' · 星夜圣诞树') + '</title>');
    return html;
  }
  function exportGift() {
    try {
      const html = buildExportHTML();
      if (html.length > 5.2 * 1024 * 1024) { toast('礼物文件有点大（超过 5 MB），建议精简一两张图片再寄出。', 4200); return; }
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      const safe = String(data.to || '你').replace(/[\\/:*?"<>|\s]/g, '');
      a.href = url; a.download = '给' + safe + '的星夜圣诞树.html';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('已生成礼物文件：给' + safe + '的星夜圣诞树.html（约 ' + Math.round(blob.size / 1024) + ' KB，发给对方双击即可打开）', 4600);
      if (audio.ctx && data.musicOn) audio.sfxGift();
    } catch (e) { console.error(e); toast('导出失败了，请刷新页面后再试一次。'); }
  }

  /* ============================================================
   *  Interactive Playground: Hanging Naiwa-Head Tree Ornaments,
   *  Rolling Tree Physics, Fun Click Easter Eggs, Fairy Wand & Glass Shatter!
   * ============================================================ */
  const naiwaOrnaments = [];
  const bubbles = [];
  const wandTrail = [];
  const shatter = { active: false, t0: 0, dur: 5.4, cx: 0, cy: 0, cracks: [], rings: [], shards: [], stars: [] };
  let hoveredOrnament = null, funToolsShown = false, treeWaveT = -10;

  const SANTA_QUOTES = [
    '我是圣诞奶蛙！🎅🐸',
    '别戳我胖肚肚啦，好痒！😆',
    '树下礼盒里藏了大惊喜哦🎁',
    '树枝上挂着我好多兄弟，点绳子试试！',
    '等收下礼物，看我骑鹿车撞碎屏幕💥',
    '圣诞快乐！暴富暴美没烦恼✨'
  ];
  const RUDOLPH_QUOTES = [
    '鲁道夫：红鼻子能量已充满🔴✨',
    '叮叮当~ 驯鹿四条腿热身完毕！',
    '收下树下礼盒后立刻绕树起飞🛷'
  ];

  function spawnBubble(x, y, text, dur) {
    bubbles.push({
      x: clamp(x, 96, window.innerWidth - 96),
      y: clamp(y, 70, window.innerHeight - 60),
      text, age: 0, life: dur || 2.3
    });
    if (bubbles.length > 6) bubbles.shift();
  }
  function addWandSpark(x, y) {
    wandTrail.push({ x, y, vx: rnd(-18, 18), vy: rnd(-28, 12), r: rnd(2.2, 5.2), age: 0, life: rnd(0.45, 0.85), hue: Math.random() < 0.65 ? '#FFE6A8' : (Math.random() < 0.5 ? '#FFD4E6' : '#C2EEFF') });
    if (wandTrail.length > 90) wandTrail.shift();
  }

  function initNaiwaOrnaments() {
    const rawHeads = (window.StarryNaiwaAssets && window.StarryNaiwaAssets.heads) || [];
    if (!rawHeads.length) return;
    // 12 well-spaced 3D pine-bough hanging positions wrapping around the tree tiers!
    const anchors = [
      { y: 6.55, th: 0.45,  len: 36, rMul: 1.06 },
      { y: 5.95, th: -0.95, len: 42, rMul: 1.06 },
      { y: 5.30, th: 1.35,  len: 44, rMul: 1.05 },
      { y: 4.80, th: -0.22, len: 46, rMul: 1.06 },
      { y: 4.25, th: 2.20,  len: 42, rMul: 1.05 },
      { y: 3.75, th: -1.65, len: 48, rMul: 1.05 },
      { y: 3.30, th: 0.72,  len: 52, rMul: 1.06 },
      { y: 2.85, th: -0.78, len: 50, rMul: 1.06 },
      { y: 2.35, th: 1.72,  len: 46, rMul: 1.05 },
      { y: 1.95, th: -2.25, len: 48, rMul: 1.05 },
      { y: 1.50, th: 0.12,  len: 54, rMul: 1.06 },
      { y: 1.20, th: -1.25, len: 50, rMul: 1.05 }
    ];
    naiwaOrnaments.length = 0;
    rawHeads.forEach((meta, i) => {
      const a = anchors[i % anchors.length];
      const im = new Image();
      im.src = meta.src;
      const rad = treeEnvRadius(a.y) * a.rMul + 0.08;
      naiwaOrnaments.push({
        id: meta.id, title: meta.title, quote: meta.quote, img: im,
        y3: a.y, r3: rad, th0: a.th, strLen: a.len,
        state: 'hang', // 'hang' | 'falling' | 'gone'
        ang: rnd(-0.12, 0.12), vang: 0, hover: 0,
        ax: 0, ay: 0, hx: 0, hy: 0, sz: 22, depth: 0, vis: false,
        // falling/rolling physics
        x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, bounces: 0, fallAge: 0, snapAge: 0, snapLen: a.len, popIn: 1
      });
    });
    syncRehangBtn();
  }

  function syncRehangBtn() {
    if (!el.rehangLabel) return;
    const dropped = naiwaOrnaments.filter(o => o.state !== 'hang').length;
    if (dropped === 0) el.rehangLabel.textContent = '摇落奶蛙';
    else el.rehangLabel.textContent = `重挂奶蛙 (${dropped}/${naiwaOrnaments.length})`;
  }

  function rehangAllOrnaments() {
    naiwaOrnaments.forEach((o, i) => {
      o.state = 'hang'; o.ang = (i % 2 ? 1 : -1) * 0.45; o.vang = rnd(-1.4, 1.4);
      o.popIn = 0; o.bounces = 0; o.fallAge = 0; o.snapAge = 0;
    });
    syncRehangBtn();
    if (audio.ctx) audio.sfxTreePulse();
    if (el.btnRehang) { el.btnRehang.classList.remove('is-pulse'); void el.btnRehang.offsetWidth; el.btnRehang.classList.add('is-pulse'); }
    toast('12 只魔性奶蛙挂坠已重新挂满圣诞树！点吊线看它们滚落 🐸', 2800);
  }

  function shakeTreeOrnaments(strength) {
    const k = strength || 3.4;
    naiwaOrnaments.forEach((o, i) => {
      if (o.state === 'hang') o.vang += (i % 2 ? 1 : -1) * rnd(k * 0.65, k * 1.25);
    });
  }

  function dropOrnament(o) {
    if (!o || o.state !== 'hang') return;
    o.state = 'falling';
    o.x = o.hx; o.y = o.hy;
    const centerX = playW * 0.5;
    const side = o.hx >= centerX ? 1 : -1;
    // Outward push along the conical tree slope + playful upward pop + fast comedic spin!
    o.vx = side * rnd(55, 135) + o.vang * 22;
    o.vy = rnd(-115, -55);
    o.rot = o.ang;
    o.vrot = side * rnd(6.5, 12.5);
    o.bounces = 0; o.fallAge = 0; o.snapAge = 0.001; o.snapLen = o.strLen;
    if (audio.ctx) audio.sfxStringSnap();
    spawnBubble(o.hx, o.hy - 26, o.quote, 2.2);
    // Golden snap sparkles right at the broken thread!
    if (fx) {
      for (let i = 0; i < 14; i++) {
        const a = rnd(TAU), sp = rnd(28, 120) * fx.sc;
        fx._ember(o.ax, o.ay + o.strLen * 0.35, Math.cos(a) * sp, Math.sin(a) * sp - 20, i % 2 ? FXM.style('gold') : FXM.style('champagne'), { life: rnd(0.35, 0.75), size: rnd(0.7, 1.4), drag: 2.2, grav: 48, alpha0: 0.92, glitter: 0.9, gfreq: 30 });
      }
    }
    syncRehangBtn();
    const dropped = naiwaOrnaments.filter(it => it.state !== 'hang').length;
    if (dropped === naiwaOrnaments.length && naiwaOrnaments.length > 0) {
      toast('🎉 12 只奶蛙全部摇落滚下树啦！马上给你重新挂满~', 3400);
      if (fx) {
        fx.burst(playW * 0.28, playH * 0.28, 'snowflake', { palette: ['gold', 'champagne'] });
        fx.burst(playW * 0.72, playH * 0.26, 'chrys', { palette: ['crimson', 'gold'] });
      }
      setTimeout(() => { if (naiwaOrnaments.every(it => it.state !== 'hang')) rehangAllOrnaments(); }, 3400);
    }
  }

  /* Point-to-segment distance for clicking EITHER a hanging thread OR its Naiwa head! */
  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  function findOrnamentAt(x, y) {
    let best = null, bestD = 1e9;
    for (let i = 0; i < naiwaOrnaments.length; i++) {
      const o = naiwaOrnaments[i];
      if (!o.vis || o.state !== 'hang') continue;
      const dHead = Math.hypot(x - o.hx, y - o.hy);
      const dStr = distToSeg(x, y, o.ax, o.ay, o.hx, o.hy);
      if (dHead <= o.sz * 1.22 || dStr <= 13) {
        const score = Math.min(dHead, dStr + 4);
        if (score < bestD) { bestD = score; best = o; }
      }
    }
    return best;
  }

  function hitSantaActor(x, y) {
    if (!santaActor || !santaActor.visible || !santa.active) return false;
    const p = projectWorldToScreen(santaActor.position.x, santaActor.position.y, santaActor.position.z);
    return Math.hypot(x - p.x, y - p.y) <= (layout.port ? 54 : 74);
  }
  function hitTopper(x, y) {
    if (!starMesh || !starMesh.visible) return false;
    const p = projectWorldToScreen(starMesh.position.x, starMesh.position.y, starMesh.position.z);
    return Math.hypot(x - p.x, y - p.y) <= (layout.port ? 34 : 46);
  }
  function hitSleigh(x, y) {
    if (!sleighGroup || !sleighGroup.visible || sleigh.state !== 'parked') return false;
    const p = projectWorldToScreen(sleighGroup.position.x, sleighGroup.position.y, sleighGroup.position.z);
    return Math.abs(x - p.x) <= (layout.port ? 95 : 175) && Math.abs(y - p.y) <= (layout.port ? 46 : 72);
  }

  function updatePlayHover(x, y) {
    hoveredOrnament = findOrnamentAt(x, y);
    const hit = !!(hoveredOrnament || hitSantaActor(x, y) || hitTopper(x, y) || hitSleigh(x, y));
    if (hit !== hoverPlay) {
      hoverPlay = hit;
      if (!hoverBox) document.body.style.cursor = hit ? 'pointer' : '';
    }
  }

  function handlePlayClick(x, y) {
    // 1. Click a hanging golden thread or Naiwa head -> snap string & roll down the tree!
    const orn = findOrnamentAt(x, y);
    if (orn) { dropOrnament(orn); return true; }
    // 2. Click articulated Naiwa-Santa -> joyful jump, squeak, hearts/stars & funny bubble!
    if (hitSantaActor(x, y)) {
      santa.jumpT = 1.0;
      if (audio.ctx) audio.sfxNaiwaSqueak();
      const p = projectWorldToScreen(santaActor.position.x, santaActor.position.y + 0.55, santaActor.position.z);
      spawnBubble(p.x, p.y - 36, pick(SANTA_QUOTES), 2.5);
      if (fx) {
        for (let i = 0; i < 18; i++) {
          const a = rnd(TAU), sp = rnd(40, 145) * fx.sc;
          fx._ember(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp - 45, i % 2 ? FXM.style('gold') : FXM.style('pink'), { life: rnd(0.5, 1.0), size: rnd(0.8, 1.7), drag: 2.0, grav: 50, alpha0: 0.95, glitter: 0.9, gfreq: 30 });
        }
      }
      return true;
    }
    // 3. Click 8-point Crystal Tree Topper -> starlight pulse wave + chimes + wiggle all Naiwa heads!
    if (hitTopper(x, y)) {
      starCheer = 1.5;
      treeWaveT = elapsed;
      shakeTreeOrnaments(5.5);
      if (audio.ctx) audio.sfxTreePulse();
      const p = projectWorldToScreen(starMesh.position.x, starMesh.position.y, starMesh.position.z);
      spawnBubble(p.x, p.y + 42, '✨ 星光充能！奶蛙们晃起来啦~', 2.2);
      if (fx) fx.flashes.push({ x: p.x, y: p.y, age: 0, life: 0.4, r: 95 * fx.sc, rgb: [255, 232, 178], str: 0.55 });
      return true;
    }
    // 4. Click parked Reindeer / Sleigh -> Rudolph nose flash, bells, prance!
    if (hitSleigh(x, y)) {
      sleigh.pranceT = 1.0;
      if (audio.ctx) audio.sfxRudolphBell();
      const p = projectWorldToScreen(sleighGroup.position.x, sleighGroup.position.y + 0.3, sleighGroup.position.z);
      spawnBubble(p.x, p.y - 46, pick(RUDOLPH_QUOTES), 2.4);
      if (fx) {
        for (let i = 0; i < 16; i++) {
          const a = rnd(TAU), sp = rnd(35, 130) * fx.sc;
          fx._ember(p.x - 45, p.y, Math.cos(a) * sp, Math.sin(a) * sp - 20, i % 3 === 0 ? FXM.style('red') : FXM.style('gold'), { life: rnd(0.45, 0.9), size: rnd(0.8, 1.6), drag: 2.1, grav: 35, alpha0: 0.92, glitter: 0.9, gfreq: 30 });
        }
      }
      return true;
    }
    return false;
  }

  /* ============================================================
   *  Procedural Full-Screen Glass Shatter Effect (on Sleigh Impact!)
   * ============================================================ */
  function startGlassShatter() {
    const W = playW || window.innerWidth, H = playH || window.innerHeight;
    const cx = W * 0.5, cy = H * 0.5;
    shatter.active = true; shatter.t0 = elapsed; shatter.cx = cx; shatter.cy = cy;
    shatter.cracks = []; shatter.rings = []; shatter.shards = []; shatter.stars = [];
    camShake = 1.0;
    if (audio.ctx) audio.sfxGlassShatter();
    if (el.crashLabel) el.crashLabel.textContent = '再撞一次';
    shakeTreeOrnaments(8.0);
    spawnBubble(cx, cy - Math.min(130, H * 0.16), '咚！！奶蛙鹿车把屏幕撞碎啦！💥🐸', 3.4);

    // 1. 20 jagged branching radial fracture cracks radiating from center impact crater
    const maxR = Math.hypot(W, H) * 0.62;
    const nRad = 20;
    const radAngles = [];
    for (let i = 0; i < nRad; i++) {
      const a0 = (i / nRad) * TAU + rnd(-0.11, 0.11);
      radAngles.push(a0);
      const pts = [[cx, cy]];
      let r = 0, a = a0;
      const steps = 11;
      for (let s = 1; s <= steps; s++) {
        r += (maxR / steps) * rnd(0.65, 1.28);
        a += rnd(-0.085, 0.085);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      shatter.cracks.push({ pts, w: rnd(1.4, 2.7), alpha: rnd(0.72, 0.98) });
      // Branching secondary fracture off main crack
      if (i % 2 === 0 && pts.length > 5) {
        const bi = 3 + Math.floor(rnd(3));
        const bp = pts[bi];
        let ba = a0 + (Math.random() < 0.5 ? 1 : -1) * rnd(0.28, 0.58), br = 0;
        const bpts = [[bp[0], bp[1]]];
        for (let s = 1; s <= 4; s++) {
          br += rnd(28, 66);
          ba += rnd(-0.12, 0.12);
          bpts.push([bp[0] + Math.cos(ba) * br, bp[1] + Math.sin(ba) * br]);
        }
        shatter.cracks.push({ pts: bpts, w: rnd(0.9, 1.6), alpha: rnd(0.55, 0.85) });
      }
    }

    // 2. 4 concentric spiderweb stress rings bridging across the radial cracks
    const ringRadii = [34, 78, 146, 245].map(v => v * clamp(Math.min(W, H) / 860, 0.65, 1.15));
    ringRadii.forEach((rr0, ri) => {
      const rpts = [];
      for (let i = 0; i <= nRad; i++) {
        const a = radAngles[i % nRad];
        const rr1 = rr0 * rnd(0.84, 1.16);
        rpts.push([cx + Math.cos(a) * rr1, cy + Math.sin(a) * rr1]);
      }
      shatter.rings.push({ pts: rpts, w: ri < 2 ? 1.8 : 1.2, alpha: ri < 2 ? 0.88 : 0.62 });
    });

    // 3. 56 flying 3D-tumbling translucent polygonal glass shards blasting outward!
    for (let i = 0; i < 56; i++) {
      const a = rnd(TAU), sp = rnd(180, 980) * clamp(W / 1280, 0.65, 1.15);
      const sz = rnd(9, 34);
      const verts = [];
      const nv = 3 + Math.floor(rnd(3));
      for (let v = 0; v < nv; v++) {
        const va = (v / nv) * TAU + rnd(-0.35, 0.35), vr = sz * rnd(0.45, 1.0);
        verts.push([Math.cos(va) * vr, Math.sin(va) * vr]);
      }
      shatter.shards.push({
        x: cx + Math.cos(a) * rnd(0, 34), y: cy + Math.sin(a) * rnd(0, 34),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rnd(40, 220),
        rot: rnd(TAU), vrot: rnd(-11, 11), tilt: rnd(TAU), vtilt: rnd(5, 14),
        verts, tint: i % 3 === 0 ? 'rgba(210,242,255,' : (i % 3 === 1 ? 'rgba(255,252,245,' : 'rgba(182,226,255,')
      });
    }
    // 4. Comedic dizzy golden stars flying off impact!
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + rnd(-0.15, 0.15), sp = rnd(140, 420);
      shatter.stars.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, r: rnd(6, 14), rot: rnd(TAU), vrot: rnd(-7, 7) });
    }
  }

  function updateAndDrawPlayFX(dt, uIntro) {
    if (!playCv || !playCtx) return;
    const ctx = playCtx, W = playW, H = playH, dpr = playDpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, playCv.width, playCv.height);
    if (!gateOpen || !W) return;

    // Reveal bottom interactive replay dock cleanly once the tree is built
    if (!funToolsShown && uIntro >= 0.96) {
      funToolsShown = true;
      if (el.playDock) {
        el.playDock.hidden = false;
        requestAnimationFrame(() => el.playDock && el.playDock.classList.add('is-on'));
      }
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // ---- 1. Topper Golden Ripple Wave ----
    if (treeWaveT > 0 && elapsed - treeWaveT < 1.35 && starMesh) {
      const k = (elapsed - treeWaveT) / 1.35;
      const p = projectWorldToScreen(starMesh.position.x, starMesh.position.y, starMesh.position.z);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,226,154,${((1 - k) * 0.72).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, 4.5 * (1 - k));
      ctx.beginPath(); ctx.arc(p.x, p.y, 20 + k * Math.min(W, H) * 0.44, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // ---- 2. Interactive Fairy-Wand Sparkler Trail (on sky drag) ----
    for (let i = wandTrail.length - 1; i >= 0; i--) {
      const w = wandTrail[i];
      w.age += dt;
      if (w.age >= w.life) { wandTrail.splice(i, 1); continue; }
      w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 38 * dt;
      const a = 1 - w.age / w.life;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      ctx.fillStyle = w.hue;
      const r = w.r * (0.4 + 0.6 * a);
      ctx.beginPath(); ctx.moveTo(w.x, w.y - r * 2.1); ctx.quadraticCurveTo(w.x + r * 0.25, w.y - r * 0.25, w.x + r * 2.1, w.y); ctx.quadraticCurveTo(w.x + r * 0.25, w.y + r * 0.25, w.x, w.y + r * 2.1); ctx.quadraticCurveTo(w.x - r * 0.25, w.y + r * 0.25, w.x - r * 2.1, w.y); ctx.quadraticCurveTo(w.x - r * 0.25, w.y - r * 0.25, w.x, w.y - r * 2.1); ctx.fill();
      ctx.restore();
    }

    // ---- 3. 12 Hanging Naiwa-Head Tree Ornaments (swaying golden threads + rolling tree-slope physics!) ----
    const ornVis = smoothstep(0.84, 1.0, uIntro);
    if (ornVis > 0.01 && naiwaOrnaments.length && treeObj) {
      const rotY = treeObj.rotation.y;
      const scBase = clamp(Math.min(W, H) / 920, 0.58, 1.12);
      const treeTopP = projectWorldToScreen(0, 8.3, 0);
      const treeBotP = projectWorldToScreen(0, 0.0, 0);
      const treeBotEdgeP = projectWorldToScreen(3.05, 0.0, 0);
      const treeHalfBaseW = Math.max(80, Math.abs(treeBotEdgeP.x - treeBotP.x));
      const treeTopY = treeTopP.y, treeBotY = treeBotP.y, treeCenterX = treeBotP.x;

      // Update & project all ornaments
      for (let i = 0; i < naiwaOrnaments.length; i++) {
        const o = naiwaOrnaments[i];
        const th = o.th0 + rotY;
        const wx = Math.cos(th) * o.r3, wz = Math.sin(th) * o.r3;
        const p = projectWorldToScreen(wx, o.y3, wz);
        o.ax = p.x; o.ay = p.y; o.depth = wz;
        // Show front-facing ~72% of ornaments crisply so the tree never looks overcrowded from behind
        o.vis = (o.state === 'hang') ? (wz > -0.75) : (o.state === 'falling');
        const depthSc = clamp(0.82 + (wz + 2.5) * 0.065, 0.72, 1.14);
        o.sz = 23 * scBase * depthSc;
        const lenPx = o.strLen * scBase * depthSc;

        if (o.state === 'hang') {
          o.popIn = Math.min(1, o.popIn + dt * 3.2);
          const isHov = hoveredOrnament === o;
          o.hover += ((isHov ? 1 : 0) - o.hover) * Math.min(1, dt * 14);
          // Spring pendulum breeze physics
          const wind = Math.sin(elapsed * 1.45 + i * 1.3) * 0.45 + (isHov ? Math.sin(elapsed * 16) * 2.2 : 0);
          o.vang += (-11.5 * o.ang - 1.9 * o.vang + wind) * dt;
          o.ang = clamp(o.ang + o.vang * dt, -1.15, 1.15);
          o.hx = o.ax + Math.sin(o.ang) * lenPx;
          o.hy = o.ay + Math.cos(o.ang) * lenPx;
        } else if (o.state === 'falling') {
          if (o.snapAge > 0 && o.snapAge < 0.45) o.snapAge += dt;
          o.fallAge += dt;
          o.vy += 920 * scBase * dt;
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.rot += o.vrot * dt;

          // Tree-branch slope bounce physics: as head falls past pine tiers, it bounces outward & rolls down the boughs!
          if (o.y > treeTopY + 30 && o.y < treeBotY - 24 && o.vy > 0 && o.bounces < 3) {
            const frac = clamp((o.y - treeTopY) / Math.max(1, treeBotY - treeTopY), 0, 1);
            const coneHalfW = treeHalfBaseW * (0.14 + 0.88 * frac);
            const dxTree = o.x - treeCenterX;
            if (Math.abs(dxTree) < coneHalfW * 0.94 && Math.random() < dt * 7.2) {
              const dir = dxTree >= 0 ? 1 : -1;
              o.vy = -Math.abs(o.vy) * rnd(0.36, 0.52) - 45 * scBase;
              o.vx = dir * (Math.abs(o.vx) * 0.7 + rnd(70, 145) * scBase);
              o.vrot = dir * rnd(8, 16);
              o.bounces++;
              if (audio.ctx) audio.sfxRollBounce(0.65);
              if (fx) {
                for (let k = 0; k < 7; k++) {
                  const a = rnd(TAU), sp = rnd(20, 85) * fx.sc;
                  fx._ember(o.x, o.y + o.sz * 0.5, Math.cos(a) * sp, Math.sin(a) * sp - 24, k % 2 ? FXM.style('green') : FXM.style('gold'), { life: rnd(0.28, 0.55), size: rnd(0.6, 1.2), drag: 2.2, grav: 65, alpha0: 0.85, glitter: 0.8, gfreq: 28 });
                }
              }
            }
          }
          // Ground floor elastic bounce & snow-roll!
          const floorY = H - o.sz - 12;
          if (o.y >= floorY) {
            o.y = floorY;
            if (Math.abs(o.vy) > 95 * scBase) {
              o.vy = -Math.abs(o.vy) * 0.54;
              o.vx *= 0.88;
              o.vrot = (o.vx / Math.max(14, o.sz)) * 1.15;
              if (audio.ctx) audio.sfxRollBounce(clamp(Math.abs(o.vy) / 380, 0.25, 0.9));
              // Little snow puff on landing
              if (fx) {
                for (let k = 0; k < 6; k++) fx._ember(o.x + rnd(-10, 10), floorY + o.sz * 0.6, rnd(-55, 55), rnd(-65, -18), FXM.style('white'), { life: rnd(0.3, 0.6), size: rnd(0.8, 1.5), drag: 2.4, grav: 90, alpha0: 0.78 });
              }
            } else {
              o.vy = 0;
              o.vx *= Math.pow(0.86, dt * 60 * 0.08);
              o.vrot = o.vx / Math.max(14, o.sz);
            }
          }
          if (o.x < -80 || o.x > W + 80 || o.fallAge > 5.0) {
            o.state = 'gone';
            syncRehangBtn();
          }
        }
      }

      // Draw hanging ornaments (sorted back-to-front by depth)
      const drawList = naiwaOrnaments.filter(o => o.vis).sort((a, b) => a.depth - b.depth);
      for (let i = 0; i < drawList.length; i++) {
        const o = drawList[i];
        if (o.state === 'hang') {
          const depthAlpha = ornVis * clamp(0.65 + (o.depth + 0.8) * 0.25, 0.45, 1.0);
          const popSc = spring01(o.popIn) * (1 + 0.16 * o.hover);
          ctx.save();
          ctx.globalAlpha = depthAlpha;
          // 1. Shimmering golden hanging thread from pine bough to ornament cap
          const tg = ctx.createLinearGradient(o.ax, o.ay, o.hx, o.hy);
          tg.addColorStop(0, 'rgba(255,226,154,.35)');
          tg.addColorStop(0.5, o.hover > 0.1 ? 'rgba(255,248,216,.98)' : 'rgba(255,222,146,.82)');
          tg.addColorStop(1, 'rgba(240,196,108,.95)');
          ctx.strokeStyle = tg;
          ctx.lineWidth = o.hover > 0.1 ? 2.2 : 1.35;
          ctx.beginPath(); ctx.moveTo(o.ax, o.ay); ctx.lineTo(o.hx, o.hy - o.sz * 0.72 * popSc); ctx.stroke();
          // Tiny gleaming pin knot on pine leaf
          ctx.fillStyle = '#FFE9B2';
          ctx.beginPath(); ctx.arc(o.ax, o.ay, 2.4, 0, TAU); ctx.fill();

          // 2. Cutout Naiwa head charm swinging on the thread
          ctx.translate(o.hx, o.hy);
          ctx.rotate(o.ang * 0.85);
          ctx.scale(popSc, popSc);
          // Warm golden charm halo & hover ring
          const r = o.sz;
          if (o.hover > 0.04) {
            ctx.strokeStyle = `rgba(255,232,166,${(o.hover * 0.92).toFixed(3)})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(0, 0, r * 1.14, 0, TAU); ctx.stroke();
          }
          const hg = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
          hg.addColorStop(0, 'rgba(255,226,152,.36)'); hg.addColorStop(1, 'rgba(255,210,120,0)');
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, TAU); ctx.fill();
          // Tiny brass ornament bail cap at top of head
          ctx.fillStyle = '#E6BC66';
          ctx.beginPath(); ctx.roundRect(-5, -r * 0.96, 10, 6, 2); ctx.fill();
          ctx.strokeStyle = '#FFF0C2'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(0, -r * 1.06, 3.2, 0, TAU); ctx.stroke();
          // Draw the cutout Naiwa meme head!
          if (o.img && o.img.complete && o.img.naturalWidth) {
            ctx.drawImage(o.img, -r, -r, r * 2, r * 2);
          }
          ctx.restore();
        } else if (o.state === 'falling') {
          // Recoiling snapped golden thread
          if (o.snapAge > 0 && o.snapAge < 0.42) {
            const sk = 1 - o.snapAge / 0.42;
            ctx.save(); ctx.strokeStyle = `rgba(255,232,168,${(sk * 0.85).toFixed(3)})`; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(o.ax, o.ay);
            ctx.quadraticCurveTo(o.ax + Math.sin(o.snapAge * 45) * 10 * sk, o.ay + o.snapLen * sk * 0.4, o.ax, o.ay + o.snapLen * sk * 0.72);
            ctx.stroke(); ctx.restore();
          }
          // Tumble-rolling Naiwa head!
          const fadeOut = o.fallAge > 4.2 ? clamp(1 - (o.fallAge - 4.2) / 0.8, 0, 1) : 1;
          ctx.save();
          ctx.globalAlpha = fadeOut;
          ctx.translate(o.x, o.y);
          ctx.rotate(o.rot);
          const r = o.sz * 1.12;
          if (o.img && o.img.complete && o.img.naturalWidth) {
            ctx.drawImage(o.img, -r, -r, r * 2, r * 2);
          }
          ctx.restore();
        }
      }
    }

    // ---- 4. Dramatic Speed Lines during Sleigh Charge toward Screen Center! ----
    if (finale.state === 'sleighCharge') {
      const k = clamp((elapsed - finale.t0) / finale.chargeDur, 0, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cx = W * 0.5, cy = H * 0.5, maxR = Math.hypot(W, H) * 0.6;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU + Math.sin(elapsed * 12 + i) * 0.04;
        const r0 = maxR * (0.34 - 0.14 * k + (i % 3) * 0.05);
        const lg = ctx.createLinearGradient(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        lg.addColorStop(0, 'rgba(255,232,174,0)');
        lg.addColorStop(1, `rgba(255,236,184,${(0.32 * k).toFixed(3)})`);
        ctx.strokeStyle = lg; ctx.lineWidth = 1.8 + k * 2.4;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR); ctx.stroke();
      }
      ctx.restore();
    }

    // ---- 5. Full-Screen Shattered Glass Impact Effect! ----
    if (shatter.active) {
      const age = elapsed - shatter.t0;
      if (age >= shatter.dur) {
        shatter.active = false;
      } else {
        const crackFade = age < 3.9 ? 1 : clamp(1 - (age - 3.9) / (shatter.dur - 3.9), 0, 1);
        const cx = shatter.cx, cy = shatter.cy;

        // Brief bright impact flash right at t = 0..0.32s
        if (age < 0.34) {
          const fk = 1 - age / 0.34;
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.55);
          fg.addColorStop(0, `rgba(255,254,248,${(fk * 0.88).toFixed(3)})`);
          fg.addColorStop(0.28, `rgba(215,240,255,${(fk * 0.42).toFixed(3)})`);
          fg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
        }

        // Frosted pulverized impact crater + radial & concentric beveled glass cracks!
        ctx.save();
        ctx.globalAlpha = crackFade;
        const coreR = 54 * clamp(Math.min(W, H) / 860, 0.7, 1.15);
        const coreG = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 1.8);
        coreG.addColorStop(0, 'rgba(245,252,255,.52)');
        coreG.addColorStop(0.35, 'rgba(195,232,255,.22)');
        coreG.addColorStop(1, 'rgba(180,220,255,0)');
        ctx.fillStyle = coreG; ctx.beginPath(); ctx.arc(cx, cy, coreR * 1.8, 0, TAU); ctx.fill();

        const strokeCrack = (pts, w, al) => {
          // Dark refraction shadow edge
          ctx.strokeStyle = `rgba(6,16,28,${(al * 0.65).toFixed(3)})`;
          ctx.lineWidth = w + 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); pts.forEach((p, idx) => idx ? ctx.lineTo(p[0] + 1.5, p[1] + 1.8) : ctx.moveTo(p[0] + 1.5, p[1] + 1.8)); ctx.stroke();
          // Crisp ice-white prismatic glass fracture line
          ctx.strokeStyle = `rgba(232,248,255,${(al * 0.94).toFixed(3)})`;
          ctx.lineWidth = w;
          ctx.beginPath(); pts.forEach((p, idx) => idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
          // Thin bright specular highlight offset
          ctx.strokeStyle = `rgba(255,255,255,${(al * 0.72).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, w * 0.42);
          ctx.beginPath(); pts.forEach((p, idx) => idx ? ctx.lineTo(p[0] - 0.8, p[1] - 0.8) : ctx.moveTo(p[0] - 0.8, p[1] - 0.8)); ctx.stroke();
        };
        for (let i = 0; i < shatter.cracks.length; i++) strokeCrack(shatter.cracks[i].pts, shatter.cracks[i].w, shatter.cracks[i].alpha);
        for (let i = 0; i < shatter.rings.length; i++) strokeCrack(shatter.rings[i].pts, shatter.rings[i].w, shatter.rings[i].alpha);
        ctx.restore();

        // Flying 3D-tumbling translucent polygonal glass shards
        for (let i = 0; i < shatter.shards.length; i++) {
          const sh = shatter.shards[i];
          sh.vy += 1280 * dt;
          sh.x += sh.vx * dt; sh.y += sh.vy * dt;
          sh.vx *= Math.pow(0.985, dt * 60);
          sh.rot += sh.vrot * dt; sh.tilt += sh.vtilt * dt;
          if (sh.y > H + 80) continue;
          const glint = 0.35 + 0.65 * Math.abs(Math.cos(sh.tilt));
          const sy = Math.max(0.18, Math.abs(Math.sin(sh.tilt)));
          ctx.save();
          ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot); ctx.scale(1, sy);
          ctx.beginPath();
          sh.verts.forEach((v, idx) => idx ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]));
          ctx.closePath();
          ctx.fillStyle = sh.tint + (0.28 + 0.42 * glint).toFixed(3) + ')';
          ctx.fill();
          ctx.strokeStyle = `rgba(255,255,255,${(0.55 + 0.45 * glint).toFixed(3)})`;
          ctx.lineWidth = 1.25; ctx.stroke();
          ctx.restore();
        }
        // Comedic dizzy golden stars bouncing off impact!
        if (age < 2.2) {
          const sa = clamp(1 - age / 2.2, 0, 1);
          for (let i = 0; i < shatter.stars.length; i++) {
            const st = shatter.stars[i];
            st.vy += 520 * dt; st.x += st.vx * dt; st.y += st.vy * dt; st.rot += st.vrot * dt;
            ctx.save(); ctx.globalAlpha = sa; ctx.translate(st.x, st.y); ctx.rotate(st.rot);
            ctx.fillStyle = '#FFE488';
            ctx.beginPath();
            for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr0 = k % 2 ? st.r * 0.45 : st.r; k ? ctx.lineTo(Math.cos(a) * rr0, Math.sin(a) * rr0) : ctx.moveTo(Math.cos(a) * rr0, Math.sin(a) * rr0); }
            ctx.closePath(); ctx.fill(); ctx.restore();
          }
        }
      }
    }

    // ---- 6. Playful Floating Speech Bubbles ----
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.age += dt;
      if (b.age >= b.life) { bubbles.splice(i, 1); continue; }
      const pIn = smoothstep(0, 0.16, b.age);
      const pOut = 1 - smoothstep(b.life - 0.35, b.life, b.age);
      const al = pIn * pOut;
      const by = b.y - b.age * 18;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(b.text).width;
      const pw = tw + 24, ph = 30;
      const bx = clamp(b.x, pw * 0.5 + 12, W - pw * 0.5 - 12);
      ctx.fillStyle = 'rgba(18, 28, 30, 0.88)';
      ctx.strokeStyle = 'rgba(255, 218, 146, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(bx - pw * 0.5, by - ph * 0.5, pw, ph, 15); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF5DF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.text, bx, by + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  /* ============================================================
   *  Bind events
   * ============================================================ */
  function bindEvents() {
    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', () => { camParT.x = 0; camParT.y = 0; });
    if (el.btnRehang) el.btnRehang.addEventListener('click', () => {
      unlockAudio();
      const dropped = naiwaOrnaments.filter(o => o.state !== 'hang').length;
      if (dropped > 0) rehangAllOrnaments();
      else {
        shakeTreeOrnaments(6.5);
        const live = naiwaOrnaments.filter(o => o.vis && o.state === 'hang');
        if (live.length) dropOrnament(pick(live));
      }
    });
    if (el.btnCrash) el.btnCrash.addEventListener('click', () => {
      unlockAudio();
      if (el.crashLabel) el.crashLabel.textContent = '再撞一次';
      el.btnCrash.classList.remove('is-pulse'); void el.btnCrash.offsetWidth; el.btnCrash.classList.add('is-pulse');
      triggerSleighCrash();
    });
    // any first gesture anywhere (canvas, buttons, keyboard, touch) unlocks / resumes the music
    window.addEventListener('pointerdown', () => unlockAudio(), true);
    window.addEventListener('keydown', () => unlockAudio(), true);
    window.addEventListener('touchstart', () => unlockAudio(), { capture: true, passive: true });

    if (el.btnSound) el.btnSound.addEventListener('click', () => {
      data.musicOn = !data.musicOn; el.inMusic.checked = data.musicOn; syncSoundBtn();
      try {
        audio.muted = !data.musicOn;
        if (audio.ctx) audio.setMuted(!data.musicOn);
      } catch (e) { /* ignore */ }
      if (data.musicOn) {
        unlockAudio();
        if (audio.ctx && audio.ctx.state === 'running' && !musicStarted) startMusic();
        try { if (audio.tick) audio.tick(); } catch (e) { /* ignore */ }
      }
      updateMusicCue();
      toast(data.musicOn ? '声音已开启' : '已静音', 1400);
    });
    if (el.btnWrite) el.btnWrite.addEventListener('click', openDrawer);
    el.drawerClose.addEventListener('click', closeDrawer);
    el.scrim.addEventListener('click', closeDrawer);
    el.btnPreview.addEventListener('click', closeDrawer);
    el.btnExport.addEventListener('click', exportGift);
    el.giftAdd.addEventListener('click', () => ensureGiftInput().click());

    // modal
    el.gcardBtn.addEventListener('click', closeGift);
    el.gcardClose.addEventListener('click', closeGift);
    el.modalBackdrop.addEventListener('click', closeGift);
    document.addEventListener('keydown', e => {
      if (!gateOpen) return;
      if (e.key === 'Escape') { if (state.modalOpen) closeGift(); else if (drawerOpen) closeDrawer(); }
      if ((e.key === 'Enter' || e.key === ' ') && state.modalOpen && !state.modalBusy && document.activeElement === document.body) { e.preventDefault(); closeGift(); }
    });

    // drawer fields
    el.inTo.addEventListener('input', () => { data.to = el.inTo.value.trim().slice(0, 12); updateText(); });
    el.inFrom.addEventListener('input', () => { data.from = el.inFrom.value.trim().slice(0, 12); updateText(); });
    el.inMsg.addEventListener('input', () => { data.msg = el.inMsg.value.slice(0, 80); updateText(); renderLib(); });
    el.inMusic.addEventListener('change', () => {
      data.musicOn = el.inMusic.checked; syncSoundBtn();
      try { audio.muted = !data.musicOn; if (audio.ctx) audio.setMuted(!data.musicOn); } catch (e) { /* ignore */ }
      if (data.musicOn) { unlockAudio(); if (audio.ctx && audio.ctx.state === 'running' && !musicStarted) startMusic(); }
      updateMusicCue();
    });
  }

  /* ============================================================
   *  Main loop
   * ============================================================ */
  function frame(now) {
    requestAnimationFrame(frame);
    if (!renderer) return;
    if (!lastNow) lastNow = now;
    const rawDt = (now - lastNow) / 1000;
    const dt = Math.min(0.05, reduceMotion ? rawDt * 0.35 : rawDt); lastNow = now;
    if (gateOpen) elapsed += dt; else elapsed = 0; // the timeline starts only after the greeting card is tapped

    // camera subtle parallax + impact screen shake
    if (reduceMotion) { camPar.x = 0; camPar.y = 0; camShake = 0; }
    else {
      if (elapsed - lastPointer > 3.0) { camParT.x = Math.sin(elapsed * 0.17) * 0.25 + Math.sin(elapsed * 0.41) * 0.08; camParT.y = Math.sin(elapsed * 0.14 + 1.1) * 0.2; }
      const k = Math.min(1, dt * 2.6); camPar.x += (camParT.x - camPar.x) * k; camPar.y += (camParT.y - camPar.y) * k;
      if (camShake > 0) camShake = Math.max(0, camShake - dt * 1.65);
    }
    const shX = camShake > 0 ? Math.sin(elapsed * 78) * camShake * camShake * 0.48 : 0;
    const shY = camShake > 0 ? Math.cos(elapsed * 92) * camShake * camShake * 0.36 : 0;
    camera.position.set(camPar.x * 0.42 + shX, camBaseY + camPar.y * 0.24 + shY, dist);
    camera.lookAt(camPar.x * 0.1 + shX * 0.3, camLookY + camPar.y * 0.08 + shY * 0.3, 0);
    camera.updateMatrixWorld();

    // entrance choreography: title letters (0–2.9s) → gift box → ribbon swirl → halo ring → tree grows out of the swirling disc
    const uIntro = reduceMotion ? 1 : clamp((elapsed - T.TREE0) / (T.TREE_END - T.TREE0), 0, 1);
    pointsMat.uniforms.uTime.value = elapsed;
    pointsMat.uniforms.uIntro.value = uIntro;
    const nebK = reduceMotion ? 1 : smoothstep(0.0, 0.55, uIntro);
    const nebOut = reduceMotion ? 0 : 1 - smoothstep(0.62, 1.0, uIntro); // warm halo behind the tree melts away as the tree completes
    for (let i = 0; i < nebMats.length; i++) {
      const nm = nebMats[i], nu = nm.userData;
      nm.opacity = nu.baseOp * nebK * (nu.warm ? nebOut : 1);
    }
    if (snowPts) snowPts.visible = reduceMotion ? true : (elapsed > T.TREE0 + 0.7 && uIntro > 0.15);
    updateIntro(dt);

    // rotations & breathing
    if (treeObj) { treeObj.rotation.y = elapsed * 0.045; const bs = 1 + Math.sin(elapsed * 0.9) * 0.006; treeObj.scale.set(bs, 1, bs); }
    if (galaxyObj) galaxyObj.rotation.y = elapsed * 0.06;

    // Refined crystal snowflake-lantern finial topper (tasteful, warm, never blinding)
    if (starMesh) {
      const st = reduceMotion ? 10 : elapsed - T.STAR;
      const appear = spring01(clamp(st / 0.9, 0, 1));
      const introFlash = st >= 0 ? Math.exp(-Math.pow((st - 0.3) / 0.22, 2)) : 0;
      starT = st;
      starCheer *= Math.exp(-dt * 2.2);
      const fl = introFlash * 0.45 + starCheer * 0.40;
      const breath = 1 + 0.025 * Math.sin(elapsed * 1.2);
      starMesh.visible = appear > 0.002;
      const ss = (0.45 + 0.55 * appear) * (1 + fl * 0.10) * breath;
      starMesh.scale.set(ss, ss, 1);
      // Gentle upright crystalline sway (keeps the finial base cleanly seated on the tree tip)
      starMesh.rotation.z = Math.sin(elapsed * 0.65) * 0.035 + (1 - appear) * 0.16;
      const sb = 0.96 + fl * 0.22;
      starMesh.material.color.setRGB(sb, sb * 0.98, sb * 0.94);
      starRays.visible = appear > 0.002;
      const rs = (0.85 + 0.15 * appear) * (1 + fl * 0.24) * breath;
      starRays.scale.set(rs, rs, 1);
      starRays.rotation.z = elapsed * 0.05;
      starRays.material.opacity = appear * (0.16 + 0.05 * Math.sin(elapsed * 1.3)) + Math.min(0.28, fl * 0.28);
      starGlow.visible = appear > 0.002;
      const gs = (0.88 + 0.12 * appear) * (1 + 0.05 * Math.sin(elapsed * 1.6)) * (1 + fl * 0.35);
      starGlow.scale.set(gs, gs, 1);
      starGlow.material.opacity = appear * (0.24 + 0.06 * Math.sin(elapsed * 1.4)) + Math.min(0.32, fl * 0.30);
    }

    // snow
    if (!reduceMotion) updateSnow(dt);

    // sleigh: departs from the bottom-right right after the tree has appeared
    if (sleigh.state === 'wait' && elapsed >= sleigh.startAt) startSleigh();
    if (!introHintShown && elapsed > T.STAR + 0.85) { introHintShown = true; showHint('点击任意处放烟花 · 稍后，礼物会送到树下', 16000); }
    updateSleigh(dt);
    updateScreens();
    updateSantaAndBox(dt);
    // golden stardust trailing behind the sleigh during its flight / orbit / screen charge (embers only)
    if (fx && (sleigh.state === 'flying' || finale.state === 'sleighOrbit' || finale.state === 'sleighCharge') && sleighGroup && sleighGroup.visible) {
      sleigh.emitAcc += dt * 86;
      let guard = 0;
      while (sleigh.emitAcc >= 1 && guard++ < 7) {
        sleigh.emitAcc -= 1;
        const ax = rnd(1060, 1720), ay = rnd(410, 570);
        const lx = (ax - SANTA.ART.W / 2) * (SANTA.ART.planeW / SANTA.ART.W), ly = (SANTA.ART.H / 2 - ay) * (SANTA.ART.planeW / SANTA.ART.W);
        _v1.set(lx, ly, 0); sleighGroup.localToWorld(_v1); _v2.copy(_v1).project(camera);
        if (_v2.z > 1 || _v2.z < -1) continue;
        const sx = (_v2.x * 0.5 + 0.5) * window.innerWidth, sy = (1 - (_v2.y * 0.5 + 0.5)) * window.innerHeight;
        const a = rnd(TAU), sp = rnd(20, 100) * (fx.sc || 1);
        fx._ember(sx + rnd(-30, 12), sy + rnd(-22, 14), Math.cos(a) * sp - 12, Math.sin(a) * sp + 22, Math.random() < 0.42 ? FXM.style('champagne') : (Math.random() < 0.25 ? FXM.style('white') : FXM.style('gold')), {
          life: rnd(0.8, 1.8), size: rnd(0.65, 1.8), drag: 1.3, grav: 22, alpha0: 0.92, glitter: 0.85, gfreq: 26
        });
      }
    }
    // fireworks: user clicks only (no ambient / scheduled shows); ribbon / halo of the entrance are drawn on the same overlay
    if (fx) { fx.update(dt); fx.render(dt); drawIntroFX(elapsed); }
    updateAndDrawPlayFX(dt, uIntro);

    // tooltip / hover hygiene
    if (hoverBox && (state.modalOpen || drawerOpen || !boxState.present || boxState.visT < 0.5)) setHover(false, { clientX: -999, clientY: -999 });

    post.render();
  }

  /* ============================================================
   *  Boot
   * ============================================================ */
  function failInit(err) {
    console.error('[StarryChristmas] init failed', err);
    document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;display:grid;place-items:center;z-index:200;background:#030607;color:#f4ead5;font:16px/1.9 serif;text-align:center;padding:24px">当前浏览器无法启用 WebGL，请换用最新版 Chrome / Edge / Safari 打开这棵圣诞树。</div>');
  }
  function buildTitle() {
    const h = document.getElementById('heroScript'); if (!h) return;
    h.innerHTML = '';
    const rots = [-11, 9, -8, 10, -8, 7, -9, 8, -8, 11, -9, 8];
    let li = 0;
    for (const ch of 'Merry Christmas') {
      if (ch === ' ') { const sp = document.createElement('span'); sp.className = 'sp'; sp.setAttribute('aria-hidden', 'true'); h.appendChild(sp); continue; }
      const s = document.createElement('span'); s.className = 'ltr'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', li); s.style.setProperty('--r0', rots[li % rots.length]); s.style.setProperty('--r1', (-rots[li % rots.length] * 0.72).toFixed(1));
      s.style.setProperty('--d', (0.12 + li * 0.086).toFixed(3) + 's');
      h.appendChild(s); li++;
    }
  }
  function boot() {
    buildTitle();
    updateText(); syncSoundBtn(); syncInputs(); buildDrawerUI();
    // gate: every recipient first sees the greeting card (To / blessing / From) and taps it to enter;
    // QA / authoring params on the source file (t0, drawer, gate=0) skip the card.
    const skipGate = !IS_EXPORT && (params.has('t0') || params.get('drawer') === '1' || params.get('gate') === '0');
    if (skipGate) {
      if (params.get('t0')) elapsed = clamp(Number(params.get('t0')) || 0, 0, 80);
      gateOpen = true;
      if (el.gate) el.gate.hidden = true;
      document.body.classList.add('is-started');
    } else {
      gateOpen = false; coverUnsealed = false; elapsed = 0;
      if (el.gate) {
        el.gate.hidden = false;
        el.gate.classList.remove('is-open', 'is-unsealing', 'is-inner');
        el.gate.classList.add('is-cover');
        el.gate.setAttribute('aria-hidden', 'false');
        if (el.gateCover) {
          el.gateCover.setAttribute('aria-hidden', 'false'); el.gateCover.tabIndex = 0;
          el.gateCover.addEventListener('click', unsealCover);
        }
        if (el.gateCard) {
          el.gateCard.setAttribute('aria-hidden', 'true'); el.gateCard.tabIndex = -1;
          el.gateCard.addEventListener('click', openGate);
        }
        setTimeout(() => { try { if (el.gateCover && !coverUnsealed) el.gateCover.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 140);
      } else { gateOpen = true; coverUnsealed = true; document.body.classList.add('is-started'); }
    }
    fx = new FXM.Fireworks($('#fx'));
    fx.onLaunch = (cfg) => { if (audio.ctx) audio.sfxLaunch(cfg && cfg.pan || 0); };
    fx.onBurst = (info) => {
      if (!audio.ctx) return;
      const pan = info && info.x != null ? clamp((info.x / Math.max(1, window.innerWidth)) * 2 - 1, -0.75, 0.75) : 0;
      audio.sfxBurst(1, false, { type: info && info.type, pan });
    };
    fx.onCrackle = (lvl) => { if (audio.ctx) audio.sfxCrackle(lvl, rnd(-0.45, 0.45)); };
    bindEvents();
    requestAnimationFrame(frame);
    setTimeout(() => {
      try {
        initGL();
        initNaiwaOrnaments();
        state.ready = true;
        if (!IS_EXPORT && params.get('drawer') === '1') openDrawer();
      } catch (err) { failInit(err); }
    }, 30);
    // try to start the music box immediately; if the browser blocks autoplay, tapping the greeting card (a real gesture)
    // unlocks the audio context and the music starts together with the bouncing title letters.
    setTimeout(tryAutoplay, 80);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* small debugging / QA surface */
  window.__star = {
    get elapsed() { return elapsed; }, get state() { return state; }, get data() { return data; },
    get fx() { return fx; },
    get sleigh() { return sleigh; },
    get boxScreen() { return placedScreen; },
    get boxState() { return boxState; },
    get santaInfo() { return { active: santa.active, startAt: santa.startAt, placed: santa.placed, texCarry: santa.texCarry, t0: santa.t0 }; },
    get santaGiftId() { return state.santaGiftId; },
    get timeline() { return T; },
    get introBoxInfo() { return { visible: !!(introBox && introBox.visible) }; },
    get gateOpen() { return gateOpen; },
    get finaleInfo() { return { state: finale.state, t0: finale.t0 }; },
    get caravanHasSanta() { return caravanHasSanta; },
    get santaActorVisible() { return !!(santaActor && santaActor.visible); },
    openGift, closeGift, closeDrawer, unsealCover, openGate,
    get coverUnsealed() { return coverUnsealed; },
    dropOrnament: (i) => { if (naiwaOrnaments[i]) dropOrnament(naiwaOrnaments[i]); },
    rehangAllOrnaments, triggerSleighCrash, startGlassShatter,
    get ornaments() { return naiwaOrnaments.map(o => ({ id: o.id, state: o.state, vis: o.vis, hx: Math.round(o.hx), hy: Math.round(o.hy) })); },
    get shatterActive() { return shatter.active; },
    audioInfo: () => ({ ctx: audio.ctx ? audio.ctx.state : 'none', playing: audio.playing, track: audio.track, muted: audio.muted, master: audio.ctx ? +audio.master.gain.value.toFixed(3) : 0 }),
    fire: (x, y, type, palette) => { const cfg = { type: type || FXM.pickType(), palette: palette || FXM.pickSet() }; fx.launch(x, y, cfg); },
    burstNow: (x, y, type, palette) => { fx.burst(x, y, type || 'peony', { palette: palette || FXM.pickSet() }); },
    exportInfo: () => { const h = buildExportHTML(); return { len: h.length, kb: Math.round(h.length / 1024), gifts: state.gifts.length }; }
  };
})();
