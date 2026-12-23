/* Santa's Sleigh Squad - ui.js
 * Menus, input, touch controls, transitions and the fixed-step main loop.
 */
(function () {
  'use strict';
  const W = 384, H = 216, STEP = 1 / 60;
  const Core = window.Core, Save = Core.Save, Sound = Core.Sound, HEROES = Core.HEROES, STAGES = Core.STAGES;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const soundBtn = document.getElementById('soundBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const touchEl = document.getElementById('touchControls');
  const attackLabel = document.getElementById('attackLabel');
  const html = document.documentElement;
  const R = ART._internal.R;

  const TRAITS = {
    mama: 'BALANCED + HEALS HERSELF',
    dada: 'TOUGH: 7 HEARTS, SLOW START',
    lorraine: 'FAST FEET + DOUBLE JUMP',
    james: 'DOUBLE JUMP + BIG SHIELD',
    louis: 'FASTEST HERO + HUGE JUMP'
  };

  const App = {
    screen: 'title', time: 0, screenT: 0,
    heroIndex: Math.max(0, HEROES.findIndex(function (h) { return h.id === Save.data.hero; })),
    nextStage: Math.max(0, Save.data.unlocked - 1),
    selId: 'start', hit: [], hoverId: null, hoverHero: null,
    hoverX: -50, hoverY: -50, mouseActive: false,
    paused: false, helpFrom: 'title', result: null, chromeKey: '', lastHudKey: '',
    touchPointers: new Map(), acc: 0
  };

  const keyHeld = { left: false, right: false, jump: false, attack: false, special: false };
  const touchHeld = { left: false, right: false, jump: false, attack: false, special: false };
  const just = new Set();

  function selectedHero() { return HEROES[App.heroIndex] || HEROES[0]; }
  function heroIndexById(id) { const i = HEROES.findIndex(function (h) { return h.id === id; }); return i < 0 ? 0 : i; }

  // ------------------------------------------------------------------ small helpers
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pad(n, l) { let s = String(n); while (s.length < l) s = '0' + s; return s; }
  function fmtScore(n) { return pad(Math.floor(n), 6); }
  function fmtTime(sec) {
    const s = Math.max(0, sec || 0); const m = Math.floor(s / 60); const r = s - m * 60;
    return pad(m, 2) + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
  }
  function statVal(v, lo, hi) { return clamp(Math.round((v - lo) / (hi - lo) * 4) + 1, 1, 5); }
  function speedStat(h) { return statVal(h.speed, 72, 136); }
  function jumpStat(h) { return statVal(h.jump, 192, 242); }
  function hpStat(h) { return clamp(Math.round(h.hp * 5 / 7), 1, 5); }

  function addHit(list, id, x, y, w, h, extra) {
    const o = { id: id, x: x, y: y, w: w, h: h };
    if (extra) for (const k in extra) o[k] = extra[k];
    list.push(o); return o;
  }
  function ensureSel(hits, def) {
    if (App.selId && hits.some(function (h) { return h.id === App.selId; })) return;
    App.selId = def || (hits[0] ? hits[0].id : null);
  }
  function pickHit(x, y) {
    const hits = App.hit;
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    // touch margin: 9 logical pixels around small menu targets
    let best = null, bestD = 1e9;
    const M = 9;
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (x >= h.x - M && x <= h.x + h.w + M && y >= h.y - M && y <= h.y + h.h + M) {
        const dx = x - (h.x + h.w / 2), dy = y - (h.y + h.h / 2), d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = h; }
      }
    }
    return best;
  }
  function computeHover() {
    if (!App.mouseActive || appIsTouchOnly()) { App.hoverId = null; App.hoverHero = null; return; }
    const h = pickHit(App.hoverX, App.hoverY);
    App.hoverId = h ? h.id : null;
    App.hoverHero = h && h.hero ? h.hero : null;
  }
  function appIsTouchOnly() { return html.classList.contains('touch-mode'); }

  function panel(x, y, w, h, fill, border) {
    fill = fill || 'rgba(13,10,38,0.93)'; border = border || '#6a58ad';
    R(ctx, x + 3, y + 2, w - 6, h, 'rgba(3,2,12,0.45)');
    R(ctx, x + 3, y, w - 6, h, fill); R(ctx, x, y + 3, w, h - 6, fill);
    R(ctx, x + 2, y + 1, w - 4, 1, border); R(ctx, x + 2, y + h - 2, w - 4, 1, border);
    R(ctx, x + 1, y + 2, 1, h - 4, border); R(ctx, x + w - 2, y + 2, 1, h - 4, border);
    R(ctx, x + 3, y + 1, w - 6, 1, 'rgba(255,255,255,0.10)');
    R(ctx, x + 5, y + 4, 2, 2, '#ffd166'); R(ctx, x + w - 6, y + 4, 2, 2, '#ffd166');
    R(ctx, x + 5, y + h - 6, 2, 2, '#ffd166'); R(ctx, x + w - 6, y + h - 6, 2, 2, '#ffd166');
  }

  function button(hits, id, x, y, w, h, label, opts) {
    opts = opts || {};
    addHit(hits, id, x, y, w, h);
    const active = App.selId === id || App.hoverId === id;
    const primary = !!opts.primary;
    const scale = opts.scale || 1;
    R(ctx, x, y + 3, w, h - 1, '#05030f');
    if (primary) {
      R(ctx, x, y, w, h, active ? '#ffe390' : '#ffd166');
      R(ctx, x, y, w, 2, '#fff6ce'); R(ctx, x, y + h - 2, w, 2, '#c9862e');
      if (active) { R(ctx, x - 1, y - 1, w + 2, 1, '#fff6ea'); R(ctx, x - 1, y, 1, h, '#fff6ea'); R(ctx, x + w, y, 1, h, '#fff6ea'); R(ctx, x - 1, y + h, w + 2, 1, '#fff6ea'); }
    } else {
      R(ctx, x, y, w, h, active ? '#40337a' : '#241c52');
      R(ctx, x, y, w, 2, active ? '#a596e8' : '#5a4a9a'); R(ctx, x, y + h - 2, w, 2, '#141033');
      R(ctx, x, y, 2, h, active ? '#6d5fb5' : '#3a2e73'); R(ctx, x + w - 2, y, 2, h, active ? '#6d5fb5' : '#3a2e73');
      if (active) { R(ctx, x + 5, y + Math.floor(h / 2) - 1, 3, 3, '#ffd166'); }
    }
    ART.drawText(ctx, label, x + w / 2, y + Math.round((h - 7 * scale) / 2) - (scale > 1 ? 1 : 0), {
      scale: scale, align: 'center', color: primary ? '#3a1220' : (active ? '#fff6ea' : '#d9cff5'), shadow: primary ? '#d49a3a' : '#0a0618'
    });
  }

  function drawMenuBg(theme, t, cam, dim) {
    const fake = { theme: theme };
    Render.drawSky(ctx, fake, cam, t);
    Render.drawParallax(ctx, fake, cam, t);
    ctx.save(); ctx.translate(-Math.round(cam), 0);
    Render.drawGround(ctx, Math.round(cam), theme);
    ctx.restore();
    Render.drawSnowfall(ctx, t, 0.85, cam);
    if (dim) R(ctx, 0, 0, W, H, 'rgba(7,6,22,' + dim + ')');
  }

  function drawStatBars(x, y, label, value, color) {
    ART.drawText(ctx, label, x, y, { scale: 1, color: '#b7acd9', shadow: '#0a0618' });
    const bx = x + Math.max(24, ART.textWidth(label, 1) + 5);
    for (let i = 0; i < 5; i++) {
      R(ctx, bx + i * 7, y, 6, 6, '#0b0822');
      R(ctx, bx + i * 7 + 1, y + 1, 4, 4, i < value ? color : '#352a62');
    }
    return bx + 5 * 7;
  }

  // ------------------------------------------------------------------ screen flow
  function setScreen(name) {
    App.screen = name; App.screenT = 0; App.hit = []; App.selId = null; App.hoverId = null; App.hoverHero = null;
    syncChrome();
  }

  function goTitle() {
    App.paused = false; Sound.setPaused(false); Sound.setTrack('title');
    setScreen('title'); App.selId = 'start';
  }
  function goSelect(nextStage) {
    App.nextStage = clamp(nextStage | 0, 0, STAGES.length - 1);
    App.heroIndex = heroIndexById(Save.data.hero);
    App.paused = false; Sound.setPaused(false); Sound.setTrack('title');
    setScreen('select'); App.selId = 'start';
  }
  function goHelp(from) {
    App.helpFrom = from || 'title'; setScreen('help'); App.selId = 'back';
  }
  function goBrief() {
    App.paused = false; Sound.setPaused(false); Sound.setTrack('title');
    setScreen('brief'); App.selId = 'go';
  }
  function beginPlay() {
    const h = selectedHero();
    Save.data.hero = h.id; Save.persist();
    Core.startStage(App.nextStage, h.id);
    App.paused = false; App.acc = 0; Sound.setPaused(false); clearInputs();
    if (attackLabel) attackLabel.textContent = h.attackLabel;
    setScreen('play');
    Sound.sfx('confirm');
  }
  function clearInputs() {
    for (const k in keyHeld) { keyHeld[k] = false; touchHeld[k] = false; }
    just.clear(); App.touchPointers.clear();
    const btns = touchEl.querySelectorAll('.tbtn.is-down');
    for (let i = 0; i < btns.length; i++) btns[i].classList.remove('is-down');
  }
  function togglePause() {
    const G = Core.G;
    if (App.screen === 'play') {
      if (!G || G.phase !== 'playing') return;
      App.paused = true; Sound.setPaused(true); clearInputs();
      setScreen('pause'); App.selId = 'resume'; Sound.init();
    } else if (App.screen === 'pause') {
      resumeGame();
    }
  }
  function resumeGame() {
    if (!Core.G) return; App.paused = false; App.acc = 0; Sound.setPaused(false); clearInputs();
    setScreen('play'); Sound.sfx('confirm');
  }
  function restartStage() {
    const G = Core.G; if (!G) return;
    App.paused = false; Sound.setPaused(false);
    Core.startStage(G.stageIndex, G.heroId); App.acc = 0; clearInputs();
    setScreen('play'); Sound.setTrack(Core.G.st.music); Sound.sfx('confirm');
  }
  function leavePauseTo(fn) {
    App.paused = false; Sound.setPaused(false); App.acc = 0; clearInputs(); fn();
  }

  function openResult() {
    const G = Core.G; if (!G || App.screen !== 'play') return;
    const cleared = G.phase === 'cleared';
    const si = G.stageIndex, h = G.hero, d = Save.data;
    const res = {
      cleared: cleared, final: cleared && si === STAGES.length - 1, stageIndex: si, stageTag: G.st.tag, stageName: G.st.name,
      heroId: h.id, heroName: h.name, score: G.score, time: G.stageTime, flakes: G.flakes, totalFlakes: G.totalFlakes,
      kills: G.kills, hp: G.player.hp, maxHp: G.player.maxHp, bonus: G.bonus, clearBonus: G.clearBonus, isBest: false, prevBest: d.bestScores[si] || 0
    };
    if (cleared) {
      d.cleared[si] = true;
      d.unlocked = Math.max(d.unlocked, Math.min(STAGES.length, si + 2));
      d.totalFlakes += G.flakes;
      if (res.score > (d.bestScores[si] || 0)) { d.bestScores[si] = res.score; res.isBest = true; }
      if (!d.bestTimes[si] || res.time < d.bestTimes[si]) d.bestTimes[si] = res.time;
      Sound.sfx(si === STAGES.length - 1 ? 'victory' : 'confirm');
    }
    d.hero = h.id; Save.persist();
    App.result = res;
    App.paused = false; Sound.setPaused(false);
    App.heroIndex = heroIndexById(h.id);
    if (cleared && res.final) { setScreen('ending'); App.selId = 'again'; Sound.setTrack('ending'); }
    else { setScreen('result'); App.selId = cleared ? 'next' : 'replay'; Sound.setTrack('title'); }
  }

  // ------------------------------------------------------------------ actions
  function toggleSound() {
    Save.data.sound = !Save.data.sound;
    Sound.setMuted(!Save.data.sound);
    if (Save.data.sound) Sound.init();
    Save.persist(); updateSoundBtn(); Sound.sfx('confirm');
  }
  function updateSoundBtn() { soundBtn.textContent = Save.data.sound ? 'SOUND ON' : 'SOUND OFF'; }

  function activate(id) {
    if (!id) return;
    if (id.indexOf('hero:') === 0) {
      App.heroIndex = heroIndexById(id.slice(5)); Sound.sfx('select'); return;
    }
    switch (App.screen) {
      case 'title':
        if (id === 'start') { Sound.sfx('confirm'); goSelect(Save.data.unlocked > 1 ? Save.data.unlocked - 1 : 0); }
        else if (id === 'new') { Sound.sfx('confirm'); Save.resetAdventure(); goSelect(0); }
        else if (id === 'help') { Sound.sfx('ui'); goHelp('title'); }
        break;
      case 'help':
        if (id === 'back') { Sound.sfx('back'); if (App.helpFrom === 'pause') { goTitle(); } else goTitle(); }
        break;
      case 'select':
        if (id === 'start') goBrief();
        else if (id === 'back') { Sound.sfx('back'); goTitle(); }
        break;
      case 'brief':
        if (id === 'go') beginPlay();
        else if (id === 'back') { Sound.sfx('back'); goSelect(App.nextStage); }
        break;
      case 'pause':
        if (id === 'resume') resumeGame();
        else if (id === 'restart') leavePauseTo(restartStage);
        else if (id === 'heroes') leavePauseTo(function () { goSelect(Core.G ? Core.G.stageIndex : 0); });
        else if (id === 'title') leavePauseTo(goTitle);
        break;
      case 'result': {
        const res = App.result; if (!res) break;
        if (id === 'next') { Sound.sfx('confirm'); App.heroIndex = heroIndexById(res.heroId); App.nextStage = Math.min(STAGES.length - 1, res.stageIndex + 1); goBrief(); }
        else if (id === 'replay') { Sound.sfx('confirm'); App.heroIndex = heroIndexById(res.heroId); App.nextStage = res.stageIndex; goBrief(); }
        else if (id === 'heroes') { Sound.sfx('ui'); const ns = res.cleared ? Math.min(STAGES.length - 1, res.stageIndex + 1) : res.stageIndex; App.heroIndex = heroIndexById(res.heroId); Save.data.hero = res.heroId; goSelect(ns); }
        else if (id === 'title') { Sound.sfx('back'); goTitle(); }
        break;
      }
      case 'ending': {
        const res = App.result;
        if (id === 'again') { Sound.sfx('confirm'); App.heroIndex = heroIndexById(res ? res.heroId : Save.data.hero); App.nextStage = 0; goBrief(); }
        else if (id === 'heroes') { Sound.sfx('ui'); App.heroIndex = heroIndexById(res ? res.heroId : Save.data.hero); goSelect(0); }
        else if (id === 'title') { Sound.sfx('back'); goTitle(); }
        break;
      }
      default: break;
    }
  }

  function cycleSel(delta) {
    if (!App.hit.length) return;
    let i = App.hit.findIndex(function (h) { return h.id === App.selId; });
    if (i < 0) i = 0; else i = (i + delta + App.hit.length) % App.hit.length;
    App.selId = App.hit[i].id; Sound.sfx('ui');
  }

  function handleMenuKey(code) {
    switch (App.screen) {
      case 'title': case 'pause': case 'result': case 'ending': case 'help': {
        if (code === 'ArrowUp' || code === 'ArrowLeft') { cycleSel(-1); }
        else if (code === 'ArrowDown' || code === 'ArrowRight') { cycleSel(1); }
        else if (code === 'Enter' || code === 'Space') { if (App.selId) activate(App.selId); }
        else if (code === 'Escape' || code === 'Backspace') {
          if (App.screen === 'title') return;
          if (App.screen === 'pause') resumeGame();
          else if (App.screen === 'help') { Sound.sfx('back'); goTitle(); }
          else if (App.screen === 'result') { Sound.sfx('back'); goTitle(); }
          else if (App.screen === 'ending') { Sound.sfx('back'); goTitle(); }
        }
        break;
      }
      case 'select': {
        if (code === 'ArrowLeft') { App.heroIndex = (App.heroIndex + HEROES.length - 1) % HEROES.length; Sound.sfx('select'); }
        else if (code === 'ArrowRight') { App.heroIndex = (App.heroIndex + 1) % HEROES.length; Sound.sfx('select'); }
        else if (code === 'Enter' || code === 'Space') goBrief();
        else if (code === 'Escape' || code === 'Backspace') { Sound.sfx('back'); goTitle(); }
        else if (/^Digit[1-5]$/.test(code)) { App.heroIndex = parseInt(code.slice(5), 10) - 1; Sound.sfx('select'); }
        break;
      }
      case 'brief': {
        if (code === 'Enter' || code === 'Space') beginPlay();
        else if (code === 'Escape' || code === 'Backspace') { Sound.sfx('back'); goSelect(App.nextStage); }
        break;
      }
      default: break;
    }
  }

  // ------------------------------------------------------------------ input: touch / mouse / keyboard
  function enableTouchMode() {
    if (html.classList.contains('touch-mode')) return;
    html.classList.add('touch-mode');
    App.mouseActive = false; App.hoverId = null; App.hoverHero = null;
    syncChrome();
  }
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }

  canvas.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    const p = toLogical(e); App.hoverX = p.x; App.hoverY = p.y; App.mouseActive = true; computeHover();
  });
  canvas.addEventListener('pointerleave', function () { App.mouseActive = false; App.hoverId = null; App.hoverHero = null; });
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault(); Sound.init();
    if (e.pointerType === 'touch') enableTouchMode();
    const p = toLogical(e);
    App.hoverX = p.x; App.hoverY = p.y; App.mouseActive = e.pointerType !== 'touch';
    try { canvas.focus({ preventScroll: true }); } catch (err) { canvas.focus(); }
    if (App.screen === 'play') return;
    const h = pickHit(p.x, p.y);
    if (h) {
      if (h.hero) App.hoverHero = h.hero;
      activate(h.id);
    }
  });

  // touch controls
  function onTouchDown(e) {
    const btn = e.target && e.target.closest ? e.target.closest('.tbtn') : null;
    if (!btn) return;
    e.preventDefault(); Sound.init(); enableTouchMode();
    const ctrl = btn.getAttribute('data-control'); if (!ctrl) return;
    const prev = App.touchPointers.get(e.pointerId);
    if (prev) prev.btn.classList.remove('is-down');
    App.touchPointers.set(e.pointerId, { ctrl: ctrl, btn: btn });
    try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    btn.classList.add('is-down');
    touchHeld[ctrl] = true;
    if (ctrl === 'jump' || ctrl === 'special' || ctrl === 'attack') just.add(ctrl);
  }
  function onTouchUp(e) {
    const cur = App.touchPointers.get(e.pointerId); if (!cur) return;
    App.touchPointers.delete(e.pointerId);
    cur.btn.classList.remove('is-down');
    if (!Array.from(App.touchPointers.values()).some(function (p) { return p.ctrl === cur.ctrl; })) touchHeld[cur.ctrl] = false;
  }
  touchEl.addEventListener('pointerdown', onTouchDown);
  touchEl.addEventListener('pointerup', onTouchUp);
  touchEl.addEventListener('pointercancel', onTouchUp);
  touchEl.addEventListener('lostpointercapture', onTouchUp);
  touchEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  soundBtn.addEventListener('click', function () { Sound.init(); toggleSound(); soundBtn.blur(); });
  pauseBtn.addEventListener('click', function () { Sound.init(); togglePause(); pauseBtn.blur(); });

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'attack', KeyJ: 'attack', KeyX: 'special', KeyK: 'special'
  };
  window.addEventListener('keydown', function (e) {
    const code = e.code;
    const ctrl = KEYMAP[code];
    if (e.repeat) { if (ctrl || code === 'Space' || code === 'KeyP' || code === 'KeyM') e.preventDefault(); return; }
    Sound.init();
    // A focused topbar button would also fire its click on Enter or Space and undo the menu action.
    const ae = document.activeElement;
    if (ae && ae.tagName === 'BUTTON' && (code === 'Enter' || code === 'Space')) { e.preventDefault(); ae.blur(); }
    if (code === 'KeyM') { e.preventDefault(); toggleSound(); return; }
    if (App.screen === 'play' && !App.paused) {
      if (code === 'KeyP' || code === 'Escape') { e.preventDefault(); togglePause(); return; }
      if (ctrl) { e.preventDefault(); keyHeld[ctrl] = true; if (ctrl === 'jump' || ctrl === 'special' || ctrl === 'attack') just.add(ctrl); return; }
      return;
    }
    if (App.screen === 'pause' && (code === 'KeyP' || code === 'Escape')) { e.preventDefault(); resumeGame(); return; }
    if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Enter' || code === 'Backspace') e.preventDefault();
    handleMenuKey(code);
  });
  window.addEventListener('keyup', function (e) {
    const ctrl = KEYMAP[e.code];
    if (ctrl) { keyHeld[ctrl] = false; if (App.screen === 'play') e.preventDefault(); }
  });
  window.addEventListener('blur', function () { clearInputs(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearInputs(); if (App.screen === 'play' && App.paused === false) togglePause(); }
  });
  document.addEventListener('touchstart', function () { enableTouchMode(); }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1) { e.preventDefault(); return; }
    if (App.screen === 'play') e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });
  document.addEventListener('selectstart', function (e) { e.preventDefault(); });
  window.addEventListener('scroll', function () { window.scrollTo(0, 0); }, { passive: true });

  // ------------------------------------------------------------------ input for core
  function buildInput() {
    return {
      left: keyHeld.left || touchHeld.left, right: keyHeld.right || touchHeld.right,
      jump: just.has('jump'), attack: keyHeld.attack || touchHeld.attack, special: just.has('special')
    };
  }

  // ------------------------------------------------------------------ chrome (HTML buttons + touch deck)
  function syncChrome() {
    const G = Core.G;
    const canPause = App.screen === 'play' || App.screen === 'pause';
    const label = App.screen === 'pause' ? 'RESUME' : 'PAUSE';
    const showTouch = App.screen === 'play' && !App.paused && !!G && G.phase === 'playing';
    const key = (canPause ? '1' : '0') + label + (showTouch ? '1' : '0') + (Save.data.sound ? '1' : '0');
    if (key === App.chromeKey) return;
    App.chromeKey = key;
    pauseBtn.disabled = !canPause; pauseBtn.textContent = label;
    soundBtn.textContent = Save.data.sound ? 'SOUND ON' : 'SOUND OFF';
    soundBtn.setAttribute('aria-pressed', Save.data.sound ? 'false' : 'true');
    touchEl.classList.toggle('touch-hidden', !showTouch);
    touchEl.setAttribute('aria-hidden', showTouch ? 'false' : 'true');
  }
  function updateCoolMeter() {
    const G = Core.G; if (!G) return;
    const btn = touchEl.querySelector('.tbtn.special'); if (!btn) return;
    const p = G.player, ready = p.specialCd <= 0;
    const pct = ready ? 0 : Math.round(p.specialCd / p.specialCdMax * 100);
    const k = pct + (ready ? 'r' : 'c');
    if (btn.getAttribute('data-cool') === k) return;
    btn.setAttribute('data-cool', k);
    btn.style.setProperty('--cool', pct + '%');
    btn.classList.toggle('is-cooling', !ready);
  }

  // ------------------------------------------------------------------ render dispatch
  function drawTitle(t) {
    const cam = 430 + Math.sin(t * 0.08) * 36;
    drawMenuBg('candy', t, cam, 0);
    R(ctx, 0, 0, W, 76, 'rgba(7,5,26,0.30)');

    // Santa's sleigh crossing the sky
    const fx = ((t * 17) % 540) - 80, fy = 76 + Math.sin(t * 2.2) * 3;
    if (fx > -50 && fx < W + 40) {
      for (let i = 0; i < 5; i++) R(ctx, fx - 5 - i * 5, fy + 2 + ((i * 3) % 3), 3, 1, 'rgba(255,224,138,' + (0.55 - i * 0.1) + ')');
      R(ctx, fx + 1, fy + 5, 20, 2, '#ffd166'); R(ctx, fx - 1, fy + 4, 3, 4, '#ffd166'); R(ctx, fx + 18, fy, 10, 6, '#8f1f3c'); R(ctx, fx + 20, fy - 4, 6, 4, '#e63946'); R(ctx, fx + 23, fy - 6, 4, 3, '#f4c7a3'); R(ctx, fx + 25, fy - 4, 2, 2, '#fff6ea');
      R(ctx, fx + 32, fy - 2, 9, 5, '#5a3a24'); R(ctx, fx + 39, fy - 6, 4, 4, '#5a3a24'); R(ctx, fx + 41, fy - 10, 1, 4, '#d9c7b0'); R(ctx, fx + 43, fy - 11, 1, 4, '#d9c7b0'); R(ctx, fx + 36, fy + 3, 2, 4, '#3d2718'); R(ctx, fx + 40, fy + 3, 2, 4, '#3d2718');
    }

    // foreground snow bank where the family stands
    R(ctx, 0, 170, 226, H - 170, '#e9f5ff'); R(ctx, 0, 168, 226, 2, '#ffffff'); R(ctx, 0, 172, 226, 1, '#ffffff');
    R(ctx, 0, 181, 226, H - 181, '#cfe4fa'); R(ctx, 0, 197, 226, H - 197, '#a9c7ea');
    R(ctx, 226, 174, 4, H - 174, '#e9f5ff'); R(ctx, 230, 180, 4, H - 180, '#cfe4fa'); R(ctx, 234, 187, 6, H - 187, '#9bb9e2');
    for (let i = 0; i < 12; i++) { const sx = (i * 53 + 17) % 220, sy = 174 + ((i * 7) % 26); R(ctx, sx, sy, 2, 2, i % 2 ? '#ffffff' : '#9fc3ea'); }
    R(ctx, 200, 158, 14, 12, '#2a8a58'); R(ctx, 202, 155, 10, 4, '#3c9a68'); R(ctx, 205, 158, 3, 12, '#ffd166'); R(ctx, 202, 155, 10, 2, '#ffffff'); R(ctx, 200, 170, 14, 2, 'rgba(14,12,44,0.22)');

    const squad = [['louis', 26], ['james', 58], ['lorraine', 86], ['mama', 124], ['dada', 171]];
    for (let i = 0; i < squad.length; i++) {
      const id = squad[i][0], x = squad[i][1], w = id === 'dada' ? 22 : id === 'louis' ? 17 : 11;
      R(ctx, x - w, 170, w * 2, 3, 'rgba(22,32,80,0.24)');
      ART.drawHero(ctx, id, x, 172, 1, { anim: 0, attack: false }, t + i * 0.43, 2);
    }
    ART.drawText(ctx, 'A 16-BIT CHRISTMAS ADVENTURE', 113, 203, { scale: 1, align: 'center', color: '#4a5c98', shadow: null });

    // logo
    ART.drawText(ctx, "SANTA'S", 192, 8, { scale: 2, align: 'center', color: '#ffd166', shadow: '#7a1730' });
    ART.drawText(ctx, 'SLEIGH SQUAD', 192, 22, { scale: 4, align: 'center', color: '#fff6ea', shadow: '#9d1f35', outline: true, outlineColor: '#120b2e' });
    R(ctx, 130, 57, 124, 11, '#7a1730'); R(ctx, 132, 55, 120, 11, '#b3263d'); R(ctx, 134, 55, 116, 1, '#ff8fab'); R(ctx, 124, 60, 8, 5, '#7a1730'); R(ctx, 252, 60, 8, 5, '#7a1730');
    ART.drawText(ctx, 'SAVE CHRISTMAS!', 192, 57, { scale: 1, align: 'center', color: '#ffe08a', shadow: '#4a0d1c' });

    panel(236, 86, 140, 122, 'rgba(12,9,36,0.92)', '#6a58ad');
    const hits = [];
    const hasNew = Save.data.unlocked > 1 || Save.data.cleared.some(Boolean) || Save.data.totalFlakes > 0;
    const startLabel = Save.data.unlocked > 1 ? 'CONTINUE - STAGE ' + Save.data.unlocked : 'START ADVENTURE';
    let by = hasNew ? 92 : 95;
    button(hits, 'start', 242, by, 128, 35, startLabel, { primary: true });
    button(hits, 'help', 242, by + 41, 128, 30, 'HOW TO PLAY');
    if (hasNew) button(hits, 'new', 242, by + 77, 128, 22, 'NEW GAME');
    ensureSel(hits, 'start');
    const totalBest = Save.data.bestScores.reduce(function (a, b) { return a + b; }, 0);
    ART.drawText(ctx, totalBest > 0 ? 'BEST SCORE ' + fmtScore(totalBest) : '5 HEROES - 3 STAGES', 306, hasNew ? 196 : 186, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });
    if (!hasNew) ART.drawText(ctx, 'ONE HAPPY CHRISTMAS', 306, 196, { scale: 1, align: 'center', color: '#b7acd9', shadow: '#0a0618' });
    App.hit = hits;
  }

  function drawSelect(t) {
    const cam = 560 + Math.sin(t * 0.1) * 30;
    drawMenuBg('workshop', t, cam, 0.44);
    ART.drawText(ctx, 'CHOOSE YOUR HERO', 192, 7, { scale: 2, align: 'center', color: '#ffd166', shadow: '#7a1730', outline: true });
    const hits = [];
    for (let i = 0; i < HEROES.length; i++) {
      const h = HEROES[i], x = 12 + i * 73, y = 26, w = 68, hh = 102;
      const sel = i === App.heroIndex, hov = App.hoverHero === h.id;
      addHit(hits, 'hero:' + h.id, x, y, w, hh, { hero: h.id });
      R(ctx, x + 2, y + 3, w - 2, hh, 'rgba(3,2,12,0.5)');
      R(ctx, x, y, w, hh, sel ? h.dark : '#17123c');
      R(ctx, x, y, w, 3, h.color);
      R(ctx, x, y + 3, w, 22, 'rgba(255,255,255,0.035)');
      if (sel) {
        R(ctx, x, y, w, 1, '#fff6ea'); R(ctx, x, y + hh - 1, w, 1, '#fff6ea'); R(ctx, x, y, 1, hh, '#fff6ea'); R(ctx, x + w - 1, y, 1, hh, '#fff6ea');
        R(ctx, x + 2, y + 2, w - 4, 1, '#ffd166'); R(ctx, x + 2, y + hh - 3, w - 4, 1, '#ffd166');
        R(ctx, x + w / 2 - 3, y - 4, 7, 2, '#ffd166'); R(ctx, x + w / 2 - 2, y - 2, 5, 2, '#ffd166'); R(ctx, x + w / 2 - 1, y, 3, 1, '#ffd166');
      } else if (hov) {
        R(ctx, x, y, w, 1, '#bfefff'); R(ctx, x, y + hh - 1, w, 1, '#bfefff'); R(ctx, x, y, 1, hh, '#bfefff'); R(ctx, x + w - 1, y, 1, hh, '#bfefff');
      } else {
        R(ctx, x, y, 1, hh, '#44357c'); R(ctx, x + w - 1, y, 1, hh, '#44357c'); R(ctx, x, y + hh - 1, w, 1, '#0d0a24');
      }
      R(ctx, x + 9, y + 84, w - 18, 3, sel ? h.color : '#2c235e'); R(ctx, x + 14, y + 87, w - 28, 2, 'rgba(9,7,28,0.35)');
      ART.drawHero(ctx, h.id, x + w / 2, y + 84, 1, { anim: 0, attack: false }, t + i * 0.45, 2);
      R(ctx, x + 3, y + hh - 13, w - 6, 10, sel ? 'rgba(9,7,28,0.78)' : 'rgba(9,7,28,0.5)');
      ART.drawText(ctx, h.id === 'james' ? 'JAMES' : h.name, x + w / 2, y + hh - 10, { scale: 1, align: 'center', color: sel ? '#fff6ea' : '#c8bce8', shadow: '#0a0618' });
    }

    panel(10, 133, 364, 76, 'rgba(12,9,36,0.95)', '#6a58ad');
    const h = selectedHero();
    ART.drawText(ctx, h.name, 18, 138, { scale: 2, color: h.color, shadow: '#0a0618', outline: true });
    const nw = ART.textWidth(h.name, 2);
    ART.drawText(ctx, h.role, 18 + nw + 10, 143, { scale: 1, color: '#b7acd9', shadow: '#0a0618' });
    ART.drawText(ctx, h.weaponLine, 18, 153, { scale: 1, color: '#fff6ea', shadow: '#0a0618' });
    ART.drawText(ctx, h.specialLine, 18, 163, { scale: 1, color: '#ffe9a8', shadow: '#0a0618' });
    drawStatBars(18, 177, 'SPD', speedStat(h), h.color);
    drawStatBars(83, 177, 'JMP', jumpStat(h), h.color);
    drawStatBars(150, 177, 'HP', hpStat(h), '#ff6b81');
    button(hits, 'back', 238, 181, 48, 25, 'BACK', {});
    button(hits, 'start', 291, 180, 79, 27, 'START', { primary: true });
    ensureSel(hits, 'start');
    App.hit = hits;
  }

  function drawHelp(t) {
    drawMenuBg('frost', t, 300 + Math.sin(t * 0.08) * 30, 0.52);
    panel(18, 6, 348, 204, 'rgba(12,9,36,0.96)', '#6a58ad');
    ART.drawText(ctx, 'HOW TO PLAY', 192, 13, { scale: 2, align: 'center', color: '#ffd166', shadow: '#7a1730', outline: true });
    R(ctx, 36, 31, 312, 1, '#4b3a86'); R(ctx, 36, 32, 312, 1, '#1a1440');
    const lines = [
      ['Santa is trapped! Beat 3 stages and their bosses', '#fff6ea'],
      ['to save Christmas.', '#fff6ea'],
      ['MOVE: A/D or ARROWS   JUMP: W/UP/SPACE', '#bfefff'],
      ['ATTACK: Z or J        SPECIAL: X or K', '#bfefff'],
      ['PAUSE: P or ESC       SOUND: M', '#bfefff'],
      ['Break gift piles to open the way. Beat the boss at', '#fff6ea'],
      ['the end of each stage. Grab snowflakes for points.', '#fff6ea'],
      ['Cocoa mugs heal 2 hearts. SPECIAL recharges itself.', '#fff6ea'],
      ['Cocoa magic gives one SECOND WIND each stage.', '#ffe08a'],
      ['Heroes differ in weapon, special move and movement.', '#fff6ea'],
      ['On phones use the touch buttons. Turn sideways', '#fff6ea'],
      ['for a wider view.', '#fff6ea']
    ];
    for (let i = 0; i < lines.length; i++) ART.drawText(ctx, lines[i][0], 27, 38 + i * 10, { scale: 1, color: lines[i][1], shadow: '#0a0618' });
    const hits = [];
    button(hits, 'back', 150, 180, 84, 25, 'GOT IT', { primary: true });
    ensureSel(hits, 'back');
    App.hit = hits;
  }
  function drawBrief(t) {
    const st = STAGES[App.nextStage], h = selectedHero(), final = App.nextStage === STAGES.length - 1;
    drawMenuBg(st.theme, t, 160 + App.nextStage * 280 + Math.sin(t * 0.08) * 24, 0.52);
    panel(8, 6, 368, 204, 'rgba(12,9,36,0.96)', '#6a58ad');
    ART.drawText(ctx, st.tag, 192, 11, { scale: 1, align: 'center', color: '#ffd166', shadow: '#0a0618' });
    ART.drawText(ctx, st.name, 192, 21, { scale: 2, align: 'center', color: '#fff6ea', shadow: '#9d1f35', outline: true });
    R(ctx, 20, 40, 344, 1, '#4b3a86'); R(ctx, 20, 41, 344, 1, '#1a1440');

    panel(16, 46, 126, 126, h.dark, h.color);
    R(ctx, 32, 133, 94, 3, h.color); R(ctx, 44, 136, 70, 2, 'rgba(9,7,28,0.35)');
    ART.drawHero(ctx, h.id, 79, 136, 1, { anim: 0, attack: false }, t, 2);
    const shortName = h.id === 'james' ? 'JAMES' : h.name;
    ART.drawText(ctx, shortName, 79, 140, { scale: 2, align: 'center', color: '#fff6ea', shadow: '#0a0618', outline: true });
    ART.drawText(ctx, h.role, 79, 154, { scale: 1, align: 'center', color: '#ffe9a8', shadow: '#0a0618' });
    const heartW = h.hp * 9 - 2, hx = 79 - Math.floor(heartW / 2);
    for (let i = 0; i < h.hp; i++) ART.drawHeart(ctx, hx + i * 9, 163, true, 1);

    const x = 150;
    ART.drawText(ctx, 'MISSION', x, 48, { scale: 1, color: '#ffd166', shadow: '#0a0618' });
    R(ctx, x, 57, 208, 1, '#352a62');
    const missions = ['BREAK ' + st.barricades.length + ' GIFT PILES.', 'DEFEAT ' + st.boss.name + '.', final ? 'FREE SANTA AND SAVE CHRISTMAS!' : 'REACH THE BOSS AT THE END.'];
    for (let i = 0; i < 3; i++) {
      R(ctx, x + 1, 65 + i * 10, 3, 3, '#ffd166');
      ART.drawText(ctx, missions[i], x + 8, 63 + i * 10, { scale: 1, color: '#fff6ea', shadow: '#0a0618' });
    }
    ART.drawText(ctx, 'YOUR KIT', x, 95, { scale: 1, color: '#ffd166', shadow: '#0a0618' });
    R(ctx, x, 104, 208, 1, '#352a62');
    ART.drawText(ctx, h.weaponLine, x, 107, { scale: 1, color: '#fff6ea', shadow: '#0a0618' });
    ART.drawText(ctx, h.specialLine, x, 117, { scale: 1, color: '#ffe9a8', shadow: '#0a0618' });
    ART.drawText(ctx, TRAITS[h.id], x, 127, { scale: 1, color: '#bfefff', shadow: '#0a0618' });
    ART.drawText(ctx, 'SPD ' + speedStat(h) + '/5  JMP ' + jumpStat(h) + '/5  HEARTS ' + h.hp, x, 141, { scale: 1, color: '#b7acd9', shadow: '#0a0618' });
    ART.drawText(ctx, 'TIP: HOLD ATTACK TO KEEP FIRING.', x, 154, { scale: 1, color: '#b7acd9', shadow: '#0a0618' });

    const hits = [];
    button(hits, 'back', 148, 182, 62, 25, 'BACK', {});
    button(hits, 'go', 242, 180, 124, 28, "LET'S GO!", { primary: true });
    ensureSel(hits, 'go');
    App.hit = hits;
  }

  function drawPause(t) {
    R(ctx, 0, 0, W, H, 'rgba(6,5,20,0.68)');
    panel(84, 26, 216, 178, 'rgba(12,9,36,0.97)', '#6a58ad');
    ART.drawText(ctx, 'PAUSED', 192, 34, { scale: 3, align: 'center', color: '#ffd166', shadow: '#7a1730', outline: true });
    ART.drawText(ctx, 'COCOA BREAK', 192, 60, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });
    const hits = [];
    button(hits, 'resume', 104, 75, 176, 28, 'RESUME', { primary: true });
    button(hits, 'restart', 104, 108, 176, 26, 'RESTART STAGE', {});
    button(hits, 'heroes', 104, 139, 176, 26, 'CHANGE HERO', {});
    button(hits, 'title', 104, 170, 176, 26, 'QUIT TO TITLE', {});
    ensureSel(hits, 'resume');
    App.hit = hits;
  }

  function drawResult(t) {
    const res = App.result; if (!res) return;
    const cleared = res.cleared;
    R(ctx, 0, 0, W, H, 'rgba(6,5,20,0.72)');
    panel(46, 14, 292, 194, 'rgba(12,9,36,0.97)', '#6a58ad');
    ART.drawText(ctx, cleared ? 'STAGE CLEAR!' : 'SNOWED UNDER!', 192, 22, { scale: 2, align: 'center', color: cleared ? '#ffd166' : '#ff8fab', shadow: cleared ? '#7a1730' : '#4a1730', outline: true });
    ART.drawText(ctx, res.stageTag + ' - ' + res.stageName, 192, 40, { scale: 1, align: 'center', color: '#b7acd9', shadow: '#0a0618' });
    R(ctx, 62, 51, 260, 1, '#4b3a86'); R(ctx, 62, 52, 260, 1, '#1a1440');
    const best = Save.data.bestScores[res.stageIndex] || 0;
    const rows = [
      ['SCORE', fmtScore(res.score), res.isBest ? '#ffe08a' : '#fff6ea'],
      [cleared ? (res.isBest ? 'NEW BEST!' : 'BEST') : 'BEST', fmtScore(best), res.isBest ? '#ffe08a' : '#bfefff'],
      ['TIME', fmtTime(res.time), '#fff6ea'],
      ['SNOWFLAKES', res.flakes + '/' + res.totalFlakes, '#bfefff'],
      ['FOES BONKED', String(res.kills), '#fff6ea'],
      ['HEARTS LEFT', res.hp + '/' + res.maxHp, '#ffb3c7']
    ];
    for (let i = 0; i < rows.length; i++) {
      const y = 58 + i * 10;
      if (i % 2 === 0) R(ctx, 58, y - 1, 268, 9, 'rgba(255,255,255,0.035)');
      ART.drawText(ctx, rows[i][0], 66, y, { scale: 1, color: i === 1 && res.isBest ? '#ffe08a' : '#b7acd9', shadow: '#0a0618' });
      ART.drawText(ctx, rows[i][1], 318, y, { scale: 1, align: 'right', color: rows[i][2], shadow: '#0a0618' });
    }
    if (cleared) {
      ART.drawText(ctx, 'CLEAR BONUS +' + res.clearBonus, 192, 122, { scale: 1, align: 'center', color: '#ffe08a', shadow: '#0a0618' });
      ART.drawText(ctx, 'TIME +' + res.bonus.time + '  HEARTS +' + res.bonus.hearts + '  FLAKES +' + res.bonus.flakes, 192, 133, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });
    } else {
      ART.drawText(ctx, 'THE GIFTS ARE STILL WAITING!', 192, 122, { scale: 1, align: 'center', color: '#ffb3c7', shadow: '#0a0618' });
      ART.drawText(ctx, 'COCOA MAGIC REFILLS EACH TRY.', 192, 133, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });
    }
    const hits = [];
    if (cleared) {
      button(hits, 'title', 56, 177, 52, 28, 'TITLE', {});
      button(hits, 'heroes', 113, 177, 56, 28, 'HEROES', {});
      button(hits, 'replay', 174, 177, 54, 28, 'REPLAY', {});
      button(hits, 'next', 233, 177, 100, 28, 'NEXT STAGE', { primary: true });
      ensureSel(hits, 'next');
    } else {
      button(hits, 'title', 56, 177, 64, 28, 'TITLE', {});
      button(hits, 'heroes', 125, 177, 74, 28, 'HEROES', {});
      button(hits, 'replay', 204, 177, 124, 28, 'TRY AGAIN', { primary: true });
      ensureSel(hits, 'replay');
    }
    App.hit = hits;
  }

  function drawEnding(t) {
    const res = App.result || { stageIndex: 2, score: 0, time: 0, flakes: 0, totalFlakes: 1, kills: 0, hp: 1, maxHp: 1, heroId: Save.data.hero, isBest: false };
    const hero = HEROES[heroIndexById(res.heroId)];
    const cam = 720 + Math.sin(t * 0.07) * 30;
    drawMenuBg('workshop', t, cam, 0.1);
    R(ctx, 0, 0, W, 36, 'rgba(7,5,26,0.44)');
    ART.drawText(ctx, 'CHRISTMAS IS SAVED!', 192, 4, { scale: 3, align: 'center', color: '#ffd166', shadow: '#7a1730', outline: true });
    ART.drawText(ctx, 'SANTA IS FREE AND THE SLEIGH IS READY!', 192, 29, { scale: 1, align: 'center', color: '#bfefff', shadow: '#0a0618' });

    // snow bank stage
    R(ctx, 0, 148, W, H - 148, '#e9f5ff'); R(ctx, 0, 146, W, 2, '#ffffff'); R(ctx, 0, 150, W, 1, '#ffffff'); R(ctx, 0, 162, W, H - 162, '#cfe4fa'); R(ctx, 0, 181, W, H - 181, '#a9c7ea');
    for (let i = 0; i < 22; i++) { const sx = (i * 61 + 13) % W, sy = 156 + ((i * 11) % 44); R(ctx, sx, sy, 2, 2, i % 2 ? '#ffffff' : '#9fc3ea'); }

    // Christmas tree
    ctx.save(); ctx.translate(34, 158); ctx.scale(0.8, 0.8); Render.drawBigTree(ctx, 0, 0, t); ctx.restore();
    // Santa (drawn at double size)
    R(ctx, 66, 153, 82, 3, 'rgba(22,32,80,0.22)');
    ctx.save(); ctx.translate(103, 154); ctx.scale(2, 2); ART.drawSanta(ctx, 0, 0, 1, t, { wave: true }); ctx.restore();
    // hero beside Santa
    R(ctx, 156, 153, 44, 3, 'rgba(22,32,80,0.22)');
    ART.drawHero(ctx, hero.id, 178, 154, -1, { anim: 0, attack: false }, t, 2);

    // results panel
    panel(226, 38, 146, 108, 'rgba(12,9,36,0.95)', '#6a58ad');
    ART.drawText(ctx, 'MERRY CHRISTMAS!', 299, 44, { scale: 1, align: 'center', color: '#ffd166', shadow: '#0a0618' });
    R(ctx, 236, 54, 126, 1, '#4b3a86');
    const totalBest = Save.data.bestScores.reduce(function (a, b) { return a + b; }, 0);
    const rows = [
      ['SCORE', fmtScore(res.score), '#fff6ea'], ['TIME', fmtTime(res.time), '#fff6ea'], ['SNOWFLAKES', res.flakes + '/' + res.totalFlakes, '#bfefff'],
      ['FOES BONKED', String(res.kills), '#fff6ea'], ['HEARTS LEFT', res.hp + '/' + res.maxHp, '#ffb3c7'], ['HERO', hero.name, hero.color], ['BEST TOTAL', fmtScore(totalBest), '#ffe08a']
    ];
    for (let i = 0; i < rows.length; i++) {
      ART.drawText(ctx, rows[i][0], 236, 57 + i * 9, { scale: 1, color: '#b7acd9', shadow: '#0a0618' });
      ART.drawText(ctx, rows[i][1], 362, 57 + i * 9, { scale: 1, align: 'right', color: rows[i][2], shadow: '#0a0618' });
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63 + t * 0.5, sx = 196 + Math.cos(a) * 22, sy = 70 + Math.sin(a * 1.3) * 11;
      R(ctx, Math.round(sx), Math.round(sy), 2, 2, i % 2 ? '#ffe08a' : '#ff8fab');
    }
    ART.drawText(ctx, 'THANK YOU FOR SAVING CHRISTMAS!', 192, 160, { scale: 1, align: 'center', color: '#ffe08a', shadow: '#0a0618', outline: true });
    const hits = [];
    button(hits, 'again', 81, 177, 88, 28, 'PLAY AGAIN', { primary: true });
    button(hits, 'heroes', 175, 177, 64, 28, 'HEROES', {});
    button(hits, 'title', 245, 177, 58, 28, 'TITLE', {});
    ensureSel(hits, 'again');
    App.hit = hits;
  }

  function render(t) {
    ctx.imageSmoothingEnabled = false;
    computeHover();
    switch (App.screen) {
      case 'title': drawTitle(t); break;
      case 'select': drawSelect(t); break;
      case 'help': drawHelp(t); break;
      case 'brief': drawBrief(t); break;
      case 'play': Render.drawWorld(ctx, Core.G, t); break;
      case 'pause': Render.drawWorld(ctx, Core.G, t); drawPause(t); break;
      case 'result': Render.drawWorld(ctx, Core.G, t); drawResult(t); break;
      case 'ending': drawEnding(t); break;
      default: break;
    }
    computeHover();
    syncChrome();
    updateCoolMeter();
  }

  // ------------------------------------------------------------------ main loop (fixed time step)
  let last = performance.now();
  function frame(now) {
    window.requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now;
    if (!isFinite(dt) || dt < 0) dt = 0; if (dt > 0.1) dt = 0.1;
    App.time += dt; App.screenT += dt;
    if (App.screen === 'play' && !App.paused && Core.G) {
      App.acc += dt;
      let n = 0;
      while (App.acc >= STEP && n < 5) {
        const G = Core.G;
        const inp = G.phase === 'playing' ? buildInput() : { left: false, right: false, jump: false, attack: false, special: false };
        Core.step(STEP, inp); just.clear(); App.acc -= STEP; n++;
        const phase = Core.G.phase;
        if (phase === 'cleared' && Core.G.phaseTimer >= 1.85) { openResult(); break; }
        if (phase === 'gameover' && Core.G.phaseTimer >= 1.45) { openResult(); break; }
      }
      if (App.acc > 0.25) App.acc = 0.25;
    } else { App.acc = 0; }
    render(now / 1000);
  }

  // ------------------------------------------------------------------ boot
  (function boot() {
    try {
      if (window.matchMedia && (window.matchMedia('(hover: none)').matches || window.matchMedia('(pointer: coarse)').matches)) html.classList.add('touch-mode');
    } catch (e) {}
    Sound.setMuted(!Save.data.sound);
    Sound.setTrack('title');
    updateSoundBtn(); syncChrome();
    App.screen = 'title'; App.selId = 'start';
    window.requestAnimationFrame(frame);
  })();

  // expose a small hook for automated checks
  window.SleighSquad = { App: App, activate: activate, pickHit: pickHit, goTitle: goTitle, beginPlay: beginPlay, openResult: openResult };
})();
