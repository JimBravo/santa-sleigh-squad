/* Santa's Sleigh Squad - render.js
 * World, scenery, entities, particles and HUD drawing.
 */
const Render = (function () {
  'use strict';
  const W = 384, H = 216, GY = 182;
  const R = ART._internal.R;

  function rnd(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  const STARS = (function () {
    const r = rnd(20241225), a = [];
    for (let i = 0; i < 90; i++) a.push({ x: Math.floor(r() * W), y: Math.floor(r() * 136), s: r() < 0.22 ? 2 : 1, p: r() * 6.28, c: r() < 0.3 ? '#bfefff' : (r() < 0.3 ? '#ffd166' : '#fff6ea') });
    return a;
  })();
  const SNOW = (function () {
    const r = rnd(777), a = [];
    for (let i = 0; i < 54; i++) a.push({ x: r() * W, y: r() * H, v: 9 + r() * 20, w: 5 + r() * 10, s: r() < 0.3 ? 2 : 1, p: r() * 6.28 });
    return a;
  })();

  const THEME = {
    candy: { sky: ['#100b2e', '#1c1040', '#2d1754', '#4b2165', '#7a3175', '#b14a7a'], hillFar: '#5a337a', hillFarTop: '#e9c7e8', hillMid: '#3f2768', hillMidTop: '#c9bfe8', snow: ['#f6fbff', '#cfe4fa', '#9bb9e2', '#6f8fc3'], plat: '#b05a8e', platDark: '#6e2f60', gTop: '#f8fbff' },
    frost: { sky: ['#061226', '#0a1d3a', '#102f52', '#184866', '#236179', '#3a7c8d'], hillFar: '#1d4468', hillFarTop: '#bfe6ff', hillMid: '#16365a', hillMidTop: '#9fd4f5', snow: ['#f3fbff', '#c4e2fa', '#8fb7e0', '#5f88bc'], plat: '#4b8fc4', platDark: '#235a8e', gTop: '#f3fbff' },
    workshop: { sky: ['#130a2a', '#25113f', '#411a50', '#66264f', '#933a4d', '#c25b48'], hillFar: '#4f2850', hillFarTop: '#ffd3bd', hillMid: '#351b43', hillMidTop: '#c6a3c9', snow: ['#fbf7f4', '#dcdfec', '#a8b4d6', '#7a87b5'], plat: '#a44a3f', platDark: '#642a31', gTop: '#fff8f1' }
  };

  // ------------------------------------------------------------------ sky + scenery
  function drawHill(ctx, baseY, amp, freq, phase, col, top, camX, factor, step) {
    step = step || 8;
    for (let x = 0; x < W; x += step) {
      const wx = (x + camX * factor) * 0.01;
      const yy = baseY + Math.sin(wx * freq + phase) * amp + Math.sin(wx * freq * 2.3 + phase * 1.7) * amp * 0.35;
      const y = Math.round(yy / 2) * 2;
      R(ctx, x, y, step, H - y, col);
      R(ctx, x, y, step, 2, top);
    }
  }

  function pixelMoon(ctx, x, y, r, col, shade, crater) {
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.floor(Math.sqrt(r * r - dy * dy));
      R(ctx, Math.round(x - w), Math.round(y + dy), w * 2 + 1, 1, col);
      if (dy > r * 0.25) R(ctx, Math.round(x - w), Math.round(y + dy), Math.max(1, w * 0.6), 1, shade);
    }
    R(ctx, x - 6, y - 5, 5, 4, crater); R(ctx, x + 3, y + 2, 6, 5, crater); R(ctx, x - 3, y + 7, 3, 3, crater);
  }

  function drawSky(ctx, stage, camX, t) {
    const th = THEME[stage.theme];
    const bandH = 30;
    for (let i = 0; i < th.sky.length; i++) R(ctx, 0, i * bandH, W, bandH, th.sky[i]);
    R(ctx, 0, th.sky.length * bandH, W, H - th.sky.length * bandH, th.sky[th.sky.length - 1]);
    // twinkling stars
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const x = Math.round(((s.x - camX * 0.025) % W + W) % W);
      const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + s.p);
      if (tw < 0.35 && s.s === 1) continue;
      R(ctx, x, s.y, s.s, s.s, s.c);
      if (s.s === 2) { R(ctx, x - 1, s.y + 0, 3, 1, s.c); R(ctx, x, s.y - 1, 1, 3, s.c); }
    }
    if (stage.theme === 'candy') {
      pixelMoon(ctx, 312 - camX * 0.02, 52, 19, '#fff1c9', '#f1d79f', '#e4c286');
      drawHill(ctx, 146, 12, 3.4, 0.8, th.hillFar, th.hillFarTop, camX, 0.10, 8);
      drawHill(ctx, 164, 10, 4.2, 2.2, th.hillMid, th.hillMidTop, camX, 0.22, 8);
    } else if (stage.theme === 'frost') {
      // aurora ribbons
      const cols = ['rgba(120,255,200,0.20)', 'rgba(140,150,255,0.18)', 'rgba(255,140,220,0.13)'];
      for (let b = 0; b < 3; b++) {
        for (let x = 0; x < W; x += 4) {
          const y = 36 + b * 13 + Math.sin((x + t * 16 + b * 60) * 0.025) * 9 + Math.sin(x * 0.06 + t * 0.7 + b) * 4;
          R(ctx, x, y, 4, 12 + b * 3, cols[b]);
          R(ctx, x, y, 4, 3, b === 0 ? 'rgba(160,255,225,0.24)' : 'rgba(190,190,255,0.16)');
        }
      }
      pixelMoon(ctx, 66, 50, 15, '#e9f6ff', '#c5e2f7', '#a9cfea');
      drawHill(ctx, 147, 11, 3.2, 0.2, th.hillFar, th.hillFarTop, camX, 0.10, 8);
      drawHill(ctx, 164, 9, 4.6, 2.8, th.hillMid, th.hillMidTop, camX, 0.22, 8);
    } else {
      // North Star and a warm glow on the horizon
      const sx = 296 - camX * 0.02, sy = 34;
      R(ctx, sx - 1, sy - 7, 3, 15, '#fff0a6'); R(ctx, sx - 7, sy - 1, 15, 3, '#fff0a6'); R(ctx, sx - 3, sy - 3, 7, 7, '#ffffff'); R(ctx, sx - 2, sy - 2, 5, 5, '#fff6ea');
      pixelMoon(ctx, 76, 48, 15, '#fff0d8', '#efd5b8', '#dcbfa0');
      drawHill(ctx, 148, 14, 3.6, 1.4, th.hillFar, th.hillFarTop, camX, 0.10, 8);
      drawHill(ctx, 166, 8, 4.8, 3.0, th.hillMid, th.hillMidTop, camX, 0.22, 8);
    }
  }

  function drawPine(ctx, x, baseY, h, body, snow, dark) {
    x = Math.round(x);
    R(ctx, x - 2, baseY - 8, 4, 8, '#3a2a3a');
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const ly = baseY - 8 - (h - 8) * (i / layers);
      const half = 5 + (h / 6) * ((i + 1) / layers);
      const lh = (h / layers) + 3;
      R(ctx, x - half, ly - lh, half * 2, lh, body);
      R(ctx, x - half, ly - lh, half * 2, 2, snow);
      R(ctx, x - half, ly - lh, 3, lh - 1, dark);
      R(ctx, x - half + 2, ly - 2, half, 2, snow);
    }
    R(ctx, x - 2, baseY - h - 2, 4, 7, body); R(ctx, x - 2, baseY - h - 2, 4, 2, snow);
  }

  function drawLollipop(ctx, x, baseY, h, col, colD, sw) {
    x = Math.round(x);
    R(ctx, x - 2, baseY - h + 14, 4, h - 14, '#fff6ea'); R(ctx, x + 1, baseY - h + 14, 1, h - 14, colD);
    const r = 13, cy = baseY - h + 13;
    for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); R(ctx, x - w, cy + dy, w * 2 + 1, 1, col); }
    const r2 = r - 4;
    for (let dy = -r2; dy <= r2; dy++) { const w = Math.floor(Math.sqrt(r2 * r2 - dy * dy)); R(ctx, x - w, cy + dy, w * 2 + 1, 1, '#fff6ea'); }
    const r3 = r - 8;
    for (let dy = -r3; dy <= r3; dy++) { const w = Math.floor(Math.sqrt(r3 * r3 - dy * dy)); R(ctx, x - w, cy + dy, w * 2 + 1, 1, col); }
    R(ctx, x - 4, cy - 9, 3, 3, '#ffffff'); R(ctx, x + 2, cy - 2, 2, 2, colD);
    R(ctx, x - 5, baseY - 3, 10, 3, '#f6fbff');
  }

  function drawGingerHouse(ctx, x, baseY, t) {
    x = Math.round(x);
    R(ctx, x - 17, baseY - 26, 34, 26, '#b3703f'); R(ctx, x - 17, baseY - 26, 34, 3, '#d4925a'); R(ctx, x - 17, baseY - 6, 34, 6, '#8a532c');
    for (let i = 0; i < 7; i++) R(ctx, x - 21 + i * 6, baseY - 27, 7, 5, '#fff6ea');
    for (let i = 0; i < 5; i++) R(ctx, x - 15 + i * 8, baseY - 32 - (i === 0 || i === 4 ? 0 : 3), 8, 4, '#fff6ea');
    R(ctx, x - 21, baseY - 31, 5, 5, '#ff8fab'); R(ctx, x + 16, baseY - 31, 5, 5, '#8ee08a');
    R(ctx, x - 5, baseY - 14, 10, 14, '#5a3220'); R(ctx, x - 4, baseY - 13, 8, 12, '#7a4a2a'); R(ctx, x + 5, baseY - 10, 2, 2, '#ffd166');
    R(ctx, x - 13, baseY - 21, 6, 6, '#ffe08a'); R(ctx, x - 12, baseY - 20, 4, 4, t % 2 < 1 ? '#fff6ea' : '#ffd166'); R(ctx, x + 8, baseY - 21, 6, 6, '#ffe08a'); R(ctx, x + 9, baseY - 20, 4, 4, '#fff6ea');
    R(ctx, x - 3, baseY - 20, 6, 3, '#ff8fab'); R(ctx, x + 1, baseY - 22, 2, 5, '#8ee08a');
    R(ctx, x - 22, baseY - 4, 44, 4, '#f6fbff');
  }

  function drawWorkshop(ctx, x, baseY, t) {
    x = Math.round(x);
    R(ctx, x - 34, baseY - 40, 68, 40, '#6b3550'); R(ctx, x - 34, baseY - 40, 68, 4, '#8f4a63'); R(ctx, x - 34, baseY - 8, 68, 8, '#4a233c');
    // snowy roof
    for (let i = 0; i < 9; i++) R(ctx, x - 38 + i * 3, baseY - 48 + i, 76 - i * 6, 4, '#f8fbff');
    for (let i = 0; i < 9; i++) R(ctx, x - 38 + i * 3, baseY - 44 + i, 76 - i * 6, 2, '#c6dcf3');
    // tower
    R(ctx, x - 8, baseY - 72, 16, 30, '#7a3d58'); R(ctx, x - 11, baseY - 76, 22, 5, '#f8fbff');
    R(ctx, x - 4, baseY - 64, 8, 9, '#ffe08a'); R(ctx, x, baseY - 64, 1, 9, '#7a3d58'); R(ctx, x - 4, baseY - 60, 8, 1, '#7a3d58');
    // windows
    const lit = (Math.floor(t * 2) % 5) === 0;
    for (let i = 0; i < 3; i++) {
      R(ctx, x - 26 + i * 20, baseY - 29, 12, 13, '#ffe08a'); R(ctx, x - 26 + i * 20, baseY - 29, 12, 2, '#f8fbff'); R(ctx, x - 21 + i * 20, baseY - 29, 2, 13, '#8f4a63'); R(ctx, x - 26 + i * 20, baseY - 23, 12, 1, '#8f4a63');
      if (lit && i === 1) R(ctx, x - 22, baseY - 26, 4, 3, '#fff6ea');
    }
    R(ctx, x - 7, baseY - 16, 14, 16, '#3f6fc9'); R(ctx, x - 7, baseY - 16, 14, 2, '#79a0ec'); R(ctx, x, baseY - 16, 2, 16, '#ffd166');
    // toys in snow
    R(ctx, x - 42, baseY - 8, 8, 8, '#d92b3f'); R(ctx, x - 42, baseY - 8, 8, 2, '#ff6978'); R(ctx, x - 39, baseY - 8, 2, 8, '#ffd166');
    R(ctx, x + 35, baseY - 7, 7, 7, '#2a9d5c'); R(ctx, x + 37, baseY - 7, 2, 7, '#fff6ea');
    R(ctx, x - 50, baseY - 3, 104, 3, '#f6fbff');
  }

  function drawBigTree(ctx, x, baseY, t) {
    x = Math.round(x);
    R(ctx, x - 5, baseY - 12, 10, 12, '#5a3a24'); R(ctx, x - 7, baseY - 3, 14, 3, '#3d2718');
    for (let i = 0; i < 5; i++) {
      const top = baseY - 118 + i * 20, half = 12 + i * 7;
      for (let row = 0; row < 22; row++) {
        const hw = Math.max(1, Math.round(half * (row + 1) / 22));
        R(ctx, x - hw, top + row + 6, hw * 2, 1, i % 2 ? '#1c6b4b' : '#22805a');
        R(ctx, x - hw, top + row + 6, Math.max(1, Math.round(hw * 0.45)), 1, '#155a3e');
        if (row < 3) R(ctx, x - hw + 2, top + row + 6, Math.max(1, hw * 2 - 4), 1, '#f3fbff');
      }
      const cols = ['#ffd166', '#ff6b81', '#9fe4ff', '#fff6ea'];
      for (let k = 0; k < 5; k++) {
        const bx = x + ((k * 7 + i * 5) % (half * 2)) - half, by = top + 10 + ((k * 5 + i * 3) % 12);
        const on = (Math.floor(t * 3 + k + i) % 2) === 0;
        R(ctx, bx, by, 3, 3, on ? cols[(k + i) % 4] : '#5a3a24');
      }
    }
    R(ctx, x - 7, baseY - 124, 14, 6, '#ffd166'); R(ctx, x - 2, baseY - 130, 4, 12, '#ffd166'); R(ctx, x - 6, baseY - 126, 12, 3, '#fff0a6'); R(ctx, x - 2, baseY - 128, 4, 4, '#fff6ea');
    R(ctx, x - 26, baseY - 4, 52, 4, '#f6fbff');
  }

  function drawCandyPole(ctx, x, baseY, h) {
    x = Math.round(x);
    for (let i = 0; i < h; i++) R(ctx, x, baseY - h + i, 5, 1, (Math.floor(i / 6) % 2 === 0) ? '#fff6ea' : '#e63946');
    R(ctx, x - 2, baseY - h, 10, 4, '#fff6ea'); R(ctx, x - 4, baseY - h + 4, 4, 6, '#fff6ea'); R(ctx, x - 4, baseY - h + 10, 5, 3, '#fff6ea'); R(ctx, x - 2, baseY - h + 8, 4, 2, '#e63946'); R(ctx, x - 4, baseY - h + 8, 2, 2, '#e63946');
    R(ctx, x - 2, baseY - 3, 9, 3, '#f6fbff');
  }

  function drawLamp(ctx, x, baseY, t) {
    x = Math.round(x);
    R(ctx, x - 1, baseY - 54, 3, 54, '#2d2444'); R(ctx, x - 4, baseY - 2, 9, 2, '#2d2444');
    R(ctx, x - 5, baseY - 64, 11, 10, '#ffe08a'); R(ctx, x - 6, baseY - 66, 13, 3, '#ffd166'); R(ctx, x - 3, baseY - 58, 7, 4, '#fff6ea'); R(ctx, x - 7, baseY - 71, 15, 5, '#f6fbff'); R(ctx, x - 9, baseY - 69, 19, 3, '#f6fbff');
    if (Math.floor(t * 2 + x) % 4 === 0) R(ctx, x - 8, baseY - 60, 2, 2, '#fff6ea');
  }

  function drawParallax(ctx, stage, camX, t) {
    const th = THEME[stage.theme], f = 0.42, off = camX * f;
    const start = Math.floor(off / 100) - 2, end = Math.ceil((off + W) / 100) + 2;
    if (stage.theme === 'candy') {
      for (let i = start; i <= end; i++) {
        const x = i * 112 + ((i * 37) % 23) - 10 - off, baseY = 180;
        const kind = ((i % 4) + 4) % 4;
        if (kind === 0) drawLollipop(ctx, x, baseY, 76, '#ff7da0', '#c94f7a', t);
        else if (kind === 1) drawGingerHouse(ctx, x, baseY, t);
        else if (kind === 2) { drawCandyPole(ctx, x - 8, baseY, 62); drawCandyPole(ctx, x + 10, baseY, 48); }
        else drawLollipop(ctx, x, baseY, 58, '#8ee08a', '#3d9a67', t);
      }
    } else if (stage.theme === 'frost') {
      for (let i = start; i <= end; i++) {
        const x = i * 86 + ((i * 41) % 25) - off, baseY = 180;
        const h = 56 + (((i * 29) % 5 + 5) % 5) * 8;
        drawPine(ctx, x, baseY, h, '#1d5a58', '#e9f6ff', '#124347');
        if (i % 3 === 0) { R(ctx, x - 8, baseY - 22, 2, 2, '#ffd166'); R(ctx, x + 5, baseY - 31, 2, 2, '#ff8fab'); R(ctx, x - 3, baseY - 15, 2, 2, '#9fe4ff'); }
      }
      // far ridge of pines
      for (let i = start - 2; i <= end + 2; i++) {
        const x = i * 74 + ((i * 31) % 19) - (camX * 0.27), baseY = 164;
        drawPine(ctx, x, baseY, 40 + (((i * 17) % 3 + 3) % 3) * 7, '#20506b', '#bfe6ff', '#173f58');
      }
    } else {
      for (let i = start; i <= end; i++) {
        const x = i * 118 + ((i * 43) % 27) - 12 - off, baseY = 180;
        const kind = ((i % 4) + 4) % 4;
        if (kind === 0) drawBigTree(ctx, x, baseY, t);
        else if (kind === 1) drawWorkshop(ctx, x, baseY, t);
        else if (kind === 2) { drawLamp(ctx, x - 16, baseY, t); drawLamp(ctx, x + 22, baseY, t + 0.5); }
        else { drawPine(ctx, x - 12, baseY, 72, '#266052', '#fff6ea', '#183f3c'); drawPine(ctx, x + 22, baseY, 50, '#1f5248', '#fff6ea', '#153a37'); }
      }
    }
    // soft snow bank at the back of the play field
    if (stage.theme !== 'workshop') R(ctx, 0, 174, W, 9, th.hillMid);
    for (let x = -((camX * 0.55) % 48) - 48; x < W + 48; x += 48) {
      const h = 5 + ((Math.floor((x + camX * 0.55) / 48) % 3 + 3) % 3) * 2;
      R(ctx, x, 178 - h, 30, h + 1, th.hillMid); R(ctx, x + 4, 176 - h, 22, 2, th.hillMidTop);
    }
  }

  function drawSnowfall(ctx, t, density, camX) {
    const n = Math.min(SNOW.length, Math.round(SNOW.length * (density == null ? 1 : density)));
    for (let i = 0; i < n; i++) {
      const s = SNOW[i];
      const x = ((s.x + t * s.w - (camX || 0) * 0.08 + Math.sin(t * 0.8 + s.p) * 8) % W + W) % W;
      const y = ((s.y + t * s.v) % (H + 8)) - 4;
      R(ctx, x, y, s.s, s.s, s.s === 2 ? '#ffffff' : '#cfe6ff');
    }
  }

  // ------------------------------------------------------------------ world ground and platforms
  function drawGround(ctx, camX, theme) {
    const th = THEME[theme];
    const x0 = Math.floor(camX / 16) * 16 - 16, x1 = camX + W + 16;
    R(ctx, x0, GY, x1 - x0, H - GY, th.snow[2]);
    R(ctx, x0, GY, x1 - x0, 2, th.snow[0]);
    R(ctx, x0, GY + 2, x1 - x0, 3, th.snow[1]);
    R(ctx, x0, GY + 14, x1 - x0, H - GY - 14, th.snow[3]);
    R(ctx, x0, GY + 9, x1 - x0, 2, th.snow[2]);
    for (let x = x0 - (x0 % 64); x < x1 + 64; x += 64) {
      const k = ((Math.floor(x / 64) % 5) + 5) % 5;
      R(ctx, x + 6, GY - 2, 26 - k * 2, 2, th.snow[0]); R(ctx, x + 12, GY - 3, 14, 1, th.snow[0]); R(ctx, x + 10, GY + 2, 22, 1, th.snow[1]);
      R(ctx, x + 38, GY + 15, 10, 1, '#ffffff22'); R(ctx, x + 14 + k * 3, GY + 18, 6, 1, '#ffffff1c');
      R(ctx, x + 44, GY + 4, 2, 2, th.snow[0]); R(ctx, x + 48, GY + 5, 1, 1, th.snow[0]);
    }
    if (theme === 'workshop') {
      for (let x = x0 - (x0 % 96); x < x1 + 96; x += 96) R(ctx, x + 20, GY + 20, 12, 1, '#c98a5a44');
    }
  }

  function drawPlatform(ctx, pl, theme) {
    const th = THEME[theme];
    R(ctx, pl.x, pl.y, pl.w, 10, th.plat);
    R(ctx, pl.x, pl.y, pl.w, 2, th.gTop);
    R(ctx, pl.x, pl.y + 2, pl.w, 2, th.snow[1]);
    R(ctx, pl.x, pl.y + 8, pl.w, 2, th.platDark);
    R(ctx, pl.x + 2, pl.y + 4, 2, 4, th.platDark);
    R(ctx, pl.x + pl.w - 4, pl.y + 4, 2, 4, th.platDark);
    for (let i = 0; i < pl.w; i += 18) {
      R(ctx, pl.x + 4 + i, pl.y - 2, 10, 2, th.gTop);
      if ((i / 18) % 2 === 0) { R(ctx, pl.x + 8 + i, pl.y + 10, 3, 3, th.gTop); R(ctx, pl.x + 9 + i, pl.y + 13, 1, 2, th.snow[1]); }
    }
    R(ctx, pl.x + 10, pl.y + 5, 8, 1, th.platDark); R(ctx, pl.x + pl.w - 22, pl.y + 5, 8, 1, th.platDark);
  }

  // ------------------------------------------------------------------ small helpers
  function pixelShadow(ctx, x, y, w) { R(ctx, Math.round(x - w), Math.round(y - 1), w * 2, 2, 'rgba(14,12,44,0.28)'); R(ctx, Math.round(x - w + 3), Math.round(y), w * 2 - 6, 1, 'rgba(14,12,44,0.24)'); }
  function snowball(ctx, x, y, r) {
    for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); R(ctx, Math.round(x - w), Math.round(y + dy), w * 2 + 1, 1, dy > r * 0.3 ? '#cfe9ff' : '#ffffff'); }
    R(ctx, x - Math.ceil(r * 0.4), y - Math.ceil(r * 0.5), Math.max(1, Math.ceil(r * 0.5)), Math.max(1, Math.ceil(r * 0.4)), '#bfe2ff');
  }
  function ringDots(ctx, ri, t) {
    const prog = 1 - ri.life / ri.maxLife, rad = ri.maxR * (0.35 + 0.65 * prog), a = Math.max(0, 1 - prog);
    ctx.globalAlpha = a;
    const n = 30;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + t * 0.6, x = ri.x + Math.cos(ang) * rad, y = ri.y + Math.sin(ang) * rad * 0.78;
      R(ctx, Math.round(x) - 1, Math.round(y) - 1, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2, ri.color);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ pickups & props
  function drawPickups(ctx, G, t) {
    for (const pk of G.pickups) {
      if (pk.taken) continue;
      const by = pk.landed ? pk.baseY + Math.sin(pk.age * 3 + pk.phase) * 2 : pk.y;
      if (pk.x < G.cameraX - 20 || pk.x > G.cameraX + W + 20) continue;
      if (pk.kind === 'flake') {
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 5 + pk.phase);
        R(ctx, Math.round(pk.x) - 7, Math.round(by) - 7, 14, 14, '#bfefff');
        ctx.globalAlpha = 1;
        ART.drawSnowflake(ctx, Math.round(pk.x), Math.round(by), '#ffffff', 1);
        if (Math.floor(t * 3 + pk.phase) % 4 === 0) { R(ctx, pk.x + 6, by - 8, 2, 2, '#ffe08a'); }
      } else {
        R(ctx, Math.round(pk.x) - 7, Math.round(by) + 6, 14, 2, 'rgba(14,12,44,0.25)');
        ART.drawCocoa(ctx, Math.round(pk.x) - 6, Math.round(by) - 7, t + pk.phase);
      }
    }
  }

  function drawBarricades(ctx, G, t) {
    const p = G.player;
    for (const b of G.barricades) {
      if (b.dead) continue;
      if (b.x < G.cameraX - 40 || b.x > G.cameraX + W + 40) continue;
      pixelShadow(ctx, b.x, b.y, 18);
      ART.drawGiftPile(ctx, b.x, b.y, b.hp, b.maxHp, b.hitFlash > 0, t + b.t);
      if (b.x - p.x < 150 && b.x > p.x) {
        const y = Math.round(b.y - 58 + Math.sin(t * 4 + b.t) * 2);
        R(ctx, b.x - 14, y, 28, 9, 'rgba(10,8,30,0.72)');
        for (let i = 0; i < b.maxHp; i++) R(ctx, b.x - 13 + i * 7, y + 3, 5, 3, i < b.hp ? '#ffd166' : '#4b3a78');
        if (b.x - p.x < 86) {
          ART.drawText(ctx, 'BREAK!', b.x, y - 11, { scale: 1, align: 'center', color: '#fff6ea', outline: true });
          R(ctx, b.x - 2, y - 2, 4, 3, '#ffd166'); R(ctx, b.x - 1, y + 1, 2, 1, '#ffd166');
        }
      }
    }
  }

  // ------------------------------------------------------------------ actors
  function drawEnemies(ctx, G, t) {
    for (const e of G.enemies) {
      if (e.dead || !e.active) continue;
      if (e.x < G.cameraX - 40 || e.x > G.cameraX + W + 40) continue;
      pixelShadow(ctx, e.x, GY, e.w * 0.55);
      ART.drawEnemy(ctx, e.type, e.x, e.y, e.facing, { walk: Math.floor(e.walkT * (3 + e.speed * 0.06)) % 2, hop: !e.onGround, hitFlash: e.hitFlash > 0 }, t + e.id);
      if (e.stun > 0.05) {
        ART.drawSnowflake(ctx, Math.round(e.x), Math.round(e.y - e.h - 9), '#9fe4ff', 1);
        R(ctx, Math.round(e.x - 1), Math.round(e.y - e.h - 7), 3, 3, '#ffffff');
      }
      if (e.hp < e.maxHp) {
        const bw = 18, x = Math.round(e.x - bw / 2), y = Math.round(e.y - e.h - (e.stun > 0.05 ? 18 : 8));
        R(ctx, x - 1, y - 1, bw + 2, 5, '#140f31'); R(ctx, x, y, Math.round(bw * Math.max(0, e.hp) / e.maxHp), 3, '#ff6b81');
      }
    }
  }

  function drawBoss(ctx, G, t) {
    const b = G.boss; if (!b || !b.active || b.dead) return;
    if (b.type === 'frost') {
      R(ctx, Math.round(b.x - 16), GY - 2, 32, 3, 'rgba(10,10,35,0.25)'); R(ctx, Math.round(b.x - 10), GY, 20, 1, 'rgba(191,239,255,0.6)');
      const bob = Math.sin(b.anim * 4) * 1.5;
      ART.drawBoss(ctx, 'frost', b.x, b.y + bob, { state: b.state, facing: b.facing, hitFlash: b.hitFlash > 0 }, t);
      if (Math.floor(t * 5) % 3 === 0) R(ctx, Math.round(b.x - 24), Math.round(b.y + 2), 3, 3, '#bfefff');
    } else {
      pixelShadow(ctx, b.x, b.y, b.type === 'golem' ? 26 : 24);
      ART.drawBoss(ctx, b.type, b.x, b.y, { state: b.state, facing: b.facing, hitFlash: b.hitFlash > 0 }, t);
    }
    if (b.state === 'charge_tele') {
      const y = Math.round(b.y - b.h - 18 + Math.sin(t * 18) * 2);
      R(ctx, Math.round(b.x - 7), y, 14, 14, '#e63946'); R(ctx, Math.round(b.x - 2), y + 2, 4, 7, '#fff6ea'); R(ctx, Math.round(b.x - 2), y + 10, 4, 2, '#fff6ea');
    }
    if (b.invuln > 0) {
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 12; i++) { const a = t * 3 + i * Math.PI / 6; R(ctx, Math.round(b.x + Math.cos(a) * 30), Math.round(b.y - b.h * 0.5 + Math.sin(a) * 36), 2, 2, '#ffe08a'); }
      ctx.globalAlpha = 1;
    }
  }

  function drawPlayer(ctx, G, t) {
    const p = G.player, h = G.hero;
    if (G.phase === 'gameover') return;
    if (p.invuln > 0 && G.phase === 'playing' && Math.floor(G.time * 22) % 2 === 0) return;
    const air = !p.onGround;
    if (air) pixelShadow(ctx, p.x, GY, 6); else pixelShadow(ctx, p.x, p.y, h.id === 'louis' ? 11 : 8);
    const anim = air ? 3 : (Math.abs(p.vx) > 10 ? (Math.floor(p.walkT * 5.5) % 2 ? 1 : 2) : 0);
    if (p.zoomies > 0) {
      for (let i = 0; i < 4; i++) {
        const yy = p.y - 4 - i * 7, xx = p.x - p.facing * (18 + ((Math.floor(t * 30) + i * 7) % 14));
        R(ctx, Math.round(xx), Math.round(yy), 10, 2, i % 2 ? '#ffd166' : '#fff6ea');
      }
    }
    ART.drawHero(ctx, h.id, p.x, p.y, p.facing, { anim: anim, attack: p.attackAnim > 0 }, t);
    if (p.shield > 0) {
      ctx.globalAlpha = p.shield < 0.6 && Math.floor(t * 20) % 2 === 0 ? 0.4 : 0.95;
      const cx = p.x, cy = p.y - h.ph * 0.5, rx = 19, ry = 23;
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * Math.PI * 2 + t * 0.8;
        R(ctx, Math.round(cx + Math.cos(a) * rx) - 1, Math.round(cy + Math.sin(a) * ry) - 1, i % 4 === 0 ? 4 : 2, i % 4 === 0 ? 4 : 2, i % 2 ? '#9fe4ff' : '#ffffff');
      }
      ART.drawSnowflake(ctx, Math.round(cx), Math.round(cy - 2), '#ffffff', 1);
      ctx.globalAlpha = 1;
    }
    if (p.specialAnim > 0.2 && h.id !== 'james' && h.id !== 'louis') {
      ctx.globalAlpha = Math.min(1, (p.specialAnim - 0.2) * 8);
      const col = h.id === 'mama' ? '#ff8fab' : h.id === 'dada' ? '#ffd166' : '#ffe08a';
      for (let i = 0; i < 8; i++) { const a = t * 6 + i * Math.PI / 4; R(ctx, Math.round(p.x + Math.cos(a) * 22) - 1, Math.round(p.y - h.ph * 0.5 + Math.sin(a) * 22) - 1, 3, 3, col); }
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------------ shots & effects
  function drawShots(ctx, G, t) {
    // player shots
    for (const s of G.shots) {
      if (s.dead) continue;
      if (s.kind === 'boomerang') {
        const a0 = s.age * 15 * (s.returning ? -s.dir : s.dir);
        R(ctx, Math.round(s.x) - 3, Math.round(s.y) - 3, 7, 7, '#fff6ea');
        for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2; R(ctx, Math.round(s.x + Math.cos(a) * 5) - 2, Math.round(s.y + Math.sin(a) * 5) - 2, 4, 4, i % 2 ? '#e63946' : '#fff6ea'); }
        R(ctx, Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3, '#ffd166');
      } else if (s.kind === 'heavy') {
        for (let i = 1; i <= 3; i++) R(ctx, Math.round(s.x - s.vx * 0.018 * i), Math.round(s.y - s.vy * 0.018 * i), 2, 2, 'rgba(230,246,255,' + (0.5 - i * 0.12) + ')');
        snowball(ctx, s.x, s.y, 6);
      } else if (s.kind === 'snowball') {
        R(ctx, Math.round(s.x - s.vx * 0.025), Math.round(s.y), 3, 2, 'rgba(230,246,255,0.55)'); snowball(ctx, s.x, s.y, 4);
      } else if (s.kind === 'bell') {
        ART.drawBell(ctx, Math.round(s.x), Math.round(s.y - 5), t + s.age * 9, 1);
        if (s.bounces < 2) R(ctx, Math.round(s.x + 5), Math.round(s.y - 3), 2, 2, '#fff0a6');
      } else if (s.kind === 'star') {
        ART.drawStar(ctx, Math.round(s.x), Math.round(s.y), '#ffe08a', 1); R(ctx, Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3, '#ffffff');
        R(ctx, Math.round(s.x - s.vx * 0.02), Math.round(s.y - s.vy * 0.02), 2, 2, 'rgba(255,224,138,0.6)');
      }
    }
    // enemy shots
    for (const s of G.eshots) {
      if (s.dead) continue;
      if (s.kind === 'snowball') snowball(ctx, s.x, s.y, 4);
      else if (s.kind === 'pellet') {
        R(ctx, Math.round(s.x) - 3, Math.round(s.y) - 2, 7, 4, '#ff8fab'); R(ctx, Math.round(s.x) - 2, Math.round(s.y) - 3, 4, 6, '#ff8fab'); R(ctx, Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3, '#ffe08a');
      } else if (s.kind === 'gumdrop') {
        const gx = Math.round(s.x), gy = Math.round(s.y);
        const col = (Math.floor(s.age * 10) % 2) ? '#ff5d7a' : '#3fc57d';
        R(ctx, gx - 4, gy - 3, 9, 6, col); R(ctx, gx - 3, gy - 5, 7, 2, col); R(ctx, gx - 2, gy - 5, 2, 1, '#ffffff'); R(ctx, gx + 1, gy - 2, 1, 1, '#ffffff'); R(ctx, gx - 4, gy + 2, 9, 1, 'rgba(10,8,30,0.3)');
      } else if (s.kind === 'coal') {
        const gx = Math.round(s.x), gy = Math.round(s.y);
        R(ctx, gx - 4, gy - 3, 8, 7, '#26263a'); R(ctx, gx - 3, gy - 5, 6, 2, '#3a3a55'); R(ctx, gx - 2, gy - 2, 2, 2, '#ffd166'); R(ctx, gx + 2, gy, 2, 2, '#161624');
      } else if (s.kind === 'icicle') {
        const gx = Math.round(s.x);
        if (s.delay > 0) {
          const pulse = 0.55 + 0.45 * Math.sin(s.age * 24);
          ctx.globalAlpha = 0.55 + 0.3 * pulse;
          R(ctx, gx - 7, GY - 4, 14, 2, '#bfefff'); R(ctx, gx - 2, GY - 7, 4, 2, '#e6f8ff'); R(ctx, gx - 6, GY - 12 - Math.round(pulse * 2), 2, 2, '#ffffff'); R(ctx, gx + 4, GY - 15, 2, 2, '#9fe4ff');
          ctx.globalAlpha = 1;
          R(ctx, gx - 1, 22 + Math.round(Math.sin(s.age * 20) * 2), 2, 5, '#9fe4ff');
        } else {
          const gy = Math.round(s.y);
          R(ctx, gx - 2, gy - 8, 5, 5, '#bfefff'); R(ctx, gx - 1, gy - 3, 3, 5, '#9fe4ff'); R(ctx, gx, gy + 2, 1, 5, '#6fc4f5'); R(ctx, gx - 1, gy - 7, 2, 5, '#ffffff');
          R(ctx, gx, gy - 13, 1, 5, 'rgba(191,239,255,0.5)');
        }
      } else if (s.kind === 'shock') {
        const gx = Math.round(s.x);
        for (let i = -10; i <= 10; i += 2) {
          const h = Math.max(1, 15 - Math.abs(i));
          R(ctx, gx + i, GY - 2 - h, 3, h, i % 4 === 0 ? '#ffffff' : '#bfefff');
          if (Math.abs(i) < 5) R(ctx, gx + i, GY - 4 - h, 3, 3, '#ffffff');
        }
        R(ctx, gx - 14, GY - 2, 28, 2, '#e6f8ff');
      }
    }
    // slash arcs
    for (const sl of G.slashes) {
      const p = sl.age / sl.dur; ctx.globalAlpha = 1 - p;
      const rad = 17 + p * 16;
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.25, x = sl.x + Math.cos(a) * rad * sl.dir, y = sl.y + Math.sin(a) * rad * 0.9;
        R(ctx, Math.round(x) - 1, Math.round(y) - 2, i % 2 ? 4 : 3, i % 2 ? 5 : 4, i % 2 ? '#e63946' : '#fff6ea');
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawParticles(ctx, G, t) {
    for (const q of G.particles) {
      const a = Math.max(0, Math.min(1, q.life / q.maxLife));
      ctx.globalAlpha = q.shape === 'puff' ? a * 0.65 : Math.min(1, a * 1.4);
      const sz = q.shape === 'puff' ? Math.max(1, Math.round(q.size * (1.6 - a * 0.5))) : q.size;
      R(ctx, q.x, q.y, sz, sz, q.color);
    }
    ctx.globalAlpha = 1;
    for (const ri of G.rings) ringDots(ctx, ri, t);
    for (const f of G.floaters) {
      ctx.globalAlpha = Math.min(1, f.life / 0.3);
      ART.drawText(ctx, f.text, Math.round(f.x), Math.round(f.y), { scale: 1, align: 'center', color: f.color, outline: true });
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------------ HUD + banners
  function drawHUD(ctx, G, t) {
    const p = G.player, h = G.hero;
    R(ctx, 0, 0, W, 24, 'rgba(9,7,28,0.76)'); R(ctx, 0, 24, W, 1, 'rgba(255,209,102,0.28)');
    ART.drawFace(ctx, h.id, 5, 4);
    for (let i = 0; i < p.maxHp; i++) ART.drawHeart(ctx, 24 + i * 9, 6, i < p.hp, 1);
    ART.drawText(ctx, 'SP', 24, 16, { scale: 1, color: '#bfefff', shadow: '#0a0618' });
    const bx = 39, by = 17, bw = 44, bh = 4, ratio = p.specialCd <= 0 ? 1 : Math.max(0, 1 - p.specialCd / p.specialCdMax);
    R(ctx, bx - 1, by - 1, bw + 2, bh + 2, '#0b0822'); R(ctx, bx, by, bw, bh, '#2b2258');
    const ready = p.specialCd <= 0;
    R(ctx, bx, by, Math.round(bw * ratio), bh, ready ? (Math.floor(t * 6) % 2 ? '#ffe08a' : '#ffd166') : '#6fc4f5');
    if (ready) ART.drawText(ctx, 'READY', bx + bw + 4, 16, { scale: 1, color: '#ffe08a', shadow: '#0a0618' });
    // centre objective
    if (G.boss && !G.boss.dead) {
      ART.drawText(ctx, 'BOSS BATTLE', 212, 5, { scale: 1, align: 'center', color: '#ffb3c7', shadow: '#0a0618' });
    } else if (G.phase === 'playing') {
      ART.drawText(ctx, G.giftsLeftLabel || ('GIFTS LEFT ' + G.barricadesLeft), 212, 5, { scale: 1, align: 'center', color: '#ffe9a8', shadow: '#0a0618' });
    }
    const hudStage = (G.st.tag + ' - ' + G.st.name).length > 24 ? (G.st.tag + ' - ' + G.st.name.split(' ').slice(0, 2).join(' ')) : (G.st.tag + ' - ' + G.st.name);
    ART.drawText(ctx, hudStage, 212, 15, { scale: 1, align: 'center', color: '#b7acd9', shadow: '#0a0618' });
    // score and snowflakes
    ART.drawText(ctx, 'SCORE ' + String(G.score).padStart(6, '0'), 378, 5, { scale: 1, align: 'right', color: '#fff6ea', shadow: '#0a0618' });
    ART.drawSnowflake(ctx, 307, 16, '#e6f8ff', 1);
    ART.drawText(ctx, 'x' + String(G.flakes).padStart(2, '0') + '/' + String(G.totalFlakes).padStart(2, '0'), 378, 13, { scale: 1, align: 'right', color: '#bfefff', shadow: '#0a0618' });
    // boss health
    const b = G.boss;
    if (b && b.active && !b.dead && !G.banner) {
      ART.drawText(ctx, b.name, W / 2, 28, { scale: 1, align: 'center', color: '#fff6ea', outline: true });
      const x = 104, y = 39, w = 176, hh = 7;
      R(ctx, x - 2, y - 2, w + 4, hh + 4, '#0b0822'); R(ctx, x - 1, y - 1, w + 2, hh + 2, '#fff6ea'); R(ctx, x, y, w, hh, '#3a1c3f');
      const fill = Math.round(w * Math.max(0, b.hp) / b.maxHp);
      R(ctx, x, y, fill, hh, fill > w * 0.35 ? '#e63946' : '#ff9f43'); R(ctx, x, y, fill, 2, '#ff8fab');
      for (let i = 1; i < 4; i++) R(ctx, x + Math.round(w * i / 4), y, 1, hh, 'rgba(11,8,34,0.55)');
    }
    // red damage flash
    if (G.redFlash > 0) { ctx.globalAlpha = Math.min(0.35, G.redFlash); R(ctx, 0, 0, W, H, '#e63946'); ctx.globalAlpha = 1; }
    // banners
    if (G.banner && G.banner.t < G.banner.dur) {
      const bn = G.banner, a = Math.min(1, bn.t / 0.25) * Math.min(1, (bn.dur - bn.t) / 0.45);
      ctx.globalAlpha = a;
      R(ctx, 48, 45, 288, 40, 'rgba(9,7,28,0.86)'); R(ctx, 48, 45, 288, 2, '#ffd166'); R(ctx, 48, 83, 288, 2, '#ffd166');
      R(ctx, 56, 47, 272, 1, '#e63946'); R(ctx, 56, 80, 272, 1, '#e63946');
      ART.drawText(ctx, "WARNING! BOSS FIGHT", 192, 48, { scale: 1, align: 'center', color: '#ff8fab', shadow: '#0a0618' });
      ART.drawText(ctx, bn.text, 192, 57, { scale: 2, align: 'center', color: '#fff6ea', shadow: '#9d1f35', outline: true });
      ART.drawText(ctx, bn.sub, 192, 73, { scale: 1, align: 'center', color: '#ffe9a8', shadow: '#0a0618' });
      ctx.globalAlpha = 1;
    } else if (G.phase === 'playing' && G.startBanner > 0) {
      const el = 2.5 - G.startBanner, a = Math.min(1, el / 0.25) * Math.min(1, G.startBanner / 0.5);
      ctx.globalAlpha = a;
      R(ctx, 64, 48, 256, 36, 'rgba(9,7,28,0.82)'); R(ctx, 64, 48, 256, 2, '#ffd166'); R(ctx, 64, 82, 256, 2, '#ffd166');
      ART.drawText(ctx, G.st.tag, 192, 53, { scale: 1, align: 'center', color: '#ffd166', shadow: '#0a0618' });
      ART.drawText(ctx, G.st.name, 192, 63, { scale: 2, align: 'center', color: '#fff6ea', shadow: '#9d1f35', outline: true });
      ctx.globalAlpha = 1;
    } else if (G.phase === 'cleared') {
      ctx.globalAlpha = Math.min(1, G.phaseTimer / 0.25);
      R(ctx, 96, 58, 192, 34, 'rgba(9,7,28,0.84)'); R(ctx, 96, 58, 192, 2, '#ffd166'); R(ctx, 96, 90, 192, 2, '#ffd166');
      ART.drawText(ctx, 'STAGE CLEAR!', 192, 65, { scale: 2, align: 'center', color: '#ffe08a', shadow: '#9d1f35', outline: true });
      ART.drawText(ctx, '+' + G.clearBonus + ' BONUS', 192, 81, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------------ full world
  function drawWorld(ctx, G, t) {
    if (!G) return;
    const shake = Math.min(G.shake, 8);
    const sx = shake > 0.2 ? Math.round((Math.random() * 2 - 1) * shake) : 0;
    const sy = shake > 0.2 ? Math.round((Math.random() * 2 - 1) * shake * 0.6) : 0;
    ctx.save(); ctx.translate(sx, sy);
    drawSky(ctx, G.st, G.cameraX, t);
    drawParallax(ctx, G.st, G.cameraX, t);
    const cam = Math.round(G.cameraX);
    ctx.save(); ctx.translate(-cam, 0);
    drawGround(ctx, cam, G.st.theme);
    for (const pl of G.st.platforms) if (pl.x + pl.w > cam - 10 && pl.x < cam + W + 10) drawPlatform(ctx, pl, G.st.theme);
    drawPickups(ctx, G, t);
    drawBarricades(ctx, G, t);
    drawEnemies(ctx, G, t);
    drawBoss(ctx, G, t);
    drawPlayer(ctx, G, t);
    drawShots(ctx, G, t);
    drawParticles(ctx, G, t);
    ctx.restore();
    drawSnowfall(ctx, t, 1, G.cameraX);
    ctx.restore();
    drawHUD(ctx, G, t);
  }

  return {
    THEME: THEME, drawSky: drawSky, drawParallax: drawParallax, drawSnowfall: drawSnowfall,
    drawGround: drawGround, drawPlatform: drawPlatform, drawHill: drawHill, drawPine: drawPine, drawBigTree: drawBigTree,
    drawLamp: drawLamp, drawLollipop: drawLollipop, drawWorld: drawWorld
  };
})();
