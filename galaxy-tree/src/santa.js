/* ============================================================
 *  Starry Christmas · santa.js  (v2 — more realistic, painterly-vector shading)
 *  Santa Claus / reindeer team / sleigh / gift boxes / full-body Santa
 *  All art is original and drawn procedurally with Canvas 2D.
 * ============================================================ */
(function () {
  'use strict';

  const CW = 1800, CH = 640;
  const TAU = Math.PI * 2;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function sparkle(ctx, x, y, r, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 0.9 : alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.12, y - r * 0.12, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.12, y + r * 0.12, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.12, y + r * 0.12, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.12, y - r * 0.12, x, y - r);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  /* soft fluffy fur trim along a polyline (rounded cloud-like lobes, painterly shading) */
  function fluff(ctx, pts, halfW, seed, tones) {
    const r2 = mulberry32(seed || 5);
    const F = tones || ['#A69B88', '#D6CCBC', '#F3EEE5', '#FFFFFF'];
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n = Math.max(1, Math.round(L / (halfW * 0.4)));
      const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      for (let j = 0; j < n; j++) { const t = j / n; samples.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nx, ny]); }
    }
    const lp = pts[pts.length - 1]; samples.push([lp[0], lp[1], 0, 0]);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const band = (w, col, ox, oy) => {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i < pts.length; i++) { const x = pts[i][0] + (ox || 0), y = pts[i][1] + (oy || 0); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    };
    band(halfW * 2.0, F[0], 0.8, 1.6);
    band(halfW * 1.7, F[1], 0, 0);
    // rounded lobes along both sides -> soft scalloped cloud silhouette
    for (let i = 0; i < samples.length; i++) {
      const sm = samples[i];
      for (let k = 0; k < 2; k++) {
        const sg = k ? 1 : -1;
        const rad = halfW * (0.32 + r2() * 0.17);
        const off = halfW * (0.52 + r2() * 0.20);
        const ox = sm[0] + sm[2] * sg * off + (r2() - 0.5) * halfW * 0.3;
        const oy = sm[1] + sm[3] * sg * off + (r2() - 0.5) * halfW * 0.3;
        const g = ctx.createLinearGradient(ox - rad * 0.7, oy - rad, ox + rad * 0.5, oy + rad);
        g.addColorStop(0, F[3]); g.addColorStop(0.45, F[2]); g.addColorStop(1, F[1]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, TAU); ctx.fill();
      }
    }
    // bright puffs through the middle + subtle grey curls for depth
    for (let i = 0; i < samples.length; i++) {
      const sm = samples[i];
      const rad = halfW * (0.34 + r2() * 0.14);
      const ox = sm[0] + (r2() - 0.5) * halfW * 0.6, oy = sm[1] + (r2() - 0.5) * halfW * 0.5 - halfW * 0.05;
      const g = ctx.createRadialGradient(ox - rad * 0.4, oy - rad * 0.45, rad * 0.08, ox, oy, rad);
      g.addColorStop(0, F[3]); g.addColorStop(0.62, F[2]); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < samples.length; i += 3) {
      const sm = samples[i];
      const bx = sm[0] + (r2() - 0.5) * halfW * 0.7, by = sm[1] + halfW * 0.3 + r2() * halfW * 0.24;
      ctx.strokeStyle = 'rgba(150,138,120,.3)'; ctx.lineWidth = Math.max(1.2, halfW * 0.09); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - halfW * 0.16, by); ctx.quadraticCurveTo(bx, by + halfW * 0.16, bx + halfW * 0.16, by - halfW * 0.02); ctx.stroke();
    }
    ctx.restore();
  }

  /* ============================================================
   *  REINDEER  (leaping / galloping, facing left)
   * ============================================================ */
  function limb(ctx, pts, widths, cTop, cMid, cLo, hoofCol) {
    ctx.save(); ctx.lineJoin = 'round';
    // soft cast shadow under the leg
    ctx.strokeStyle = 'rgba(24,12,6,.35)'; ctx.lineCap = 'round';
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.lineWidth = Math.max(widths[i], widths[i + 1]) * 0.52;
      ctx.beginPath(); ctx.moveTo(pts[i][0] + 2.5, pts[i][1] + 3.5); ctx.lineTo(pts[i + 1][0] + 2.5, pts[i + 1][1] + 3.5); ctx.stroke();
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], wa = widths[i], wb = widths[i + 1];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
      const g = ctx.createLinearGradient(a[0] + nx * wa * 0.5, a[1] + ny * wa * 0.5, a[0] - nx * wa * 0.5, a[1] - ny * wa * 0.5);
      g.addColorStop(0, i === 0 ? cTop : cMid); g.addColorStop(0.42, i === 0 ? cMid : cMid); g.addColorStop(1, cLo);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); ctx.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
      ctx.lineTo(b[0] - nx * wb / 2, b[1] - ny * wb / 2); ctx.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(b[0], b[1], wb / 2, 0, TAU); ctx.fillStyle = cMid; ctx.fill();
      // highlight along the upper/outer side
      ctx.strokeStyle = 'rgba(255,232,196,.45)'; ctx.lineWidth = Math.max(1.4, wa * 0.09); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a[0] + nx * wa * 0.30 + 1, a[1] + ny * wa * 0.30); ctx.lineTo(b[0] + nx * wb * 0.30, b[1] + ny * wb * 0.30); ctx.stroke();
    }
    // hoof
    const lp = pts[pts.length - 1], pp = pts[pts.length - 2];
    const ha = Math.atan2(lp[1] - pp[1], lp[0] - pp[0]), hl = widths[widths.length - 1] * 1.75;
    ctx.save(); ctx.translate(lp[0], lp[1]); ctx.rotate(ha);
    const hg = ctx.createLinearGradient(0, -hl / 2, 0, hl / 2);
    hg.addColorStop(0, '#5A4028'); hg.addColorStop(0.45, '#2C1D12'); hg.addColorStop(1, '#150D08');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(-hl * 0.4, -hl * 0.46); ctx.lineTo(hl * 1.1, -hl * 0.40); ctx.quadraticCurveTo(hl * 1.32, 0, hl * 1.1, hl * 0.40); ctx.lineTo(-hl * 0.4, hl * 0.42); ctx.quadraticCurveTo(-hl * 0.66, 0, -hl * 0.4, -hl * 0.46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,195,.32)'; ctx.beginPath(); ctx.ellipse(hl * 0.22, -hl * 0.22, hl * 0.5, hl * 0.1, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function antler(ctx, ox, oy, k, dark, mid, light) {
    const branches = [
      { p: [[0, 0], [-2, -44], [-22, -84], [-58, -116]], w: [13, 11, 8, 5] },
      { p: [[-6, -10], [-24, -24], [-40, -44], [-48, -64]], w: [9, 7, 5, 3] },
      { p: [[-1, -40], [-18, -58], [-28, -80], [-30, -100]], w: [9, 7, 5, 3.5] },
      { p: [[-22, -82], [-36, -102], [-54, -116], [-76, -124]], w: [8, 6, 4.5, 3] },
      { p: [[-58, -116], [-78, -132], [-100, -134]], w: [6, 4.5, 3] },
      { p: [[-36, -96], [-14, -110], [6, -116]], w: [6, 4.5, 3] }
    ];
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pass = (col, grow) => {
      ctx.strokeStyle = col;
      for (const b of branches) {
        for (let i = 0; i < b.p.length - 1; i++) {
          const a = b.p[i], c = b.p[i + 1], w = (b.w[i] + b.w[i + 1]) * 0.5 + grow;
          ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        }
      }
    };
    pass(dark, 4); pass(mid, 0);
    // highlight pass offset to upper-left
    ctx.save(); ctx.translate(-1.4, -1.4); pass(light, -2.2); ctx.restore();
    ctx.restore();
  }

  function drawReindeer(ctx, cx, cy, s, o) {
    o = o || {};
    const lead = !!o.lead, far = !!o.far;
    const rr2 = mulberry32(700 + (o.seed || 1));
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    if (far) ctx.globalAlpha *= 0.94;

    const P = far
      ? { top: '#B98B5C', mid: '#9A6C40', lo: '#6A4526', sh: '#3F2613', belly: 'rgba(46,26,12,.36)', rim: 'rgba(250,226,186,.5)' }
      : { top: '#E0AE78', mid: '#C08854', lo: '#8A582D', sh: '#4E2E16', belly: 'rgba(60,32,14,.36)', rim: 'rgba(255,236,200,.72)' };
    const bone = far ? { d: '#4C3418', m: '#9C7C4C', l: '#C2A46E' } : { d: '#5C3F20', m: '#C7A673', l: '#F5E3BD' };

    // ---------- far antler & far legs ----------
    antler(ctx, -152, -140, 0.96, bone.d, far ? bone.m : '#A78858', bone.l);
    limb(ctx, [[62, 10], [120, 66], [150, 122], [164, 158]], [25, 16, 11, 10], P.mid, P.mid, P.lo, '#2A1B11');
    limb(ctx, [[-60, 14], [-88, 72], [-66, 120], [-50, 148]], [23, 15, 11, 10], P.mid, P.mid, P.lo, '#2A1B11');

    // ---------- tail (white flag) ----------
    ctx.save();
    const tg = ctx.createLinearGradient(100, -56, 132, -8); tg.addColorStop(0, '#FFF8EC'); tg.addColorStop(0.6, '#F1E3CC'); tg.addColorStop(1, '#C9A57C');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(98, -26); ctx.bezierCurveTo(112, -62, 148, -70, 158, -42); ctx.bezierCurveTo(150, -14, 122, 2, 102, -8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,70,32,.4)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,110,70,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(114, -30); ctx.quadraticCurveTo(132, -48, 148, -44); ctx.moveTo(112, -18); ctx.quadraticCurveTo(134, -28, 150, -26); ctx.stroke();
    ctx.restore();

    // ---------- body ----------
    ctx.save();
    const bodyGrad = ctx.createLinearGradient(-40, -74, 46, 66);
    bodyGrad.addColorStop(0, P.top); bodyGrad.addColorStop(0.42, P.mid); bodyGrad.addColorStop(1, P.lo);
    ctx.beginPath();
    ctx.moveTo(-104, -14);
    ctx.bezierCurveTo(-98, -56, -42, -66, 14, -58);
    ctx.bezierCurveTo(60, -52, 100, -42, 115, -12);
    ctx.bezierCurveTo(122, 14, 96, 38, 46, 44);
    ctx.bezierCurveTo(2, 48, -44, 40, -82, 24);
    ctx.bezierCurveTo(-102, 14, -108, -2, -104, -14);
    ctx.closePath();
    ctx.fillStyle = bodyGrad; ctx.fill();
    ctx.save(); ctx.clip();
    // belly shadow
    ctx.fillStyle = P.belly; ctx.beginPath(); ctx.ellipse(2, 30, 92, 26, 0.03, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(84, 22, 40, 28, 0.3, 0, TAU); ctx.fill();
    // warm top light
    const hl = ctx.createRadialGradient(-20, -58, 4, -10, -40, 130);
    hl.addColorStop(0, 'rgba(255,240,210,.42)'); hl.addColorStop(0.5, 'rgba(255,225,180,.12)'); hl.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = hl; ctx.fillRect(-120, -80, 260, 120);
    // short fur strokes
    for (let i = 0; i < 34; i++) {
      const fx = -84 + rr2() * 186, fy = -56 + rr2() * 84, fl = 5 + rr2() * 8, fa = 0.5 + rr2() * 0.5;
      ctx.strokeStyle = rr2() > 0.5 ? 'rgba(255,232,196,.22)' : 'rgba(70,40,18,.26)';
      ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + Math.cos(fa) * fl * 0.6 + 2, fy + Math.sin(fa) * fl * 0.4 + 2, fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl + 3); ctx.stroke();
    }
    ctx.restore();
    // rim light along the back & rump
    ctx.strokeStyle = P.rim; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-96, -28); ctx.bezierCurveTo(-78, -60, -28, -62, 30, -52); ctx.bezierCurveTo(68, -46, 100, -38, 113, -16); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,200,.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(116, -6); ctx.bezierCurveTo(118, 16, 92, 34, 50, 39); ctx.stroke();
    ctx.restore();

    // ---------- neck ----------
    ctx.save();
    const neckGrad = ctx.createLinearGradient(-60, -130, -120, 10); neckGrad.addColorStop(0, P.top); neckGrad.addColorStop(0.5, P.mid); neckGrad.addColorStop(1, P.lo);
    ctx.beginPath();
    ctx.moveTo(-100, -14);
    ctx.bezierCurveTo(-96, -56, -122, -92, -152, -116);
    ctx.lineTo(-112, -134);
    ctx.bezierCurveTo(-84, -102, -54, -60, -42, -32);
    ctx.bezierCurveTo(-52, -12, -80, -4, -100, -14);
    ctx.closePath(); ctx.fillStyle = neckGrad; ctx.fill();
    ctx.strokeStyle = P.rim; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-97, -24); ctx.bezierCurveTo(-94, -58, -120, -92, -148, -114); ctx.stroke();
    // mane ridge along the back of the neck
    ctx.strokeStyle = far ? 'rgba(224,196,150,.5)' : 'rgba(250,228,190,.78)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-92, -40); ctx.quadraticCurveTo(-108, -74, -134, -104); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = i / 8, mx = -92 - 42 * t, my = -40 - 66 * t;
      ctx.strokeStyle = i % 2 ? 'rgba(255,232,196,.6)' : 'rgba(90,52,24,.5)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(mx - 2, my); ctx.quadraticCurveTo(mx + 8 * t + 3, my - 12, mx + 10 + 6 * t, my - 6); ctx.stroke();
    }
    ctx.restore();

    // ---------- near legs (in front of body edge) ----------
    const nearTop = far ? '#C59B6C' : '#E4B682', nearMid = far ? '#A5764B' : '#C9925D', nearLo = far ? '#74502D' : '#94612F';
    limb(ctx, [[70, 4], [146, 28], [204, 22], [232, 10]], [31, 17, 11.5, 10], nearTop, nearMid, nearLo, '#2A1B12');
    limb(ctx, [[-78, 4], [-138, 18], [-194, 0], [-224, -12]], [31, 17, 11.5, 10], nearTop, nearMid, nearLo, '#2A1B12');

    // ---------- near antler ----------
    antler(ctx, -152, -142, 1.0, bone.d, bone.m, bone.l);

    // ---------- ear ----------
    ctx.save();
    const eg = ctx.createLinearGradient(-136, -136, -98, -176); eg.addColorStop(0, P.mid); eg.addColorStop(1, P.top);
    ctx.fillStyle = eg; ctx.beginPath(); ctx.moveTo(-136, -134); ctx.bezierCurveTo(-132, -168, -110, -190, -92, -180); ctx.bezierCurveTo(-96, -156, -114, -136, -136, -134); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.rim; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = far ? 'rgba(90,56,34,.6)' : 'rgba(214,150,126,.65)'; ctx.beginPath(); ctx.moveTo(-128, -142); ctx.bezierCurveTo(-122, -164, -108, -176, -98, -172); ctx.bezierCurveTo(-104, -156, -116, -144, -128, -142); ctx.closePath(); ctx.fill();
    ctx.restore();

    // ---------- head ----------
    ctx.save();
    ctx.translate(-168, -114); ctx.rotate(-0.36);
    const hg = ctx.createLinearGradient(-46, -30, 34, 32); hg.addColorStop(0, P.top); hg.addColorStop(0.5, P.mid); hg.addColorStop(1, P.lo);
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.ellipse(0, 0, 45, 26, 0, 0, TAU); ctx.fill();
    // muzzle
    ctx.save();
    ctx.translate(-34, 8); ctx.rotate(0.14);
    const mg = ctx.createLinearGradient(0, -16, 0, 18); mg.addColorStop(0, far ? '#D0A477' : '#EDC18F'); mg.addColorStop(1, far ? '#9E6E46' : '#B47E4D');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(0, 0, 24, 16.5, 0, 0, TAU); ctx.fill();
    // nostril, mouth
    ctx.fillStyle = '#3B2115'; ctx.beginPath(); ctx.ellipse(-8, -3, 3.6, 2.6, 0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,32,18,.75)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(2, 9); ctx.quadraticCurveTo(-8, 13, -18, 9); ctx.stroke();
    ctx.restore();
    // forehead highlight
    ctx.strokeStyle = P.rim; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -22); ctx.quadraticCurveTo(16, -22, 34, -10); ctx.stroke();
    // eye
    ctx.fillStyle = '#1E120C'; ctx.beginPath(); ctx.ellipse(-14, -8, 6.2, 5.2, -0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(-16, -10, 1.9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(58,34,18,.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-24, -15); ctx.quadraticCurveTo(-13, -20, -3, -14); ctx.stroke();
    ctx.restore();

    // ---------- harness / bridle ----------
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const leather = '#8C2C21', leatherD = '#3F120E', leatherHi = 'rgba(255,170,130,.42)';
    // browband & cheek strap
    ctx.strokeStyle = leatherD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-152, -138); ctx.quadraticCurveTo(-140, -150, -124, -146); ctx.stroke();
    ctx.strokeStyle = leather; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(-152, -138); ctx.quadraticCurveTo(-140, -150, -124, -146); ctx.stroke();
    ctx.strokeStyle = leatherD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-140, -146); ctx.quadraticCurveTo(-142, -116, -166, -92); ctx.stroke();
    ctx.strokeStyle = leather; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(-140, -146); ctx.quadraticCurveTo(-142, -116, -166, -92); ctx.stroke();
    // noseband
    ctx.strokeStyle = leatherD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-226, -112); ctx.quadraticCurveTo(-196, -106, -176, -86); ctx.stroke();
    ctx.strokeStyle = leather; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(-226, -112); ctx.quadraticCurveTo(-196, -106, -176, -86); ctx.stroke();
    // straps on muzzle (vertical band near nose)
    ctx.strokeStyle = leather; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-216, -106); ctx.quadraticCurveTo(-206, -96, -210, -84); ctx.stroke();
    // gold studs + bit ring
    ctx.fillStyle = '#F6D48E';
    [[-214, -110], [-190, -104], [-146, -148], [-143, -122], [-139, -98]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = '#8E6528'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-176, -90, 7.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F6D48E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-176, -90, 7.5, 0, TAU); ctx.stroke();
    // breast collar (padded crimson) around neck base
    const collar = () => { ctx.beginPath(); ctx.moveTo(-122, -104); ctx.quadraticCurveTo(-84, -84, -56, -24); };
    ctx.strokeStyle = '#2E0B09'; ctx.lineWidth = 25; ctx.lineCap = 'round'; collar(); ctx.stroke();
    const cg = ctx.createLinearGradient(-120, -104, -56, -24); cg.addColorStop(0, '#D14334'); cg.addColorStop(0.5, '#A52B22'); cg.addColorStop(1, '#6E1814');
    ctx.strokeStyle = cg; ctx.lineWidth = 20; collar(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,160,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-126, -108); ctx.quadraticCurveTo(-88, -90, -62, -32); ctx.stroke();
    ctx.strokeStyle = '#F1CD88'; ctx.lineWidth = 2.4; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.moveTo(-112, -104); ctx.quadraticCurveTo(-78, -84, -52, -26); ctx.stroke(); ctx.setLineDash([]);
    // girth strap with buckle
    ctx.strokeStyle = leatherD; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(26, -52); ctx.quadraticCurveTo(40, -6, 34, 42); ctx.stroke();
    ctx.strokeStyle = leather; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(26, -52); ctx.quadraticCurveTo(40, -6, 34, 42); ctx.stroke();
    ctx.fillStyle = '#F1CD88'; rr(ctx, 24, -6, 15, 17, 3); ctx.fill(); ctx.fillStyle = '#8E6528'; rr(ctx, 28, -2, 7, 9, 1.5); ctx.fill();
    // saddle pad (royal crimson velvet with gold border)
    ctx.save();
    const pad = ctx.createLinearGradient(20, -62, 92, -24); pad.addColorStop(0, '#C63B2E'); pad.addColorStop(1, '#6C1713');
    ctx.fillStyle = pad; rr(ctx, 22, -58, 74, 34, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(246,212,142,.85)'; ctx.lineWidth = 3; rr(ctx, 27, -53, 64, 24, 4); ctx.stroke();
    sparkle(ctx, 59, -41, 8, '#F7D999', 0.95);
    ctx.fillStyle = '#E9B95C'; [[26, -27], [44, -25], [62, -25], [80, -27]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 4.5, 6.5, 0, 0, TAU); ctx.fill(); });
    ctx.restore();
    // brass bell at collar bottom
    ctx.save();
    ctx.shadowColor = 'rgba(255,210,120,.9)'; ctx.shadowBlur = 14;
    const bg = ctx.createRadialGradient(-88, -50, 1, -84, -44, 13); bg.addColorStop(0, '#FFF4D0'); bg.addColorStop(0.45, '#F2C96F'); bg.addColorStop(1, '#A06E2A');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(-84, -44, 11, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#7A5220'; ctx.beginPath(); ctx.arc(-84, -40, 3.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(-88, -49, 3.2, 0, TAU); ctx.fill();
    ctx.restore();

    // ---------- nose ----------
    if (lead) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,84,66,1)'; ctx.shadowBlur = 30;
      const ng = ctx.createRadialGradient(-222, -104, 1, -218, -99, 13); ng.addColorStop(0, '#FFE6DE'); ng.addColorStop(0.3, '#FF7A62'); ng.addColorStop(1, '#D82E22');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(-218, -99, 12, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-222, -103.5, 3.8, 0, TAU); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#2C1A14'; ctx.beginPath(); ctx.ellipse(-218, -99, 7.5, 6.2, -0.2, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(-220.5, -101.5, 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /* ============================================================
   *  SANTA HEAD (shared by seated Santa & full-body Santa) — warm 3/4-front view
   * ============================================================ */
  function paintSantaHead(ctx, hx, hy, r) {
    ctx.save(); ctx.translate(hx, hy);
    const k = r / 34;
    const rr2 = mulberry32(43);
    const F = ['#B0A491', '#DAD1C2', '#F5F0E7', '#FFFFFF'];

    // ---------- hat cone (behind the face, flops to the right) ----------
    ctx.save();
    const hatG = ctx.createLinearGradient(-30 * k, -112 * k, 70 * k, -30 * k);
    hatG.addColorStop(0, '#EE6853'); hatG.addColorStop(0.34, '#D3483A'); hatG.addColorStop(0.72, '#A92C24'); hatG.addColorStop(1, '#7C1915');
    ctx.fillStyle = hatG;
    ctx.beginPath();
    ctx.moveTo(-44 * k, -38 * k);
    ctx.bezierCurveTo(-42 * k, -72 * k, -12 * k, -102 * k, 34 * k, -112 * k);
    ctx.bezierCurveTo(62 * k, -118 * k, 88 * k, -106 * k, 92 * k, -84 * k);
    ctx.bezierCurveTo(96 * k, -66 * k, 82 * k, -52 * k, 64 * k, -46 * k);
    ctx.bezierCurveTo(48 * k, -40 * k, 40 * k, -36 * k, 36 * k, -34 * k);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(92,16,14,.42)'; ctx.lineWidth = 4.2 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26 * k, -52 * k); ctx.quadraticCurveTo(4 * k, -84 * k, 46 * k, -96 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6 * k, -40 * k); ctx.quadraticCurveTo(34 * k, -52 * k, 66 * k, -66 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30 * k, -104 * k); ctx.quadraticCurveTo(60 * k, -90 * k, 86 * k, -82 * k); ctx.stroke();
    const hs = ctx.createLinearGradient(-28 * k, -48 * k, 42 * k, -98 * k);
    hs.addColorStop(0, 'rgba(255,208,178,.55)'); hs.addColorStop(0.55, 'rgba(255,182,152,.14)'); hs.addColorStop(1, 'rgba(255,170,140,0)');
    ctx.fillStyle = hs; ctx.fillRect(-48 * k, -120 * k, 152 * k, 90 * k);
    ctx.restore();
    ctx.restore();

    // ---------- beard (big fluffy cloud around the jaw & chest) ----------
    const beardPts = [[-34, 14, 18], [-40, 36, 21], [-34, 58, 22], [-16, 76, 22], [8, 86, 22], [32, 82, 22], [52, 64, 21], [58, 40, 20], [52, 18, 18], [40, 4, 15]];
    const cloud = (col, ox, oy, grow, a) => {
      ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col;
      for (const [x, y, rad] of beardPts) { ctx.beginPath(); ctx.arc((x + ox) * k, (y + oy) * k, (rad + grow) * k, 0, TAU); ctx.fill(); }
      ctx.restore();
    };
    cloud('rgba(40,24,14,.34)', 3, 6, 0);
    cloud('rgba(132,118,100,.55)', 1.5, 3, 0.5);
    cloud('#D6CCBC', 0, 0.8, 0);
    for (let i = 0; i < 18; i++) {
      const a = rr2() * TAU, rad = Math.sqrt(rr2()) * 34;
      const bx = (6 + Math.cos(a) * rad) * k, by = (50 + Math.sin(a) * rad * 0.85) * k;
      const g = ctx.createRadialGradient(bx - 5 * k, by - 6 * k, 1, bx, by, 17 * k);
      g.addColorStop(0, 'rgba(255,255,255,.96)'); g.addColorStop(0.6, 'rgba(250,246,239,.78)'); g.addColorStop(1, 'rgba(250,246,239,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 17 * k, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      const bx = (-30 + rr2() * 78) * k, by = (20 + rr2() * 58) * k, L = (9 + rr2() * 8) * k;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(158,144,124,.5)' : 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.2 * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 3 * k, by + L * 0.6, bx - 2 * k + rr2() * 6 * k, by + L); ctx.stroke();
    }

    // ---------- face ----------
    ctx.save();
    const skin = ctx.createRadialGradient(-10 * k, -10 * k, 2 * k, 0, 4 * k, 46 * k);
    skin.addColorStop(0, '#FFE7CB'); skin.addColorStop(0.52, '#F8CB9F'); skin.addColorStop(0.86, '#E3A67B'); skin.addColorStop(1, '#C98A60');
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, 0, 35 * k, 38 * k, 0, 0, TAU); ctx.fill();
    // contour shade on the right side of the face
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 35 * k, 38 * k, 0, 0, TAU); ctx.clip();
    const fsh = ctx.createLinearGradient(6 * k, 0, 36 * k, 12 * k); fsh.addColorStop(0, 'rgba(170,100,64,0)'); fsh.addColorStop(1, 'rgba(160,88,56,.30)');
    ctx.fillStyle = fsh; ctx.fillRect(0, -40 * k, 40 * k, 80 * k); ctx.restore();
    // rosy cheeks (soft & warm, not clown spots)
    for (const [cx0, cy0, rad, al] of [[-23, 12, 15, 0.42], [23, 13, 15, 0.36]]) {
      const ch = ctx.createRadialGradient(cx0 * k, cy0 * k, 1, cx0 * k, cy0 * k, rad * k);
      ch.addColorStop(0, 'rgba(236,102,92,' + al + ')'); ch.addColorStop(1, 'rgba(236,102,92,0)');
      ctx.fillStyle = ch; ctx.beginPath(); ctx.arc(cx0 * k, cy0 * k, rad * k, 0, TAU); ctx.fill();
    }
    // forehead sheen
    const fs = ctx.createRadialGradient(-10 * k, -16 * k, 2 * k, -6 * k, -15 * k, 28 * k);
    fs.addColorStop(0, 'rgba(255,246,228,.5)'); fs.addColorStop(1, 'rgba(255,246,228,0)');
    ctx.fillStyle = fs; ctx.beginPath(); ctx.ellipse(-8 * k, -16 * k, 26 * k, 12 * k, -0.1, 0, TAU); ctx.fill();

    // eyes (bright, friendly)
    for (const [ex, ey, sc] of [[-15, -7, 1.0], [15, -7, 0.94]]) {
      ctx.fillStyle = 'rgba(170,104,72,.24)'; ctx.beginPath(); ctx.ellipse(ex * k, (ey + 0.5) * k, 11 * k * sc, 8 * k * sc, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFFDF8'; ctx.beginPath(); ctx.ellipse(ex * k, ey * k, 7.8 * k * sc, 6.0 * k * sc, 0, 0, TAU); ctx.fill();
      const ig = ctx.createRadialGradient((ex - 0.6) * k, (ey + 0.6) * k, 0.5 * k, ex * k, ey * k, 4.4 * k);
      ig.addColorStop(0, '#96622F'); ig.addColorStop(0.55, '#5C381C'); ig.addColorStop(1, '#2A180D');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ex * k, (ey + 0.3) * k, 4.3 * k * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = '#160D08'; ctx.beginPath(); ctx.arc(ex * k, (ey + 0.3) * k, 2.3 * k * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.97)'; ctx.beginPath(); ctx.arc((ex - 1.5) * k, (ey - 1.2) * k, 1.5 * k * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc((ex + 1.5) * k, (ey + 1.7) * k, 0.75 * k * sc, 0, TAU); ctx.fill();
      // upper lid
      ctx.strokeStyle = '#4A2A18'; ctx.lineWidth = 2.1 * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo((ex - 7.8) * k, (ey + 0.8) * k); ctx.quadraticCurveTo((ex - 0.4) * k, (ey - 7.8) * k, (ex + 7.8) * k, (ey + 0.4) * k); ctx.stroke();
      // lower lid hint
      ctx.strokeStyle = 'rgba(120,70,44,.55)'; ctx.lineWidth = 1.4 * k;
      ctx.beginPath(); ctx.moveTo((ex - 5.6) * k, (ey + 5.4) * k); ctx.quadraticCurveTo(ex * k, (ey + 7.6) * k, (ex + 5.8) * k, (ey + 5.2) * k); ctx.stroke();
      // crow's feet
      ctx.strokeStyle = 'rgba(170,100,68,.42)'; ctx.lineWidth = 1.5 * k;
      ctx.beginPath(); ctx.moveTo((ex + (ex > 0 ? 1 : -1) * 8.8) * k, (ey + 1.2) * k); ctx.lineTo((ex + (ex > 0 ? 1 : -1) * 11.8) * k, (ey - 0.6) * k); ctx.stroke();
    }
    // bushy white eyebrows (friendly raised arches)
    for (const s of [-1, 1]) {
      const bx = s * 15;
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(146,128,102,.6)'; ctx.lineWidth = 8.6 * k;
      ctx.beginPath(); ctx.moveTo((bx - 10.5) * k, -17.4 * k); ctx.quadraticCurveTo((bx + s * 0.5) * k, -26.4 * k, (bx + 10.5) * k, -18 * k); ctx.stroke();
      ctx.strokeStyle = '#F9F5EC'; ctx.lineWidth = 6.4 * k;
      ctx.beginPath(); ctx.moveTo((bx - 10.2) * k, -18.2 * k); ctx.quadraticCurveTo((bx + s * 0.5) * k, -27 * k, (bx + 9.8) * k, -18.8 * k); ctx.stroke();
      ctx.strokeStyle = 'rgba(170,152,124,.55)'; ctx.lineWidth = 1.8 * k;
      ctx.beginPath(); ctx.moveTo((bx - 7.6) * k, -17 * k); ctx.quadraticCurveTo((bx + s) * k, -23 * k, (bx + 8.2) * k, -17.4 * k); ctx.stroke();
      ctx.restore();
    }
    // nose (big round rosy nose with highlight)
    ctx.save();
    ctx.fillStyle = 'rgba(168,96,66,.26)'; ctx.beginPath(); ctx.ellipse(1.4 * k, 9.5 * k, 12 * k, 9 * k, 0, 0, TAU); ctx.fill();
    const ng = ctx.createRadialGradient(-4 * k, 1.5 * k, 1 * k, 0, 6.5 * k, 13.5 * k);
    ng.addColorStop(0, '#FFD9C2'); ng.addColorStop(0.4, '#F09D80'); ng.addColorStop(0.82, '#D8775D'); ng.addColorStop(1, '#B85844');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(0, 6.5 * k, 11.5 * k, 10 * k, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.beginPath(); ctx.ellipse(-4 * k, 2.1 * k, 4.2 * k, 2.6 * k, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,54,40,.45)'; ctx.beginPath(); ctx.ellipse(-4 * k, 11 * k, 2.2 * k, 1.4 * k, 0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4.4 * k, 11.1 * k, 2.2 * k, 1.4 * k, -0.2, 0, TAU); ctx.fill();
    ctx.restore();

    // warm open smile under the mustache
    ctx.save();
    const mouth = ctx.createLinearGradient(0, 22 * k, 0, 32 * k); mouth.addColorStop(0, '#3A100C'); mouth.addColorStop(0.55, '#6B221A'); mouth.addColorStop(1, '#C2634B');
    ctx.fillStyle = mouth; ctx.beginPath(); ctx.moveTo(-13 * k, 23 * k); ctx.quadraticCurveTo(0, 20.8 * k, 13 * k, 23 * k); ctx.quadraticCurveTo(9.5 * k, 32 * k, 0, 32.6 * k); ctx.quadraticCurveTo(-9.5 * k, 32 * k, -13 * k, 23 * k); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFF8EE'; ctx.beginPath(); ctx.moveTo(-10 * k, 23.4 * k); ctx.quadraticCurveTo(0, 21.6 * k, 10 * k, 23.4 * k); ctx.quadraticCurveTo(5 * k, 26.4 * k, 0, 26.5 * k); ctx.quadraticCurveTo(-5 * k, 26.4 * k, -10 * k, 23.4 * k); ctx.fill();
    ctx.fillStyle = '#E58D74'; ctx.beginPath(); ctx.ellipse(0, 30.2 * k, 5.8 * k, 2.4 * k, 0, 0, TAU); ctx.fill();
    // smile dimples
    ctx.strokeStyle = 'rgba(160,90,60,.5)'; ctx.lineWidth = 1.8 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14.5 * k, 21.5 * k); ctx.quadraticCurveTo(-15.6 * k, 24.2 * k, -13.6 * k, 26.2 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14.5 * k, 21.5 * k); ctx.quadraticCurveTo(15.6 * k, 24.2 * k, 13.6 * k, 26.2 * k); ctx.stroke();
    ctx.restore();
    ctx.restore();

    // ---------- mustache (two big curled sugar-white tufts with tips lifting up) ----------
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const mst = (lw, col, oy) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw * k; ctx.beginPath();
        ctx.moveTo(3 * k, (18.6 + oy) * k);
        ctx.bezierCurveTo(13 * k, (19.2 + oy) * k, 27 * k, (19.4 + oy) * k, 37 * k, (25.6 + oy) * k);
        ctx.bezierCurveTo(43.5 * k, (29.6 + oy) * k, 46.5 * k, (20 + oy) * k, 41.5 * k, (13.6 + oy) * k);
        ctx.stroke();
      };
      mst(16, 'rgba(140,124,102,.55)', 2.4);
      mst(14.6, '#D9D0C1', 0.7);
      mst(12.6, '#FBF8F2', 0);
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.2 * k;
      ctx.beginPath(); ctx.moveTo(6 * k, 13.8 * k); ctx.quadraticCurveTo(22 * k, 13.2 * k, 35 * k, 20.4 * k); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,144,122,.5)'; ctx.lineWidth = 1.8 * k;
      ctx.beginPath(); ctx.moveTo(10 * k, 22.4 * k); ctx.quadraticCurveTo(24 * k, 24.4 * k, 36 * k, 27.2 * k); ctx.stroke();
      ctx.restore();
    }

    // ---------- fluffy hat cuff + glowing pompom ----------
    fluff(ctx, [[-46 * k, -43 * k], [-16 * k, -45 * k], [16 * k, -45 * k], [46 * k, -43 * k]], 10.5 * k, 17, F);
    ctx.save();
    const px = 84 * k, py = -82 * k;
    ctx.shadowColor = 'rgba(255,246,228,.8)'; ctx.shadowBlur = 18 * k;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, x = px + Math.cos(a) * 11 * k, y = py + Math.sin(a) * 11 * k, rad = 10.5 * k;
      const pg = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.45, 1, x, y, rad);
      pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.62, '#F1EBE0'); pg.addColorStop(1, '#CFC4B2');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  /* ============================================================
   *  SLEIGH + SEATED SANTA
   * ============================================================ */
  function drawSleighAndSanta(ctx, withSanta) {
    const rr2 = mulberry32(99);
    // interior cargo bed (dark cavity behind gift boxes)
    ctx.save();
    const bed = ctx.createLinearGradient(0, 250, 0, 345); bed.addColorStop(0, '#1C0706'); bed.addColorStop(0.5, '#3E100D'); bed.addColorStop(1, '#5E1B16');
    ctx.fillStyle = bed; ctx.beginPath(); ctx.moveTo(1214, 294); ctx.lineTo(1716, 262); ctx.lineTo(1704, 336); ctx.lineTo(1214, 344); ctx.closePath(); ctx.fill();
    // velvet back bolster
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(1708, 270, 42, 30, 0.1, 0, TAU); ctx.fill();
    const bol = ctx.createLinearGradient(1680, 236, 1740, 300); bol.addColorStop(0, '#B4322A'); bol.addColorStop(0.6, '#7A1B17'); bol.addColorStop(1, '#4A0F0D');
    ctx.fillStyle = bol; rr(ctx, 1672, 246, 62, 44, 16); ctx.fill();
    ctx.restore();

    // ---------- runners & struts ----------
    const goldG = ctx.createLinearGradient(1080, 440, 1770, 520);
    goldG.addColorStop(0, '#8C6A36'); goldG.addColorStop(0.22, '#E9CB90'); goldG.addColorStop(0.45, '#F9E8BE'); goldG.addColorStop(0.7, '#D2A964'); goldG.addColorStop(1, '#8A6632');
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const strut = (x1, y1, x2, y2, bend) => {
      ctx.strokeStyle = '#1F130C'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + bend, y1 + 36, x2 - bend, y2 - 36, x2, y2); ctx.stroke();
      ctx.strokeStyle = goldG; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + bend, y1 + 36, x2 - bend, y2 - 36, x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,225,.8)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x1 - 2, y1 + 4); ctx.bezierCurveTo(x1 + bend - 2, y1 + 36, x2 - bend - 2, y2 - 38, x2 - 1, y2); ctx.stroke();
    };
    strut(1272, 420, 1262, 502, 12); strut(1458, 420, 1460, 506, 8); strut(1636, 420, 1648, 508, -6);
    const blade = (draw) => { ctx.beginPath(); ctx.moveTo(1108, 512); ctx.bezierCurveTo(1056, 512, 1038, 468, 1070, 444); ctx.bezierCurveTo(1086, 432, 1110, 442, 1102, 462); draw(); ctx.beginPath(); ctx.moveTo(1108, 512); ctx.bezierCurveTo(1290, 505, 1560, 512, 1738, 515); ctx.bezierCurveTo(1774, 516, 1790, 490, 1774, 462); draw(); };
    blade(() => { ctx.strokeStyle = '#1C120C'; ctx.lineWidth = 21; ctx.stroke(); });
    blade(() => { ctx.strokeStyle = goldG; ctx.lineWidth = 13; ctx.stroke(); });
    blade(() => { ctx.strokeStyle = 'rgba(255,250,232,.85)'; ctx.lineWidth = 3; ctx.translate(-1, -4); ctx.stroke(); ctx.translate(1, 4); });
    ctx.restore();

    // ---------- lantern at the back ----------
    ctx.save();
    ctx.strokeStyle = '#2A1A10'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1734, 196); ctx.quadraticCurveTo(1782, 150, 1768, 128); ctx.stroke();
    ctx.strokeStyle = '#D8B26C'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(1736, 192); ctx.quadraticCurveTo(1782, 148, 1768, 128); ctx.stroke();
    const lx = 1768, ly = 152;
    ctx.save(); ctx.shadowColor = 'rgba(255,205,120,.95)'; ctx.shadowBlur = 34;
    const lg = ctx.createLinearGradient(lx, ly + 6, lx, ly + 40); lg.addColorStop(0, '#FFF4D2'); lg.addColorStop(0.5, '#FFD27C'); lg.addColorStop(1, '#F0A84C');
    ctx.fillStyle = lg; rr(ctx, lx - 12, ly + 8, 24, 30, 4); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#261710'; rr(ctx, lx - 16, ly + 2, 32, 8, 3); ctx.fill(); roundRectFill(ctx, lx - 15, ly + 38, 30, 7); ctx.fill();
    ctx.fillRect(lx - 2.5, ly + 10, 5, 28);
    ctx.strokeStyle = '#261710'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, TAU); ctx.stroke();
    ctx.restore();

    // ---------- front dashboard scroll ----------
    ctx.save(); ctx.lineCap = 'round';
    const scroll = () => { ctx.beginPath(); ctx.moveTo(1222, 280); ctx.bezierCurveTo(1150, 268, 1140, 204, 1184, 194); ctx.bezierCurveTo(1218, 186, 1238, 216, 1214, 232); ctx.bezierCurveTo(1198, 242, 1180, 228, 1188, 212); };
    ctx.strokeStyle = '#24130B'; ctx.lineWidth = 15; scroll(); ctx.stroke();
    ctx.strokeStyle = goldG; ctx.lineWidth = 10; scroll(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,232,.8)'; ctx.lineWidth = 2.6; scroll(); ctx.translate(-1.5, -3); ctx.stroke();
    ctx.restore();

    // ---------- seat cushion (tufted velvet) ----------
    ctx.save();
    const cush = ctx.createLinearGradient(0, 316, 0, 352); cush.addColorStop(0, '#B6382F'); cush.addColorStop(1, '#6C1613');
    ctx.fillStyle = cush; rr(ctx, 1204, 314, 136, 36, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(246,212,142,.75)'; ctx.lineWidth = 2.6; rr(ctx, 1209, 319, 126, 26, 8); ctx.stroke();
    ctx.fillStyle = '#EBC170'; [[1242, 332], [1276, 332], [1310, 332]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); });
    ctx.restore();

    // ---------- main body panel ----------
    const bodyPath = () => {
      ctx.beginPath(); ctx.moveTo(1224, 293);
      ctx.bezierCurveTo(1316, 282, 1500, 288, 1606, 266);
      ctx.bezierCurveTo(1650, 255, 1668, 222, 1704, 208);
      ctx.bezierCurveTo(1738, 194, 1760, 214, 1750, 244);
      ctx.bezierCurveTo(1742, 268, 1718, 282, 1704, 286);
      ctx.lineTo(1698, 394);
      ctx.bezierCurveTo(1696, 415, 1682, 424, 1660, 424);
      ctx.lineTo(1250, 424);
      ctx.bezierCurveTo(1206, 424, 1180, 394, 1180, 354);
      ctx.bezierCurveTo(1180, 324, 1196, 303, 1224, 293);
      ctx.closePath();
    };
    ctx.save();
    // deep drop shadow under the body
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 14; bodyPath(); ctx.fillStyle = '#3A0A08'; ctx.fill(); ctx.restore();
    bodyPath();
    const lac = ctx.createLinearGradient(1200, 190, 1500, 440);
    lac.addColorStop(0, '#8E1D18'); lac.addColorStop(0.22, '#C93A2D'); lac.addColorStop(0.45, '#A82A21'); lac.addColorStop(0.78, '#7C1915'); lac.addColorStop(1, '#55100E');
    ctx.fillStyle = lac; ctx.fill();
    ctx.save(); ctx.clip();
    // glossy sweep highlight along the upper-left curve
    let sw = ctx.createLinearGradient(0, 286, 0, 352); sw.addColorStop(0, 'rgba(255,205,170,.42)'); sw.addColorStop(0.45, 'rgba(255,170,130,.14)'); sw.addColorStop(1, 'rgba(255,160,120,0)');
    ctx.fillStyle = sw; ctx.fillRect(1160, 284, 620, 74);
    sw = ctx.createRadialGradient(1716, 228, 4, 1716, 240, 76); sw.addColorStop(0, 'rgba(255,214,180,.5)'); sw.addColorStop(0.5, 'rgba(255,190,150,.16)'); sw.addColorStop(1, 'rgba(255,170,130,0)');
    ctx.fillStyle = sw; ctx.fillRect(1620, 170, 160, 140);
    // deep lower shading
    let shd = ctx.createLinearGradient(0, 362, 0, 430); shd.addColorStop(0, 'rgba(30,4,4,0)'); shd.addColorStop(1, 'rgba(24,3,3,.62)');
    ctx.fillStyle = shd; ctx.fillRect(1160, 358, 600, 80);
    // wood grain-like lacquer streaks
    for (let i = 0; i < 16; i++) {
      const gy = 300 + rr2() * 118, gx = 1220 + rr2() * 380;
      ctx.strokeStyle = i % 2 ? 'rgba(255,190,160,.07)' : 'rgba(40,6,4,.14)'; ctx.lineWidth = 2.2 + rr2() * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 70, gy - 3 + rr2() * 6, gx + 150 + rr2() * 60, gy - 2); ctx.stroke();
    }
    ctx.restore();

    // ---------- gold trims & scrollwork ----------
    const goldLine = (drawPath, w) => {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.save(); ctx.translate(1.5, 3); drawPath(); ctx.strokeStyle = '#3E2408'; ctx.lineWidth = w + 2; ctx.stroke(); ctx.restore();
      drawPath(); ctx.strokeStyle = '#D4A456'; ctx.lineWidth = w; ctx.stroke();
      ctx.save(); ctx.translate(-1, -1.4); drawPath(); ctx.strokeStyle = '#FBEBBE'; ctx.lineWidth = w * 0.42; ctx.stroke(); ctx.restore();
      ctx.restore();
    };
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1238, 297); ctx.bezierCurveTo(1320, 286, 1500, 292, 1606, 270); ctx.bezierCurveTo(1650, 259, 1668, 226, 1704, 212); ctx.bezierCurveTo(1734, 200, 1754, 216, 1746, 242); }, 6.5);
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1190, 348); ctx.bezierCurveTo(1192, 390, 1214, 420, 1252, 420); ctx.lineTo(1658, 420); ctx.bezierCurveTo(1680, 420, 1692, 412, 1696, 396); }, 5);
    // flourish scrolls
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1262, 386); ctx.bezierCurveTo(1300, 344, 1362, 352, 1354, 384); ctx.bezierCurveTo(1348, 406, 1308, 398, 1316, 374); ctx.bezierCurveTo(1330, 342, 1408, 336, 1466, 366); }, 4.2);
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1466, 366); ctx.bezierCurveTo(1498, 336, 1562, 336, 1590, 360); ctx.bezierCurveTo(1614, 384, 1580, 406, 1562, 388); ctx.bezierCurveTo(1544, 362, 1600, 340, 1654, 374); }, 4.2);
    // embossed snow-star medallion
    ctx.save(); ctx.translate(1412, 356);
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      ctx.save(); ctx.rotate(i * TAU / rays);
      const len = i % 2 === 0 ? 22 : 12;
      const lg2 = ctx.createLinearGradient(0, 0, 0, -len); lg2.addColorStop(0, '#FBEBBE'); lg2.addColorStop(1, '#B8843A');
      ctx.fillStyle = lg2; ctx.beginPath(); ctx.moveTo(-3.4, 0); ctx.lineTo(0, -len); ctx.lineTo(3.4, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const mg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8); mg.addColorStop(0, '#FFF4CF'); mg.addColorStop(1, '#B07C34');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
    ctx.restore();
    sparkle(ctx, 1298, 318, 9, '#F8DFA6', 0.9); sparkle(ctx, 1572, 312, 10, '#F8DFA6', 0.85); sparkle(ctx, 1500, 396, 6, '#F8DFA6', 0.7);
    ctx.restore();

    // ---------- seated Santa (omitted when the full-body Santa is out delivering the gift: only ONE Santa at a time) ----------
    if (withSanta !== false) {
    ctx.save();
    // far/rear leg + boot resting on footboard
    ctx.fillStyle = '#2E1712'; rr(ctx, 1244, 372, 84, 40, 16); ctx.fill();
    const bootG = ctx.createLinearGradient(0, 386, 0, 430); bootG.addColorStop(0, '#4A3326'); bootG.addColorStop(0.5, '#241611'); bootG.addColorStop(1, '#120B08');
    ctx.fillStyle = bootG;
    ctx.beginPath(); ctx.moveTo(1312, 384); ctx.lineTo(1252, 388); ctx.quadraticCurveTo(1206, 392, 1200, 408); ctx.quadraticCurveTo(1198, 428, 1236, 430); ctx.lineTo(1320, 430); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,190,.35)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1222, 399); ctx.quadraticCurveTo(1244, 392, 1292, 391); ctx.stroke();

    // coat body
    const coat = ctx.createLinearGradient(1250, 232, 1420, 410);
    coat.addColorStop(0, '#E55845'); coat.addColorStop(0.35, '#CB4032'); coat.addColorStop(0.72, '#A02A22'); coat.addColorStop(1, '#6E1713');
    ctx.beginPath();
    ctx.moveTo(1296, 244);
    ctx.bezierCurveTo(1316, 228, 1362, 230, 1396, 256);
    ctx.bezierCurveTo(1430, 284, 1444, 344, 1424, 380);
    ctx.bezierCurveTo(1408, 404, 1360, 410, 1308, 404);
    ctx.bezierCurveTo(1272, 398, 1254, 362, 1258, 322);
    ctx.bezierCurveTo(1262, 286, 1278, 258, 1296, 244);
    ctx.closePath(); ctx.fillStyle = coat; ctx.fill();
    ctx.strokeStyle = 'rgba(46,9,8,.78)'; ctx.lineWidth = 3.2; ctx.stroke();
    // folds & shading
    ctx.save();
    ctx.beginPath(); ctx.moveTo(1300, 246); ctx.bezierCurveTo(1318, 232, 1360, 234, 1394, 258); ctx.bezierCurveTo(1428, 286, 1442, 344, 1422, 378); ctx.bezierCurveTo(1408, 400, 1362, 408, 1310, 402); ctx.bezierCurveTo(1274, 396, 1258, 360, 1260, 322); ctx.clip();
    // back highlight
    let ch2 = ctx.createLinearGradient(1330, 236, 1360, 300); ch2.addColorStop(0, 'rgba(255,190,150,.32)'); ch2.addColorStop(1, 'rgba(255,180,140,0)');
    ctx.fillStyle = ch2; ctx.fillRect(1300, 230, 150, 100);
    ctx.strokeStyle = 'rgba(90,16,12,.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1330, 322); ctx.quadraticCurveTo(1344, 352, 1332, 392); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1384, 300); ctx.quadraticCurveTo(1410, 330, 1396, 378); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,170,.28)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1364, 302); ctx.quadraticCurveTo(1382, 336, 1372, 380); ctx.stroke();
    ctx.restore();

    // belt + brass buckle
    ctx.save();
    ctx.fillStyle = '#2A1A14'; ctx.beginPath(); ctx.moveTo(1256, 334); ctx.quadraticCurveTo(1342, 354, 1432, 332); ctx.lineTo(1436, 360); ctx.quadraticCurveTo(1342, 384, 1260, 362); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,160,.3)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(1262, 340); ctx.quadraticCurveTo(1340, 358, 1428, 338); ctx.stroke();
    const bk = ctx.createLinearGradient(1320, 342, 1362, 380); bk.addColorStop(0, '#FFF0C4'); bk.addColorStop(0.5, '#E0B25E'); bk.addColorStop(1, '#98692A');
    ctx.fillStyle = '#3E2408'; rr(ctx, 1318, 342, 44, 40, 8); ctx.fill(); ctx.fillStyle = bk; rr(ctx, 1320, 344, 40, 36, 6); ctx.fill(); ctx.fillStyle = '#2A1A14'; rr(ctx, 1330, 353, 20, 18, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(ctx, 1324, 347, 24, 4, 2); ctx.fill();
    ctx.restore();

    // fur trims on the coat (hem, front placket, collar)
    const FURT = ['#B5A996', '#DDD4C5', '#F6F1E8', '#FFFFFF'];
    fluff(ctx, [[1272, 398], [1340, 401], [1410, 397]], 13, 21, FURT);
    fluff(ctx, [[1300, 258], [1290, 326], [1276, 394]], 11, 22, FURT);
    fluff(ctx, [[1290, 250], [1320, 246], [1348, 242]], 12, 23, FURT);
    fluff(ctx, [[1384, 396], [1440, 392]], 10, 25, FURT);

    // arm reaching forward with reins (tapered, outlined sleeve)
    sleeve(ctx, [[1330, 290], [1272, 318], [1204, 287]], [46, 40, 32], '#E25A45', '#C23B2F', '#87201B', 'rgba(48,9,8,.88)');
    // fur cuff + leather glove holding reins
    fluff(ctx, [[1214, 269], [1205, 287], [1198, 304]], 9.5, 24, FURT);
    ctx.save(); ctx.translate(1184, 284);
    const glove = ctx.createLinearGradient(-30, -20, 18, 24); glove.addColorStop(0, '#4E3326'); glove.addColorStop(0.5, '#2C1B14'); glove.addColorStop(1, '#150C09');
    ctx.fillStyle = glove;
    ctx.beginPath(); ctx.ellipse(-14, 4, 27, 19, -0.28, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-34, 14, 15, 10, 0.22, 0, TAU); ctx.fill(); // thumb
    ctx.beginPath(); ctx.ellipse(-30, -4, 12, 8, -0.4, 0, TAU); ctx.fill(); // index
    ctx.strokeStyle = 'rgba(255,224,190,.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-32, -6); ctx.quadraticCurveTo(-10, -14, 6, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, 6); ctx.quadraticCurveTo(-8, 6, 0, 12); ctx.stroke();
    ctx.restore();

    // ----- Santa head (shared realistic bust) -----
    paintSantaHead(ctx, 1294, 184, 33);
    ctx.restore();
    }
  }
  function roundRectFill(ctx, x, y, w, h, r) { rr(ctx, x, y, w, h, r || 3); ctx.fill(); }

  function drawReins(ctx) {
    const reins = [
      [[1168, 284], [1030, 336], [860, 318], [766, 300]],
      [[1170, 290], [840, 372], [560, 308], [446, 284]],
      [[1172, 294], [660, 394], [280, 304], [150, 264]]
    ];
    ctx.save(); ctx.lineCap = 'round';
    reins.forEach(([p0, c1, c2, p1], i) => {
      ctx.strokeStyle = 'rgba(30,14,8,.5)'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(p0[0], p0[1] + 3.5); ctx.bezierCurveTo(c1[0], c1[1] + 3.5, c2[0], c2[1] + 3.5, p1[0], p1[1] + 3.5); ctx.stroke();
      ctx.strokeStyle = i === 0 ? '#B2703A' : '#8A5128'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,170,.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - 1.5); ctx.bezierCurveTo(c1[0], c1[1] - 1.5, c2[0], c2[1] - 1.5, p1[0], p1[1] - 1.5); ctx.stroke();
      for (let k = 1; k <= 2; k++) {
        const t = k / 3, mt = 1 - t;
        const bx = mt * mt * mt * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p1[0];
        const by = mt * mt * mt * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p1[1];
        ctx.fillStyle = '#7A5220'; ctx.beginPath(); ctx.arc(bx, by + 8, 6.2, 0, TAU); ctx.fill();
        const gg = ctx.createRadialGradient(bx - 2, by + 5, 0.6, bx, by + 8, 6.2); gg.addColorStop(0, '#FFF0C4'); gg.addColorStop(0.5, '#E9BC62'); gg.addColorStop(1, '#98692A');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, by + 8, 5.2, 0, TAU); ctx.fill();
      }
    });
    ctx.restore();
  }

  /* ---------- caravan canvas ---------- */
  function makeCaravanCanvas(withSanta) {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const ctx = c.getContext('2d');
    // horizon stardust glints
    sparkle(ctx, 948, 126, 10, '#FFE7B0', 0.8); sparkle(ctx, 1424, 92, 9, '#FFE7B0', 0.7); sparkle(ctx, 694, 86, 7, '#FFE7B0', 0.65);
    // team: farthest (right) → nearest (left, Rudolph)
    drawReindeer(ctx, 868, 326, 0.82, { far: true, seed: 3 });
    drawReindeer(ctx, 600, 314, 0.88, { seed: 2 });
    drawReindeer(ctx, 312, 298, 0.96, { lead: true, seed: 1 });
    drawSleighAndSanta(ctx, withSanta);
    drawReins(ctx);
    sparkle(ctx, 1086, 466, 9, '#FFE9B8', 0.85); sparkle(ctx, 1790, 470, 8, '#FFE9B8', 0.8); sparkle(ctx, 1206, 204, 7, '#FFE9B8', 0.75);
    return c;
  }

  /* ============================================================
   *  GIFT BOXES (realistic wrapping paper, satin ribbon, sculpted bow)
   * ============================================================ */
  const BOX_THEMES = [
    { name: 'crimson', b1: '#E65B4B', b2: '#8F221C', b3: '#5E130F', l1: '#F47A67', l2: '#B3312A', r1: '#F8DC9C', r2: '#C99A4E', rhi: '#FFF6DA', acc: '#FFE9B8' },
    { name: 'emerald', b1: '#2F9A6D', b2: '#0F4531', b3: '#082A1E', l1: '#48B98B', l2: '#176144', r1: '#F6E6C4', r2: '#C2A878', rhi: '#FFF9E8', acc: '#FFE9B8' },
    { name: 'royal', b1: '#4475E4', b2: '#162E7A', b3: '#0C1A4A', l1: '#6690F2', l2: '#1E3E9B', r1: '#F8DC9C', r2: '#C99A4E', rhi: '#FFF6DA', acc: '#FFF0C8' },
    { name: 'plum', b1: '#A254BC', b2: '#4E1C64', b3: '#2E0F3D', l1: '#BF72D8', l2: '#682886', r1: '#FFCBDD', r2: '#D398AA', rhi: '#FFEDF3', acc: '#FFE0EC' },
    { name: 'rose', b1: '#D0406F', b2: '#70183A', b3: '#420D20', l1: '#EA5C88', l2: '#8E234C', r1: '#F9EACB', r2: '#C9B38A', rhi: '#FFF9EC', acc: '#FFE9C8' }
  ];
  function makeGiftBoxCanvas(themeIdx) {
    const T = BOX_THEMES[themeIdx % BOX_THEMES.length];
    const W = 256, H = 240;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const rr2 = mulberry32(17 + themeIdx * 7);
    // ambient glow so the box reads against the night sky
    const glow = x.createRadialGradient(128, 128, 8, 128, 128, 126);
    glow.addColorStop(0, 'rgba(255,238,200,.26)'); glow.addColorStop(0.55, 'rgba(255,220,160,.08)'); glow.addColorStop(1, 'rgba(255,220,160,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    // cast shadow
    x.save(); x.fillStyle = 'rgba(0,0,0,.42)'; x.filter = 'blur(6px)'; x.beginPath(); x.ellipse(134, 224, 92, 12, 0, 0, TAU); x.fill(); x.restore();

    // ---- box body (front face + thin right side for 3D depth) ----
    const bx = 32, by = 100, bw = 186, bh = 122;
    let g = x.createLinearGradient(bx, by, bx + bw, by + bh);
    g.addColorStop(0, T.b1); g.addColorStop(0.55, T.b2); g.addColorStop(1, T.b3);
    x.fillStyle = g; rr(x, bx, by, bw, bh, 9); x.fill();
    // right side sliver (darker)
    x.save(); rr(x, bx, by, bw, bh, 9); x.clip();
    let sg = x.createLinearGradient(bx + bw - 20, 0, bx + bw, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.38)');
    x.fillStyle = sg; x.fillRect(bx + bw - 20, by, 20, bh);
    // top sheen under the lid + bottom bounce light
    let tg = x.createLinearGradient(0, by, 0, by + 16); tg.addColorStop(0, 'rgba(255,255,255,.20)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = tg; x.fillRect(bx, by, bw, 16);
    let bg2 = x.createLinearGradient(0, by + bh - 18, 0, by + bh); bg2.addColorStop(0, 'rgba(0,0,0,0)'); bg2.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = bg2; x.fillRect(bx, by + bh - 18, bw, 18);
    // wrapping paper pattern (tone-on-tone tiny stars / snow dots)
    const pat = themeIdx % 3;
    for (let i = 0; i < 26; i++) {
      const px = bx + 8 + rr2() * (bw - 16), py = by + 8 + rr2() * (bh - 16);
      x.fillStyle = 'rgba(255,255,255,.16)';
      if (pat === 0) { x.beginPath(); x.arc(px, py, 1.4 + rr2() * 1.2, 0, TAU); x.fill(); }
      else if (pat === 1) { const r = 3 + rr2() * 2.5; x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px + r * 0.14, py - r * 0.14, px + r, py); x.quadraticCurveTo(px + r * 0.14, py + r * 0.14, px, py + r); x.quadraticCurveTo(px - r * 0.14, py + r * 0.14, px - r, py); x.quadraticCurveTo(px - r * 0.14, py - r * 0.14, px, py - r); x.fill(); }
      else { x.save(); x.translate(px, py); x.rotate(0.6); x.fillRect(-3.4, -0.8, 6.8, 1.6); x.fillRect(-0.8, -3.4, 1.6, 6.8); x.restore(); }
    }
    // diagonal paper sheen
    const sheen = x.createLinearGradient(bx, by + bh, bx + bw * 0.7, by + 30); sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.45, 'rgba(255,255,255,.10)'); sheen.addColorStop(0.55, 'rgba(255,255,255,.16)'); sheen.addColorStop(0.65, 'rgba(255,255,255,.02)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sheen; x.fillRect(bx, by, bw, bh);
    // corner fold creases
    x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(bx + 2, by + bh - 26); x.lineTo(bx + 26, by + bh - 2); x.moveTo(bx + bw - 2, by + bh - 26); x.lineTo(bx + bw - 26, by + bh - 2); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(bx + 4, by + bh - 30); x.lineTo(bx + 30, by + bh - 4); x.stroke();
    x.restore();
    // lid shadow onto body
    x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(bx + 2, by + 2, bw - 4, 9);

    // ---- ribbons on body ----
    const ribV = (x0, y0, w, h) => {
      const rg = x.createLinearGradient(x0, 0, x0 + w, 0);
      rg.addColorStop(0, T.r2); rg.addColorStop(0.22, T.r1); rg.addColorStop(0.42, T.rhi); rg.addColorStop(0.56, T.r1); rg.addColorStop(0.8, T.r2); rg.addColorStop(1, T.r2);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(x0 - 2.5, y0, w + 5, h);
      x.fillStyle = rg; x.fillRect(x0, y0, w, h);
      x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(x0 + w * 0.36, y0, w * 0.12, h);
    };
    const ribH = (x0, y0, w, h) => {
      const rg = x.createLinearGradient(0, y0, 0, y0 + h);
      rg.addColorStop(0, T.r2); rg.addColorStop(0.25, T.r1); rg.addColorStop(0.45, T.rhi); rg.addColorStop(0.6, T.r1); rg.addColorStop(0.85, T.r2); rg.addColorStop(1, T.r2);
      x.fillStyle = 'rgba(0,0,0,.26)'; x.fillRect(x0, y0 - 2, w, h + 4);
      x.fillStyle = rg; x.fillRect(x0, y0, w, h);
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(x0, y0 + h * 0.32, w, h * 0.12);
    };
    ribV(109, by, 38, bh);
    ribH(bx, 152, bw, 28);

    // ---- lid (with top surface sliver) ----
    x.save();
    x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 8; x.shadowOffsetY = 5;
    let lg = x.createLinearGradient(0, 58, 0, 102); lg.addColorStop(0, T.l1); lg.addColorStop(0.6, T.l2); lg.addColorStop(1, T.b2);
    x.fillStyle = lg; rr(x, 18, 62, 220, 42, 9); x.fill();
    x.restore();
    // lid top face highlight
    let lt = x.createLinearGradient(0, 62, 0, 74); lt.addColorStop(0, 'rgba(255,255,255,.38)'); lt.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = lt; rr(x, 22, 63, 212, 12, 6); x.fill();
    // lid sheen sweep
    x.save(); rr(x, 18, 62, 220, 42, 9); x.clip();
    let ls = x.createLinearGradient(30, 104, 150, 58); ls.addColorStop(0, 'rgba(255,255,255,0)'); ls.addColorStop(0.5, 'rgba(255,255,255,.16)'); ls.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = ls; x.fillRect(18, 60, 220, 46);
    x.fillStyle = 'rgba(0,0,0,.24)'; x.fillRect(20, 99, 218, 5);
    x.restore();
    // tiny pattern on lid
    for (let i = 0; i < 9; i++) { const px = 34 + rr2() * 190, py = 70 + rr2() * 26; if (Math.abs(px - 128) > 26) { x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(px, py, 1.3 + rr2(), 0, TAU); x.fill(); } }
    // ribbons on lid
    ribV(109, 62, 38, 42);
    ribH(18, 74, 220, 19);
    // lid gold edge lines
    x.strokeStyle = 'rgba(255,240,205,.45)'; x.lineWidth = 2; rr(x, 19.5, 63.5, 217, 39, 8); x.stroke();

    // ---- bow (two big front loops, two back loops, two tails, knot) ----
    const loop = (cx, cy, rx, ry, rot, c1, c2, hole) => {
      x.save(); x.translate(cx, cy); x.rotate(rot);
      // shadow
      x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(3, 5, rx, ry, 0, 0, TAU); x.fill();
      const bg3 = x.createLinearGradient(-rx, -ry, rx, ry); bg3.addColorStop(0, c1); bg3.addColorStop(0.55, c2); bg3.addColorStop(1, T.r2);
      x.fillStyle = bg3; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.fill();
      // inner cavity
      x.fillStyle = hole || 'rgba(54,28,10,.42)'; x.beginPath(); x.ellipse(rx * 0.1, ry * 0.14, rx * 0.4, ry * 0.3, 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-rx * 0.55, -ry * 0.1); x.quadraticCurveTo(-rx * 0.1, ry * 0.05, rx * 0.62, ry * 0.12); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.38)'; x.beginPath(); x.ellipse(-rx * 0.32, -ry * 0.36, rx * 0.3, ry * 0.2, -0.3, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, rx - 1, ry - 1, 0, Math.PI * 1.05, Math.PI * 1.65); x.stroke();
      x.restore();
    };
    // tails
    const tail = (dir) => {
      x.save(); x.translate(128, 62); x.scale(dir, 1);
      const tg2 = x.createLinearGradient(0, 0, 58, 46); tg2.addColorStop(0, T.r1); tg2.addColorStop(1, T.r2);
      x.fillStyle = 'rgba(0,0,0,.26)'; x.beginPath(); x.moveTo(2, 4); x.lineTo(62, 40); x.lineTo(52, 46); x.lineTo(44, 54); x.lineTo(22, 28); x.closePath(); x.fill();
      x.fillStyle = tg2; x.beginPath(); x.moveTo(4, -2); x.lineTo(60, 32); x.lineTo(50, 40); x.lineTo(42, 47); x.lineTo(20, 24); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(10, 3); x.quadraticCurveTo(34, 16, 50, 34); x.stroke();
      x.restore();
    };
    tail(-1); tail(1);
    // back loops (smaller, behind)
    loop(100, 44, 30, 15, -0.62, T.r1, T.r2, 'rgba(40,20,6,.5)');
    loop(156, 44, 30, 15, 0.62, T.r2, T.r1, 'rgba(40,20,6,.5)');
    // front loops (bigger)
    loop(86, 46, 40, 21, -0.36, T.rhi, T.r1, null);
    loop(170, 46, 40, 21, 0.36, T.r1, T.rhi, null);
    // knot
    const kg = x.createRadialGradient(124, 48, 2, 128, 56, 24); kg.addColorStop(0, T.rhi); kg.addColorStop(0.55, T.r1); kg.addColorStop(1, T.r2);
    x.fillStyle = 'rgba(0,0,0,.3)'; rr(x, 110, 44, 38, 31, 11); x.fill();
    x.fillStyle = kg; rr(x, 109, 40, 38, 31, 11); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.8; x.beginPath(); x.arc(124, 52, 9, Math.PI * 1.1, Math.PI * 1.7); x.stroke();
    // glints
    sparkle(x, 216, 36, 12, T.acc, 0.95); sparkle(x, 40, 50, 8, T.acc, 0.85); sparkle(x, 228, 152, 7, T.acc, 0.7); sparkle(x, 22, 190, 6, T.acc, 0.55);
    return c;
  }

  /* cargo anchors (art px in the 1800×640 caravan canvas) */
  const CARGO = [
    { x: 1488, y: 210, rot: -0.04, size: 0.62 },
    { x: 1594, y: 206, rot: 0.03, size: 0.62 },
    { x: 1698, y: 214, rot: -0.03, size: 0.62 },
    { x: 1542, y: 122, rot: 0.05, size: 0.58 },
    { x: 1648, y: 114, rot: -0.045, size: 0.58 }
  ];
  const ART = { W: CW, H: CH, planeW: 7.2, planeH: 7.2 * CH / CW };

  /* ============================================================
   *  FULL-BODY SANTA ACTOR (carrying a gift / waving)  460×640
   * ============================================================ */
  /* tapered outlined sleeve / trouser with cross-gradient shading + sheen */
  function sleeve(ctx, pts, widths, cHi, cMid, cLo, outline) {
    const ol = outline || 'rgba(50,10,9,.92)';
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = ol; ctx.fillStyle = ol;
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.lineWidth = (widths[i] + widths[i + 1]) * 0.5 + 5.5;
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
    }
    for (let i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], widths[i] * 0.5 + 2.4, 0, TAU); ctx.fill(); }
    const joint = (x, y, rad) => {
      rad = Math.max(4, rad - 0.9);
      const g = ctx.createRadialGradient(x - rad * 0.26, y - rad * 0.3, rad * 0.1, x, y, rad * 1.06);
      g.addColorStop(0, cMid); g.addColorStop(0.62, cMid); g.addColorStop(1, cLo);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    };
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], wa = widths[i], wb = widths[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      let nx = -uy, ny = ux; if (nx * -0.7 + ny * -0.7 < 0) { nx = -nx; ny = -ny; }
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = (wa + wb) / 2;
      const g = ctx.createLinearGradient(mx + nx * w * 0.72, my + ny * w * 0.72, mx - nx * w * 0.72, my - ny * w * 0.72);
      g.addColorStop(0, cHi); g.addColorStop(0.42, cMid); g.addColorStop(1, cLo);
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); ctx.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
      ctx.lineTo(b[0] - nx * wb / 2, b[1] - ny * wb / 2); ctx.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2); ctx.closePath(); ctx.fill();
      joint(a[0], a[1], wa / 2); joint(b[0], b[1], wb / 2);
      ctx.strokeStyle = 'rgba(255,222,188,.34)'; ctx.lineWidth = Math.max(3, wa * 0.1); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a[0] + ux * 9 + nx * wa * 0.22, a[1] + uy * 9 + ny * wa * 0.22); ctx.lineTo(b[0] - ux * 9 + nx * wb * 0.22, b[1] - uy * 9 + ny * wb * 0.22); ctx.stroke();
    }
    ctx.restore();
  }

  /* leather mitten / waving hand. open=true: spread waving hand with fingers; else: gripping mitten */
  function glove(ctx, cx, cy, rot, scale, open, flip) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(flip ? -scale : scale, scale);
    const ol = '#170C09';
    const warm = (x, y, rx, ry) => {
      const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.5, 1, x, y, Math.max(rx, ry) * 1.2);
      g.addColorStop(0, '#8A6446'); g.addColorStop(0.48, '#4E3325'); g.addColorStop(1, '#1C100D');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
    };
    const capsule = (x0, y0, x1, y1, w) => {
      ctx.lineCap = 'round'; ctx.strokeStyle = ol; ctx.lineWidth = w + 5.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const g = ctx.createLinearGradient(x0 - w * 0.5, y0 - w * 0.5, x0 + w * 0.5, y0 + w * 0.5);
      g.addColorStop(0, '#8A6446'); g.addColorStop(0.55, '#4E3325'); g.addColorStop(1, '#1E120F');
      ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,192,.3)'; ctx.lineWidth = Math.max(1.5, w * 0.16);
      ctx.beginPath(); ctx.moveTo(x0 - w * 0.16, y0 - w * 0.2); ctx.lineTo(x1 - w * 0.16, y1 - w * 0.2); ctx.stroke();
    };
    if (open) {
      const Fg = [[-21, -10, -28, -38], [-8, -14, -12, -50], [6, -14, 4, -52], [19, -10, 18, -40]];
      for (const f of Fg) capsule(f[0], f[1], f[2], f[3], 12);
      capsule(-19, 6, -37, -10, 13);
      ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(0, 4, 28, 27, 0, 0, TAU); ctx.fill();
      warm(0, 3, 25, 24);
      ctx.strokeStyle = 'rgba(255,226,192,.34)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-3, -1, 17, Math.PI * 1.02, Math.PI * 1.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(12,6,5,.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-13, 5); ctx.quadraticCurveTo(-2, 10, 9, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 15); ctx.quadraticCurveTo(2, 19, 12, 11); ctx.stroke();
    } else {
      ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(0, 0, 28, 25, 0, 0, TAU); ctx.fill();
      warm(0, 0, 25, 22);
      const ridge = (y, x0, x1, w) => {
        ctx.lineCap = 'round'; ctx.strokeStyle = ol; ctx.lineWidth = w + 4.5;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - 2.5, x1, y + 1); ctx.stroke();
        const g = ctx.createLinearGradient(x0, y - w / 2, x0, y + w / 2); g.addColorStop(0, '#7C5A40'); g.addColorStop(1, '#281812');
        ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - 2.5, x1, y + 1); ctx.stroke();
      };
      ridge(-11, -13, 17, 11); ridge(-0.5, -16, 20, 11); ridge(10, -12, 17, 11);
      capsule(-8, -15, 13, -14, 13.5);
      ctx.strokeStyle = 'rgba(255,226,192,.34)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-17, -13); ctx.quadraticCurveTo(-2, -24, 12, -17); ctx.stroke();
    }
    ctx.restore();
  }

  /* leather boot with rolled cuff, brass buckle, toe sheen. canonical toe points left; dir=+1 mirrors */
  function bootShape(ctx, cx, topY, W, H, dir) {
    ctx.save(); ctx.translate(cx, 0); if (dir > 0) ctx.scale(-1, 1);
    const x0 = -W * 0.45, x1 = W * 0.55, toe = W * 0.58, base = topY + H;
    const sil = () => {
      ctx.beginPath();
      ctx.moveTo(x0, topY + 4);
      ctx.lineTo(x1, topY + 4);
      ctx.bezierCurveTo(x1 + 7, topY + H * 0.42, x1 + 5, base - 14, x1 - 10, base);
      ctx.lineTo(x0 - toe * 0.82, base);
      ctx.bezierCurveTo(x0 - toe - 5, base - 3, x0 - toe - 7, base - 30, x0 - toe * 0.68, topY + H * 0.64);
      ctx.bezierCurveTo(x0 - toe * 0.34, topY + H * 0.5, x0 - 8, topY + H * 0.6, x0, topY + H * 0.54);
      ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6; sil(); ctx.fillStyle = '#120B08'; ctx.fill(); ctx.restore();
    sil();
    const g = ctx.createLinearGradient(x0 - toe * 0.5, topY, x1 + 10, base);
    g.addColorStop(0, '#5E402E'); g.addColorStop(0.32, '#3B261C'); g.addColorStop(0.68, '#22140F'); g.addColorStop(1, '#0E0806');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); sil(); ctx.clip();
    // shaft sheen
    let s = ctx.createLinearGradient(x0, topY, x1, topY + H * 0.62); s.addColorStop(0, 'rgba(255,224,192,.34)'); s.addColorStop(0.45, 'rgba(255,210,170,.07)'); s.addColorStop(1, 'rgba(255,200,160,0)');
    ctx.fillStyle = s; ctx.fillRect(x0 - 10, topY, W + 14, H);
    // toe-cap highlight
    const tg = ctx.createRadialGradient(x0 - toe * 0.68, topY + H * 0.64, 2, x0 - toe * 0.62, topY + H * 0.72, toe * 0.62);
    tg.addColorStop(0, 'rgba(255,234,208,.55)'); tg.addColorStop(0.5, 'rgba(255,212,172,.14)'); tg.addColorStop(1, 'rgba(255,200,160,0)');
    ctx.fillStyle = tg; ctx.fillRect(x0 - toe - 12, topY + H * 0.42, toe + 24, H * 0.66);
    // sole
    ctx.fillStyle = '#080504'; ctx.beginPath(); ctx.moveTo(x1 - 6, base - 9); ctx.lineTo(x1 + 10, base - 9); ctx.lineTo(x0 - toe - 10, base - 9); ctx.quadraticCurveTo(x0 - toe - 10, base + 3, x0 - toe, base + 3); ctx.lineTo(x1 - 6, base + 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(165,124,94,.36)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - toe * 0.9, base - 7.5); ctx.lineTo(x1 - 6, base - 7.5); ctx.stroke();
    // ankle creases
    ctx.strokeStyle = 'rgba(186,146,114,.3)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0 - toe * 0.22, topY + H * 0.56); ctx.quadraticCurveTo(x0 - toe * 0.1, topY + H * 0.68, x0 + 5, topY + H * 0.7); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.moveTo(x0 - toe * 0.2, topY + H * 0.7); ctx.quadraticCurveTo(x0 - toe * 0.06, topY + H * 0.79, x0 + 7, topY + H * 0.8); ctx.stroke();
    ctx.restore();
    // rolled top cuff + brass buckle
    ctx.save();
    const cw = x1 - x0 + 16;
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4;
    const cg = ctx.createLinearGradient(0, topY - 9, 0, topY + 15); cg.addColorStop(0, '#704E39'); cg.addColorStop(0.45, '#3F291F'); cg.addColorStop(1, '#1C100C');
    ctx.fillStyle = cg; rr(ctx, x0 - 8, topY - 10, cw, 24, 11); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,224,190,.36)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 - 2, topY - 5); ctx.quadraticCurveTo(x0 + cw * 0.4, topY - 8, x0 + cw - 5, topY - 5); ctx.stroke();
    ctx.fillStyle = '#2A1808'; rr(ctx, x1 - 24, topY - 3, 20, 18, 4.5); ctx.fill();
    const bg = ctx.createLinearGradient(0, topY - 3, 0, topY + 15); bg.addColorStop(0, '#FFF1C6'); bg.addColorStop(0.5, '#E2B45F'); bg.addColorStop(1, '#946428');
    ctx.fillStyle = bg; rr(ctx, x1 - 22, topY - 1, 15, 14, 3.5); ctx.fill(); ctx.fillStyle = '#2A1808'; rr(ctx, x1 - 18, topY + 2.5, 6, 7, 1.5); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* the gift Santa carries in his arms (crimson wrapping, gold satin ribbon & bow) */
  function paintHeldGift(ctx, gx, gy, gw, gh) {
    const T = BOX_THEMES[0];
    const rr2 = mulberry32(401);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 9;
    const g = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh); g.addColorStop(0, T.b1); g.addColorStop(0.55, T.b2); g.addColorStop(1, T.b3);
    ctx.fillStyle = g; rr(ctx, gx, gy, gw, gh, 11); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, gx, gy, gw, gh, 11); ctx.clip();
    for (let i = 0; i < 18; i++) { const px = gx + 8 + rr2() * (gw - 16), py = gy + 8 + rr2() * (gh - 16); sparkle(ctx, px, py, 2.6 + rr2() * 2.6, 'rgba(255,255,255,.24)', 0.9); }
    const sh = ctx.createLinearGradient(gx, gy + gh, gx + gw * 0.8, gy + 16); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.48, 'rgba(255,255,255,.13)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; ctx.fillRect(gx, gy, gw, gh);
    const dk = ctx.createLinearGradient(gx + gw - 28, 0, gx + gw, 0); dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,.36)'); ctx.fillStyle = dk; ctx.fillRect(gx + gw - 28, gy, 28, gh);
    const bt = ctx.createLinearGradient(0, gy + gh - 20, 0, gy + gh); bt.addColorStop(0, 'rgba(0,0,0,0)'); bt.addColorStop(1, 'rgba(0,0,0,.3)'); ctx.fillStyle = bt; ctx.fillRect(gx, gy + gh - 20, gw, 20);
    ctx.restore();
    const rv = (x0, w, y0, h) => { const rg = ctx.createLinearGradient(x0, 0, x0 + w, 0); rg.addColorStop(0, T.r2); rg.addColorStop(0.24, T.r1); rg.addColorStop(0.44, T.rhi); rg.addColorStop(0.6, T.r1); rg.addColorStop(1, T.r2); ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.fillRect(x0 - 2.5, y0, w + 5, h); ctx.fillStyle = rg; ctx.fillRect(x0, y0, w, h); };
    const rh = (x0, y0, w, h) => { const rg = ctx.createLinearGradient(0, y0, 0, y0 + h); rg.addColorStop(0, T.r2); rg.addColorStop(0.26, T.r1); rg.addColorStop(0.46, T.rhi); rg.addColorStop(0.64, T.r1); rg.addColorStop(1, T.r2); ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.fillRect(x0, y0 - 2, w, h + 4); ctx.fillStyle = rg; ctx.fillRect(x0, y0, w, h); };
    const rw = gw * 0.2, rx0 = gx + gw * 0.5 - rw / 2;
    rv(rx0, rw, gy, gh); rh(gx, gy + gh * 0.42, gw, gh * 0.19);
    // lid
    const lx = gx - 10, ly = gy - 32, lw = gw + 20, lh = 38;
    ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fillRect(gx + 2, gy, gw - 4, 9);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 5;
    const lg = ctx.createLinearGradient(0, ly, 0, ly + lh); lg.addColorStop(0, T.l1); lg.addColorStop(0.55, T.l2); lg.addColorStop(1, T.b2);
    ctx.fillStyle = lg; rr(ctx, lx, ly, lw, lh, 9); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, lx, ly, lw, lh, 9); ctx.clip();
    const lt = ctx.createLinearGradient(0, ly, 0, ly + 13); lt.addColorStop(0, 'rgba(255,255,255,.4)'); lt.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lt; ctx.fillRect(lx, ly, lw, 13);
    const ls = ctx.createLinearGradient(lx + 12, ly + lh, lx + lw * 0.6, ly); ls.addColorStop(0, 'rgba(255,255,255,0)'); ls.addColorStop(0.5, 'rgba(255,255,255,.16)'); ls.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = ls; ctx.fillRect(lx, ly, lw, lh);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(lx, ly + lh - 6, lw, 6);
    ctx.restore();
    rv(rx0, rw, ly, lh); rh(lx, ly + 13, lw, lh * 0.42);
    ctx.strokeStyle = 'rgba(255,242,210,.5)'; ctx.lineWidth = 2; rr(ctx, lx + 1.5, ly + 1.5, lw - 3, lh - 3, 8); ctx.stroke();
    // bow
    const bx = gx + gw * 0.5, by = gy - 44;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(bx, by + 4); ctx.scale(s, 1);
      const tg = ctx.createLinearGradient(0, 0, 46, 40); tg.addColorStop(0, T.r1); tg.addColorStop(1, T.r2);
      ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.moveTo(2, 5); ctx.lineTo(50, 38); ctx.lineTo(40, 45); ctx.lineTo(33, 52); ctx.lineTo(18, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(3, -2); ctx.lineTo(48, 30); ctx.lineTo(39, 38); ctx.lineTo(32, 44); ctx.lineTo(17, 22); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, 2); ctx.quadraticCurveTo(27, 15, 40, 31); ctx.stroke();
      ctx.restore();
    }
    const loop = (cx, cy, rx3, ry3, rot, c1, c2, hole) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 5, rx3, ry3, 0, 0, TAU); ctx.fill();
      const lg2 = ctx.createLinearGradient(-rx3, -ry3, rx3, ry3); lg2.addColorStop(0, c1); lg2.addColorStop(0.55, c2); lg2.addColorStop(1, T.r2);
      ctx.fillStyle = lg2; ctx.beginPath(); ctx.ellipse(0, 0, rx3, ry3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = hole || 'rgba(40,20,8,.55)'; ctx.beginPath(); ctx.ellipse(rx3 * 0.08, ry3 * 0.14, rx3 * 0.5, ry3 * 0.46, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-rx3 * 0.3, -ry3 * 0.36, rx3 * 0.32, ry3 * 0.2, -0.3, 0, TAU); ctx.fill();
      ctx.restore();
    };
    loop(bx - 26, by - 14, 28, 14, -0.62, T.r1, T.r2, 'rgba(40,20,6,.5)');
    loop(bx + 26, by - 14, 28, 14, 0.62, T.r2, T.r1, 'rgba(40,20,6,.5)');
    loop(bx - 38, by - 8, 37, 20, -0.36, T.rhi, T.r1, null);
    loop(bx + 38, by - 8, 37, 20, 0.36, T.r1, T.rhi, null);
    const kg = ctx.createRadialGradient(bx - 4, by - 8, 1, bx, by, 22); kg.addColorStop(0, T.rhi); kg.addColorStop(0.55, T.r1); kg.addColorStop(1, T.r2);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, bx - 19, by - 6, 38, 32, 11); ctx.fill();
    ctx.fillStyle = kg; rr(ctx, bx - 20, by - 10, 38, 32, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx - 4, by + 4, 9, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  }

  function makeSantaCanvas(carrying) {
    const W = 460, H = 640;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const F = ['#B3A794', '#DDD4C5', '#F6F1E8', '#FFFFFF'];
    const out = 'rgba(52,11,10,.92)';

    // ================= boots & legs =================
    if (carrying) {
      // stride: right leg (viewer left) forward, left leg back
      sleeve(ctx, [[196, 492], [176, 554]], [88, 70], '#C94032', '#8E211B', '#661411', out);
      sleeve(ctx, [[276, 492], [296, 552]], [88, 70], '#B3342A', '#7E1B17', '#5C1210', out);
      bootShape(ctx, 170, 544, 100, 68, -1);
      bootShape(ctx, 304, 548, 96, 64, -1);
    } else {
      sleeve(ctx, [[193, 490], [190, 552]], [86, 70], '#CB4233', '#95241D', '#691511', out);
      sleeve(ctx, [[279, 490], [282, 552]], [86, 70], '#B8372B', '#831E18', '#5E1210', out);
      bootShape(ctx, 178, 544, 100, 68, -1);
      bootShape(ctx, 298, 544, 100, 68, -1);
    }

    // ================= coat =================
    const coat = () => {
      ctx.beginPath();
      ctx.moveTo(164, 280);
      ctx.bezierCurveTo(132, 284, 118, 326, 110, 372);
      ctx.bezierCurveTo(96, 412, 92, 464, 112, 490);
      ctx.bezierCurveTo(132, 510, 192, 512, 232, 509);
      ctx.bezierCurveTo(282, 512, 338, 510, 360, 488);
      ctx.bezierCurveTo(384, 462, 382, 414, 368, 374);
      ctx.bezierCurveTo(360, 326, 344, 286, 308, 276);
      ctx.bezierCurveTo(270, 262, 200, 264, 164, 280);
      ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 14; coat(); ctx.fillStyle = '#4A0E0C'; ctx.fill(); ctx.restore();
    coat();
    const cg = ctx.createLinearGradient(112, 272, 360, 512);
    cg.addColorStop(0, '#EC6953'); cg.addColorStop(0.26, '#D2483A'); cg.addColorStop(0.56, '#B23229'); cg.addColorStop(0.82, '#8A201B'); cg.addColorStop(1, '#651412');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = out; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.save(); coat(); ctx.clip();
    // light sweep from upper-left
    const hs = ctx.createLinearGradient(104, 290, 220, 420); hs.addColorStop(0, 'rgba(255,206,170,.44)'); hs.addColorStop(0.55, 'rgba(255,186,150,.10)'); hs.addColorStop(1, 'rgba(255,170,130,0)');
    ctx.fillStyle = hs; ctx.fillRect(88, 262, 200, 260);
    // belly fullness
    const bl = ctx.createRadialGradient(150, 420, 10, 170, 430, 120); bl.addColorStop(0, 'rgba(255,196,158,.18)'); bl.addColorStop(1, 'rgba(255,180,140,0)');
    ctx.fillStyle = bl; ctx.fillRect(90, 300, 180, 220);
    // core shadow right & bottom
    const cs = ctx.createLinearGradient(250, 300, 386, 500); cs.addColorStop(0, 'rgba(44,6,6,0)'); cs.addColorStop(0.6, 'rgba(44,6,6,.34)'); cs.addColorStop(1, 'rgba(34,4,4,.6)');
    ctx.fillStyle = cs; ctx.fillRect(240, 270, 150, 260);
    const cb = ctx.createLinearGradient(0, 440, 0, 514); cb.addColorStop(0, 'rgba(34,4,4,0)'); cb.addColorStop(1, 'rgba(30,3,3,.5)');
    ctx.fillStyle = cb; ctx.fillRect(88, 438, 310, 80);
    // warm bounce light low-left
    const bl2 = ctx.createRadialGradient(120, 482, 4, 130, 478, 70); bl2.addColorStop(0, 'rgba(255,150,110,.20)'); bl2.addColorStop(1, 'rgba(255,150,110,0)');
    ctx.fillStyle = bl2; ctx.fillRect(90, 410, 140, 100);
    // fabric folds
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(84,14,12,.42)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(280, 300); ctx.quadraticCurveTo(316, 356, 318, 420); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(330, 340); ctx.quadraticCurveTo(350, 394, 344, 462); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(132, 356); ctx.quadraticCurveTo(122, 410, 138, 462); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,166,.28)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(258, 322); ctx.quadraticCurveTo(292, 368, 292, 420); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(148, 372); ctx.quadraticCurveTo(140, 414, 150, 446); ctx.stroke();
    ctx.restore();

    // front fur placket (soft puffs), then belt + brass buckle on top
    fluff(ctx, [[190, 288], [176, 356], [164, 426], [156, 502]], 12.5, 71, F);
    ctx.save();
    const belt = () => { ctx.beginPath(); ctx.moveTo(102, 430); ctx.quadraticCurveTo(226, 464, 372, 426); ctx.lineTo(374, 458); ctx.quadraticCurveTo(226, 494, 100, 460); ctx.closePath(); };
    belt(); ctx.fillStyle = '#23140F'; ctx.fill(); ctx.strokeStyle = out; ctx.lineWidth = 3; ctx.stroke();
    const bs = ctx.createLinearGradient(0, 430, 0, 472); bs.addColorStop(0, 'rgba(255,220,176,.26)'); bs.addColorStop(0.4, 'rgba(255,210,160,.04)'); bs.addColorStop(1, 'rgba(0,0,0,.3)');
    belt(); ctx.fillStyle = bs; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,160,.4)'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(108, 436); ctx.quadraticCurveTo(226, 469, 368, 432); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    ctx.save();
    const bk = ctx.createLinearGradient(0, 416, 0, 480); bk.addColorStop(0, '#FFF2C8'); bk.addColorStop(0.4, '#E9BD68'); bk.addColorStop(0.75, '#C48E40'); bk.addColorStop(1, '#8E6126');
    ctx.fillStyle = 'rgba(40,18,6,.55)'; rr(ctx, 191, 426, 66, 60, 15); ctx.fill();
    ctx.fillStyle = '#3A2208'; rr(ctx, 187, 419, 66, 60, 15); ctx.fill();
    ctx.fillStyle = bk; rr(ctx, 190, 422, 60, 54, 12); ctx.fill();
    ctx.fillStyle = '#2A1710'; rr(ctx, 202, 435, 36, 28, 6); ctx.fill();
    ctx.fillStyle = bk; rr(ctx, 234, 442, 28, 9, 4.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(199, 428); ctx.quadraticCurveTo(217, 424, 239, 430); ctx.stroke();
    ctx.restore();

    // ================= arms =================
    if (carrying) {
      paintHeldGift(ctx, 52, 394, 130, 122);
      // right arm (viewer left) hugging the left side of the gift
      sleeve(ctx, [[166, 298], [110, 350], [66, 420]], [52, 45, 36], '#E8624D', '#C23D30', '#87201B', out);
      fluff(ctx, [[78, 404], [68, 424]], 11, 72, F);
      glove(ctx, 64, 448, 0.4, 1.0, false, true);
      // left arm (viewer right) supporting the gift from below-right
      sleeve(ctx, [[312, 298], [330, 388], [210, 468]], [52, 45, 36], '#D24B3B', '#AF3429', '#7C1B17', out);
      fluff(ctx, [[224, 460], [208, 470]], 11, 73, F);
      glove(ctx, 188, 480, -0.45, 0.96, false, false);
    } else {
      // waving arm (viewer left)
      sleeve(ctx, [[164, 298], [108, 340], [86, 252]], [52, 45, 36], '#E8624D', '#C23D30', '#87201B', out);
      fluff(ctx, [[90, 266], [84, 246]], 11, 72, F);
      glove(ctx, 74, 216, -0.2, 0.96, true, false);
      // resting arm, hand on belly (viewer right)
      sleeve(ctx, [[308, 300], [350, 380], [300, 406]], [52, 45, 36], '#D24B3B', '#AF3429', '#7C1B17', out);
      fluff(ctx, [[306, 402], [296, 406]], 11, 73, F);
      glove(ctx, 274, 412, 1.25, 0.94, false, false);
    }

    // hem fur & collar (over coat & arm roots)
    fluff(ctx, [[108, 502], [166, 512], [232, 514], [300, 512], [360, 500]], 15, 74, F);
    fluff(ctx, [[152, 292], [190, 304], [236, 308], [278, 302], [312, 288]], 14, 75, F);

    // ================= head =================
    ctx.save(); ctx.fillStyle = 'rgba(40,8,8,.3)'; ctx.beginPath(); ctx.ellipse(226, 300, 72, 20, 0, 0, TAU); ctx.fill(); ctx.restore();
    paintSantaHead(ctx, 228, 184, 43);
    return c;
  }

  window.StarrySanta = {
    makeCaravanCanvas, makeGiftBoxCanvas, makeSantaCanvas, BOX_THEMES, CARGO, ART,
    _drawReindeer: drawReindeer, _rr: rr
  };
})();
