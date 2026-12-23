/* ============================================================
 *  Starry Christmas · santa.js  (v3 — realistic anatomy, live reindeer gallop,
 *  physically attached harness traces & reins, painterly Santa, Victorian sleigh,
 *  and 3D tactile gift boxes)
 * ============================================================ */
(function () {
  'use strict';

  const CW = 1800, CH = 640;
  const TAU = Math.PI * 2;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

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

  /* Plush realistic shearling fur trim (soft organic wool tufts with shadow & moonlight highlight) */
  function fluff(ctx, pts, halfW, seed, tones) {
    const r2 = mulberry32(seed || 5);
    const F = tones || ['#9B8E7A', '#CFC5B4', '#EFEAE0', '#FFFFFF'];
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n = Math.max(1, Math.round(L / (halfW * 0.36)));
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
    band(halfW * 2.02, 'rgba(32,16,10,.34)', 1.2, 2.8);
    band(halfW * 1.94, F[0], 0.5, 1.3);
    band(halfW * 1.66, F[1], 0, 0);
    for (let i = 0; i < samples.length; i++) {
      const sm = samples[i];
      for (let k = 0; k < 2; k++) {
        const sg = k ? 1 : -1;
        const rad = halfW * (0.30 + r2() * 0.18);
        const off = halfW * (0.50 + r2() * 0.22);
        const ox = sm[0] + sm[2] * sg * off + (r2() - 0.5) * halfW * 0.28;
        const oy = sm[1] + sm[3] * sg * off + (r2() - 0.5) * halfW * 0.28;
        const g = ctx.createRadialGradient(ox - rad * 0.35, oy - rad * 0.4, rad * 0.06, ox, oy, rad);
        g.addColorStop(0, F[3]); g.addColorStop(0.55, F[2]); g.addColorStop(1, F[1]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, TAU); ctx.fill();
      }
    }
    for (let i = 0; i < samples.length; i++) {
      const sm = samples[i];
      const rad = halfW * (0.32 + r2() * 0.15);
      const ox = sm[0] + (r2() - 0.5) * halfW * 0.55, oy = sm[1] + (r2() - 0.5) * halfW * 0.45 - halfW * 0.08;
      const g = ctx.createRadialGradient(ox - rad * 0.35, oy - rad * 0.4, rad * 0.05, ox, oy, rad);
      g.addColorStop(0, F[3]); g.addColorStop(0.65, F[2]); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < samples.length; i += 2) {
      const sm = samples[i];
      const bx = sm[0] + (r2() - 0.5) * halfW * 0.72, by = sm[1] + halfW * 0.2 + r2() * halfW * 0.3;
      ctx.strokeStyle = 'rgba(136,122,104,.28)'; ctx.lineWidth = Math.max(1.1, halfW * 0.08);
      ctx.beginPath(); ctx.moveTo(bx - halfW * 0.15, by); ctx.quadraticCurveTo(bx, by + halfW * 0.15, bx + halfW * 0.16, by - halfW * 0.03); ctx.stroke();
    }
    ctx.restore();
  }

  /* ============================================================
   *  REALISTIC ARTICULATED REINDEER (natural 4-beat gallop + standing idle)
   *  Facing left. Returns exact canvas anchor coordinates for bridle & harness!
   * ============================================================ */

  /* Compute anatomical joint chain for a foreleg or hindleg */
  function computeForeleg(shoulder, phi, runBlend, sideSign) {
    // Natural rotary gallop foreleg kinematics:
    // Reach forward & extend when sin(phi) > 0; fold knee sharply back & tuck under chest when sin(phi) < 0
    const s = Math.sin(phi), c = Math.cos(phi);
    const lift = Math.max(0, -c);
    // Standing rest angles (radians from +Y downward; negative = forward/left, positive = backward/right)
    const restA1 = sideSign > 0 ? -0.10 : 0.08;
    const restA2 = sideSign > 0 ? -0.02 : 0.06;
    const restA3 = sideSign > 0 ? -0.08 : 0.02;

    // Gallop angles: upper arm swings forward/back; forearm extends forward or tucks under; cannon bends BACKWARD at carpus!
    const runA1 = -0.18 - 0.62 * s + 0.12 * c;                 // shoulder/humerus
    const runA2 = runA1 - 0.25 * Math.max(0, s) + 0.75 * Math.max(0, -s) + 0.25 * lift; // elbow -> forearm
    // Carpus (knee) bends strongly backward (positive angle offset) during gather/swing, straightens at forward extension
    const kneeFlex = Math.pow(Math.max(0, -s * 0.75 + 0.42), 1.35) * 1.48;
    const runA3 = runA2 + kneeFlex;                            // cannon bone
    const runA4 = runA3 + 0.22 + kneeFlex * 0.25;              // pastern

    const a1 = lerp(restA1, runA1, runBlend);
    const a2 = lerp(restA2, runA2, runBlend);
    const a3 = lerp(restA3, runA3, runBlend);
    const a4 = lerp(restA3 - 0.12, runA4, runBlend);

    const L1 = 44, L2 = 54, L3 = 52, L4 = 17;
    const p0 = [shoulder[0], shoulder[1]];
    const p1 = [p0[0] + Math.sin(a1) * L1, p0[1] + Math.cos(a1) * L1];
    const p2 = [p1[0] + Math.sin(a2) * L2, p1[1] + Math.cos(a2) * L2];
    const p3 = [p2[0] + Math.sin(a3) * L3, p2[1] + Math.cos(a3) * L3];
    const p4 = [p3[0] + Math.sin(a4) * L4, p3[1] + Math.cos(a4) * L4];
    return [p0, p1, p2, p3, p4];
  }

  function computeHindleg(hip, phi, runBlend, sideSign) {
    // Natural hindleg anatomy: femur angles slightly forward-down, tibia angles back-down to hock, cannon drops down-forward
    const s = Math.sin(phi), c = Math.cos(phi);
    const restA1 = sideSign > 0 ? -0.34 : -0.18;
    const restA2 = sideSign > 0 ? 0.56 : 0.64;
    const restA3 = sideSign > 0 ? -0.06 : 0.08;

    // During drive (s > 0): entire hindleg drives powerfully backward & extends straighter!
    // During gather (s < 0): thigh pulls forward under belly, hock keeps its crisp anatomical backward V-angle.
    const drive = Math.max(0, s), gather = Math.max(0, -s);
    const runA1 = -0.38 + 0.78 * drive - 0.46 * gather + 0.10 * c;
    const runA2 = runA1 + Math.max(0.48, 0.96 - 0.36 * drive + 0.30 * gather);
    const runA3 = runA2 - Math.max(0.38, 0.78 - 0.28 * drive + 0.28 * gather);
    const runA4 = runA3 + 0.16;

    const a1 = lerp(restA1, runA1, runBlend);
    const a2 = lerp(restA2, runA2, runBlend);
    const a3 = lerp(restA3, runA3, runBlend);
    const a4 = lerp(restA3 - 0.16, runA4, runBlend);

    const L1 = 48, L2 = 58, L3 = 56, L4 = 17;
    const p0 = [hip[0], hip[1]];
    const p1 = [p0[0] + Math.sin(a1) * L1, p0[1] + Math.cos(a1) * L1];
    const p2 = [p1[0] + Math.sin(a2) * L2, p1[1] + Math.cos(a2) * L2];
    const p3 = [p2[0] + Math.sin(a3) * L3, p2[1] + Math.cos(a3) * L3];
    const p4 = [p3[0] + Math.sin(a4) * L4, p3[1] + Math.cos(a4) * L4];
    return [p0, p1, p2, p3, p4];
  }

  /* Smooth continuous organic deer leg silhouette with muscle taper & split cloven hoof (NO joint balls!) */
  function drawOrganicLeg(ctx, pts, widths, cols, isFar) {
    const n = pts.length;
    const leftPts = [], rightPts = [];
    for (let i = 0; i < n; i++) {
      let tx, ty;
      if (i === 0) { tx = pts[1][0] - pts[0][0]; ty = pts[1][1] - pts[0][1]; }
      else if (i === n - 1) { tx = pts[n - 1][0] - pts[n - 2][0]; ty = pts[n - 1][1] - pts[n - 2][1]; }
      else {
        const ax = pts[i][0] - pts[i - 1][0], ay = pts[i][1] - pts[i - 1][1], la = Math.hypot(ax, ay) || 1;
        const bx = pts[i + 1][0] - pts[i][0], by = pts[i + 1][1] - pts[i][1], lb = Math.hypot(bx, by) || 1;
        tx = ax / la + bx / lb; ty = ay / la + by / lb;
      }
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const hw = widths[i] * 0.5;
      leftPts.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
      rightPts.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    }

    ctx.save();
    // Build smooth continuous closed outline
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (leftPts[i][0] + leftPts[i + 1][0]) * 0.5;
      const my = (leftPts[i][1] + leftPts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(leftPts[i][0], leftPts[i][1], mx, my);
    }
    ctx.lineTo(leftPts[n - 1][0], leftPts[n - 1][1]);
    ctx.lineTo(rightPts[n - 1][0], rightPts[n - 1][1]);
    for (let i = n - 2; i >= 1; i--) {
      const mx = (rightPts[i][0] + rightPts[i - 1][0]) * 0.5;
      const my = (rightPts[i][1] + rightPts[i - 1][1]) * 0.5;
      ctx.quadraticCurveTo(rightPts[i][0], rightPts[i][1], mx, my);
    }
    ctx.lineTo(rightPts[0][0], rightPts[0][1]);
    ctx.closePath();

    // Directional muscular gradient along & across the leg
    const g = ctx.createLinearGradient(pts[0][0] - 18, pts[0][1], pts[n - 1][0] + 18, pts[n - 1][1]);
    g.addColorStop(0, cols.top);
    g.addColorStop(0.38, cols.mid);
    g.addColorStop(0.78, cols.lo);
    g.addColorStop(1, cols.fetlock);
    ctx.fillStyle = g;
    ctx.fill();

    // Subtle dark occlusion edge on back/underside + pale tendon sheen along front
    ctx.strokeStyle = isFar ? 'rgba(28,15,8,.38)' : 'rgba(42,22,10,.32)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (!isFar) {
      ctx.strokeStyle = 'rgba(255,234,200,.34)';
      ctx.lineWidth = 2.0; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * 0.65 + rightPts[0][0] * 0.35, pts[0][1] * 0.65 + rightPts[0][1] * 0.35);
      for (let i = 1; i < n - 1; i++) {
        ctx.lineTo(pts[i][0] * 0.6 + rightPts[i][0] * 0.4, pts[i][1] * 0.6 + rightPts[i][1] * 0.4);
      }
      ctx.stroke();
    }

    // Fetlock ivory-cream hair tuft above hoof
    const fet = pts[n - 2], tip = pts[n - 1];
    const ha = Math.atan2(tip[1] - fet[1], tip[0] - fet[0]);
    ctx.save();
    ctx.translate(tip[0], tip[1]);
    ctx.rotate(ha);
    ctx.fillStyle = isFar ? '#8B745B' : '#C8B092';
    ctx.beginPath(); ctx.ellipse(-4, 0, 5.2, 6.2, 0, 0, TAU); ctx.fill();
    // Sculpted split cloven caribou hoof
    const hg = ctx.createLinearGradient(-3, -7, 13, 7);
    hg.addColorStop(0, '#4E3B2B'); hg.addColorStop(0.45, '#261B14'); hg.addColorStop(1, '#120C08');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-2, -6.2);
    ctx.lineTo(10.5, -5.8);
    ctx.quadraticCurveTo(14.5, -2.5, 13.5, 1.2);
    ctx.lineTo(10.8, 6.2);
    ctx.lineTo(-2.5, 5.8);
    ctx.quadraticCurveTo(-5.5, 0, -2, -6.2);
    ctx.closePath();
    ctx.fill();
    // Subtle horn sheen & cloven cleft
    ctx.fillStyle = 'rgba(255,235,210,.26)';
    ctx.beginPath(); ctx.ellipse(4.5, -3.0, 5.0, 1.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,4,.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(6.5, 0.5); ctx.lineTo(13.2, 0.8); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /* Realistic branching caribou/reindeer antlers with brow tine & sweeping palmated beams */
  function antler(ctx, ox, oy, k, bone) {
    const branches = [
      // Main sweeping back-and-up beam
      { p: [[0, 0], [8, -28], [-6, -68], [-34, -104], [-68, -124]], w: [10.5, 9, 7.2, 5.4, 3.2] },
      // Forward brow shovel tine (iconic reindeer feature!)
      { p: [[-1, -12], [-22, -22], [-44, -20], [-56, -28]], w: [6.5, 5.2, 4.0, 2.5] },
      { p: [[-34, -21], [-48, -12]], w: [3.6, 2.2] },
      // Mid bez tine curving forward-up
      { p: [[2, -38], [-16, -54], [-34, -76], [-42, -94]], w: [7.2, 5.6, 4.2, 2.5] },
      // Upper crown tines
      { p: [[-16, -84], [-22, -108], [-16, -126]], w: [5.8, 4.2, 2.4] },
      { p: [[-42, -110], [-52, -132], [-66, -142]], w: [5.0, 3.6, 2.2] },
      { p: [[-34, -104], [-10, -114], [10, -118]], w: [5.0, 3.8, 2.4] },
      { p: [[-60, -120], [-84, -122], [-96, -116]], w: [4.2, 3.0, 2.0] }
    ];
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pass = (col, grow) => {
      ctx.strokeStyle = col;
      for (const b of branches) {
        for (let i = 0; i < b.p.length - 1; i++) {
          const a = b.p[i], c = b.p[i + 1];
          ctx.lineWidth = Math.max(1.2, (b.w[i] + b.w[i + 1]) * 0.5 + grow);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        }
      }
    };
    pass(bone.d, 2.8);
    pass(bone.m, 0);
    ctx.save(); ctx.translate(-1.2, -1.2); pass(bone.l, -2.0); ctx.restore();
    ctx.restore();
  }

  function drawReindeer(ctx, cx, cy, s, o) {
    o = o || {};
    const lead = !!o.lead, far = !!o.far;
    const phi = o.gaitPhase || 0;
    const run = o.runBlend == null ? 1 : clamp(o.runBlend, 0, 1);
    const rr2 = mulberry32(700 + (o.seed || 1));

    // Dynamic gallop body bounce & pitch (gentle breathing when standing)
    const bobY = lerp(Math.sin(phi * 0.35) * 2.2, -Math.cos(phi) * 14, run);
    const pitch = lerp(Math.sin(phi * 0.35) * 0.01, Math.sin(phi) * 0.082, run);
    const headNod = lerp(Math.sin(phi * 0.4 + 0.5) * 0.03, -Math.sin(phi + 0.35) * 0.09, run);

    ctx.save();
    ctx.translate(cx, cy + bobY * s);
    ctx.scale(s, s);
    ctx.rotate(pitch);
    if (far) ctx.globalAlpha *= 0.94;

    // Helper: transform a local reindeer point into caravan canvas coordinates
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const toWorld = (lx, ly) => [
      cx + (lx * cosP - ly * sinP) * s,
      cy + bobY * s + (lx * sinP + ly * cosP) * s
    ];

    // Rich winter caribou/reindeer color palette (darker chestnut back, warm russet flanks, creamy belly & ruff)
    const P = far ? {
      back: '#643E24', top: '#9B6E46', mid: '#805533', lo: '#57361E', sh: '#321D10',
      ruff1: '#DDD2BF', ruff2: '#B5A288', belly: '#C9B294', rim: 'rgba(248,224,186,.42)',
      legFar: { top: '#6D4629', mid: '#583720', lo: '#442917', fetlock: '#321D10' },
      legNear: { top: '#8E623D', mid: '#744D2D', lo: '#5B3A21', fetlock: '#412816' }
    } : {
      back: '#744726', top: '#C48C59', mid: '#A36B3D', lo: '#6E4222', sh: '#3D2211',
      ruff1: '#F7EFE2', ruff2: '#CFC0AA', belly: '#DEC7A8', rim: 'rgba(255,238,204,.66)',
      legFar: { top: '#845531', mid: '#6C4324', lo: '#52321A', fetlock: '#3D2413' },
      legNear: { top: '#BC8452', mid: '#9C6538', lo: '#764925', fetlock: '#533219' }
    };
    const bone = far ? { d: '#3E2A16', m: '#8F734A', l: '#BDA375' } : { d: '#4B3219', m: '#B89768', l: '#F1E0BC' };

    // ---------- 1. Far antler & far legs (offset phase for natural 4-beat gallop!) ----------
    const farForePts = computeForeleg([-66, 2], phi + 0.52, run, -1);
    const farHindPts = computeHindleg([72, -6], phi + Math.PI + 0.45, run, -1);
    drawOrganicLeg(ctx, farHindPts, [38, 25, 16, 11, 10], P.legFar, true);
    drawOrganicLeg(ctx, farForePts, [30, 20, 14, 10.5, 9.5], P.legFar, true);

    // ---------- 2. Fluffy white winter tail ----------
    ctx.save();
    const tailWag = Math.sin(phi * 1.0 + 0.7) * (0.06 + 0.14 * run);
    ctx.translate(106, -24); ctx.rotate(tailWag);
    const tg = ctx.createLinearGradient(0, -28, 36, 12);
    tg.addColorStop(0, '#FFF9EE'); tg.addColorStop(0.55, '#E8DAC2'); tg.addColorStop(1, '#B39370');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.bezierCurveTo(10, -32, 42, -38, 48, -14);
    ctx.bezierCurveTo(42, 10, 18, 22, 0, 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(92,58,28,.34)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // ---------- 3. Muscular Anatomical Torso (deep chest, graceful tucked flank, rounded croup) ----------
    ctx.save();
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(-102, -18);
      // withers & slightly dipped back to rounded croup
      ctx.bezierCurveTo(-84, -62, -38, -60, 14, -52);
      ctx.bezierCurveTo(60, -56, 98, -46, 114, -14);
      // muscular hindquarter
      ctx.bezierCurveTo(122, 14, 102, 42, 62, 42);
      // tucked flank -> deep barrel chest
      ctx.bezierCurveTo(28, 38, -8, 46, -54, 42);
      ctx.bezierCurveTo(-90, 38, -108, 12, -102, -18);
      ctx.closePath();
    };
    bodyPath();
    const bodyGrad = ctx.createLinearGradient(0, -64, 0, 48);
    bodyGrad.addColorStop(0, P.back);
    bodyGrad.addColorStop(0.32, P.top);
    bodyGrad.addColorStop(0.68, P.mid);
    bodyGrad.addColorStop(1, P.lo);
    ctx.fillStyle = bodyGrad; ctx.fill();

    ctx.save(); bodyPath(); ctx.clip();
    // Creamy winter underbelly & flank pale patch
    const belG = ctx.createRadialGradient(-10, 44, 8, -4, 34, 96);
    belG.addColorStop(0, P.belly); belG.addColorStop(0.55, 'rgba(218,192,158,.42)'); belG.addColorStop(1, 'rgba(218,192,158,0)');
    ctx.fillStyle = belG; ctx.beginPath(); ctx.ellipse(0, 36, 94, 24, -0.02, 0, TAU); ctx.fill();
    // Deep shoulder & haunch muscular shading
    const shdG = ctx.createRadialGradient(-66, 8, 6, -66, 4, 46);
    shdG.addColorStop(0, 'rgba(255,226,184,.24)'); shdG.addColorStop(1, 'rgba(60,30,12,0)');
    ctx.fillStyle = shdG; ctx.fillRect(-114, -46, 96, 96);
    const hqG = ctx.createRadialGradient(78, -6, 6, 78, -2, 48);
    hqG.addColorStop(0, 'rgba(255,228,190,.22)'); hqG.addColorStop(1, 'rgba(50,24,10,0)');
    ctx.fillStyle = hqG; ctx.fillRect(30, -56, 96, 100);
    // Subtle dark spine saddle shading
    const spG = ctx.createLinearGradient(0, -64, 0, -24);
    spG.addColorStop(0, 'rgba(34,18,8,.42)'); spG.addColorStop(1, 'rgba(34,18,8,0)');
    ctx.fillStyle = spG; ctx.fillRect(-110, -66, 230, 44);
    // Fine directional winter coat fur strokes
    for (let i = 0; i < 40; i++) {
      const fx = -88 + rr2() * 190, fy = -50 + rr2() * 82, fl = 6 + rr2() * 9, fa = 0.28 + rr2() * 0.35;
      ctx.strokeStyle = rr2() > 0.52 ? 'rgba(255,232,198,.16)' : 'rgba(54,28,12,.22)';
      ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + fl * 0.5, fy + fl * fa * 0.4, fx + fl, fy + fl * fa); ctx.stroke();
    }
    ctx.restore();
    // Moonlight dorsal rim highlight
    ctx.strokeStyle = P.rim; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-90, -34); ctx.bezierCurveTo(-66, -58, -18, -56, 36, -50); ctx.bezierCurveTo(72, -48, 100, -38, 112, -16); ctx.stroke();
    ctx.restore();

    // ---------- 4. Graceful Neck & Plush Ivory Winter Throat Ruff (Caribou Mane) ----------
    ctx.save();
    const neckPath = () => {
      ctx.beginPath();
      ctx.moveTo(-100, 14);
      ctx.bezierCurveTo(-112, -32, -124, -84, -150, -114);
      ctx.lineTo(-114, -128);
      ctx.bezierCurveTo(-86, -96, -62, -58, -46, -24);
      ctx.bezierCurveTo(-62, 16, -84, 30, -100, 14);
      ctx.closePath();
    };
    neckPath();
    const neckG = ctx.createLinearGradient(-150, -120, -56, 18);
    neckG.addColorStop(0, P.back); neckG.addColorStop(0.45, P.top); neckG.addColorStop(1, P.mid);
    ctx.fillStyle = neckG; ctx.fill();

    // Thick creamy-white shaggy winter throat ruff along the front of the neck & brisket (soft scalloped fur, no spiky lines)
    const ruffPath = () => {
      ctx.beginPath();
      ctx.moveTo(-142, -92);
      ctx.bezierCurveTo(-138, -68, -130, -38, -120, -6);
      ctx.bezierCurveTo(-114, 14, -98, 34, -76, 38);
      ctx.bezierCurveTo(-66, 24, -74, 2, -88, -18);
      ctx.bezierCurveTo(-102, -44, -118, -72, -134, -96);
      ctx.closePath();
    };
    const ruffG = ctx.createLinearGradient(-144, -94, -84, 24);
    ruffG.addColorStop(0, P.ruff1); ruffG.addColorStop(0.65, P.ruff2); ruffG.addColorStop(1, 'rgba(180,150,120,.25)');
    ctx.fillStyle = ruffG; ruffPath(); ctx.fill();
    // Soft feathered wool tufts strictly inside the throat ruff contour
    ctx.save(); ruffPath(); ctx.clip();
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const mx = lerp(-136, -86, t), my = lerp(-84, 24, t);
      ctx.strokeStyle = i % 2 ? 'rgba(255,252,246,.65)' : 'rgba(136,112,86,.32)';
      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx + 6, my - 4); ctx.quadraticCurveTo(mx - 2, my + 4, mx - 5, my + 12); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // ---------- 5. Near legs (articulated gallop, in front of body) ----------
    const nearForePts = computeForeleg([-70, 6], phi, run, 1);
    const nearHindPts = computeHindleg([74, -2], phi + Math.PI, run, 1);
    drawOrganicLeg(ctx, nearHindPts, [42, 27, 17, 11.5, 10], P.legNear, false);
    drawOrganicLeg(ctx, nearForePts, [33, 21, 14.5, 11, 10], P.legNear, false);

    // ---------- 6. Head, Ears, Antlers, Expressive Eye & Nose (with gentle head stabilization) ----------
    ctx.save();
    ctx.translate(-140, -116);
    ctx.rotate(headNod);

    // Far antler behind crown
    antler(ctx, -6, -24, 0.90, { d: bone.d, m: far ? bone.m : '#9A7C52', l: bone.l });

    // Far ear hint
    ctx.fillStyle = P.lo;
    ctx.beginPath(); ctx.moveTo(-2, -16); ctx.bezierCurveTo(6, -42, 22, -52, 32, -44); ctx.bezierCurveTo(28, -28, 12, -16, -2, -16); ctx.closePath(); ctx.fill();

    // Sculpted deer head silhouette (facing left, natural sloping nasal bridge)
    ctx.save();
    ctx.rotate(-0.24);
    const headPath = () => {
      ctx.beginPath();
      ctx.moveTo(14, -18);
      // crown -> brow -> gently concave nasal bridge -> broad velvet caribou muzzle
      ctx.bezierCurveTo(-4, -28, -24, -24, -42, -14);
      ctx.bezierCurveTo(-60, -8, -76, -4, -84, 4);
      ctx.bezierCurveTo(-89, 10, -86, 20, -76, 24);
      // chin & jaw line
      ctx.bezierCurveTo(-56, 28, -32, 22, -10, 22);
      ctx.bezierCurveTo(10, 22, 24, 8, 22, -8);
      ctx.bezierCurveTo(21, -14, 18, -17, 14, -18);
      ctx.closePath();
    };
    headPath();
    const hg = ctx.createLinearGradient(-74, -24, 14, 28);
    hg.addColorStop(0, P.top); hg.addColorStop(0.45, P.mid); hg.addColorStop(1, P.lo);
    ctx.fillStyle = hg; ctx.fill();

    // Pale velvety muzzle shading & jaw highlight
    ctx.save(); headPath(); ctx.clip();
    const mz = ctx.createRadialGradient(-72, 10, 2, -68, 12, 26);
    mz.addColorStop(0, far ? '#CDB59A' : '#EFE0CC'); mz.addColorStop(0.65, far ? 'rgba(180,148,118,.45)' : 'rgba(220,192,162,.52)'); mz.addColorStop(1, 'rgba(180,140,100,0)');
    ctx.fillStyle = mz; ctx.fillRect(-92, -10, 50, 44);
    // Warm brow & nasal ridge highlight
    ctx.strokeStyle = P.rim; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -21); ctx.quadraticCurveTo(-34, -17, -64, -5); ctx.stroke();
    ctx.restore();

    // Nostril & calm mouth line
    ctx.fillStyle = '#2B1710';
    ctx.beginPath(); ctx.ellipse(-74, 6, 3.6, 2.3, 0.35, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(46,24,14,.72)'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-78, 18); ctx.quadraticCurveTo(-64, 21, -50, 16); ctx.stroke();

    // Realistic expressive deer eye
    ctx.fillStyle = 'rgba(54,28,14,.34)';
    ctx.beginPath(); ctx.ellipse(-26, -4, 9.2, 6.8, -0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = '#180E0A';
    ctx.beginPath(); ctx.ellipse(-26, -4.2, 6.4, 5.2, -0.15, 0, TAU); ctx.fill();
    // warm amber iris rim + crisp sky reflection
    ctx.fillStyle = 'rgba(130,84,44,.45)';
    ctx.beginPath(); ctx.arc(-25, -3.5, 3.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#120A07';
    ctx.beginPath(); ctx.arc(-26, -4.2, 2.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.beginPath(); ctx.arc(-28.2, -6.0, 1.7, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,200,.48)';
    ctx.beginPath(); ctx.arc(-23.8, -2.5, 0.9, 0, TAU); ctx.fill();

    // Nose (Rudolph warm ruby glow vs realistic dark velvety muzzle nose)
    if (lead) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,78,56,.95)'; ctx.shadowBlur = 24;
      const ng = ctx.createRadialGradient(-85, 6, 1, -82, 9, 11.5);
      ng.addColorStop(0, '#FFF0EA'); ng.addColorStop(0.28, '#FF765E'); ng.addColorStop(0.7, '#D8271E'); ng.addColorStop(1, '#8C120E');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(-82, 9, 10.2, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.ellipse(-85.5, 5.5, 3.2, 2.0, -0.4, 0, TAU); ctx.fill();
      ctx.restore();
    } else {
      const ng = ctx.createRadialGradient(-84, 6, 1, -81, 9, 9);
      ng.addColorStop(0, '#4E3930'); ng.addColorStop(0.6, '#271914'); ng.addColorStop(1, '#140C09');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(-81, 9, 7.6, 5.8, -0.18, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,235,.26)'; ctx.beginPath(); ctx.ellipse(-83.5, 6.8, 2.2, 1.2, -0.3, 0, TAU); ctx.fill();
    }

    // ---------- 7. Bridle (physically fitted to head & muzzle, with brass bit ring) ----------
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lD = '#2B0D09', lM = '#7A251B', lHi = 'rgba(255,178,136,.36)';
    const strap = (fn, w) => {
      ctx.strokeStyle = lD; ctx.lineWidth = w + 2.4; fn(); ctx.stroke();
      ctx.strokeStyle = lM; ctx.lineWidth = w; fn(); ctx.stroke();
      ctx.strokeStyle = lHi; ctx.lineWidth = w * 0.28; fn(); ctx.stroke();
    };
    // crownpiece & browband
    strap(() => { ctx.beginPath(); ctx.moveTo(-4, -22); ctx.quadraticCurveTo(8, -16, 12, -2); }, 4.6);
    // cheekpiece down to bit ring at (-54, 15)
    strap(() => { ctx.beginPath(); ctx.moveTo(4, -18); ctx.quadraticCurveTo(-22, -2, -54, 15); }, 4.8);
    // noseband wrapping over muzzle
    strap(() => { ctx.beginPath(); ctx.moveTo(-66, -4); ctx.quadraticCurveTo(-56, 6, -54, 15); }, 4.6);
    // throatlatch
    strap(() => { ctx.beginPath(); ctx.moveTo(6, -12); ctx.quadraticCurveTo(4, 8, -10, 21); }, 4.0);
    // Brass buckle & bit ring right at corner of mouth (-54, 15)
    ctx.fillStyle = '#F2CE82';
    ctx.beginPath(); ctx.arc(-24, -1, 2.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6E4C1B'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.arc(-54, 15, 6.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F6D78F'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(-54, 15, 6.5, 0, TAU); ctx.stroke();
    ctx.restore(); // end head rotate(-0.24)

    // Near ear & near antler
    ctx.save();
    const eg = ctx.createLinearGradient(0, -14, 34, -50); eg.addColorStop(0, P.mid); eg.addColorStop(1, P.top);
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.moveTo(4, -16); ctx.bezierCurveTo(12, -44, 32, -58, 44, -46); ctx.bezierCurveTo(38, -26, 22, -12, 4, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = far ? 'rgba(92,58,36,.55)' : 'rgba(208,144,118,.58)';
    ctx.beginPath(); ctx.moveTo(11, -21); ctx.bezierCurveTo(18, -40, 30, -48, 38, -42); ctx.bezierCurveTo(32, -28, 22, -19, 11, -21); ctx.closePath(); ctx.fill();
    ctx.restore();
    antler(ctx, -4, -22, 1.0, bone);
    ctx.restore(); // end headNod

    // ---------- 8. Padded Breast Collar, Saddle Pad, Girth, Brass Terret & Flank Trace Loop ----------
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Padded royal-crimson leather breast collar wrapping cleanly across shoulder/chest
    const collarPath = () => { ctx.beginPath(); ctx.moveTo(-108, -74); ctx.bezierCurveTo(-84, -46, -68, -14, -58, 12); };
    ctx.strokeStyle = '#2B0A08'; ctx.lineWidth = 22; collarPath(); ctx.stroke();
    const cg = ctx.createLinearGradient(-108, -74, -58, 12);
    cg.addColorStop(0, '#C83B2E'); cg.addColorStop(0.52, '#96221B'); cg.addColorStop(1, '#5D120E');
    ctx.strokeStyle = cg; ctx.lineWidth = 17.5; collarPath(); ctx.stroke();
    // Gold stitching along collar
    ctx.strokeStyle = 'rgba(246,214,142,.75)'; ctx.lineWidth = 2.0; ctx.setLineDash([3, 6]);
    collarPath(); ctx.stroke(); ctx.setLineDash([]);

    // Brass hames & trace attachment ring on breast collar at (-74, -18)
    ctx.strokeStyle = '#6A4718'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-74, -18, 7.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F7DA96'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-74, -18, 7.5, 0, TAU); ctx.stroke();

    // 3 graduated gleaming brass sleigh bells along breast collar
    [[-95, -52, 6.2], [-84, -33, 7.2], [-66, 4, 8.2]].forEach(([bx, by, br]) => {
      ctx.save();
      ctx.shadowColor = 'rgba(255,210,120,.65)'; ctx.shadowBlur = 9;
      const bg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.35, 1, bx, by, br);
      bg.addColorStop(0, '#FFF5D4'); bg.addColorStop(0.5, '#E9BC62'); bg.addColorStop(1, '#8C5E22');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#593A12'; ctx.beginPath(); ctx.arc(bx, by + br * 0.25, br * 0.24, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.32, br * 0.24, 0, TAU); ctx.fill();
    });

    // Girth strap & brass belly buckle
    ctx.strokeStyle = '#2B0D09'; ctx.lineWidth = 10.5; ctx.beginPath(); ctx.moveTo(14, -50); ctx.quadraticCurveTo(26, -4, 18, 42); ctx.stroke();
    ctx.strokeStyle = '#7E261C'; ctx.lineWidth = 7.0; ctx.beginPath(); ctx.moveTo(14, -50); ctx.quadraticCurveTo(26, -4, 18, 42); ctx.stroke();
    ctx.fillStyle = '#E8BE6A'; rr(ctx, 11, -6, 14, 16, 3); ctx.fill();
    ctx.fillStyle = '#5E3E14'; rr(ctx, 14.5, -2.5, 7, 9, 1.5); ctx.fill();

    // Velvet saddle blanket with gold trim + brass terret rein ring on top (14, -58) + flank trace-carrier loop (20, -4)
    const padG = ctx.createLinearGradient(0, -58, 72, -18);
    padG.addColorStop(0, '#BA3429'); padG.addColorStop(0.6, '#841D18'); padG.addColorStop(1, '#52100E');
    ctx.fillStyle = padG;
    ctx.beginPath();
    ctx.moveTo(-4, -53); ctx.quadraticCurveTo(34, -57, 74, -48);
    ctx.lineTo(72, -18); ctx.quadraticCurveTo(34, -22, -2, -20);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(246,214,142,.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    sparkle(ctx, 36, -37, 7, '#F7DB9C', 0.9);

    // Brass terret ring (stands cleanly on top of saddle pad where driving reins thread through!)
    ctx.strokeStyle = '#6A4718'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.arc(14, -59, 6.8, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F7DA96'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(14, -59, 6.8, 0, TAU); ctx.stroke();

    // Brass trace-carrier loop on the flank/girth at (22, -10) where pulling traces thread through!
    ctx.strokeStyle = '#5A3A12'; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.arc(22, -10, 6.0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F4D288'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(22, -10, 6.0, 0, TAU); ctx.stroke();

    // Breeching strap over rump (connects saddle to rear trace support for realism)
    ctx.strokeStyle = '#2B0D09'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(64, -34); ctx.quadraticCurveTo(96, -24, 102, 4); ctx.stroke();
    ctx.strokeStyle = '#7E261C'; ctx.lineWidth = 4.0; ctx.beginPath(); ctx.moveTo(64, -34); ctx.quadraticCurveTo(96, -24, 102, 4); ctx.stroke();
    ctx.restore();

    ctx.restore(); // end reindeer transform

    // Compute exact rotated head bit-ring coordinate in reindeer local space -> caravan canvas space
    const bLocalX = -54, bLocalY = 15;
    const hAng = headNod - 0.24;
    const bitLx = -140 + bLocalX * Math.cos(hAng) - bLocalY * Math.sin(hAng);
    const bitLy = -116 + bLocalX * Math.sin(hAng) + bLocalY * Math.cos(hAng);

    return {
      bit: toWorld(bitLx, bitLy),
      terret: toWorld(14, -59),
      collar: toWorld(-74, -18),
      flank: toWorld(22, -10),
      rump: toWorld(98, -2)
    };
  }

  /* ============================================================
   *  REALISTIC STORYBOOK SANTA HEAD (kind squinting eyes, layered flowing beard,
   *  snug fur-trimmed velvet hat — zero awkward gaps)
   * ============================================================ */
  function paintSantaHead(ctx, hx, hy, r) {
    ctx.save(); ctx.translate(hx, hy);
    const k = r / 34;
    const rr2 = mulberry32(43);
    const F = ['#9E917E', '#D3C9B8', '#F2ECE2', '#FFFFFF'];

    // ---------- 1. Plush velvet hat (drapes gracefully back-right) ----------
    ctx.save();
    const hatG = ctx.createLinearGradient(-34 * k, -104 * k, 74 * k, -26 * k);
    hatG.addColorStop(0, '#E45746'); hatG.addColorStop(0.36, '#C4382D'); hatG.addColorStop(0.74, '#94211B'); hatG.addColorStop(1, '#631210');
    ctx.fillStyle = hatG;
    ctx.beginPath();
    ctx.moveTo(-42 * k, -24 * k);
    ctx.bezierCurveTo(-40 * k, -64 * k, -8 * k, -96 * k, 36 * k, -102 * k);
    ctx.bezierCurveTo(64 * k, -106 * k, 88 * k, -92 * k, 90 * k, -68 * k);
    ctx.bezierCurveTo(92 * k, -48 * k, 76 * k, -38 * k, 58 * k, -34 * k);
    ctx.bezierCurveTo(44 * k, -30 * k, 38 * k, -26 * k, 36 * k, -22 * k);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    // Soft velvet drape creases
    ctx.strokeStyle = 'rgba(72,10,10,.45)'; ctx.lineWidth = 4.5 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24 * k, -40 * k); ctx.quadraticCurveTo(6 * k, -74 * k, 46 * k, -86 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 * k, -30 * k); ctx.quadraticCurveTo(36 * k, -44 * k, 68 * k, -56 * k); ctx.stroke();
    const hs = ctx.createLinearGradient(-28 * k, -40 * k, 40 * k, -92 * k);
    hs.addColorStop(0, 'rgba(255,212,184,.48)'); hs.addColorStop(0.55, 'rgba(255,180,150,.10)'); hs.addColorStop(1, 'rgba(255,170,140,0)');
    ctx.fillStyle = hs; ctx.fillRect(-48 * k, -112 * k, 152 * k, 96 * k);
    ctx.restore();
    ctx.restore();

    // ---------- 2. Flowing layered silver-white beard (organic tapered locks, not flat circles!) ----------
    ctx.save();
    const beardSil = (ox, oy) => {
      ctx.beginPath();
      ctx.moveTo(-36 * k + ox, 2 * k + oy);
      ctx.bezierCurveTo(-46 * k + ox, 26 * k + oy, -44 * k + ox, 54 * k + oy, -26 * k + ox, 72 * k + oy);
      ctx.bezierCurveTo(-10 * k + ox, 88 * k + oy, 16 * k + ox, 92 * k + oy, 36 * k + ox, 76 * k + oy);
      ctx.bezierCurveTo(54 * k + ox, 60 * k + oy, 58 * k + ox, 30 * k + oy, 46 * k + ox, 2 * k + oy);
      ctx.bezierCurveTo(36 * k + ox, -10 * k + oy, -26 * k + ox, -10 * k + oy, -36 * k + ox, 2 * k + oy);
      ctx.closePath();
    };
    // Cast shadow onto coat
    ctx.fillStyle = 'rgba(34,14,10,.36)'; beardSil(3 * k, 7 * k); ctx.fill();
    // Base warm-silver beard volume
    const bg = ctx.createLinearGradient(-32 * k, 8 * k, 42 * k, 88 * k);
    bg.addColorStop(0, '#F8F4EC'); bg.addColorStop(0.48, '#E4DDD0'); bg.addColorStop(0.82, '#C8BEB0'); bg.addColorStop(1, '#A99D8D');
    ctx.fillStyle = bg; beardSil(0, 0); ctx.fill();
    // Layered flowing wavy beard locks
    ctx.save(); beardSil(0, 0); ctx.clip();
    const lockCols = ['rgba(255,255,255,.88)', 'rgba(244,238,228,.75)', 'rgba(164,150,132,.36)'];
    for (let i = 0; i < 22; i++) {
      const lx = (-34 + rr2() * 76) * k, ly = (8 + rr2() * 44) * k;
      const len = (22 + rr2() * 28) * k, bend = (rr2() - 0.5) * 14 * k;
      ctx.strokeStyle = lockCols[i % 3];
      ctx.lineWidth = (2.2 + rr2() * 3.0) * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + bend, ly + len * 0.55, lx + bend * 0.4, ly + len); ctx.stroke();
    }
    // Soft luminous central highlight on beard fullness
    const bhl = ctx.createRadialGradient(-4 * k, 38 * k, 2 * k, 0, 44 * k, 38 * k);
    bhl.addColorStop(0, 'rgba(255,255,255,.52)'); bhl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bhl; ctx.fillRect(-46 * k, 0, 100 * k, 96 * k);
    ctx.restore();
    ctx.restore();

    // ---------- 3. Sculpted Warm Face (properly proportioned under hat brim) ----------
    ctx.save();
    // Ears peeking gently from hair/beard
    for (const sg of [-1, 1]) {
      ctx.fillStyle = sg < 0 ? '#E8AD84' : '#D29168';
      ctx.beginPath(); ctx.ellipse(sg * 34 * k, 2 * k, 6.5 * k, 9.5 * k, sg * 0.15, 0, TAU); ctx.fill();
    }
    const facePath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 2 * k, 34 * k, 33 * k, 0, 0, TAU);
    };
    const skin = ctx.createRadialGradient(-10 * k, -6 * k, 2 * k, 0, 4 * k, 42 * k);
    skin.addColorStop(0, '#FFE8CE'); skin.addColorStop(0.5, '#F4C59B'); skin.addColorStop(0.84, '#DC9C72'); skin.addColorStop(1, '#BE7B54');
    ctx.fillStyle = skin; facePath(); ctx.fill();

    ctx.save(); facePath(); ctx.clip();
    // Hat brim cast shadow across upper forehead (grounds hat naturally on head!)
    const hsh = ctx.createLinearGradient(0, -30 * k, 0, -10 * k);
    hsh.addColorStop(0, 'rgba(84,38,22,.44)'); hsh.addColorStop(1, 'rgba(84,38,22,0)');
    ctx.fillStyle = hsh; ctx.fillRect(-38 * k, -32 * k, 76 * k, 24 * k);
    // Warm contour shade on right cheek
    const fsh = ctx.createLinearGradient(8 * k, 0, 36 * k, 12 * k);
    fsh.addColorStop(0, 'rgba(148,76,46,0)'); fsh.addColorStop(1, 'rgba(138,68,42,.32)');
    ctx.fillStyle = fsh; ctx.fillRect(0, -34 * k, 38 * k, 70 * k);
    // Natural winter-flushed cheeks
    for (const [cx0, cy0, rad, al] of [[-20, 10, 14, 0.36], [20, 11, 14, 0.32]]) {
      const ch = ctx.createRadialGradient(cx0 * k, cy0 * k, 1, cx0 * k, cy0 * k, rad * k);
      ch.addColorStop(0, 'rgba(226,96,84,' + al + ')'); ch.addColorStop(1, 'rgba(226,96,84,0)');
      ctx.fillStyle = ch; ctx.beginPath(); ctx.arc(cx0 * k, cy0 * k, rad * k, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Twinkling, kindly smiling eyes (warm joyful squint — lifelike & gentle, not staring!)
    for (const [ex, ey, sc] of [[-13.5, -3.5, 1.0], [13.5, -3.5, 0.96]]) {
      // Soft orbital socket shading
      ctx.fillStyle = 'rgba(156,92,62,.20)';
      ctx.beginPath(); ctx.ellipse(ex * k, (ey + 0.5) * k, 9.6 * k * sc, 6.4 * k * sc, 0, 0, TAU); ctx.fill();
      // Sclera (slightly squinted almond)
      ctx.fillStyle = '#FDF9F2';
      ctx.beginPath();
      ctx.moveTo((ex - 6.8) * k * sc, (ey + 0.6) * k);
      ctx.quadraticCurveTo(ex * k, (ey - 5.4) * k, (ex + 6.8) * k * sc, (ey + 0.6) * k);
      ctx.quadraticCurveTo(ex * k, (ey + 3.4) * k, (ex - 6.8) * k * sc, (ey + 0.6) * k);
      ctx.closePath(); ctx.fill();
      // Warm hazel-brown iris + pupil + bright catchlight
      const ig = ctx.createRadialGradient((ex - 0.5) * k, (ey - 0.2) * k, 0.4 * k, ex * k, ey * k, 3.8 * k);
      ig.addColorStop(0, '#8C5B2E'); ig.addColorStop(0.55, '#4F3018'); ig.addColorStop(1, '#24140A');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ex * k, (ey - 0.2) * k, 3.6 * k * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = '#140B06'; ctx.beginPath(); ctx.arc(ex * k, (ey - 0.2) * k, 1.9 * k * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.arc((ex - 1.3) * k, (ey - 1.4) * k, 1.3 * k * sc, 0, TAU); ctx.fill();
      // Upper lash line
      ctx.strokeStyle = '#3F2314'; ctx.lineWidth = 1.9 * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo((ex - 7.2) * k * sc, (ey + 0.6) * k); ctx.quadraticCurveTo(ex * k, (ey - 5.8) * k, (ex + 7.2) * k * sc, (ey + 0.4) * k); ctx.stroke();
      // Gentle smiling lower lid crease + crow's feet
      ctx.strokeStyle = 'rgba(138,78,50,.44)'; ctx.lineWidth = 1.3 * k;
      ctx.beginPath(); ctx.moveTo((ex - 5.6) * k * sc, (ey + 2.8) * k); ctx.quadraticCurveTo(ex * k, (ey + 1.5) * k, (ex + 5.6) * k * sc, (ey + 2.8) * k); ctx.stroke();
      const sgn = ex > 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo((ex + sgn * 7.6) * k, (ey + 0.8) * k); ctx.lineTo((ex + sgn * 10.6) * k, (ey - 0.6) * k);
      ctx.moveTo((ex + sgn * 7.4) * k, (ey + 2.4) * k); ctx.lineTo((ex + sgn * 10.2) * k, (ey + 2.6) * k);
      ctx.stroke();
    }

    // Bushy silver-white expressive eyebrows
    for (const s of [-1, 1]) {
      const bx = s * 13.5;
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(136,118,96,.52)'; ctx.lineWidth = 7.4 * k;
      ctx.beginPath(); ctx.moveTo((bx - 9.2) * k, -11.5 * k); ctx.quadraticCurveTo((bx + s * 0.6) * k, -18.5 * k, (bx + 9.2) * k, -12.0 * k); ctx.stroke();
      ctx.strokeStyle = '#F7F3EA'; ctx.lineWidth = 5.4 * k;
      ctx.beginPath(); ctx.moveTo((bx - 8.8) * k, -12.2 * k); ctx.quadraticCurveTo((bx + s * 0.6) * k, -19.0 * k, (bx + 8.8) * k, -12.6 * k); ctx.stroke();
      ctx.restore();
    }

    // Warm sculpted rosy nose
    ctx.save();
    ctx.fillStyle = 'rgba(156,84,56,.24)'; ctx.beginPath(); ctx.ellipse(1.2 * k, 11.2 * k, 10.5 * k, 7.6 * k, 0, 0, TAU); ctx.fill();
    const ng = ctx.createRadialGradient(-3.5 * k, 4.2 * k, 1 * k, 0, 8.2 * k, 11.8 * k);
    ng.addColorStop(0, '#FFDFC9'); ng.addColorStop(0.42, '#EE9C7E'); ng.addColorStop(0.84, '#D07257'); ng.addColorStop(1, '#AE533E');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(0, 8.2 * k, 10.0 * k, 8.6 * k, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.ellipse(-3.4 * k, 4.6 * k, 3.6 * k, 2.2 * k, -0.32, 0, TAU); ctx.fill();
    ctx.restore();

    // Warm open joyful smile peeking beneath the mustache
    ctx.save();
    const mouth = ctx.createLinearGradient(0, 22 * k, 0, 31 * k);
    mouth.addColorStop(0, '#3D120D'); mouth.addColorStop(0.6, '#74261E'); mouth.addColorStop(1, '#C46852');
    ctx.fillStyle = mouth;
    ctx.beginPath(); ctx.moveTo(-11 * k, 22.5 * k); ctx.quadraticCurveTo(0, 20.6 * k, 11 * k, 22.5 * k); ctx.quadraticCurveTo(8 * k, 30.2 * k, 0, 30.8 * k); ctx.quadraticCurveTo(-8 * k, 30.2 * k, -11 * k, 22.5 * k); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFF7EC';
    ctx.beginPath(); ctx.moveTo(-8.5 * k, 22.9 * k); ctx.quadraticCurveTo(0, 21.6 * k, 8.5 * k, 22.9 * k); ctx.quadraticCurveTo(4 * k, 25.4 * k, 0, 25.5 * k); ctx.quadraticCurveTo(-4 * k, 25.4 * k, -8.5 * k, 22.9 * k); ctx.fill();
    ctx.restore();
    ctx.restore();

    // ---------- 4. Full Layered Flowing Mustache ----------
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.lineCap = 'round';
      const mst = (lw, col, oy) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw * k; ctx.beginPath();
        ctx.moveTo(2.5 * k, (18.4 + oy) * k);
        ctx.bezierCurveTo(13 * k, (18.6 + oy) * k, 27 * k, (19.6 + oy) * k, 36 * k, (25.2 + oy) * k);
        ctx.bezierCurveTo(41.5 * k, (28.2 + oy) * k, 43.5 * k, (20.4 + oy) * k, 39.5 * k, (15.4 + oy) * k);
        ctx.stroke();
      };
      mst(14.5, 'rgba(130,114,94,.48)', 2.4);
      mst(13.0, '#D7CEBF', 0.8);
      mst(11.0, '#FAF7F0', 0);
      ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.lineWidth = 2.0 * k;
      ctx.beginPath(); ctx.moveTo(5 * k, 14.5 * k); ctx.quadraticCurveTo(20 * k, 14.2 * k, 33 * k, 20.6 * k); ctx.stroke();
      ctx.restore();
    }

    // ---------- 5. Plush Shearling Hat Cuff (sits snugly across brow!) & Soft Pompom ----------
    fluff(ctx, [[-43 * k, -26 * k], [-15 * k, -29 * k], [15 * k, -29 * k], [43 * k, -26 * k]], 10.2 * k, 17, F);
    ctx.save();
    const px = 82 * k, py = -66 * k;
    ctx.shadowColor = 'rgba(255,244,224,.55)'; ctx.shadowBlur = 12 * k;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, x = px + Math.cos(a) * 9.5 * k, y = py + Math.sin(a) * 9.5 * k, rad = 9.5 * k;
      const pg = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.45, 1, x, y, rad);
      pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.62, '#EFE9DE'); pg.addColorStop(1, '#C5BAAB');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  /* ============================================================
   *  DRAPED REALISTIC VELVET SLEEVE (continuous curved garment, ZERO circular ball joints!)
   * ============================================================ */
  function drapedSleeve(ctx, pts, widths, cHi, cMid, cLo, outline) {
    const n = pts.length;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      let tx, ty;
      if (i === 0) { tx = pts[1][0] - pts[0][0]; ty = pts[1][1] - pts[0][1]; }
      else if (i === n - 1) { tx = pts[n - 1][0] - pts[n - 2][0]; ty = pts[n - 1][1] - pts[n - 2][1]; }
      else {
        const ax = pts[i][0] - pts[i - 1][0], ay = pts[i][1] - pts[i - 1][1], la = Math.hypot(ax, ay) || 1;
        const bx = pts[i + 1][0] - pts[i][0], by = pts[i + 1][1] - pts[i][1], lb = Math.hypot(bx, by) || 1;
        tx = ax / la + bx / lb; ty = ay / la + by / lb;
      }
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const hw = widths[i] * 0.5;
      L.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
      R.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    }
    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < n - 1; i++) {
        const mx = (L[i][0] + L[i + 1][0]) * 0.5, my = (L[i][1] + L[i + 1][1]) * 0.5;
        ctx.quadraticCurveTo(L[i][0], L[i][1], mx, my);
      }
      ctx.lineTo(L[n - 1][0], L[n - 1][1]);
      ctx.lineTo(R[n - 1][0], R[n - 1][1]);
      for (let i = n - 2; i >= 1; i--) {
        const mx = (R[i][0] + R[i - 1][0]) * 0.5, my = (R[i][1] + R[i - 1][1]) * 0.5;
        ctx.quadraticCurveTo(R[i][0], R[i][1], mx, my);
      }
      ctx.lineTo(R[0][0], R[0][1]);
      ctx.closePath();
    };
    ctx.save();
    // Subtle drop shadow behind sleeve
    ctx.save(); ctx.shadowColor = 'rgba(20,4,4,.36)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    buildPath(); ctx.fillStyle = cLo; ctx.fill(); ctx.restore();

    // Rich cross-lit velvet gradient
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const p of L.concat(R)) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const g = ctx.createLinearGradient(minX, minY, maxX, maxY);
    g.addColorStop(0, cHi); g.addColorStop(0.45, cMid); g.addColorStop(1, cLo);
    buildPath(); ctx.fillStyle = g; ctx.fill();

    // Soft natural fabric fold creases near the elbow (NO circular joint outlines!)
    ctx.save(); buildPath(); ctx.clip();
    if (n >= 3) {
      const el = pts[1];
      ctx.strokeStyle = 'rgba(54,8,8,.36)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(el[0] - 10, el[1] - 4); ctx.quadraticCurveTo(el[0] + 2, el[1] + 5, el[0] + 12, el[1] - 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,210,180,.22)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(pts[0][0] - 8, pts[0][1] - 6); ctx.quadraticCurveTo(el[0] - 10, el[1] - 10, pts[n - 1][0] - 6, pts[n - 1][1] - 6); ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = outline || 'rgba(48,9,8,.78)';
    ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    buildPath(); ctx.stroke();
    ctx.restore();
  }

  /* ============================================================
   *  UPLOADED NAIWA-SANTA ARTICULATED SPRITE RIG
   *  Preloads segmented WebP limbs from window.StarryNaiwaAssets.parts
   * ============================================================ */
  const NAIWA = { imgs: {}, loaded: false, readyCbs: [] };
  function onNaiwaReady(cb) { if (NAIWA.loaded) cb(); else NAIWA.readyCbs.push(cb); }
  (function preloadNaiwa() {
    const assets = window.StarryNaiwaAssets && window.StarryNaiwaAssets.parts;
    if (!assets) return;
    const keys = Object.keys(assets);
    let left = keys.length;
    keys.forEach(k => {
      const im = new Image();
      im.onload = im.onerror = () => {
        NAIWA.imgs[k] = im;
        if (--left <= 0) {
          NAIWA.loaded = true;
          sleighCacheFull = null;
          NAIWA.readyCbs.forEach(fn => { try { fn(); } catch (e) {} });
          NAIWA.readyCbs.length = 0;
        }
      };
      im.src = assets[k];
    });
  })();

  /* Exact pivot-mapped geometry from 687x1024 upload (SC = 0.55) */
  const NSC = 0.55;
  const NPART = {
    body:     { ox: 130 * NSC, oy: 178 * NSC },
    sack_arm: { ox: 24 * NSC,  oy: 440 * NSC, px: 222 * NSC, py: 558 * NSC },
    arm_r:    { ox: 532 * NSC, oy: 500 * NSC, px: 548 * NSC, py: 552 * NSC },
    foot_l:   { ox: 196 * NSC, oy: 760 * NSC, px: 278 * NSC, py: 774 * NSC },
    foot_r:   { ox: 404 * NSC, oy: 754 * NSC, px: 466 * NSC, py: 768 * NSC },
    pompom:   { ox: 64 * NSC,  oy: 334 * NSC, px: 144 * NSC, py: 354 * NSC }
  };

  /* Draw live articulated Naiwa-Santa (480x560) with independent stepping feet, swinging arms,
     bouncing gift sack, jiggling hat pompom, squash-and-stretch body & animated blinking eyes! */
  function drawSantaActorFrame(ctx, opts) {
    opts = opts || {};
    const W = 480, H = 560;
    const mode = opts.mode || 'idle'; // 'walk' | 'carry' | 'idle' | 'jump'
    const phase = opts.phase || 0;
    const time = opts.time || 0;
    const facing = opts.facing || -1; // -1 = default (facing left/front), +1 = flipped facing right
    const jumpT = clamp(opts.jumpT || 0, 0, 1);
    const happy = jumpT > 0.05 || !!opts.happy;
    const imgs = NAIWA.imgs;

    ctx.clearRect(0, 0, W, H);
    if (!imgs.santa_body || !imgs.santa_body.complete || !imgs.santa_body.naturalWidth) {
      // Fallback before image decode completes
      ctx.drawImage(makeLegacySantaCanvas(mode === 'carry'), 10, 0, 460, 560);
      return;
    }

    const isMoving = mode === 'walk' || mode === 'carry';
    const stride = isMoving ? Math.sin(phase) : 0;
    const strideC = isMoving ? Math.cos(phase) : 0;
    const jumpArc = Math.sin(jumpT * Math.PI);
    const stepBounce = isMoving ? Math.abs(Math.sin(phase)) * 16 : Math.sin(time * 2.6) * 4;
    const bodyLift = stepBounce + jumpArc * 42;

    // 3D-like squash & stretch + bouncy waddle tilt
    const sqY = 1 + (isMoving ? (Math.abs(stride) - 0.5) * 0.07 : Math.sin(time * 2.6) * 0.022) + (jumpArc * 0.12 - (jumpT > 0.8 ? (1 - jumpT) * 0.42 : 0));
    const sqX = 1 / Math.sqrt(Math.max(0.85, sqY));
    const waddle = isMoving ? stride * 0.095 : (happy ? Math.sin(time * 14) * 0.08 : Math.sin(time * 1.9) * 0.025);

    // 1. Dynamic ground contact shadow (shrinks & softens as Naiwa steps/jumps!)
    const shScale = clamp(1 - bodyLift / 150, 0.48, 1.08);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${(0.42 * shScale).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 514, 132 * shScale, 19 * shScale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Anchor character around feet baseline in 480x560 canvas (leaves headroom even at peak jump!)
    const drawScale = 1.12;
    const refCx = 350 * NSC, refFootY = 826 * NSC;

    ctx.save();
    ctx.translate(W * 0.5, 508 - bodyLift);
    if (facing > 0) ctx.scale(-1, 1);
    ctx.scale(drawScale * sqX, drawScale * sqY);
    ctx.rotate(waddle);
    ctx.translate(-refCx, -refFootY);

    // Helper to draw a limb rotated around its exact anatomical pivot
    const drawPart = (img, meta, dx, dy, rot, sx, sy) => {
      if (!img || !img.naturalWidth) return;
      ctx.save();
      ctx.translate(meta.px + (dx || 0), meta.py + (dy || 0));
      if (rot) ctx.rotate(rot);
      if (sx || sy) ctx.scale(sx || 1, sy || 1);
      ctx.drawImage(img, meta.ox - meta.px, meta.oy - meta.py);
      ctx.restore();
    };

    // ---- 2. INDEPENDENT STEPPING FEET (drawn behind torso hem so legs genuinely walk!) ----
    const lLift = isMoving ? Math.max(0, stride) * 26 : (jumpArc * 20);
    const rLift = isMoving ? Math.max(0, -stride) * 26 : (jumpArc * 16);
    const lShiftX = isMoving ? -stride * 22 : (jumpArc * -10);
    const rShiftX = isMoving ? stride * 22 : (jumpArc * 10);
    const lRot = isMoving ? stride * 0.34 : (jumpArc * 0.38);
    const rRot = isMoving ? -stride * 0.34 : (-jumpArc * 0.38);

    // Back foot first, front foot second for 3D depth
    if (stride >= 0) {
      drawPart(imgs.santa_foot_r, NPART.foot_r, rShiftX, -rLift, rRot);
      drawPart(imgs.santa_foot_l, NPART.foot_l, lShiftX, -lLift, lRot);
    } else {
      drawPart(imgs.santa_foot_l, NPART.foot_l, lShiftX, -lLift, lRot);
      drawPart(imgs.santa_foot_r, NPART.foot_r, rShiftX, -rLift, rRot);
    }

    // ---- 3. LEFT ARM + RED GIFT SACK (swings & bounces independently at left shoulder!) ----
    const sackRot = mode === 'carry' ? (-0.18 + stride * 0.14)
      : (isMoving ? (-stride * 0.24) : (happy ? -0.28 + Math.sin(time * 12) * 0.18 : Math.sin(time * 2.2) * 0.05));
    const sackDy = isMoving ? -Math.abs(strideC) * 8 : -jumpArc * 12;
    drawPart(imgs.santa_sack_arm, NPART.sack_arm, mode === 'carry' ? 10 : 0, sackDy, sackRot);

    // ---- 4. MAIN PLUSH NAIWA BODY + HEAD + HAT ----
    ctx.drawImage(imgs.santa_body, NPART.body.ox, NPART.body.oy);

    // ---- 5. ANIMATED EYE BLINKS & HAPPY SPARKLE CHEEKS (over exact 3D eye coordinates!) ----
    const blinkCycle = time % 3.8;
    const isBlink = !happy && blinkCycle > 3.64;
    if (happy || isBlink) {
      const eyes = [[292 * NSC, 412 * NSC], [468 * NSC, 405 * NSC]];
      ctx.save();
      for (const [ex, ey] of eyes) {
        // Soft warm yellow eyelid matching Naiwa's plush skin
        const eg = ctx.createRadialGradient(ex, ey - 4, 2, ex, ey, 26);
        eg.addColorStop(0, '#FFD44B'); eg.addColorStop(0.75, '#F2B926'); eg.addColorStop(1, '#DF9F18');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.ellipse(ex, ey, 24.5, 25.5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#6B3D08'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath();
        if (happy) {
          // Cute joyful ^ ^ curved laughing eyes!
          ctx.moveTo(ex - 14, ey + 5); ctx.quadraticCurveTo(ex, ey - 12, ex + 14, ey + 5);
        } else {
          // Gentle blink
          ctx.moveTo(ex - 14, ey + 2); ctx.quadraticCurveTo(ex, ey + 8, ex + 14, ey + 2);
        }
        ctx.stroke();
      }
      if (happy) {
        // Cute rosy excited cheeks
        for (const [cx0, cy0] of [[250 * NSC, 456 * NSC], [505 * NSC, 446 * NSC]]) {
          const ch = ctx.createRadialGradient(cx0, cy0, 1, cx0, cy0, 20);
          ch.addColorStop(0, 'rgba(255,105,95,.55)'); ch.addColorStop(1, 'rgba(255,105,95,0)');
          ctx.fillStyle = ch; ctx.beginPath(); ctx.arc(cx0, cy0, 20, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    // ---- 6. FLUFFY HAT POMPOM (secondary delayed spring swing!) ----
    const pomRot = isMoving ? Math.sin(phase - 0.85) * 0.42 : (happy ? Math.sin(time * 15) * 0.55 : Math.sin(time * 2.4 - 0.6) * 0.12);
    const pomDy = isMoving ? Math.cos(phase - 0.85) * 6 : -jumpArc * 10;
    drawPart(imgs.santa_pompom, NPART.pompom, 0, pomDy, pomRot);

    // ---- 7. CARRYING 3D GIFT BOX + INDEPENDENT ARTICULATED RIGHT ARM ----
    if (mode === 'carry') {
      // Draw a cute 3D gift box held snugly right in front of Naiwa's tummy, bobbing with steps!
      const gBox = makeGiftBoxCanvas(0);
      ctx.save();
      ctx.translate(310 * NSC, 608 * NSC + Math.sin(phase * 2) * 5);
      ctx.rotate(stride * 0.08);
      ctx.drawImage(gBox, -68, -64, 136, 128);
      ctx.restore();
      // Right arm reaches forward hugging the gift box!
      drawPart(imgs.santa_arm_r, NPART.arm_r, -16, -6, 0.58 + stride * 0.14);
    } else if (mode === 'idle' || happy) {
      // Right arm lifts high and waves cheerfully back and forth!
      const waveAngle = happy ? (-1.95 + Math.sin(time * 16) * 0.42) : (-1.42 + Math.sin(time * 6.8) * 0.34);
      drawPart(imgs.santa_arm_r, NPART.arm_r, -6, -12, waveAngle);
    } else {
      // Natural brisk walking arm swing opposite to right foot!
      const walkSwing = -stride * 0.46;
      drawPart(imgs.santa_arm_r, NPART.arm_r, 0, -Math.max(0, -stride) * 6, walkSwing);
    }

    ctx.restore();
  }

  /* ============================================================
   *  REALISTIC VICTORIAN LACQUERED SLEIGH + SEATED NAIWA-SANTA
   * ============================================================ */
  function roundRectFill(ctx, x, y, w, h, r) { rr(ctx, x, y, w, h, r || 3); ctx.fill(); }

  /* Draw live animated Naiwa-Santa sitting inside the sleigh cabin holding the reins! */
  function drawSeatedNaiwa(ctx, gaitPhase, runBlend) {
    const imgs = NAIWA.imgs;
    const bounce = Math.sin(gaitPhase * 2.0) * 6 * runBlend;
    const lean = Math.sin(gaitPhase) * 0.055 * runBlend;

    if (!imgs.santa_body || !imgs.santa_body.complete || !imgs.santa_body.naturalWidth) return;

    ctx.save();
    ctx.translate(1322, 336 + bounce);
    ctx.rotate(lean);
    const sc = 0.72;
    ctx.scale(sc, sc);
    ctx.translate(-350 * NSC, -650 * NSC);

    // Main seated Naiwa-Santa torso + cute face + red hat
    ctx.drawImage(imgs.santa_body, NPART.body.ox, NPART.body.oy);

    // Animated flapping hat pompom streaming in the wind while galloping!
    const pomRot = 0.25 * runBlend + Math.sin(gaitPhase * 2.0 - 0.8) * (0.28 * runBlend + 0.06);
    ctx.save();
    ctx.translate(NPART.pompom.px, NPART.pompom.py);
    ctx.rotate(pomRot);
    ctx.drawImage(imgs.santa_pompom, NPART.pompom.ox - NPART.pompom.px, NPART.pompom.oy - NPART.pompom.py);
    ctx.restore();
    ctx.restore();

    // Articulated plush red sleeve & cute yellow Naiwa paw reaching forward holding the reins at (1182, 272)!
    ctx.save();
    drapedSleeve(ctx, [[1284, 276 + bounce], [1238, 294 + bounce * 0.8], [1200, 276 + bounce * 0.5]], [38, 32, 26], '#E6463A', '#BD2820', '#7D1511', 'rgba(46,8,7,.78)');
    const FURT = ['#A69986', '#D5CBBB', '#F3EDE3', '#FFFFFF'];
    fluff(ctx, [[1208, 262 + bounce * 0.5], [1202, 276 + bounce * 0.5], [1198, 290 + bounce * 0.5]], 8.5, 24, FURT);
    // Cute chubby yellow Naiwa paw gripping the reins!
    ctx.translate(1182, 272 + bounce * 0.4);
    const pawG = ctx.createRadialGradient(-4, -5, 2, 0, 2, 20);
    pawG.addColorStop(0, '#FFE46B'); pawG.addColorStop(0.55, '#F5BE28'); pawG.addColorStop(1, '#C98A0C');
    ctx.fillStyle = pawG;
    ctx.beginPath(); ctx.ellipse(-2, 1, 18, 15, -0.18, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-14, 7, 9, 6.5, 0.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(130,78,8,.48)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
  }

  function drawSleighAndSanta(ctx, withSanta) {
    const rr2 = mulberry32(99);
    const goldG = ctx.createLinearGradient(1080, 440, 1770, 520);
    goldG.addColorStop(0, '#7D5B2B'); goldG.addColorStop(0.22, '#E5C382'); goldG.addColorStop(0.45, '#FAF0CE'); goldG.addColorStop(0.7, '#C99E57'); goldG.addColorStop(1, '#7A5728');

    // ---------- 1. Far runner & cross-brace (3/4 depth) ----------
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3A2814'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(1148, 496); ctx.bezierCurveTo(1320, 490, 1560, 496, 1732, 498); ctx.stroke();
    ctx.strokeStyle = '#8C6B39'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(1148, 496); ctx.bezierCurveTo(1320, 490, 1560, 496, 1732, 498); ctx.stroke();
    // Far side rail & dark velvet interior cabin
    const bed = ctx.createLinearGradient(0, 236, 0, 354);
    bed.addColorStop(0, '#180504'); bed.addColorStop(0.45, '#3E0F0C'); bed.addColorStop(1, '#581713');
    ctx.fillStyle = bed;
    ctx.beginPath();
    ctx.moveTo(1208, 286); ctx.bezierCurveTo(1320, 270, 1520, 272, 1624, 248);
    ctx.bezierCurveTo(1664, 238, 1690, 206, 1724, 206);
    ctx.lineTo(1716, 338); ctx.lineTo(1208, 346); ctx.closePath(); ctx.fill();
    // Far rim gold piping
    ctx.strokeStyle = 'rgba(210,168,94,.55)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(1208, 286); ctx.bezierCurveTo(1320, 270, 1520, 272, 1624, 248); ctx.stroke();
    // Quilted burgundy leather backrest bolster
    const bol = ctx.createLinearGradient(1666, 224, 1742, 296);
    bol.addColorStop(0, '#AE2E26'); bol.addColorStop(0.55, '#721714'); bol.addColorStop(1, '#400B09');
    ctx.fillStyle = bol; rr(ctx, 1666, 236, 66, 54, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(240,204,132,.52)'; ctx.lineWidth = 2; rr(ctx, 1672, 242, 54, 42, 14); ctx.stroke();
    ctx.restore();

    // ---------- 2. Near wrought-iron & burnished-brass swan-neck runners & stanchions ----------
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const strut = (x1, y1, x2, y2, bend) => {
      ctx.strokeStyle = '#1A0F08'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + bend, y1 + 36, x2 - bend, y2 - 36, x2, y2); ctx.stroke();
      ctx.strokeStyle = goldG; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + bend, y1 + 36, x2 - bend, y2 - 36, x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,225,.72)'; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.moveTo(x1 - 2, y1 + 4); ctx.bezierCurveTo(x1 + bend - 2, y1 + 36, x2 - bend - 2, y2 - 38, x2 - 1, y2); ctx.stroke();
    };
    strut(1270, 420, 1260, 504, 14);
    strut(1456, 420, 1458, 508, 8);
    strut(1636, 420, 1648, 510, -8);

    // Front brass singletree / trace-hook bracket bolted to front prow & runner (1156, 368)!
    ctx.strokeStyle = '#1E1109'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(1188, 368); ctx.lineTo(1152, 368); ctx.moveTo(1162, 368); ctx.quadraticCurveTo(1134, 420, 1112, 474); ctx.stroke();
    ctx.strokeStyle = goldG; ctx.lineWidth = 6.2;
    ctx.beginPath(); ctx.moveTo(1188, 368); ctx.lineTo(1152, 368); ctx.moveTo(1162, 368); ctx.quadraticCurveTo(1134, 420, 1112, 474); ctx.stroke();
    // Brass trace hitch ring at (1152, 368)
    ctx.strokeStyle = '#6A4718'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(1152, 368, 9, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#FAF0CE'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(1152, 368, 9, 0, TAU); ctx.stroke();

    const blade = (draw) => {
      ctx.beginPath();
      ctx.moveTo(1108, 512);
      ctx.bezierCurveTo(1054, 512, 1034, 466, 1068, 440);
      ctx.bezierCurveTo(1086, 426, 1112, 438, 1102, 460);
      draw();
      ctx.beginPath();
      ctx.moveTo(1108, 512);
      ctx.bezierCurveTo(1290, 505, 1560, 512, 1738, 515);
      ctx.bezierCurveTo(1774, 516, 1792, 490, 1774, 460);
      draw();
    };
    blade(() => { ctx.strokeStyle = '#190F09'; ctx.lineWidth = 21; ctx.stroke(); });
    blade(() => { ctx.strokeStyle = goldG; ctx.lineWidth = 12.5; ctx.stroke(); });
    blade(() => { ctx.strokeStyle = 'rgba(255,250,234,.82)'; ctx.lineWidth = 2.8; ctx.translate(-1, -3.5); ctx.stroke(); ctx.translate(1, 3.5); });
    ctx.restore();

    // ---------- 3. Detailed Brass Carriage Lantern at rear ----------
    ctx.save();
    ctx.strokeStyle = '#24140B'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1736, 198); ctx.bezierCurveTo(1776, 176, 1784, 144, 1768, 128); ctx.stroke();
    ctx.strokeStyle = '#D5AC62'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(1738, 195); ctx.bezierCurveTo(1776, 174, 1784, 144, 1768, 128); ctx.stroke();
    const lx = 1768, ly = 148;
    // Warm candlelight spill
    const lHalo = ctx.createRadialGradient(lx, ly + 22, 4, lx, ly + 22, 62);
    lHalo.addColorStop(0, 'rgba(255,216,136,.52)'); lHalo.addColorStop(0.45, 'rgba(255,180,84,.18)'); lHalo.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = lHalo; ctx.beginPath(); ctx.arc(lx, ly + 22, 62, 0, TAU); ctx.fill();
    // Tapered glass chamber
    const lg = ctx.createLinearGradient(lx, ly + 8, lx, ly + 40);
    lg.addColorStop(0, '#FFF7DD'); lg.addColorStop(0.5, '#FFD37A'); lg.addColorStop(1, '#E89B3E');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(lx - 13, ly + 8); ctx.lineTo(lx + 13, ly + 8); ctx.lineTo(lx + 10, ly + 38); ctx.lineTo(lx - 10, ly + 38); ctx.closePath(); ctx.fill();
    // Little inner flame
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(lx, ly + 22, 3.2, 6.5, 0, 0, TAU); ctx.fill();
    // Brass cupola roof, base & mullions
    ctx.fillStyle = '#2B190E';
    ctx.beginPath(); ctx.moveTo(lx - 16, ly + 8); ctx.quadraticCurveTo(lx, ly - 5, lx + 16, ly + 8); ctx.closePath(); ctx.fill();
    rr(ctx, lx - 14, ly + 38, 28, 7, 3); ctx.fill();
    ctx.strokeStyle = '#331E10'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(lx, ly + 8); ctx.lineTo(lx, ly + 38); ctx.moveTo(lx - 13, ly + 8); ctx.lineTo(lx - 10, ly + 38); ctx.moveTo(lx + 13, ly + 8); ctx.lineTo(lx + 10, ly + 38); ctx.stroke();
    ctx.strokeStyle = '#E0B86A'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(lx, ly - 2, 4.5, 0, TAU); ctx.stroke();
    ctx.restore();

    // ---------- 4. Front Brass Scroll Dashboard (also rein hitch when Santa dismounts!) ----------
    ctx.save(); ctx.lineCap = 'round';
    const scroll = () => { ctx.beginPath(); ctx.moveTo(1222, 282); ctx.bezierCurveTo(1148, 268, 1138, 204, 1184, 192); ctx.bezierCurveTo(1218, 184, 1238, 214, 1214, 232); ctx.bezierCurveTo(1198, 242, 1180, 228, 1188, 212); };
    ctx.strokeStyle = '#201109'; ctx.lineWidth = 15; scroll(); ctx.stroke();
    ctx.strokeStyle = goldG; ctx.lineWidth = 9.5; scroll(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,232,.78)'; ctx.lineWidth = 2.4; ctx.save(); ctx.translate(-1.2, -2.5); scroll(); ctx.stroke(); ctx.restore();
    ctx.restore();

    // ---------- 5. Tufted Velvet Seat Cushion ----------
    ctx.save();
    const cush = ctx.createLinearGradient(0, 314, 0, 352); cush.addColorStop(0, '#B2332A'); cush.addColorStop(1, '#631411');
    ctx.fillStyle = cush; rr(ctx, 1204, 314, 138, 36, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(246,212,142,.72)'; ctx.lineWidth = 2.4; rr(ctx, 1209, 319, 128, 26, 8); ctx.stroke();
    ctx.fillStyle = '#EBC170'; [[1242, 332], [1276, 332], [1310, 332]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3.8, 0, TAU); ctx.fill(); });
    ctx.restore();

    // ---------- 6. Seated Santa (drawn live inside drawCaravanFrame so Naiwa-Santa bobs & pompom jiggles!) ----------
    if (withSanta === 'legacy') {
      ctx.save();
      // Boot & trouser resting inside footwell
      ctx.fillStyle = '#4B110E'; rr(ctx, 1238, 344, 88, 44, 16); ctx.fill();

      // Plush crimson velvet coat torso
      const coat = ctx.createLinearGradient(1254, 234, 1418, 404);
      coat.addColorStop(0, '#DF5342'); coat.addColorStop(0.35, '#C0362B'); coat.addColorStop(0.72, '#92221B'); coat.addColorStop(1, '#5F120F');
      ctx.beginPath();
      ctx.moveTo(1296, 242);
      ctx.bezierCurveTo(1318, 226, 1364, 228, 1396, 254);
      ctx.bezierCurveTo(1430, 282, 1442, 340, 1422, 376);
      ctx.bezierCurveTo(1404, 396, 1356, 402, 1306, 396);
      ctx.bezierCurveTo(1272, 390, 1256, 356, 1260, 318);
      ctx.bezierCurveTo(1264, 282, 1278, 256, 1296, 242);
      ctx.closePath(); ctx.fillStyle = coat; ctx.fill();
      ctx.strokeStyle = 'rgba(44,8,7,.76)'; ctx.lineWidth = 2.8; ctx.stroke();

      // Coat folds
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(72,12,10,.38)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(1332, 318); ctx.quadraticCurveTo(1344, 348, 1334, 388); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1386, 296); ctx.quadraticCurveTo(1408, 326, 1394, 374); ctx.stroke();
      ctx.restore();

      // Belt + antique brass buckle
      ctx.fillStyle = '#24150F';
      ctx.beginPath(); ctx.moveTo(1258, 332); ctx.quadraticCurveTo(1342, 352, 1428, 330); ctx.lineTo(1432, 356); ctx.quadraticCurveTo(1342, 378, 1260, 358); ctx.closePath(); ctx.fill();
      const bk = ctx.createLinearGradient(1320, 338, 1360, 376); bk.addColorStop(0, '#FFF1C8'); bk.addColorStop(0.5, '#DDA952'); bk.addColorStop(1, '#8D5F24');
      ctx.fillStyle = '#361E07'; rr(ctx, 1318, 338, 42, 38, 7); ctx.fill();
      ctx.fillStyle = bk; rr(ctx, 1320, 340, 38, 34, 6); ctx.fill();
      ctx.fillStyle = '#24150F'; rr(ctx, 1329, 349, 20, 16, 3); ctx.fill();

      // Fur trims on coat
      const FURT = ['#A69986', '#D5CBBB', '#F3EDE3', '#FFFFFF'];
      fluff(ctx, [[1298, 256], [1288, 322], [1278, 382]], 10, 22, FURT);
      fluff(ctx, [[1288, 248], [1322, 244], [1352, 240]], 11, 23, FURT);

      // Draped arm reaching forward holding the driving reins cleanly at (1182, 272)
      drapedSleeve(ctx, [[1334, 274], [1274, 306], [1206, 276]], [46, 38, 31], '#DF5542', '#B93429', '#7B1A16', 'rgba(46,8,7,.84)');
      fluff(ctx, [[1214, 260], [1206, 276], [1200, 292]], 9.5, 24, FURT);
      // Realistic leather gloved hand gripping reins clearly at (1182, 272)
      ctx.save(); ctx.translate(1184, 272);
      const glv = ctx.createLinearGradient(-24, -18, 16, 20); glv.addColorStop(0, '#6B4834'); glv.addColorStop(0.5, '#382218'); glv.addColorStop(1, '#180E0A');
      ctx.fillStyle = glv;
      ctx.beginPath(); ctx.ellipse(-4, 2, 21, 16, -0.20, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-18, 10, 11, 7.5, 0.25, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,228,196,.38)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(-2, -12, 10, -1); ctx.stroke();
      ctx.restore();

      // Head
      paintSantaHead(ctx, 1296, 184, 33);
      ctx.restore();
    }

    // ---------- 7. Main Lacquered Mahogany-Crimson Coach Side Panel (overlapping lower Santa for real depth!) ----------
    const bodyPath = () => {
      ctx.beginPath(); ctx.moveTo(1224, 304);
      ctx.bezierCurveTo(1316, 294, 1500, 296, 1606, 270);
      ctx.bezierCurveTo(1650, 259, 1668, 224, 1704, 208);
      ctx.bezierCurveTo(1738, 194, 1760, 214, 1750, 244);
      ctx.bezierCurveTo(1742, 268, 1718, 282, 1704, 286);
      ctx.lineTo(1698, 394);
      ctx.bezierCurveTo(1696, 415, 1682, 424, 1660, 424);
      ctx.lineTo(1250, 424);
      ctx.bezierCurveTo(1206, 424, 1180, 394, 1180, 354);
      ctx.bezierCurveTo(1180, 328, 1196, 312, 1224, 304);
      ctx.closePath();
    };
    ctx.save();
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.58)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 14; bodyPath(); ctx.fillStyle = '#330807'; ctx.fill(); ctx.restore();
    bodyPath();
    const lac = ctx.createLinearGradient(1200, 196, 1500, 438);
    lac.addColorStop(0, '#851A16'); lac.addColorStop(0.24, '#C23529'); lac.addColorStop(0.48, '#9A231C'); lac.addColorStop(0.80, '#6E1411'); lac.addColorStop(1, '#4A0C0B');
    ctx.fillStyle = lac; ctx.fill();

    ctx.save(); bodyPath(); ctx.clip();
    // Recessed carved coach panel inset
    ctx.fillStyle = 'rgba(42,6,6,.28)';
    rr(ctx, 1236, 326, 436, 76, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(232,190,110,.36)'; ctx.lineWidth = 2.2;
    rr(ctx, 1238, 328, 432, 72, 16); ctx.stroke();

    // Glossy coach lacquer moonlight highlight
    let sw = ctx.createLinearGradient(0, 294, 0, 356); sw.addColorStop(0, 'rgba(255,212,178,.40)'); sw.addColorStop(0.45, 'rgba(255,176,136,.12)'); sw.addColorStop(1, 'rgba(255,160,120,0)');
    ctx.fillStyle = sw; ctx.fillRect(1160, 292, 620, 70);
    // Warm lantern glow spill onto rear scroll
    sw = ctx.createRadialGradient(1740, 218, 6, 1732, 234, 96); sw.addColorStop(0, 'rgba(255,222,162,.52)'); sw.addColorStop(0.55, 'rgba(255,190,120,.14)'); sw.addColorStop(1, 'rgba(255,170,100,0)');
    ctx.fillStyle = sw; ctx.fillRect(1620, 160, 170, 150);
    // Deep lower curvature occlusion
    let shd = ctx.createLinearGradient(0, 366, 0, 430); shd.addColorStop(0, 'rgba(28,4,4,0)'); shd.addColorStop(1, 'rgba(22,3,3,.64)');
    ctx.fillStyle = shd; ctx.fillRect(1160, 364, 600, 74);
    // Subtle wood/lacquer grain sheen
    for (let i = 0; i < 16; i++) {
      const gy = 308 + rr2() * 110, gx = 1220 + rr2() * 380;
      ctx.strokeStyle = i % 2 ? 'rgba(255,198,166,.07)' : 'rgba(38,6,4,.15)'; ctx.lineWidth = 2 + rr2() * 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 70, gy - 3 + rr2() * 6, gx + 150 + rr2() * 60, gy - 2); ctx.stroke();
    }
    ctx.restore();

    // ---------- 8. Burnished Gold-Leaf Trim, Scrollwork & Brass Rivets ----------
    const goldLine = (drawPath, w) => {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.save(); ctx.translate(1.5, 3); drawPath(); ctx.strokeStyle = '#382007'; ctx.lineWidth = w + 2; ctx.stroke(); ctx.restore();
      drawPath(); ctx.strokeStyle = '#D2A152'; ctx.lineWidth = w; ctx.stroke();
      ctx.save(); ctx.translate(-1, -1.4); drawPath(); ctx.strokeStyle = '#FCEEBF'; ctx.lineWidth = w * 0.42; ctx.stroke(); ctx.restore();
      ctx.restore();
    };
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1234, 306); ctx.bezierCurveTo(1320, 296, 1500, 298, 1606, 272); ctx.bezierCurveTo(1650, 261, 1668, 226, 1704, 211); ctx.bezierCurveTo(1734, 199, 1754, 215, 1746, 241); }, 6.2);
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1188, 352); ctx.bezierCurveTo(1190, 392, 1214, 420, 1252, 420); ctx.lineTo(1658, 420); ctx.bezierCurveTo(1680, 420, 1692, 412, 1696, 396); }, 5.0);
    // Victorian scrollwork
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1262, 386); ctx.bezierCurveTo(1300, 344, 1362, 352, 1354, 384); ctx.bezierCurveTo(1348, 404, 1308, 398, 1316, 374); ctx.bezierCurveTo(1330, 342, 1408, 336, 1466, 366); }, 4.0);
    goldLine(() => { ctx.beginPath(); ctx.moveTo(1466, 366); ctx.bezierCurveTo(1498, 336, 1562, 336, 1590, 360); ctx.bezierCurveTo(1614, 384, 1580, 404, 1562, 388); ctx.bezierCurveTo(1544, 362, 1600, 340, 1654, 374); }, 4.0);
    // Embossed 8-point brass medallion
    ctx.save(); ctx.translate(1446, 364);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * TAU / 8);
      const len = i % 2 === 0 ? 20 : 11;
      const lg2 = ctx.createLinearGradient(0, 0, 0, -len); lg2.addColorStop(0, '#FCEEBF'); lg2.addColorStop(1, '#AE7C34');
      ctx.fillStyle = lg2; ctx.beginPath(); ctx.moveTo(-3.2, 0); ctx.lineTo(0, -len); ctx.lineTo(3.2, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const mg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7); mg.addColorStop(0, '#FFF5D0'); mg.addColorStop(1, '#A6732C');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* ============================================================
   *  PHYSICALLY ATTACHED HARNESS PULLING TRACES & DRIVING REINS
   *  Uses the EXACT animated anchor coordinates from each reindeer!
   * ============================================================ */
  function drawHarnessAndReins(ctx, anchors, withSanta, gaitPhase, runBlend) {
    // anchors order: [rearDeer (idx 0), midDeer (idx 1), leadDeer/Rudolph (idx 2)]
    const sleighTraceHook = [1152, 368];
    const reinTarget = withSanta !== false ? [1180, 272] : [1196, 220]; // Santa's gloved hand OR looped on brass dash scroll
    const bounce = Math.sin(gaitPhase * 2.0) * 5.5 * runBlend;

    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    const leatherRope = (p0, c1, c2, p1, w, col, hiAlpha, withBells) => {
      // Soft drop shadow
      ctx.strokeStyle = 'rgba(20,10,5,.48)'; ctx.lineWidth = w + 2.6;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1] + 2.5); ctx.bezierCurveTo(c1[0], c1[1] + 2.5, c2[0], c2[1] + 2.5, p1[0], p1[1] + 2.5); ctx.stroke();
      // Main leather strap
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]); ctx.stroke();
      // Top sheen
      ctx.strokeStyle = 'rgba(255,222,174,' + hiAlpha + ')'; ctx.lineWidth = Math.max(1.1, w * 0.28);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - 1.0); ctx.bezierCurveTo(c1[0], c1[1] - 1.0, c2[0], c2[1] - 1.0, p1[0], p1[1] - 1.0); ctx.stroke();
      if (withBells) {
        for (const t of [0.35, 0.68]) {
          const mt = 1 - t;
          const bx = mt * mt * mt * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p1[0];
          const by = mt * mt * mt * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p1[1];
          const gg = ctx.createRadialGradient(bx - 1.5, by + 4.5, 0.6, bx, by + 6.5, 5.4);
          gg.addColorStop(0, '#FFF2C8'); gg.addColorStop(0.55, '#E4B458'); gg.addColorStop(1, '#84571E');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, by + 6.5, 4.8, 0, TAU); ctx.fill();
        }
      }
    };

    // ---- 1. PULLING TRACES (牵引绳): Sleigh Front Brass Hitch -> Rear Deer Flank -> Collar -> Mid Deer Flank -> Collar -> Lead Deer Flank -> Collar ----
    const segs = [
      [sleighTraceHook, anchors[0].flank, 14, true],
      [anchors[0].flank, anchors[0].collar, 4, false],
      [anchors[0].collar, anchors[1].flank, 12, true],
      [anchors[1].flank, anchors[1].collar, 4, false],
      [anchors[1].collar, anchors[2].flank, 12, true],
      [anchors[2].flank, anchors[2].collar, 4, false]
    ];
    for (const [a, b, sag, bells] of segs) {
      const mx1 = lerp(a[0], b[0], 0.33), my1 = lerp(a[1], b[1], 0.33) + sag + bounce * 0.45;
      const mx2 = lerp(a[0], b[0], 0.67), my2 = lerp(a[1], b[1], 0.67) + sag + bounce * 0.45;
      leatherRope(a, [mx1, my1], [mx2, my2], b, 5.2, '#6A2319', 0.36, bells);
    }
    // Brass snap clasps right at each collar & flank ring
    for (const an of anchors) {
      for (const pt of [an.collar, an.flank]) {
        ctx.fillStyle = '#F6D78F';
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 4.2, 0, TAU); ctx.fill();
      }
    }

    // ---- 2. DRIVING REINS (缰绳): Each Deer's Bridle Bit Ring -> Its Saddle Brass Terret -> Santa's Gloved Hand! ----
    for (let i = 0; i < anchors.length; i++) {
      const an = anchors[i];
      const bit = an.bit, ter = an.terret;
      // Bit ring to saddle terret ring (clean cheek-to-saddle arc)
      const c1 = [lerp(bit[0], ter[0], 0.38), lerp(bit[1], ter[1], 0.38) + 18 + bounce * 0.3];
      const c2 = [lerp(bit[0], ter[0], 0.72), lerp(bit[1], ter[1], 0.72) + 8 + bounce * 0.3];
      leatherRope(bit, c1, c2, ter, 3.0, '#9B5F32', 0.46, false);

      // Saddle terret ring sweeping cleanly back into Santa's hands (or dashboard scroll)
      const sag = (i === 0 ? 22 : i === 1 ? 34 : 46) + bounce * (0.5 + i * 0.2);
      const r1 = [lerp(ter[0], reinTarget[0], 0.36), lerp(ter[1], reinTarget[1], 0.36) + sag];
      const r2 = [lerp(ter[0], reinTarget[0], 0.72), lerp(ter[1], reinTarget[1], 0.72) + sag * 0.85];
      leatherRope(ter, r1, r2, reinTarget, 3.2, i === 2 ? '#B06E3A' : '#8F562C', 0.44, false);
    }

    // Small brass rein-ring gleam at Santa's hand/hitch
    ctx.fillStyle = '#F4D288';
    ctx.beginPath(); ctx.arc(reinTarget[0], reinTarget[1], 3.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* Split sleigh into back cabin layer + front near-wall layer so live animated Naiwa-Santa sits realistically INSIDE! */
  let sleighBackCache = null, sleighFrontCache = null, sleighCacheFull = null, sleighCacheEmpty = null;
  function buildSleighLayers() {
    if (sleighBackCache && sleighFrontCache) return;
    // Empty sleigh full render cached once
    sleighCacheEmpty = document.createElement('canvas'); sleighCacheEmpty.width = CW; sleighCacheEmpty.height = CH;
    drawSleighAndSanta(sleighCacheEmpty.getContext('2d'), false);
    sleighBackCache = sleighCacheEmpty;
    // Near side panel clip overlay (so Naiwa-Santa sits cleanly INSIDE the sleigh wall!)
    sleighFrontCache = document.createElement('canvas'); sleighFrontCache.width = CW; sleighFrontCache.height = CH;
    const fc = sleighFrontCache.getContext('2d');
    fc.save();
    fc.beginPath();
    fc.moveTo(1180, 304); fc.lineTo(1760, 270); fc.lineTo(1760, 540); fc.lineTo(1140, 540); fc.closePath();
    fc.clip();
    fc.drawImage(sleighCacheEmpty, 0, 0);
    fc.restore();
  }

  /* Draw one live frame of the animated reindeer caravan + physically attached harness + Naiwa-Santa in sleigh */
  function drawCaravanFrame(ctx, opts) {
    opts = opts || {};
    const withSanta = opts.withSanta !== false;
    const gait = opts.gaitPhase || 0;
    const runBlend = opts.runBlend == null ? 1 : clamp(opts.runBlend, 0, 1);

    ctx.clearRect(0, 0, CW, CH);
    sparkle(ctx, 948, 126, 8, '#FFE7B0', 0.65);
    sparkle(ctx, 1424, 92, 7, '#FFE7B0', 0.55);
    sparkle(ctx, 694, 86, 6, '#FFE7B0', 0.50);

    // Draw reindeer team (rear -> middle -> lead Rudolph) with staggered natural gallop phases!
    const aRear = drawReindeer(ctx, 882, 334, 0.83, { far: true, seed: 3, gaitPhase: gait + 2.35, runBlend });
    const aMid  = drawReindeer(ctx, 608, 322, 0.89, { seed: 2, gaitPhase: gait + 1.15, runBlend });
    const aLead = drawReindeer(ctx, 316, 308, 0.96, { lead: true, seed: 1, gaitPhase: gait, runBlend });

    // Composite Victorian sleigh with live bobbing Naiwa-Santa seated INSIDE the cabin!
    buildSleighLayers();
    ctx.drawImage(sleighBackCache, 0, 0);
    if (withSanta) {
      drawSeatedNaiwa(ctx, gait, runBlend);
      ctx.drawImage(sleighFrontCache, 0, 0);
    }

    // Draw live harness traces & driving reins strictly locked onto the reindeer's bridle & collar anchors!
    drawHarnessAndReins(ctx, [aRear, aMid, aLead], withSanta, gait, runBlend);
  }

  /* Static fallback canvas (used for initial creation & QA art sheets) */
  function makeCaravanCanvas(withSanta, opts) {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    drawCaravanFrame(c.getContext('2d'), Object.assign({ withSanta, gaitPhase: 0.75, runBlend: 1 }, opts || {}));
    return c;
  }

  /* ============================================================
   *  REALISTIC 3D-SHADED GIFT BOXES (tactile paper, pinched satin bow, gift tag)
   * ============================================================ */
  const BOX_THEMES = [
    { name: 'crimson', b1: '#D84A3C', b2: '#891E19', b3: '#4E0E0C', l1: '#EB6A58', l2: '#A82A24', r1: '#F7D996', r2: '#B9883E', rhi: '#FFF7DE', acc: '#FFEAB8' },
    { name: 'emerald', b1: '#288C61', b2: '#0F402C', b3: '#072217', l1: '#3FA97C', l2: '#16583E', r1: '#F6E4BE', r2: '#B59868', rhi: '#FFF9E8', acc: '#FFEAB8' },
    { name: 'royal',   b1: '#3B69D6', b2: '#162B72', b3: '#0A1642', l1: '#5984EA', l2: '#1C3A92', r1: '#F7D996', r2: '#B9883E', rhi: '#FFF7DE', acc: '#FFF0C8' },
    { name: 'plum',    b1: '#9549B0', b2: '#48195D', b3: '#260B35', l1: '#B165CC', l2: '#62247E', r1: '#FCC5D8', r2: '#C4869B', rhi: '#FFF0F5', acc: '#FFE0EC' },
    { name: 'rose',    b1: '#C53966', b2: '#681535', b3: '#3A0A1D', l1: '#DF5580', l2: '#861F46', r1: '#F8E6C4', r2: '#BC9F76', rhi: '#FFF9EC', acc: '#FFE9C8' }
  ];

  /* Realistic pinched satin bow (layered curved silk petals + swallowtail tails + pleated knot + gift tag) */
  function paintRealisticBow(ctx, cx, cy, scale, T, withTag) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // 1. Graceful S-curved notched swallowtail ribbon ends draping downward
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.scale(dir, 1);
      // Drop shadow onto lid/body
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      ctx.beginPath();
      ctx.moveTo(4, 6); ctx.bezierCurveTo(22, 16, 40, 32, 54, 48);
      ctx.lineTo(41, 46); ctx.lineTo(34, 57);
      ctx.bezierCurveTo(24, 40, 14, 24, 2, 14); ctx.closePath(); ctx.fill();

      const tg = ctx.createLinearGradient(4, 0, 50, 46);
      tg.addColorStop(0, T.rhi); tg.addColorStop(0.45, T.r1); tg.addColorStop(1, T.r2);
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(4, 0); ctx.bezierCurveTo(22, 10, 40, 26, 52, 42);
      ctx.lineTo(40, 40); ctx.lineTo(33, 50);
      ctx.bezierCurveTo(23, 34, 14, 18, 2, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(8, 5); ctx.quadraticCurveTo(26, 16, 42, 34); ctx.stroke();
      ctx.restore();
    }

    // 2. Pinched sculpted satin loop helper (pinches into center knot, billows softly outward)
    const satinPetal = (dir, rx, ry, liftY, tilt, isBack) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(tilt);
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.bezierCurveTo(rx * 0.42, -ry * 1.18 + liftY, rx * 1.05, -ry * 0.92 + liftY, rx, liftY * 0.35);
        ctx.bezierCurveTo(rx * 0.96, ry * 0.82 + liftY * 0.4, rx * 0.38, ry * 0.72, 4, 8);
        ctx.closePath();
      };
      // Shadow
      ctx.save(); ctx.translate(2, 5); ctx.fillStyle = 'rgba(0,0,0,.32)'; path(); ctx.fill(); ctx.restore();
      // Main satin ribbon body
      const pg = ctx.createLinearGradient(4, -ry + liftY, rx, ry * 0.6);
      if (isBack) {
        pg.addColorStop(0, T.r2); pg.addColorStop(0.5, T.r1); pg.addColorStop(1, T.r2);
      } else {
        pg.addColorStop(0, T.r1); pg.addColorStop(0.32, T.rhi); pg.addColorStop(0.68, T.r1); pg.addColorStop(1, T.r2);
      }
      ctx.fillStyle = pg; path(); ctx.fill();

      // Deep realistic underside fold shadow (inside the open loop mouth)
      ctx.save(); path(); ctx.clip();
      const foldG = ctx.createLinearGradient(rx * 0.15, liftY * 0.1, rx * 0.82, ry * 0.4);
      foldG.addColorStop(0, 'rgba(48,22,6,.56)'); foldG.addColorStop(0.55, 'rgba(62,30,10,.26)'); foldG.addColorStop(1, 'rgba(62,30,10,0)');
      ctx.fillStyle = foldG;
      ctx.beginPath();
      ctx.moveTo(10, 4);
      ctx.bezierCurveTo(rx * 0.34, -ry * 0.28 + liftY * 0.5, rx * 0.74, -ry * 0.08 + liftY * 0.4, rx * 0.82, ry * 0.22);
      ctx.bezierCurveTo(rx * 0.54, ry * 0.42, rx * 0.24, ry * 0.26, 10, 4);
      ctx.closePath(); ctx.fill();
      // Crisp satin ridge specular highlight along upper curve
      ctx.strokeStyle = 'rgba(255,255,255,.58)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(12, -4); ctx.bezierCurveTo(rx * 0.45, -ry * 0.88 + liftY, rx * 0.84, -ry * 0.68 + liftY, rx * 0.90, -ry * 0.12 + liftY * 0.4); ctx.stroke();
      // Pinch pleats entering the center knot
      ctx.strokeStyle = 'rgba(72,38,12,.38)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(6, 1); ctx.lineTo(20, -4); ctx.moveTo(6, 4); ctx.lineTo(22, 4); ctx.stroke();
      ctx.restore();
      ctx.restore();
    };

    // Back upper loops (smaller, tucked behind)
    satinPetal(-1, 44, 24, -14, -0.34, true);
    satinPetal(1, 44, 24, -14, -0.34, true);
    // Front lush primary satin loops
    satinPetal(-1, 56, 30, -8, -0.10, false);
    satinPetal(1, 56, 30, -8, -0.10, false);

    // 3. Pleated center ribbon knot
    ctx.fillStyle = 'rgba(0,0,0,.32)'; rr(ctx, -14, -10, 28, 25, 9); ctx.fill();
    const kg = ctx.createRadialGradient(-4, -8, 1, 0, 2, 18);
    kg.addColorStop(0, T.rhi); kg.addColorStop(0.52, T.r1); kg.addColorStop(1, T.r2);
    ctx.fillStyle = kg; rr(ctx, -14, -13, 28, 24, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.52)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-2, -3, 7.5, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();

    // 4. Optional charming cream & gold-rimmed gift tag hanging on twine
    if (withTag) {
      ctx.save();
      ctx.translate(22, 16); ctx.rotate(0.28);
      ctx.strokeStyle = 'rgba(246,220,164,.82)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.quadraticCurveTo(-4, -8, 0, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.32)'; rr(ctx, -6, 2, 26, 34, 4); ctx.fill();
      const tagG = ctx.createLinearGradient(-8, 0, 18, 34);
      tagG.addColorStop(0, '#FFF8EA'); tagG.addColorStop(1, '#E6D6B8');
      ctx.fillStyle = tagG; rr(ctx, -8, 0, 26, 34, 4); ctx.fill();
      ctx.strokeStyle = '#C6994B'; ctx.lineWidth = 1.4; rr(ctx, -5.5, 2.5, 21, 29, 2.5); ctx.stroke();
      ctx.fillStyle = '#8F6A2E'; ctx.beginPath(); ctx.arc(5, 6.5, 2.2, 0, TAU); ctx.fill();
      sparkle(ctx, 5, 19, 5.5, '#C89642', 0.85);
      ctx.restore();
    }
    ctx.restore();
  }

  function makeGiftBoxCanvas(themeIdx) {
    const T = BOX_THEMES[themeIdx % BOX_THEMES.length];
    const W = 256, H = 240;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const rr2 = mulberry32(17 + themeIdx * 7);

    // Subtle warm ambient aura so box reads cleanly against night sky
    const glow = x.createRadialGradient(128, 134, 10, 128, 134, 122);
    glow.addColorStop(0, 'rgba(255,236,196,.22)'); glow.addColorStop(0.55, 'rgba(255,216,154,.06)'); glow.addColorStop(1, 'rgba(255,216,154,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    // Soft grounded contact shadow
    x.save(); x.fillStyle = 'rgba(0,0,0,.48)'; x.filter = 'blur(5px)';
    x.beginPath(); x.ellipse(132, 224, 92, 11, 0, 0, TAU); x.fill(); x.restore();

    // ---- 3D-shaded Box Body (front face + subtle shaded right depth face) ----
    const bx = 32, by = 104, bw = 186, bh = 118;
    const bodyG = x.createLinearGradient(bx, by, bx + bw, by + bh);
    bodyG.addColorStop(0, T.b1); bodyG.addColorStop(0.58, T.b2); bodyG.addColorStop(1, T.b3);
    x.fillStyle = bodyG; rr(x, bx, by, bw, bh, 7); x.fill();

    x.save(); rr(x, bx, by, bw, bh, 7); x.clip();
    // Subtle 3/4 right-side depth bevel (gives genuine box volume!)
    x.fillStyle = 'rgba(0,0,0,.30)'; x.fillRect(bx + bw - 22, by, 22, bh);
    x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(bx + bw - 23, by, 1.8, bh);
    // Delicate tactile linen paper cross-weave + subtle foil star/snowflake pattern
    x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 1;
    for (let sx = bx - bh; sx < bx + bw; sx += 11) {
      x.beginPath(); x.moveTo(sx, by); x.lineTo(sx + bh, by + bh); x.stroke();
    }
    const pat = themeIdx % 3;
    for (let i = 0; i < 24; i++) {
      const px = bx + 10 + rr2() * (bw - 34), py = by + 12 + rr2() * (bh - 22);
      x.fillStyle = 'rgba(255,244,216,.18)';
      if (pat === 0) { x.beginPath(); x.arc(px, py, 1.3 + rr2() * 1.1, 0, TAU); x.fill(); }
      else if (pat === 1) { sparkle(x, px, py, 3.2 + rr2() * 2.2, 'rgba(255,242,210,.22)', 0.9); }
      else { x.save(); x.translate(px, py); x.rotate(0.78); x.fillRect(-3.2, -0.8, 6.4, 1.6); x.fillRect(-0.8, -3.2, 1.6, 6.4); x.restore(); }
    }
    // Crisp folded paper corner creases & diagonal satin sheen
    const sheen = x.createLinearGradient(bx, by + bh, bx + bw * 0.72, by + 24);
    sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.46, 'rgba(255,255,255,.09)'); sheen.addColorStop(0.56, 'rgba(255,255,255,.16)'); sheen.addColorStop(0.68, 'rgba(255,255,255,0)');
    x.fillStyle = sheen; x.fillRect(bx, by, bw, bh);
    const bot = x.createLinearGradient(0, by + bh - 20, 0, by + bh); bot.addColorStop(0, 'rgba(0,0,0,0)'); bot.addColorStop(1, 'rgba(0,0,0,.32)');
    x.fillStyle = bot; x.fillRect(bx, by + bh - 20, bw, 20);
    // Deep cast shadow directly under overhanging lid
    const lsh = x.createLinearGradient(0, by, 0, by + 16); lsh.addColorStop(0, 'rgba(0,0,0,.52)'); lsh.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = lsh; x.fillRect(bx, by, bw, 16);
    x.restore();

    // ---- Satin Cross Ribbons on Body ----
    const ribV = (x0, y0, w, h) => {
      const rg = x.createLinearGradient(x0, 0, x0 + w, 0);
      rg.addColorStop(0, T.r2); rg.addColorStop(0.22, T.r1); rg.addColorStop(0.42, T.rhi); rg.addColorStop(0.60, T.r1); rg.addColorStop(1, T.r2);
      x.fillStyle = 'rgba(0,0,0,.30)'; x.fillRect(x0 - 2.5, y0, w + 5, h);
      x.fillStyle = rg; x.fillRect(x0, y0, w, h);
      x.fillStyle = 'rgba(255,255,255,.30)'; x.fillRect(x0 + w * 0.36, y0, w * 0.10, h);
    };
    const ribH = (x0, y0, w, h) => {
      const rg = x.createLinearGradient(0, y0, 0, y0 + h);
      rg.addColorStop(0, T.r2); rg.addColorStop(0.24, T.r1); rg.addColorStop(0.45, T.rhi); rg.addColorStop(0.65, T.r1); rg.addColorStop(1, T.r2);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(x0, y0 - 2, w, h + 4);
      x.fillStyle = rg; x.fillRect(x0, y0, w, h);
      x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(x0 + w - 22, y0, 22, h); // side shadow continuity!
    };
    ribV(103, by, 34, bh);
    ribH(bx, 154, bw, 25);

    // ---- 3D Chamfered Lid (visible angled top surface + overhanging front rim + shaded right bevel) ----
    x.save();
    x.shadowColor = 'rgba(0,0,0,.44)'; x.shadowBlur = 9; x.shadowOffsetY = 5;
    // Slight perspective top-lid plane
    const topG = x.createLinearGradient(20, 56, 236, 74);
    topG.addColorStop(0, T.l1); topG.addColorStop(0.75, T.l2); topG.addColorStop(1, T.b2);
    x.fillStyle = topG;
    x.beginPath(); x.moveTo(32, 58); x.lineTo(224, 58); x.lineTo(234, 72); x.lineTo(22, 72); x.closePath(); x.fill();
    // Front rim of lid
    const lg = x.createLinearGradient(0, 70, 0, 108);
    lg.addColorStop(0, T.l1); lg.addColorStop(0.62, T.l2); lg.addColorStop(1, T.b2);
    x.fillStyle = lg; rr(x, 20, 68, 214, 38, 6); x.fill();
    x.restore();
    // Lid top specular lip & right side bevel
    x.fillStyle = 'rgba(255,255,255,.32)'; x.fillRect(24, 69, 186, 3);
    x.fillStyle = 'rgba(0,0,0,.28)'; rr(x, 212, 68, 22, 38, 5); x.fill();
    // Vertical ribbon wrapping cleanly over lid top & front!
    x.fillStyle = T.r1;
    x.beginPath(); x.moveTo(106, 58); x.lineTo(138, 58); x.lineTo(137, 69); x.lineTo(103, 69); x.closePath(); x.fill();
    ribV(103, 68, 34, 38);
    // Subtle gold rim trim
    x.strokeStyle = 'rgba(255,242,208,.42)'; x.lineWidth = 1.6; rr(x, 21, 69, 212, 36, 5.5); x.stroke();

    // ---- Realistic Pinched Satin Bow + Gift Tag ----
    paintRealisticBow(x, 120, 56, 0.98, T, true);

    // Subtle delicate glints
    sparkle(x, 214, 42, 9, T.acc, 0.85);
    sparkle(x, 38, 56, 7, T.acc, 0.72);
    return c;
  }

  /* cargo anchors (art px in the 1800×640 caravan canvas) */
  const CARGO = [
    { x: 1488, y: 214, rot: -0.04, size: 0.60 },
    { x: 1594, y: 210, rot: 0.03, size: 0.60 },
    { x: 1696, y: 218, rot: -0.03, size: 0.58 },
    { x: 1542, y: 128, rot: 0.05, size: 0.56 },
    { x: 1646, y: 120, rot: -0.045, size: 0.56 }
  ];
  const ART = { W: CW, H: CH, planeW: 7.2, planeH: 7.2 * CH / CW };

  /* ============================================================
   *  FULL-BODY REALISTIC SANTA ACTOR (460×640)
   * ============================================================ */
  function glove(ctx, cx, cy, rot, scale, open, flip) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(flip ? -scale : scale, scale);
    const ol = '#170C09';
    const warm = (x, y, rx, ry) => {
      const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.45, 1, x, y, Math.max(rx, ry) * 1.2);
      g.addColorStop(0, '#7F5A3E'); g.addColorStop(0.5, '#482E20'); g.addColorStop(1, '#1A0F0B');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
    };
    const finger = (x0, y0, x1, y1, w) => {
      ctx.lineCap = 'round'; ctx.strokeStyle = ol; ctx.lineWidth = w + 4.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const g = ctx.createLinearGradient(x0 - w * 0.4, y0 - w * 0.4, x0 + w * 0.4, y0 + w * 0.4);
      g.addColorStop(0, '#7E593E'); g.addColorStop(0.55, '#462D20'); g.addColorStop(1, '#1D110D');
      ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    };
    if (open) {
      for (const f of [[-18, -10, -24, -36], [-6, -13, -9, -46], [6, -13, 5, -47], [17, -9, 17, -36]]) finger(f[0], f[1], f[2], f[3], 10.5);
      finger(-17, 6, -34, -9, 11.5);
      ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(0, 4, 25, 24, 0, 0, TAU); ctx.fill();
      warm(0, 3, 22.5, 21.5);
      ctx.strokeStyle = 'rgba(255,224,188,.30)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-2, -1, 14, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    } else {
      ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(0, 0, 25, 22, 0, 0, TAU); ctx.fill();
      warm(0, 0, 22.5, 19.5);
      for (const [ry, x0, x1] of [[-9, -11, 15], [0, -14, 18], [9, -10, 15]]) {
        ctx.lineCap = 'round'; ctx.strokeStyle = ol; ctx.lineWidth = 12.5;
        ctx.beginPath(); ctx.moveTo(x0, ry); ctx.quadraticCurveTo((x0 + x1) / 2, ry - 2, x1, ry + 1); ctx.stroke();
        ctx.strokeStyle = '#5D3F2B'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x0, ry); ctx.quadraticCurveTo((x0 + x1) / 2, ry - 2, x1, ry + 1); ctx.stroke();
      }
      finger(-7, -13, 12, -12, 11.5);
    }
    ctx.restore();
  }

  /* Realistic curved leather riding boot with instep arch, heel, brass buckle & subtle snow-dusted sole */
  function bootShape(ctx, cx, topY, W, H, dir) {
    ctx.save(); ctx.translate(cx, 0); if (dir > 0) ctx.scale(-1, 1);
    const x0 = -W * 0.40, x1 = W * 0.46, toe = W * 0.56, base = topY + H;
    const sil = () => {
      ctx.beginPath();
      ctx.moveTo(x0, topY + 4);
      ctx.lineTo(x1, topY + 4);
      ctx.bezierCurveTo(x1 + 6, topY + H * 0.44, x1 + 4, base - 16, x1 - 4, base - 4);
      // Distinct riding-boot heel + arch + sole
      ctx.lineTo(x1 - 4, base);
      ctx.lineTo(x1 - 28, base);
      ctx.lineTo(x1 - 32, base - 5);
      ctx.quadraticCurveTo(x0 - toe * 0.25, base - 5, x0 - toe * 0.45, base);
      ctx.lineTo(x0 - toe * 0.86, base);
      ctx.bezierCurveTo(x0 - toe - 4, base - 3, x0 - toe - 6, base - 26, x0 - toe * 0.64, topY + H * 0.64);
      ctx.bezierCurveTo(x0 - toe * 0.24, topY + H * 0.52, x0 - 4, topY + H * 0.52, x0, topY + H * 0.42);
      ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.52)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6; sil(); ctx.fillStyle = '#110A07'; ctx.fill(); ctx.restore();
    sil();
    const g = ctx.createLinearGradient(x0 - toe * 0.5, topY, x1 + 10, base);
    g.addColorStop(0, '#5A3C2A'); g.addColorStop(0.35, '#362218'); g.addColorStop(0.72, '#1E120D'); g.addColorStop(1, '#0C0705');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); sil(); ctx.clip();
    // Leather sheen & toe highlight
    const s = ctx.createLinearGradient(x0, topY, x1, topY + H * 0.62); s.addColorStop(0, 'rgba(255,224,192,.32)'); s.addColorStop(0.5, 'rgba(255,205,166,.06)'); s.addColorStop(1, 'rgba(255,200,160,0)');
    ctx.fillStyle = s; ctx.fillRect(x0 - 10, topY, W + 16, H);
    const tg = ctx.createRadialGradient(x0 - toe * 0.68, topY + H * 0.66, 2, x0 - toe * 0.62, topY + H * 0.72, toe * 0.58);
    tg.addColorStop(0, 'rgba(255,234,208,.48)'); tg.addColorStop(0.55, 'rgba(255,212,172,.10)'); tg.addColorStop(1, 'rgba(255,200,160,0)');
    ctx.fillStyle = tg; ctx.fillRect(x0 - toe - 12, topY + H * 0.42, toe + 24, H * 0.66);
    // Subtle snow frost along sole edge
    ctx.strokeStyle = 'rgba(235,244,255,.32)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x0 - toe * 0.9, base - 2); ctx.lineTo(x1 - 4, base - 2); ctx.stroke();
    ctx.restore();
    // Rolled leather cuff + brass buckle
    const cw = x1 - x0 + 14;
    const cg = ctx.createLinearGradient(0, topY - 8, 0, topY + 14); cg.addColorStop(0, '#6B4935'); cg.addColorStop(0.5, '#39241A'); cg.addColorStop(1, '#190E0A');
    ctx.fillStyle = cg; rr(ctx, x0 - 7, topY - 8, cw, 20, 9); ctx.fill();
    ctx.fillStyle = '#2A1808'; rr(ctx, x1 - 21, topY - 2, 17, 15, 4); ctx.fill();
    const bg = ctx.createLinearGradient(0, topY - 2, 0, topY + 13); bg.addColorStop(0, '#FFF1C6'); bg.addColorStop(0.5, '#DEAE58'); bg.addColorStop(1, '#8E5F24');
    ctx.fillStyle = bg; rr(ctx, x1 - 19, topY, 13, 11, 3); ctx.fill();
    ctx.fillStyle = '#2A1808'; rr(ctx, x1 - 15.5, topY + 3, 5.5, 5, 1.2); ctx.fill();
    ctx.restore();
  }

  function makeLegacySantaCanvas(carrying) {
    const W = 460, H = 640;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const F = ['#A59885', '#D6CCBC', '#F4EEE4', '#FFFFFF'];
    const out = 'rgba(46,9,8,.86)';

    // ================= 1. Ground contact shadow, legs & tailored riding boots =================
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.filter = 'blur(8px)';
    ctx.beginPath(); ctx.ellipse(234, 616, 126, 16, 0, 0, TAU); ctx.fill(); ctx.restore();

    if (carrying) {
      drapedSleeve(ctx, [[196, 488], [176, 554]], [76, 58], '#BF382B', '#871E19', '#5A110F', out);
      drapedSleeve(ctx, [[274, 488], [296, 554]], [76, 58], '#AD2F25', '#781915', '#500F0D', out);
      bootShape(ctx, 170, 544, 88, 68, -1);
      bootShape(ctx, 298, 548, 86, 64, -1);
    } else {
      drapedSleeve(ctx, [[194, 488], [188, 552]], [76, 58], '#C23A2D', '#8C201A', '#5D120F', out);
      drapedSleeve(ctx, [[276, 488], [284, 552]], [76, 58], '#AE3026', '#7A1A16', '#520F0D', out);
      bootShape(ctx, 182, 544, 88, 68, -1);
      bootShape(ctx, 288, 544, 88, 68, 1); // natural outward-angled standing stance!
    }

    // ================= 2. Tailored Plush Crimson Velvet Coat =================
    const coat = () => {
      ctx.beginPath();
      ctx.moveTo(164, 276);
      ctx.bezierCurveTo(132, 282, 118, 326, 110, 372);
      ctx.bezierCurveTo(96, 414, 94, 464, 114, 490);
      ctx.bezierCurveTo(136, 510, 192, 512, 232, 509);
      ctx.bezierCurveTo(282, 512, 336, 510, 358, 488);
      ctx.bezierCurveTo(380, 462, 378, 414, 364, 374);
      ctx.bezierCurveTo(356, 326, 342, 284, 306, 274);
      ctx.bezierCurveTo(268, 260, 200, 262, 164, 276);
      ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.52)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 14; coat(); ctx.fillStyle = '#420B09'; ctx.fill(); ctx.restore();
    coat();
    const cg = ctx.createLinearGradient(112, 270, 360, 510);
    cg.addColorStop(0, '#E35B47'); cg.addColorStop(0.28, '#C83E31'); cg.addColorStop(0.58, '#A62B22'); cg.addColorStop(0.84, '#7E1A16'); cg.addColorStop(1, '#58100E');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = out; ctx.lineWidth = 3.0; ctx.stroke();

    ctx.save(); coat(); ctx.clip();
    const hs = ctx.createLinearGradient(104, 288, 224, 420); hs.addColorStop(0, 'rgba(255,210,176,.42)'); hs.addColorStop(0.55, 'rgba(255,186,150,.08)'); hs.addColorStop(1, 'rgba(255,170,130,0)');
    ctx.fillStyle = hs; ctx.fillRect(88, 260, 200, 260);
    const cs = ctx.createLinearGradient(250, 300, 384, 500); cs.addColorStop(0, 'rgba(42,6,6,0)'); cs.addColorStop(0.6, 'rgba(42,6,6,.36)'); cs.addColorStop(1, 'rgba(30,3,3,.62)');
    ctx.fillStyle = cs; ctx.fillRect(240, 270, 150, 260);
    const cb = ctx.createLinearGradient(0, 444, 0, 514); cb.addColorStop(0, 'rgba(30,3,3,0)'); cb.addColorStop(1, 'rgba(26,3,3,.52)');
    ctx.fillStyle = cb; ctx.fillRect(88, 442, 310, 76);
    // Natural draped coat pleats
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(76,12,10,.42)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(278, 298); ctx.quadraticCurveTo(312, 356, 314, 420); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(328, 342); ctx.quadraticCurveTo(346, 394, 340, 462); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(132, 356); ctx.quadraticCurveTo(124, 410, 138, 462); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,204,170,.24)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(258, 322); ctx.quadraticCurveTo(290, 368, 290, 420); ctx.stroke();
    ctx.restore();

    // Front fur placket + distressed leather belt & antique brass buckle
    fluff(ctx, [[194, 286], [182, 356], [172, 426], [166, 500]], 11.5, 71, F);
    ctx.save();
    const belt = () => { ctx.beginPath(); ctx.moveTo(104, 430); ctx.quadraticCurveTo(226, 462, 368, 426); ctx.lineTo(370, 456); ctx.quadraticCurveTo(226, 492, 102, 458); ctx.closePath(); };
    belt(); ctx.fillStyle = '#22130E'; ctx.fill(); ctx.strokeStyle = out; ctx.lineWidth = 2.6; ctx.stroke();
    const bs = ctx.createLinearGradient(0, 430, 0, 472); bs.addColorStop(0, 'rgba(255,220,176,.26)'); bs.addColorStop(0.45, 'rgba(255,210,160,.04)'); bs.addColorStop(1, 'rgba(0,0,0,.34)');
    belt(); ctx.fillStyle = bs; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,160,.36)'; ctx.lineWidth = 2.0; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(108, 436); ctx.quadraticCurveTo(226, 467, 364, 432); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    ctx.save();
    const bk = ctx.createLinearGradient(0, 418, 0, 478); bk.addColorStop(0, '#FFF2C8'); bk.addColorStop(0.42, '#E4B560'); bk.addColorStop(0.76, '#BC8538'); bk.addColorStop(1, '#845820');
    ctx.fillStyle = 'rgba(36,16,6,.54)'; rr(ctx, 193, 426, 62, 56, 13); ctx.fill();
    ctx.fillStyle = '#361E07'; rr(ctx, 189, 420, 62, 56, 13); ctx.fill();
    ctx.fillStyle = bk; rr(ctx, 192, 423, 56, 50, 10); ctx.fill();
    ctx.fillStyle = '#26140E'; rr(ctx, 203, 435, 34, 26, 5); ctx.fill();
    ctx.fillStyle = bk; rr(ctx, 234, 442, 24, 8, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.52)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(200, 428); ctx.quadraticCurveTo(217, 425, 236, 430); ctx.stroke();
    ctx.restore();

    // ================= 3. Natural Draped Arms (ZERO circular elbow joints!) =================
    if (carrying) {
      // Draw the realistic 3D gift box right in Santa's arms (fully framed inside canvas)
      const gBox = makeGiftBoxCanvas(0);
      ctx.drawImage(gBox, 36, 332, 174, 163);
      // Right arm cradling left side of gift
      drapedSleeve(ctx, [[164, 294], [112, 348], [74, 416]], [48, 42, 34], '#E25B47', '#BC362A', '#7E1B17', out);
      fluff(ctx, [[86, 400], [76, 420]], 10.5, 72, F);
      glove(ctx, 72, 442, 0.36, 0.92, false, true);
      // Left arm supporting gift from below-right
      drapedSleeve(ctx, [[308, 294], [322, 384], [212, 460]], [48, 42, 34], '#CD4636', '#A72E24', '#741815', out);
      fluff(ctx, [[226, 452], [210, 462]], 10.5, 73, F);
      glove(ctx, 190, 470, -0.40, 0.90, false, false);
    } else {
      // Natural lifted waving arm (viewer left)
      drapedSleeve(ctx, [[162, 294], [106, 332], [86, 248]], [48, 41, 34], '#E25B47', '#BC362A', '#7E1B17', out);
      fluff(ctx, [[90, 260], [84, 242]], 10.5, 72, F);
      glove(ctx, 76, 212, -0.18, 0.92, true, false);
      // Natural resting arm near belt (viewer right)
      drapedSleeve(ctx, [[306, 296], [344, 376], [298, 404]], [48, 41, 34], '#CD4636', '#A72E24', '#741815', out);
      fluff(ctx, [[304, 400], [294, 404]], 10.5, 73, F);
      glove(ctx, 274, 410, 1.18, 0.90, false, false);
    }

    // Lush hem & collar fur trims
    fluff(ctx, [[110, 502], [168, 512], [232, 514], [298, 512], [358, 500]], 14.5, 74, F);
    fluff(ctx, [[154, 288], [192, 300], [234, 304], [276, 298], [310, 286]], 13.5, 75, F);

    // ================= 4. Head (grounded smoothly into collar) =================
    ctx.save(); ctx.fillStyle = 'rgba(38,8,8,.30)'; ctx.beginPath(); ctx.ellipse(226, 292, 68, 18, 0, 0, TAU); ctx.fill(); ctx.restore();
    paintSantaHead(ctx, 228, 184, 43);
    return c;
  }

  function makeSantaCanvas(carrying) {
    const c = document.createElement('canvas'); c.width = 480; c.height = 560;
    drawSantaActorFrame(c.getContext('2d'), { mode: carrying ? 'carry' : 'idle', phase: 0.7, time: 0.6 });
    return c;
  }

  window.StarrySanta = {
    makeCaravanCanvas, drawCaravanFrame, makeGiftBoxCanvas, makeSantaCanvas, drawSantaActorFrame, onNaiwaReady,
    BOX_THEMES, CARGO, ART, _drawReindeer: drawReindeer, _rr: rr
  };
})();
