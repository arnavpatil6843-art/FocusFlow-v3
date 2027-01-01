/**
 * Focusflow/js/themes.js — Nexora V10.23 Flagship WebGL Shader + Real Media + Hardware HUD Engine
 * • GLSL ES 1.00 safe (zero pow(negative, 2.0) NaN bugs on Adreno/Mali Android GPUs)
 * • Dynamic katana split angle matched to phone viewport aspect ratio
 * • Movie-accurate Iron Man Mark 85 Arc Reactor, 8-leg Spider-Man silk web emblem, F1 5-light gantry
 * • Automatic WebGL context cleanup on finish/skip
 */
(function () {
  'use strict';

  const CATALOG = [
    { id: 'none', name: 'Palette Pure', sub: 'Obsidian glass & champagne prism', bg: '#08090C', dot: '#C8B48E', sec: '#4D9E81', toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'RECOVERY', focusBtn: 'Start Focus', sleepTag: 'READINESS', emptyTitle: 'Clean slate.' },
    { id: 'f1-pitwall', name: 'Apex Pit Wall', sub: 'Carbon aero, kerb lines & race telemetry', bg: '#08090C', dot: '#D93838', sec: '#D4B44C', toast: 'PIT WALL', focus: 'QUALIFYING LAP', rest: 'PIT STOP', focusBtn: 'Lights Out', sleepTag: 'RACE FIT', emptyTitle: 'Track clear.' },
    { id: 'porsche-gt', name: 'Porsche GT', sub: 'Alcantara cockpit & Weissach chrono', bg: '#090B09', dot: '#93C442', sec: '#C84040', toast: 'WEISSACH', focus: 'TRACK PACE', rest: 'COOL DOWN', focusBtn: 'Launch Control', sleepTag: 'DRIVER READY', emptyTitle: 'Pit lane ready.' },
    { id: 'f22-stealth', name: 'F-22 Stealth', sub: 'Hex radar mesh & avionics HUD', bg: '#070B0A', dot: '#39AD85', sec: '#D4A13B', toast: 'RAPTOR HUD', focus: 'INTERCEPT', rest: 'LOITER', focusBtn: 'Engage Sortie', sleepTag: 'FLIGHT READY', emptyTitle: 'Airspace clear.' },
    { id: 'mission-control', name: 'Mission Control', sub: 'Orbital telemetry & low-earth trajectory', bg: '#060A10', dot: '#5BA9E6', sec: '#CBD5E1', toast: 'ORBITAL', focus: 'BURN PHASE', rest: 'COAST', focusBtn: 'Initiate Burn', sleepTag: 'CREW STATUS', emptyTitle: 'All systems nominal.' },
    { id: 'spider-man', name: 'Spider-Man', sub: 'Mask weave, crimson accents & city dusk', bg: '#09070A', dot: '#C43B3B', sec: '#5B8DB8', toast: 'WEB NET', focus: 'PATROL MODE', rest: 'PERCH', focusBtn: 'Swing In', sleepTag: 'SENSE READY', emptyTitle: 'City quiet.' },
    { id: 'crimson-alloy', name: 'Stark Alloy', sub: 'Machined titanium-gold & arc telemetry', bg: '#0B0808', dot: '#D4A64A', sec: '#5BA9E6', toast: 'MARK OS', focus: 'ARC OUTPUT', rest: 'RECHARGE', focusBtn: 'Power Core', sleepTag: 'DIAGNOSTICS', emptyTitle: 'Workshop clear.' },
    { id: 'crimson-tactical', name: 'Crimson Tactical', sub: 'Ballistic slate & precision reticle', bg: '#090708', dot: '#B83232', sec: '#C7C7CC', toast: 'TACTICAL', focus: 'LOCKED IN', rest: 'STAND DOWN', focusBtn: 'Deploy', sleepTag: 'COMBAT READY', emptyTitle: 'Sector clear.' },
    { id: 'noir-kevlar', name: 'Noir Kevlar', sub: 'Matte weave & shadowed Gotham steel', bg: '#08090B', dot: '#B8C0CA', sec: '#C48231', toast: 'NOIR OPS', focus: 'NIGHT WATCH', rest: 'SAFEHOUSE', focusBtn: 'Go Dark', sleepTag: 'STAMINA', emptyTitle: 'Streets quiet.' },
    { id: 'velvet-coin', name: 'Velvet Coin', sub: 'Continental gold & burgundy medallion', bg: '#0B0809', dot: '#C8B48E', sec: '#8F223B', toast: 'CONTINENTAL', focus: 'CONTRACT', rest: 'SANCTUARY', focusBtn: 'Begin', sleepTag: 'POISE', emptyTitle: 'Ledger clear.' },
    { id: 'liquid-obsidian', name: 'Liquid Obsidian', sub: 'Monolith glass & brushed mercury', bg: '#060709', dot: '#E4E4E7', sec: '#8A94A3', toast: 'OBSIDIAN', focus: 'FLOW STATE', rest: 'STILLNESS', focusBtn: 'Enter Flow', sleepTag: 'CLARITY', emptyTitle: 'Pure focus.' },
    { id: 'swiss-horology', name: 'Swiss Horology', sub: 'Tourbillon brass & sapphire crystal', bg: '#090807', dot: '#D4B48C', sec: '#9898A0', toast: 'CHRONO', focus: 'CALIBRE RUN', rest: 'RESERVE', focusBtn: 'Start Chrono', sleepTag: 'POWER RESERVE', emptyTitle: 'Dial clear.' },
    { id: 'rangefinder-brass', name: 'Rangefinder Brass', sub: 'Vintage optics & crimson shutter dot', bg: '#0A0909', dot: '#DCDCE0', sec: '#C43232', toast: 'OPTICS', focus: 'EXPOSURE', rest: 'DARKROOM', focusBtn: 'Open Shutter', sleepTag: 'SHARPNESS', emptyTitle: 'Frame clear.' },
    { id: 'nixie-lab', name: 'Nixie Lab', sub: 'Warm cathode glow & analog meters', bg: '#0B0806', dot: '#CC7226', sec: '#D4A13B', toast: 'NIXIE LAB', focus: 'WARM SIGNAL', rest: 'IDLE TUBE', focusBtn: 'Ignite Tubes', sleepTag: 'VOLTAGE', emptyTitle: 'Bench clear.' },
    { id: 'titanium-studio', name: 'Titanium Studio', sub: 'Dieter Rams precision & bead-blasted alloy', bg: '#08090B', dot: '#E8E8EC', sec: '#4C84D4', toast: 'STUDIO', focus: 'DEEP WORK', rest: 'PAUSE', focusBtn: 'Start Timer', sleepTag: 'BASELINE', emptyTitle: 'Desk clear.' },
    { id: 'event-horizon', name: 'Event Horizon', sub: 'Accretion gold & deep-space gravity', bg: '#060609', dot: '#D49547', sec: '#8A94A3', toast: 'HORIZON', focus: 'SINGULARITY', rest: 'DRIFT', focusBtn: 'Cross Horizon', sleepTag: 'TIME DILATION', emptyTitle: 'Void calm.' },
    { id: 'damascus-forge', name: 'Damascus Forge', sub: 'Folded carbon steel & ember glow', bg: '#0A0706', dot: '#C85B26', sec: '#9898A0', toast: 'FORGE', focus: 'TEMPERING', rest: 'QUENCH', focusBtn: 'Strike Iron', sleepTag: 'FORGE HEAT', emptyTitle: 'Anvil ready.' },
    { id: 'obsidian-iron', name: 'Obsidian Iron', sub: 'Heavy matte iron & crimson-ice inlay', bg: '#08080A', dot: '#B83232', sec: '#7FAAD4', toast: 'IRON WORKS', focus: 'HEAVY SET', rest: 'RESET', focusBtn: 'Lock In', sleepTag: 'RECOVERY', emptyTitle: 'Ready to lift.' },
    { id: 'amber-dune', name: 'Amber Dune', sub: 'Desert basalt & warm spice horizon', bg: '#0B0805', dot: '#D49428', sec: '#B46A20', toast: 'ARRAKIS', focus: 'STILLSUIT', rest: 'SHADE', focusBtn: 'Walk Dunes', sleepTag: 'HYDRATION', emptyTitle: 'Horizon calm.' },
    { id: 'kyoto-bamboo', name: 'Kyoto Bamboo', sub: 'Sumi ink, rain stone & quiet cedar', bg: '#070A08', dot: '#7CB896', sec: '#C8B48E', toast: 'KYOTO ZEN', focus: 'MEDITATION', rest: 'TEA PAUSE', focusBtn: 'Begin Calm', sleepTag: 'SERENITY', emptyTitle: 'Garden still.' },
    { id: 'abyssal-monarch', name: 'Abyssal Monarch', sub: 'System HUD violet & monarch cyan', bg: '#07060C', dot: '#9368D9', sec: '#3BAAC2', toast: 'SYSTEM', focus: 'QUEST ACTIVE', rest: 'SAFE ZONE', focusBtn: 'Accept Quest', sleepTag: 'MANA REGEN', emptyTitle: 'Daily quest ready.' }
  ];

  const STUDY_BOOK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5h6.5a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H2.5zM21.5 5H15a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5h7z"/></svg>';

  let svgSeq = 0;
  let audioCtx = null;
  let gestureUnlockBound = false;
  let activeLaunchCancel = null;

  function activeConcept() {
    return document.documentElement.getAttribute('data-concept') || window.FF?.Storage?.getState?.()?.settings?.conceptTheme || 'none';
  }

  function getManifestEntry(id) {
    return window.NX_THEME_ASSETS?.[id] || { briefings: [], wallpapers: [], videos: [] };
  }

  function hexToRgb01(hex) {
    const h = String(hex || '#C8B48E').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    if (!Number.isFinite(n)) return [0.78, 0.71, 0.56];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function buildBriefingCandidates(th) {
    const m = getManifestEntry(th.id);
    const id = th.id;
    const snake = id.replace(/-/g, '_');
    const pascal = th.name.replace(/[^a-zA-Z0-9]+/g, '');
    const pascalSnake = th.name.trim().replace(/[^a-zA-Z0-9]+/g, '_');
    return [...new Set([
      ...(m.briefings || []),
      `./assets/themes/${id}/${id}_Briefing.png`, `./assets/themes/${id}/photos/${id}_Briefing.png`,
      `./assets/themes/${id}/${snake}_Briefing.png`, `./assets/themes/${id}/${pascal}_Briefing.png`,
      `./assets/themes/${id}/${pascalSnake}_Briefing.png`, `./assets/themes/${id}/briefing.png`,
      `./assets/themes/${id}/photos/briefing.png`, `./assets/themes/${id}_Briefing.png`,
      `./assets/${id}_Briefing.png`, `./assets/${snake}_Briefing.png`,
      `./assets/${pascal}_Briefing.png`, `./assets/${pascalSnake}_Briefing.png`,
      `./assets/themes/${id}/photos/briefing.jpg`, ...(m.wallpapers || []),
      `./assets/themes/${id}/photos/wallpaper.png`, `./assets/themes/${id}/photos/wallpaper.jpg`
    ].filter(Boolean))];
  }

  function buildMediaCandidates(th) {
    const m = getManifestEntry(th.id);
    return [...new Set([
      ...(m.wallpapers || []),
      `./assets/themes/${th.id}/photos/wallpaper.png`,
      `./assets/themes/${th.id}/wallpaper.png`,
      `./assets/themes/${th.id}/photos/wallpaper.jpg`,
      `./assets/themes/${th.id}/wallpaper.jpg`,
      ...buildBriefingCandidates(th)
    ].filter(Boolean))];
  }

  function getCatalog() { return CATALOG; }
  function getTheme(id) {
    const th = CATALOG.find((x) => x.id === (id || activeConcept())) || CATALOG[0];
    const m = getManifestEntry(th.id);
    const bList = buildBriefingCandidates(th);
    return {
      ...th,
      briefing: bList[0] || '',
      wallpaper: (m.wallpapers && m.wallpapers[0]) || `./assets/themes/${th.id}/photos/wallpaper.jpg`,
      zen: (m.wallpapers && m.wallpapers[0]) || `./assets/themes/${th.id}/photos/wallpaper.jpg`,
      texture: `./assets/themes/${th.id}/photos/texture.jpg`,
      video: (m.videos && m.videos[0]) || `./assets/themes/${th.id}/video/loop.mp4`
    };
  }
  function getMeta(id) { return getTheme(id); }

  function getRankInfo(xp = 0) {
    const val = Math.max(0, Number(xp) || 0);
    const level = Math.floor(val / 250) + 1;
    const inLevel = val % 250;
    const titles = ['Initiate', 'Focused', 'Disciplined', 'Vanguard', 'Architect', 'Apex', 'Monarch'];
    return { xp: val, level, title: titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))], nextPct: Math.round((inLevel / 250) * 100), xpToNext: 250 - inLevel };
  }

  /* -------------------- Procedural WebAudio Sound Engine -------------------- */
  function getAudioCtx() {
    const s = window.FF?.Storage?.getState?.()?.settings;
    if (s?.soundProfile === 'silent') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playThemeSfx(kind = 'tap') {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const now = ctx.currentTime;
      const freq = kind === 'check' ? 620 : (kind === 'toggle' ? 420 : 340);
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.055);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.07);
    } catch (_) {}
  }

  function createNoiseBuffer(ctx, durSec = 1.6) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function synthTone(ctx, t, f0, f1, dur, type = 'sine', vol = 0.06) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(25, f0), t);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function synthNoise(ctx, t, dur, filterType, f0, f1, q, vol) {
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, dur + 0.08);
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.Q.setValueAtTime(q, t);
    flt.frequency.setValueAtTime(Math.max(40, f0), t);
    if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.06, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }

  function playLaunchAudio(themeId, durSec) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.02;
      const s = durSec / 3.0;
      const S = (sec) => t0 + sec * s;

      if (themeId === 'f1-pitwall') {
        [0.08, 0.34, 0.60, 0.86, 1.12].forEach((dt, i) => synthTone(ctx, S(dt), 620 + i * 28, 620 + i * 28, 0.11, 'sine', 0.07));
        synthTone(ctx, S(1.42), 110, 480, 0.90 * s, 'sawtooth', 0.048);
        synthTone(ctx, S(1.44), 220, 760, 0.85 * s, 'triangle', 0.036);
        synthNoise(ctx, S(1.52), 0.78 * s, 'bandpass', 2500, 1400, 7.5, 0.095);
        synthNoise(ctx, S(1.75), 1.05 * s, 'lowpass', 1800, 200, 1.2, 0.075);
      } else if (themeId === 'porsche-gt') {
        synthTone(ctx, S(0.08), 85, 420, 1.15 * s, 'sawtooth', 0.052);
        synthTone(ctx, S(1.24), 420, 185, 0.12, 'sawtooth', 0.05);
        synthTone(ctx, S(1.38), 230, 560, 0.88 * s, 'sawtooth', 0.055);
        synthNoise(ctx, S(1.48), 0.90 * s, 'bandpass', 2200, 1150, 6.2, 0.075);
      } else if (themeId === 'mission-control') {
        [0.08, 0.45, 0.82].forEach((dt) => synthTone(ctx, S(dt), 980, 980, 0.08, 'sine', 0.052));
        synthNoise(ctx, S(1.05), 1.85 * s, 'lowpass', 420, 125, 0.9, 0.13);
        synthTone(ctx, S(1.08), 82, 42, 1.75 * s, 'triangle', 0.075);
      } else if (themeId === 'spider-man') {
        synthNoise(ctx, S(0.22), 0.16, 'bandpass', 2800, 880, 3.8, 0.10);
        synthNoise(ctx, S(0.58), 0.16, 'bandpass', 3000, 980, 3.8, 0.10);
        synthNoise(ctx, S(0.92), 1.45 * s, 'bandpass', 1150, 280, 1.5, 0.085);
      } else if (themeId === 'crimson-alloy') {
        synthTone(ctx, S(0.10), 170, 80, 0.10, 'square', 0.04);
        synthTone(ctx, S(0.28), 180, 920, 1.38 * s, 'sine', 0.058);
        synthTone(ctx, S(0.28), 360, 1380, 1.38 * s, 'triangle', 0.032);
        synthTone(ctx, S(1.66), 920, 460, 0.65 * s, 'sine', 0.05);
      } else if (themeId === 'crimson-tactical') {
        synthNoise(ctx, S(0.28), 0.22, 'highpass', 3600, 5600, 4.5, 0.085);
        synthTone(ctx, S(0.30), 1480, 2350, 0.16, 'triangle', 0.045);
        synthTone(ctx, S(0.68), 130, 38, 0.60, 'sine', 0.10);
        synthNoise(ctx, S(0.85), 1.25 * s, 'lowpass', 880, 210, 1.2, 0.065);
      } else if (themeId === 'f22-stealth') {
        synthTone(ctx, S(0.10), 1320, 1320, 0.09, 'square', 0.024);
        synthTone(ctx, S(0.36), 1760, 1760, 0.16, 'square', 0.03);
        synthNoise(ctx, S(0.92), 1.50 * s, 'bandpass', 3400, 220, 2.2, 0.105);
        synthTone(ctx, S(1.06), 140, 48, 0.95 * s, 'sine', 0.08);
      } else if (themeId === 'velvet-coin') {
        synthTone(ctx, S(0.22), 2180, 2165, 1.05 * s, 'sine', 0.052);
        synthTone(ctx, S(0.22), 3260, 3240, 0.85 * s, 'sine', 0.032);
        synthTone(ctx, S(1.30), 125, 44, 0.36, 'sine', 0.09);
      } else if (themeId === 'swiss-horology') {
        for (let i = 0; i < 8; i++) synthTone(ctx, S(0.10 + i * 0.14), 1650 + i * 50, 1200, 0.038, 'square', 0.024);
        synthTone(ctx, S(1.35), 523.25, 523.25, 0.95 * s, 'sine', 0.052);
        synthTone(ctx, S(1.55), 659.25, 659.25, 0.85 * s, 'sine', 0.045);
      } else if (themeId === 'rangefinder-brass') {
        synthTone(ctx, S(0.55), 900, 240, 0.045, 'square', 0.05);
        synthNoise(ctx, S(0.58), 0.06, 'highpass', 2900, 1800, 2.2, 0.08);
        synthTone(ctx, S(0.70), 1150, 310, 0.045, 'square', 0.042);
      } else if (themeId === 'damascus-forge') {
        synthTone(ctx, S(0.52), 1180, 1140, 0.95 * s, 'triangle', 0.062);
        synthNoise(ctx, S(1.05), 1.35 * s, 'highpass', 3200, 1300, 1.4, 0.075);
      } else if (themeId === 'obsidian-iron') {
        synthNoise(ctx, S(0.32), 0.70, 'highpass', 2200, 880, 1.5, 0.065);
        synthTone(ctx, S(1.10), 108, 38, 0.58, 'sine', 0.10);
      } else if (themeId === 'kyoto-bamboo') {
        synthNoise(ctx, S(0.15), 0.70, 'bandpass', 950, 460, 2, 0.05);
        synthTone(ctx, S(0.95), 740, 620, 0.09, 'triangle', 0.06);
        synthTone(ctx, S(1.25), 432, 432, 1.35 * s, 'sine', 0.055);
      } else if (themeId === 'abyssal-monarch') {
        synthTone(ctx, S(0.16), 784, 1174.6, 0.32, 'sine', 0.055);
        synthTone(ctx, S(0.82), 92, 40, 1.40 * s, 'sawtooth', 0.045);
        synthNoise(ctx, S(0.88), 1.35 * s, 'lowpass', 720, 180, 1.6, 0.085);
      } else if (themeId === 'event-horizon') {
        synthTone(ctx, S(0.08), 55, 48, 2.2 * s, 'sawtooth', 0.045);
        synthTone(ctx, S(0.18), 110, 96, 2.0 * s, 'triangle', 0.04);
      } else if (themeId === 'amber-dune') {
        synthNoise(ctx, S(0.08), 2.1 * s, 'bandpass', 620, 260, 1.4, 0.09);
        synthTone(ctx, S(0.32), 96, 90, 1.7 * s, 'sawtooth', 0.028);
      } else if (themeId === 'nixie-lab') {
        synthTone(ctx, S(0.14), 160, 95, 0.07, 'square', 0.045);
        synthTone(ctx, S(0.25), 120, 120, 1.45 * s, 'sine', 0.03);
        synthTone(ctx, S(1.15), 523.25, 659.25, 0.75 * s, 'sine', 0.045);
      } else {
        synthTone(ctx, S(0.18), 440, 660, 0.95 * s, 'sine', 0.042);
        synthTone(ctx, S(0.42), 660, 880, 0.95 * s, 'sine', 0.032);
      }
    } catch (_) {}
  }

  /* -------------------- Asset & Ambient Video Engine -------------------- */
  function nextAssetFallback(imgEl) {
    if (!imgEl) return;
    const list = String(imgEl.dataset.fallbacks || '').split('|').filter(Boolean);
    if (!list.length) { imgEl.style.display = 'none'; return; }
    imgEl.src = list.shift();
    imgEl.dataset.fallbacks = list.join('|');
  }

  function loadWallpaperWithFallback(wpEl, th) {
    if (!wpEl) return;
    const candidates = buildMediaCandidates(th);
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) { wpEl.style.backgroundImage = ''; wpEl.classList.remove('active'); return; }
      const url = candidates[idx++];
      const probe = new Image();
      probe.onload = () => { if (activeConcept() === th.id) { wpEl.style.backgroundImage = `url("${url}")`; wpEl.classList.add('active'); } };
      probe.onerror = tryNext;
      probe.src = url;
    };
    tryNext();
  }

  function bindVideoGestureUnlock() {
    if (gestureUnlockBound) return;
    gestureUnlockBound = true;
    const retry = () => {
      const vid = document.getElementById('ambient-theme-video');
      if (!vid || !vid.getAttribute('src')) return;
      vid.muted = true;
      vid.play?.().then(() => vid.classList.add('video-ready')).catch(() => {});
    };
    window.addEventListener('pointerdown', retry, { passive: true });
    window.addEventListener('touchstart', retry, { passive: true });
  }

  function mountEffects(id) {
    const th = getTheme(id);
    const wp = document.getElementById('ambient-theme-wallpaper');
    const vid = document.getElementById('ambient-theme-video');
    const gProps = document.getElementById('ambient-global-props');
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';
    const m = getManifestEntry(th.id);

    loadWallpaperWithFallback(wp, th);

    if (vid) {
      bindVideoGestureUnlock();
      if (motion !== 'zero') {
        const videoCandidates = [...new Set([
          ...(m.videos || []),
          `./assets/themes/${th.id}/video/loop.mp4`, `./assets/themes/${th.id}/loop.mp4`,
          `./assets/themes/${th.id}/video.mp4`, `./assets/themes/${th.id}/bg.mp4`,
          `./assets/themes/${th.id}/video/bg.mp4`, `./assets/themes/${th.id}/video/loop.webm`,
          `./assets/themes/${th.id}/loop.webm`
        ])];
        if (vid.dataset.themeId !== th.id || !vid.getAttribute('src')) {
          vid.dataset.themeId = th.id;
          let vIdx = 0;
          vid.classList.remove('video-ready');
          vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true; vid.autoplay = true;
          vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', '');
          const markReady = () => { if (vid.dataset.themeId === th.id) vid.classList.add('video-ready'); };
          const tryNextVideo = () => {
            if (vid.dataset.themeId !== th.id) return;
            if (vIdx >= videoCandidates.length) { vid.classList.remove('video-ready'); vid.removeAttribute('src'); vid.dataset.src = ''; return; }
            vid.dataset.src = videoCandidates[vIdx++];
            vid.src = vid.dataset.src;
            vid.load();
            vid.play?.().then(markReady).catch(() => {});
          };
          vid.onloadeddata = markReady; vid.oncanplay = markReady; vid.onplaying = markReady; vid.onerror = tryNextVideo;
          tryNextVideo();
        } else {
          vid.muted = true;
          vid.play?.().then(() => vid.classList.add('video-ready')).catch(() => {});
        }
      } else {
        vid.classList.remove('video-ready'); vid.removeAttribute('src'); vid.dataset.src = ''; vid.dataset.themeId = '';
      }
    }

    if (gProps) {
      if (th.id === 'spider-man') {
        const webSvg = '<svg viewBox="0 0 120 120" fill="none" stroke="rgba(220,225,235,0.34)" stroke-width="1"><path d="M0 0L120 0M0 0L110 42M0 0L85 85M0 0L42 110M0 0L0 120"/><path d="M28 0A28 28 0 0 1 0 28M56 0A56 56 0 0 1 0 56M86 0A86 86 0 0 1 0 86"/></svg>';
        gProps.innerHTML = `<div class="nx-global-web tr">${webSvg}</div><div class="nx-global-web bl">${webSvg}</div>`;
      } else {
        gProps.innerHTML = '';
      }
    }
  }

  function applyTheme(id = 'none') {
    document.documentElement.setAttribute('data-concept', id);
    try { localStorage.setItem('nexora_concept', id); } catch (_) {}
    const vid = document.getElementById('ambient-theme-video');
    if (vid) { vid.dataset.themeId = ''; vid.dataset.src = ''; }
    mountEffects(id);
    window.FF?.App?.applyAllAppearance?.();
  }

  function triggerTransitionFx() {
    if ((document.documentElement.getAttribute('data-motion') || 'cinema') === 'zero') return;
    const fx = document.getElementById('nx-fx-transition');
    if (!fx) return;
    fx.classList.remove('hidden', 'play');
    void fx.offsetWidth;
    fx.classList.add('play');
    setTimeout(() => fx.classList.add('hidden'), 340);
  }

  /* -------------------- GPU WebGL GLSL 5-Octave FBM Shader (GLSL ES 1.00 NaN-Safe) -------------------- */
  const VERT_SRC = `attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}`;
  const FRAG_SRC = `
    precision mediump float;
    varying vec2 v;
    uniform float uT;
    uniform float uP;
    uniform vec2 uR;
    uniform vec3 uC1;
    uniform vec3 uC2;
    uniform float uMode;

    float sq(float x){return x*x;}
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
    }
    float fbm(vec2 p){
      float s=0.0,a=0.52;
      mat2 m=mat2(0.80,0.60,-0.60,0.80);
      for(int i=0;i<5;i++){s+=a*ns(p);p=m*p*2.04+vec2(1.7,-1.2);a*=0.5;}
      return s;
    }

    void main(){
      vec2 uv=(gl_FragCoord.xy-0.5*uR)/min(uR.x,uR.y);
      vec2 q=vec2(fbm(uv*2.2+vec2(uT*0.18,-uT*0.24)),fbm(uv*2.2+vec2(5.2,1.3)+uT*0.15));
      float r=length(uv);
      float env=1.0-smoothstep(0.68,1.0,uP);
      vec3 col=vec3(0.0);
      float alpha=0.0;

      if(uMode < 0.5){
        float startP=smoothstep(0.28,0.62,uP);
        vec2 sw=uv*2.4+1.35*q+vec2(0.0,-uP*1.2);
        float d=fbm(sw);
        float rise=smoothstep(0.95,-0.55,v.y-uP*0.55);
        float centerClear=smoothstep(0.0,0.45,max(0.0,uP-0.58))*exp(-r*r*3.0);
        alpha=clamp((d*1.35-0.30)*startP*rise*env*1.15-centerClear*0.8,0.0,0.92);
        vec3 base=mix(vec3(0.22,0.24,0.28),vec3(0.90,0.92,0.96),smoothstep(0.32,0.82,d));
        col=mix(base,uC1*1.15,smoothstep(0.60,0.95,d)*0.32);
      } else if(uMode < 1.5){
        float ign=smoothstep(0.22,0.48,uP);
        float plume=fbm(vec2(uv.x*3.6,uv.y*2.0-uT*3.2)+q*1.1);
        float cone=exp(-abs(uv.x)*mix(9.0,1.6,smoothstep(0.6,0.0,v.y)))*smoothstep(0.85,0.0,v.y);
        float fire=clamp(cone*(plume*1.8)*ign*1.6,0.0,1.0);
        vec3 fcol=mix(vec3(0.85,0.22,0.04),vec3(1.0,0.94,0.78),smoothstep(0.35,0.85,fire));
        float stm=clamp((fbm(uv*2.5+q*1.4-vec2(0.,uT*0.9))*1.4-0.32)*smoothstep(0.10,0.55,uP)*smoothstep(0.9,-0.2,v.y),0.0,0.92);
        col=mix(vec3(0.75,0.78,0.84)*stm,fcol,fire)*env;
        alpha=clamp(max(fire,stm)*env,0.0,0.95);
      } else if(uMode < 2.5){
        float a=atan(uv.y,uv.x);
        float ring=exp(-sq((r-0.30)*12.0));
        vec2 duv=vec2(uv.x*0.92,uv.y*4.2+sin(uv.x*5.0)*0.08);
        float disk=exp(-sq((length(duv)-0.42)*7.5))*(0.65+0.6*fbm(vec2(a*2.0+uT*2.2,r*12.0)));
        float doppler=0.65+0.55*clamp(-uv.x*1.6,-0.4,0.6);
        float hole=1.0-smoothstep(0.24,0.275,r);
        col=(uC1*ring*1.45+mix(uC1,vec3(1.0,0.95,0.82),0.65)*disk*doppler*1.8)*env;
        col=mix(col,vec3(0.01,0.01,0.018),hole*env);
        alpha=clamp((ring+disk*1.2+hole*0.96)*env,0.0,1.0);
      } else if(uMode < 3.5){
        float d1=fbm(uv*1.8+q*0.9+uT*0.18);
        float ray1=exp(-sq(uv.y-uv.x*0.26)*24.0)*smoothstep(-0.2,0.5,uv.x);
        float ray2=exp(-sq(uv.y-uv.x*0.48)*20.0)*smoothstep(-0.15,0.5,uv.x);
        float rayIn=exp(-sq(uv.y+uv.x*0.32)*32.0)*smoothstep(0.1,-0.5,uv.x);
        col=(vec3(1.0,0.98,0.92)*rayIn*1.1+uC1*ray1*(1.2+d1*0.6)+uC2*ray2*(1.1+d1*0.6))*smoothstep(0.0,0.28,uP)*env;
        float bokeh=smoothstep(0.76,0.92,fbm(uv*5.2-uT*0.22))*0.35;
        col+=mix(uC1,uC2,0.5)*bokeh*env;
        alpha=clamp(max(max(ray1,ray2),rayIn)*0.9+bokeh,0.0,0.95)*env;
      } else if(uMode < 4.5){
        float w=fbm(uv*2.8+q*1.8+vec2(uT*0.32,-uT*0.28));
        float spec=pow(max(0.0,smoothstep(0.42,0.88,w)),2.6);
        float ripple=0.5+0.5*sin(r*24.0-uP*14.0+w*6.0);
        col=mix(vec3(0.06,0.07,0.09),vec3(0.88,0.91,0.96),spec*0.95+ripple*0.22)*env;
        alpha=clamp((0.35+spec*0.65)*smoothstep(0.0,0.2,uP)*env,0.0,0.96);
      } else if(uMode < 5.5){
        float d=fbm(uv*2.3+q*1.7+vec2(0.,-uT*0.55));
        float rise=smoothstep(1.0,0.0,v.y-uP*0.4);
        float edge=smoothstep(0.45,0.82,d)*rise;
        col=mix(uC1*0.9,uC2*1.35,smoothstep(0.62,0.92,d))*edge*1.4;
        alpha=clamp(d*rise*1.2*env,0.0,0.92);
      } else if(uMode < 6.5){
        float d=fbm(uv*2.6+q*1.5-vec2(0.,uT*0.45));
        float ember=pow(max(0.0,smoothstep(0.54,0.88,d)),2.2)*smoothstep(0.95,0.0,v.y);
        col=mix(vec3(0.35,0.34,0.36)*d*0.6,mix(uC1,vec3(1.0,0.92,0.68),ember)*1.45,ember);
        alpha=clamp((d*0.85+ember*0.9)*smoothstep(0.05,0.35,uP)*env,0.0,0.92);
      } else {
        float d=fbm(vec2(uv.x*2.4-uT*1.15,uv.y*2.8+uT*0.2)+q*1.4);
        float glow=exp(-r*r*2.4)*0.45;
        col=(mix(uC1,uC2,smoothstep(0.35,0.82,d))*(d*0.95+glow))*env;
        alpha=clamp((d*0.92+glow*0.6)*smoothstep(0.0,0.22,uP)*env,0.0,0.88);
      }

      gl_FragColor=vec4(col,alpha);
    }
  `;

  function createGlEngine(cvs, theme, modeIdx) {
    const gl = cvs.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl) return null;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locA = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(locA);
    gl.vertexAttribPointer(locA, 2, gl.FLOAT, false, 0, 0);

    const uT = gl.getUniformLocation(prog, 'uT');
    const uP = gl.getUniformLocation(prog, 'uP');
    const uR = gl.getUniformLocation(prog, 'uR');
    const uC1 = gl.getUniformLocation(prog, 'uC1');
    const uC2 = gl.getUniformLocation(prog, 'uC2');
    const uMode = gl.getUniformLocation(prog, 'uMode');

    const c1 = hexToRgb01(theme.dot);
    const c2 = hexToRgb01(theme.sec);
    gl.uniform3f(uC1, c1[0], c1[1], c1[2]);
    gl.uniform3f(uC2, c2[0], c2[1], c2[2]);
    gl.uniform1f(uMode, modeIdx);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    return {
      render(tSec, p) {
        gl.viewport(0, 0, cvs.width, cvs.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uT, tSec);
        gl.uniform1f(uP, p);
        gl.uniform2f(uR, cvs.width, cvs.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      dispose() {
        try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (_) {}
      }
    };
  }

  function shaderModeForTheme(id) {
    if (id === 'mission-control') return 1;
    if (id === 'event-horizon') return 2;
    if (id === 'none') return 3;
    if (id === 'liquid-obsidian') return 4;
    if (id === 'abyssal-monarch') return 5;
    if (id === 'damascus-forge' || id === 'nixie-lab') return 6;
    if (id === 'amber-dune' || id === 'spider-man' || id === 'f22-stealth' || id === 'crimson-alloy') return 7;
    return 0;
  }

  /* -------------------- Movie-Accurate Hardware HUD SVGs -------------------- */
  function arcReactorSvg() {
    const coils = Array.from({ length: 10 }, (_, i) => {
      const a = i * 36;
      return `<g transform="rotate(${a} 100 100)">
        <rect x="92" y="16" width="16" height="19" rx="3" fill="#0B1928" stroke="#D4A64A" stroke-width="1.6"/>
        <rect x="94.5" y="19" width="11" height="13" rx="2" fill="#38BDF8" fill-opacity="0.88"/>
        <line x1="94" y1="22" x2="106" y2="22" stroke="#1E293B" stroke-width="1.2"/>
        <line x1="94" y1="27" x2="106" y2="27" stroke="#1E293B" stroke-width="1.2"/>
      </g>`;
    }).join('');
    return `
      <div class="nx-arc-wrap">
        <svg viewBox="0 0 200 200" width="210" height="210" aria-hidden="true">
          <defs>
            <radialGradient id="nxm85_core" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="32%" stop-color="#BAE6FD"/>
              <stop offset="68%" stop-color="#0EA5E9"/>
              <stop offset="100%" stop-color="#082F49" stop-opacity="0.1"/>
            </radialGradient>
            <linearGradient id="nxm85_gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FEF3C7"/><stop offset="45%" stop-color="#D4A64A"/><stop offset="100%" stop-color="#5B3F14"/>
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="94" fill="#0B0F17" stroke="url(#nxm85_gold)" stroke-width="5"/>
          <circle cx="100" cy="100" r="87" fill="#060C16" stroke="#334155" stroke-width="1.5"/>
          <g class="nx-arc-ring-spin">${coils}</g>
          <circle cx="100" cy="100" r="61" fill="#08121E" stroke="url(#nxm85_gold)" stroke-width="3.2"/>
          <circle cx="100" cy="100" r="56" fill="url(#nxm85_core)"/>
          <g class="nx-arc-core-pulse">
            <polygon points="100,148 145,70 55,70" fill="#0B1928" stroke="url(#nxm85_gold)" stroke-width="3.5" stroke-linejoin="round"/>
            <polygon points="100,136 135,76 65,76" fill="url(#nxm85_core)" stroke="#E0F2FE" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="100,122 122,84 78,84" fill="#FFFFFF" fill-opacity="0.92"/>
          </g>
        </svg>
      </div>`;
  }

  function porscheChronoSvg() {
    const ticks = Array.from({ length: 48 }, (_, i) => {
      const a = -135 + (i / 48) * 270;
      const maj = i % 6 === 0;
      return `<line x1="100" y1="${maj ? 18 : 22}" x2="100" y2="30" transform="rotate(${a} 100 100)" stroke="${i >= 40 ? '#EF4444' : '#E2E8F0'}" stroke-width="${maj ? 2.4 : 1}"/>`;
    }).join('');
    return `
      <svg viewBox="0 0 200 200" width="210" height="210" aria-hidden="true">
        <circle cx="100" cy="100" r="92" fill="rgba(12,15,18,0.85)" stroke="#CBD5E1" stroke-width="4"/>
        <circle cx="100" cy="100" r="85" fill="none" stroke="#93C442" stroke-width="3"/>
        ${ticks}
        <g id="nx-porsche-needle" style="transform-origin:100px 100px;">
          <line x1="100" y1="112" x2="100" y2="28" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <circle cx="100" cy="100" r="8" fill="#CBD5E1"/>
      </svg>`;
  }

  function irisShutterSvg() {
    const blades = Array.from({ length: 9 }, (_, i) =>
      `<path d="M100,100 L100,14 A86,86 0 0,1 174,56 Z" fill="#111318" stroke="#334155" stroke-width="1" transform="rotate(${i * 40} 100 100)"/>`
    ).join('');
    return `
      <div class="nx-iris-wrap">
        <svg viewBox="0 0 200 200" width="210" height="210" aria-hidden="true">
          <clipPath id="nx_iris_cp"><circle cx="100" cy="100" r="86"/></clipPath>
          <circle cx="100" cy="100" r="92" fill="none" stroke="#C8B48E" stroke-width="5"/>
          <g clip-path="url(#nx_iris_cp)"><g class="nx-iris-spin">${blades}</g></g>
          <circle cx="172" cy="34" r="6" fill="#DC2626"/>
        </svg>
      </div>`;
  }

  /* -------------------- Master Flagship Launch Orchestrator -------------------- */
  function playLaunchSequence(onDone) {
    if (typeof activeLaunchCancel === 'function') activeLaunchCancel();
    const st = window.FF?.Storage?.getState?.();
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';
    const zenPulseOn = st?.settings?.animations?.zenPulse !== false;
    const stage = document.getElementById('nx-launch-stage');

    if (!stage || motion === 'zero' || !zenPulseOn) { onDone?.(); return; }

    const th = getTheme();
    const isCalm = motion === 'calm';
    const durMs = isCalm ? 1100 : (th.id === 'f1-pitwall' || th.id === 'mission-control' ? 3200 : 2850);
    const handoffFrac = 0.78;
    const mediaCands = buildMediaCandidates(th);
    const W = window.innerWidth || 390;
    const H = window.innerHeight || 844;
    const cutAngDeg = (Math.atan2(-0.82 * H, W) * 180) / Math.PI;

    let extraPanels = '';
    let hudHtml = `<span class="nx-launch-label">${th.toast}</span><div class="nx-launch-sub" id="nx-launch-msg">${th.focus}</div>`;

    if (th.id === 'f1-pitwall') {
      hudHtml = `
        <div class="nx-f1-gantry">
          <div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div>
        </div>
        <span class="nx-launch-label" id="nx-launch-msg">FORMATION GRID</span>`;
    } else if (th.id === 'crimson-alloy') {
      hudHtml = `${arcReactorSvg()}<span class="nx-launch-label">J.A.R.V.I.S. • MARK LXXXV</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-size:1.15rem;letter-spacing:0.18em;">ARC OUTPUT 100%</div>`;
    } else if (th.id === 'crimson-tactical') {
      extraPanels = `<div class="nx-split-panel a" id="nx-sp-a" style="border-bottom:none;"></div><div class="nx-split-panel b" id="nx-sp-b"></div><div class="nx-katana-gleam" id="nx-kg" style="top:41%;left:-35%;width:170%;transform-origin:center center;transform:rotate(${cutAngDeg.toFixed(1)}deg) scaleX(0);"></div>`;
      hudHtml = `<span class="nx-launch-label">TACTICAL</span><div class="nx-launch-sub" id="nx-launch-msg">LOCKED IN</div>`;
    } else if (th.id === 'kyoto-bamboo') {
      extraPanels = `<div class="nx-door l nx-door-shoji" id="nx-dl"></div><div class="nx-door r nx-door-shoji" id="nx-dr"></div>`;
    } else if (th.id === 'obsidian-iron') {
      extraPanels = `<div class="nx-door l nx-door-vault" id="nx-dl"></div><div class="nx-door r nx-door-vault" id="nx-dr"></div>`;
    } else if (th.id === 'velvet-coin') {
      hudHtml = `<div class="nx-coin-3d">${renderCrest('velvet-coin', 92)}</div><span class="nx-launch-label">CONTINENTAL</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-size:1.25rem;">CONTRACT ACTIVE</div>`;
    } else if (th.id === 'porsche-gt') {
      hudHtml = `${porscheChronoSvg()}<span class="nx-launch-label">WEISSACH • PDK</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-size:1.2rem;">LAUNCH CONTROL</div>`;
    } else if (th.id === 'rangefinder-brass') {
      hudHtml = `${irisShutterSvg()}<span class="nx-launch-label">OPTICAL RANGEFINDER</span>`;
    } else if (th.id === 'mission-control') {
      hudHtml = `<span class="nx-launch-label">ORBITAL FLIGHT DECK</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-family:var(--font-mono);font-size:2.1rem;">T-00:03.00</div>`;
    } else if (th.id === 'nixie-lab') {
      hudHtml = `<span class="nx-launch-label">NIXIE CATHODE BENCH</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-family:var(--font-mono);font-size:2.6rem;color:#FDBA74;text-shadow:0 0 24px #EA580C;">03</div>`;
    } else if (th.id === 'abyssal-monarch') {
      hudHtml = `<div class="nx-system-box"><span class="nx-launch-label">[ SYSTEM ]</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-size:1.25rem;margin-top:0.35rem;">DAILY QUEST ACCEPTED</div></div>`;
    } else if (th.id === 'f22-stealth') {
      hudHtml = `<span class="nx-launch-label">AN/APG-77 AVIONICS</span><div class="nx-launch-sub" id="nx-launch-msg" style="font-family:var(--font-mono);font-size:1.2rem;">RADAR LOCK ACQUIRED</div>`;
    } else if (th.id === 'spider-man') {
      hudHtml = `<span class="nx-launch-label">SPIDER-SENSE</span><div class="nx-launch-sub" id="nx-launch-msg">PATROL MODE</div>`;
    }

    stage.className = `nx-launch-stage launch-${th.id}`;
    stage.style.setProperty('--flare-c', th.dot);
    stage.innerHTML = `
      ${mediaCands[0] ? `<img class="nx-launch-media" id="nx-l-media" src="${mediaCands[0]}" data-fallbacks="${mediaCands.slice(1).join('|')}" alt="" onerror="window.NexoraThemes?.nextAssetFallback?.(this)">` : ''}
      <canvas class="nx-launch-gl ${th.id === 'event-horizon' || th.id === 'none' ? 'opaque-bg' : ''}" id="nx-l-gl"></canvas>
      <canvas class="nx-launch-fx" id="nx-l-fx"></canvas>
      <div class="nx-launch-vignette"></div>
      <div class="nx-launch-grain"></div>
      ${extraPanels}
      <div class="nx-launch-flash" id="nx-l-flash"></div>
      <div class="nx-launch-hud" id="nx-l-hud">${hudHtml}</div>
      <span class="nx-launch-skip">Tap to skip</span>`;
    stage.classList.remove('hidden', 'emerging', 'shake');

    const mediaEl = stage.querySelector('#nx-l-media');
    const glCvs = stage.querySelector('#nx-l-gl');
    const fxCvs = stage.querySelector('#nx-l-fx');
    const hud = stage.querySelector('#nx-l-hud');
    const flash = stage.querySelector('#nx-l-flash');
    const msgEl = stage.querySelector('#nx-launch-msg');
    const pods = stage.querySelectorAll('.nx-f1-pod');
    const pNeedle = stage.querySelector('#nx-porsche-needle');
    const dl = stage.querySelector('#nx-dl');
    const dr = stage.querySelector('#nx-dr');
    const spA = stage.querySelector('#nx-sp-a');
    const spB = stage.querySelector('#nx-sp-b');
    const kg = stage.querySelector('#nx-kg');

    const glDpr = Math.min(1.5, window.devicePixelRatio || 1);
    glCvs.width = Math.round(W * glDpr); glCvs.height = Math.round(H * glDpr);
    fxCvs.width = W; fxCvs.height = H;
    const glEngine = createGlEngine(glCvs, th, shaderModeForTheme(th.id));
    const ctx = fxCvs.getContext('2d');

    if (mediaEl) requestAnimationFrame(() => mediaEl.classList.add('on'));
    if (dl && dr) setTimeout(() => { dl.classList.add('open'); dr.classList.add('open'); }, 180);

    const sparks = Array.from({ length: 48 }, () => ({
      x: W * (0.2 + Math.random() * 0.6), y: H * (0.35 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 420, vy: -80 - Math.random() * 260, sz: 1.2 + Math.random() * 2.2
    }));
    const drops = Array.from({ length: 65 }, () => ({ x: Math.random() * W, y: Math.random() * H, len: 20 + Math.random() * 28, spd: 520 + Math.random() * 420 }));

    playLaunchAudio(th.id, durMs / 1000);
    const startTs = performance.now();
    let rafId = null;
    let firedFlare = false;
    let firedCut = false;
    let handoffDone = false;
    let cleaned = false;

    const triggerHandoff = () => {
      if (handoffDone) return;
      handoffDone = true;
      stage.classList.add('emerging');
      onDone?.();
    };
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      cancelAnimationFrame(rafId);
      glEngine?.dispose?.();
      stage.onclick = null;
      stage.classList.add('hidden');
      stage.classList.remove('emerging', 'shake');
      activeLaunchCancel = null;
    };
    activeLaunchCancel = () => { triggerHandoff(); cleanup(); };
    stage.onclick = () => { triggerHandoff(); cleanup(); };

    const frame = (now) => {
      if (cleaned) return;
      const tSec = (now - startTs) / 1000;
      const p = Math.min(1, (now - startTs) / durMs);
      if (p >= handoffFrac && !handoffDone) triggerHandoff();

      glEngine?.render(tSec, p);
      ctx.clearRect(0, 0, W, H);

      if (th.id === 'f1-pitwall') {
        const litCount = p < 0.44 ? Math.min(5, Math.floor((p / 0.38) * 5) + 1) : 0;
        pods.forEach((pod, idx) => pod.classList.toggle('lit', p < 0.44 && idx < litCount));
        if (msgEl) msgEl.textContent = p < 0.44 ? (litCount < 5 ? 'HOLD ON CLUTCH' : 'WAIT FOR LIGHTS OUT') : 'LIGHTS OUT';
        if (p >= 0.44 && !firedFlare) {
          firedFlare = true;
          flash?.classList.add('fire');
          stage.classList.add('shake');
          mediaEl?.classList.add('rush');
          setTimeout(() => hud?.classList.add('fade-out'), 280);
        }
        if (p >= 0.44) {
          const sp = (p - 0.44) / 0.56;
          ctx.strokeStyle = `rgba(239,68,68,${0.85 * (1 - sp)})`;
          ctx.lineWidth = 2.6;
          for (let i = 0; i < 6; i++) {
            const sx = W * (0.14 + i * 0.144);
            const sy = H * 1.1 - Math.pow(sp, 1.3) * H * (1.2 + (i % 2) * 0.45);
            ctx.beginPath(); ctx.moveTo(sx, sy + 140); ctx.lineTo(sx + (sx - W * 0.5) * -0.18, sy); ctx.stroke();
          }
        }
      } else if (th.id === 'spider-man') {
        if (p > 0.12 && !firedFlare) { firedFlare = true; mediaEl?.classList.add('swing'); }
        const wp = Math.min(1, p / 0.52);
        ctx.lineCap = 'round';
        const drawStrand = (x0, y0, x1, y1, w, a) => {
          ctx.strokeStyle = `rgba(248,250,252,${a})`; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * wp, y0 + (y1 - y0) * wp); ctx.stroke();
        };
        drawStrand(0, H, W * 0.42, H * 0.08, 2.6, 0.92);
        drawStrand(W, H, W * 0.58, H * 0.08, 2.6, 0.92);
        drawStrand(0, 0, W * 0.5, H * 0.5, 1.4, 0.42);
        drawStrand(W, 0, W * 0.5, H * 0.5, 1.4, 0.42);
        if (p > 0.32) {
          const ringA = Math.max(0, 0.58 * (1 - (p - 0.32) / 0.68));
          ctx.strokeStyle = `rgba(220,38,38,${ringA})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, (p - 0.32) * W * 1.15, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = `rgba(226,232,240,${ringA * 0.7})`; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 58 + (p - 0.32) * 180, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'crimson-tactical') {
        if (p >= 0.24 && !firedCut) {
          firedCut = true;
          if (kg) {
            kg.style.transition = 'transform 0.22s cubic-bezier(0.16,1,0.3,1), opacity 0.3s ease 0.16s';
            kg.style.transform = `rotate(${cutAngDeg.toFixed(1)}deg) scaleX(1)`;
            kg.style.opacity = '0';
          }
          stage.classList.add('shake');
          setTimeout(() => { spA?.classList.add('cut'); spB?.classList.add('cut'); flash?.classList.add('fire'); }, 180);
        }
        if (p >= 0.26) {
          const tSp = p - 0.26;
          sparks.forEach((sp) => {
            const x = W * 0.5 + sp.vx * tSp * 0.85;
            const y = H * 0.44 + sp.vy * tSp + 420 * tSp * tSp;
            ctx.fillStyle = Math.random() > 0.4 ? '#FEF3C7' : '#F97316';
            ctx.fillRect(x, y, sp.sz, sp.sz);
          });
        }
      } else if (th.id === 'mission-control') {
        const rem = Math.max(0, 3.0 - (p / 0.38) * 3.0);
        if (msgEl) msgEl.textContent = p < 0.38 ? `T-00:0${rem.toFixed(2)}` : 'LIFTOFF';
        if (p >= 0.38 && !firedFlare) { firedFlare = true; stage.classList.add('shake'); flash?.classList.add('fire'); mediaEl?.classList.add('rush'); }
      } else if (th.id === 'nixie-lab') {
        if (msgEl) msgEl.textContent = p < 0.20 ? '03' : p < 0.38 ? '02' : p < 0.56 ? '01' : 'GO';
      } else if (th.id === 'porsche-gt' && pNeedle) {
        const rpm = p < 0.52 ? (p / 0.52) : 0.92;
        pNeedle.style.transform = `rotate(${-135 + rpm * 270}deg)`;
        if (p >= 0.52 && !firedFlare) { firedFlare = true; flash?.classList.add('fire'); mediaEl?.classList.add('rush'); if (msgEl) msgEl.textContent = 'LAUNCH!'; }
      } else if (th.id === 'noir-kevlar') {
        ctx.strokeStyle = 'rgba(203,213,225,0.28)'; ctx.lineWidth = 1.2;
        drops.forEach((rd) => {
          const ry = (rd.y + tSec * rd.spd) % H;
          ctx.beginPath(); ctx.moveTo(rd.x, ry); ctx.lineTo(rd.x - 4, ry + rd.len); ctx.stroke();
        });
      } else if (th.id === 'damascus-forge' || th.id === 'obsidian-iron') {
        if (p >= 0.28 && !firedFlare) { firedFlare = true; flash?.classList.add('fire'); stage.classList.add('shake'); }
        if (p >= 0.28) {
          const tSp = p - 0.28;
          sparks.forEach((sp) => {
            ctx.fillStyle = th.id === 'damascus-forge' ? '#FB923C' : '#93C5FD';
            ctx.fillRect(W * 0.5 + sp.vx * tSp, H * 0.5 + sp.vy * tSp + 460 * tSp * tSp, sp.sz, sp.sz);
          });
        }
      } else if (th.id === 'f22-stealth') {
        ctx.strokeStyle = 'rgba(57,173,133,0.45)'; ctx.lineWidth = 1.2;
        const r = Math.max(48, 128 - p * 84);
        ctx.strokeRect(W * 0.5 - r, H * 0.5 - r, r * 2, r * 2);
        if (p >= 0.45 && !firedFlare) { firedFlare = true; flash?.classList.add('fire'); mediaEl?.classList.add('rush'); }
      } else if (th.id === 'abyssal-monarch') {
        sparks.slice(0, 28).forEach((sp) => {
          ctx.fillStyle = '#38BDF8';
          ctx.globalAlpha = Math.max(0, 0.85 * (1 - p));
          ctx.beginPath(); ctx.arc(sp.x, H * 0.92 - p * H * 0.85, sp.sz, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      if (p < 1) rafId = requestAnimationFrame(frame);
      else { triggerHandoff(); setTimeout(cleanup, 520); }
    };

    rafId = requestAnimationFrame(frame);
  }

  /* -------------------- 20 Worlds Card Background (*_Briefing.png + Widget Backdrop) -------------------- */
  function renderWorldWidgetBg(id = 'none') {
    const th = getTheme(id);
    const candidates = buildBriefingCandidates(th);
    return `
      <svg class="nx-theme-widget-svg" viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
        <defs><radialGradient id="wbg_glow_${th.id}" cx="85%" cy="35%" r="62%"><stop offset="0%" stop-color="${th.dot}" stop-opacity="0.22"/><stop offset="55%" stop-color="${th.sec}" stop-opacity="0.10"/><stop offset="100%" stop-color="${th.bg}" stop-opacity="0"/></radialGradient></defs>
        <rect width="320" height="96" fill="url(#wbg_glow_${th.id})"/>
      </svg>
      ${candidates[0] ? `<img class="nx-theme-showcase-photo" src="${candidates[0]}" data-fallbacks="${candidates.slice(1).join('|')}" alt="" loading="lazy" onerror="window.NexoraThemes?.nextAssetFallback?.(this)">` : ''}
      <div class="nx-theme-showcase-scrim"></div>`;
  }

  /* -------------------- 21 Freestanding Realistic Theme Emblems -------------------- */
  function renderCrest(id = 'none', size = 48) {
    window.FF?.Icons?.ensureSharedDefs?.();
    const th = getTheme(id);
    const art = {
      'none': `<polygon points="24,3 45,24 24,45 3,24" fill="#0F131A" stroke="url(#nxg-gold)" stroke-width="2.2"/><polygon points="24,10 36,24 24,38 12,24" fill="url(#nxg-emerald)" stroke="#D1FAE5" stroke-width="0.9"/><polygon points="24,10 36,24 24,24" fill="#FFF" fill-opacity="0.42"/><polygon points="24,24 36,24 24,38" fill="#062C20" fill-opacity="0.68"/>`,
      'f1-pitwall': `<circle cx="24" cy="24" r="20.5" fill="url(#nxg-steel)"/><circle cx="24" cy="24" r="18.2" fill="url(#nxg-carbon)"/><path d="M16 10.5h2.2v1.8H16zM19.5 9.6h2.2v1.8h-2.2zM23 9.2h2.2v1.8H23zM26.5 9.6h2.2v1.8h-2.2zM30 10.5h2.2v1.8H30z" fill="#EF4444"/><path d="M24 9a15 15 0 0 1 13.8 20.5" fill="none" stroke="#F97316" stroke-width="2.6"/><path d="M37.5 18.5a15 15 0 0 1 .4 11" fill="none" stroke="#EF4444" stroke-width="3.2"/><path d="M24 24l11.2-9.5" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="4" fill="url(#nxg-steel)"/>`,
      'porsche-gt': `<rect x="20.8" y="2.2" width="6.4" height="3.6" rx="1.4" fill="url(#nxg-steel)"/><circle cx="24" cy="25.5" r="19" fill="url(#nxg-steel)"/><circle cx="24" cy="25.5" r="16.8" fill="#12151B" stroke="#84CC16" stroke-width="2"/><circle cx="24" cy="25.5" r="13.8" fill="#181B22" stroke="rgba(255,255,255,0.48)" stroke-width="1.3" stroke-dasharray="1 4.2"/><path d="M24 25.5V12.2" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="25.5" r="2.8" fill="url(#nxg-crimson)"/>`,
      'f22-stealth': `<circle cx="24" cy="24" r="20" fill="none" stroke="#34D399" stroke-opacity="0.22" stroke-dasharray="3 3"/><polygon points="24,3.5 28,12.8 43,29 43,33.5 31.2,30.2 35,40.5 27.8,38.5 24,44.5 20.2,38.5 13,40.5 16.8,30.2 5,33.5 5,29 20,12.8" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.2"/><ellipse cx="24" cy="15.5" rx="2.1" ry="5.2" fill="url(#nxg-emerald)"/>`,
      'mission-control': `<circle cx="24" cy="24" r="14.5" fill="url(#nxg-orb-earth)"/><ellipse cx="24" cy="24" rx="22" ry="7.2" transform="rotate(-26 24 24)" fill="none" stroke="url(#nxg-cyan)" stroke-width="2.2"/><circle cx="36" cy="25.2" r="3" fill="url(#nxg-gold)"/>`,
      'spider-man': `<circle cx="24" cy="24" r="20.5" fill="url(#nxg-silk-bg)"/><g stroke="#CBD5E1" fill="none"><path d="M24 3v42M3 24h42M8.5 8.5l31 31M39.5 8.5l-31 31M14 4.8l20 38.4M34 4.8l-20 38.4M4.8 14l38.4 20M4.8 34l38.4-20" stroke-opacity="0.62" stroke-width="0.95"/><path d="M24 14.5Q28 16.5 30.8 17.2Q32.5 20.5 33.5 24Q32.5 27.5 30.8 30.8Q28 31.5 24 33.5Q20 31.5 17.2 30.8Q15.5 27.5 14.5 24Q15.5 20.5 17.2 17.2Q20 16.5 24 14.5Z" stroke="#FFF" stroke-opacity="0.82"/><path d="M24 7.5Q31 11 35.6 12.4Q39 17.5 40.5 24Q39 30.5 35.6 35.6Q31 37 24 40.5Q17 37 12.4 35.6Q9 30.5 7.5 24Q9 17.5 12.4 12.4Q17 11 24 7.5Z" stroke="#E2E8F0" stroke-opacity="0.58"/></g><ellipse cx="24" cy="25.2" rx="3.4" ry="4.6" fill="url(#nxg-crimson)"/><circle cx="24" cy="19.6" r="2.2" fill="url(#nxg-crimson)"/><path d="M21 21l-4-4.5-1.5 2M27 21l4-4.5 1.5 2M20.5 23.5l-5.5-1.5-2 2.5M27.5 23.5l5.5-1.5 2 2.5M20.8 26.5l-5 3-1 3.5M27.2 26.5l5 3 1 3.5M22 29l-3 5.5M26 29l3 5.5" stroke="#090A0D" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M21 21l-4-4.5-1.5 2M27 21l4-4.5 1.5 2M20.5 23.5l-5.5-1.5-2 2.5M27.5 23.5l5.5-1.5 2 2.5M20.8 26.5l-5 3-1 3.5M27.2 26.5l5 3 1 3.5M22 29l-3 5.5M26 29l3 5.5" stroke="#F8FAFC" stroke-width="1" stroke-linecap="round" fill="none"/>`,
      'crimson-alloy': `<circle cx="24" cy="24" r="20.5" fill="#0B1320" stroke="url(#nxg-gold)" stroke-width="4"/><circle cx="24" cy="24" r="14.8" fill="none" stroke="#38BDF8" stroke-width="3.6" stroke-dasharray="2.8 4.8"/><polygon points="24,36.8 35.6,16.6 12.4,16.6" fill="url(#nxg-cyan)" fill-opacity="0.58" stroke="#F0F9FF" stroke-width="1.6"/><polygon points="24,31 30,20 18,20" fill="#F0F9FF"/>`,
      'crimson-tactical': `<circle cx="24" cy="24" r="20.2" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2.4"/><circle cx="24" cy="24" r="15.4" fill="url(#nxg-ruby-glass)"/><path d="M24 7v11M24 30v11M7 24h11M30 24h11" stroke="#E2E8F0" stroke-width="1.4"/><circle cx="24" cy="24" r="2.6" fill="#EF4444"/>`,
      'noir-kevlar': `<path d="M24 4.5L41.5 11.8v12.4c0 9.8-7 16.4-17.5 19.8C13.5 40.6 6.5 34 6.5 24.2V11.8z" fill="url(#nxg-carbon)" stroke="url(#nxg-steel)" stroke-width="2"/><path d="M12.5 21.5l6.5 3.6 5-3 5 3 6.5-3.6M24 10v28" fill="none" stroke="url(#nxg-amber)" stroke-width="1.8"/>`,
      'velvet-coin': `<circle cx="24" cy="24" r="20.5" fill="url(#nxg-gold)"/><circle cx="24" cy="24" r="15.2" fill="#4C0D1B" stroke="url(#nxg-gold)" stroke-width="1.8"/><polygon points="24,10.5 34.5,24 24,37.5 13.5,24" fill="url(#nxg-gold)"/>`,
      'liquid-obsidian': `<path d="M24 4.5c9.2 12.6 14.6 19.4 14.6 25.8a14.6 14.6 0 1 1-29.2 0c0-6.4 5.4-13.2 14.6-25.8z" fill="url(#nxg-drop)" stroke="#E2E8F0" stroke-width="1.2"/><ellipse cx="18" cy="23.5" rx="2.7" ry="5.6" transform="rotate(-16 18 23.5)" fill="#FFF" fill-opacity="0.72"/>`,
      'swiss-horology': `<circle cx="24" cy="24" r="19.5" fill="url(#nxg-gold)"/><circle cx="24" cy="24" r="16.5" fill="#0E0D0C"/><circle cx="29.5" cy="18.5" r="5.8" fill="none" stroke="url(#nxg-brass)" stroke-width="2.2" stroke-dasharray="2.2 1.3"/><path d="M24 24l10-8.8M24 24l-7.2-4.2" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="2.4" fill="url(#nxg-gold)"/>`,
      'rangefinder-brass': `<circle cx="24" cy="24" r="20" fill="url(#nxg-brass)"/><circle cx="24" cy="24" r="17.6" fill="#101216"/><circle cx="24" cy="24" r="13.4" fill="url(#nxg-lens)" stroke="url(#nxg-steel)" stroke-width="1.6"/><circle cx="24" cy="24" r="5.8" fill="#030508"/><circle cx="39.5" cy="9.5" r="2.8" fill="url(#nxg-crimson)"/>`,
      'nixie-lab': `<rect x="13" y="4.5" width="22" height="33" rx="11" fill="#140E0B" stroke="url(#nxg-steel)" stroke-width="1.6"/><rect x="13" y="4.5" width="22" height="33" rx="11" fill="url(#nxg-nixie-glow)"/><rect x="11" y="35.5" width="26" height="7.5" rx="2.6" fill="url(#nxg-brass)"/><path d="M18.5 14h11M18.5 19h11M18.5 24h11M18.5 29h11" stroke="#FB923C" stroke-width="2.6" stroke-linecap="round"/>`,
      'titanium-studio': `<rect x="5" y="5" width="38" height="38" rx="9" fill="url(#nxg-steel)"/><circle cx="24" cy="27.5" r="9" fill="url(#nxg-darkmetal)" stroke="#CBD5E1" stroke-width="1.3"/><circle cx="15.5" cy="13.5" r="2.6" fill="#2563EB"/><circle cx="24" cy="13.5" r="2.6" fill="#F8FAFC"/><circle cx="32.5" cy="13.5" r="2.6" fill="#EA580C"/>`,
      'event-horizon': `<ellipse cx="24" cy="24" rx="21.5" ry="7.4" transform="rotate(-18 24 24)" fill="none" stroke="url(#nxg-amber)" stroke-width="4.4"/><circle cx="24" cy="24" r="10.4" fill="#020305" stroke="#FDE68A" stroke-width="1.6"/>`,
      'damascus-forge': `<path d="M4.5 34.5c6.8-9.2 14.4-17.8 23.2-18.8 5.2-.5 8.2 2.2 9.2 5.6-5.4-1.2-10.8 2.8-16.2 10-4.2 5.8-8.8 9.2-16.2 9.8z" fill="url(#nxg-damascus)" stroke="#E2E8F0"/><path d="M9.5 35.6c6.8-1.9 12.4-6.6 17-11 4-3.8 8.6-5.2 14.8-3.4" fill="none" stroke="#F97316" stroke-width="2.2"/>`,
      'obsidian-iron': `<polygon points="24,4.5 41.2,14.4 41.2,33.6 24,43.5 6.8,33.6 6.8,14.4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2"/><path d="M14.5 18.6v10.8M15 30.2l7.5 4.2" stroke="url(#nxg-cyan)" stroke-width="2.4"/><path d="M33.5 18.6v10.8M33 17.8l-7.5-4.2" stroke="url(#nxg-crimson)" stroke-width="2.4"/>`,
      'amber-dune': `<circle cx="24" cy="24" r="20" fill="#1C1006" stroke="url(#nxg-gold)" stroke-width="1.4"/><circle cx="24" cy="15.5" r="7.4" fill="url(#nxg-gold)"/><path d="M4.5 29c7.5-5.6 14-7.4 20.5-3.4 6 3.6 11.8 1.6 18.5-2.6A20 20 0 0 1 4.5 29z" fill="url(#nxg-amber)"/>`,
      'kyoto-bamboo': `<circle cx="24" cy="24" r="18.2" fill="#0B130E" stroke="url(#nxg-emerald)" stroke-width="3.6"/><path d="M19.8 8l2 32M28.2 8l-2 32" stroke="url(#nxg-emerald)" stroke-width="3.6"/><path d="M18.2 18.5h4.5M24.8 29h4.5" stroke="url(#nxg-gold)" stroke-width="1.7"/>`,
      'abyssal-monarch': `<polygon points="24,4 39.5,24 24,44 8.5,24" fill="#131022" stroke="url(#nxg-violet)" stroke-width="2.2"/><polygon points="24,11.5 33,24 24,36.5 15,24" fill="url(#nxg-cyan)" stroke="#E0F2FE" stroke-width="1.3"/><circle cx="24" cy="24" r="2.4" fill="#F0F9FF"/>`
    };
    return `<svg class="nx-hw-svg" viewBox="0 0 48 48" width="${size}" height="${size}" style="width:${size}px;height:${size}px;display:block;flex-shrink:0;" aria-hidden="true">${art[th.id] || art.none}</svg>`;
  }

  function renderSymbol(kind = 'fitness', id, size = 18) {
    return (kind === 'fitness' && window.FF?.Icons?.fitness) ? window.FF.Icons.fitness : renderCrest(id, size);
  }

  function renderGauge(pct = 0, opts = {}) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const size = Number(opts.size || 106);
    const th = getTheme(opts.themeId);
    const r = 42, circ = 2 * Math.PI * r, dash = circ - (p / 100) * circ;
    const centerText = opts.centerText !== undefined ? String(opts.centerText) : `${Math.round(p)}%`;
    const subText = opts.subText ? String(opts.subText) : '';
    const u = `nxg_gauge_${++svgSeq}`;
    return `<svg class="nx-gauge-svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${th.dot}"/><stop offset="100%" stop-color="${th.sec}"/></linearGradient></defs><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="7"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="url(#${u})" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="${subText ? 48 : 54}" text-anchor="middle" fill="var(--ink)" font-family="var(--font-mono)" font-size="${centerText.length > 4 ? 14 : 18}" font-weight="800">${centerText}</text>${subText ? `<text x="50" y="63" text-anchor="middle" fill="var(--taupe)" font-family="var(--font-mono)" font-size="8.5" font-weight="700">${subText}</text>` : ''}</svg>`;
  }

  function renderBar(pct = 0, id) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const c = id || activeConcept();
    if (c === 'f1-pitwall' || c === 'porsche-gt') return `<div class="nx-bar-f1">${Array.from({ length: 12 }, (_, i) => `<span class="nx-f1-cell ${((i + 1) / 12) * 100 <= p + 2 ? `lit ${i >= 9 ? 'red' : i >= 6 ? 'amb' : ''}` : ''}"></span>`).join('')}</div>`;
    if (c === 'crimson-alloy') return `<div class="nx-bar-stark">${Array.from({ length: 10 }, (_, i) => `<span class="${((i + 1) / 10) * 100 <= p + 2 ? 'lit' : ''}"></span>`).join('')}</div>`;
    if (c === 'abyssal-monarch') return `<div class="nx-bar-system"><div class="nx-bar-system-fill" style="width:${p}%;"></div></div>`;
    if (c === 'spider-man') return `<div class="nx-bar-web"><div class="nx-bar-web-fill" style="width:${p}%;"></div><span class="nx-bar-web-node" style="left:${p}%;"></span></div>`;
    if (c === 'swiss-horology') return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${p}%;"></div><div class="nx-bar-horo-ticks"><span>0</span><span>50</span><span>100</span></div></div>`;
    if (c === 'mission-control' || c === 'f22-stealth') return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${p}%;"></div><span class="nx-bar-caret" style="left:${p}%;"></span></div>`;
    if (c === 'amber-dune') return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${p}%;"></div><span class="nx-bar-sun" style="left:${p}%;"></span></div>`;
    if (c === 'nixie-lab' || c === 'damascus-forge') return `<div class="nx-bar-tube"><div class="nx-bar-tube-fill" style="width:${p}%;"></div></div>`;
    if (c === 'crimson-tactical') return `<div class="nx-mag-frame">${Array.from({ length: 10 }, (_, i) => `<span class="nx-mag-round ${((i + 1) / 10) * 100 <= p + 2 ? (i === 9 ? 'loaded tracer' : 'loaded') : ''}"></span>`).join('')}</div>`;
    return `<div class="progress-track"><div class="progress-fill" style="width:${p}%;"></div></div>`;
  }

  function renderCardProps(id) {
    const c = id || activeConcept();
    if (c === 'f22-stealth' || c === 'mission-control' || c === 'abyssal-monarch') return '<div class="nx-prop-layer"><div class="nx-prop-brackets"></div></div>';
    if (c === 'velvet-coin') return '<div class="nx-prop-layer"><div class="nx-prop-wax"></div></div>';
    if (c === 'crimson-tactical') return '<div class="nx-prop-layer"><div class="nx-prop-slash"></div></div>';
    return '';
  }

  function renderBlueprint() { return ''; }

  window.NexoraThemes = {
    STUDY_BOOK_SVG, getCatalog, getTheme, getMeta, getRankInfo,
    applyTheme, mountEffects, triggerTransitionFx, playThemeSfx, playLaunchSequence,
    renderCrest, renderSymbol, renderGauge, renderBar, renderCardProps, renderBlueprint,
    renderWorldWidgetBg, nextAssetFallback
  };
})();
