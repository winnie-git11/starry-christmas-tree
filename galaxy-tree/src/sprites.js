/* ============================================================
 *  Starry Christmas · sprites.js
 *  Procedural glow / star / ray / snowflake textures
 * ============================================================ */
(function () {
  'use strict';

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }

  function makeRadial(size, stops) {
    const c = canvas(size), x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return c;
  }

  /* 5-point faceted golden star on black (for additive blending) */
  function makeStarCanvas(S) {
    S = S || 512;
    const c = canvas(S), x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    x.translate(S / 2, S / 2);
    const k = S / 512;
    x.save(); x.globalCompositeOperation = 'lighter';
    // soft aura
    let g0 = x.createRadialGradient(0, 0, 4 * k, 0, 0, 210 * k);
    g0.addColorStop(0, 'rgba(255,240,205,.95)'); g0.addColorStop(0.22, 'rgba(255,214,130,.55)'); g0.addColorStop(0.55, 'rgba(255,180,90,.16)'); g0.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g0; x.beginPath(); x.arc(0, 0, 210 * k, 0, 6.2832); x.fill();
    // diffraction rays (long horizontal / vertical, short diagonals)
    const ray = (ang, len, wd, a) => {
      x.save(); x.rotate(ang);
      const g = x.createLinearGradient(0, 0, len * k, 0);
      g.addColorStop(0, 'rgba(255,246,224,' + a + ')'); g.addColorStop(0.4, 'rgba(255,224,160,' + a * 0.45 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * k, -wd * k); x.lineTo(len * k, wd * k); x.closePath(); x.fill();
      x.restore();
    };
    ray(0, 250, 7, 0.95); ray(Math.PI, 250, 7, 0.95); ray(Math.PI / 2, 250, 7, 0.95); ray(-Math.PI / 2, 250, 7, 0.95);
    ray(Math.PI / 4, 150, 5, 0.7); ray(3 * Math.PI / 4, 150, 5, 0.7); ray(-Math.PI / 4, 150, 5, 0.7); ray(-3 * Math.PI / 4, 150, 5, 0.7);
    x.restore();

    // 5-point star, 10 facets
    const R = 176 * k, r = 78 * k;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? R : r;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const lightCols = ['#FFFFFF', '#FFF8E4', '#FFF1CE', '#FFE7B4', '#FFDC9A'];
    const darkCols = ['#FFE2A4', '#FBD28A', '#F4C374', '#EDB463', '#E6A554'];
    for (let i = 0; i < 10; i++) {
      const a = pts[i], b = pts[(i + 1) % 10];
      x.beginPath(); x.moveTo(0, 0); x.lineTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.closePath();
      if (i % 2 === 0) {
        const g = x.createLinearGradient(a[0] * 0.5, a[1] * 0.5, 0, 0);
        g.addColorStop(0, darkCols[i / 2]); g.addColorStop(0.55, lightCols[(i / 2 + 2) % 5]); g.addColorStop(1, '#FFFFFF');
        x.fillStyle = g;
      } else {
        const g = x.createLinearGradient(b[0] * 0.5, b[1] * 0.5, 0, 0);
        g.addColorStop(0, lightCols[(i + 1) / 2 % 5]); g.addColorStop(0.5, darkCols[(i + 1) / 2 % 5]); g.addColorStop(1, '#FFF4D8');
        x.fillStyle = g;
      }
      x.fill();
    }
    // facet edges
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.4 * k;
    for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
    // rim
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 10; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath();
    x.strokeStyle = 'rgba(255,252,240,.95)'; x.lineWidth = 5 * k; x.lineJoin = 'round'; x.stroke();
    // hot core
    const core = x.createRadialGradient(0, 0, 0, 0, 0, 78 * k);
    core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.35, 'rgba(255,248,228,.9)'); core.addColorStop(1, 'rgba(255,238,200,0)');
    x.fillStyle = core; x.beginPath(); x.arc(0, 0, 78 * k, 0, 6.2832); x.fill();
    // sparkle glints
    [[-96, -84, 12], [118, -66, 9], [92, 96, 10], [-122, 74, 8]].forEach(([px, py, pr]) => {
      x.save(); x.translate(px * k, py * k); x.fillStyle = 'rgba(255,250,235,.9)';
      x.beginPath(); x.moveTo(0, -pr * k); x.quadraticCurveTo(pr * 0.12 * k, -pr * 0.12 * k, pr * k, 0); x.quadraticCurveTo(pr * 0.12 * k, pr * 0.12 * k, 0, pr * k); x.quadraticCurveTo(-pr * 0.12 * k, pr * 0.12 * k, -pr * k, 0); x.quadraticCurveTo(-pr * 0.12 * k, -pr * 0.12 * k, 0, -pr * k); x.fill();
      x.restore();
    });
    return c;
  }

  /* radial thin-ray burst (rotating halo behind star) */
  function makeRaysCanvas(S) {
    S = S || 512;
    const c = canvas(S), x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    x.translate(S / 2, S / 2); x.globalCompositeOperation = 'lighter';
    const k = S / 512;
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI * 2 / 20 + (i % 2) * 0.06;
      const len = (i % 2 === 0 ? 236 : 150) * k, wd = (i % 2 === 0 ? 4.2 : 3.0) * k;
      x.save(); x.rotate(a);
      const g = x.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, 'rgba(255,240,205,.85)'); g.addColorStop(0.35, 'rgba(255,214,140,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(len, -wd); x.lineTo(len, wd); x.closePath(); x.fill();
      x.restore();
    }
    const g2 = x.createRadialGradient(0, 0, 0, 0, 0, 120 * k);
    g2.addColorStop(0, 'rgba(255,246,224,.85)'); g2.addColorStop(0.45, 'rgba(255,214,140,.32)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g2; x.beginPath(); x.arc(0, 0, 120 * k, 0, 6.2832); x.fill();
    return c;
  }

  /* 6-arm snow crystal on transparent (white) */
  function makeFlakeCanvas(S) {
    S = S || 128;
    const c = canvas(S), x = c.getContext('2d');
    x.translate(S / 2, S / 2);
    x.strokeStyle = '#FFFFFF'; x.lineCap = 'round'; x.lineJoin = 'round';
    const k = S / 128;
    x.shadowColor = 'rgba(255,255,255,.9)'; x.shadowBlur = 6 * k;
    x.lineWidth = 4.4 * k;
    for (let i = 0; i < 6; i++) {
      x.save(); x.rotate(i * Math.PI / 3);
      x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -50 * k); x.stroke();
      x.lineWidth = 3.4 * k;
      [[-20, 14], [-34, 12]].forEach(([yy, ll]) => {
        x.beginPath(); x.moveTo(0, yy * k); x.lineTo(-ll * k, (yy - ll * 0.9) * k); x.moveTo(0, yy * k); x.lineTo(ll * k, (yy - ll * 0.9) * k); x.stroke();
      });
      x.lineWidth = 4.4 * k;
      x.restore();
    }
    x.beginPath(); x.arc(0, 0, 8 * k, 0, 6.2832); x.fillStyle = '#FFFFFF'; x.fill();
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

  window.StarrySprites = { makeRadial, makeStarCanvas, makeRaysCanvas, makeFlakeCanvas, makeDotCanvas };
})();
