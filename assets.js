/* Santa's Sleigh Squad - assets.js
 * Bitmap font, icons and pixel-art sprites. Everything is drawn in code.
 */
const ART = (function () {
  'use strict';

  // ------------------------------------------------------------------ bitmap font (5x7)
  const GLYPHS = {
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    'I': ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
    'J': ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
    'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'Q': ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    'W': ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
    'X': ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    'Z': ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
    ',': ['00000', '00000', '00000', '00000', '00110', '00100', '01000'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100'],
    ':': ['00000', '00110', '00110', '00000', '00110', '00110', '00000'],
    ';': ['00000', '00110', '00110', '00000', '00110', '00100', '01000'],
    '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
    '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
    '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
    "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
    '"': ['01010', '01010', '10100', '00000', '00000', '00000', '00000'],
    '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
    ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
    '[': ['01110', '01000', '01000', '01000', '01000', '01000', '01110'],
    ']': ['01110', '00010', '00010', '00010', '00010', '00010', '01110'],
    '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
    '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
    '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
    '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
    '#': ['01010', '11111', '01010', '01010', '11111', '01010', '00000'],
    '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
    '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
    '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
    '^': ['00100', '01010', '10001', '00000', '00000', '00000', '00000'],
    '~': ['00000', '00000', '01000', '10101', '00010', '00000', '00000'],
    '@': ['01110', '10001', '10111', '10101', '10111', '10000', '01110'],
    '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100']
  };

  function textWidth(text, scale) { scale = scale || 1; return String(text).length * 6 * scale - scale; }

  function drawText(ctx, text, x, y, opts) {
    opts = opts || {};
    const scale = opts.scale || 1;
    const color = opts.color || '#fff6ea';
    const align = opts.align || 'left';
    const shadow = opts.shadow === undefined ? '#0a0618' : opts.shadow;
    const outline = opts.outline ? (opts.outlineColor || '#0a0618') : null;
    const s = String(text).toUpperCase();
    const w = textWidth(s, scale);
    const sx = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
    const sy = Math.round(y);
    function pass(ox, oy, col) {
      ctx.fillStyle = col;
      let cx = sx + ox;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch !== ' ') {
          const g = GLYPHS[ch];
          if (g) {
            for (let r = 0; r < 7; r++) {
              const row = g[r];
              for (let c = 0; c < 5; c++) if (row[c] === '1') ctx.fillRect(cx + c * scale, sy + oy + r * scale, scale, scale);
            }
          }
        }
        cx += 6 * scale;
      }
    }
    if (shadow) pass(scale, scale, shadow);
    if (outline) {
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dx || dy) pass(dx, dy, outline);
    }
    pass(0, 0, color);
  }

  // ------------------------------------------------------------------ low-level pixel helpers
  let TINT = null;
  function withTint(tint, fn) { const old = TINT; TINT = tint || null; try { fn(); } finally { TINT = old; } }
  function R(ctx, x, y, w, h, c) { ctx.fillStyle = TINT || c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function Rc(ctx, cx, cy, w, h, c) { R(ctx, cx - w / 2, cy - h / 2, w, h, c); }
  function pixelCircle(ctx, cx, cy, r, c) {
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(ctx, cx - w, cy + y, w * 2 + 1, 1, c); }
  }

  // ------------------------------------------------------------------ icons
  const PAT_SNOW = ['....1....', '.1..1..1.', '..1.1.1..', '...111...', '111111111', '...111...', '..1.1.1..', '.1..1..1.', '....1....'];
  const PAT_HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  const PAT_STAR = ['...1...', '...1...', '..111..', '1111111', '..111..', '...1...', '...1...'];
  const PAT_GIFT = ['..111..', '.1...1.', '..111..', '.11111.', '1111111', '1111111'];

  function drawPattern(ctx, pat, x, y, pal, scale) {
    scale = scale || 1;
    for (let r = 0; r < pat.length; r++) for (let c = 0; c < pat[r].length; c++) {
      const ch = pat[r][c]; if (ch === '.') continue;
      const col = ch === '2' ? pal[1] : pal[0];
      if (col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale); }
    }
  }
  function drawHeart(ctx, x, y, filled, scale) { drawPattern(ctx, PAT_HEART, x, y, filled ? ['#ff4d6d', '#ffb3c7'] : ['#3a2c60', '#4b3a78'], scale || 1); }
  function drawSnowflake(ctx, x, y, color, scale) { drawPattern(ctx, PAT_SNOW, x - 4 * (scale || 1), y - 4 * (scale || 1), [color || '#e6f8ff', '#9fe4ff'], scale || 1); }
  function drawStar(ctx, x, y, color, scale) { drawPattern(ctx, PAT_STAR, x - 3 * (scale || 1), y - 3 * (scale || 1), [color || '#ffd166'], scale || 1); }

  function drawCocoa(ctx, x, y, t) {
    // x,y top-left, 12x12
    const s = t == null ? 0 : Math.floor(t * 3) % 3;
    R(ctx, x + 2, y + 4, 8, 7, '#e63946'); R(ctx, x + 3, y + 10, 6, 1, '#9d1f35');
    R(ctx, x + 1, y + 3, 10, 2, '#fff6ea'); R(ctx, x + 2, y + 4, 3, 1, '#f4f8ff'); R(ctx, x + 5, y + 4, 2, 1, '#fff6ea'); R(ctx, x + 8, y + 4, 2, 1, '#ffe9a8');
    R(ctx, x + 10, y + 6, 2, 1, '#e63946'); R(ctx, x + 11, y + 7, 1, 2, '#e63946'); R(ctx, x + 10, y + 9, 2, 1, '#9d1f35');
    R(ctx, x + 2, y + 2, 1, 1, '#fff6ea'); R(ctx, x + 5, y + 1 + (s === 0 ? 1 : 0), 1, 1, '#d8e8ff'); R(ctx, x + 8, y + 1 + (s === 1 ? 1 : 0), 1, 1, '#fff6ea');
  }

  function drawBell(ctx, x, y, t, scale) {
    // 9x11 bell, x centre, y top
    const strips = ['...111...', '..11111..', '.1111111.', '.1111111.', '111111111', '111111111', '111111111', '111111111', '.1111111.', '...111...', '....1....'];
    const cols = ['#ffd166', '#fff0a6', '#c98a2e'];
    for (let r = 0; r < strips.length; r++) for (let c = 0; c < 9; c++) {
      if (strips[r][c] === '1') { ctx.fillStyle = r < 3 ? cols[1] : r > 7 ? cols[2] : (c < 2 ? cols[2] : cols[0]); ctx.fillRect(Math.round(x - 4 + c), Math.round(y + r), 1, 1); }
    }
    R(ctx, x - 1, y + 11, 3, 2, '#7a4a2a');
  }

  function drawCandyCane(ctx, x, y, h, flip) {
    // x,y = top-left of vertical stem, h total height; hook at top
    const d = flip ? -1 : 1;
    for (let i = 0; i < h; i++) {
      R(ctx, x, y + i, 3, 1, (Math.floor(i / 3) % 2 === 0) ? '#fff6ea' : '#e63946');
    }
    R(ctx, x + (d > 0 ? 3 : -3), y, 3, 1, '#fff6ea');
    R(ctx, x + (d > 0 ? 6 : -6), y, 3, 3, '#fff6ea');
    R(ctx, x + (d > 0 ? 6 : -6), y + 3, 3, 1, '#e63946');
    R(ctx, x + (d > 0 ? 3 : -3), y + 4, 3, 1, '#e63946');
  }

  // ------------------------------------------------------------------ hero sprites
  function paintHero(ctx, id, pose, t) {
    const anim = pose.anim || 0; // 0 idle, 1 run A, 2 run B, 3 jump
    const attack = !!pose.attack;
    const bob = anim === 0 ? ((Math.floor((t || 0) * 2.2) % 2) ? 1 : 0) : 0;
    if (id === 'mama') {
      const hair = '#ffd166', hairD = '#d69532', hairL = '#fff0a6', skin = '#f4c7a3', skinD = '#d49a78', dress = '#d92b4b', dressD = '#9f1936', dressL = '#ff6b81', white = '#fff6ea';
      // long wavy hair behind
      R(ctx, -8, -34 + bob, 5, 13, hairD); R(ctx, -9, -29 + bob, 3, 9, hair); R(ctx, -8, -20 + bob, 5, 3, hairD);
      // sweetheart neckline + neck
      R(ctx, -1, -27 + bob, 3, 3, skin);
      // legs
      if (anim === 3) { R(ctx, -5, -9, 3, 5, skin); R(ctx, -6, -5, 4, 2, dressD); R(ctx, 1, -10, 3, 6, skin); R(ctx, 1, -5, 5, 2, dress); }
      else {
        const sw = anim === 1 ? 2 : anim === 2 ? -2 : 0;
        R(ctx, -3 + sw, -9, 3, 8, skinD); R(ctx, -4 + sw, -3, 4, 3, dressD);
        R(ctx, 1 - sw, -9, 3, 8, skin); R(ctx, 1 - sw, -3, 5, 3, dress); R(ctx, 2 - sw, -7, 2, 1, skinD);
      }
      // curve-hugging skirt with white fur hem
      R(ctx, -6, -14 + bob, 12, 8, dress); R(ctx, -7, -9 + bob, 14, 2, dressD);
      R(ctx, -6, -7 + bob, 12, 2, white); R(ctx, -5, -5 + bob, 10, 1, '#e8dccf');
      R(ctx, 2, -13 + bob, 3, 6, dressL); R(ctx, -2, -12 + bob, 2, 5, dressD);
      // bodice, belt
      R(ctx, -4, -24 + bob, 8, 10, dress); R(ctx, -4, -19 + bob, 8, 2, '#ffd166'); R(ctx, -1, -19 + bob, 2, 2, '#fff0a6');
      R(ctx, -3, -25 + bob, 6, 1, dressL); R(ctx, -2, -25 + bob, 4, 2, skin); R(ctx, -1, -24 + bob, 2, 1, skinD);
      // arms
      if (attack) { R(ctx, 3, -23 + bob, 7, 3, skin); R(ctx, 9, -24 + bob, 3, 4, skin); }
      else if (anim === 3) { R(ctx, -6, -25 + bob, 3, 6, skinD); R(ctx, 4, -25 + bob, 3, 6, skin); }
      else { const sw2 = anim === 1 ? -2 : anim === 2 ? 2 : 0; R(ctx, -6, -23 + bob, 3, 7, skinD); R(ctx, 4 + sw2, -23 + bob, 3, 6, skin); }
      // head
      R(ctx, -4, -34 + bob, 9, 9, skin); R(ctx, -4, -27 + bob, 8, 2, skinD);
      R(ctx, 2, -31 + bob, 2, 2, '#4a86d8'); R(ctx, 3, -31 + bob, 1, 1, '#0a0618'); R(ctx, 1, -32 + bob, 3, 1, '#7a4a2a');
      R(ctx, 3, -26 + bob, 3, 1, '#d92b4b'); R(ctx, 1, -27 + bob, 2, 2, '#ffb3c7'); R(ctx, 1, -28 + bob, 1, 2, '#ffe08a');
      // bouncy blonde hair
      R(ctx, -6, -36 + bob, 10, 4, hair); R(ctx, -7, -34 + bob, 4, 10, hair); R(ctx, 2, -36 + bob, 5, 3, hair); R(ctx, 5, -34 + bob, 3, 4, hair);
      R(ctx, -8, -27 + bob, 3, 5, hairD); R(ctx, -6, -35 + bob, 4, 1, hairL); R(ctx, 0, -35 + bob, 2, 1, hairL); R(ctx, 4, -35 + bob, 2, 1, hairL);
      // candy cane on her back when not throwing
      if (!attack) { drawCandyCane(ctx, -11, -27 + bob, 14, true); }
    } else if (id === 'dada') {
      const hair = '#6b4226', hairD = '#4a2c19', hairL = '#8d5c38', skin = '#e3b18c', skinD = '#c08a68', green = '#2a7a4f', greenD = '#1b5438', greenL = '#3c9a68', denim = '#3b5f94', denimD = '#2b4773', boot = '#3d2b24', white = '#fff6ea', red = '#d92b4b';
      // legs
      const sw = anim === 1 ? 2 : anim === 2 ? -2 : 0;
      if (anim === 3) { R(ctx, -8, -15, 6, 9, denim); R(ctx, -9, -6, 7, 5, boot); R(ctx, 3, -15, 6, 10, denim); R(ctx, 3, -5, 8, 5, boot); }
      else { R(ctx, -7 + sw, -15, 6, 11, denimD); R(ctx, -8 + sw, -5, 7, 5, boot); R(ctx, 2 - sw, -15, 6, 11, denim); R(ctx, 2 - sw, -5, 8, 5, boot); R(ctx, 1 - sw, -10, 2, 2, '#6f92c4'); }
      // sweater
      R(ctx, -9, -31, 19, 18, green); R(ctx, -9, -15, 19, 2, greenD); R(ctx, -10, -29, 4, 13, greenD); R(ctx, 6, -30, 4, 13, greenL);
      R(ctx, -9, -25, 19, 2, white); R(ctx, -9, -23, 19, 1, red); R(ctx, -9, -22, 19, 2, white);
      R(ctx, -5, -24, 2, 1, greenD); R(ctx, 0, -24, 2, 1, greenD); R(ctx, 5, -24, 2, 1, greenD);
      R(ctx, -3, -33, 7, 3, white); R(ctx, -2, -31, 5, 2, skinD);
      // big arms
      R(ctx, -13, -30, 4, 13, greenD); R(ctx, 9, -30, 4, 13, green); R(ctx, -13, -19, 4, 3, skinD);
      if (attack) { R(ctx, 11, -27, 6, 4, green); R(ctx, 16, -27, 4, 4, skin); R(ctx, 17, -32, 6, 6, '#ffffff'); R(ctx, 18, -31, 4, 2, '#e6f3ff'); }
      else if (anim === 3) { R(ctx, -14, -34, 4, 8, greenD); R(ctx, 10, -35, 4, 8, green); R(ctx, 11, -36, 4, 3, skin); }
      else { R(ctx, 9, -19, 4, 3, skin); R(ctx, 10, -28, 5, 6, '#ffffff'); R(ctx, 11, -27, 3, 2, '#e6f3ff'); }
      // head
      R(ctx, -5, -39, 12, 10, skin); R(ctx, -4, -31, 10, 2, '#9c6b4e'); R(ctx, -6, -35, 2, 3, skinD);
      R(ctx, 0, -36, 2, 2, '#2a1a12'); R(ctx, 4, -36, 2, 2, '#2a1a12'); R(ctx, -1, -37, 3, 1, hairD); R(ctx, 4, -37, 3, 1, hairD);
      R(ctx, 6, -35, 2, 3, skinD); R(ctx, 2, -31, 5, 1, '#7a4a2a');
      // brown hair
      R(ctx, -6, -42, 12, 5, hair); R(ctx, -7, -40, 4, 7, hairD); R(ctx, 2, -42, 6, 3, hair); R(ctx, 5, -40, 2, 2, hair);
      R(ctx, -4, -41, 5, 1, hairL); R(ctx, 2, -41, 3, 1, hairL);
    } else if (id === 'lorraine') {
      const hair = '#d8b56a', hairD = '#b28d45', hairL = '#f0d58f', skin = '#f7cdaa', skinD = '#d9a17f', red = '#d92b4b', redD = '#9f1936', green = '#2e8b57', greenD = '#1c5e3a', greenL = '#45ad70', white = '#fff6ea', pink = '#ff7da0', tights = '#f1e8df', tightsD = '#cfc4ba', black = '#241a2a';
      const sw = anim === 1 ? 2 : anim === 2 ? -2 : 0;
      // legs
      if (anim === 3) { R(ctx, -4, -8, 2, 5, tights); R(ctx, -5, -4, 3, 3, black); R(ctx, 1, -9, 2, 5, tights); R(ctx, 1, -5, 3, 3, black); }
      else { R(ctx, -3 + sw, -8, 2, 6, tightsD); R(ctx, -4 + sw, -3, 3, 3, black); R(ctx, 1 - sw, -8, 2, 6, tights); R(ctx, 1 - sw, -3, 3, 3, black); }
      // dress
      R(ctx, -5, -12 + bob, 10, 6, green); R(ctx, -6, -8 + bob, 12, 2, greenD); R(ctx, -5, -7 + bob, 10, 1, white);
      R(ctx, -1, -12 + bob, 2, 5, red); R(ctx, 2, -11 + bob, 2, 3, greenL);
      R(ctx, -4, -19 + bob, 8, 8, red); R(ctx, -4, -19 + bob, 8, 1, white); R(ctx, -2, -20 + bob, 4, 2, white); R(ctx, -4, -14 + bob, 8, 1, redD);
      // arms
      R(ctx, -6, -18 + bob, 2, 6, skin); R(ctx, 4, -18 + bob, 2, 6, skin);
      if (attack) { R(ctx, 5, -18 + bob, 6, 2, skin); R(ctx, 9, -26 + bob, 2, 11, white); R(ctx, 9, -23 + bob, 2, 1, red); R(ctx, 9, -20 + bob, 2, 1, red); R(ctx, 9, -17 + bob, 2, 2, red); R(ctx, 9, -28 + bob, 4, 2, white); R(ctx, 11, -27 + bob, 2, 1, red); }
      // head
      R(ctx, -4, -26 + bob, 8, 8, skin); R(ctx, -4, -20 + bob, 7, 1, skinD);
      R(ctx, 2, -23 + bob, 1, 2, '#2a1a12'); R(ctx, -2, -23 + bob, 1, 2, '#2a1a12'); R(ctx, 1, -20 + bob, 2, 1, '#c94a5a'); R(ctx, -1, -21 + bob, 2, 1, '#ffb3c7'); R(ctx, 3, -21 + bob, 1, 1, '#ffb3c7');
      // hair and two bows
      R(ctx, -5, -27 + bob, 9, 3, hair); R(ctx, -6, -26 + bob, 3, 8, hairD); R(ctx, 3, -26 + bob, 2, 4, hair); R(ctx, -2, -26 + bob, 3, 2, hairL);
      R(ctx, -7, -29 + bob, 3, 3, pink); R(ctx, -6, -28 + bob, 1, 1, white); R(ctx, 4, -29 + bob, 3, 3, pink); R(ctx, 5, -28 + bob, 1, 1, white);
      R(ctx, -5, -26 + bob, 2, 1, hairD); R(ctx, 3, -26 + bob, 2, 1, pink);
    } else if (id === 'james') {
      const hair = '#ffe08a', hairD = '#d9ad4f', hairL = '#fff3bd', skin = '#f7cdaa', skinD = '#d9a17f', coat = '#3f7fd6', coatD = '#2b5ba3', white = '#fff6ea', red = '#e63946', redD = '#a82233', navy = '#2b3a67', boot = '#3d2b24';
      const sw = anim === 1 ? 2 : anim === 2 ? -2 : 0;
      if (anim === 3) { R(ctx, -3, -8, 3, 4, navy); R(ctx, -4, -4, 4, 4, boot); R(ctx, 1, -8, 3, 5, navy); R(ctx, 1, -4, 4, 4, boot); }
      else { R(ctx, -3 + sw, -8, 3, 5, navy); R(ctx, -4 + sw, -3, 4, 3, boot); R(ctx, 1 - sw, -8, 3, 5, navy); R(ctx, 1 - sw, -3, 4, 3, boot); }
      // coat
      R(ctx, -4, -17 + bob, 8, 9, coat); R(ctx, -5, -14 + bob, 10, 4, coat); R(ctx, -4, -10 + bob, 8, 2, coatD); R(ctx, -4, -8 + bob, 8, 2, white); R(ctx, 0, -17 + bob, 1, 8, coatD); R(ctx, 2, -13 + bob, 1, 1, '#ffd166'); R(ctx, 2, -10 + bob, 1, 1, '#ffd166');
      // scarf
      R(ctx, -5, -18 + bob, 10, 2, red); R(ctx, 1, -17 + bob, 2, 5, redD);
      // arms
      R(ctx, -6, -16 + bob, 2, 6, coatD); R(ctx, 4, -16 + bob, 2, 6, coat);
      if (attack) { R(ctx, 5, -15 + bob, 5, 2, coat); R(ctx, 8, -18 + bob, 4, 4, '#ffffff'); R(ctx, 9, -17 + bob, 2, 2, '#e6f3ff'); }
      else { R(ctx, 8, -16 + bob, 4, 4, '#ffffff'); R(ctx, 9, -15 + bob, 2, 2, '#e6f3ff'); }
      // head
      R(ctx, -4, -24 + bob, 8, 8, skin); R(ctx, -4, -18 + bob, 7, 1, skinD);
      R(ctx, 1, -21 + bob, 2, 2, '#2d7dd2'); R(ctx, 1, -21 + bob, 1, 1, '#ffffff'); R(ctx, 2, -18 + bob, 3, 1, '#c94a5a'); R(ctx, -2, -20 + bob, 2, 1, '#ffb3c7'); R(ctx, 3, -20 + bob, 1, 1, '#ffb3c7');
      // short curly blonde hair
      R(ctx, -5, -27 + bob, 4, 3, hair); R(ctx, 0, -28 + bob, 4, 3, hair); R(ctx, 3, -26 + bob, 3, 3, hair); R(ctx, -6, -25 + bob, 2, 4, hairD); R(ctx, -4, -24 + bob, 2, 2, hair);
      R(ctx, -1, -26 + bob, 3, 2, hairL); R(ctx, 4, -24 + bob, 2, 2, hairD); R(ctx, -3, -28 + bob, 2, 1, hairL); R(ctx, 2, -28 + bob, 2, 1, hairL);
    } else {
      // Louis the cavapoo
      const fur = '#e8b56a', furD = '#b98442', furL = '#ffe0a3', cream = '#fff0cf', nose = '#2a1a12', red = '#e63946';
      const wag = Math.floor((t || 0) * 10) % 2 === 0 ? -1 : 1;
      const sw = anim === 1 ? 2 : anim === 2 ? -2 : 0;
      R(ctx, -11, -13 + wag, 3, 3, fur); R(ctx, -13, -15 + wag, 3, 3, furL); R(ctx, -10, -10 + wag, 3, 3, furD);
      if (anim === 3) { R(ctx, -7, -6, 3, 5, furD); R(ctx, 3, -6, 3, 5, furD); R(ctx, -9, -8, 3, 4, fur); R(ctx, 0, -8, 3, 4, fur); }
      else { R(ctx, -7 + sw, -6, 3, 6, furD); R(ctx, 3 - sw, -6, 3, 6, furD); R(ctx, -6 - sw, -6, 3, 6, fur); R(ctx, 2 + sw, -6, 3, 6, fur); R(ctx, -8 - sw, -1, 4, 2, cream); R(ctx, -7 + sw, -1, 4, 2, cream); R(ctx, 0 + sw, -1, 4, 2, cream); R(ctx, 2 - sw, -1, 4, 2, cream); }
      R(ctx, -8, -12, 13, 8, fur); R(ctx, -8, -6, 12, 2, furD); R(ctx, -6, -13, 8, 3, furL); R(ctx, 0, -11, 5, 6, furD); R(ctx, -3, -9, 3, 4, "#f4c987");
      // collar and bell
      R(ctx, 2, -11, 5, 2, red); R(ctx, 5, -9, 2, 2, '#ffd166');
      // fluffy head
      R(ctx, 3, -15, 7, 7, fur); R(ctx, 6, -13, 4, 4, cream); R(ctx, 10, -12, 2, 2, nose); R(ctx, 6, -10, 3, 1, furD);
      R(ctx, 6, -13, 2, 2, '#2a1a12'); R(ctx, 6, -13, 1, 1, '#ffffff'); R(ctx, 3, -14, 3, 2, furL);
      if (attack) { R(ctx, 6, -8, 3, 3, '#ff8fab'); R(ctx, 8, -11, 2, 3, cream); R(ctx, 9, -11, 1, 1, nose); }
      R(ctx, 1, -15, 3, 6, furD); R(ctx, 2, -16, 3, 2, fur); R(ctx, 8, -15, 2, 4, furD);
      // tiny fluff curls
      R(ctx, 4, -16, 2, 2, furL); R(ctx, 7, -16, 2, 1, furL); R(ctx, -6, -13, 2, 2, furL); R(ctx, -2, -12, 2, 2, furL);
    }
  }

  function drawHero(ctx, id, x, y, dir, pose, t, scale) {
    scale = scale || 1; pose = pose || {};
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale * (dir < 0 ? -1 : 1), scale);
    paintHero(ctx, id, pose, t || 0);
    ctx.restore();
  }

  function drawFace(ctx, id, x, y) {
    // 14x14 HUD portrait, x,y top-left
    const t = 0;
    R(ctx, x, y, 14, 14, '#231a4d'); R(ctx, x, y, 14, 1, '#4b3a86'); R(ctx, x, y + 13, 14, 1, '#140f31');
    if (id === 'louis') {
      R(ctx, x + 2, y + 3, 10, 9, '#e8b56a'); R(ctx, x + 1, y + 3, 3, 6, '#b98442'); R(ctx, x + 10, y + 3, 3, 6, '#b98442');
      R(ctx, x + 5, y + 6, 5, 5, '#fff0cf'); R(ctx, x + 7, y + 7, 2, 2, '#2a1a12'); R(ctx, x + 4, y + 5, 2, 2, '#2a1a12'); R(ctx, x + 8, y + 5, 2, 2, '#2a1a12'); R(ctx, x + 7, y + 11, 2, 2, '#ff7da0'); R(ctx, x + 4, y + 12, 6, 2, '#e63946');
      return;
    }
    const hair = id === 'mama' ? '#ffd166' : id === 'dada' ? '#6b4226' : id === 'lorraine' ? '#d8b56a' : '#ffe08a';
    const hairD = id === 'mama' ? '#d69532' : id === 'dada' ? '#4a2c19' : id === 'lorraine' ? '#b28d45' : '#d9ad4f';
    const skin = id === 'dada' ? '#e3b18c' : '#f4c7a3';
    R(ctx, x + 3, y + 4, 8, 8, skin);
    R(ctx, x + 2, y + 2, 10, 4, hair); R(ctx, x + 2, y + 5, 3, 6, hairD); R(ctx, x + 11, y + 4, 2, 2, hair);
    if (id === 'mama') { R(ctx, x + 9, y + 6, 2, 5, hair); R(ctx, x + 3, y + 2, 4, 1, '#fff0a6'); R(ctx, x + 5, y + 8, 2, 1, '#4a86d8'); R(ctx, x + 9, y + 8, 2, 1, '#4a86d8'); R(ctx, x + 6, y + 10, 4, 1, '#d92b4b'); R(ctx, x + 1, y + 5, 3, 2, '#ffd166'); }
    else if (id === 'dada') { R(ctx, x + 3, y + 2, 8, 3, hair); R(ctx, x + 7, y + 10, 5, 2, '#9c6b4e'); R(ctx, x + 5, y + 7, 2, 1, '#2a1a12'); R(ctx, x + 9, y + 7, 2, 1, '#2a1a12'); R(ctx, x + 4, y + 1, 5, 1, '#8d5c38'); R(ctx, x + 3, y + 12, 8, 2, '#2a7a4f'); }
    else if (id === 'lorraine') { R(ctx, x + 1, y + 1, 3, 3, '#ff7da0'); R(ctx, x + 10, y + 1, 3, 3, '#ff7da0'); R(ctx, x + 5, y + 8, 2, 1, '#2a1a12'); R(ctx, x + 9, y + 8, 2, 1, '#2a1a12'); R(ctx, x + 7, y + 10, 3, 1, '#c94a5a'); R(ctx, x + 3, y + 10, 2, 1, '#ffb3c7'); }
    else { R(ctx, x + 2, y + 1, 4, 3, hair); R(ctx, x + 7, y + 1, 4, 3, hair); R(ctx, x + 2, y + 3, 2, 3, hairD); R(ctx, x + 5, y + 8, 2, 2, '#2d7dd2'); R(ctx, x + 9, y + 8, 2, 2, '#2d7dd2'); R(ctx, x + 7, y + 11, 3, 1, '#c94a5a'); R(ctx, x + 3, y + 12, 8, 2, '#3f7fd6'); }
  }

  // ------------------------------------------------------------------ enemies
  function paintEnemy(ctx, type, pose, t) {
    pose = pose || {};
    const walk = pose.walk || 0;
    const bob = Math.floor((t || 0) * 6) % 2;
    if (type === 'imp') {
      const lift = pose.hop ? 2 : 0;
      const sw = walk ? 2 : 0;
      if (!pose.hop) { R(ctx, -6 + sw, -3, 4, 3, '#161624'); R(ctx, 2 - sw, -3, 4, 3, '#161624'); }
      // lumpy coal body
      R(ctx, -6, -13 + lift, 12, 10, '#26263a'); R(ctx, -7, -11 + lift, 14, 6, '#26263a'); R(ctx, -5, -15 + lift, 10, 2, '#3a3a55');
      R(ctx, -8, -12 + lift, 2, 3, '#3a3a55'); R(ctx, 6, -12 + lift, 2, 3, '#3a3a55'); R(ctx, -4, -12 + lift, 4, 2, '#4a4a6a'); R(ctx, -5, -4 + lift, 10, 1, '#161624');
      // tiny Santa hat
      R(ctx, -3, -18 + lift, 6, 3, '#e63946'); R(ctx, -4, -16 + lift, 8, 2, '#fff6ea'); R(ctx, 3, -18 + lift, 2, 2, '#fff6ea');
      // face
      R(ctx, -4, -10 + lift, 3, 2, '#ffd166'); R(ctx, 1, -10 + lift, 3, 2, '#ffd166'); R(ctx, -3, -10 + lift, 1, 2, '#2a1a12'); R(ctx, 2, -10 + lift, 1, 2, '#2a1a12');
      R(ctx, -2, -6 + lift, 4, 1, '#fff6ea'); R(ctx, -1, -7 + lift, 1, 1, '#fff6ea'); R(ctx, 1, -7 + lift, 1, 1, '#fff6ea');
      if (!pose.hop) { R(ctx, -8, -10 + (walk ? -2 : 2), 2, 4, '#26263a'); R(ctx, 6, -10 + (walk ? 2 : -2), 2, 4, '#26263a'); }
    } else if (type === 'snowman') {
      const white = '#f8fbff', shade = '#c5dcf5', blue = '#93b6dd';
      // twig arms
      R(ctx, -11, -19 + bob, 3, 2, '#7a4a2a'); R(ctx, -14, -22 + bob, 2, 2, '#7a4a2a'); R(ctx, -13, -18 + bob, 2, 2, '#7a4a2a');
      R(ctx, 8, -20 - bob, 3, 2, '#7a4a2a'); R(ctx, 11, -23 - bob, 2, 2, '#7a4a2a'); R(ctx, 11, -19 - bob, 2, 2, '#7a4a2a');
      // snow balls
      R(ctx, -8, -9, 16, 9, white); R(ctx, -9, -7, 18, 5, white); R(ctx, -7, -2, 14, 2, shade); R(ctx, -7, -1, 10, 1, blue);
      R(ctx, -6, -17, 12, 8, white); R(ctx, -7, -15, 14, 5, white); R(ctx, -6, -10, 12, 1, shade); R(ctx, -5, -16, 4, 2, '#ffffff');
      // head
      R(ctx, -5, -25, 10, 8, white); R(ctx, -5, -18, 9, 1, shade); R(ctx, -3, -24, 3, 2, '#ffffff');
      R(ctx, -3, -23, 2, 2, '#1c1730'); R(ctx, 1, -23, 2, 2, '#1c1730'); R(ctx, 1, -23, 1, 1, '#ffffff');
      R(ctx, 2, -21, 3, 2, '#ff9f43'); R(ctx, 5, -21, 2, 1, '#ff8a2a');
      R(ctx, -2, -19, 4, 1, '#1c1730'); R(ctx, -1, -20, 1, 1, '#1c1730'); R(ctx, 1, -20, 1, 1, '#1c1730');
      // hat
      R(ctx, -5, -31, 10, 4, '#1c1730'); R(ctx, -7, -27, 14, 2, '#1c1730'); R(ctx, -5, -29, 10, 1, '#e63946'); R(ctx, -5, -30, 3, 1, '#3a3260');
      // scarf + buttons
      R(ctx, -6, -19, 12, 2, '#e63946'); R(ctx, -8, -18, 3, 7, '#c22b3d'); R(ctx, -9, -12, 3, 2, '#e63946');
      R(ctx, -1, -15, 2, 2, '#26263a'); R(ctx, -1, -11, 2, 2, '#26263a');
    } else {
      // toy soldier
      const sw = walk ? 2 : 0;
      // musket behind
      R(ctx, 7, -20 + bob, 2, 17, '#9c6b3a'); R(ctx, 7, -24 + bob, 2, 4, '#c8cfdb'); R(ctx, 6, -21 + bob, 4, 1, '#ffd166');
      // legs
      R(ctx, -4 + sw, -8, 3, 6, '#3455a0'); R(ctx, -5 + sw, -3, 4, 3, '#17131f'); R(ctx, 1 - sw, -8, 3, 6, '#2a4687'); R(ctx, 1 - sw, -3, 4, 3, '#17131f');
      // red coat
      R(ctx, -5, -17 + bob, 10, 10, '#d92b3f'); R(ctx, -5, -9 + bob, 10, 2, '#a51e30'); R(ctx, -1, -17 + bob, 2, 10, '#fff6ea'); R(ctx, -5, -14 + bob, 10, 1, '#fff6ea');
      R(ctx, -5, -7 + bob, 10, 1, '#ffd166'); R(ctx, 1, -13 + bob, 2, 2, '#ffd166'); R(ctx, 1, -10 + bob, 2, 2, '#ffd166');
      // arms
      R(ctx, -8, -16 + bob, 3, 7, '#b22135'); R(ctx, -8, -9 + bob, 3, 2, '#fff6ea'); R(ctx, 5, -16 + bob, 3, 7, '#d92b3f'); R(ctx, 5, -9 + bob, 3, 2, '#fff6ea');
      // head
      R(ctx, -3, -22 + bob, 6, 5, '#f4c7a3'); R(ctx, -3, -19 + bob, 6, 1, '#d49a78'); R(ctx, 1, -21 + bob, 1, 2, '#2a1a12'); R(ctx, -2, -21 + bob, 1, 2, '#2a1a12'); R(ctx, 0, -19 + bob, 2, 1, '#c94a5a'); R(ctx, -3, -20 + bob, 1, 1, '#ffb3c7');
      // tall hat
      R(ctx, -4, -29 + bob, 8, 7, '#1c1730'); R(ctx, -6, -23 + bob, 12, 2, '#1c1730'); R(ctx, -4, -25 + bob, 8, 1, '#ffd166'); R(ctx, -3, -28 + bob, 3, 1, '#3a3260');
    }
  }

  function drawEnemy(ctx, type, x, y, dir, pose, t) {
    pose = pose || {};
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir < 0) ctx.scale(-1, 1);
    withTint(pose.hitFlash ? '#ffffff' : null, function () { paintEnemy(ctx, type, pose, t || 0); });
    ctx.restore();
  }

  // ------------------------------------------------------------------ gift pile barricade
  function paintGiftPile(ctx, hp, maxHp, t) {
    const wob = Math.floor((t || 0) * 2) % 2;
    // candy cane posts
    for (let i = 0; i < 13; i++) R(ctx, -15, -40 + i, 3, 1, (Math.floor(i / 3) % 2 === 0) ? '#fff6ea' : '#e63946');
    for (let i = 0; i < 13; i++) R(ctx, 12, -40 + i, 3, 1, (Math.floor(i / 3) % 2 === 0) ? '#fff6ea' : '#e63946');
    R(ctx, -15, -43, 6, 3, '#fff6ea'); R(ctx, -12, -41, 3, 1, '#e63946'); R(ctx, 9, -43, 6, 3, '#fff6ea'); R(ctx, 12, -41, 3, 1, '#e63946');
    // bottom gift
    R(ctx, -11, -16, 22, 16, '#2a8a58'); R(ctx, -11, -16, 22, 2, '#54b57e'); R(ctx, -11, -6, 22, 6, '#1e6b44');
    R(ctx, -2, -16, 4, 16, '#ffd166'); R(ctx, -3, -12 + wob, 6, 5, '#ffe9a8'); R(ctx, -3, -10 + wob, 6, 1, '#c98a2e');
    // middle gift
    R(ctx, -8, -29, 17, 13, '#d92b3f'); R(ctx, -8, -29, 17, 2, '#ff6978'); R(ctx, -8, -20, 17, 4, '#a51e30');
    R(ctx, -1, -29, 4, 13, '#fff6ea'); R(ctx, 0, -21, 2, 2, '#ffd166');
    // top gift
    R(ctx, -7, -38, 14, 9, '#3f6fc9'); R(ctx, -7, -38, 14, 2, '#79a0ec'); R(ctx, -1, -38, 3, 9, '#ffd166');
    R(ctx, -5, -44, 4, 4, '#ffd166'); R(ctx, 1, -44, 4, 4, '#ffd166'); R(ctx, -1, -43, 2, 2, '#fff0a6');
    // snow cap
    R(ctx, -7, -45, 14, 2, '#f8fbff'); R(ctx, 2, -45, 4, 1, '#d6e8ff');
    // damage marks
    if (hp < maxHp) { R(ctx, 3, -26, 4, 1, '#4a1a22'); R(ctx, 5, -25, 1, 3, '#4a1a22'); R(ctx, -6, -13, 4, 1, '#123f27'); }
    if (hp <= 2) { R(ctx, -7, -36, 1, 4, '#17325f'); R(ctx, 3, -15, 1, 4, '#123f27'); }
  }

  function drawGiftPile(ctx, x, y, hp, maxHp, hitFlash, t) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    withTint(hitFlash ? '#ffffff' : null, function () { paintGiftPile(ctx, hp, maxHp, t); });
    ctx.restore();
  }

  // ------------------------------------------------------------------ Santa
  function drawSanta(ctx, x, y, dir, t, pose) {
    pose = pose || {}; const wave = pose.wave && Math.floor((t || 0) * 5) % 2 === 0;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (dir < 0) ctx.scale(-1, 1);
    // sack
    R(ctx, -24, -34, 16, 26, '#8a5a3a'); R(ctx, -22, -38, 12, 7, '#a06b45'); R(ctx, -20, -42, 8, 5, '#b67b4f'); R(ctx, -18, -12, 8, 3, '#6b4226'); R(ctx, -16, -28, 3, 10, '#ffd166');
    R(ctx, -19, -3, 38, 3, '#c22b3d'); R(ctx, 18, -9, 5, 7, '#c22b3d'); R(ctx, 22, -10, 3, 3, '#c22b3d'); R(ctx, 21, -7, 3, 3, '#c22b3d');
    // boots and legs
    R(ctx, -9, -9, 8, 6, '#1c1730'); R(ctx, -11, -4, 11, 4, '#1c1730'); R(ctx, 2, -9, 8, 6, '#1c1730'); R(ctx, 2, -4, 11, 4, '#1c1730');
    // suit
    R(ctx, -11, -31, 23, 23, '#d92b3f'); R(ctx, -11, -31, 5, 20, '#b22135'); R(ctx, 7, -29, 5, 19, '#f04a5b');
    R(ctx, -12, -16, 25, 3, '#1c1730'); R(ctx, -3, -17, 6, 5, '#ffd166'); R(ctx, -1, -16, 2, 3, '#fff0a6');
    R(ctx, -12, -10, 25, 3, '#fff6ea'); R(ctx, 0, -31, 2, 15, '#fff6ea');
    // arms
    R(ctx, -16, -30, 5, 15, '#d92b3f'); R(ctx, -17, -17, 6, 4, '#fff6ea');
    if (wave) { R(ctx, 9, -38, 5, 12, '#d92b3f'); R(ctx, 10, -43, 6, 6, '#fff6ea'); R(ctx, 12, -46, 3, 3, '#f4c7a3'); }
    else { R(ctx, 10, -29, 5, 14, '#d92b3f'); R(ctx, 10, -16, 6, 4, '#fff6ea'); }
    // head and beard
    R(ctx, -8, -42, 17, 11, '#f4c7a3'); R(ctx, -8, -37, 3, 4, '#ffb3c7');
    R(ctx, -4, -38, 2, 2, '#2a1a12'); R(ctx, 2, -38, 2, 2, '#2a1a12'); R(ctx, 0, -36, 3, 2, '#e3a17d');
    R(ctx, -9, -37, 19, 5, '#f8fbff'); R(ctx, -11, -33, 22, 3, '#f8fbff'); R(ctx, -9, -31, 4, 8, '#e6eefc'); R(ctx, 6, -31, 4, 8, '#e6eefc');
    R(ctx, -8, -31, 17, 5, '#ffffff'); R(ctx, -5, -26, 11, 4, '#f1f6ff'); R(ctx, -2, -22, 5, 3, '#e6eefc'); R(ctx, 0, -35, 3, 2, '#ffb3c7');
    R(ctx, -7, -34, 5, 2, '#ffffff'); R(ctx, 2, -34, 5, 2, '#ffffff');
    // hat
    R(ctx, -10, -46, 20, 5, '#d92b3f'); R(ctx, -11, -42, 22, 4, '#fff6ea'); R(ctx, -8, -49, 14, 4, '#d92b3f'); R(ctx, 4, -52, 7, 4, '#d92b3f'); R(ctx, 10, -51, 4, 4, '#fff6ea'); R(ctx, -8, -45, 10, 1, '#f04a5b');
    ctx.restore();
  }

  // ------------------------------------------------------------------ bosses
  function paintGolem(ctx, pose, t) {
    const cookie = '#c9874b', dark = '#8f552b', light = '#e6ad72', icing = '#fff6ea', icingD = '#d8e4f2', choc = '#3a2014';
    const hop = pose.state === 'hop';
    const throwPose = pose.state === 'throw';
    const armY = (hop || throwPose) ? -50 : -40;
    // arms
    R(ctx, -28, armY, 9, 18, cookie); R(ctx, -29, armY + 15, 11, 8, cookie); R(ctx, -27, armY + 1, 3, 12, light); R(ctx, 19, armY, 9, 18, cookie); R(ctx, 18, armY + 15, 11, 8, cookie); R(ctx, 23, armY + 2, 3, 11, light);
    R(ctx, -28, armY + 7, 9, 3, icing); R(ctx, 19, armY + 7, 9, 3, icing);
    // legs + icing cuffs
    R(ctx, -22, -12, 14, 12, cookie); R(ctx, 8, -12, 14, 12, cookie); R(ctx, -22, -6, 14, 2, dark); R(ctx, 8, -6, 14, 2, dark);
    R(ctx, -23, -4, 16, 4, icing); R(ctx, 7, -4, 16, 4, icing); R(ctx, -20, -1, 10, 1, icingD); R(ctx, 10, -1, 10, 1, icingD);
    // torso
    R(ctx, -20, -44, 40, 34, cookie); R(ctx, -22, -39, 2, 24, cookie); R(ctx, 20, -39, 2, 24, cookie); R(ctx, -20, -44, 40, 4, light); R(ctx, -20, -14, 40, 4, dark);
    R(ctx, -17, -41, 12, 4, light); R(ctx, -18, -12, 14, 2, icing); R(ctx, 4, -12, 14, 2, icing);
    // zigzag icing
    for (let i = 0; i < 6; i++) { R(ctx, -18 + i * 6, -19 - (i % 2 ? 3 : 0), 3, 3, icing); R(ctx, -16 + i * 6, -16 + (i % 2 ? 3 : 0), 3, 3, icing); }
    // gumdrop buttons
    Rc(ctx, 0, -37, 6, 6, '#d92b3f'); Rc(ctx, -1, -38, 2, 2, '#ff8fab'); Rc(ctx, 0, -28, 6, 6, '#2a9d5c'); Rc(ctx, -1, -29, 2, 2, '#8ee08a');
    // head
    R(ctx, -14, -62, 28, 22, cookie); R(ctx, -16, -58, 2, 14, cookie); R(ctx, 14, -58, 2, 14, cookie); R(ctx, -14, -64, 28, 4, icing); R(ctx, -10, -60, 8, 3, light);
    for (let i = 0; i < 5; i++) R(ctx, -14 + i * 6, -65 - (i % 2 ? 2 : 0), 4, 3, icing);
    R(ctx, -9, -53, 5, 5, choc); R(ctx, 4, -53, 5, 5, choc); R(ctx, -8, -53, 2, 2, '#ffffff'); R(ctx, 5, -53, 2, 2, '#ffffff');
    R(ctx, -11, -56, 7, 2, dark); R(ctx, 4, -56, 7, 2, dark); R(ctx, -3, -49, 6, 3, dark);
    R(ctx, -12, -48, 3, 3, '#ff8fab'); R(ctx, 9, -48, 3, 3, '#ff8fab'); R(ctx, -1, -48, 2, 2, icing);
    // crumbs / icing drips
    R(ctx, -18, -34, 2, 3, icingD); R(ctx, 16, -38, 2, 3, icingD); R(ctx, 8, -22, 3, 2, dark);
  }

  function paintFrost(ctx, pose, t) {
    const ice = '#4aa8e8', iceD = '#2f78b8', iceL = '#9fe4ff', pale = '#dff6ff', white = '#ffffff', scarf = '#8b6fe8';
    const f = pose.facing || 1;
    // staff arm (towards facing side)
    R(ctx, 20 * f - 2, -64, 3, 54, '#c9a06a'); R(ctx, 19 * f - 3, -68, 8, 8, iceL); R(ctx, 20 * f, -70, 3, 12, pale); R(ctx, 17 * f - 1, -66, 12, 3, pale);
    R(ctx, 15 * f - 1, -42, 8, 13, ice); R(ctx, 15 * f - 1, -31, 7, 4, white);
    // other arm
    R(ctx, -22, -40, 7, 14, ice); R(ctx, -23, -29, 8, 4, white);
    // robe / swirled ice tail
    R(ctx, -12, -38, 24, 17, ice); R(ctx, -10, -22, 20, 10, iceD); R(ctx, -7, -13, 14, 6, iceD); R(ctx, -4, -8, 8, 6, '#245f9a');
    R(ctx, -2, -4, 4, 4, '#1b4b7d'); R(ctx, 8, -5, 4, 4, '#245f9a'); R(ctx, -11, -5, 3, 4, '#245f9a');
    R(ctx, 6, -36, 5, 14, iceL); R(ctx, -9, -37, 4, 10, '#6fc4f5'); R(ctx, -10, -22, 20, 2, iceL);
    // snowflake marks on robe
    R(ctx, -7, -32, 2, 2, pale); R(ctx, -8, -30, 4, 1, pale); R(ctx, 2, -27, 2, 2, pale); R(ctx, 1, -25, 4, 1, pale);
    // cape shoulders
    R(ctx, -16, -39, 32, 5, pale); R(ctx, -17, -36, 5, 8, iceL); R(ctx, 12, -36, 5, 8, iceL); R(ctx, -7, -37, 4, 2, white);
    // floating ice crystals
    R(ctx, -21, -49, 3, 3, iceL); R(ctx, -25, -54, 2, 2, pale); R(ctx, 14, -52, 2, 2, iceL);
    // head
    R(ctx, -10, -56, 20, 16, pale); R(ctx, -10, -43, 20, 3, iceL); R(ctx, 6, -54, 4, 3, white);
    R(ctx, -6, -51, 3, 3, '#123a6b'); R(ctx, 3, -51, 3, 3, '#123a6b'); R(ctx, -6, -51, 1, 1, white); R(ctx, 3, -51, 1, 1, white);
    R(ctx, -8, -53, 5, 1, iceD); R(ctx, 3, -53, 5, 1, iceD); R(ctx, -1, -47, 4, 2, iceD); R(ctx, -3, -46, 2, 1, iceD); R(ctx, 3, -46, 2, 1, iceD);
    R(ctx, -9, -48, 2, 2, '#9fd4ff'); R(ctx, 8, -48, 2, 2, '#9fd4ff');
    // icicle beard
    R(ctx, -10, -44, 3, 8, white); R(ctx, -7, -44, 3, 12, white); R(ctx, -4, -44, 3, 8, iceL); R(ctx, -1, -44, 3, 13, white); R(ctx, 2, -44, 3, 9, iceL); R(ctx, 5, -44, 3, 11, white); R(ctx, 8, -44, 2, 7, iceL);
    // scarf
    R(ctx, -12, -44, 24, 3, scarf); R(ctx, 9, -42, 4, 10, scarf); R(ctx, 9, -33, 5, 3, '#6a51c4');
    // crown of icicles
    R(ctx, -12, -59, 24, 3, ice); R(ctx, -12, -64, 4, 6, iceL); R(ctx, -6, -69, 4, 11, pale); R(ctx, -1, -67, 4, 9, iceL); R(ctx, 5, -68, 4, 10, pale); R(ctx, 10, -63, 3, 5, iceL);
  }

  function paintKrampus(ctx, pose, t) {
    const fur = '#4a3342', furD = '#342330', furL = '#6b4a5c', horn = '#d9c7b0', hornL = '#f0e0cc', gold = '#ffd166', dark = '#17111c', sack = '#8a5a3a', sackL = '#a06b45', sackD = '#6b4226';
    const slam = pose.state === 'slam';
    // sack on back
    R(ctx, -33, -46, 16, 25, sack); R(ctx, -36, -40, 4, 16, sackD); R(ctx, -31, -52, 13, 8, sackL); R(ctx, -27, -55, 7, 4, '#c08a5a'); R(ctx, -23, -47, 4, 4, '#e63946'); R(ctx, -29, -32, 6, 3, sackD); R(ctx, -28, -40, 2, 6, gold);
    // chain
    R(ctx, -25, -24, 8, 3, '#9aa0b5'); R(ctx, -19, -22, 5, 3, '#c5cbdc'); R(ctx, -28, -21, 4, 3, '#6f768a');
    // legs
    R(ctx, -18, -23, 12, 18, fur); R(ctx, 6, -23, 12, 18, fur); R(ctx, -17, -21, 4, 13, furL); R(ctx, 7, -21, 4, 13, furL);
    R(ctx, -19, -7, 14, 7, dark); R(ctx, 5, -7, 14, 7, dark); R(ctx, -17, -6, 4, 2, '#3a2a36'); R(ctx, 7, -6, 4, 2, '#3a2a36');
    // torso
    R(ctx, -18, -48, 36, 27, fur); R(ctx, -20, -44, 2, 19, furD); R(ctx, 18, -44, 2, 19, furD); R(ctx, -10, -45, 20, 11, furL); R(ctx, -18, -30, 36, 4, '#241722'); R(ctx, -5, -31, 10, 6, gold); R(ctx, -2, -29, 4, 2, '#8a5a1a'); R(ctx, -8, -40, 3, 6, '#5a3a4a'); R(ctx, 6, -39, 3, 5, '#5a3a4a');
    // arms
    const armY = slam ? -50 : -42;
    R(ctx, -28, armY, 9, 20, fur); R(ctx, 19, armY, 9, 20, fur); R(ctx, -27, armY + 1, 3, 12, furL); R(ctx, 24, armY + 2, 3, 12, furL);
    R(ctx, -28, armY + 17, 9, 6, furD); R(ctx, 19, armY + 17, 9, 6, furD); R(ctx, -28, armY + 21, 3, 3, hornL); R(ctx, -23, armY + 21, 3, 3, hornL); R(ctx, 20, armY + 21, 3, 3, hornL); R(ctx, 25, armY + 21, 3, 3, hornL);
    // ears and horns
    R(ctx, -18, -62, 6, 4, furD); R(ctx, 12, -62, 6, 4, furD);
    R(ctx, -16, -67, 5, 9, horn); R(ctx, -20, -73, 6, 8, horn); R(ctx, -18, -77, 8, 5, hornL); R(ctx, 11, -67, 5, 9, horn); R(ctx, 14, -73, 6, 8, horn); R(ctx, 10, -77, 8, 5, hornL);
    // head
    R(ctx, -12, -64, 24, 19, fur); R(ctx, -14, -60, 2, 10, furD); R(ctx, 12, -60, 2, 10, furD); R(ctx, -10, -62, 7, 3, furL);
    R(ctx, -2, -54, 13, 8, furL); R(ctx, 8, -55, 4, 4, dark); R(ctx, 1, -50, 11, 3, dark); R(ctx, 2, -50, 2, 2, '#fff6ea'); R(ctx, 6, -50, 2, 2, '#fff6ea'); R(ctx, 4, -48, 5, 5, '#e63946');
    R(ctx, -7, -59, 5, 4, gold); R(ctx, 2, -59, 5, 4, gold); R(ctx, -5, -59, 2, 4, dark); R(ctx, 4, -59, 2, 4, dark); R(ctx, -8, -61, 6, 2, furD); R(ctx, 2, -61, 6, 2, furD);
    // shaggy chest tufts
    R(ctx, -14, -44, 3, 4, fur); R(ctx, 11, -44, 3, 4, fur); R(ctx, -8, -46, 3, 3, furL); R(ctx, 4, -45, 3, 3, furL);
  }

  function drawBoss(ctx, type, x, y, pose, t) {
    pose = pose || {};
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (pose.facing < 0) ctx.scale(-1, 1);
    withTint(pose.hitFlash ? '#ffffff' : null, function () {
      if (type === 'golem') paintGolem(ctx, pose, t || 0);
      else if (type === 'frost') paintFrost(ctx, pose, t || 0);
      else paintKrampus(ctx, pose, t || 0);
    });
    ctx.restore();
  }

  return {
    drawText: drawText, textWidth: textWidth,
    drawHeart: drawHeart, drawSnowflake: drawSnowflake, drawStar: drawStar, drawCocoa: drawCocoa, drawBell: drawBell, drawCandyCane: drawCandyCane,
    drawHero: drawHero, drawFace: drawFace, drawEnemy: drawEnemy, drawGiftPile: drawGiftPile, drawSanta: drawSanta, drawBoss: drawBoss,
    _internal: { paintHero: paintHero, R: R, Rc: Rc, pixelCircle: pixelCircle, withTint: withTint }
  };
})();
