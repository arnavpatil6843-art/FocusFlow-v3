/**
 * Focusflow/js/themes.js — Nexora V10.21 20-World Engine + All 21 Realistic Launch Sequences
 * • Uses build-scanned window.NX_THEME_ASSETS + smart *_Briefing.png fallbacks on every World card
 * • Freestanding ultra-realistic SVG emblems (zero identical square sticker boxes)
 * • Bulletproof background video loader behind the entire app
 * • Dedicated realistic 60fps Canvas + HUD launch animations & WebAudio SFX for all 21/21 themes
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

  function buildBriefingCandidates(th) {
    const m = getManifestEntry(th.id);
    const id = th.id;
    const snake = id.replace(/-/g, '_');
    const pascal = th.name.replace(/[^a-zA-Z0-9]+/g, '');
    const pascalSnake = th.name.trim().replace(/[^a-zA-Z0-9]+/g, '_');
    const raw = [
      ...(m.briefings || []),
      `./assets/themes/${id}/${id}_Briefing.png`,
      `./assets/themes/${id}/photos/${id}_Briefing.png`,
      `./assets/themes/${id}/${snake}_Briefing.png`,
      `./assets/themes/${id}/${pascal}_Briefing.png`,
      `./assets/themes/${id}/${pascalSnake}_Briefing.png`,
      `./assets/themes/${id}/briefing.png`,
      `./assets/themes/${id}/photos/briefing.png`,
      `./assets/themes/${id}_Briefing.png`,
      `./assets/${id}_Briefing.png`,
      `./assets/${snake}_Briefing.png`,
      `./assets/${pascal}_Briefing.png`,
      `./assets/${pascalSnake}_Briefing.png`,
      `./assets/themes/${id}/photos/briefing.jpg`,
      ...(m.wallpapers || []),
      `./assets/themes/${id}/photos/wallpaper.png`,
      `./assets/themes/${id}/photos/wallpaper.jpg`
    ];
    return [...new Set(raw.filter(Boolean))];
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
    return {
      xp: val,
      level,
      title: titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))],
      nextPct: Math.round((inLevel / 250) * 100),
      xpToNext: 250 - inLevel
    };
  }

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
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch (_) {}
  }

  /* -------------------- Procedural WebAudio Launch Sound Engine -------------------- */
  function createNoiseBuffer(ctx, durSec = 1.6) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function synthTone(ctx, t, freq0, freq1, dur, type = 'sine', vol = 0.06) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(25, freq0), t);
    if (freq1 !== freq0) osc.frequency.exponentialRampToValueAtTime(Math.max(25, freq1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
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
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function playLaunchAudio(themeId, durSec) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return () => {};
      const t0 = ctx.currentTime + 0.02;
      const scale = durSec / 3.0;
      const S = (sec) => t0 + sec * scale;

      if (themeId === 'f1-pitwall') {
        [0.08, 0.34, 0.60, 0.86, 1.12].forEach((dt, i) => synthTone(ctx, S(dt), 620 + i * 32, 620 + i * 32, 0.11, 'sine', 0.065));
        synthTone(ctx, S(1.42), 110, 440, 0.85 * scale, 'sawtooth', 0.045);
        synthTone(ctx, S(1.44), 220, 740, 0.80 * scale, 'triangle', 0.036);
        synthNoise(ctx, S(1.56), 0.72 * scale, 'bandpass', 2400, 1400, 7.5, 0.09);
        synthNoise(ctx, S(1.75), 1.05 * scale, 'lowpass', 1800, 210, 1.2, 0.07);
      } else if (themeId === 'porsche-gt') {
        synthTone(ctx, S(0.08), 90, 410, 1.10 * scale, 'sawtooth', 0.05);
        synthTone(ctx, S(1.22), 410, 195, 0.14, 'sawtooth', 0.05);
        synthTone(ctx, S(1.38), 230, 540, 0.85 * scale, 'sawtooth', 0.055);
        synthNoise(ctx, S(1.48), 0.90 * scale, 'bandpass', 2100, 1200, 6, 0.07);
      } else if (themeId === 'f22-stealth') {
        synthTone(ctx, S(0.10), 1320, 1320, 0.09, 'square', 0.025);
        synthTone(ctx, S(0.35), 1760, 1760, 0.16, 'square', 0.03);
        synthNoise(ctx, S(0.95), 1.45 * scale, 'bandpass', 3200, 240, 2.2, 0.10);
        synthTone(ctx, S(1.10), 140, 52, 0.95 * scale, 'sine', 0.08);
      } else if (themeId === 'mission-control') {
        [0.08, 0.45, 0.82].forEach((dt) => synthTone(ctx, S(dt), 980, 980, 0.08, 'sine', 0.05));
        synthNoise(ctx, S(1.10), 1.75 * scale, 'lowpass', 420, 135, 1.0, 0.12);
        synthTone(ctx, S(1.12), 85, 44, 1.65 * scale, 'triangle', 0.07);
      } else if (themeId === 'spider-man') {
        synthNoise(ctx, S(0.25), 0.16, 'bandpass', 2600, 900, 3.5, 0.09);
        synthNoise(ctx, S(0.62), 0.16, 'bandpass', 2900, 1050, 3.5, 0.09);
        synthNoise(ctx, S(0.98), 1.40 * scale, 'bandpass', 1100, 300, 1.4, 0.08);
      } else if (themeId === 'crimson-alloy') {
        synthTone(ctx, S(0.12), 180, 90, 0.10, 'square', 0.04);
        synthTone(ctx, S(0.32), 180, 880, 1.30 * scale, 'sine', 0.055);
        synthTone(ctx, S(0.32), 360, 1320, 1.30 * scale, 'triangle', 0.03);
        synthTone(ctx, S(1.65), 880, 440, 0.65 * scale, 'sine', 0.05);
      } else if (themeId === 'crimson-tactical') {
        synthNoise(ctx, S(0.30), 0.24, 'highpass', 3400, 5200, 4, 0.08);
        synthTone(ctx, S(0.32), 1400, 2200, 0.18, 'triangle', 0.045);
        synthTone(ctx, S(0.95), 140, 42, 0.55, 'sine', 0.09);
        synthNoise(ctx, S(1.20), 1.15 * scale, 'lowpass', 900, 220, 1.2, 0.06);
      } else if (themeId === 'noir-kevlar') {
        synthNoise(ctx, S(0.08), 2.0 * scale, 'lowpass', 320, 90, 0.9, 0.09);
        synthNoise(ctx, S(0.85), 0.45, 'bandpass', 1800, 500, 2.5, 0.07);
      } else if (themeId === 'velvet-coin') {
        synthTone(ctx, S(0.25), 2150, 2140, 0.95 * scale, 'sine', 0.05);
        synthTone(ctx, S(0.25), 3220, 3210, 0.85 * scale, 'sine', 0.03);
        synthTone(ctx, S(1.30), 130, 46, 0.34, 'sine', 0.09);
      } else if (themeId === 'swiss-horology') {
        for (let i = 0; i < 8; i++) synthTone(ctx, S(0.10 + i * 0.14), 1600 + i * 50, 1200, 0.04, 'square', 0.024);
        synthTone(ctx, S(1.35), 523.25, 523.25, 0.95 * scale, 'sine', 0.055);
        synthTone(ctx, S(1.55), 659.25, 659.25, 0.85 * scale, 'sine', 0.045);
      } else if (themeId === 'rangefinder-brass') {
        synthTone(ctx, S(0.55), 900, 240, 0.05, 'square', 0.05);
        synthNoise(ctx, S(0.58), 0.065, 'highpass', 2800, 1800, 2, 0.08);
        synthTone(ctx, S(0.68), 1150, 320, 0.05, 'square', 0.04);
        synthTone(ctx, S(1.15), 587.3, 587.3, 0.65 * scale, 'sine', 0.04);
      } else if (themeId === 'nixie-lab') {
        synthTone(ctx, S(0.14), 160, 95, 0.07, 'square', 0.045);
        synthTone(ctx, S(0.25), 120, 120, 1.45 * scale, 'sine', 0.03);
        synthTone(ctx, S(1.15), 523.25, 659.25, 0.75 * scale, 'sine', 0.045);
      } else if (themeId === 'titanium-studio') {
        for (let i = 0; i < 5; i++) synthTone(ctx, S(0.15 + i * 0.22), 1400, 900, 0.03, 'triangle', 0.03);
        synthTone(ctx, S(1.35), 587.33, 587.33, 0.7 * scale, 'sine', 0.045);
      } else if (themeId === 'amber-dune') {
        synthNoise(ctx, S(0.08), 1.95 * scale, 'bandpass', 620, 260, 1.5, 0.09);
        synthTone(ctx, S(0.35), 98, 92, 1.65 * scale, 'sawtooth', 0.03);
      } else if (themeId === 'damascus-forge') {
        synthTone(ctx, S(0.52), 1180, 1140, 0.95 * scale, 'triangle', 0.06);
        synthTone(ctx, S(0.52), 1780, 1740, 0.80 * scale, 'sine', 0.045);
        synthNoise(ctx, S(1.05), 1.35 * scale, 'highpass', 3200, 1400, 1.4, 0.075);
      } else if (themeId === 'obsidian-iron') {
        synthNoise(ctx, S(0.35), 0.65, 'highpass', 2200, 900, 1.5, 0.065);
        synthTone(ctx, S(1.10), 110, 38, 0.55, 'sine', 0.10);
      } else if (themeId === 'kyoto-bamboo') {
        synthNoise(ctx, S(0.15), 0.65, 'bandpass', 950, 480, 2, 0.05);
        synthTone(ctx, S(0.95), 740, 620, 0.09, 'triangle', 0.06);
        synthTone(ctx, S(1.25), 432, 432, 1.35 * scale, 'sine', 0.055);
      } else if (themeId === 'abyssal-monarch') {
        synthTone(ctx, S(0.16), 784, 1174.6, 0.32, 'sine', 0.055);
        synthTone(ctx, S(0.82), 96, 42, 1.35 * scale, 'sawtooth', 0.045);
        synthNoise(ctx, S(0.88), 1.35 * scale, 'lowpass', 720, 180, 1.6, 0.08);
      } else {
        synthTone(ctx, S(0.20), 440, 660, 0.95 * scale, 'sine', 0.045);
        synthTone(ctx, S(0.45), 660, 880, 0.95 * scale, 'sine', 0.035);
      }
    } catch (_) {}
    return () => {};
  }

  function nextAssetFallback(imgEl) {
    if (!imgEl) return;
    const list = String(imgEl.dataset.fallbacks || '').split('|').filter(Boolean);
    if (!list.length) {
      imgEl.style.display = 'none';
      return;
    }
    const nextUrl = list.shift();
    imgEl.dataset.fallbacks = list.join('|');
    imgEl.src = nextUrl;
  }

  function loadWallpaperWithFallback(wpEl, th) {
    if (!wpEl) return;
    const m = getManifestEntry(th.id);
    const candidates = [...new Set([
      ...(m.wallpapers || []),
      `./assets/themes/${th.id}/photos/wallpaper.png`,
      `./assets/themes/${th.id}/wallpaper.png`,
      `./assets/themes/${th.id}/photos/wallpaper.jpg`,
      `./assets/themes/${th.id}/wallpaper.jpg`,
      ...buildBriefingCandidates(th)
    ])];
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) {
        wpEl.style.backgroundImage = '';
        wpEl.classList.remove('active');
        return;
      }
      const url = candidates[idx++];
      const probe = new Image();
      probe.onload = () => {
        if (activeConcept() !== th.id) return;
        wpEl.style.backgroundImage = `url("${url}")`;
        wpEl.classList.add('active');
      };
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
          `./assets/themes/${th.id}/video/loop.mp4`,
          `./assets/themes/${th.id}/loop.mp4`,
          `./assets/themes/${th.id}/video.mp4`,
          `./assets/themes/${th.id}/bg.mp4`,
          `./assets/themes/${th.id}/video/bg.mp4`,
          `./assets/themes/${th.id}/video/loop.webm`,
          `./assets/themes/${th.id}/loop.webm`
        ])];

        if (vid.dataset.themeId !== th.id || !vid.getAttribute('src')) {
          vid.dataset.themeId = th.id;
          let vIdx = 0;
          vid.classList.remove('video-ready');
          vid.muted = true;
          vid.defaultMuted = true;
          vid.loop = true;
          vid.playsInline = true;
          vid.autoplay = true;
          vid.setAttribute('muted', '');
          vid.setAttribute('playsinline', '');
          vid.setAttribute('webkit-playsinline', '');

          const markReady = () => {
            if (vid.dataset.themeId === th.id) vid.classList.add('video-ready');
          };

          const tryNextVideo = () => {
            if (vid.dataset.themeId !== th.id) return;
            if (vIdx >= videoCandidates.length) {
              vid.classList.remove('video-ready');
              vid.removeAttribute('src');
              vid.dataset.src = '';
              return;
            }
            const nextSrc = videoCandidates[vIdx++];
            vid.dataset.src = nextSrc;
            vid.src = nextSrc;
            vid.load();
            const p = vid.play?.();
            if (p && typeof p.then === 'function') {
              p.then(markReady).catch(() => {});
            }
          };

          vid.onloadeddata = markReady;
          vid.oncanplay = markReady;
          vid.onplaying = markReady;
          vid.onerror = tryNextVideo;
          tryNextVideo();
        } else {
          vid.muted = true;
          const p = vid.play?.();
          if (p && typeof p.then === 'function') {
            p.then(() => vid.classList.add('video-ready')).catch(() => {});
          }
        }
      } else {
        vid.classList.remove('video-ready');
        vid.removeAttribute('src');
        vid.dataset.src = '';
        vid.dataset.themeId = '';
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
    if (vid) {
      vid.dataset.themeId = '';
      vid.dataset.src = '';
    }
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

  /* -------------------- Realistic Volumetric Smoke + Detailed Vehicles & Props -------------------- */
  function drawSmokeCloud(ctx, puffs, pClear, rgbStr = '228,232,240', rimRgb = '255,255,255') {
    puffs.forEach((pf) => {
      const grow = 0.72 + pClear * 1.85;
      const x = pf.x + pf.vx * pClear;
      const y = pf.y + pf.vy * pClear;
      const r = pf.r * grow;
      const env = pClear < 0.22 ? pClear / 0.22 : Math.max(0, 1 - Math.pow((pClear - 0.22) / 0.78, 1.3));
      const a = Math.max(0, pf.alpha * env);
      if (a <= 0.008) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pf.rot + pClear * pf.spin);
      const grad = ctx.createRadialGradient(-r * 0.16, -r * 0.18, r * 0.06, 0, 0, r);
      grad.addColorStop(0, `rgba(${rimRgb}, ${a})`);
      grad.addColorStop(0.45, `rgba(${rgbStr}, ${a * 0.65})`);
      grad.addColorStop(0.78, `rgba(${rgbStr}, ${a * 0.22})`);
      grad.addColorStop(1, `rgba(${rgbStr}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.18, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawRealisticF1Car(ctx, x, y, scale, tilt, bodyDark, bodyHi, tireStripe, helmetCol) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 28, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    const exGrad = ctx.createLinearGradient(0, 40, 0, 74);
    exGrad.addColorStop(0, 'rgba(255,245,200,0.95)');
    exGrad.addColorStop(0.35, 'rgba(249,115,22,0.72)');
    exGrad.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = exGrad;
    ctx.beginPath();
    ctx.moveTo(-3.5, 42); ctx.lineTo(3.5, 42); ctx.lineTo(0, 74); ctx.closePath(); ctx.fill();

    const drawWheel = (wx, wy, ww, wh) => {
      const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy);
      wg.addColorStop(0, '#050608'); wg.addColorStop(0.45, '#252932'); wg.addColorStop(1, '#07080B');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, 3);
      ctx.fill();
      ctx.strokeStyle = tireStripe;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx + 1.5, wy + 2.5, ww - 3, wh - 5);
    };
    drawWheel(-24, -31, 9, 17);
    drawWheel(15, -31, 9, 17);
    drawWheel(-26, 15, 11, 19);
    drawWheel(15, 15, 11, 19);

    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, -24); ctx.lineTo(-4, -20); ctx.moveTo(16, -24); ctx.lineTo(4, -20);
    ctx.moveTo(-16, 24); ctx.lineTo(-6, 22); ctx.moveTo(16, 24); ctx.lineTo(6, 22);
    ctx.stroke();

    ctx.fillStyle = '#0D1016';
    ctx.beginPath();
    ctx.moveTo(-23, -38); ctx.quadraticCurveTo(0, -44, 23, -38);
    ctx.lineTo(22, -31); ctx.quadraticCurveTo(0, -35, -22, -31);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = bodyHi; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-22, -35); ctx.quadraticCurveTo(0, -40, 22, -35); ctx.stroke();
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(-24, -40, 2.5, 11); ctx.fillRect(21.5, -40, 2.5, 11);

    const bGrad = ctx.createLinearGradient(-15, -40, 15, 36);
    bGrad.addColorStop(0, bodyHi);
    bGrad.addColorStop(0.45, bodyDark);
    bGrad.addColorStop(1, '#0B0D12');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(4, -36, 5, -22, 6, -14);
    ctx.bezierCurveTo(16, -12, 16, 6, 13, 22);
    ctx.lineTo(6, 39);
    ctx.lineTo(-6, 39);
    ctx.lineTo(-13, 22);
    ctx.bezierCurveTo(-16, 6, -16, -12, -6, -14);
    ctx.bezierCurveTo(-5, -22, -4, -36, 0, -48);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -10); ctx.moveTo(0, 12); ctx.lineTo(0, 38); ctx.stroke();

    ctx.fillStyle = '#090B0F';
    ctx.beginPath(); ctx.ellipse(-9, -4, 3, 6, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -4, 3, 6, -0.2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#06070A';
    ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = helmetCol;
    ctx.beginPath(); ctx.arc(0, 1, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath(); ctx.arc(0, -0.5, 2.8, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(-4.8, 5); ctx.quadraticCurveTo(0, -9, 4.8, 5); ctx.moveTo(0, -5); ctx.lineTo(0, -9.5); ctx.stroke();

    ctx.fillStyle = '#0D1016';
    ctx.fillRect(-17, 34, 34, 8.5);
    ctx.fillStyle = bodyHi;
    ctx.fillRect(-16, 38.5, 32, 2.4);
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(-18.5, 33, 2.4, 11); ctx.fillRect(16.1, 33, 2.4, 11);

    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 16;
    ctx.fillRect(-2.5, 42, 5, 3.2);
    ctx.restore();
  }

  function drawRealisticRocket(ctx, x, y, scale, plumeFrac) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (plumeFrac > 0) {
      const pLen = 110 + plumeFrac * 150;
      const outer = ctx.createLinearGradient(0, 74, 0, 74 + pLen);
      outer.addColorStop(0, 'rgba(255,252,235,0.96)');
      outer.addColorStop(0.25, 'rgba(251,146,60,0.85)');
      outer.addColorStop(0.65, 'rgba(220,38,38,0.42)');
      outer.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.moveTo(-14, 74); ctx.quadraticCurveTo(-24, 74 + pLen * 0.45, 0, 74 + pLen);
      ctx.quadraticCurveTo(24, 74 + pLen * 0.45, 14, 74);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (let d = 0; d < 4; d++) {
        const dy = 88 + d * 24;
        const dw = Math.max(2, 8 - d * 1.6);
        ctx.beginPath(); ctx.moveTo(0, dy - 9); ctx.lineTo(dw, dy); ctx.lineTo(0, dy + 9); ctx.lineTo(-dw, dy); ctx.closePath(); ctx.fill();
      }
    }

    [-8, 0, 8].forEach((nx) => {
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(nx - 3, 66); ctx.lineTo(nx + 3, 66); ctx.lineTo(nx + 4.8, 75); ctx.lineTo(nx - 4.8, 75); ctx.closePath(); ctx.fill();
    });

    const hull = ctx.createLinearGradient(-14, 0, 14, 0);
    hull.addColorStop(0, '#64748B');
    hull.addColorStop(0.28, '#F8FAFC');
    hull.addColorStop(0.62, '#CBD5E1');
    hull.addColorStop(1, '#334155');
    ctx.fillStyle = hull;
    ctx.fillRect(-13, -64, 26, 130);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-13, -24, 26, 14);
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.moveTo(-13, 28); ctx.lineTo(-17, 66); ctx.lineTo(-13, 66); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, 28); ctx.lineTo(17, 66); ctx.lineTo(13, 66); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.fillRect(-18, -22, 5, 6); ctx.fillRect(13, -22, 5, 6);

    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-13, -64);
    ctx.bezierCurveTo(-15, -86, -6, -104, 0, -114);
    ctx.bezierCurveTo(6, -104, 15, -86, 13, -64);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(-4, 0, 3, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-7, -62, 2.5, 126);
    ctx.restore();
  }

  function drawRealisticF22(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    [-6.5, 6.5].forEach((nx) => {
      const ag = ctx.createLinearGradient(nx, 28, nx, 66);
      ag.addColorStop(0, 'rgba(186,230,253,0.95)');
      ag.addColorStop(0.35, 'rgba(251,146,60,0.72)');
      ag.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.moveTo(nx - 3, 28); ctx.lineTo(nx + 3, 28); ctx.lineTo(nx, 66); ctx.closePath(); ctx.fill();
    });

    ctx.strokeStyle = 'rgba(226,232,240,0.34)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-46, 22); ctx.quadraticCurveTo(0, -18, 46, 22); ctx.stroke();

    const fg = ctx.createLinearGradient(-34, -40, 34, 34);
    fg.addColorStop(0, '#64748B'); fg.addColorStop(0.48, '#334155'); fg.addColorStop(1, '#0F172A');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(8, -22); ctx.lineTo(36, 12); ctx.lineTo(36, 20);
    ctx.lineTo(15, 15); ctx.lineTo(22, 33); ctx.lineTo(10, 30); ctx.lineTo(9, 28);
    ctx.lineTo(-9, 28); ctx.lineTo(-10, 30); ctx.lineTo(-22, 33); ctx.lineTo(-15, 15);
    ctx.lineTo(-36, 20); ctx.lineTo(-36, 12); ctx.lineTo(-8, -22);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, 26); ctx.moveTo(-28, 12); ctx.lineTo(0, -4); ctx.lineTo(28, 12); ctx.stroke();

    const cg = ctx.createLinearGradient(0, -32, 0, -12);
    cg.addColorStop(0, '#FDE68A'); cg.addColorStop(0.5, '#D97706'); cg.addColorStop(1, '#451A03');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(0, -22, 3.4, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function playLaunchSequence(onDone) {
    if (typeof activeLaunchCancel === 'function') activeLaunchCancel();

    const st = window.FF?.Storage?.getState?.();
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';
    const zenPulseOn = st?.settings?.animations?.zenPulse !== false;
    const stage = document.getElementById('nx-launch-stage');

    if (!stage || motion === 'zero' || !zenPulseOn) {
      onDone?.();
      return;
    }

    const th = getTheme();
    const isCalm = motion === 'calm';
    const durMs = isCalm ? 1050 : (th.id === 'f1-pitwall' || th.id === 'mission-control' ? 3150 : 2750);
    const handoffFrac = 0.78;

    let hudHtml = `<span class="nx-launch-label">${th.toast}</span><div class="nx-launch-sub" id="nx-launch-msg">${th.focus}</div>`;
    if (th.id === 'f1-pitwall') {
      hudHtml = `
        <div class="nx-f1-gantry" id="nx-f1-gantry">
          <div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div>
        </div>
        <span class="nx-launch-label" id="nx-launch-msg">FORMATION GRID</span>`;
    } else if (th.id === 'porsche-gt') {
      hudHtml = `<span class="nx-launch-label">WEISSACH • SPORT CHRONO</span><div class="nx-launch-sub" id="nx-launch-msg">LAUNCH CONTROL</div>`;
    } else if (th.id === 'mission-control') {
      hudHtml = `<span class="nx-launch-label">ORBITAL FLIGHT DECK</span><div class="nx-launch-sub" id="nx-launch-msg">T-3</div>`;
    } else if (th.id === 'abyssal-monarch') {
      hudHtml = `<div class="nx-system-box"><span class="nx-launch-label">[ SYSTEM ]</span><div class="nx-launch-sub" style="margin-top:0.25rem;" id="nx-launch-msg">DAILY QUEST ACCEPTED</div></div>`;
    } else if (th.id === 'f22-stealth') {
      hudHtml = `<span class="nx-launch-label">RAPTOR AVIONICS HUD</span><div class="nx-launch-sub" id="nx-launch-msg">TARGET ACQUISITION</div>`;
    } else if (th.id === 'velvet-coin') {
      hudHtml = `<span class="nx-launch-label">CONTINENTAL LEDGER</span><div class="nx-launch-sub" id="nx-launch-msg">CONTRACT SEALED</div>`;
    }

    stage.className = `nx-launch-stage launch-${th.id}`;
    stage.innerHTML = `
      <canvas class="nx-launch-canvas" id="nx-launch-canvas"></canvas>
      <div class="nx-launch-hud" id="nx-launch-hud">${hudHtml}</div>
      <span class="nx-launch-skip">Tap to skip</span>`;
    stage.classList.remove('hidden', 'emerging');

    const cvs = stage.querySelector('#nx-launch-canvas');
    const hud = stage.querySelector('#nx-launch-hud');
    const msgEl = stage.querySelector('#nx-launch-msg');
    const pods = stage.querySelectorAll('.nx-f1-pod');
    const ctx = cvs.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth || 390;
    const H = window.innerHeight || 844;
    cvs.width = W * dpr;
    cvs.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const puffs = Array.from({ length: 34 }, (_, i) => ({
      x: W * 0.5 + (Math.random() - 0.5) * W * 0.72,
      y: H * (0.44 + Math.random() * 0.42),
      vx: (i % 2 === 0 ? 1 : -1) * (48 + Math.random() * 135),
      vy: (Math.random() - 0.65) * 85,
      r: 44 + Math.random() * 88,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.4,
      alpha: 0.22 + Math.random() * 0.24
    }));
    const sparks = Array.from({ length: 48 }, () => ({
      ang: Math.random() * Math.PI * 2,
      spd: 110 + Math.random() * 340,
      sz: 1.4 + Math.random() * 3.2,
      y0: H * 0.5 + (Math.random() - 0.5) * 70
    }));
    const raindrops = Array.from({ length: 55 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 18 + Math.random() * 28,
      spd: 420 + Math.random() * 360
    }));

    const stopAudio = playLaunchAudio(th.id, durMs / 1000);
    const startTs = performance.now();
    let rafId = null;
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
      stage.onclick = null;
      stage.classList.add('hidden');
      stage.classList.remove('emerging');
      activeLaunchCancel = null;
    };

    activeLaunchCancel = () => {
      stopAudio();
      triggerHandoff();
      cleanup();
    };

    stage.onclick = () => {
      stopAudio();
      triggerHandoff();
      cleanup();
    };

    const frame = (now) => {
      if (cleaned) return;
      const p = Math.min(1, (now - startTs) / durMs);
      ctx.clearRect(0, 0, W, H);

      if (p >= handoffFrac && !handoffDone) triggerHandoff();

      if (th.id === 'f1-pitwall') {
        const asphalt = ctx.createLinearGradient(0, H * 0.28, 0, H);
        asphalt.addColorStop(0, '#07080B');
        asphalt.addColorStop(1, '#161922');
        ctx.fillStyle = asphalt;
        ctx.beginPath();
        ctx.moveTo(W * 0.34, H * 0.28); ctx.lineTo(W * 0.66, H * 0.28);
        ctx.lineTo(W * 1.15, H); ctx.lineTo(-W * 0.15, H);
        ctx.closePath(); ctx.fill();

        for (let k = 0; k < 14; k++) {
          const tA = k / 14;
          const tB = (k + 1) / 14;
          const yA = H * 0.30 + tA * tA * H * 0.70;
          const yB = H * 0.30 + tB * tB * H * 0.70;
          const lxA = W * (0.34 - tA * 0.42);
          const lxB = W * (0.34 - tB * 0.42);
          const rxA = W * (0.66 + tA * 0.42);
          const rxB = W * (0.66 + tB * 0.42);
          ctx.fillStyle = k % 2 === 0 ? 'rgba(220,38,38,0.72)' : 'rgba(248,250,252,0.68)';
          ctx.beginPath(); ctx.moveTo(lxA, yA); ctx.lineTo(lxA + 10, yA); ctx.lineTo(lxB + 16, yB); ctx.lineTo(lxB, yB); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(rxA, yA); ctx.lineTo(rxA - 10, yA); ctx.lineTo(rxB - 16, yB); ctx.lineTo(rxB, yB); ctx.closePath(); ctx.fill();
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.38 - 30, H * 0.68, 60, 12);
        ctx.strokeRect(W * 0.62 - 30, H * 0.74, 60, 12);

        const litCount = p < 0.46 ? Math.min(5, Math.floor((p / 0.40) * 5) + 1) : 0;
        pods.forEach((pod, idx) => pod.classList.toggle('lit', p < 0.46 && idx < litCount));

        if (p < 0.46) {
          if (msgEl) msgEl.textContent = litCount < 5 ? 'CLUTCH ENGAGED' : 'WAIT FOR LIGHTS OUT';
          const vib = litCount === 5 ? Math.sin(p * 140) * 1.2 : 0;
          drawRealisticF1Car(ctx, W * 0.38 + vib, H * 0.76, 1.05, 0, '#991B1B', '#EF4444', '#EF4444', '#FACC15');
          drawRealisticF1Car(ctx, W * 0.62 - vib, H * 0.82, 1.05, 0, '#94A3B8', '#F8FAFC', '#FACC15', '#38BDF8');
        } else {
          if (msgEl) msgEl.textContent = 'LIGHTS OUT!';
          if (hud) hud.style.opacity = String(Math.max(0, 1 - (p - 0.48) * 3.0));
          const raceP = Math.min(1, (p - 0.46) / 0.38);
          const ease = Math.pow(raceP, 1.7);
          const y1 = H * 0.76 - ease * H * 0.96;
          const y2 = H * 0.82 - ease * H * 0.98;
          const drift = Math.sin(raceP * Math.PI) * 0.16;

          ctx.strokeStyle = 'rgba(10, 12, 16, 0.80)';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(W * 0.38 - 14, H * 0.79); ctx.quadraticCurveTo(W * 0.34, H * 0.56, W * 0.40, Math.max(H * 0.18, y1 + 36));
          ctx.moveTo(W * 0.38 + 14, H * 0.79); ctx.quadraticCurveTo(W * 0.38, H * 0.56, W * 0.43, Math.max(H * 0.18, y1 + 36));
          ctx.moveTo(W * 0.62 - 14, H * 0.85); ctx.quadraticCurveTo(W * 0.66, H * 0.60, W * 0.59, Math.max(H * 0.22, y2 + 36));
          ctx.moveTo(W * 0.62 + 14, H * 0.85); ctx.quadraticCurveTo(W * 0.69, H * 0.60, W * 0.62, Math.max(H * 0.22, y2 + 36));
          ctx.stroke();

          if (raceP < 0.98) {
            drawRealisticF1Car(ctx, W * 0.38 - Math.sin(raceP * Math.PI) * 18, y1, Math.max(0.28, 1.05 - raceP * 0.72), drift, '#991B1B', '#EF4444', '#EF4444', '#FACC15');
            drawRealisticF1Car(ctx, W * 0.62 + Math.sin(raceP * Math.PI) * 20, y2, Math.max(0.28, 1.05 - raceP * 0.72), -drift, '#94A3B8', '#F8FAFC', '#FACC15', '#38BDF8');
          }

          drawSmokeCloud(ctx, puffs, Math.max(0, (p - 0.48) / 0.52), '220,226,236', '255,255,255');
        }
      } else if (th.id === 'porsche-gt') {
        const cx = W * 0.5, cy = H * 0.46, r = 104;
        const rpm = p < 0.45 ? (p / 0.45) : Math.max(0.45, 1 - (p - 0.45) * 0.4);
        const bez = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        bez.addColorStop(0, '#E2E8F0'); bez.addColorStop(0.5, '#64748B'); bez.addColorStop(1, '#1E293B');
        ctx.strokeStyle = bez; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.stroke();

        for (let t = 0; t <= 32; t++) {
          const ta = Math.PI * 0.75 + (t / 32) * Math.PI * 1.5;
          const isMaj = t % 4 === 0;
          ctx.strokeStyle = t >= 26 ? '#EF4444' : 'rgba(255,255,255,0.65)';
          ctx.lineWidth = isMaj ? 2.4 : 1;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ta) * (r - (isMaj ? 16 : 9)), cy + Math.sin(ta) * (r - (isMaj ? 16 : 9)));
          ctx.lineTo(cx + Math.cos(ta) * r, cy + Math.sin(ta) * r);
          ctx.stroke();
        }

        ctx.strokeStyle = rpm > 0.86 ? '#EF4444' : '#93C442'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(cx, cy, r - 22, Math.PI * 0.75, Math.PI * 0.75 + rpm * Math.PI * 1.5); ctx.stroke();

        const ang = Math.PI * 0.75 + rpm * Math.PI * 1.5;
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * 16, cy - Math.sin(ang) * 16); ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6)); ctx.stroke();
        ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();

        if (p > 0.45) {
          if (msgEl) msgEl.textContent = 'LAUNCH!';
          drawSmokeCloud(ctx, puffs, (p - 0.45) / 0.55, '205,220,198', '245,255,235');
        }
      } else if (th.id === 'mission-control') {
        const liftoff = Math.max(0, (p - 0.36) / 0.64);
        if (msgEl) msgEl.textContent = p < 0.16 ? 'T-3' : p < 0.30 ? 'T-2' : p < 0.40 ? 'T-1 • IGNITION' : 'LIFTOFF';
        if (hud && liftoff > 0.35) hud.style.opacity = String(Math.max(0, 1 - (liftoff - 0.35) * 2.5));

        const padY = H * 0.80;
        ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.5 - 66, padY - 170, 26, 170);
        for (let b = 0; b < 6; b++) {
          ctx.beginPath();
          ctx.moveTo(W * 0.5 - 66, padY - b * 28); ctx.lineTo(W * 0.5 - 40, padY - (b + 1) * 28);
          ctx.moveTo(W * 0.5 - 40, padY - b * 28); ctx.lineTo(W * 0.5 - 66, padY - (b + 1) * 28);
          ctx.stroke();
        }
        const armAng = Math.min(1, p / 0.38) * -0.7;
        ctx.save(); ctx.translate(W * 0.5 - 40, padY - 126); ctx.rotate(armAng);
        ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, -2, 32, 4);
        ctx.restore();

        if (p < 0.42) drawSmokeCloud(ctx, puffs.slice(0, 10), p / 0.42, '215,235,255', '255,255,255');

        const rY = (padY - 76) - Math.pow(liftoff, 1.85) * (H * 0.95);
        const shake = p > 0.28 && liftoff < 0.35 ? Math.sin(p * 180) * 1.6 : 0;
        drawRealisticRocket(ctx, W * 0.5 + shake, rY, 1.0 - liftoff * 0.35, liftoff > 0.01 ? Math.min(1, liftoff * 3) : 0);

        if (liftoff > 0.02) drawSmokeCloud(ctx, puffs, liftoff, '235,220,200', '255,245,225');
      } else if (th.id === 'f22-stealth') {
        const lockP = Math.min(1, p / 0.42);
        if (msgEl) msgEl.textContent = lockP < 1 ? 'ACQUIRING RADAR LOCK...' : 'INTERCEPT ENGAGED';
        ctx.strokeStyle = 'rgba(57,173,133,0.65)'; ctx.lineWidth = 1.4;
        for (let l = -3; l <= 3; l++) {
          if (l === 0) continue;
          ctx.beginPath();
          ctx.moveTo(W * 0.5 - 70, H * 0.5 + l * 34); ctx.lineTo(W * 0.5 - 32, H * 0.5 + l * 34);
          ctx.moveTo(W * 0.5 + 32, H * 0.5 + l * 34); ctx.lineTo(W * 0.5 + 70, H * 0.5 + l * 34);
          ctx.stroke();
        }
        const boxR = 115 - lockP * 54;
        ctx.strokeRect(W * 0.5 - boxR, H * 0.5 - boxR, boxR * 2, boxR * 2);

        if (p > 0.40) {
          const jetP = (p - 0.40) / 0.60;
          const jy = H * 1.12 - Math.pow(jetP, 1.3) * H * 1.42;
          drawRealisticF22(ctx, W * 0.34, jy, 1.1);
          drawRealisticF22(ctx, W * 0.66, jy + 55, 1.05);
          ctx.strokeStyle = `rgba(226,232,240,${0.48 * (1 - jetP)})`; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, jetP * W * 1.1, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'spider-man') {
        ctx.fillStyle = 'rgba(10,12,18,0.85)';
        [0.06, 0.18, 0.30, 0.64, 0.78, 0.90].forEach((bx, idx) => {
          const bh = 90 + (idx % 3) * 55;
          ctx.fillRect(bx * W - 26, H - bh, 52, bh);
        });
        const wP = Math.min(1, p / 0.48);
        ctx.strokeStyle = 'rgba(248,250,252,0.92)'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, H); ctx.lineTo(W * 0.24 * wP, H * (1 - 0.88 * wP));
        ctx.moveTo(W, H); ctx.lineTo(W - W * 0.24 * wP, H * (1 - 0.88 * wP));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, H); ctx.lineTo(W * 0.24 * wP + 6, H * (1 - 0.88 * wP));
        ctx.moveTo(W - 8, H); ctx.lineTo(W - W * 0.24 * wP - 6, H * (1 - 0.88 * wP));
        ctx.stroke();

        for (let k = 0; k < 3; k++) {
          const rr = ((p * 1.8 + k * 0.33) % 1) * Math.max(W, H) * 0.55;
          ctx.strokeStyle = `rgba(220,38,38,${0.48 * (1 - rr / (Math.max(W, H) * 0.55))})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, rr, 0, Math.PI * 2); ctx.stroke();
        }
        drawSmokeCloud(ctx, puffs, Math.max(0, (p - 0.52) / 0.48), '226,232,240', '255,255,255');
      } else if (th.id === 'crimson-alloy') {
        const spin = p * Math.PI * 6;
        ctx.strokeStyle = '#D4A64A'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 90, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 7;
        for (let i = 0; i < 10; i++) {
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 70, spin + i * 0.628, spin + i * 0.628 + 0.38); ctx.stroke();
        }
        ctx.fillStyle = `rgba(186,230,253,${0.45 + p * 0.45})`;
        ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.5 + 42); ctx.lineTo(W * 0.5 + 36, H * 0.5 - 24); ctx.lineTo(W * 0.5 - 36, H * 0.5 - 24); ctx.closePath(); ctx.fill();
        if (p > 0.62) {
          const wave = (p - 0.62) / 0.38;
          ctx.strokeStyle = `rgba(125,211,252,${1 - wave})`; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 70 + wave * W * 0.8, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'crimson-tactical') {
        const s1 = Math.min(1, p / 0.34);
        const s2 = Math.max(0, Math.min(1, (p - 0.24) / 0.34));
        const drawSlash = (x0, y0, x1, y1, prog) => {
          ctx.save();
          ctx.strokeStyle = '#F8FAFC'; ctx.shadowColor = '#DC2626'; ctx.shadowBlur = 18; ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 26, x0 + (x1 - x0) * prog, y0 + (y1 - y0) * prog);
          ctx.stroke();
          ctx.restore();
        };
        drawSlash(0, H * 0.26, W, H * 0.72, s1);
        if (s2 > 0) drawSlash(W, H * 0.26, 0, H * 0.72, s2);
        if (p > 0.36) {
          sparks.slice(0, 26).forEach((sp) => {
            const d = sp.spd * (p - 0.36);
            ctx.fillStyle = '#F97316';
            ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(sp.ang) * d, H * 0.49 + Math.sin(sp.ang) * d + d * 0.25, sp.sz, 0, Math.PI * 2); ctx.fill();
          });
          drawSmokeCloud(ctx, puffs, (p - 0.42) / 0.58, '200,175,180', '245,220,225');
        }
      } else if (th.id === 'noir-kevlar') {
        ctx.strokeStyle = 'rgba(203,213,225,0.28)'; ctx.lineWidth = 1.2;
        raindrops.forEach((rd) => {
          const ry = (rd.y + p * rd.spd * 2.2) % H;
          ctx.beginPath(); ctx.moveTo(rd.x, ry); ctx.lineTo(rd.x - 4, ry + rd.len); ctx.stroke();
        });
        const coneAng = -0.35 + Math.sin(p * Math.PI) * 0.7;
        ctx.save(); ctx.translate(W * 0.5, H * 1.05); ctx.rotate(coneAng);
        const beam = ctx.createLinearGradient(0, 0, 0, -H * 1.1);
        beam.addColorStop(0, 'rgba(226,232,240,0.26)'); beam.addColorStop(1, 'rgba(226,232,240,0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-W * 0.42, -H * 1.1); ctx.lineTo(W * 0.42, -H * 1.1); ctx.lineTo(24, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
        drawSmokeCloud(ctx, puffs, p, '180,190,205', '225,235,245');
      } else if (th.id === 'velvet-coin') {
        const dropP = Math.min(1, p / 0.58);
        const spinW = Math.max(0.14, Math.abs(Math.cos(dropP * Math.PI * 3.5)));
        const cy = H * 0.25 + Math.pow(dropP, 1.4) * H * 0.25;
        const r = 46 + dropP * 22;
        ctx.save(); ctx.translate(W * 0.5, cy);
        const cg = ctx.createLinearGradient(-r, -r, r, r);
        cg.addColorStop(0, '#FFF7E2'); cg.addColorStop(0.5, '#C8B48E'); cg.addColorStop(1, '#523E1D');
        ctx.fillStyle = cg; ctx.strokeStyle = '#FFF7E2'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, r * spinW, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        if (p > 0.56) {
          const waxP = (p - 0.56) / 0.44;
          ctx.strokeStyle = `rgba(143,34,59,${1 - waxP})`; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 68 + waxP * 140, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'liquid-obsidian') {
        const merge = Math.min(1, p / 0.55);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + p * 2;
          const dist = (1 - merge) * 145;
          const ox = W * 0.5 + Math.cos(a) * dist;
          const oy = H * 0.5 + Math.sin(a) * dist;
          const og = ctx.createRadialGradient(ox - 6, oy - 6, 2, ox, oy, 24);
          og.addColorStop(0, '#FFFFFF'); og.addColorStop(0.35, '#94A3B8'); og.addColorStop(0.85, '#0F131A'); og.addColorStop(1, '#CBD5E1');
          ctx.fillStyle = og;
          ctx.beginPath(); ctx.arc(ox, oy, 16 + merge * 28, 0, Math.PI * 2); ctx.fill();
        }
        if (p > 0.55) {
          const wv = (p - 0.55) / 0.45;
          ctx.strokeStyle = `rgba(228,228,231,${1 - wv})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 44 + wv * W * 0.65, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'swiss-horology') {
        const drawGear = (gx, gy, gr, teeth, rot, col) => {
          ctx.save(); ctx.translate(gx, gy); ctx.rotate(rot);
          ctx.strokeStyle = col; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(0, 0, gr * 0.72, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < teeth; i++) {
            const ta = (i / teeth) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ta) * gr * 0.75, Math.sin(ta) * gr * 0.75);
            ctx.lineTo(Math.cos(ta) * gr, Math.sin(ta) * gr);
            ctx.stroke();
          }
          ctx.restore();
        };
        drawGear(W * 0.5 - 32, H * 0.48 - 22, 54, 18, p * Math.PI * 3, '#D4B48C');
        drawGear(W * 0.5 + 36, H * 0.48 + 26, 42, 14, -p * Math.PI * 4, '#94A3B8');
      } else if (th.id === 'rangefinder-brass') {
        const open = p < 0.42 ? 1 - (p / 0.42) * 0.86 : 0.14 + ((p - 0.42) / 0.58) * 1.5;
        ctx.strokeStyle = th.dot; ctx.lineWidth = 2.8;
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + p * 1.5;
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + Math.cos(a) * 150 * open, H * 0.5 + Math.sin(a) * 150 * open);
          ctx.lineTo(W * 0.5 + Math.cos(a + 1.15) * 220, H * 0.5 + Math.sin(a + 1.15) * 220);
          ctx.stroke();
        }
      } else if (th.id === 'nixie-lab') {
        const glow = Math.min(1, p / 0.42);
        const chars = p < 0.25 ? ['0', '5', 'S'] : p < 0.52 ? ['0', '1', 'S'] : ['G', 'O', '!'];
        [-72, 0, 72].forEach((dx, idx) => {
          const tx = W * 0.5 + dx;
          const ty = H * 0.44;
          const bg = ctx.createRadialGradient(tx, ty, 4, tx, ty, 46);
          bg.addColorStop(0, `rgba(251,146,60,${0.48 * glow})`);
          bg.addColorStop(1, 'rgba(234,88,12,0)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(tx, ty, 46, 0, Math.PI * 2); ctx.fill();

          ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(tx - 24, ty - 48, 48, 84, 24); ctx.stroke();
          ctx.fillStyle = '#B89452'; ctx.fillRect(tx - 26, ty + 34, 52, 12);

          ctx.fillStyle = `rgba(254,215,170,${0.25 + 0.75 * glow})`;
          ctx.shadowColor = '#F97316'; ctx.shadowBlur = 18 * glow;
          ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center';
          ctx.fillText(chars[idx], tx, ty + 6);
          ctx.shadowBlur = 0;

          ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(tx - 16, ty - 28); ctx.lineTo(tx - 16, ty + 20); ctx.stroke();
        });
      } else if (th.id === 'titanium-studio') {
        const cx = W * 0.5, cy = H * 0.48;
        ctx.strokeStyle = 'rgba(232,232,236,0.12)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();
        const dialR = 76;
        const dg = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR, cy + dialR);
        dg.addColorStop(0, '#E2E8F0'); dg.addColorStop(0.5, '#64748B'); dg.addColorStop(1, '#1E293B');
        ctx.strokeStyle = dg; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, dialR, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 24; i++) {
          const ta = (i / 24) * Math.PI * 2;
          ctx.strokeStyle = i <= p * 24 ? '#4C84D4' : 'rgba(255,255,255,0.18)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ta) * (dialR + 10), cy + Math.sin(ta) * (dialR + 10));
          ctx.lineTo(cx + Math.cos(ta) * (dialR + 18), cy + Math.sin(ta) * (dialR + 18));
          ctx.stroke();
        }
        const a = -Math.PI * 0.5 + Math.min(1, p * 1.2) * Math.PI * 2;
        ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (dialR - 14), cy + Math.sin(a) * (dialR - 14)); ctx.stroke();
      } else if (th.id === 'amber-dune') {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#1A0C04'); sky.addColorStop(0.55, '#451A03'); sky.addColorStop(1, '#0B0603');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        const sunY = H * (0.42 - p * 0.08);
        const sg = ctx.createRadialGradient(W * 0.5, sunY, 6, W * 0.5, sunY, 85);
        sg.addColorStop(0, '#FEF3C7'); sg.addColorStop(0.45, '#D49428'); sg.addColorStop(1, 'rgba(212,148,40,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W * 0.5, sunY, 85, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#78350F';
        ctx.beginPath(); ctx.moveTo(0, H * 0.65); ctx.quadraticCurveTo(W * 0.35, H * 0.52, W * 0.72, H * 0.64); ctx.quadraticCurveTo(W * 0.88, H * 0.70, W, H * 0.60); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#291204';
        ctx.beginPath(); ctx.moveTo(0, H * 0.76); ctx.quadraticCurveTo(W * 0.45, H * 0.66, W, H * 0.78); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        drawSmokeCloud(ctx, puffs, p, '234,179,8', '254,243,199');
        sparks.slice(0, 22).forEach((sp) => {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath(); ctx.arc((sp.spd * p * 1.4) % W, H * 0.65 + Math.sin(sp.ang + p * 4) * 35, 1.5, 0, Math.PI * 2); ctx.fill();
        });
      } else if (th.id === 'event-horizon') {
        ctx.strokeStyle = 'rgba(253,230,138,0.65)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 68, 0, Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.translate(W * 0.5, H * 0.5); ctx.rotate(-0.28);
        ctx.strokeStyle = '#D49547'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(0, 0, 145, 34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#020305'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 58, 0, Math.PI * 2); ctx.fill();
        sparks.slice(0, 26).forEach((sp) => {
          const a = sp.ang + p * 5;
          const dist = Math.max(60, sp.spd * (1 - p * 0.7));
          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(a) * dist, H * 0.5 + Math.sin(a) * dist * 0.5, sp.sz * 0.8, 0, Math.PI * 2); ctx.fill();
        });
      } else if (th.id === 'damascus-forge' || th.id === 'obsidian-iron') {
        if (th.id === 'obsidian-iron') {
          const slide = Math.max(0, (p - 0.25) / 0.65);
          ctx.fillStyle = '#0B0D12';
          ctx.fillRect(0, 0, W * 0.5 * (1 - slide), H);
          ctx.fillRect(W - W * 0.5 * (1 - slide), 0, W * 0.5 * (1 - slide), H);
        }
        sparks.forEach((sp) => {
          const d = sp.spd * p;
          ctx.fillStyle = th.id === 'damascus-forge' ? '#F97316' : '#7FAAD4';
          ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(sp.ang) * d, sp.y0 + Math.sin(sp.ang) * d + p * p * 165, sp.sz, 0, Math.PI * 2); ctx.fill();
        });
        drawSmokeCloud(ctx, puffs, Math.max(0, (p - 0.30) / 0.70), th.id === 'damascus-forge' ? '230,200,175' : '195,220,240');
      } else if (th.id === 'kyoto-bamboo') {
        const slide = Math.max(0, (p - 0.14) / 0.68);
        const doorW = (W * 0.5) * (1 - Math.min(1, slide));
        ctx.fillStyle = 'rgba(20, 24, 18, 0.94)';
        ctx.fillRect(0, 0, doorW, H);
        ctx.fillRect(W - doorW, 0, doorW, H);
        ctx.strokeStyle = 'rgba(200,180,142,0.35)'; ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, doorW, H); ctx.strokeRect(W - doorW, 0, doorW, H);
        ctx.strokeStyle = '#7CB896'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 88, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, p * 1.25)); ctx.stroke();
      } else if (th.id === 'abyssal-monarch') {
        drawSmokeCloud(ctx, puffs, p, '139,92,246', '196,181,253');
        sparks.forEach((sp) => {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(sp.ang) * 145 * p, H * 0.80 - p * 340 * (0.4 + (sp.sz / 5)), sp.sz, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        // Palette Pure ('none'): Glass Prism Dispersion + Champagne/Emerald Beams
        const cx = W * 0.5, cy = H * 0.48;
        const beamProg = Math.min(1, p * 1.4);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, cy - 110); ctx.lineTo(cx * beamProg, cy - 110 + 110 * beamProg); ctx.stroke();
        if (p > 0.25) {
          const disp = Math.min(1, (p - 0.25) / 0.55);
          const g1 = ctx.createLinearGradient(cx, cy, W, cy + 50);
          g1.addColorStop(0, 'rgba(200,180,142,0.55)'); g1.addColorStop(1, 'rgba(200,180,142,0)');
          ctx.fillStyle = g1;
          ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(W * disp, cy - 40); ctx.lineTo(W * disp, cy + 32); ctx.lineTo(cx, cy + 8); ctx.closePath(); ctx.fill();
          const g2 = ctx.createLinearGradient(cx, cy, W, cy + 120);
          g2.addColorStop(0, 'rgba(77,158,129,0.48)'); g2.addColorStop(1, 'rgba(77,158,129,0)');
          ctx.fillStyle = g2;
          ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(W * disp, cy + 34); ctx.lineTo(W * disp, cy + 115); ctx.lineTo(cx, cy + 18); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = '#C8B48E'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx, cy - 52); ctx.lineTo(cx + 46, cy + 34); ctx.lineTo(cx - 46, cy + 34); ctx.closePath(); ctx.stroke();
      }

      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        triggerHandoff();
        setTimeout(cleanup, 460);
      }
    };

    rafId = requestAnimationFrame(frame);
  }

  /* -------------------- 20 Worlds Card Background (*_Briefing.png + Widget Backdrop) -------------------- */
  function renderWorldWidgetBg(id = 'none') {
    const th = getTheme(id);
    const a = th.dot;
    const s = th.sec;
    const candidates = buildBriefingCandidates(th);
    const firstUrl = candidates[0] || '';
    const restUrls = candidates.slice(1).join('|');

    return `
      <svg class="nx-theme-widget-svg" viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="wbg_glow_${th.id}" cx="85%" cy="35%" r="62%">
            <stop offset="0%" stop-color="${a}" stop-opacity="0.22"/>
            <stop offset="55%" stop-color="${s}" stop-opacity="0.10"/>
            <stop offset="100%" stop-color="${th.bg}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="96" fill="url(#wbg_glow_${th.id})"/>
      </svg>
      ${firstUrl ? `<img class="nx-theme-showcase-photo" src="${firstUrl}" data-fallbacks="${restUrls}" alt="" loading="lazy" onerror="window.NexoraThemes?.nextAssetFallback?.(this)">` : ''}
      <div class="nx-theme-showcase-scrim"></div>`;
  }

  /* -------------------- 21 Freestanding Ultra-Realistic Theme Emblems -------------------- */
  function renderCrest(id = 'none', size = 48) {
    window.FF?.Icons?.ensureSharedDefs?.();
    const th = getTheme(id);

    const art = {
      'none': `
        <polygon points="24,3 45,24 24,45 3,24" fill="#0F131A" stroke="url(#nxg-gold)" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="24,6 42,24 24,42 6,24" fill="none" stroke="#FFF7E2" stroke-opacity="0.35" stroke-width="0.6"/>
        <polygon points="24,10 36,24 24,38 12,24" fill="url(#nxg-emerald)" stroke="#D1FAE5" stroke-width="0.9"/>
        <polygon points="24,10 36,24 24,24" fill="#FFFFFF" fill-opacity="0.42"/>
        <polygon points="24,10 12,24 24,24" fill="#A7F3D0" fill-opacity="0.22"/>
        <polygon points="24,24 36,24 24,38" fill="#062C20" fill-opacity="0.68"/>
        <polygon points="24,16 30,24 24,32 18,24" fill="#ECFDF5" fill-opacity="0.26"/>
        <path d="M24 7v4M24 37v4M7 24h4M37 24h4" stroke="url(#nxg-gold)" stroke-width="1"/>`,

      'f1-pitwall': `
        <circle cx="24" cy="24" r="20.5" fill="url(#nxg-steel)"/>
        <circle cx="24" cy="24" r="18.2" fill="url(#nxg-carbon)" stroke="#090A0D" stroke-width="1.4"/>
        <circle cx="24" cy="24" r="15.8" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>
        <path d="M11 33a16 16 0 1 1 26 0" fill="none" stroke="rgba(255,255,255,0.26)" stroke-width="2.6" stroke-dasharray="1.1 2.4"/>
        <path d="M16 10.5h2.2v1.8H16zM19.5 9.6h2.2v1.8h-2.2zM23 9.2h2.2v1.8H23zM26.5 9.6h2.2v1.8h-2.2zM30 10.5h2.2v1.8H30z" fill="#EF4444"/>
        <path d="M24 9a15 15 0 0 1 13.8 20.5" fill="none" stroke="#F97316" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M37.5 18.5a15 15 0 0 1 .4 11" fill="none" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M24 24.8l11.2-9.5" stroke="#000" stroke-opacity="0.65" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M24 24l11.2-9.5" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="4.2" fill="url(#nxg-steel)" stroke="#0F172A" stroke-width="1.1"/>
        <path d="M10 15.5a16.5 16.5 0 0 1 26-6.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.26" stroke-width="1.4"/>`,

      'porsche-gt': `
        <rect x="20.8" y="2.2" width="6.4" height="3.6" rx="1.4" fill="url(#nxg-steel)"/>
        <rect x="22.4" y="5.4" width="3.2" height="2" fill="#475569"/>
        <rect x="11" y="6.6" width="3.6" height="2.8" rx="0.9" transform="rotate(-34 11 6.6)" fill="url(#nxg-steel)"/>
        <rect x="33.5" y="5.4" width="3.6" height="2.8" rx="0.9" transform="rotate(34 33.5 5.4)" fill="url(#nxg-steel)"/>
        <circle cx="24" cy="25.5" r="19" fill="url(#nxg-steel)"/>
        <circle cx="24" cy="25.5" r="16.8" fill="#12151B" stroke="#84CC16" stroke-width="2"/>
        <circle cx="24" cy="25.5" r="13.8" fill="#181B22" stroke="rgba(255,255,255,0.48)" stroke-width="1.3" stroke-dasharray="1 4.2"/>
        <circle cx="24" cy="32.8" r="4.2" fill="#0B0D11" stroke="#64748B" stroke-width="0.9"/>
        <path d="M24 32.8v-2.4" stroke="#84CC16" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M24 26.2V12.2" stroke="#000" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
        <path d="M24 25.5V12.2" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="25.5" r="2.8" fill="url(#nxg-crimson)" stroke="#FFFFFF" stroke-width="0.8"/>
        <path d="M11 18.5a15 15 0 0 1 24-7" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.5"/>`,

      'f22-stealth': `
        <circle cx="24" cy="24" r="20" fill="none" stroke="#34D399" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 3"/>
        <polygon points="24,3.5 28,12.8 43,29 43,33.5 31.2,30.2 35,40.5 27.8,38.5 24,44.5 20.2,38.5 13,40.5 16.8,30.2 5,33.5 5,29 20,12.8" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="24,3.5 28,12.8 43,29 43,33.5 31.2,30.2 35,40.5 24,44.5" fill="#07090D" fill-opacity="0.50"/>
        <path d="M24 12.5v26M14 25l10 3 10-3" fill="none" stroke="#94A3B8" stroke-opacity="0.32" stroke-width="0.8"/>
        <ellipse cx="24" cy="15.5" rx="2.1" ry="5.2" fill="url(#nxg-emerald)" stroke="#A7F3D0" stroke-width="0.7"/>
        <ellipse cx="23.2" cy="14" rx="0.7" ry="2.2" fill="#FFFFFF" fill-opacity="0.45"/>
        <path d="M19.8 39l1.8 3.6M28.2 39l-1.8 3.6" stroke="#34D399" stroke-width="1.8" stroke-linecap="round"/>`,

      'mission-control': `
        <circle cx="24" cy="24" r="14.5" fill="url(#nxg-orb-earth)" stroke="#7DD3FC" stroke-opacity="0.55" stroke-width="1"/>
        <path d="M14.5 17.5c3 1.4 6 .3 8.2 2.4 2 1.8.8 4.4 3.4 5.8 2 1 3.8 0 5.4 1.5" fill="none" stroke="#86EFAC" stroke-opacity="0.42" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M12 24c4-2 9-1.5 13 1" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="24" cy="24" rx="22" ry="7.2" transform="rotate(-26 24 24)" fill="none" stroke="url(#nxg-cyan)" stroke-width="2.2"/>
        <ellipse cx="24" cy="24" rx="22" ry="7.2" transform="rotate(-26 24 24)" fill="none" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="0.7"/>
        <circle cx="36" cy="25.2" r="3.1" fill="url(#nxg-gold)" stroke="#FFFBEB" stroke-width="0.8"/>
        <circle cx="8" cy="11" r="1" fill="#FFFFFF"/><circle cx="40" cy="13" r="0.9" fill="#BAE6FD"/>`,

      'spider-man': `
        <circle cx="24" cy="24" r="20.5" fill="url(#nxg-silk-bg)"/>
        <g stroke="#CBD5E1" stroke-linecap="round" fill="none">
          <path d="M24 3v42M3 24h42M8.5 8.5l31 31M39.5 8.5l-31 31M14 4.8l20 38.4M34 4.8l-20 38.4M4.8 14l38.4 20M4.8 34l38.4-20" stroke-opacity="0.62" stroke-width="0.95"/>
          <path d="M24 14.5Q28 16.5 30.8 17.2Q32.5 20.5 33.5 24Q32.5 27.5 30.8 30.8Q28 31.5 24 33.5Q20 31.5 17.2 30.8Q15.5 27.5 14.5 24Q15.5 20.5 17.2 17.2Q20 16.5 24 14.5Z" stroke="#FFFFFF" stroke-opacity="0.78" stroke-width="1.05"/>
          <path d="M24 7.5Q31 11 35.6 12.4Q39 17.5 40.5 24Q39 30.5 35.6 35.6Q31 37 24 40.5Q17 37 12.4 35.6Q9 30.5 7.5 24Q9 17.5 12.4 12.4Q17 11 24 7.5Z" stroke="#E2E8F0" stroke-opacity="0.58" stroke-width="0.95"/>
        </g>
        <circle cx="15" cy="15" r="1.3" fill="#FFFFFF" fill-opacity="0.92"/>
        <circle cx="33" cy="19" r="1.1" fill="#FFFFFF" fill-opacity="0.88"/>
        <circle cx="18" cy="34" r="1.2" fill="#FFFFFF" fill-opacity="0.88"/>
        <ellipse cx="24" cy="25.2" rx="3.4" ry="4.6" fill="url(#nxg-crimson)" stroke="#FECACA" stroke-width="0.8"/>
        <circle cx="24" cy="19.6" r="2.2" fill="url(#nxg-crimson)" stroke="#FECACA" stroke-width="0.7"/>
        <path d="M21 21l-4-4.5-1.5 2M27 21l4-4.5 1.5 2M20.5 23.5l-5.5-1.5-2 2.5M27.5 23.5l5.5-1.5 2 2.5M20.8 26.5l-5 3-1 3.5M27.2 26.5l5 3 1 3.5M22 29l-3 5.5M26 29l3 5.5" stroke="#090A0D" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M21 21l-4-4.5-1.5 2M27 21l4-4.5 1.5 2M20.5 23.5l-5.5-1.5-2 2.5M27.5 23.5l5.5-1.5 2 2.5M20.8 26.5l-5 3-1 3.5M27.2 26.5l5 3 1 3.5M22 29l-3 5.5M26 29l3 5.5" stroke="#F8FAFC" stroke-opacity="0.85" stroke-width="0.95" stroke-linecap="round" fill="none"/>`,

      'crimson-alloy': `
        <circle cx="24" cy="24" r="20" fill="#181512" stroke="url(#nxg-gold)" stroke-width="4.2"/>
        <circle cx="24" cy="24" r="15.2" fill="#061220" stroke="url(#nxg-cyan)" stroke-width="1.6"/>
        <circle cx="24" cy="24" r="14.5" fill="none" stroke="#38BDF8" stroke-width="3.6" stroke-dasharray="2.8 4.8"/>
        <polygon points="24,36.8 35.6,16.6 12.4,16.6" fill="url(#nxg-cyan)" fill-opacity="0.54" stroke="#F0F9FF" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="24,31.2 30.2,19.8 17.8,19.8" fill="#F0F9FF"/>
        <path d="M24 3v5.5M24 39.5V45M3 24h5.5M39.5 24H45" stroke="#181512" stroke-width="2.6"/>`,

      'crimson-tactical': `
        <circle cx="24" cy="24" r="20.2" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2.4"/>
        <rect x="21.5" y="2" width="5" height="3.2" rx="1" fill="url(#nxg-steel)"/>
        <rect x="42.8" y="21.5" width="3.2" height="5" rx="1" fill="url(#nxg-steel)"/>
        <circle cx="24" cy="24" r="15.6" fill="url(#nxg-ruby-glass)" stroke="#475569" stroke-width="1.1"/>
        <circle cx="24" cy="24" r="10.2" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="0.9"/>
        <path d="M24 7v11M24 30v11M7 24h11M30 24h11" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="2.6" fill="#EF4444" stroke="#FECACA" stroke-width="0.8"/>
        <path d="M12.5 14a14 14 0 0 1 17-3.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.44" stroke-width="1.5" stroke-linecap="round"/>`,

      'noir-kevlar': `
        <path d="M24 4.5L41.5 11.8v12.4c0 9.8-7 16.4-17.5 19.8C13.5 40.6 6.5 34 6.5 24.2V11.8z" fill="url(#nxg-carbon)" stroke="url(#nxg-steel)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 7.5L38.6 13.6v10.5c0 8-5.6 13.4-14.6 16.6-9-3.2-14.6-8.6-14.6-16.6V13.6z" fill="none" stroke="#64748B" stroke-opacity="0.48" stroke-width="1" stroke-dasharray="2.4 1.6"/>
        <path d="M12.5 21.5l6.5 3.6 5-3 5 3 6.5-3.6M24 10v28" fill="none" stroke="url(#nxg-amber)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,

      'velvet-coin': `
        <circle cx="24" cy="24" r="20.5" fill="url(#nxg-gold)" stroke="#463317" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="18.6" fill="none" stroke="#FFF7E2" stroke-opacity="0.72" stroke-width="1.1" stroke-dasharray="1.3 1.6"/>
        <circle cx="24" cy="24" r="15.2" fill="#4C0D1B" stroke="url(#nxg-gold)" stroke-width="1.8"/>
        <polygon points="24,10.5 34.5,24 24,37.5 13.5,24" fill="url(#nxg-gold)" stroke="#FFFBEB" stroke-width="0.9"/>
        <polygon points="24,16 29.8,24 24,32 18.2,24" fill="#6E4F1D" stroke="#FCEFD4" stroke-width="0.8"/>`,

      'liquid-obsidian': `
        <path d="M24 4.5c9.2 12.6 14.6 19.4 14.6 25.8a14.6 14.6 0 1 1-29.2 0c0-6.4 5.4-13.2 14.6-25.8z" fill="url(#nxg-drop)" stroke="#E2E8F0" stroke-width="1.2"/>
        <ellipse cx="18" cy="23.5" rx="2.7" ry="5.6" transform="rotate(-16 18 23.5)" fill="#FFFFFF" fill-opacity="0.72"/>
        <path d="M16.5 33.5a8.6 8.6 0 0 0 8.8 6.6" fill="none" stroke="#FFFFFF" stroke-opacity="0.78" stroke-width="1.7" stroke-linecap="round"/>`,

      'swiss-horology': `
        <rect x="42.5" y="21" width="3.5" height="6" rx="1.2" fill="url(#nxg-gold)"/>
        <circle cx="24" cy="24" r="19.5" fill="url(#nxg-gold)" stroke="#3E2F17" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="16.5" fill="#0E0D0C" stroke="#F5E6C8" stroke-opacity="0.50" stroke-width="0.9"/>
        <circle cx="29.5" cy="18.5" r="5.8" fill="none" stroke="url(#nxg-brass)" stroke-width="2.2" stroke-dasharray="2.2 1.3"/>
        <circle cx="19" cy="29" r="5.2" fill="none" stroke="url(#nxg-steel)" stroke-width="1.8" stroke-dasharray="2 1.3"/>
        <circle cx="29.5" cy="18.5" r="1.6" fill="#E11D48"/>
        <circle cx="19" cy="29" r="1.4" fill="#3B82F6"/>
        <path d="M24 24l10-8.8M24 24l-7.2-4.2" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="2.4" fill="url(#nxg-gold)"/>
        <path d="M10.5 16.5a15.5 15.5 0 0 1 23-6" fill="none" stroke="#FFFFFF" stroke-opacity="0.30" stroke-width="1.5"/>`,

      'rangefinder-brass': `
        <circle cx="24" cy="24" r="20" fill="url(#nxg-brass)" stroke="#3F2F14" stroke-width="1"/>
        <circle cx="24" cy="24" r="17.6" fill="#101216" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="1.3 1.9"/>
        <circle cx="24" cy="24" r="13.4" fill="url(#nxg-lens)" stroke="url(#nxg-steel)" stroke-width="1.6"/>
        <circle cx="24" cy="24" r="5.8" fill="#030508" stroke="#475569" stroke-width="1"/>
        <ellipse cx="19" cy="18.5" rx="3.4" ry="1.6" transform="rotate(-32 19 18.5)" fill="#E0F2FE" fill-opacity="0.68"/>
        <circle cx="39.5" cy="9.5" r="2.8" fill="url(#nxg-crimson)" stroke="#FECACA" stroke-width="0.7"/>`,

      'nixie-lab': `
        <rect x="13" y="4.5" width="22" height="33" rx="11" fill="#140E0B" stroke="url(#nxg-steel)" stroke-width="1.6"/>
        <rect x="13" y="4.5" width="22" height="33" rx="11" fill="url(#nxg-nixie-glow)"/>
        <rect x="11" y="35.5" width="26" height="7.5" rx="2.6" fill="url(#nxg-brass)" stroke="#3E2F17" stroke-width="0.9"/>
        <path d="M18.5 14h11M18.5 19h11M18.5 24h11M18.5 29h11" stroke="#FB923C" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M18.5 14h11M18.5 19h11M18.5 24h11M18.5 29h11" stroke="#FEF3C7" stroke-width="1" stroke-linecap="round"/>
        <rect x="16" y="8.5" width="2.8" height="22" rx="1.4" fill="#FFFFFF" fill-opacity="0.34"/>`,

      'titanium-studio': `
        <rect x="5" y="5" width="38" height="38" rx="9" fill="url(#nxg-steel)" stroke="#F8FAFC" stroke-width="1.1"/>
        <rect x="7.5" y="7.5" width="33" height="33" rx="7" fill="#1E242E" fill-opacity="0.16"/>
        <circle cx="24" cy="27.5" r="9" fill="url(#nxg-darkmetal)" stroke="#CBD5E1" stroke-width="1.3"/>
        <circle cx="24" cy="27.5" r="6" fill="none" stroke="#94A3B8" stroke-width="0.8" stroke-dasharray="1.1 1.8"/>
        <path d="M24 27.5l4.2-4.2" stroke="#F8FAFC" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="15.5" cy="13.5" r="2.6" fill="#2563EB" stroke="#DBEAFE" stroke-width="0.8"/>
        <circle cx="24" cy="13.5" r="2.6" fill="#F8FAFC" stroke="#64748B" stroke-width="0.8"/>
        <circle cx="32.5" cy="13.5" r="2.6" fill="#EA580C" stroke="#FED7AA" stroke-width="0.8"/>`,

      'event-horizon': `
        <ellipse cx="24" cy="24" rx="21.5" ry="7.4" transform="rotate(-18 24 24)" fill="none" stroke="url(#nxg-amber)" stroke-width="4.4" stroke-opacity="0.78"/>
        <circle cx="24" cy="24" r="12.5" fill="none" stroke="#FDE68A" stroke-opacity="0.62" stroke-width="2"/>
        <circle cx="24" cy="24" r="10.4" fill="#020305"/>
        <path d="M6 31c6.6 2.6 19-1.6 34.5-8.8" fill="none" stroke="#FEF3C7" stroke-width="2.4" stroke-linecap="round"/>`,

      'damascus-forge': `
        <path d="M4.5 34.5c6.8-9.2 14.4-17.8 23.2-18.8 5.2-.5 8.2 2.2 9.2 5.6-5.4-1.2-10.8 2.8-16.2 10-4.2 5.8-8.8 9.2-16.2 9.8z" fill="url(#nxg-damascus)" stroke="#E2E8F0" stroke-width="1"/>
        <path d="M6.8 38.6c7.6-2 13.6-7 18.8-12.2 5-5 10.4-6.8 18.6-3.8v5.4c-6.8-2.2-11.6 0-16.6 4.8-5 4.8-10.8 8.4-20.8 9.4z" fill="#334155" stroke="#94A3B8" stroke-width="0.9"/>
        <path d="M9.5 35.6c6.8-1.9 12.4-6.6 17-11 4-3.8 8.6-5.2 14.8-3.4" fill="none" stroke="#F97316" stroke-width="2.2" stroke-linecap="round"/>`,

      'obsidian-iron': `
        <polygon points="24,4.5 41.2,14.4 41.2,33.6 24,43.5 6.8,33.6 6.8,14.4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,12.5 34,18.2 34,29.8 24,35.5 14,29.8 14,18.2" fill="#0D0F15" stroke="#475569" stroke-width="1.1"/>
        <path d="M14.5 18.6v10.8M15 30.2l7.5 4.2" stroke="url(#nxg-cyan)" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M33.5 18.6v10.8M33 17.8l-7.5-4.2" stroke="url(#nxg-crimson)" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3.2" fill="url(#nxg-steel)"/>`,

      'amber-dune': `
        <circle cx="24" cy="24" r="20" fill="#1C1006" stroke="url(#nxg-gold)" stroke-width="1.4"/>
        <circle cx="24" cy="15.5" r="7.4" fill="url(#nxg-gold)" stroke="#FEF3C7" stroke-width="0.8"/>
        <path d="M4.5 29c7.5-5.6 14-7.4 20.5-3.4 6 3.6 11.8 1.6 18.5-2.6A20 20 0 0 1 4.5 29z" fill="url(#nxg-amber)"/>
        <path d="M7.5 34.5c7-4 13-3 19.5-.2 5.4 2.4 10.6 1.5 15-1" fill="none" stroke="#451A03" stroke-opacity="0.6" stroke-width="1.5"/>`,

      'kyoto-bamboo': `
        <circle cx="24" cy="24" r="18.2" fill="#0B130E" stroke="url(#nxg-emerald)" stroke-width="3.6"/>
        <circle cx="24" cy="24" r="20.2" fill="none" stroke="url(#nxg-gold)" stroke-width="0.95"/>
        <path d="M19.8 8l2 32M28.2 8l-2 32" stroke="url(#nxg-emerald)" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M18.2 18.5h4.5M19 29h4.5M25.5 18.5h4.5M24.8 29h4.5" stroke="url(#nxg-gold)" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M21 15l-5-2.5M27 24l5.5-2" stroke="#86EFAC" stroke-width="1.5" stroke-linecap="round"/>`,

      'abyssal-monarch': `
        <circle cx="24" cy="24" r="19" fill="none" stroke="url(#nxg-violet)" stroke-opacity="0.38" stroke-width="1" stroke-dasharray="3 3"/>
        <polygon points="24,4 39.5,24 24,44 8.5,24" fill="#131022" stroke="url(#nxg-violet)" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="24,11.5 33,24 24,36.5 15,24" fill="url(#nxg-cyan)" stroke="#E0F2FE" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="24,11.5 33,24 24,24" fill="#FFFFFF" fill-opacity="0.48"/>
        <polygon points="24,24 33,24 24,36.5" fill="#0369A1" fill-opacity="0.72"/>
        <circle cx="24" cy="24" r="2.4" fill="#F0F9FF"/>`
    };

    return `<svg class="nx-hw-svg" viewBox="0 0 48 48" width="${size}" height="${size}" style="width:${size}px;height:${size}px;display:block;flex-shrink:0;" aria-hidden="true">${art[th.id] || art.none}</svg>`;
  }

  function renderSymbol(kind = 'fitness', id, size = 18) {
    if (kind === 'fitness' && window.FF?.Icons?.fitness) return window.FF.Icons.fitness;
    return renderCrest(id, size);
  }

  function renderGauge(pct = 0, opts = {}) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const size = Number(opts.size || 106);
    const th = getTheme(opts.themeId);
    const r = 42;
    const circ = 2 * Math.PI * r;
    const dash = circ - (p / 100) * circ;
    const centerText = opts.centerText !== undefined ? String(opts.centerText) : `${Math.round(p)}%`;
    const subText = opts.subText ? String(opts.subText) : '';
    const u = `nxg_gauge_${++svgSeq}`;

    return `
      <svg class="nx-gauge-svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
        <defs>
          <linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${th.dot}"/>
            <stop offset="100%" stop-color="${th.sec}"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="7"/>
        <circle cx="50" cy="50" r="${r}" fill="none" stroke="url(#${u})" stroke-width="7" stroke-linecap="round"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}" transform="rotate(-90 50 50)"/>
        <text x="50" y="${subText ? 48 : 54}" text-anchor="middle" fill="var(--ink)" font-family="var(--font-mono)" font-size="${centerText.length > 4 ? 14 : 18}" font-weight="800">${centerText}</text>
        ${subText ? `<text x="50" y="63" text-anchor="middle" fill="var(--taupe)" font-family="var(--font-mono)" font-size="8.5" font-weight="700">${subText}</text>` : ''}
      </svg>`;
  }

  function renderBar(pct = 0, id) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const c = id || activeConcept();
    if (c === 'f1-pitwall' || c === 'porsche-gt') {
      const cells = Array.from({ length: 12 }, (_, i) => {
        const lit = ((i + 1) / 12) * 100 <= p + 2;
        const cls = i >= 9 ? 'red' : (i >= 6 ? 'amb' : '');
        return `<span class="nx-f1-cell ${lit ? `lit ${cls}` : ''}"></span>`;
      }).join('');
      return `<div class="nx-bar-f1">${cells}</div>`;
    }
    if (c === 'crimson-alloy') {
      const cells = Array.from({ length: 10 }, (_, i) => `<span class="${((i + 1) / 10) * 100 <= p + 2 ? 'lit' : ''}"></span>`).join('');
      return `<div class="nx-bar-stark">${cells}</div>`;
    }
    if (c === 'abyssal-monarch') return `<div class="nx-bar-system"><div class="nx-bar-system-fill" style="width:${p}%;"></div></div>`;
    if (c === 'spider-man') return `<div class="nx-bar-web"><div class="nx-bar-web-fill" style="width:${p}%;"></div><span class="nx-bar-web-node" style="left:${p}%;"></span></div>`;
    if (c === 'swiss-horology') return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${p}%;"></div><div class="nx-bar-horo-ticks"><span>0</span><span>50</span><span>100</span></div></div>`;
    if (c === 'mission-control' || c === 'f22-stealth') return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${p}%;"></div><span class="nx-bar-caret" style="left:${p}%;"></span></div>`;
    if (c === 'amber-dune') return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${p}%;"></div><span class="nx-bar-sun" style="left:${p}%;"></span></div>`;
    if (c === 'nixie-lab' || c === 'damascus-forge') return `<div class="nx-bar-tube"><div class="nx-bar-tube-fill" style="width:${p}%;"></div></div>`;
    if (c === 'crimson-tactical') {
      const rounds = Array.from({ length: 10 }, (_, i) => `<span class="nx-mag-round ${((i + 1) / 10) * 100 <= p + 2 ? (i === 9 ? 'loaded tracer' : 'loaded') : ''}"></span>`).join('');
      return `<div class="nx-mag-frame">${rounds}</div>`;
    }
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
