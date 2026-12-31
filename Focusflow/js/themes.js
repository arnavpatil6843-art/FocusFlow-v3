/**
 * Focusflow/js/themes.js — Nexora V10.12 20-World Engine
 * • Bespoke layered brushed-metal & obsidian recessed emblems for all 21 worlds
 * • Unique monotonic SVG gradient IDs (zero gradient collisions)
 * • Themed gauges, hardware progress bars, launch sequences & ambient engine
 */
(function () {
  'use strict';

  const base = (id) => ({
    briefing: `./assets/themes/${id}/photos/briefing.jpg`,
    texture: `./assets/themes/${id}/photos/texture.jpg`,
    wallpaper: `./assets/themes/${id}/photos/wallpaper.jpg`,
    zen: `./assets/themes/${id}/photos/wallpaper.jpg`,
    video: `./assets/themes/${id}/video/loop.mp4`
  });

  const CATALOG = [
    { id: 'none', name: 'Palette Pure', sub: 'Obsidian glass & clean surfaces', bg: '#08090C', dot: '#C8B48E', sec: '#4D9E81', toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'RECOVERY', focusBtn: 'Start Focus', sleepTag: 'READINESS', emptyTitle: 'Clean slate.' },
    { id: 'f1-pitwall', name: 'Apex Pit Wall', sub: 'Carbon aero, kerb lines & race telemetry', bg: '#08090C', dot: '#D93838', sec: '#D4B44C', toast: 'PIT WALL', focus: 'QUALIFYING LAP', rest: 'PIT STOP', focusBtn: 'Lights Out', sleepTag: 'RACE FIT', emptyTitle: 'Track clear.', ...base('f1-pitwall') },
    { id: 'porsche-gt', name: 'Porsche GT', sub: 'Alcantara cockpit & Weissach chrono', bg: '#090B09', dot: '#93C442', sec: '#C84040', toast: 'WEISSACH', focus: 'TRACK PACE', rest: 'COOL DOWN', focusBtn: 'Launch Control', sleepTag: 'DRIVER READY', emptyTitle: 'Pit lane ready.', ...base('porsche-gt') },
    { id: 'f22-stealth', name: 'F-22 Stealth', sub: 'Hex radar mesh & avionics HUD', bg: '#070B0A', dot: '#39AD85', sec: '#D4A13B', toast: 'RAPTOR HUD', focus: 'INTERCEPT', rest: 'LOITER', focusBtn: 'Engage Sortie', sleepTag: 'FLIGHT READY', emptyTitle: 'Airspace clear.', ...base('f22-stealth') },
    { id: 'mission-control', name: 'Mission Control', sub: 'Orbital telemetry & low-earth trajectory', bg: '#060A10', dot: '#5BA9E6', sec: '#CBD5E1', toast: 'ORBITAL', focus: 'BURN PHASE', rest: 'COAST', focusBtn: 'Initiate Burn', sleepTag: 'CREW STATUS', emptyTitle: 'All systems nominal.', ...base('mission-control') },
    { id: 'spider-man', name: 'Spider-Man', sub: 'Mask weave, crimson accents & city dusk', bg: '#09070A', dot: '#C43B3B', sec: '#5B8DB8', toast: 'WEB NET', focus: 'PATROL MODE', rest: 'PERCH', focusBtn: 'Swing In', sleepTag: 'SENSE READY', emptyTitle: 'City quiet.', ...base('spider-man') },
    { id: 'crimson-alloy', name: 'Stark Alloy', sub: 'Machined titanium-gold & arc telemetry', bg: '#0B0808', dot: '#D4A64A', sec: '#5BA9E6', toast: 'MARK OS', focus: 'ARC OUTPUT', rest: 'RECHARGE', focusBtn: 'Power Core', sleepTag: 'DIAGNOSTICS', emptyTitle: 'Workshop clear.', ...base('crimson-alloy') },
    { id: 'crimson-tactical', name: 'Crimson Tactical', sub: 'Ballistic slate & precision reticle', bg: '#090708', dot: '#B83232', sec: '#C7C7CC', toast: 'TACTICAL', focus: 'LOCKED IN', rest: 'STAND DOWN', focusBtn: 'Deploy', sleepTag: 'COMBAT READY', emptyTitle: 'Sector clear.', ...base('crimson-tactical') },
    { id: 'noir-kevlar', name: 'Noir Kevlar', sub: 'Matte weave & shadowed Gotham steel', bg: '#08090B', dot: '#B8C0CA', sec: '#C48231', toast: 'NOIR OPS', focus: 'NIGHT WATCH', rest: 'SAFEHOUSE', focusBtn: 'Go Dark', sleepTag: 'STAMINA', emptyTitle: 'Streets quiet.', ...base('noir-kevlar') },
    { id: 'velvet-coin', name: 'Velvet Coin', sub: 'Continental gold & burgundy wax seal', bg: '#0B0809', dot: '#C8B48E', sec: '#8F223B', toast: 'CONTINENTAL', focus: 'CONTRACT', rest: 'SANCTUARY', focusBtn: 'Begin', sleepTag: 'POISE', emptyTitle: 'Ledger clear.', ...base('velvet-coin') },
    { id: 'liquid-obsidian', name: 'Liquid Obsidian', sub: 'Monolith glass & brushed mercury', bg: '#060709', dot: '#E4E4E7', sec: '#8A94A3', toast: 'OBSIDIAN', focus: 'FLOW STATE', rest: 'STILLNESS', focusBtn: 'Enter Flow', sleepTag: 'CLARITY', emptyTitle: 'Pure focus.', ...base('liquid-obsidian') },
    { id: 'swiss-horology', name: 'Swiss Horology', sub: 'Tourbillon brass & sapphire crystal', bg: '#090807', dot: '#D4B48C', sec: '#9898A0', toast: 'CHRONO', focus: 'CALIBRE RUN', rest: 'RESERVE', focusBtn: 'Start Chrono', sleepTag: 'POWER RESERVE', emptyTitle: 'Dial clear.', ...base('swiss-horology') },
    { id: 'rangefinder-brass', name: 'Rangefinder Brass', sub: 'Vintage optics & crimson shutter dot', bg: '#0A0909', dot: '#DCDCE0', sec: '#C43232', toast: 'OPTICS', focus: 'EXPOSURE', rest: 'DARKROOM', focusBtn: 'Open Shutter', sleepTag: 'SHARPNESS', emptyTitle: 'Frame clear.', ...base('rangefinder-brass') },
    { id: 'nixie-lab', name: 'Nixie Lab', sub: 'Warm cathode glow & analog meters', bg: '#0B0806', dot: '#CC7226', sec: '#D4A13B', toast: 'NIXIE LAB', focus: 'WARM SIGNAL', rest: 'IDLE TUBE', focusBtn: 'Ignite Tubes', sleepTag: 'VOLTAGE', emptyTitle: 'Bench clear.', ...base('nixie-lab') },
    { id: 'titanium-studio', name: 'Titanium Studio', sub: 'Dieter Rams precision & bead-blasted alloy', bg: '#08090B', dot: '#E8E8EC', sec: '#4C84D4', toast: 'STUDIO', focus: 'DEEP WORK', rest: 'PAUSE', focusBtn: 'Start Timer', sleepTag: 'BASELINE', emptyTitle: 'Desk clear.', ...base('titanium-studio') },
    { id: 'event-horizon', name: 'Event Horizon', sub: 'Accretion gold & deep-space gravity', bg: '#060609', dot: '#D49547', sec: '#8A94A3', toast: 'HORIZON', focus: 'SINGULARITY', rest: 'DRIFT', focusBtn: 'Cross Horizon', sleepTag: 'TIME DILATION', emptyTitle: 'Void calm.', ...base('event-horizon') },
    { id: 'damascus-forge', name: 'Damascus Forge', sub: 'Folded carbon steel & ember glow', bg: '#0A0706', dot: '#C85B26', sec: '#9898A0', toast: 'FORGE', focus: 'TEMPERING', rest: 'QUENCH', focusBtn: 'Strike Iron', sleepTag: 'FORGE HEAT', emptyTitle: 'Anvil ready.', ...base('damascus-forge') },
    { id: 'obsidian-iron', name: 'Obsidian Iron', sub: 'Heavy matte iron & crimson edge', bg: '#08080A', dot: '#B83232', sec: '#7FAAD4', toast: 'IRON WORKS', focus: 'HEAVY SET', rest: 'RESET', focusBtn: 'Lock In', sleepTag: 'RECOVERY', emptyTitle: 'Ready to lift.', ...base('obsidian-iron') },
    { id: 'amber-dune', name: 'Amber Dune', sub: 'Desert basalt & warm spice horizon', bg: '#0B0805', dot: '#D49428', sec: '#B46A20', toast: 'ARRAKIS', focus: 'STILLSUIT', rest: 'SHADE', focusBtn: 'Walk Dunes', sleepTag: 'HYDRATION', emptyTitle: 'Horizon calm.', ...base('amber-dune') },
    { id: 'kyoto-bamboo', name: 'Kyoto Bamboo', sub: 'Sumi ink, rain stone & quiet cedar', bg: '#070A08', dot: '#7CB896', sec: '#C8B48E', toast: 'KYOTO ZEN', focus: 'MEDITATION', rest: 'TEA PAUSE', focusBtn: 'Begin Calm', sleepTag: 'SERENITY', emptyTitle: 'Garden still.', ...base('kyoto-bamboo') },
    { id: 'abyssal-monarch', name: 'Abyssal Monarch', sub: 'System HUD violet & monarch cyan', bg: '#07060C', dot: '#9368D9', sec: '#3BAAC2', toast: 'SYSTEM', focus: 'QUEST ACTIVE', rest: 'SAFE ZONE', focusBtn: 'Accept Quest', sleepTag: 'MANA REGEN', emptyTitle: 'Daily quest ready.', ...base('abyssal-monarch') }
  ];

  const STUDY_BOOK_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4.5h7a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4.5h-7a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>';

  let svgSeq = 0;
  let audioCtx = null;

  function activeConcept() {
    return document.documentElement.getAttribute('data-concept') || window.FF?.Storage?.getState?.()?.settings?.conceptTheme || 'none';
  }

  function getCatalog() { return CATALOG; }
  function getTheme(id) { return CATALOG.find((x) => x.id === (id || activeConcept())) || CATALOG[0]; }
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

  function playThemeSfx(kind = 'tap') {
    try {
      const s = window.FF?.Storage?.getState?.()?.settings;
      if (s?.soundProfile === 'silent') return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      const now = audioCtx.currentTime;
      const freq = kind === 'check' ? 620 : (kind === 'toggle' ? 420 : 340);
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.055);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch (_) {}
  }

  function mountEffects(id) {
    const th = getTheme(id);
    const wp = document.getElementById('ambient-theme-wallpaper');
    const vid = document.getElementById('ambient-theme-video');
    const gProps = document.getElementById('ambient-global-props');
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';

    if (wp) {
      if (th.wallpaper) { wp.style.backgroundImage = `url("${th.wallpaper}")`; wp.classList.add('active'); }
      else { wp.style.backgroundImage = ''; wp.classList.remove('active'); }
    }

    if (vid) {
      if (th.video && motion !== 'zero') {
        if (vid.dataset.src !== th.video) {
          vid.classList.remove('video-ready');
          vid.dataset.src = th.video;
          vid.src = th.video;
          vid.oncanplay = () => vid.classList.add('video-ready');
          vid.onerror = () => vid.classList.remove('video-ready');
          vid.load();
          vid.play?.().catch(() => {});
        }
      } else {
        vid.classList.remove('video-ready');
        vid.removeAttribute('src');
        vid.dataset.src = '';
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

  function playLaunchSequence(onDone) {
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';
    const stage = document.getElementById('nx-launch-stage');
    if (!stage || motion === 'zero') { onDone?.(); return; }
    const th = getTheme();
    stage.className = `nx-launch-stage launch-${th.id}`;
    stage.innerHTML = `
      <div class="nx-launch-ring">
        ${renderCrest(th.id, 46)}
        <span style="font-family:var(--font-mono);font-size:0.68rem;font-weight:800;letter-spacing:0.14em;color:var(--accent-primary);">${th.toast}</span>
      </div>`;
    stage.classList.remove('hidden');
    playThemeSfx('check');
    setTimeout(() => {
      stage.classList.add('hidden');
      onDone?.();
    }, motion === 'calm' ? 480 : 760);
  }

  /* -------------------- 21 Bespoke Machined Metallic Emblems -------------------- */
  function renderCrest(id = 'none', size = 40) {
    const th = getTheme(id);
    const c1 = th.dot || '#C8B48E';
    const c2 = th.sec || '#4D9E81';
    const u = `nxc_${++svgSeq}`;

    const defs = `
      <defs>
        <linearGradient id="${u}_bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
          <stop offset="35%" stop-color="${c1}" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#050608" stop-opacity="0.95"/>
        </linearGradient>
        <linearGradient id="${u}_plate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E212B"/>
          <stop offset="55%" stop-color="#0D0F14"/>
          <stop offset="100%" stop-color="#06070A"/>
        </linearGradient>
        <radialGradient id="${u}_glow" cx="50%" cy="42%" r="54%">
          <stop offset="0%" stop-color="${c1}" stop-opacity="0.34"/>
          <stop offset="70%" stop-color="${c2}" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${u}_metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="38%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <linearGradient id="${u}_shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>
          <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
      </defs>`;

    const chassis = `
      <rect x="1.5" y="1.5" width="37" height="37" rx="10.5" fill="url(#${u}_plate)" stroke="url(#${u}_bezel)" stroke-width="1.2"/>
      <rect x="3" y="3" width="34" height="34" rx="9" fill="url(#${u}_glow)"/>
      <path d="M5 10.5A7.5 7.5 0 0 1 12.5 3h15A7.5 7.5 0 0 1 35 10.5v5.5C28 19.5 12 19.5 5 16z" fill="url(#${u}_shine)"/>`;

    const art = {
      'none': `<polygon points="20,9.5 30.5,20 20,30.5 9.5,20" fill="url(#${u}_metal)" fill-opacity="0.18" stroke="url(#${u}_metal)" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,14.2 25.8,20 20,25.8 14.2,20" fill="url(#${u}_metal)"/>`,
      'f1-pitwall': `<path d="M9.5 25.5a10.5 10.5 0 1 1 21 0" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="3" stroke-linecap="round"/><path d="M9.5 25.5A10.5 10.5 0 0 1 28.2 19" fill="none" stroke="url(#${u}_metal)" stroke-width="3" stroke-linecap="round"/><path d="M20 25.5l6.8-7.6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="25.5" r="2.6" fill="${c1}" stroke="#FFFFFF" stroke-width="0.9"/>`,
      'porsche-gt': `<circle cx="20" cy="21" r="9.5" fill="#0A0C10" stroke="url(#${u}_metal)" stroke-width="2"/><path d="M18 9.2h4M20 9.2v2.4M27.2 13.8l1.6-1.6" stroke="${c1}" stroke-width="1.8" stroke-linecap="round"/><path d="M20 21l4.8-5.4" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/><circle cx="20" cy="21" r="2" fill="${c2}"/>`,
      'f22-stealth': `<polygon points="20,8.5 30.5,28.5 20,24 9.5,28.5" fill="url(#${u}_metal)" fill-opacity="0.24" stroke="url(#${u}_metal)" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 9v15M14.5 24.5l5.5-2.5 5.5 2.5" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="1.2"/>`,
      'mission-control': `<ellipse cx="20" cy="20" rx="12.5" ry="5.2" transform="rotate(-24 20 20)" fill="none" stroke="url(#${u}_metal)" stroke-width="1.8"/><circle cx="20" cy="20" r="5" fill="url(#${u}_metal)"/><circle cx="18.4" cy="18.4" r="1.4" fill="#FFFFFF" fill-opacity="0.75"/><circle cx="29.5" cy="15.8" r="1.8" fill="#FFFFFF"/>`,
      'spider-man': `<circle cx="20" cy="20" r="10" fill="#14090B" stroke="url(#${u}_metal)" stroke-width="1.5"/><path d="M20 10v20M10 20h20M13 13l14 14M27 13L13 27" stroke="rgba(255,255,255,0.42)" stroke-width="1"/><ellipse cx="20" cy="20.5" rx="3.4" ry="4.4" fill="url(#${u}_metal)"/><circle cx="20" cy="15.2" r="1.8" fill="#FFFFFF"/>`,
      'crimson-alloy': `<circle cx="20" cy="20" r="10.2" fill="none" stroke="url(#${u}_metal)" stroke-width="1.6" stroke-dasharray="5 2.4"/><polygon points="20,12 28,25.5 12,25.5" fill="${c2}" fill-opacity="0.26" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="21" r="2.6" fill="#FFFFFF"/>`,
      'crimson-tactical': `<circle cx="20" cy="20" r="9.5" fill="none" stroke="url(#${u}_metal)" stroke-width="1.7"/><circle cx="20" cy="20" r="4.8" fill="${c1}" fill-opacity="0.20" stroke="#FFFFFF" stroke-width="1.1"/><path d="M20 7.5v5.2M20 27.3v5.2M7.5 20h5.2M27.3 20h5.2" stroke="url(#${u}_metal)" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="20" r="1.8" fill="${c1}"/>`,
      'noir-kevlar': `<path d="M20 8.5l9.5 4.2v7.2c0 5.5-4 9.5-9.5 11.4-5.5-1.9-9.5-5.9-9.5-11.4v-7.2z" fill="url(#${u}_metal)" fill-opacity="0.18" stroke="url(#${u}_metal)" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 11v17M13.5 16.5l6.5 3 6.5-3" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="1.3"/>`,
      'velvet-coin': `<circle cx="20" cy="20" r="10.2" fill="${c2}" fill-opacity="0.34" stroke="url(#${u}_metal)" stroke-width="2"/><circle cx="20" cy="20" r="6.8" fill="none" stroke="${c1}" stroke-width="1" stroke-dasharray="2.5 2"/><polygon points="20,14.5 24.5,20 20,25.5 15.5,20" fill="url(#${u}_metal)"/>`,
      'liquid-obsidian': `<path d="M20 9c5.8 6.8 8.5 10.6 8.5 14.2a8.5 8.5 0 1 1-17 0C11.5 19.6 14.2 15.8 20 9z" fill="url(#${u}_metal)" fill-opacity="0.22" stroke="url(#${u}_metal)" stroke-width="1.8"/><path d="M16.5 22.8a3.8 3.8 0 0 0 3.5 3.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>`,
      'swiss-horology': `<circle cx="20" cy="20" r="10.4" fill="#0A0908" stroke="url(#${u}_metal)" stroke-width="1.9"/><circle cx="20" cy="20" r="6.5" fill="none" stroke="${c1}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="1.6 2.5"/><path d="M20 20V13.2M20 20l4.6 2.8" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="20" r="1.9" fill="${c1}"/>`,
      'rangefinder-brass': `<circle cx="20" cy="20" r="10.2" fill="#0A0A0D" stroke="url(#${u}_metal)" stroke-width="1.9"/><circle cx="20" cy="20" r="5.6" fill="url(#${u}_metal)" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="1.2"/><circle cx="27.2" cy="12.8" r="2.2" fill="${c2}"/><circle cx="18.2" cy="18.2" r="1.4" fill="#FFFFFF" fill-opacity="0.8"/>`,
      'nixie-lab': `<rect x="13" y="9.5" width="14" height="20.5" rx="7" fill="${c1}" fill-opacity="0.18" stroke="url(#${u}_metal)" stroke-width="1.7"/><path d="M17.2 24.5l5.6-9.5M17.2 15h5.6" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/><path d="M15.5 30h9" stroke="${c2}" stroke-width="2" stroke-linecap="round"/>`,
      'titanium-studio': `<rect x="10.5" y="10.5" width="19" height="19" rx="4.5" fill="url(#${u}_metal)" fill-opacity="0.14" stroke="url(#${u}_metal)" stroke-width="1.7"/><circle cx="16.5" cy="16.5" r="2.4" fill="${c2}"/><circle cx="23.5" cy="23.5" r="2.4" fill="#FFFFFF"/><path d="M15 23.5h4.2M20.8 16.5H25" stroke="rgba(255,255,255,0.65)" stroke-width="1.5" stroke-linecap="round"/>`,
      'event-horizon': `<circle cx="20" cy="20" r="5.4" fill="#000000" stroke="#FFFFFF" stroke-width="1.4"/><ellipse cx="20" cy="20" rx="12.8" ry="4.4" transform="rotate(-14 20 20)" fill="none" stroke="url(#${u}_metal)" stroke-width="2.1"/>`,
      'damascus-forge': `<path d="M11 26.5c4-4 6-12 9-16.5 3 4.5 5 12.5 9 16.5-4.5 2.5-13.5 2.5-18 0z" fill="url(#${u}_metal)" fill-opacity="0.24" stroke="url(#${u}_metal)" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 23c3-2 9-2 12 0M16 19.5c2-1.4 6-1.4 8 0" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="1.2" stroke-linecap="round"/>`,
      'obsidian-iron': `<polygon points="20,8.5 30,14.2 30,25.8 20,31.5 10,25.8 10,14.2" fill="url(#${u}_metal)" fill-opacity="0.18" stroke="url(#${u}_metal)" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 13.5v13M14.5 17l5.5 3 5.5-3" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      'amber-dune': `<circle cx="20" cy="16.5" r="5.2" fill="url(#${u}_metal)"/><path d="M8.5 27c4.5-4.2 9.5-5.5 14-3.2 2.8 1.4 5.5 2.4 9 1.6V29a2 2 0 0 1-2 2h-19a2 2 0 0 1-2-2z" fill="${c2}" fill-opacity="0.55" stroke="url(#${u}_metal)" stroke-width="1.4"/>`,
      'kyoto-bamboo': `<circle cx="20" cy="20" r="9.8" fill="none" stroke="url(#${u}_metal)" stroke-width="1.8" stroke-dasharray="48 12" stroke-linecap="round"/><path d="M17.5 27V13.5M22.5 26.5V15.5M17.5 19l-4-2M22.5 18.5l4-2" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="1.5" stroke-linecap="round"/>`,
      'abyssal-monarch': `<polygon points="20,8.5 28.5,20 20,31.5 11.5,20" fill="url(#${u}_metal)" fill-opacity="0.24" stroke="url(#${u}_metal)" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,14 24.5,20 20,26 15.5,20" fill="#FFFFFF" fill-opacity="0.88"/>`
    };

    const g = art[th.id] || art.none;
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" style="display:block;flex-shrink:0;" aria-hidden="true">${defs}${chassis}${g}</svg>`;
  }

  function renderSymbol(kind = 'fitness', id, size = 18) {
    const th = getTheme(id);
    const c = th.dot || '#C8B48E';
    if (kind === 'fitness') {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="7" width="3" height="10" rx="1" fill="${c}" fill-opacity="0.28"/><rect x="16.5" y="7" width="3" height="10" rx="1" fill="${c}" fill-opacity="0.28"/><path d="M2.5 9.5v5M21.5 9.5v5M7.5 12h9"/></svg>`;
    }
    return renderCrest(th.id, size);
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
    const u = `nxg_${++svgSeq}`;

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
    renderCrest, renderSymbol, renderGauge, renderBar, renderCardProps, renderBlueprint
  };
})();
