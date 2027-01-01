/**
 * Focusflow/js/themes.js — Nexora V10.16 20-World Engine
 * • All 21 World emblems are 100% self-contained 3D hardware SVGs (zero PNG uploads needed)
 * • Includes renderWorldWidgetBg(id) to render each theme's Android widget backdrop in 20 Worlds cards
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
    { id: 'none', name: 'Palette Pure', sub: 'Obsidian glass & champagne prism', bg: '#08090C', dot: '#C8B48E', sec: '#4D9E81', toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'RECOVERY', focusBtn: 'Start Focus', sleepTag: 'READINESS', emptyTitle: 'Clean slate.' },
    { id: 'f1-pitwall', name: 'Apex Pit Wall', sub: 'Carbon aero, kerb lines & race telemetry', bg: '#08090C', dot: '#D93838', sec: '#D4B44C', toast: 'PIT WALL', focus: 'QUALIFYING LAP', rest: 'PIT STOP', focusBtn: 'Lights Out', sleepTag: 'RACE FIT', emptyTitle: 'Track clear.', ...base('f1-pitwall') },
    { id: 'porsche-gt', name: 'Porsche GT', sub: 'Alcantara cockpit & Weissach chrono', bg: '#090B09', dot: '#93C442', sec: '#C84040', toast: 'WEISSACH', focus: 'TRACK PACE', rest: 'COOL DOWN', focusBtn: 'Launch Control', sleepTag: 'DRIVER READY', emptyTitle: 'Pit lane ready.', ...base('porsche-gt') },
    { id: 'f22-stealth', name: 'F-22 Stealth', sub: 'Hex radar mesh & avionics HUD', bg: '#070B0A', dot: '#39AD85', sec: '#D4A13B', toast: 'RAPTOR HUD', focus: 'INTERCEPT', rest: 'LOITER', focusBtn: 'Engage Sortie', sleepTag: 'FLIGHT READY', emptyTitle: 'Airspace clear.', ...base('f22-stealth') },
    { id: 'mission-control', name: 'Mission Control', sub: 'Orbital telemetry & low-earth trajectory', bg: '#060A10', dot: '#5BA9E6', sec: '#CBD5E1', toast: 'ORBITAL', focus: 'BURN PHASE', rest: 'COAST', focusBtn: 'Initiate Burn', sleepTag: 'CREW STATUS', emptyTitle: 'All systems nominal.', ...base('mission-control') },
    { id: 'spider-man', name: 'Spider-Man', sub: 'Mask weave, crimson accents & city dusk', bg: '#09070A', dot: '#C43B3B', sec: '#5B8DB8', toast: 'WEB NET', focus: 'PATROL MODE', rest: 'PERCH', focusBtn: 'Swing In', sleepTag: 'SENSE READY', emptyTitle: 'City quiet.', ...base('spider-man') },
    { id: 'crimson-alloy', name: 'Stark Alloy', sub: 'Machined titanium-gold & arc telemetry', bg: '#0B0808', dot: '#D4A64A', sec: '#5BA9E6', toast: 'MARK OS', focus: 'ARC OUTPUT', rest: 'RECHARGE', focusBtn: 'Power Core', sleepTag: 'DIAGNOSTICS', emptyTitle: 'Workshop clear.', ...base('crimson-alloy') },
    { id: 'crimson-tactical', name: 'Crimson Tactical', sub: 'Ballistic slate & precision reticle', bg: '#090708', dot: '#B83232', sec: '#C7C7CC', toast: 'TACTICAL', focus: 'LOCKED IN', rest: 'STAND DOWN', focusBtn: 'Deploy', sleepTag: 'COMBAT READY', emptyTitle: 'Sector clear.', ...base('crimson-tactical') },
    { id: 'noir-kevlar', name: 'Noir Kevlar', sub: 'Matte weave & shadowed Gotham steel', bg: '#08090B', dot: '#B8C0CA', sec: '#C48231', toast: 'NOIR OPS', focus: 'NIGHT WATCH', rest: 'SAFEHOUSE', focusBtn: 'Go Dark', sleepTag: 'STAMINA', emptyTitle: 'Streets quiet.', ...base('noir-kevlar') },
    { id: 'velvet-coin', name: 'Velvet Coin', sub: 'Continental gold & burgundy medallion', bg: '#0B0809', dot: '#C8B48E', sec: '#8F223B', toast: 'CONTINENTAL', focus: 'CONTRACT', rest: 'SANCTUARY', focusBtn: 'Begin', sleepTag: 'POISE', emptyTitle: 'Ledger clear.', ...base('velvet-coin') },
    { id: 'liquid-obsidian', name: 'Liquid Obsidian', sub: 'Monolith glass & brushed mercury', bg: '#060709', dot: '#E4E4E7', sec: '#8A94A3', toast: 'OBSIDIAN', focus: 'FLOW STATE', rest: 'STILLNESS', focusBtn: 'Enter Flow', sleepTag: 'CLARITY', emptyTitle: 'Pure focus.', ...base('liquid-obsidian') },
    { id: 'swiss-horology', name: 'Swiss Horology', sub: 'Tourbillon brass & sapphire crystal', bg: '#090807', dot: '#D4B48C', sec: '#9898A0', toast: 'CHRONO', focus: 'CALIBRE RUN', rest: 'RESERVE', focusBtn: 'Start Chrono', sleepTag: 'POWER RESERVE', emptyTitle: 'Dial clear.', ...base('swiss-horology') },
    { id: 'rangefinder-brass', name: 'Rangefinder Brass', sub: 'Vintage optics & crimson shutter dot', bg: '#0A0909', dot: '#DCDCE0', sec: '#C43232', toast: 'OPTICS', focus: 'EXPOSURE', rest: 'DARKROOM', focusBtn: 'Open Shutter', sleepTag: 'SHARPNESS', emptyTitle: 'Frame clear.', ...base('rangefinder-brass') },
    { id: 'nixie-lab', name: 'Nixie Lab', sub: 'Warm cathode glow & analog meters', bg: '#0B0806', dot: '#CC7226', sec: '#D4A13B', toast: 'NIXIE LAB', focus: 'WARM SIGNAL', rest: 'IDLE TUBE', focusBtn: 'Ignite Tubes', sleepTag: 'VOLTAGE', emptyTitle: 'Bench clear.', ...base('nixie-lab') },
    { id: 'titanium-studio', name: 'Titanium Studio', sub: 'Dieter Rams precision & bead-blasted alloy', bg: '#08090B', dot: '#E8E8EC', sec: '#4C84D4', toast: 'STUDIO', focus: 'DEEP WORK', rest: 'PAUSE', focusBtn: 'Start Timer', sleepTag: 'BASELINE', emptyTitle: 'Desk clear.', ...base('titanium-studio') },
    { id: 'event-horizon', name: 'Event Horizon', sub: 'Accretion gold & deep-space gravity', bg: '#060609', dot: '#D49547', sec: '#8A94A3', toast: 'HORIZON', focus: 'SINGULARITY', rest: 'DRIFT', focusBtn: 'Cross Horizon', sleepTag: 'TIME DILATION', emptyTitle: 'Void calm.', ...base('event-horizon') },
    { id: 'damascus-forge', name: 'Damascus Forge', sub: 'Folded carbon steel & ember glow', bg: '#0A0706', dot: '#C85B26', sec: '#9898A0', toast: 'FORGE', focus: 'TEMPERING', rest: 'QUENCH', focusBtn: 'Strike Iron', sleepTag: 'FORGE HEAT', emptyTitle: 'Anvil ready.', ...base('damascus-forge') },
    { id: 'obsidian-iron', name: 'Obsidian Iron', sub: 'Heavy matte iron & crimson-ice inlay', bg: '#08080A', dot: '#B83232', sec: '#7FAAD4', toast: 'IRON WORKS', focus: 'HEAVY SET', rest: 'RESET', focusBtn: 'Lock In', sleepTag: 'RECOVERY', emptyTitle: 'Ready to lift.', ...base('obsidian-iron') },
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
        ${renderCrest(th.id, 54)}
        <span style="font-family:var(--font-mono);font-size:0.68rem;font-weight:800;letter-spacing:0.14em;color:var(--accent-primary);">${th.toast}</span>
      </div>`;
    stage.classList.remove('hidden');
    playThemeSfx('check');
    setTimeout(() => {
      stage.classList.add('hidden');
      onDone?.();
    }, motion === 'calm' ? 480 : 760);
  }

  /* -------------------- Widget-Matched 20 Worlds Card Backdrops -------------------- */
  function renderWorldWidgetBg(id = 'none') {
    const th = getTheme(id);
    const a = th.dot;
    const s = th.sec;
    let fx = '';

    switch (th.id) {
      case 'f1-pitwall':
        fx = `
          <defs><pattern id="wbg_f1_${th.id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="12" stroke="rgba(255,255,255,0.07)" stroke-width="2"/></pattern></defs>
          <rect width="320" height="96" fill="url(#wbg_f1_${th.id})"/>
          <rect x="14" y="6" width="150" height="3.5" rx="1.8" fill="${a}" opacity="0.92"/>
          <g opacity="0.86">${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 20}" y="91" width="20" height="5" fill="${i % 2 === 0 ? a : '#FFFFFF'}"/>`).join('')}</g>
          <g opacity="0.38">${[0, 1].map((r) => [0, 1, 2, 3, 4].map((c) => ((r + c) % 2 === 0 ? `<rect x="${274 + c * 7}" y="${8 + r * 7}" width="7" height="7" fill="#FFF"/>` : '')).join('')).join('')}</g>`;
        break;
      case 'porsche-gt':
        fx = `
          <rect x="14" y="6" width="292" height="3.5" rx="2" fill="${a}" opacity="0.88"/>
          <rect x="234" y="0" width="5" height="96" fill="${s}" opacity="0.62"/>`;
        break;
      case 'f22-stealth':
      case 'noir-kevlar':
        fx = `
          <circle cx="272" cy="52" r="42" fill="none" stroke="${a}" stroke-opacity="0.36" stroke-width="1.2" stroke-dasharray="5 5"/>
          <circle cx="272" cy="52" r="24" fill="none" stroke="${a}" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="5 5"/>`;
        break;
      case 'mission-control':
      case 'event-horizon':
        fx = `<ellipse cx="255" cy="72" rx="108" ry="42" fill="none" stroke="${a}" stroke-opacity="0.48" stroke-width="2.1"/>`;
        break;
      case 'spider-man':
        fx = `
          <g stroke="rgba(226,232,240,0.36)" stroke-width="1.1" fill="none">
            <path d="M320 0L245 0M320 0L250 32M320 0L268 58M320 0L294 74M320 0L320 82"/>
            <path d="M294 0Q296 22 320 26M270 0Q276 38 320 48M248 0Q260 54 320 72"/>
          </g>
          <circle cx="282" cy="36" r="1.9" fill="#FFFFFF" fill-opacity="0.82"/>`;
        break;
      case 'crimson-alloy':
        fx = `
          <path d="M12 22V10h14M308 74v12h-14" fill="none" stroke="${s}" stroke-opacity="0.58" stroke-width="2"/>
          <circle cx="305" cy="14" r="3" fill="${a}" fill-opacity="0.80"/>
          <circle cx="15" cy="82" r="3" fill="${a}" fill-opacity="0.80"/>`;
        break;
      case 'crimson-tactical':
        fx = `
          <polygon points="256,0 274,0 320,46 320,28" fill="${a}" fill-opacity="0.74"/>
          <line x1="248" y1="0" x2="320" y2="72" stroke="rgba(228,228,231,0.34)" stroke-width="1.6"/>`;
        break;
      case 'velvet-coin':
      case 'swiss-horology':
        fx = `
          <g stroke="rgba(255,255,255,0.06)" stroke-width="3">${Array.from({ length: 18 }, (_, i) => `<line x1="${i * 18}" y1="0" x2="${i * 18}" y2="96"/>`).join('')}</g>
          <rect x="7" y="7" width="306" height="82" rx="12" fill="none" stroke="${a}" stroke-opacity="0.44" stroke-width="1.2"/>
          ${th.id === 'velvet-coin' ? `<circle cx="298" cy="20" r="8" fill="#9F1239" stroke="${a}" stroke-width="1.2"/>` : ''}`;
        break;
      case 'rangefinder-brass':
        fx = `
          <circle cx="272" cy="50" r="36" fill="none" stroke="${a}" stroke-opacity="0.24" stroke-width="1.2"/>
          <circle cx="272" cy="50" r="21" fill="none" stroke="${a}" stroke-opacity="0.24" stroke-width="1.2"/>
          <circle cx="302" cy="16" r="4.2" fill="${s}" fill-opacity="0.90"/>`;
        break;
      case 'nixie-lab':
        fx = `
          <radialGradient id="wbg_nx_${th.id}" cx="85%" cy="48%" r="45%"><stop offset="0%" stop-color="${a}" stop-opacity="0.30"/><stop offset="100%" stop-color="${a}" stop-opacity="0"/></radialGradient>
          <rect width="320" height="96" fill="url(#wbg_nx_${th.id})"/>
          <g stroke="${a}" stroke-opacity="0.24" stroke-width="1"><line x1="0" y1="26" x2="320" y2="26"/><line x1="0" y1="50" x2="320" y2="50"/><line x1="0" y1="74" x2="320" y2="74"/></g>`;
        break;
      case 'titanium-studio':
        fx = `
          <g stroke="rgba(255,255,255,0.065)" stroke-width="1">${Array.from({ length: 16 }, (_, i) => `<line x1="0" y1="${i * 6}" x2="320" y2="${i * 6}"/>`).join('')}</g>
          <rect x="0" y="0" width="320" height="2.5" fill="${s}" fill-opacity="0.68"/>`;
        break;
      case 'liquid-obsidian':
        fx = `<path d="M160 0C220 34 140 66 264 96" fill="none" stroke="rgba(244,244,245,0.24)" stroke-width="2.4"/>`;
        break;
      case 'damascus-forge':
      case 'obsidian-iron':
        fx = `
          <polyline points="200,0 242,44 218,96" fill="none" stroke="${a}" stroke-opacity="0.36" stroke-width="1.8"/>
          <line x1="274" y1="0" x2="242" y2="44" stroke="${s}" stroke-opacity="0.30" stroke-width="1.6"/>`;
        break;
      case 'amber-dune':
        fx = `<path d="M0 80Q120 56 236 76T320 68L320 96L0 96Z" fill="${a}" fill-opacity="0.20"/>`;
        break;
      case 'kyoto-bamboo':
        fx = `
          <line x1="276" y1="0" x2="276" y2="96" stroke="${a}" stroke-opacity="0.30" stroke-width="3"/>
          <line x1="294" y1="0" x2="294" y2="96" stroke="${a}" stroke-opacity="0.30" stroke-width="3"/>
          <line x1="268" y1="34" x2="302" y2="34" stroke="${s}" stroke-opacity="0.36" stroke-width="1.4"/>
          <line x1="268" y1="66" x2="302" y2="66" stroke="${s}" stroke-opacity="0.36" stroke-width="1.4"/>`;
        break;
      case 'abyssal-monarch':
        fx = `
          <rect x="8" y="8" width="304" height="80" rx="6" fill="none" stroke="${a}" stroke-opacity="0.30" stroke-width="1.2"/>
          <polygon points="296,12 308,24 296,36 284,24" fill="none" stroke="${s}" stroke-opacity="0.62" stroke-width="1.8"/>`;
        break;
      default:
        fx = `
          <linearGradient id="wbg_pure_${th.id}" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.11"/><stop offset="55%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
          <rect width="320" height="96" fill="url(#wbg_pure_${th.id})"/>`;
        break;
    }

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
        ${fx}
      </svg>
      ${th.briefing || th.wallpaper ? `<div class="nx-theme-showcase-bg" style="background-image:url('${th.briefing || th.wallpaper}');"></div>` : ''}
      <div class="nx-theme-showcase-scrim"></div>`;
  }

  /* -------------------- 21 Self-Contained 3D Hardware SVG Emblems -------------------- */
  function renderCrest(id = 'none', size = 44) {
    window.FF?.Icons?.ensureSharedDefs?.();
    const th = getTheme(id);
    const tile = `
      <rect x="1.2" y="1.2" width="45.6" height="45.6" rx="12" fill="url(#nxg-rim)"/>
      <rect x="3" y="3" width="42" height="42" rx="10.4" fill="url(#nxg-plate)"/>
      <path d="M5 13A8 8 0 0 1 13 5h22a8 8 0 0 1 8 8v5c-9 3.6-29 3.6-38 0z" fill="url(#nxg-sheen)"/>`;

    const art = {
      'none': `
        <polygon points="24,8 39,24 24,40 9,24" fill="#181A20" stroke="url(#nxg-gold)" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="24,8 31.5,24 24,40 16.5,24" fill="url(#nxg-gold)" fill-opacity="0.22"/>
        <polygon points="24,14 32.5,24 24,34 15.5,24" fill="url(#nxg-emerald)" stroke="#D8F9E8" stroke-width="0.9"/>
        <polygon points="24,14 32.5,24 24,24" fill="#FFFFFF" fill-opacity="0.34"/>
        <polygon points="24,24 32.5,24 24,34" fill="#0B2E22" fill-opacity="0.55"/>`,

      'f1-pitwall': `
        <circle cx="24" cy="24" r="15.8" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2"/>
        <circle cx="24" cy="24" r="13.2" fill="url(#nxg-carbon)"/>
        <path d="M13 31a13.2 13.2 0 1 1 22 0" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="2" stroke-dasharray="1.3 1.9"/>
        <path d="M24 12.2a11.8 11.8 0 0 1 10.6 17" fill="none" stroke="#F97316" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M34.2 20a11.8 11.8 0 0 1 .4 9.2" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>
        <path d="M24 24l8.8-8.8" stroke="#F8FAFC" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3" fill="url(#nxg-steel)" stroke="#090A0E" stroke-width="0.9"/>`,

      'porsche-gt': `
        <rect x="21.5" y="6.8" width="5" height="2.4" rx="1" fill="url(#nxg-steel)"/>
        <circle cx="24" cy="24.5" r="15" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.8"/>
        <circle cx="24" cy="24.5" r="13" fill="none" stroke="#84CC16" stroke-width="2"/>
        <circle cx="24" cy="24.5" r="11.2" fill="#181B22"/>
        <circle cx="24" cy="24.5" r="9.6" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-dasharray="1 4"/>
        <path d="M24 24.5V15.2" stroke="#EF4444" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="24" cy="24.5" r="2.3" fill="url(#nxg-crimson)" stroke="#FFFFFF" stroke-width="0.6"/>`,

      'f22-stealth': `
        <polygon points="24,8.5 36.8,33.8 24,29.5 11.2,33.8" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="24,8.5 36.8,33.8 24,29.5" fill="#0B0E14" fill-opacity="0.58"/>
        <polygon points="24,14.5 29.5,27 24,33.5 18.5,27" fill="#334155" stroke="#94A3B8" stroke-width="0.8"/>
        <path d="M20 28.5l4 2.5 4-2.5M17.5 23.2l2.6 1.8M30.5 23.2l-2.6 1.8" fill="none" stroke="#34D399" stroke-width="1.7" stroke-linecap="round"/>`,

      'mission-control': `
        <circle cx="24" cy="24" r="9.8" fill="url(#nxg-orb-steel)"/>
        <ellipse cx="24" cy="24" rx="16.8" ry="6.2" transform="rotate(-28 24 24)" fill="none" stroke="url(#nxg-cyan)" stroke-width="2.1"/>
        <ellipse cx="24" cy="24" rx="16.8" ry="6.2" transform="rotate(-28 24 24)" fill="none" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="0.7"/>
        <circle cx="31.8" cy="25.5" r="2.8" fill="url(#nxg-orb-steel)" stroke="#BAE6FD" stroke-width="0.8"/>`,

      'spider-man': `
        <circle cx="24" cy="24" r="15.5" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.8"/>
        <circle cx="24" cy="24" r="12.5" fill="#0E1016" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
        <path d="M24 11.5v25M11.5 24h25M15 15l18 18M33 15L15 33M18.8 12.6l10.4 22.8M29.2 12.6L18.8 35.4" stroke="rgba(203,213,225,0.48)" stroke-width="0.85"/>
        <polygon points="24,17.8 29.5,21 29.5,27 24,30.2 18.5,27 18.5,21" fill="url(#nxg-crimson)" stroke="#FCA5A5" stroke-width="1"/>
        <polygon points="24,17.8 29.5,21 24,24 18.5,21" fill="#F87171" fill-opacity="0.65"/>`,

      'crimson-alloy': `
        <circle cx="24" cy="24" r="15" fill="#181512" stroke="url(#nxg-gold)" stroke-width="3.8"/>
        <circle cx="24" cy="24" r="11" fill="#0B1522" stroke="url(#nxg-cyan)" stroke-width="1.4"/>
        <path d="M24 7.8v4.2M24 36v4.2M7.8 24h4.2M36 24h4.2" stroke="#181512" stroke-width="2.1"/>
        <polygon points="24,33.8 32.8,18.2 15.2,18.2" fill="url(#nxg-cyan)" fill-opacity="0.48" stroke="#E0F2FE" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="24,29.5 29,20.5 19,20.5" fill="#E0F2FE"/>`,

      'crimson-tactical': `
        <circle cx="24" cy="24" r="15.4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="2.1"/>
        <circle cx="24" cy="24" r="10.2" fill="none" stroke="rgba(226,232,240,0.45)" stroke-width="1"/>
        <circle cx="24" cy="24" r="5.5" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="0.9"/>
        <path d="M24 9v10M24 29v10M9 24h10M29 24h10" stroke="#E2E8F0" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3.4" fill="#DC2626" fill-opacity="0.4"/>
        <circle cx="24" cy="24" r="1.7" fill="#EF4444"/>`,

      'noir-kevlar': `
        <path d="M24 9.2L36.8 14.4v9.8c0 7.7-5.3 12.8-12.8 15.4-7.5-2.6-12.8-7.7-12.8-15.4v-9.8z" fill="url(#nxg-carbon)" stroke="url(#nxg-steel)" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M24 10v29" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        <path d="M14.2 24.5l4.4 3.2v6.2M33.8 24.5l-4.4 3.2v6.2" fill="none" stroke="url(#nxg-amber)" stroke-width="1.8" stroke-linecap="round"/>`,

      'velvet-coin': `
        <circle cx="24" cy="24" r="15.4" fill="#5A1422" stroke="url(#nxg-gold)" stroke-width="2.6"/>
        <circle cx="24" cy="24" r="11.2" fill="#2A0F15" stroke="url(#nxg-gold)" stroke-width="1.1"/>
        <polygon points="24,13.5 32.5,24 24,34.5 15.5,24" fill="url(#nxg-gold)" stroke="#FFFBEB" stroke-width="0.9"/>
        <polygon points="24,17.5 28.5,24 24,30.5 19.5,24" fill="#7C5E2A" stroke="#F7EBD2" stroke-width="0.8"/>`,

      'liquid-obsidian': `
        <path d="M24 9.2c6.6 9.4 10.6 14.4 10.6 19.2a10.6 10.6 0 1 1-21.2 0c0-4.8 4-9.8 10.6-19.2z" fill="url(#nxg-drop)" stroke="#CBD5E1" stroke-width="1.2"/>
        <path d="M18.2 29.2a6.4 6.4 0 0 0 5.5 6.4" fill="none" stroke="#FFFFFF" stroke-opacity="0.78" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="20.2" cy="22.8" rx="1.6" ry="3.2" transform="rotate(-14 20.2 22.8)" fill="#FFFFFF" fill-opacity="0.52"/>`,

      'swiss-horology': `
        <circle cx="24" cy="24" r="15.4" fill="#181614" stroke="url(#nxg-gold)" stroke-width="2.3"/>
        <circle cx="24" cy="24" r="12.2" fill="#0F0E0D" stroke="rgba(245,230,200,0.45)" stroke-width="0.9" stroke-dasharray="1.2 3.2"/>
        <circle cx="28" cy="20" r="4.6" fill="none" stroke="url(#nxg-gold)" stroke-width="1.8" stroke-dasharray="2.2 1.2"/>
        <circle cx="20.2" cy="27.5" r="4.2" fill="none" stroke="url(#nxg-steel)" stroke-width="1.6" stroke-dasharray="2 1.2"/>
        <path d="M24 24l7.6-6.5M24 24l-5.6-3.2" stroke="#F8FAFC" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="2.1" fill="url(#nxg-gold)" stroke="#FFFFFF" stroke-width="0.6"/>`,

      'rangefinder-brass': `
        <circle cx="24" cy="24" r="14.6" fill="#111318" stroke="url(#nxg-steel)" stroke-width="2.1"/>
        <circle cx="24" cy="24" r="11" fill="#0A0D12" stroke="#475569" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="8.2" fill="url(#nxg-lens)" stroke="#94A3B8" stroke-width="1"/>
        <circle cx="24" cy="24" r="3.4" fill="#05070A" stroke="#64748B" stroke-width="0.8"/>
        <circle cx="36.2" cy="11.8" r="2.3" fill="url(#nxg-crimson)" stroke="#FCA5A5" stroke-width="0.6"/>`,

      'nixie-lab': `
        <rect x="16" y="10" width="16" height="24" rx="8" fill="#1C1410" stroke="url(#nxg-steel)" stroke-width="1.4"/>
        <rect x="14.2" y="32.5" width="19.6" height="5.8" rx="2" fill="url(#nxg-steel)"/>
        <path d="M20.5 16h7M20.5 19.5h7M20.5 23h7M20.5 26.5h7" stroke="#FB923C" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M20.5 16h7M20.5 19.5h7M20.5 23h7M20.5 26.5h7" stroke="#FEF3C7" stroke-width="0.85" stroke-linecap="round"/>
        <rect x="18" y="12.5" width="2.2" height="16" rx="1.1" fill="#FFFFFF" fill-opacity="0.24"/>`,

      'titanium-studio': `
        <rect x="10.2" y="10.2" width="27.6" height="27.6" rx="6.6" fill="url(#nxg-steel)" stroke="#F8FAFC" stroke-width="0.9"/>
        <path d="M15.5 15v18M19.5 15v18M24 23v10M28.5 15v18M32.5 15v18" stroke="#334155" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.7"/>
        <circle cx="21.5" cy="18" r="2.3" fill="#2563EB" stroke="#93C5FD" stroke-width="0.7"/>
        <circle cx="26.5" cy="18" r="2.3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="0.7"/>`,

      'event-horizon': `
        <ellipse cx="24" cy="24" rx="17.2" ry="5.2" transform="rotate(-18 24 24)" fill="none" stroke="url(#nxg-amber)" stroke-width="3"/>
        <ellipse cx="24" cy="24" rx="17.2" ry="5.2" transform="rotate(-18 24 24)" fill="none" stroke="#FEF3C7" stroke-width="1"/>
        <circle cx="24" cy="24" r="9.2" fill="#040507" stroke="#334155" stroke-width="0.9"/>
        <path d="M10.5 29.2c4.5 2 14.5-1.4 25-6.6" fill="none" stroke="#FDE68A" stroke-width="2.1" stroke-linecap="round"/>`,

      'damascus-forge': `
        <path d="M9.2 31.8c5-7 10.5-13.5 16.5-14 4-.3 6 1.8 6.5 4.2-4-1-8 2-12 7.5-3.2 4.4-6.5 7-11 7.3z" fill="url(#nxg-steel)"/>
        <path d="M9.2 36.4c6-1.5 10.5-5.5 14.5-9.5 4-4 8-5.5 14.8-3.2v4.8c-5.5-2-9.2-.2-13 3.4-4 3.8-8.5 6.8-16.3 7.5z" fill="#475569" stroke="#CBD5E1" stroke-width="0.8"/>
        <path d="M12 33.8c5.5-1.6 10-5.4 13.5-8.8 3.2-3.2 7-4.5 12-3" fill="none" stroke="#F97316" stroke-width="1.8" stroke-linecap="round"/>`,

      'obsidian-iron': `
        <polygon points="24,8.8 36.8,16.2 36.8,31.8 24,39.2 11.2,31.8 11.2,16.2" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="24,15 31.5,19.4 31.5,28.6 24,33 16.5,28.6 16.5,19.4" fill="#101218" stroke="#475569" stroke-width="1"/>
        <path d="M16.8 19.6v8.8M17.2 29l5.8 3.2" stroke="url(#nxg-cyan)" stroke-width="2" stroke-linecap="round"/>
        <path d="M31.2 19.6v8.8M30.8 19l-5.8-3.2" stroke="url(#nxg-crimson)" stroke-width="2" stroke-linecap="round"/>`,

      'amber-dune': `
        <circle cx="24" cy="17.2" r="6.2" fill="url(#nxg-gold)" stroke="#FEF3C7" stroke-width="0.8"/>
        <path d="M7.5 34.5c5.5-5.5 10.5-7.8 16-4.5 5 3 10.5 1 17-3v9.5a4 4 0 0 1-4 4h-25a4 4 0 0 1-4-4z" fill="url(#nxg-amber)" fill-opacity="0.62" stroke="url(#nxg-gold)" stroke-width="1.2"/>
        <path d="M7.5 31.5c5.5-4.8 11-5.8 17-2.2 4.8 2.8 9.8 1.5 16-2" fill="none" stroke="#F7EBD2" stroke-width="1.3" stroke-linecap="round"/>`,

      'kyoto-bamboo': `
        <circle cx="24" cy="24" r="14.2" fill="none" stroke="url(#nxg-emerald)" stroke-width="3.6"/>
        <circle cx="24" cy="24" r="15.8" fill="none" stroke="url(#nxg-gold)" stroke-width="0.9"/>
        <circle cx="24" cy="24" r="12.5" fill="none" stroke="url(#nxg-gold)" stroke-width="0.9"/>
        <path d="M21 12l1.6 24M27 12l-1.6 24" stroke="url(#nxg-gold)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19.8 20.5h3.2M20.4 27.5h3.2M25 20.5h3.2M24.4 27.5h3.2" stroke="#FEF3C7" stroke-width="1.1" stroke-linecap="round"/>`,

      'abyssal-monarch': `
        <polygon points="24,8 35.8,24 24,40 12.2,24" fill="#181526" stroke="url(#nxg-violet)" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,14.2 30.4,24 24,33.8 17.6,24" fill="url(#nxg-cyan)" stroke="#E0F2FE" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="24,14.2 30.4,24 24,24" fill="#FFFFFF" fill-opacity="0.45"/>
        <polygon points="24,24 30.4,24 24,33.8" fill="#0369A1" fill-opacity="0.72"/>`
    };

    return `<svg class="nx-hw-svg" viewBox="0 0 48 48" width="${size}" height="${size}" style="width:${size}px;height:${size}px;display:block;flex-shrink:0;" aria-hidden="true">${tile}${art[th.id] || art.none}</svg>`;
  }

  function renderSymbol(kind = 'fitness', id, size = 28) {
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
    renderWorldWidgetBg
  };
})();
