/* Santa's Sleigh Squad - core.js
 * Rules, state, physics, stage data, audio and saving. No DOM drawing here.
 */
const Core = (function () {
  'use strict';

  const W = 384, H = 216, GROUND_Y = 182, GRAVITY = 620;
  const SAVE_KEY = 'sleighSquad.save.v1';
  const SAVE_VERSION = 1;

  // ------------------------------------------------------------------ helpers
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad(n, l) { let s = String(n); while (s.length < l) s = '0' + s; return s; }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function rectsOverlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function circleRect(cx, cy, r, b) {
    const dx = clamp(cx, b.x, b.x + b.w) - cx;
    const dy = clamp(cy, b.y, b.y + b.h) - cy;
    return dx * dx + dy * dy <= r * r;
  }

  // ------------------------------------------------------------------ heroes
  const HEROES = [
    {
      id: 'mama', name: 'MAMA', role: 'CANDY CHARMER',
      weaponName: 'CANDY BOOMERANG', weaponLine: 'CANDY BOOMERANG - 2 DMG, RETURNS',
      specialName: 'MISTLETOE KISS', specialLine: 'MISTLETOE KISS - HEAL 1 + BURST',
      speed: 98, jump: 222, maxJumps: 1, hp: 6, cd: 0.44, scd: 8,
      hw: 7, ph: 34, attackLabel: 'THROW', color: '#ff7da0', dark: '#5a1f4d'
    },
    {
      id: 'dada', name: 'DADA', role: 'HEAVY HITTER',
      weaponName: 'MEGA SNOWBALL', weaponLine: 'MEGA SNOWBALL - 3 DMG SPLASH',
      specialName: 'DAD QUAKE', specialLine: 'DAD QUAKE - 7 DMG NEARBY',
      speed: 82, jump: 210, maxJumps: 1, hp: 7, cd: 0.64, scd: 10,
      hw: 9, ph: 37, attackLabel: 'THROW', color: '#ffb054', dark: '#234a37'
    },
    {
      id: 'lorraine', name: 'LORRAINE', role: 'CANDY NINJA',
      weaponName: 'CANDY CANE SWIPE', weaponLine: 'CANDY SWIPE - 2 DMG, FAST',
      specialName: 'BOW BARRAGE', specialLine: 'BOW BARRAGE - 5 CANDY STARS',
      speed: 122, jump: 232, maxJumps: 2, hp: 5, cd: 0.30, scd: 7,
      hw: 5, ph: 26, attackLabel: 'SWING', color: '#ffd166', dark: '#7a2738'
    },
    {
      id: 'james', name: 'JAMES CLARK', role: 'SNOWBALL ACE',
      weaponName: 'SNOWBALL', weaponLine: 'SNOWBALL - 2 DMG, QUICK',
      specialName: 'SNOWFLAKE SHIELD', specialLine: 'SNOWFLAKE SHIELD - 3 SEC SAFE',
      speed: 112, jump: 220, maxJumps: 2, hp: 5, cd: 0.34, scd: 9,
      hw: 5, ph: 23, attackLabel: 'THROW', color: '#6fd6ff', dark: '#1d3f7a'
    },
    {
      id: 'louis', name: 'LOUIS', role: 'ZOOMIE CAVAPOO',
      weaponName: 'JINGLE BELL', weaponLine: 'JINGLE BELL - BOUNCES, 2 DMG',
      specialName: 'ZOOMIES', specialLine: 'ZOOMIES - FAST + UNSTOPPABLE',
      speed: 136, jump: 242, maxJumps: 1, hp: 5, cd: 0.38, scd: 8,
      hw: 8, ph: 15, attackLabel: 'RING', color: '#f4b86a', dark: '#5a3a24'
    }
  ];

  function heroById(id) { for (const h of HEROES) if (h.id === id) return h; return HEROES[0]; }

  // ------------------------------------------------------------------ stage data
  const ENEMY_TYPES = {
    imp: { w: 14, h: 16, hp: 2, speed: 44, shoot: 0 },
    snowman: { w: 18, h: 26, hp: 3, speed: 18, shoot: 2.7 },
    toy: { w: 16, h: 24, hp: 3, speed: 28, shoot: 2.4 }
  };

  const GY = GROUND_Y;
  const STAGES = [
    {
      id: 'candy', name: 'CANDY CANE LANE', tag: 'STAGE 1', theme: 'candy', width: 2440, music: 'stage1', speedScale: 1.0,
      platforms: [
        { x: 320, y: 152, w: 76 }, { x: 500, y: 126, w: 60 }, { x: 620, y: 152, w: 64 },
        { x: 860, y: 152, w: 82 }, { x: 1060, y: 126, w: 64 }, { x: 1230, y: 152, w: 76 },
        { x: 1500, y: 152, w: 72 }, { x: 1680, y: 126, w: 68 }, { x: 1820, y: 152, w: 64 }, { x: 1960, y: 152, w: 56 }
      ],
      barricades: [720, 1400],
      enemies: [
        ['imp', 250], ['imp', 400], ['snowman', 560], ['imp', 640],
        ['imp', 840], ['snowman', 960], ['imp', 1080], ['snowman', 1200], ['imp', 1310],
        ['toy', 1520], ['snowman', 1660], ['imp', 1800], ['snowman', 1920], ['toy', 2010]
      ],
      flakes: [[280, GY - 11], [344, 141], [420, GY - 11], [532, 114], [600, GY - 11], [664, GY - 11], [800, GY - 11], [906, 141], [1000, GY - 11], [1094, 114], [1180, GY - 11], [1268, 141], [1340, GY - 11], [1544, 141], [1660, GY - 11], [1716, 114], [1856, 141], [1940, GY - 11], [2010, GY - 11], [2140, GY - 11], [2220, GY - 11], [2300, GY - 11]],
      cocoas: [[1330, GY - 11], [2100, GY - 11]],
      boss: { type: 'golem', xOff: 282, name: 'GINGERBREAD GOLEM', tag: 'THE COOKIE CRUSHER', hp: 30 }
    },
    {
      id: 'frost', name: 'FROSTY FOREST', tag: 'STAGE 2', theme: 'frost', width: 2700, music: 'stage2', speedScale: 1.04,
      platforms: [
        { x: 300, y: 152, w: 72 }, { x: 468, y: 126, w: 64 }, { x: 636, y: 152, w: 70 },
        { x: 900, y: 152, w: 82 }, { x: 1060, y: 126, w: 60 }, { x: 1216, y: 152, w: 78 }, { x: 1390, y: 152, w: 62 },
        { x: 1640, y: 152, w: 78 }, { x: 1810, y: 126, w: 66 }, { x: 1970, y: 152, w: 76 }, { x: 2130, y: 126, w: 56 }, { x: 2230, y: 152, w: 52 }
      ],
      barricades: [800, 1560],
      enemies: [
        ['imp', 230], ['snowman', 340], ['toy', 470], ['imp', 590], ['snowman', 700],
        ['toy', 900], ['imp', 1000], ['snowman', 1100], ['imp', 1200], ['toy', 1300], ['imp', 1400], ['snowman', 1490],
        ['toy', 1680], ['imp', 1770], ['snowman', 1870], ['toy', 1980], ['imp', 2070], ['snowman', 2160], ['imp', 2250]
      ],
      flakes: [[280, GY - 11], [336, 141], [410, GY - 11], [500, 114], [580, GY - 11], [670, GY - 11], [730, GY - 11], [910, 141], [980, GY - 11], [1090, 114], [1180, GY - 11], [1256, 141], [1330, GY - 11], [1450, GY - 11], [1660, GY - 11], [1680, 141], [1780, GY - 11], [1844, 114], [1990, GY - 11], [2030, 141], [2158, 114], [2200, GY - 11], [2260, GY - 11], [2350, GY - 11], [2430, GY - 11]],
      cocoas: [[1460, GY - 11], [2220, GY - 11]],
      boss: { type: 'frost', xOff: 200, name: 'JACK FROST', tag: 'THE ICY TRICKSTER', hp: 40 }
    },
    {
      id: 'workshop', name: 'NORTH POLE WORKSHOP', tag: 'STAGE 3', theme: 'workshop', width: 3000, music: 'stage3', speedScale: 1.07,
      platforms: [
        { x: 290, y: 152, w: 76 }, { x: 450, y: 124, w: 64 }, { x: 610, y: 152, w: 68 }, { x: 790, y: 126, w: 56 },
        { x: 950, y: 152, w: 82 }, { x: 1120, y: 124, w: 64 }, { x: 1280, y: 152, w: 74 }, { x: 1440, y: 152, w: 70 },
        { x: 1590, y: 124, w: 60 }, { x: 1820, y: 152, w: 80 }, { x: 1980, y: 124, w: 64 }, { x: 2140, y: 152, w: 76 },
        { x: 2300, y: 124, w: 60 }, { x: 2420, y: 152, w: 70 }
      ],
      barricades: [860, 1700],
      enemies: [
        ['imp', 220], ['toy', 330], ['snowman', 440], ['imp', 550], ['toy', 650], ['snowman', 760],
        ['toy', 960], ['imp', 1060], ['snowman', 1160], ['toy', 1260], ['imp', 1360], ['snowman', 1460], ['toy', 1560],
        ['imp', 1820], ['toy', 1920], ['snowman', 2020], ['imp', 2120], ['toy', 2220], ['snowman', 2310], ['imp', 2400], ['toy', 2480], ['snowman', 2550]
      ],
      flakes: [[270, GY - 11], [328, 141], [410, GY - 11], [482, 113], [580, GY - 11], [646, GY - 11], [730, GY - 11], [818, 115], [940, GY - 11], [992, 141], [1080, GY - 11], [1152, 113], [1240, GY - 11], [1318, 141], [1400, GY - 11], [1476, 141], [1580, GY - 11], [1620, 113], [1740, GY - 11], [1860, GY - 11], [1900, 141], [2012, 113], [2090, GY - 11], [2180, 141], [2260, GY - 11], [2330, 113], [2456, 141], [2540, GY - 11], [2630, GY - 11], [2720, GY - 11], [2820, GY - 11]],
      cocoas: [[1580, GY - 11], [2080, GY - 11], [2560, GY - 11]],
      boss: { type: 'krampus', xOff: 282, name: 'KRAMPUS', tag: 'THE GIFT THIEF', hp: 48 }
    }
  ];

  // ------------------------------------------------------------------ saving
  function freshSave() {
    return { version: SAVE_VERSION, unlocked: 1, cleared: [false, false, false], bestScores: [0, 0, 0], bestTimes: [0, 0, 0], hero: 'mama', sound: true, totalFlakes: 0 };
  }

  function loadSave() {
    const base = freshSave();
    try {
      if (typeof localStorage === 'undefined') return base;
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || o.version !== SAVE_VERSION) return base;
      base.unlocked = clamp(parseInt(o.unlocked, 10) || 1, 1, 3);
      if (Array.isArray(o.cleared)) base.cleared = [0, 1, 2].map(function (i) { return !!o.cleared[i]; });
      if (Array.isArray(o.bestScores)) base.bestScores = [0, 1, 2].map(function (i) { const n = Number(o.bestScores[i]); return isFinite(n) && n > 0 ? Math.floor(n) : 0; });
      if (Array.isArray(o.bestTimes)) base.bestTimes = [0, 1, 2].map(function (i) { const n = Number(o.bestTimes[i]); return isFinite(n) && n > 0 ? n : 0; });
      base.hero = heroById(o.hero).id;
      base.sound = o.sound !== false;
      base.totalFlakes = Math.max(0, Math.floor(Number(o.totalFlakes) || 0));
    } catch (e) { return freshSave(); }
    return base;
  }

  const Save = {
    key: SAVE_KEY,
    data: loadSave(),
    persist: function () {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* private mode: play on without saving */ }
    },
    resetAdventure: function () {
      const d = this.data;
      d.unlocked = 1; d.cleared = [false, false, false];
      this.persist();
    }
  };

  // ------------------------------------------------------------------ sound (Web Audio API, all synthesised)
  const Sound = (function () {
    let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
    let muted = false, paused = false, timer = null, step = 0, nextTime = 0, track = 'none';

    const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
    function midi(name) {
      const m = /^([A-G]#?)(\d)$/.exec(name); if (!m) return 0;
      return 12 * (parseInt(m[2], 10) + 1) + NOTE[m[1]];
    }
    function pat(spec) {
      const out = [];
      spec.trim().split(/\s+/).forEach(function (tok) {
        const p = tok.split(':'); const n = p[0] === 'r' ? 0 : midi(p[0]); const len = parseInt(p[1], 10) || 1;
        for (let i = 0; i < len; i++) out.push(i === 0 ? n : 0);
      });
      while (out.length < 64) out.push(0);
      return out.slice(0, 64);
    }
    function bassLine(roots) {
      const out = new Array(64).fill(0);
      roots.forEach(function (r, bar) {
        const b = midi(r + '2');
        [0, 2, 4, 6].forEach(function (s, i) { out[bar * 8 + s] = i % 2 === 0 ? b : b + 7; });
      });
      return out;
    }
    const TRACKS = {
      title: { bpm: 112, drums: false, lead: pat('E4:1 E4:1 E4:2 r:2 E4:1 E4:1 E4:2 r:1 E4:1 G4:1 C4:1 D4:2 E4:4 r:4 F4:1 F4:1 F4:1 F4:1 F4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:2 r:1 G4:2 r:5 E4:1 E4:1 E4:1 r:1 E4:1 E4:1 E4:1 r:1 E4:1 G4:1 C4:1 D4:2 E4:4 r:4 F4:1 F4:1 F4:1 F4:1 F4:1 E4:1 E4:1 E4:1 G4:1 G4:1 F4:1 D4:1 C4:4 r:4'), bass: bassLine(['C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']) },
      stage1: { bpm: 138, drums: true, lead: pat('E4:1 E4:1 E4:2 r:2 E4:1 E4:1 E4:2 r:1 E4:1 G4:1 C4:1 D4:2 E4:4 r:4 F4:1 F4:1 F4:1 F4:1 F4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:2 r:1 G4:2 r:5 E4:1 E4:1 E4:1 r:1 E4:1 E4:1 E4:1 r:1 E4:1 G4:1 C4:1 D4:2 E4:4 r:4 F4:1 F4:1 F4:1 F4:1 F4:1 E4:1 E4:1 E4:1 G4:1 G4:1 F4:1 D4:1 C4:4 r:4'), bass: bassLine(['C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']) },
      stage2: { bpm: 144, drums: true, lead: pat('C5:1 E5:1 G5:2 E5:1 G5:1 C6:2 r:2 G5:1 E5:1 D5:1 E5:2 r:1 F5:1 A5:1 C6:2 A5:1 F5:1 D5:2 r:2 E5:1 G5:1 B5:1 C6:2 r:1 C5:1 E5:1 G5:1 E5:1 C5:1 E5:1 G5:2 r:2 A5:1 F5:1 D5:1 F5:2 r:1 B4:1 D5:1 G5:2 F5:1 E5:1 D5:2 r:2 C5:1 E5:1 G5:1 C6:2 r:1 C6:2 G5:2 E5:2 C5:4 r:4 G5:1 E5:1 F5:1 D5:1 B4:1 D5:1 G5:4 r:4'), bass: bassLine(['C', 'C', 'F', 'G', 'C', 'F', 'G', 'C']) },
      stage3: { bpm: 146, drums: true, lead: pat('G4:1 C5:1 E5:1 G5:1 E5:1 C5:1 D5:2 r:2 E5:1 G5:1 C6:2 G5:1 E5:1 D5:2 r:2 F5:1 A5:1 C6:2 A5:1 F5:1 E5:1 D5:1 r:1 E5:1 G5:1 C6:2 r:4 G5:1 C6:1 E6:2 D6:1 C6:1 G5:2 r:2 A5:1 F5:1 C6:2 A5:1 F5:1 G5:2 r:2 E5:1 G5:1 C6:2 G5:1 E5:1 D5:1 F5:1 A5:1 G5:1 B5:1 D6:1 C6:4 r:4'), bass: bassLine(['C', 'C', 'F', 'G', 'C', 'F', 'G', 'C']) },
      boss: { bpm: 156, drums: true, lead: pat('A4:1 A4:1 C5:2 A4:1 E5:2 D5:1 C5:1 B4:2 A4:2 r:2 F4:1 A4:1 C5:2 A4:1 F5:2 E5:1 D5:1 C5:2 B4:2 r:2 G4:1 B4:1 D5:2 B4:1 G5:2 F5:1 E5:1 D5:2 C5:2 r:2 A4:1 C5:1 E5:2 A5:2 G5:1 E5:1 C5:2 D5:2 E5:2 A4:4 r:4 F4:1 A4:1 C5:1 F5:1 E5:1 D5:1 C5:1 B4:1 A4:2 E5:2 A5:4 r:4'), bass: bassLine(['A', 'A', 'F', 'G', 'A', 'A', 'F', 'A']) },
      ending: { bpm: 118, drums: false, lead: pat('C5:1 C5:1 C5:2 r:2 C5:1 C5:1 C5:2 r:1 C5:1 E5:1 G5:1 G5:2 F5:4 r:4 E5:1 E5:1 E5:1 E5:1 E5:1 D5:2 D5:1 r:2 D5:2 r:2 G5:2 r:5 C5:1 C5:1 C5:2 r:2 C5:1 C5:1 C5:2 r:1 C5:1 E5:1 G5:1 G5:2 F5:4 r:4 E5:1 E5:1 E5:1 E5:1 E5:1 D5:2 D5:1 r:2 G5:1 G5:1 F5:1 D5:1 C5:4 r:4'), bass: bassLine(['C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']) }
    };

    function applyVolume() {
      if (!ctx || !master) return;
      const target = (muted || paused) ? 0 : 0.85;
      try { master.gain.setTargetAtTime(target, ctx.currentTime, 0.025); } catch (e) { master.gain.value = target; }
    }

    function init() {
      if (ctx) { if (ctx.state === 'suspended' && !paused) { try { ctx.resume(); } catch (e) {} } return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = (muted || paused) ? 0 : 0.85; master.connect(ctx.destination);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
        musicBus = ctx.createGain(); musicBus.gain.value = 0.62; musicBus.connect(master);
        const len = Math.floor(ctx.sampleRate * 0.6);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const dat = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) dat[i] = Math.random() * 2 - 1;
        if (track === 'none') setTrack('title');
        if (!timer) timer = setInterval(musicTick, 90);
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      } catch (e) { ctx = null; }
    }

    function tone(freq, dur, type, vol, delay, slideTo, dest) {
      if (!ctx || muted || paused) return;
      try {
        const t = ctx.currentTime + (delay || 0);
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(Math.max(20, freq), t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(dest || sfxBus);
        o.start(t); o.stop(t + dur + 0.04);
      } catch (e) {}
    }

    function noise(dur, vol, delay, cutoff) {
      if (!ctx || muted || paused || !noiseBuf) return;
      try {
        const t = ctx.currentTime + (delay || 0);
        const s = ctx.createBufferSource(); s.buffer = noiseBuf;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cutoff || 1200, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(Math.max(0.0002, vol), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(sfxBus);
        s.start(t); s.stop(t + dur + 0.03);
      } catch (e) {}
    }

    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    function scheduleStep(i, when) {
      const tr = TRACKS[track]; if (!tr) return;
      const stepDur = (60 / tr.bpm) * 0.5;
      const lead = tr.lead[i];
      if (lead) {
        tone(mtof(lead), stepDur * 0.82, 'square', 0.052, when - ctx.currentTime, 0, musicBus);
        tone(mtof(lead + 12), stepDur * 0.45, 'triangle', 0.022, when - ctx.currentTime, 0, musicBus);
      }
      const bass = tr.bass && tr.bass[i];
      if (bass) tone(mtof(bass), stepDur * 0.9, 'triangle', 0.085, when - ctx.currentTime, 0, musicBus);
      if (tr.drums) {
        if (i % 2 === 0) noise(0.03, i % 4 === 0 ? 0.035 : 0.018, when - ctx.currentTime, 5200);
        if (i % 8 === 0) tone(120, 0.09, 'sine', 0.10, when - ctx.currentTime, 45, musicBus);
        if (i % 8 === 4) noise(0.07, 0.055, when - ctx.currentTime, 1700);
      }
    }

    function musicTick() {
      if (!ctx || paused || muted) return;
      const tr = TRACKS[track]; if (!tr) return;
      const stepDur = (60 / tr.bpm) * 0.5;
      const now = ctx.currentTime;
      if (ctx.state !== 'running') return;
      if (nextTime < now - 0.4) nextTime = now + 0.05;
      let guard = 0;
      while (nextTime < now + 0.24 && guard++ < 8) {
        scheduleStep(step, nextTime);
        nextTime += stepDur;
        step = (step + 1) % 64;
      }
    }

    const SFX = {
      jump: function () { tone(360, 0.12, 'square', 0.10, 0, 760); },
      jump2: function () { tone(520, 0.13, 'square', 0.09, 0, 960); },
      throw: function () { noise(0.07, 0.10, 0, 1900); tone(620, 0.09, 'triangle', 0.09, 0, 280); },
      swing: function () { noise(0.11, 0.12, 0, 3200); tone(900, 0.08, 'square', 0.06, 0, 300); },
      hit: function () { tone(220, 0.07, 'square', 0.10, 0, 110); noise(0.05, 0.08, 0, 900); },
      enemyDie: function () { tone(330, 0.16, 'square', 0.10, 0, 105); noise(0.12, 0.10, 0, 700); },
      crate: function () { noise(0.07, 0.14, 0, 520); tone(120, 0.08, 'triangle', 0.10, 0, 70); },
      crateBreak: function () { noise(0.25, 0.18, 0, 800); tone(180, 0.18, 'square', 0.08, 0, 60); },
      hurt: function () { tone(250, 0.22, 'sawtooth', 0.11, 0, 90); noise(0.1, 0.09, 0, 600); },
      fail: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.14, i * 0.18); }); },
      flake: function () { tone(1320, 0.08, 'sine', 0.09); tone(1760, 0.1, 'sine', 0.07, 0.06); },
      heal: function () { tone(523, 0.1, 'triangle', 0.11); tone(784, 0.14, 'triangle', 0.11, 0.09); },
      bonus: function () { tone(660, 0.08, 'square', 0.07); tone(990, 0.12, 'square', 0.07, 0.08); },
      special: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.14, 'square', 0.08, i * 0.05); }); },
      bossHit: function () { tone(140, 0.09, 'square', 0.10, 0, 70); noise(0.06, 0.08, 0, 500); },
      bossRoar: function () { tone(95, 0.45, 'sawtooth', 0.14, 0, 55); noise(0.35, 0.12, 0, 260); },
      thud: function () { tone(85, 0.2, 'sine', 0.18, 0, 40); noise(0.12, 0.12, 0, 240); },
      gumdrop: function () { tone(420, 0.1, 'triangle', 0.08, 0, 220); },
      bossDie: function () { noise(0.5, 0.2, 0, 600); [392, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.22, 'square', 0.09, i * 0.09); }); },
      stageClear: function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.2, 'square', 0.09, i * 0.11); }); },
      victory: function () { [523, 659, 784, 1046, 1318, 1568].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.12, i * 0.15); }); },
      ui: function () { tone(660, 0.045, 'square', 0.045); },
      select: function () { tone(880, 0.05, 'square', 0.055); },
      confirm: function () { tone(660, 0.07, 'square', 0.07); tone(990, 0.1, 'square', 0.07, 0.06); },
      back: function () { tone(440, 0.07, 'square', 0.06, 0, 300); },
      pause: function () { tone(330, 0.07, 'triangle', 0.08); tone(250, 0.08, 'triangle', 0.08, 0.07); },
      spawn: function () { tone(300, 0.16, 'triangle', 0.08, 0, 700); }
    };

    function sfx(name) { if (!ctx || muted || paused) return; const f = SFX[name]; if (f) { try { f(); } catch (e) {} } }

    function setTrack(name) {
      track = name || 'title';
      step = 0;
      if (ctx) nextTime = ctx.currentTime + 0.08;
    }

    function setMuted(m) { muted = !!m; applyVolume(); }
    function setPaused(p) {
      paused = !!p; applyVolume();
      if (!paused && ctx) {
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        nextTime = ctx.currentTime + 0.08;
      }
    }
    function currentTrack() { return track; }

    return { init: init, sfx: sfx, setTrack: setTrack, setMuted: setMuted, setPaused: setPaused, track: currentTrack, isReady: function () { return !!ctx; } };
  })();

  // ------------------------------------------------------------------ runtime state
  let G = null;
  let nextEnemyId = 1;

  function createEnemy(type, x, active, opts) {
    const base = ENEMY_TYPES[type];
    const sp = G.st.speedScale;
    const e = {
      id: nextEnemyId++, type: type, x: x, y: GROUND_Y, w: base.w, h: base.h,
      hp: base.hp, maxHp: base.hp, speed: base.speed * sp, vx: 0, vy: 0, onGround: true,
      facing: -1, active: !!active, stun: 0, knock: 0, hitFlash: 0,
      shootTimer: base.shoot, shootBase: base.shoot / (0.85 + 0.15 * sp),
      hopTimer: 0.7 + Math.random() * 0.9, walkT: Math.random() * 4, dead: false,
      minion: !!(opts && opts.minion)
    };
    if (active) e.shootTimer = 0.9 + Math.random() * 0.7;
    return e;
  }

  function createPickup(kind, x, y, fixed, vy) {
    return { kind: kind, x: x, y: y, baseY: y, fixed: !!fixed, vy: vy || 0, taken: false, age: 0, landed: !!fixed, phase: Math.random() * 6.28 };
  }

  function startStage(stageIndex, heroId) {
    const si = clamp(stageIndex | 0, 0, STAGES.length - 1);
    const st = STAGES[si];
    const h = heroById(heroId);
    nextEnemyId = 1;
    G = {
      stageIndex: si, st: st, hero: h, heroId: h.id, time: 0, stageTime: 0, frame: 0,
      phase: 'playing', phaseTimer: 0, cameraX: 0, shake: 0, redFlash: 0, secondWind: true,
      arenaStart: st.width - W, startBanner: 2.5, banner: null, clearFx: 0,
      score: 0, flakes: 0, totalFlakes: st.flakes.length, kills: 0, clearBonus: 0, bonus: { time: 0, hearts: 0, flakes: 0 },
      player: {
        x: 44, y: GROUND_Y, vx: 0, vy: 0, facing: 1, onGround: true, jumps: 0, coyote: 0.08, jumpBuffer: 0,
        hp: h.hp, maxHp: h.hp, invuln: 0, attackCd: 0, specialCd: 0, specialCdMax: h.scd, attackAnim: 0, specialAnim: 0,
        hurtAnim: 0, shield: 0, zoomies: 0, zoomHit: {}, hw: h.hw, ph: h.ph, walkT: 0, landT: 0, attackCount: 0
      },
      enemies: [],
      barricades: st.barricades.map(function (x, i) { return { x: x, y: GROUND_Y, w: 26, h: 44, hp: 4, maxHp: 4, dead: false, hitFlash: 0, index: i, t: i * 0.7 }; }),
      barricadesLeft: st.barricades.length,
      pickups: st.flakes.map(function (p) { return createPickup('flake', p[0], p[1], true, 0); }).concat(st.cocoas.map(function (p) { return createPickup('cocoa', p[0], p[1], true, 0); })),
      shots: [], eshots: [], particles: [], floaters: [], rings: [], slashes: [],
      bossDef: st.boss, boss: null, bossDefeated: false, bossTriggered: false
    };
    G.enemies = st.enemies.map(function (e) { return createEnemy(e[0], e[1], false); });
    Sound.setTrack(st.music);
    return G;
  }

  // ------------------------------------------------------------------ target helpers
  function playerRect() {
    const p = G.player;
    return { x: p.x - p.hw, y: p.y - p.ph, w: p.hw * 2, h: p.ph };
  }
  function targetRect(t, type) {
    if (type === 'boss') return { x: t.x - t.w / 2, y: t.y - t.h, w: t.w, h: t.h };
    if (type === 'barricade') return { x: t.x - 13, y: t.y - 44, w: 26, h: 44 };
    return { x: t.x - t.w / 2, y: t.y - t.h, w: t.w, h: t.h };
  }
  function forEachTarget(cb) {
    for (let i = 0; i < G.enemies.length; i++) {
      const e = G.enemies[i];
      if (!e.dead && e.active) cb(e, 'enemy', 'e' + e.id);
    }
    for (let i = 0; i < G.barricades.length; i++) {
      const b = G.barricades[i];
      if (!b.dead) cb(b, 'barricade', 'b' + b.index);
    }
    if (G.boss && G.boss.active && !G.boss.dead) cb(G.boss, 'boss', 'boss');
  }
  function hitTarget(t, type, dmg, srcX, opts) {
    if (type === 'boss') { damageBoss(dmg, t.x, t.y - t.h * 0.5); return true; }
    if (type === 'barricade') { damageBarricade(t, dmg, srcX); return true; }
    damageEnemy(t, dmg, srcX, opts); return true;
  }

  // ------------------------------------------------------------------ effects
  function addParticles(x, y, n, colors, speed, life, gravity) {
    if (typeof colors === 'string') colors = [colors];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (0.35 + Math.random() * 0.8);
      G.particles.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.35,
        life: life * (0.6 + Math.random() * 0.6), maxLife: life, color: pick(colors),
        size: Math.random() < 0.35 ? 3 : 2, gravity: gravity == null ? 260 : gravity, shape: 'sq'
      });
    }
  }
  function addPuff(x, y, n, color, life) {
    for (let i = 0; i < n; i++) {
      G.particles.push({
        x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 5, vx: (Math.random() - 0.5) * 45, vy: -15 - Math.random() * 25,
        life: life || 0.4, maxLife: life || 0.4, color: color || '#eaf6ff', size: 2 + ((Math.random() * 2) | 0), gravity: -10, shape: 'puff'
      });
    }
  }
  function addFloater(x, y, text, color) {
    G.floaters.push({ x: x, y: y, text: text, color: color || '#fff6ea', life: 0.9, maxLife: 0.9, vy: -26 });
  }
  function addRing(x, y, maxR, life, color, kind) {
    G.rings.push({ x: x, y: y, maxR: maxR, life: life, maxLife: life, color: color, kind: kind || 'ring' });
  }
  function clearEnemyShotsNear(x, y, r) {
    for (const s of G.eshots) {
      if (s.kind === 'shock') continue;
      if (Math.abs(s.x - x) <= r && Math.abs(s.y - y) <= r + 30) s.dead = true;
    }
  }

  // ------------------------------------------------------------------ player actions
  function fireAttack() {
    const p = G.player, h = G.hero;
    p.attackCd = h.cd; p.attackAnim = 0.2; p.attackCount++;
    const cy = p.y - h.ph * 0.55;
    if (h.id === 'mama') {
      Sound.sfx('throw');
      G.shots.push({ kind: 'boomerang', x: p.x + p.facing * 10, y: cy, vx: p.facing * 235, vy: 0, dir: p.facing, age: 0, out: 0.36, life: 0.95, r: 7, damage: 2, hitIds: {}, returning: false, dead: false });
    } else if (h.id === 'dada') {
      Sound.sfx('throw');
      G.shots.push({ kind: 'heavy', x: p.x + p.facing * 11, y: cy - 2, vx: p.facing * 208, vy: -72, gravity: 220, r: 6, damage: 3, life: 2.2, hitIds: {}, dead: false });
    } else if (h.id === 'lorraine') {
      Sound.sfx('swing');
      const px = p.x + p.facing * 16, py = cy;
      G.slashes.push({ x: p.x + p.facing * 12, y: cy, dir: p.facing, age: 0, dur: 0.2, color: '#ffe9a8' });
      forEachTarget(function (t, type) {
        if ((t.x - p.x) * p.facing < -6) return;
        const rc = targetRect(t, type);
        if (circleRect(px, py, 31, rc)) hitTarget(t, type, 2, p.x, { stun: type === 'enemy' ? 0.14 : 0 });
      });
    } else if (h.id === 'james') {
      Sound.sfx('throw');
      G.shots.push({ kind: 'snowball', x: p.x + p.facing * 9, y: cy, vx: p.facing * 278, vy: -6, r: 4, damage: 2, life: 0.95, hitIds: {}, dead: false });
    } else {
      Sound.sfx('throw');
      G.shots.push({ kind: 'bell', x: p.x + p.facing * 10, y: cy, vx: p.facing * 232, vy: -165, gravity: 430, r: 5, damage: 2, life: 2.4, bounces: 2, hitIds: {}, dead: false });
    }
  }

  function useSpecial() {
    const p = G.player, h = G.hero;
    if (p.specialCd > 0) return;
    p.specialCd = h.scd; p.specialAnim = 0.45;
    Sound.sfx('special');
    const cx = p.x, cy = p.y - h.ph * 0.5;
    if (h.id === 'mama') {
      addRing(cx, cy, 68, 0.42, '#ff8fab', 'ring'); addRing(cx, cy, 48, 0.55, '#ffe08a', 'ring');
      forEachTarget(function (t, type, key) {
        const extra = type === 'boss' ? 14 : 0;
        if (Math.abs(t.x - cx) <= 68 + extra) hitTarget(t, type, 5, cx, { stun: 1.6 });
      });
      clearEnemyShotsNear(cx, cy, 84);
      if (p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 1); addFloater(p.x, p.y - p.ph - 8, '+1 HEART', '#ffb3c7'); }
      addParticles(cx, cy, 22, ['#ff8fab', '#ffe08a', '#ffffff', '#8ee08a'], 110, 1.1, 40);
      G.shake = Math.max(G.shake, 3);
    } else if (h.id === 'dada') {
      addRing(cx, p.y - 6, 84, 0.45, '#ffd166', 'ring'); addRing(cx, p.y - 6, 56, 0.3, '#ffffff', 'ring');
      forEachTarget(function (t, type) {
        if (Math.abs(t.x - cx) <= 84 + (type === 'boss' ? 16 : 0)) hitTarget(t, type, 7, cx, { stun: 1.4 });
      });
      clearEnemyShotsNear(cx, cy, 100);
      addParticles(cx, p.y - 3, 24, ['#f2f8ff', '#c9ddf7', '#ffd166'], 150, 1.0, 260);
      addPuff(cx, p.y - 2, 10, '#f2f8ff', 0.55);
      G.shake = Math.max(G.shake, 7); Sound.sfx('thud');
    } else if (h.id === 'lorraine') {
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.21;
        G.shots.push({ kind: 'star', x: cx + p.facing * 8, y: cy, vx: p.facing * Math.cos(a) * 258, vy: Math.sin(a) * 258, r: 4, damage: 2, life: 0.95, hitIds: {}, dead: false });
      }
      addParticles(cx, cy, 14, ['#ffd166', '#ff8fab', '#fff6ea'], 95, 0.8, 30);
      addRing(cx, cy, 26, 0.25, '#ffd166');
    } else if (h.id === 'james') {
      p.shield = 3.2;
      addRing(cx, cy, 74, 0.5, '#9fe4ff'); addRing(cx, cy, 44, 0.65, '#ffffff');
      forEachTarget(function (t, type) {
        if (type === 'enemy' && Math.abs(t.x - cx) < 72) { damageEnemy(t, 1, cx, {}); if (!t.dead) t.stun = Math.max(t.stun, 2.4); }
      });
      clearEnemyShotsNear(cx, cy, 92);
      addParticles(cx, cy, 22, ['#9fe4ff', '#ffffff', '#6fd6ff'], 105, 1.2, 20);
      G.shake = Math.max(G.shake, 2);
    } else {
      p.zoomies = 2.8; p.zoomHit = {};
      addRing(cx, cy, 42, 0.3, '#ffd166'); addParticles(cx, cy, 18, ['#ffd166', '#fff6ea', '#f4b86a'], 130, 0.8, 30);
      clearEnemyShotsNear(cx, cy, 52);
      G.shake = Math.max(G.shake, 2.5);
    }
  }

  function hurtPlayer(amount, fromX) {
    const p = G.player;
    if (G.phase !== 'playing' || p.invuln > 0 || p.shield > 0 || p.zoomies > 0) return false;
    p.hp = Math.max(0, p.hp - amount);
    p.invuln = 1.9; p.hurtAnim = 0.35;
    p.vx = (p.x < fromX ? -1 : 1) * 150; p.vy = -150; p.onGround = false;
    G.shake = Math.max(G.shake, 4.5); G.redFlash = 0.22;
    Sound.sfx('hurt');
    addParticles(p.x, p.y - p.ph * 0.5, 12, ['#ff6b81', '#ffffff', '#ffd166'], 100, 0.8, 180);
    if (p.hp <= 0 && G.secondWind) {
      // Cocoa magic: one second wind per stage.
      G.secondWind = false;
      p.hp = Math.min(p.maxHp, 2); p.invuln = 2.6; p.vx = 0; p.vy = -100; p.onGround = false;
      addRing(p.x, p.y - p.ph * 0.5, 80, 0.6, '#ffd166'); addRing(p.x, p.y - p.ph * 0.5, 54, 0.8, '#ff8fab');
      addParticles(p.x, p.y - p.ph * 0.5, 30, ['#ffd166', '#ff8fab', '#ffffff', '#8ee08a'], 150, 1.2, 30);
      addFloater(p.x, p.y - p.ph - 14, 'SECOND WIND!', '#ffe9a8');
      for (const s of G.eshots) if (s.kind !== 'shock') s.dead = true;
      for (const e of G.enemies) if (!e.dead && e.active && Math.abs(e.x - p.x) < 120) { e.stun = Math.max(e.stun, 1.5); e.knock = 0.25; e.vx = (e.x >= p.x ? 1 : -1) * 150; }
      const b = G.boss;
      if (b && b.active && !b.dead) {
        b.attackTimer = Math.max(b.attackTimer || 0, 1.3); b.specialTimer = Math.max(b.specialTimer || 0, 1.3);
        if (b.type !== 'frost') { b.state = 'recover'; b.stateTimer = 1.1; b.vx = 0; b.vy = 0; b.y = GROUND_Y; b.onGround = true; }
      }
      G.shake = Math.max(G.shake, 5); Sound.sfx('heal');
    } else if (p.hp <= 0) {
      G.phase = 'gameover'; G.phaseTimer = 0; p.vx = 0; p.invuln = 99;
      for (const s of G.eshots) s.dead = true;
      Sound.sfx('fail');
    }
    return true;
  }

  function zoomStrike(t, type, key) {
    const p = G.player;
    if ((p.zoomHit[key] || 0) > 0) return;
    p.zoomHit[key] = 0.3;
    if (type === 'boss') { damageBoss(3, t.x, t.y - 24); Sound.sfx('hit'); }
    else if (type === 'enemy') { damageEnemy(t, 3, p.x, { stun: 0.4 }); }
    addParticles(t.x, t.y - (t.h || 20) * 0.5, 4, ['#ffd166', '#ffffff'], 80, 0.45, 80);
  }

  // ------------------------------------------------------------------ damage
  function damageEnemy(e, dmg, srcX, opts) {
    if (e.dead) return;
    e.hp -= dmg; e.hitFlash = 0.13;
    if (!opts || !opts.noKnock) { e.knock = 0.14; e.vx = (srcX < e.x ? 1 : -1) * 76; }
    if (opts && opts.stun) e.stun = Math.max(e.stun, opts.stun);
    Sound.sfx('hit');
    addParticles(e.x, e.y - e.h * 0.55, 5, ['#ffffff', '#ffd166', '#ff8fab'], 95, 0.5, 170);
    if (e.hp <= 0) {
      e.dead = true; G.kills++; G.score += 100;
      addFloater(e.x, e.y - e.h - 6, '+100', '#ffe9a8');
      addParticles(e.x, e.y - e.h * 0.5, 14, ['#ffffff', '#9fe4ff', '#ffd166'], 120, 0.8, 220);
      addPuff(e.x, e.y - e.h * 0.5, 6, '#ffffff', 0.5);
      G.shake = Math.max(G.shake, 2.2);
      Sound.sfx('enemyDie');
      if (G.player.hp < G.player.maxHp && Math.random() < 0.2) G.pickups.push(createPickup('cocoa', e.x, e.y - 16, false, -120));
    }
  }

  function damageBarricade(b, dmg, srcX) {
    if (b.dead) return;
    b.hp -= dmg; b.hitFlash = 0.13;
    addParticles(b.x, b.y - 26 - Math.random() * 12, 5, ['#e63946', '#2a9d5c', '#ffd166', '#ffffff'], 85, 0.55, 230);
    if (b.hp <= 0) {
      b.dead = true; b.hp = 0; G.barricadesLeft = Math.max(0, G.barricadesLeft - 1);
      G.score += 50; addFloater(b.x, b.y - 52, 'WAY OPEN! +50', '#ffe9a8');
      G.pickups.push(createPickup('cocoa', b.x, b.y - 30, false, -130));
      addParticles(b.x, b.y - 24, 26, ['#e63946', '#2a9d5c', '#ffd166', '#9fe4ff', '#ffffff'], 155, 1.0, 280);
      addRing(b.x, b.y - 24, 46, 0.35, '#ffe9a8');
      G.shake = Math.max(G.shake, 5); Sound.sfx('crateBreak');
    } else { G.shake = Math.max(G.shake, 1.6); Sound.sfx('crate'); }
  }

  function dropBossCocoa(b, off) {
    const w = G.arenaStart + 22 + Math.sin(b.anim * 1.7) * 64 + (off || 0);
    const x = clamp(w, G.arenaStart + 34, G.st.width - 40);
    G.pickups.push(createPickup('cocoa', x, GROUND_Y - 34, false, -70));
    addFloater(x, GROUND_Y - 68, 'COCOA!', '#ffd166');
  }

  function damageBoss(dmg, hx, hy) {
    const b = G.boss;
    if (!b || !b.active || b.dead || b.invuln > 0) return false;
    b.hp = Math.max(0, b.hp - dmg); b.hitFlash = 0.13;
    G.shake = Math.max(G.shake, Math.min(3.5, 1.5 + dmg * 0.25));
    addParticles(clamp(hx, b.x - 20, b.x + 20), b.y - b.h * 0.55, 6, ['#ffffff', '#ffd166', '#ff8fab'], 105, 0.55, 160);
    Sound.sfx('bossHit');
    if (!b.healDropped && b.hp <= b.maxHp * 0.6 && b.hp > 0) { b.healDropped = true; dropBossCocoa(b, 0); }
    if (!b.heal2 && b.hp <= b.maxHp * 0.3 && b.hp > 0) { b.heal2 = true; dropBossCocoa(b, 0); }
    if (b.hp <= 0) {
      b.dead = true; b.active = false; G.bossDefeated = true;
      G.kills++; G.score += 500;
      G.shake = Math.max(G.shake, 8);
      addFloater(b.x, b.y - b.h - 8, 'BOSS BONKED! +500', '#ffe9a8');
      addParticles(b.x, b.y - b.h * 0.5, 44, ['#ffd166', '#ff8fab', '#9fe4ff', '#ffffff', '#8ee08a'], 190, 1.3, 200);
      addRing(b.x, b.y - b.h * 0.5, 94, 0.6, '#ffd166');
      addRing(b.x, b.y - b.h * 0.5, 62, 0.8, '#ffffff');
      for (const e of G.enemies) if (!e.dead && e.active) { e.dead = true; addPuff(e.x, e.y - e.h * 0.5, 6, '#ffffff', 0.5); }
      for (const s of G.eshots) s.dead = true;
      Sound.sfx('bossDie');
      finishStage();
    }
    return true;
  }

  function finishStage() {
    const p = G.player;
    const timeBonus = Math.max(0, 1800 - Math.floor(G.stageTime) * 8);
    const heartBonus = p.hp * 50;
    const flakeBonus = (G.flakes === G.totalFlakes && G.totalFlakes > 0) ? 300 : 0;
    G.clearBonus = timeBonus + heartBonus + flakeBonus;
    G.bonus = { time: timeBonus, hearts: heartBonus, flakes: flakeBonus };
    G.score += G.clearBonus;
    G.phase = 'cleared'; G.phaseTimer = 0; G.clearFx = 0;
    p.vx = 0; p.specialAnim = 0.6;
    addRing(p.x, p.y - 20, 50, 0.5, '#ffd166');
    Sound.sfx('stageClear');
    Sound.setTrack(G.stageIndex === STAGES.length - 1 ? 'ending' : 'title');
  }

  function spawnBoss() {
    const def = G.bossDef, arenaStart = G.arenaStart;
    const frost = def.type === 'frost';
    const b = {
      id: 'boss', type: def.type, name: def.name, tag: def.tag,
      x: frost ? arenaStart + 200 : arenaStart + def.xOff,
      y: frost ? 170 : GROUND_Y,
      w: frost ? 38 : (def.type === 'golem' ? 48 : 46),
      h: frost ? 50 : (def.type === 'golem' ? 58 : 62),
      hp: def.hp, maxHp: def.hp, active: true, dead: false, hitFlash: 0, invuln: 0.7,
      facing: -1, vx: 0, vy: 0, onGround: !frost, state: 'wait', stateTimer: 1.5,
      attackTimer: 1.3, specialTimer: 3.9, throwTimer: 0, threw: false,
      pattern: def.type === 'krampus' ? 1 : 0, anim: 0, healDropped: false, heal2: false, summon1: false, summon2: false
    };
    G.boss = b; G.bossTriggered = true;
    G.banner = { text: def.name, sub: def.tag, t: 0, dur: 2.2 };
    G.shake = Math.max(G.shake, 4);
    Sound.sfx('bossRoar'); Sound.setTrack('boss');
    for (const e of G.enemies) e.active = false;
  }

  function summonImps(n) {
    const b = G.boss;
    for (let i = 0; i < n; i++) {
      const leftSide = i % 2 === 0;
      const x = leftSide ? G.arenaStart + 44 + i * 10 : G.st.width - 44 - i * 10;
      const e = createEnemy('imp', x, true, { minion: true });
      e.hp = 2; e.maxHp = 2; e.speed = 48; e.hopTimer = 0.7 + i * 0.35;
      G.enemies.push(e);
      addRing(x, GROUND_Y - 10, 20, 0.3, '#ff8fab');
      addParticles(x, GROUND_Y - 10, 8, ['#3b3b55', '#ff8fab', '#ffffff'], 80, 0.5, 180);
    }
    G.shake = Math.max(G.shake, 3);
    Sound.sfx('bossRoar');
  }

  // ------------------------------------------------------------------ enemy AI
  function enemyX(e, nx) {
    nx = clamp(nx, 14, G.st.width - 14);
    for (const b of G.barricades) {
      if (b.dead) continue;
      if (e.x < b.x && nx > b.x - 22) nx = b.x - 22;
      else if (e.x > b.x && nx < b.x + 22) nx = b.x + 22;
    }
    if (e.minion) nx = clamp(nx, G.arenaStart + 24, G.st.width - 24);
    return nx;
  }

  function shootEnemy(e, p) {
    if (e.type === 'snowman') {
      const sx = e.x + e.facing * 8, sy = e.y - 18;
      const dx = p.x - sx, dy = (p.y - p.ph * 0.5) - sy, d = Math.hypot(dx, dy) || 1;
      const speed = 92;
      addEShot('snowball', sx, sy, { vx: dx / d * speed, vy: clamp(dy / d * speed, -42, 42), r: 4.5, life: 4 });
      Sound.sfx('gumdrop');
    } else {
      addEShot('pellet', e.x + e.facing * 10, e.y - 16, { vx: e.facing * 138, vy: 0, r: 4, life: 2.6 });
      Sound.sfx('ui');
    }
  }

  function addEShot(kind, x, y, opt) {
    const s = { kind: kind, x: x, y: y, vx: 0, vy: 0, gravity: 0, r: 5, damage: 1, life: 5, age: 0, delay: 0, dead: false };
    if (opt) for (const k in opt) s[k] = opt[k];
    G.eshots.push(s);
    return s;
  }

  function updateEnemies(dt) {
    const p = G.player;
    for (const e of G.enemies) {
      if (e.dead) continue;
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.stun > 0) { e.stun = Math.max(0, e.stun - dt); e.vx = 0; e.walkT += dt * 0.2; continue; }
      if (!e.active) {
        if (G.boss && !e.minion) continue;
        if (Math.abs(e.x - p.x) < 255 && Math.abs(e.y - p.y) < 110) { e.active = true; if (e.shootBase) e.shootTimer = 1.1 + Math.random() * 0.6; }
        else continue;
      }
      const dx = p.x - e.x, adx = Math.abs(dx);
      e.facing = dx < 0 ? -1 : 1;
      e.walkT += dt;
      let move = 0;
      if (e.type === 'imp') {
        if (adx < 240) move = e.facing;
        if (e.onGround) {
          e.hopTimer -= dt;
          if (e.hopTimer <= 0 && adx < 135 && adx > 20) { e.vy = -195; e.onGround = false; e.hopTimer = 1.35 + Math.random() * 0.9; }
        }
      } else if (e.type === 'snowman') {
        if (adx < 225 && adx > 132) move = e.facing * 0.6;
        if (adx < 228) {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0) { shootEnemy(e, p); e.shootTimer = e.shootBase + Math.random() * 0.55; }
        }
      } else {
        if (adx < 225 && adx > 74) move = e.facing;
        if (adx < 222) {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0) { shootEnemy(e, p); e.shootTimer = e.shootBase + Math.random() * 0.45; }
        }
      }
      if (e.knock > 0) { e.knock -= dt; }
      else e.vx = move * e.speed;
      e.x = enemyX(e, e.x + e.vx * dt);
      if (!e.onGround) {
        e.vy += GRAVITY * dt; e.y += e.vy * dt;
        if (e.y >= GROUND_Y) { e.y = GROUND_Y; e.vy = 0; e.onGround = true; }
      } else e.y = GROUND_Y;
    }
  }

  // ------------------------------------------------------------------ boss AI
  function updateGolem(b, p, dt, left, right) {
    if (b.state === 'wait') {
      if (b.onGround) b.vx = 0;
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.facing = p.x < b.x ? -1 : 1;
        const act = b.pattern % 2; b.pattern++;
        if (act === 0) {
          const gap = Math.abs(p.x - b.x);
          b.vx = gap > 138 ? b.facing * 82 : (gap < 72 ? -b.facing * 70 : 0);
          b.state = 'hop'; b.vy = -285; b.onGround = false;
        } else { b.state = 'throw'; b.stateTimer = 0.65; b.throwTimer = 0.32; b.threw = false; }
      }
    } else if (b.state === 'hop') {
      b.vy += GRAVITY * 0.85 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= GROUND_Y) {
        b.y = GROUND_Y; b.onGround = true; b.vx = 0; b.vy = 0; b.state = 'wait'; b.stateTimer = 1.45;
        G.shake = Math.max(G.shake, 3.5); Sound.sfx('thud');
        addParticles(b.x, GROUND_Y - 3, 10, ['#ffffff', '#f2d6b3', '#ffd166'], 95, 0.6, 240);
        addRing(b.x, GROUND_Y - 6, 34, 0.3, '#ffe9c7');
        for (let s = -1; s <= 1; s += 2) addEShot('gumdrop', b.x + s * 18, GROUND_Y - 12, { vx: s * 88, vy: -150, gravity: 320, r: 5, life: 3.5 });
        Sound.sfx('gumdrop');
      }
    } else if (b.state === 'throw') {
      b.vx = 0; b.stateTimer -= dt; b.throwTimer -= dt;
      if (!b.threw && b.throwTimer <= 0) {
        b.threw = true;
        const dx = p.x - b.x;
        const vx = clamp(dx * 0.72, -140, 140);
        addEShot('gumdrop', b.x + b.facing * 22, b.y - 42, { vx: vx, vy: -185, gravity: 320, r: 5, life: 3.5 });
        addEShot('gumdrop', b.x + b.facing * 22, b.y - 42, { vx: vx + b.facing * 32, vy: -205, gravity: 320, r: 5, life: 3.5 });
        Sound.sfx('gumdrop');
      }
      if (b.stateTimer <= 0) { b.state = 'wait'; b.stateTimer = 1.45; b.facing = p.x < b.x ? -1 : 1; }
    }
    b.x = clamp(b.x, left, right);
  }

  function updateFrost(b, p, dt, left, right) {
    b.y = 170 + Math.sin(b.anim * 2.1) * 3;
    b.x = clamp(G.arenaStart + 200 + Math.sin(b.anim * 0.55) * 86, left + 18, right - 18);
    b.facing = p.x < b.x ? -1 : 1;
    if (b.stateTimer > 0) { b.stateTimer -= dt; return; }
    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      b.attackTimer = 2.8;
      const sx = b.x + b.facing * 12, sy = b.y - 26;
      const base = Math.atan2((p.y - p.ph * 0.5) - sy, p.x - sx);
      for (let i = -0.5; i <= 0.5; i++) {
        const a = base + i * 0.28, sp = 96;
        addEShot('snowball', sx, sy, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4.5, life: 4 });
      }
      Sound.sfx('gumdrop');
    }
    b.specialTimer -= dt;
    if (b.specialTimer <= 0) {
      b.specialTimer = 5.8;
      const xs = [p.x, p.x - 50, p.x + 50];
      for (const raw of xs) {
        const x = clamp(raw, G.arenaStart + 26, G.arenaStart + W - 26);
        addEShot('icicle', x, 26, { delay: 0.8, r: 5, vy: 0, life: 6, gravity: 0, damage: 1 });
      }
      addFloater(b.x, b.y - b.h - 8, 'ICICLES!', '#bfefff');
      Sound.sfx('spawn');
    }
  }

  function updateKrampus(b, p, dt, left, right) {
    if (b.state === 'wait') {
      b.vx = 0; b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.facing = p.x < b.x ? -1 : 1;
        const act = b.pattern % 3; b.pattern++;
        if (act === 0) { b.state = 'slam'; b.vx = b.facing * 58; b.vy = -262; b.onGround = false; }
        else if (act === 1) { b.state = 'throw'; b.stateTimer = 0.62; b.throwTimer = 0.28; b.threw = false; }
        else { b.state = 'charge_tele'; b.stateTimer = 0.55; b.vx = 0; Sound.sfx('bossRoar'); }
      }
    } else if (b.state === 'slam') {
      b.vy += GRAVITY * 0.85 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= GROUND_Y) {
        b.y = GROUND_Y; b.onGround = true; b.vx = 0; b.vy = 0; b.state = 'recover'; b.stateTimer = 0.85;
        G.shake = Math.max(G.shake, 6); Sound.sfx('thud');
        addParticles(b.x, GROUND_Y - 3, 14, ['#ffffff', '#c9ddf7', '#7a4a2a'], 120, 0.7, 240);
        addEShot('shock', b.x - 16, GROUND_Y - 8, { vx: -118, r: 8, life: 1.8 });
        addEShot('shock', b.x + 16, GROUND_Y - 8, { vx: 118, r: 8, life: 1.8 });
      }
    } else if (b.state === 'throw') {
      b.vx = 0; b.stateTimer -= dt; b.throwTimer -= dt;
      if (!b.threw && b.throwTimer <= 0) {
        b.threw = true;
        const dx = p.x - b.x, baseVx = clamp(dx * 0.9, -170, 170);
        for (let i = 0; i <= 1; i++) addEShot('coal', b.x + b.facing * 24, b.y - 46, { vx: baseVx + i * 46, vy: -158 - (i === 0 ? 22 : 0), gravity: 260, r: 5, life: 3.8 });
        Sound.sfx('gumdrop');
      }
      if (b.stateTimer <= 0) { b.state = 'recover'; b.stateTimer = 0.48; }
    } else if (b.state === 'charge_tele') {
      b.stateTimer -= dt; b.vx = 0;
      if (b.stateTimer <= 0) { b.state = 'charge'; b.stateTimer = 1.25; b.vx = b.facing * 176; }
    } else if (b.state === 'charge') {
      b.stateTimer -= dt; b.x += b.vx * dt;
      if (Math.random() < 0.5) addPuff(b.x - b.facing * 16, GROUND_Y - 4, 1, '#e9f4ff', 0.3);
      if (b.x <= left + 62 || b.x >= right - 62 || b.stateTimer <= 0) {
        b.x = clamp(b.x, left + 54, right - 54); b.vx = 0; b.state = 'recover'; b.stateTimer = 0.72;
        G.shake = Math.max(G.shake, 3.2); addPuff(b.x, GROUND_Y - 6, 7, '#e9f4ff', 0.45);
      }
    } else if (b.state === 'recover') {
      b.stateTimer -= dt; b.vx = 0;
      if (b.stateTimer <= 0) { b.state = 'wait'; b.stateTimer = 1.4; }
    }
    b.x = clamp(b.x, left, right);
    if (!b.dead) {
      if (!b.summon1 && b.hp <= b.maxHp * 0.66) { b.summon1 = true; summonImps(1); }
      if (!b.summon2 && b.hp <= b.maxHp * 0.33) { b.summon2 = true; summonImps(1); }
    }
  }

  function updateBoss(dt) {
    const b = G.boss; if (!b || !b.active || b.dead) return;
    const p = G.player;
    b.anim += dt; b.hitFlash = Math.max(0, b.hitFlash - dt); b.invuln = Math.max(0, b.invuln - dt);
    const left = G.arenaStart + 34, right = G.st.width - 34;
    if (b.type === 'golem') updateGolem(b, p, dt, left, right);
    else if (b.type === 'frost') updateFrost(b, p, dt, left, right);
    else updateKrampus(b, p, dt, left, right);
    if (!b.dead && b.active && G.phase === 'playing') {
      if (rectsOverlap(playerRect(), targetRect(b, 'boss'))) {
        if (p.zoomies > 0) zoomStrike(b, 'boss', 'boss');
        else hurtPlayer(1, b.x);
      }
    }
  }

  // ------------------------------------------------------------------ projectiles
  function explodeHeavy(x, y, dmg) {
    addRing(x, y, 25, 0.28, '#dff2ff');
    addParticles(x, y, 10, ['#ffffff', '#cfe9ff', '#9fe4ff'], 110, 0.6, 230);
    addPuff(x, y, 5, '#ffffff', 0.35);
    G.shake = Math.max(G.shake, 2.6); Sound.sfx('thud');
    forEachTarget(function (t, type) {
      const rc = targetRect(t, type);
      const dx = clamp(x, rc.x, rc.x + rc.w) - x, dy = clamp(y, rc.y, rc.y + rc.h) - y;
      if (dx * dx + dy * dy <= 24 * 24) hitTarget(t, type, dmg, x, {});
    });
  }

  function updatePlayerShots(dt) {
    const p = G.player;
    for (const s of G.shots) {
      if (s.dead) continue;
      s.age += dt; s.life -= dt;
      if (s.life <= 0) { s.dead = true; continue; }
      if (s.kind === 'boomerang') {
        if (!s.returning) {
          s.x += s.vx * dt;
          if (s.age >= s.out) { s.returning = true; s.hitIds = {}; }
        } else {
          const tx = p.x, ty = p.y - G.hero.ph * 0.55, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
          s.x += dx / d * 255 * dt; s.y += dy / d * 255 * dt;
          if (d < 14) { s.dead = true; continue; }
        }
      } else if (s.kind === 'heavy') {
        s.vy += s.gravity * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.y >= GROUND_Y - 4) { explodeHeavy(s.x, GROUND_Y - 6, s.damage); s.dead = true; continue; }
      } else if (s.kind === 'bell') {
        s.vy += s.gravity * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.y >= GROUND_Y - 4 && s.vy > 0) {
          if (s.bounces > 0) { s.y = GROUND_Y - 4; s.vy = -176; s.bounces--; s.hitIds = {}; addPuff(s.x, GROUND_Y - 3, 3, '#ffffff', 0.3); }
          else { s.dead = true; addPuff(s.x, GROUND_Y - 3, 3, '#ffffff', 0.3); continue; }
        }
      } else {
        s.x += s.vx * dt; s.y += s.vy * dt;
      }
      if (s.kind !== 'boomerang' && (s.x < -30 || s.x > G.st.width + 30)) { s.dead = true; continue; }
      forEachTargetArr(s);
      if (s.dead) continue;
    }
    G.shots = G.shots.filter(function (s) { return !s.dead; });
  }

  function forEachTargetArr(s) {
    let hit = null, hitType = null, hitKey = null;
    forEachTarget(function (t, type, key) {
      if (hit || s.hitIds[key]) return;
      const rc = targetRect(t, type);
      if (circleRect(s.x, s.y, s.r, rc)) { hit = t; hitType = type; hitKey = key; }
    });
    if (!hit) return;
    if (s.kind === 'heavy') { explodeHeavy(s.x, s.y, s.damage); s.dead = true; return; }
    s.hitIds[hitKey] = 1;
    hitTarget(hit, hitType, s.damage, s.x - s.vx * 0.01, {});
    if (s.kind !== 'boomerang') s.dead = true;
  }

  function updateEnemyShots(dt) {
    const p = G.player;
    for (const s of G.eshots) {
      if (s.dead) continue;
      s.age += dt;
      if (s.age >= s.life) { s.dead = true; continue; }
      if (s.kind === 'icicle' && s.delay > 0) {
        s.delay -= dt;
        if (s.delay > 0) continue;
        s.vy = 205;
      }
      if (s.gravity) s.vy += s.gravity * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if ((s.kind === 'gumdrop' || s.kind === 'coal') && s.y >= GROUND_Y - 3) { s.dead = true; addPuff(s.x, GROUND_Y - 4, 3, s.kind === 'coal' ? '#3b3b55' : '#ff9fb0', 0.3); continue; }
      if (s.kind === 'icicle' && s.y >= GROUND_Y - 4) { s.dead = true; addParticles(s.x, GROUND_Y - 4, 6, ['#bfefff', '#ffffff'], 80, 0.4, 200); continue; }
      if (s.kind === 'snowball' || s.kind === 'pellet' || s.kind === 'gumdrop' || s.kind === 'coal' || s.kind === 'icicle') {
        if (Math.abs(s.x - (G.arenaStart + W / 2)) > W * 0.8 && G.boss) { /* keep flying until life ends */ }
      }
      let hit = false;
      const pr = playerRect();
      if (s.kind === 'shock') {
        if (p.y > GROUND_Y - 16 && pr.x < s.x + 9 && pr.x + pr.w > s.x - 9) hit = true;
      } else {
        if (circleRect(s.x, s.y, s.r + 2, pr)) hit = true;
      }
      if (hit) {
        if (hurtPlayer(s.damage, s.x)) {
          if (s.kind !== 'shock') s.dead = true;
          else if (p.hp > 0 && s.kind !== 'shock') s.dead = true;
        }
      }
      if (s.x < -50 || s.x > G.st.width + 50) s.dead = true;
    }
    G.eshots = G.eshots.filter(function (s) { return !s.dead; });
  }

  // ------------------------------------------------------------------ pickups & effects
  function updatePickups(dt) {
    const p = G.player, pr = playerRect();
    for (const pk of G.pickups) {
      if (pk.taken) continue;
      pk.age += dt;
      if (!pk.fixed) {
        if (!pk.landed) {
          pk.vy += 430 * dt; pk.y += pk.vy * dt;
          if (pk.y >= GROUND_Y - 11) { pk.y = GROUND_Y - 11; pk.baseY = pk.y; pk.vy = 0; pk.landed = true; }
        }
      }
      const by = pk.landed ? pk.baseY + Math.sin(pk.age * 3 + pk.phase) * 2 : pk.y;
      if (rectsOverlap(pr, { x: pk.x - 8, y: by - 8, w: 16, h: 16 })) {
        pk.taken = true;
        if (pk.kind === 'flake') {
          G.flakes++; G.score += 25; Sound.sfx('flake');
          addFloater(pk.x, by - 8, '+25', '#bfefff');
          addParticles(pk.x, by, 7, ['#ffffff', '#9fe4ff', '#ffd166'], 80, 0.5, 60);
        } else {
          const healed = Math.min(2, p.maxHp - p.hp);
          if (healed > 0) { p.hp = Math.min(p.maxHp, p.hp + healed); Sound.sfx('heal'); addFloater(pk.x, by - 8, '+' + healed + (healed === 1 ? ' HEART' : ' HEARTS'), '#ffb3c7'); }
          else { G.score += 200; Sound.sfx('bonus'); addFloater(pk.x, by - 8, '+200', '#ffe9a8'); }
          addParticles(pk.x, by, 9, ['#ff8fab', '#ffffff', '#ffd166'], 80, 0.6, 80);
        }
      }
    }
  }

  function updateEffects(dt) {
    for (const q of G.particles) { q.life -= dt; q.vy += q.gravity * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    G.particles = G.particles.filter(function (q) { return q.life > 0; });
    for (const f of G.floaters) { f.life -= dt; f.y += f.vy * dt; }
    G.floaters = G.floaters.filter(function (f) { return f.life > 0; });
    for (const r of G.rings) r.life -= dt;
    G.rings = G.rings.filter(function (r) { return r.life > 0; });
    for (const s of G.slashes) s.age += dt;
    G.slashes = G.slashes.filter(function (s) { return s.age < s.dur; });
    G.shake = Math.max(0, G.shake - dt * 20);
    G.redFlash = Math.max(0, G.redFlash - dt * 2.2);
    for (const k in G.player.zoomHit) {
      G.player.zoomHit[k] -= dt;
      if (G.player.zoomHit[k] <= 0) delete G.player.zoomHit[k];
    }
  }

  function updatePlayer(dt, input) {
    const p = G.player, h = G.hero;
    p.invuln = Math.max(0, p.invuln - dt);
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.specialCd = Math.max(0, p.specialCd - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt);
    p.specialAnim = Math.max(0, p.specialAnim - dt);
    p.hurtAnim = Math.max(0, p.hurtAnim - dt);
    p.shield = Math.max(0, p.shield - dt);
    p.zoomies = Math.max(0, p.zoomies - dt);
    p.landT = Math.max(0, p.landT - dt);

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const spd = h.speed * (p.zoomies > 0 ? 1.55 : 1);
    const accel = (p.onGround ? 1050 : 760);
    if (dir !== 0) {
      const target = dir * spd;
      p.vx += clamp(target - p.vx, -accel * dt, accel * dt);
      p.facing = dir;
    } else {
      const fr = (p.onGround ? 1350 : 300) * dt;
      if (Math.abs(p.vx) <= fr) p.vx = 0; else p.vx -= Math.sign(p.vx) * fr;
    }

    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    p.coyote = p.onGround ? 0.09 : Math.max(0, p.coyote - dt);
    if (input.jump) p.jumpBuffer = 0.12;
    if (p.jumpBuffer > 0) {
      if (p.onGround || p.coyote > 0) {
        p.vy = -h.jump; p.onGround = false; p.coyote = 0; p.jumps = 1; p.jumpBuffer = 0;
        Sound.sfx('jump'); addPuff(p.x, p.y - 1, 4, '#eaf6ff', 0.3);
      } else if (p.jumps < h.maxJumps) {
        p.vy = -h.jump * 0.9; p.jumps++; p.jumpBuffer = 0;
        Sound.sfx('jump2'); addRing(p.x, p.y - 4, 14, 0.22, '#bfefff'); addParticles(p.x, p.y - 4, 6, ['#ffffff', '#9fe4ff'], 55, 0.4, 50);
      }
    }

    p.vy += GRAVITY * dt;
    if (p.vy > 540) p.vy = 540;
    const wasGround = p.onGround;
    p.onGround = false;
    const prevY = p.y;
    p.y += p.vy * dt;

    if (p.vy >= 0) {
      let landed = false;
      for (const pl of G.st.platforms) {
        if (p.x + p.hw * 0.4 > pl.x && p.x - p.hw * 0.4 < pl.x + pl.w && prevY <= pl.y + 0.6 && p.y >= pl.y) {
          p.y = pl.y; p.vy = 0; p.onGround = true; p.jumps = 0; p.coyote = 0.09; landed = true;
          if (!wasGround) { p.landT = 0.15; addPuff(p.x, p.y, 4, '#eaf6ff', 0.3); }
          break;
        }
      }
      if (!landed && p.y >= GROUND_Y) {
        p.y = GROUND_Y; p.vy = 0; p.onGround = true; p.jumps = 0; p.coyote = 0.09;
        if (!wasGround) { p.landT = 0.15; addPuff(p.x, p.y - 1, 4, '#eaf6ff', 0.3); }
      }
    }

    p.x += p.vx * dt;
    let minX = 8 + p.hw, maxX = G.st.width - 8 - p.hw;
    for (const b of G.barricades) {
      if (!b.dead && b.x > p.x - 2) { maxX = Math.min(maxX, b.x - 14 - p.hw); break; }
    }
    if (G.boss) minX = Math.max(minX, G.arenaStart + 10 + p.hw);
    p.x = clamp(p.x, minX, maxX);

    if (Math.abs(p.vx) > 6 && p.onGround) p.walkT += dt * (Math.abs(p.vx) / h.speed);
    else if (p.onGround) p.walkT = 0;

    if (input.attack && p.attackCd <= 0) fireAttack();
    if (input.special && p.specialCd <= 0) useSpecial();

    // soft body-contact zoomies strikes
    if (p.zoomies > 0) {
      const pr = playerRect();
      for (const e of G.enemies) {
        if (!e.dead && e.active && rectsOverlap(pr, targetRect(e, 'enemy'))) zoomStrike(e, 'enemy', 'e' + e.id);
      }
    }
  }

  // ------------------------------------------------------------------ main step
  function step(dt, input) {
    if (!G) return;
    input = input || {};
    dt = Math.min(dt || 1 / 60, 0.05);
    G.time += dt; G.frame++;
    if (G.phase === 'playing') {
      G.stageTime += dt;
      updatePlayer(dt, input);
      if (G.phase === 'playing') {
        updateEnemies(dt);
        updateBoss(dt);
        updatePlayerShots(dt);
        updateEnemyShots(dt);
        updatePickups(dt);
        // contact damage from normal enemies
        const p = G.player, pr = playerRect();
        if (G.phase === 'playing') {
          for (const e of G.enemies) {
            if (e.dead || !e.active) continue;
            if (rectsOverlap(pr, targetRect(e, 'enemy'))) {
              if (p.zoomies > 0) zoomStrike(e, 'enemy', 'e' + e.id);
              else if (e.stun <= 0) { if (hurtPlayer(1, e.x) && G.phase !== 'playing') break; }
            }
          }
        }
        for (const b of G.barricades) { b.hitFlash = Math.max(0, b.hitFlash - dt); b.t += dt; }
        if (G.phase === 'playing' && !G.boss && G.player.x >= G.arenaStart + 90) spawnBoss();
      }
      if (G.startBanner > 0) G.startBanner -= dt;
      if (G.banner) { G.banner.t += dt; if (G.banner.t >= G.banner.dur) G.banner = null; }
      // camera
      const target = G.boss ? G.arenaStart : clamp(G.player.x - W * 0.36 + G.player.facing * 12, 0, G.arenaStart);
      G.cameraX += (target - G.cameraX) * Math.min(1, dt * 8);
      if (Math.abs(target - G.cameraX) < 0.15) G.cameraX = target;
      updateEffects(dt);
    } else {
      G.phaseTimer += dt;
      updateEffects(dt);
      if (G.phase === 'cleared') {
        G.clearFx -= dt;
        while (G.clearFx <= 0) {
          G.clearFx += 0.22;
          const fx = G.cameraX + 50 + Math.random() * (W - 100), fy = 42 + Math.random() * 70;
          addParticles(fx, fy, 12, [pick(['#ffd166', '#ff8fab', '#9fe4ff', '#8ee08a', '#ffffff'])], 95, 0.9, 60);
        }
      }
    }
  }

  // expose the current game state as a live getter
  const api = {
    W: W, H: H, GROUND_Y: GROUND_Y, GRAVITY: GRAVITY,
    HEROES: HEROES, STAGES: STAGES, Save: Save, Sound: Sound,
    startStage: startStage, step: step,
    freshSave: freshSave, loadSave: loadSave,
    getState: function () { return G; }
  };
  Object.defineProperty(api, 'G', { get: function () { return G; } });
  return api;
})();

if (typeof globalThis !== 'undefined') globalThis.Core = Core;
