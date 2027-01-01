/**
 * Focusflow/js/themes.js — Nexora V10.19 20-World Engine + 21 Cinematic Launch Sequences
 * • Uses build-scanned window.NX_THEME_ASSETS + smart *_Briefing.png fallbacks on every World card
 * • Freestanding ultra-realistic SVG emblems (zero identical square sticker boxes)
 * • Bulletproof background video loader behind the entire app
 * • 21 bespoke 60fps Canvas + HUD launch animations & procedural WebAudio SFX with smooth timer emergence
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
  function createNoiseBuffer(ctx, durSec = 1.5) {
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
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.25));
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
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function playLaunchAudio(themeId, durSec) {
    const handles = [];
    try {
      const ctx = getAudioCtx();
      if (!ctx) return () => {};
      const t0 = ctx.currentTime + 0.02;
      const scale = durSec / 2.15;
      const S = (sec) => t0 + sec * scale;

      if (themeId === 'f1-pitwall') {
        // 5 FIA start beeps -> engine rev -> tire drift screech + aerodynamic whoosh
        [0.05, 0.23, 0.41, 0.59, 0.77].forEach((dt, i) => synthTone(ctx, S(dt), 620 + i * 35, 620 + i * 35, 0.09, 'sine', 0.065));
        synthTone(ctx, S(0.98), 115, 420, 0.58 * scale, 'sawtooth', 0.045);
        synthTone(ctx, S(1.00), 230, 680, 0.55 * scale, 'triangle', 0.038);
        synthNoise(ctx, S(1.08), 0.52 * scale, 'bandpass', 2400, 1450, 7.5, 0.09); // tire screech
        synthNoise(ctx, S(1.22), 0.75 * scale, 'lowpass', 1800, 220, 1.2, 0.07);  // smoke/wind rush
      } else if (themeId === 'porsche-gt') {
        synthTone(ctx, S(0.06), 95, 390, 0.75 * scale, 'sawtooth', 0.05);
        synthTone(ctx, S(0.84), 390, 190, 0.12, 'sawtooth', 0.05);
        synthTone(ctx, S(0.96), 220, 520, 0.55 * scale, 'sawtooth', 0.055);
        synthNoise(ctx, S(1.05), 0.6 * scale, 'bandpass', 2100, 1200, 6, 0.07);
      } else if (themeId === 'f22-stealth') {
        synthTone(ctx, S(0.08), 1320, 1320, 0.08, 'square', 0.025);
        synthTone(ctx, S(0.24), 1760, 1760, 0.14, 'square', 0.03);
        synthNoise(ctx, S(0.70), 1.05 * scale, 'bandpass', 3200, 240, 2.2, 0.10);
        synthTone(ctx, S(0.78), 140, 55, 0.7 * scale, 'sine', 0.08);
      } else if (themeId === 'mission-control') {
        [0.05, 0.32, 0.59].forEach((dt) => synthTone(ctx, S(dt), 980, 980, 0.07, 'sine', 0.05));
        synthNoise(ctx, S(0.78), 1.25 * scale, 'lowpass', 420, 140, 1.0, 0.12);
        synthTone(ctx, S(0.80), 85, 48, 1.15 * scale, 'triangle', 0.07);
      } else if (themeId === 'spider-man') {
        synthNoise(ctx, S(0.18), 0.14, 'bandpass', 2600, 900, 3.5, 0.09); // THWIP 1
        synthNoise(ctx, S(0.42), 0.14, 'bandpass', 2900, 1050, 3.5, 0.09); // THWIP 2
        synthNoise(ctx, S(0.66), 0.95 * scale, 'bandpass', 1100, 320, 1.4, 0.08); // Swing wind
      } else if (themeId === 'crimson-alloy') {
        synthTone(ctx, S(0.08), 180, 90, 0.09, 'square', 0.04);
        synthTone(ctx, S(0.22), 180, 880, 0.95 * scale, 'sine', 0.055);
        synthTone(ctx, S(0.22), 360, 1320, 0.95 * scale, 'triangle', 0.03);
        synthTone(ctx, S(1.15), 880, 440, 0.45 * scale, 'sine', 0.05);
      } else if (themeId === 'crimson-tactical') {
        synthNoise(ctx, S(0.20), 0.22, 'highpass', 3400, 5200, 4, 0.08);
        synthTone(ctx, S(0.22), 1400, 2200, 0.16, 'triangle', 0.045);
        synthTone(ctx, S(0.65), 140, 42, 0.45, 'sine', 0.09);
        synthNoise(ctx, S(0.85), 0.8 * scale, 'lowpass', 900, 220, 1.2, 0.06);
      } else if (themeId === 'noir-kevlar') {
        synthNoise(ctx, S(0.05), 1.4 * scale, 'lowpass', 320, 90, 0.9, 0.09);
        synthNoise(ctx, S(0.55), 0.35, 'bandpass', 1800, 500, 2.5, 0.07);
      } else if (themeId === 'velvet-coin') {
        synthTone(ctx, S(0.18), 2150, 2140, 0.65 * scale, 'sine', 0.05);
        synthTone(ctx, S(0.18), 3220, 3210, 0.55 * scale, 'sine', 0.03);
        synthTone(ctx, S(0.88), 130, 46, 0.28, 'sine', 0.09);
      } else if (themeId === 'swiss-horology') {
        for (let i = 0; i < 6; i++) synthTone(ctx, S(0.08 + i * 0.13), 1600 + i * 60, 1200, 0.035, 'square', 0.025);
        synthTone(ctx, S(0.95), 523.25, 523.25, 0.7 * scale, 'sine', 0.055);
        synthTone(ctx, S(1.10), 659.25, 659.25, 0.65 * scale, 'sine', 0.045);
      } else if (themeId === 'rangefinder-brass') {
        synthTone(ctx, S(0.32), 900, 240, 0.045, 'square', 0.05);
        synthNoise(ctx, S(0.34), 0.055, 'highpass', 2800, 1800, 2, 0.08);
        synthTone(ctx, S(0.42), 1150, 320, 0.045, 'square', 0.04);
        synthTone(ctx, S(0.75), 587.3, 587.3, 0.45 * scale, 'sine', 0.04);
      } else if (themeId === 'damascus-forge') {
        synthTone(ctx, S(0.35), 1180, 1140, 0.7 * scale, 'triangle', 0.06);
        synthTone(ctx, S(0.35), 1780, 1740, 0.55 * scale, 'sine', 0.045);
        synthNoise(ctx, S(0.72), 0.9 * scale, 'highpass', 3200, 1400, 1.4, 0.075);
      } else if (themeId === 'obsidian-iron') {
        synthNoise(ctx, S(0.25), 0.45, 'highpass', 2200, 900, 1.5, 0.065);
        synthTone(ctx, S(0.75), 110, 38, 0.45, 'sine', 0.10);
      } else if (themeId === 'kyoto-bamboo') {
        synthNoise(ctx, S(0.10), 0.45, 'bandpass', 950, 480, 2, 0.05);
        synthTone(ctx, S(0.65), 740, 620, 0.08, 'triangle', 0.06);
        synthTone(ctx, S(0.88), 432, 432, 1.0 * scale, 'sine', 0.055);
      } else if (themeId === 'abyssal-monarch') {
        synthTone(ctx, S(0.12), 784, 1174.6, 0.28, 'sine', 0.055);
        synthTone(ctx, S(0.58), 96, 42, 0.95 * scale, 'sawtooth', 0.045);
        synthNoise(ctx, S(0.62), 0.95 * scale, 'lowpass', 720, 180, 1.6, 0.08);
      } else {
        synthTone(ctx, S(0.15), 440, 660, 0.65 * scale, 'sine', 0.045);
        synthTone(ctx, S(0.32), 660, 880, 0.65 * scale, 'sine', 0.035);
      }
    } catch (_) {}
    return () => { handles.forEach((h) => { try { h.stop?.(); } catch (_) {} }); };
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

  /* -------------------- 21 Bespoke 60fps Launch Animations -------------------- */
  function drawSmokeCloud(ctx, puffs, pClear, rgbStr = '232,236,242') {
    puffs.forEach((pf) => {
      const grow = 1 + pClear * 1.45;
      const x = pf.x + pf.vx * pClear;
      const y = pf.y + pf.vy * pClear;
      const r = pf.r * grow;
      const a = Math.max(0, pf.alpha * (1 - Math.pow(pClear, 1.35)));
      if (a <= 0.01) return;
      const grad = ctx.createRadialGradient(x, y, r * 0.12, x, y, r);
      grad.addColorStop(0, `rgba(${rgbStr}, ${a})`);
      grad.addColorStop(0.55, `rgba(${rgbStr}, ${a * 0.45})`);
      grad.addColorStop(1, `rgba(${rgbStr}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawTopDownF1Car(ctx, x, y, scale, primaryColor, accentColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Rear & front wings
    ctx.fillStyle = '#14171E';
    ctx.fillRect(-16, 22, 32, 7);
    ctx.fillRect(-18, -28, 36, 6);
    ctx.fillStyle = primaryColor;
    ctx.fillRect(-18, -28, 36, 2.2);
    // 4 slick tires
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(-20, -21, 7, 13);
    ctx.fillRect(13, -21, 7, 13);
    ctx.fillRect(-21, 10, 8, 14);
    ctx.fillRect(13, 10, 8, 14);
    // Sculpted aero body
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(7, -8);
    ctx.lineTo(11, 10);
    ctx.lineTo(6, 25);
    ctx.lineTo(-6, 25);
    ctx.lineTo(-11, 10);
    ctx.lineTo(-7, -8);
    ctx.closePath();
    ctx.fill();
    // Halo & driver helmet
    ctx.fillStyle = '#0F131A';
    ctx.beginPath();
    ctx.ellipse(0, 1, 4.2, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Glowing ERS rear rain light
    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 14;
    ctx.fillRect(-2.5, 27, 5, 3);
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
    const durMs = isCalm ? 780 : (th.id === 'f1-pitwall' ? 2250 : 1850);
    const handoffFrac = 0.80;

    let hudHtml = `<span class="nx-launch-label">${th.toast}</span><div class="nx-launch-sub">${th.focus}</div>`;
    if (th.id === 'f1-pitwall') {
      hudHtml = `
        <div class="nx-f1-gantry" id="nx-f1-gantry">
          <div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div><div class="nx-f1-pod"></div>
        </div>
        <span class="nx-launch-label" id="nx-launch-msg">FORMATION GRID</span>`;
    } else if (th.id === 'porsche-gt') {
      hudHtml = `<span class="nx-launch-label">WEISSACH • PDK</span><div class="nx-launch-sub" id="nx-launch-msg">LAUNCH CONTROL</div>`;
    } else if (th.id === 'mission-control') {
      hudHtml = `<span class="nx-launch-label">ORBITAL FLIGHT DECK</span><div class="nx-launch-sub" id="nx-launch-msg">T-3</div>`;
    } else if (th.id === 'abyssal-monarch') {
      hudHtml = `<div class="nx-system-box"><span class="nx-launch-label">[ SYSTEM ]</span><div class="nx-launch-sub" style="margin-top:0.25rem;" id="nx-launch-msg">QUEST INITIATED</div></div>`;
    } else if (th.id === 'f22-stealth') {
      hudHtml = `<span class="nx-launch-label">RAPTOR AVIONICS</span><div class="nx-launch-sub" id="nx-launch-msg">ACQUIRING LOCK...</div>`;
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

    // Pre-generate deterministic particles (smoke puffs / sparks / stars / leaves)
    const puffs = Array.from({ length: 28 }, (_, i) => ({
      x: W * 0.5 + (Math.random() - 0.5) * W * 0.65,
      y: H * (0.48 + Math.random() * 0.36),
      vx: (i % 2 === 0 ? 1 : -1) * (60 + Math.random() * 140),
      vy: (Math.random() - 0.65) * 90,
      r: 46 + Math.random() * 78,
      alpha: 0.24 + Math.random() * 0.26
    }));
    const sparks = Array.from({ length: 42 }, () => ({
      ang: Math.random() * Math.PI * 2,
      spd: 120 + Math.random() * 340,
      sz: 1.5 + Math.random() * 3,
      y0: H * 0.5 + (Math.random() - 0.5) * 80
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
      const elapsed = now - startTs;
      const p = Math.min(1, elapsed / durMs);
      ctx.clearRect(0, 0, W, H);

      // Hand off to timer right before finale fades out so timer emerges from smoke/effect
      if (p >= handoffFrac && !handoffDone) {
        triggerHandoff();
      }

      if (th.id === 'f1-pitwall') {
        // 0..0.44: 5 red lights ignite sequentially; 0.44..0.52: hold; 0.52..1: LIGHTS OUT + cars + drift smoke
        const litCount = p < 0.46 ? Math.min(5, Math.floor((p / 0.42) * 5) + 1) : 0;
        pods.forEach((pod, idx) => pod.classList.toggle('lit', p < 0.46 && idx < litCount));

        // Track perspective grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1.2;
        for (let k = -3; k <= 3; k++) {
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + k * 28, H * 0.34);
          ctx.lineTo(W * 0.5 + k * 145, H);
          ctx.stroke();
        }

        if (p < 0.46) {
          if (msgEl) msgEl.textContent = litCount < 5 ? 'HOLD ON THE CLUTCH' : 'WAIT FOR LIGHTS OUT';
        } else {
          if (msgEl) msgEl.textContent = 'LIGHTS OUT & AWAY WE GO';
          if (hud) hud.style.opacity = String(Math.max(0, 1 - (p - 0.48) * 3.2));
          const raceP = Math.min(1, (p - 0.46) / 0.38);
          const ease = 1 - Math.pow(1 - raceP, 3);
          const carY = H * 1.08 - ease * (H * 1.28);
          const driftX = Math.sin(raceP * Math.PI) * 34;

          // Tire skid & glowing crimson tail-light trails
          ctx.strokeStyle = 'rgba(18, 20, 26, 0.72)';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(W * 0.36, H);
          ctx.quadraticCurveTo(W * 0.36 - driftX * 0.5, H * 0.65, W * 0.40, Math.max(H * 0.25, carY + 30));
          ctx.moveTo(W * 0.64, H);
          ctx.quadraticCurveTo(W * 0.64 + driftX * 0.5, H * 0.65, W * 0.60, Math.max(H * 0.25, carY + 30));
          ctx.stroke();

          ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(W * 0.36, H * 0.95);
          ctx.lineTo(W * 0.40 - driftX * 0.2, carY + 26);
          ctx.moveTo(W * 0.64, H * 0.95);
          ctx.lineTo(W * 0.60 + driftX * 0.2, carY + 26);
          ctx.stroke();

          if (raceP < 0.96) {
            drawTopDownF1Car(ctx, W * 0.38 - driftX * 0.35, carY, 1.15 - raceP * 0.42, '#DC2626', '#FACC15');
            drawTopDownF1Car(ctx, W * 0.62 + driftX * 0.35, carY + 36, 1.1 - raceP * 0.42, '#E2E8F0', '#38BDF8');
          }

          // Volumetric drift smoke billowing out & clearing for timer emergence
          const smokeP = Math.max(0, (p - 0.50) / 0.50);
          drawSmokeCloud(ctx, puffs, smokeP, '228,232,238');
        }
      } else if (th.id === 'porsche-gt') {
        const cx = W * 0.5, cy = H * 0.48, r = 92;
        const rpm = Math.min(1, p / 0.55);
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
        ctx.stroke();
        ctx.strokeStyle = rpm > 0.8 ? '#EF4444' : '#93C442';
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 0.75 + rpm * Math.PI * 1.5);
        ctx.stroke();
        const ang = Math.PI * 0.75 + rpm * Math.PI * 1.5;
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
        ctx.stroke();
        if (p > 0.52) {
          if (msgEl) msgEl.textContent = 'LAUNCH!';
          drawSmokeCloud(ctx, puffs, (p - 0.52) / 0.48, '210,224,200');
        }
      } else if (th.id === 'mission-control') {
        if (msgEl) msgEl.textContent = p < 0.25 ? 'T-3' : p < 0.5 ? 'T-2' : p < 0.72 ? 'T-1 • IGNITION' : 'LIFTOFF';
        const plumeP = Math.max(0, (p - 0.40) / 0.60);
        if (plumeP > 0) {
          const ry = H * 0.85 - plumeP * H * 0.95;
          const grad = ctx.createRadialGradient(W * 0.5, ry + 40, 8, W * 0.5, ry + 90, 140);
          grad.addColorStop(0, 'rgba(255,250,220,0.95)');
          grad.addColorStop(0.5, 'rgba(249,115,22,0.55)');
          grad.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, ry, W, H - ry);
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.moveTo(W * 0.5, ry - 48);
          ctx.lineTo(W * 0.5 + 11, ry + 14);
          ctx.lineTo(W * 0.5 - 11, ry + 14);
          ctx.closePath();
          ctx.fill();
          drawSmokeCloud(ctx, puffs, plumeP, '220,232,245');
        }
      } else if (th.id === 'spider-man') {
        const wP = Math.min(1, p / 0.55);
        ctx.strokeStyle = 'rgba(248,250,252,0.88)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, H); ctx.lineTo(W * 0.28 * wP, H * (1 - 0.85 * wP));
        ctx.moveTo(W, H); ctx.lineTo(W - W * 0.28 * wP, H * (1 - 0.85 * wP));
        ctx.stroke();
        // Spider-sense ripples
        for (let k = 0; k < 3; k++) {
          const rr = ((p * 2.2 + k * 0.33) % 1) * Math.max(W, H) * 0.55;
          ctx.strokeStyle = `rgba(220,38,38,${0.45 * (1 - rr / (Math.max(W, H) * 0.55))})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.5, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawSmokeCloud(ctx, puffs, Math.max(0, (p - 0.55) / 0.45), '226,232,240');
      } else if (th.id === 'f22-stealth') {
        const lockP = Math.min(1, p / 0.48);
        if (msgEl) msgEl.textContent = lockP < 1 ? 'ACQUIRING TARGET...' : 'SUPERSONIC INTERCEPT';
        ctx.strokeStyle = 'rgba(57,173,133,0.75)';
        ctx.lineWidth = 1.6;
        const boxR = 110 - lockP * 48;
        ctx.strokeRect(W * 0.5 - boxR, H * 0.5 - boxR, boxR * 2, boxR * 2);
        if (p > 0.45) {
          const jetP = (p - 0.45) / 0.55;
          const jy = H * 1.1 - jetP * H * 1.35;
          ctx.fillStyle = '#39AD85';
          [W * 0.35, W * 0.65].forEach((jx) => {
            ctx.beginPath();
            ctx.moveTo(jx, jy - 26); ctx.lineTo(jx + 22, jy + 14); ctx.lineTo(jx, jy + 6); ctx.lineTo(jx - 22, jy + 14);
            ctx.closePath(); ctx.fill();
          });
          ctx.strokeStyle = `rgba(255,255,255,${0.48 * (1 - jetP)})`;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, jetP * W * 0.9, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'crimson-alloy') {
        const spin = p * Math.PI * 6;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 6;
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.5, 68, spin + i * 0.628, spin + i * 0.628 + 0.36);
          ctx.stroke();
        }
        if (p > 0.62) {
          const wave = (p - 0.62) / 0.38;
          ctx.strokeStyle = `rgba(125,211,252,${1 - wave})`;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 68 + wave * W * 0.7, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (th.id === 'crimson-tactical') {
        const s1 = Math.min(1, p / 0.32);
        const s2 = Math.max(0, Math.min(1, (p - 0.25) / 0.32));
        ctx.strokeStyle = '#F8FAFC'; ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 16; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, H * 0.25); ctx.lineTo(W * s1, H * (0.25 + 0.5 * s1)); ctx.stroke();
        if (s2 > 0) { ctx.beginPath(); ctx.moveTo(W, H * 0.25); ctx.lineTo(W * (1 - s2), H * (0.25 + 0.5 * s2)); ctx.stroke(); }
        ctx.shadowBlur = 0;
        if (p > 0.45) drawSmokeCloud(ctx, puffs, (p - 0.45) / 0.55, '210,180,185');
      } else if (th.id === 'rangefinder-brass') {
        const open = p < 0.45 ? 1 - (p / 0.45) * 0.85 : 0.15 + ((p - 0.45) / 0.55) * 1.4;
        ctx.strokeStyle = th.dot; ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + p * 1.8;
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + Math.cos(a) * 150 * open, H * 0.5 + Math.sin(a) * 150 * open);
          ctx.lineTo(W * 0.5 + Math.cos(a + 1.2) * 210, H * 0.5 + Math.sin(a + 1.2) * 210);
          ctx.stroke();
        }
      } else if (th.id === 'kyoto-bamboo') {
        const slide = Math.max(0, (p - 0.15) / 0.65);
        const doorW = (W * 0.5) * (1 - Math.min(1, slide));
        ctx.fillStyle = 'rgba(22, 26, 20, 0.92)';
        ctx.fillRect(0, 0, doorW, H);
        ctx.fillRect(W - doorW, 0, doorW, H);
        ctx.strokeStyle = '#7CB896'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, 84, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, p * 1.3));
        ctx.stroke();
      } else if (th.id === 'damascus-forge' || th.id === 'obsidian-iron') {
        if (th.id === 'obsidian-iron') {
          const slide = Math.max(0, (p - 0.25) / 0.65);
          ctx.fillStyle = '#0B0D12';
          ctx.fillRect(0, 0, W * 0.5 * (1 - slide), H);
          ctx.fillRect(W - W * 0.5 * (1 - slide), 0, W * 0.5 * (1 - slide), H);
        }
        sparks.forEach((sp) => {
          const dist = sp.spd * p;
          ctx.fillStyle = th.id === 'damascus-forge' ? '#F97316' : '#7FAAD4';
          ctx.beginPath();
          ctx.arc(W * 0.5 + Math.cos(sp.ang) * dist, sp.y0 + Math.sin(sp.ang) * dist + p * p * 140, sp.sz, 0, Math.PI * 2);
          ctx.fill();
        });
        drawSmokeCloud(ctx, puffs, Math.max(0, (p - 0.35) / 0.65), th.id === 'damascus-forge' ? '230,200,175' : '195,220,240');
      } else if (th.id === 'abyssal-monarch') {
        drawSmokeCloud(ctx, puffs, p, '139,92,246');
        sparks.forEach((sp) => {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(W * 0.5 + Math.cos(sp.ang) * 140 * p, H * 0.78 - p * 320 * (0.4 + (sp.sz / 5)), sp.sz, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Tailored radial pulse + themed particle mist for remaining worlds (Velvet Coin, Event Horizon, Amber Dune, Swiss Horology, Nixie, Titanium, Noir, Liquid Obsidian, Pure)
        const maxR = Math.max(W, H) * 0.65;
        ctx.strokeStyle = th.dot;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, 42 + p * maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = th.sec;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, 18 + Math.pow(p, 0.8) * maxR * 0.75, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        sparks.slice(0, 22).forEach((sp) => {
          ctx.fillStyle = th.dot;
          ctx.globalAlpha = Math.max(0, 0.85 * (1 - p));
          ctx.beginPath();
          ctx.arc(W * 0.5 + Math.cos(sp.ang + p * 2.4) * (30 + sp.spd * p * 0.7), H * 0.5 + Math.sin(sp.ang + p * 2.4) * (30 + sp.spd * p * 0.7), sp.sz, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        if (th.id === 'amber-dune' || th.id === 'noir-kevlar' || th.id === 'liquid-obsidian') {
          drawSmokeCloud(ctx, puffs, p, th.id === 'amber-dune' ? '234,179,8' : '200,210,224');
        }
      }

      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        triggerHandoff();
        setTimeout(cleanup, 360);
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
