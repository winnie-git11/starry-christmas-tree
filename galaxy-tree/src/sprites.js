/* ============================================================
 *  Starry Christmas · sprites.js
 *  Procedural topper lamp / ray / realistic dendritic snowflake atlas textures
 * ============================================================ */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }

  function makeRadial(size, stops) {
    const c = canvas(size), x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return c;
  }

  /* Refined 8-point Nordic Crystal Snowflake & Warm Filigree Lantern Finial (transparent bg, restrained warm glow) */
  function makeTopperCanvas(S) {
    S = S || 512;
    const c = canvas(S), x = c.getContext('2d');
    const k = S / 512;
    x.translate(S / 2, S * 0.48);

    // 1. Soft, restrained warm candlelight halo behind the crystal filigree (never blinding)
    const aura = x.createRadialGradient(0, 0, 8 * k, 0, 0, 175 * k);
    aura.addColorStop(0, 'rgba(255,226,162,.42)');
    aura.addColorStop(0.32, 'rgba(244,190,104,.18)');
    aura.addColorStop(0.68, 'rgba(210,148,72,.05)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = aura;
    x.beginPath(); x.arc(0, 0, 175 * k, 0, TAU); x.fill();

    // 2. Tapered antique-brass mounting spire / finial base sitting cleanly on the tree tip
    x.save();
    const baseG = x.createLinearGradient(-18 * k, 96 * k, 18 * k, 206 * k);
    baseG.addColorStop(0, '#D9AF62'); baseG.addColorStop(0.42, '#9A6F2E'); baseG.addColorStop(1, '#583B14');
    x.fillStyle = baseG;
    x.beginPath();
    x.moveTo(-12 * k, 92 * k);
    x.bezierCurveTo(-18 * k, 128 * k, -26 * k, 162 * k, -16 * k, 198 * k);
    x.quadraticCurveTo(0, 208 * k, 16 * k, 198 * k);
    x.bezierCurveTo(26 * k, 162 * k, 18 * k, 128 * k, 12 * k, 92 * k);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,232,182,.55)'; x.lineWidth = 2.2 * k; x.stroke();
    // small ornamental collar rings on base
    for (const ry of [104, 144, 184]) {
      const rw = ry === 144 ? 19 : 15;
      const rg = x.createLinearGradient(-rw * k, 0, rw * k, 0);
      rg.addColorStop(0, '#6B481A'); rg.addColorStop(0.35, '#F6DA9C'); rg.addColorStop(0.7, '#C59245'); rg.addColorStop(1, '#5C3D14');
      x.fillStyle = rg;
      x.beginPath(); x.ellipse(0, ry * k, rw * k, 5.2 * k, 0, 0, TAU); x.fill();
    }
    x.restore();

    // 3. Delicate outer filigree golden ring linking the 8 crystal arms
    x.save();
    x.strokeStyle = 'rgba(232,188,108,.72)'; x.lineWidth = 3.2 * k;
    x.beginPath(); x.arc(0, 0, 92 * k, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,238,196,.48)'; x.lineWidth = 1.6 * k;
    x.beginPath(); x.arc(0, 0, 84 * k, 0, TAU); x.stroke();
    // 8 tiny decorative gold pearls along the filigree ring
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4;
      const px = Math.cos(a) * 92 * k, py = Math.sin(a) * 92 * k;
      const pg = x.createRadialGradient(px - 2 * k, py - 2 * k, 0.5, px, py, 6.5 * k);
      pg.addColorStop(0, '#FFF5D8'); pg.addColorStop(0.55, '#DCAA52'); pg.addColorStop(1, '#7A521C');
      x.fillStyle = pg; x.beginPath(); x.arc(px, py, 5.5 * k, 0, TAU); x.fill();
    }
    x.restore();

    // 4. Faceted 8-point Crystal Snowflake Filigree Arms (4 long cardinal + 4 refined diagonal)
    const drawCrystalArm = (ang, len, halfW, withBarbs) => {
      x.save(); x.rotate(ang);
      const midY = -len * 0.42;
      // left facet (bright champagne crystal)
      const gL = x.createLinearGradient(-halfW, 0, 0, -len);
      gL.addColorStop(0, '#FFF5D6'); gL.addColorStop(0.45, '#E9C379'); gL.addColorStop(1, '#FFF8E6');
      x.fillStyle = gL;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(-halfW, midY); x.lineTo(0, -len); x.closePath(); x.fill();
      // right facet (rich antique gold shadow)
      const gR = x.createLinearGradient(0, 0, halfW, -len);
      gR.addColorStop(0, '#B9873E'); gR.addColorStop(0.5, '#926324'); gR.addColorStop(1, '#DFB468');
      x.fillStyle = gR;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(halfW, midY); x.lineTo(0, -len); x.closePath(); x.fill();
      // delicate metallic bezel outline
      x.strokeStyle = 'rgba(255,244,214,.78)'; x.lineWidth = 1.9 * k; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(0, 0); x.lineTo(-halfW, midY); x.lineTo(0, -len); x.lineTo(halfW, midY); x.closePath(); x.stroke();
      // central ridge glint
      x.strokeStyle = 'rgba(255,252,242,.82)'; x.lineWidth = 1.5 * k;
      x.beginPath(); x.moveTo(0, -14 * k); x.lineTo(0, -len + 4 * k); x.stroke();

      // delicate crystalline snowflake side-barbs
      if (withBarbs) {
        const barbs = [[0.58, 30 * k, 5.2 * k], [0.76, 20 * k, 4.0 * k]];
        for (const [frac, blen, bw] of barbs) {
          const by = -len * frac;
          for (const sg of [-1, 1]) {
            x.save(); x.translate(0, by); x.rotate(sg * 0.68);
            const bg = x.createLinearGradient(0, 0, 0, -blen);
            bg.addColorStop(0, '#E4BA6C'); bg.addColorStop(1, '#FFF4D4');
            x.fillStyle = bg;
            x.beginPath(); x.moveTo(0, 0); x.lineTo(-bw * 0.6, -blen * 0.48); x.lineTo(0, -blen); x.lineTo(bw * 0.6, -blen * 0.48); x.closePath(); x.fill();
            x.restore();
          }
        }
      }
      // tiny diamond jewel tip
      const tipR = withBarbs ? 6.5 * k : 4.5 * k;
      x.fillStyle = '#FFF6DF';
      x.beginPath();
      x.moveTo(0, -len - tipR * 1.15); x.lineTo(tipR * 0.65, -len); x.lineTo(0, -len + tipR * 0.8); x.lineTo(-tipR * 0.65, -len);
      x.closePath(); x.fill();
      x.restore();
    };

    // diagonal arms first (behind cardinals)
    for (let i = 0; i < 4; i++) {
      drawCrystalArm(Math.PI / 4 + i * Math.PI / 2, 134 * k, 13.5 * k, true);
    }
    // 4 cardinal spires (top slightly taller like a cathedral finial)
    drawCrystalArm(0, 198 * k, 19 * k, true);
    drawCrystalArm(Math.PI / 2, 166 * k, 17 * k, true);
    drawCrystalArm(-Math.PI / 2, 166 * k, 17 * k, true);
    drawCrystalArm(Math.PI, 138 * k, 15 * k, false);

    // 5. Octagonal beveled warm-amber crystal lantern medallion in the center
    x.save();
    const octR = 46 * k;
    const octPath = (rad) => {
      x.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 8 + i * Math.PI / 4;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath();
    };
    // brass outer bezel
    octPath(octR + 5 * k);
    const bezG = x.createLinearGradient(-octR, -octR, octR, octR);
    bezG.addColorStop(0, '#FFF1C8'); bezG.addColorStop(0.5, '#C49040'); bezG.addColorStop(1, '#6D4918');
    x.fillStyle = bezG; x.fill();
    // warm translucent amber glass core (restrained, rich honey-gold, NOT pure white!)
    octPath(octR);
    const glassG = x.createRadialGradient(-6 * k, -8 * k, 4 * k, 0, 0, octR);
    glassG.addColorStop(0, '#FFF8E2');
    glassG.addColorStop(0.28, '#FCD78A');
    glassG.addColorStop(0.68, '#D7953B');
    glassG.addColorStop(1, '#7D4A16');
    x.fillStyle = glassG; x.fill();
    // internal glass facet lines
    x.strokeStyle = 'rgba(255,244,214,.42)'; x.lineWidth = 1.4 * k;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 8 + i * Math.PI / 4;
      x.beginPath(); x.moveTo(Math.cos(a) * 16 * k, Math.sin(a) * 16 * k); x.lineTo(Math.cos(a) * octR, Math.sin(a) * octR); x.stroke();
    }
    octPath(20 * k); x.stroke();
    // warm lantern filament bead at very center
    const fil = x.createRadialGradient(0, 0, 1 * k, 0, 0, 16 * k);
    fil.addColorStop(0, 'rgba(255,252,238,.96)');
    fil.addColorStop(0.45, 'rgba(255,224,154,.68)');
    fil.addColorStop(1, 'rgba(255,190,98,0)');
    x.fillStyle = fil; x.beginPath(); x.arc(0, 0, 16 * k, 0, TAU); x.fill();
    // crisp glass specular glint
    x.fillStyle = 'rgba(255,255,255,.72)';
    x.beginPath(); x.ellipse(-12 * k, -14 * k, 9 * k, 4.5 * k, -0.55, 0, TAU); x.fill();
    x.restore();

    return c;
  }

  /* Subtle slender starlight shimmer rays (for behind the crystal topper, gently restrained) */
  function makeRaysCanvas(S) {
    S = S || 512;
    const c = canvas(S), x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    x.translate(S / 2, S / 2); x.globalCompositeOperation = 'lighter';
    const k = S / 512;
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      const major = i % 2 === 0;
      const len = (major ? 228 : 138) * k, wd = (major ? 2.4 : 1.6) * k;
      x.save(); x.rotate(a);
      const g = x.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, major ? 'rgba(255,232,182,.55)' : 'rgba(255,222,162,.35)');
      g.addColorStop(0.38, 'rgba(244,194,116,.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(len, -wd); x.lineTo(len, wd); x.closePath(); x.fill();
      x.restore();
    }
    const g2 = x.createRadialGradient(0, 0, 0, 0, 0, 96 * k);
    g2.addColorStop(0, 'rgba(255,236,192,.46)'); g2.addColorStop(0.5, 'rgba(240,192,114,.14)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g2; x.beginPath(); x.arc(0, 0, 96 * k, 0, TAU); x.fill();
    return c;
  }

  /* Helper: draw one realistic 6-fold snow crystal into cell (cx, cy) of radius R */
  function drawCrystalCell(x, cx, cy, R, variant) {
    x.save();
    x.translate(cx, cy);
    x.lineCap = 'round';
    x.lineJoin = 'round';

    if (variant === 3) {
      // Soft photographic out-of-focus bokeh snow flurry (slight subtle organic softness)
      const g = x.createRadialGradient(0, 0, 0, 0, 0, R * 0.96);
      g.addColorStop(0, 'rgba(255,255,255,.88)');
      g.addColorStop(0.45, 'rgba(242,248,255,.58)');
      g.addColorStop(0.76, 'rgba(228,240,255,.18)');
      g.addColorStop(1, 'rgba(220,236,255,0)');
      x.fillStyle = g;
      x.beginPath(); x.arc(0, 0, R * 0.96, 0, TAU); x.fill();
      x.restore();
      return;
    }

    // Soft frost aura behind delicate crystal
    const halo = x.createRadialGradient(0, 0, 0, 0, 0, R * 0.92);
    halo.addColorStop(0, 'rgba(240,248,255,.32)');
    halo.addColorStop(0.5, 'rgba(225,240,255,.10)');
    halo.addColorStop(1, 'rgba(220,238,255,0)');
    x.fillStyle = halo;
    x.beginPath(); x.arc(0, 0, R * 0.92, 0, TAU); x.fill();

    // Translucent faceted hexagonal ice center
    const coreR = variant === 1 ? R * 0.36 : R * 0.16;
    const hexPath = (rad) => {
      x.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 3;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath();
    };
    hexPath(coreR);
    const cg = x.createRadialGradient(0, 0, 0, 0, 0, coreR);
    cg.addColorStop(0, 'rgba(255,255,255,.92)');
    cg.addColorStop(0.65, 'rgba(232,244,255,.52)');
    cg.addColorStop(1, 'rgba(210,232,255,.22)');
    x.fillStyle = cg; x.fill();
    x.strokeStyle = 'rgba(255,255,255,.78)';
    x.lineWidth = R * 0.028;
    x.stroke();

    if (variant === 1) {
      // Sectored hexagonal plate with internal crystal ribs and delicate lacy corners
      hexPath(coreR * 0.56);
      x.strokeStyle = 'rgba(255,255,255,.52)'; x.lineWidth = R * 0.022; x.stroke();
    }

    // 6-fold dendritic arms
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate(i * Math.PI / 3);

      // Tapered crystalline main stem
      const stemG = x.createLinearGradient(0, 0, 0, -R * 0.92);
      stemG.addColorStop(0, 'rgba(255,255,255,.96)');
      stemG.addColorStop(0.7, 'rgba(244,250,255,.86)');
      stemG.addColorStop(1, 'rgba(226,242,255,.55)');
      x.strokeStyle = stemG;
      x.lineWidth = R * (variant === 2 ? 0.036 : 0.044);
      x.beginPath(); x.moveTo(0, -coreR * 0.4); x.lineTo(0, -R * 0.88); x.stroke();

      if (variant === 0) {
        // Classic feathery stellar dendrite (primary + secondary micro-barbs)
        const branches = [
          [0.34, 0.34, 0.030, true],
          [0.54, 0.30, 0.027, true],
          [0.72, 0.20, 0.022, false],
          [0.83, 0.10, 0.018, false]
        ];
        for (const [fy, bl, bw, sub] of branches) {
          const y0 = -R * fy, len = R * bl;
          for (const sg of [-1, 1]) {
            const dx = sg * len * 0.866, dy = -len * 0.5;
            x.strokeStyle = 'rgba(248,252,255,.84)'; x.lineWidth = R * bw;
            x.beginPath(); x.moveTo(0, y0); x.lineTo(dx, y0 + dy); x.stroke();
            if (sub) {
              // tiny fernlike sub-twigs along each primary branch
              const mx = dx * 0.55, my = y0 + dy * 0.55;
              x.strokeStyle = 'rgba(240,248,255,.62)'; x.lineWidth = R * bw * 0.65;
              x.beginPath();
              x.moveTo(mx, my); x.lineTo(mx + sg * len * 0.24, my - len * 0.24);
              x.moveTo(mx, my); x.lineTo(mx, my - len * 0.28);
              x.stroke();
            }
          }
        }
      } else if (variant === 1) {
        // Sectored plate with faceted diamond shields at mid-arm & delicate forked tips
        x.fillStyle = 'rgba(242,250,255,.46)';
        x.strokeStyle = 'rgba(255,255,255,.82)'; x.lineWidth = R * 0.022;
        x.beginPath();
        x.moveTo(0, -R * 0.36); x.lineTo(-R * 0.14, -R * 0.54); x.lineTo(0, -R * 0.72); x.lineTo(R * 0.14, -R * 0.54);
        x.closePath(); x.fill(); x.stroke();
        for (const [fy, bl] of [[0.64, 0.22], [0.78, 0.14]]) {
          const y0 = -R * fy, len = R * bl;
          for (const sg of [-1, 1]) {
            x.beginPath(); x.moveTo(0, y0); x.lineTo(sg * len * 0.866, y0 - len * 0.5); x.stroke();
          }
        }
      } else {
        // Delicate slender star crystal with diamond rime tips
        for (const [fy, bl, bw] of [[0.32, 0.22, 0.022], [0.56, 0.28, 0.024], [0.76, 0.14, 0.018]]) {
          const y0 = -R * fy, len = R * bl;
          for (const sg of [-1, 1]) {
            x.strokeStyle = 'rgba(248,252,255,.86)'; x.lineWidth = R * bw;
            x.beginPath(); x.moveTo(0, y0); x.lineTo(sg * len * 0.866, y0 - len * 0.5); x.stroke();
          }
        }
        // tiny ice crystal tip diamond
        x.fillStyle = 'rgba(255,255,255,.9)';
        x.beginPath(); x.moveTo(0, -R * 0.94); x.lineTo(R * 0.055, -R * 0.84); x.lineTo(0, -R * 0.76); x.lineTo(-R * 0.055, -R * 0.84); x.closePath(); x.fill();
      }
      x.restore();
    }
    x.restore();
  }

  /* 2x2 realistic snow atlas (3 detailed dendritic crystal types + 1 soft bokeh flurry) */
  function makeSnowAtlasCanvas(S) {
    S = S || 512;
    const c = canvas(S), x = c.getContext('2d');
    const half = S / 2, rad = half * 0.44;
    drawCrystalCell(x, half * 0.5, half * 0.5, rad, 0);
    drawCrystalCell(x, half * 1.5, half * 0.5, rad, 1);
    drawCrystalCell(x, half * 0.5, half * 1.5, rad, 2);
    drawCrystalCell(x, half * 1.5, half * 1.5, rad, 3);
    return c;
  }

  /* single crystal fallback */
  function makeFlakeCanvas(S) {
    S = S || 128;
    const c = canvas(S), x = c.getContext('2d');
    drawCrystalCell(x, S / 2, S / 2, S * 0.44, 0);
    return c;
  }

  /* soft round dot */
  function makeDotCanvas(S, hard) {
    S = S || 64;
    const c = canvas(S), x = c.getContext('2d');
    const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    if (hard) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    return c;
  }

  window.StarrySprites = {
    makeRadial,
    makeTopperCanvas,
    makeStarCanvas: makeTopperCanvas,
    makeRaysCanvas,
    makeSnowAtlasCanvas,
    makeFlakeCanvas,
    makeDotCanvas
  };
})();
