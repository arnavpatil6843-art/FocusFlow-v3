/**
 * Focusflow/js/app.js — Nexora V10.3 Flagship Application Engine
 * • Dual Stealth (5-Touch-Swipe Header + #vault in Search)
 * • 20-Theme Showcase Cards • Sleep Tracker • Readiness AI • Habit Chains
 * • Quick Hub Brain-Dump • Screen-Time Budgets • Theme Ranks & Boss Battles
 * • Style Studio 5D (Profile, Lookbook CPW, Outfits, On-Demand Buy Links)
 * • Offline OCR Scanner & PDF Reader • Encrypted .nexora ZIP Backup
 */
 (function () {
  'use strict';

  const { Storage, Utils, Icons, Media, Backup } = window.FF;
  const { uid, todayStr, addDays, formatDateDisplay, formatTime12h, parseTimeToMins, escapeHtml, hashPin, haptic, playTone, showToast, openModal, closeModal } = Utils;
  const T = () => window.NexoraThemes || {
    getMeta: () => ({ toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'BREAK', emptyTitle: 'All clear.' }),
    getTheme: () => ({}), getCatalog: () => [], renderCrest: () => '',
    renderGauge: (p, o = {}) => `<div style="font-size:1.8rem;font-weight:700;">${o.centerText || Math.round(p) + '%'}</div>`,
    renderBar: (p) => `<div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.max(0, Math.min(100, p))}%;"></div></div>`,
    renderBlueprint: () => '', renderCardProps: () => '', playThemeSfx: () => {}, triggerTransitionFx: () => {}, playLaunchSequence: (cb) => cb?.(), mountEffects: () => {}
  };

  let activeView = 'home', isEditingCanvas = false, isStealthActive = true, isPickingExternalFile = false;
  let timetableFilter = 'all', styleTab = 'wardrobe', styleCategoryFilter = 'All';
  let settingsPath = { topic: null, subtopic: null };
  let studyTickInterval = null, screenTimeInterval = null, notifCheckInterval = null;
  let pinAttempts = 0, pinLockoutUntil = 0;
  const firedAlerts = new Set();

  const PALETTES = [
    { id: 'obsidian-champagne', name: 'Obsidian Champagne', dot: '#D4C4A8', bg: '#101218', sec: '#55A88B', meta: '#08090C' },
    { id: 'cyber-matrix', name: 'Cyber Matrix', dot: '#00F2FF', bg: '#06101A', sec: '#00FF88', meta: '#03070D' },
    { id: 'crimson-noir', name: 'Crimson Noir', dot: '#FB7185', bg: '#1A080E', sec: '#F43F5E', meta: '#100407' },
    { id: 'sapphire-abyss', name: 'Sapphire Abyss', dot: '#60A5FA', bg: '#0C1626', sec: '#2563EB', meta: '#060B14' },
    { id: 'emerald-nocturne', name: 'Emerald Nocturne', dot: '#10B981', bg: '#071610', sec: '#D4C4A8', meta: '#040D09' },
    { id: 'amethyst-velvet', name: 'Amethyst Velvet', dot: '#C084FC', bg: '#140C24', sec: '#9333EA', meta: '#0B0614' },
    { id: 'solar-amber', name: 'Solar Amber', dot: '#F59E0B', bg: '#18120B', sec: '#FB923C', meta: '#0C0906' },
    { id: 'arctic-titanium', name: 'Arctic Titanium', dot: '#E2E8F0', bg: '#0F141C', sec: '#38BDF8', meta: '#090C10' },
    { id: 'sakura-night', name: 'Sakura Night', dot: '#F472B6', bg: '#180C14', sec: '#EC4899', meta: '#0D070B' },
    { id: 'monochrome-leica', name: 'Monochrome Leica', dot: '#FAFAFA', bg: '#0E0E0E', sec: '#EF4444', meta: '#050505' }
  ];

  const LAYOUTS = [
    { id: 'nebula-bento', name: 'Nebula Bento', desc: '12-col desktop / 2-col mobile bento' },
    { id: 'orbital-dock', name: 'Orbital Dock', desc: 'Centered flow with floating dock' },
    { id: 'valkyrie-hud', name: 'Valkyrie HUD', desc: 'Slim icon rail with edge bar' },
    { id: 'horizon-top', name: 'Horizon Top-Nav', desc: 'Full-width top navigation' },
    { id: 'monolith-split', name: 'Monolith Split', desc: 'Wide split telemetry command deck' },
    { id: 'aether-spatial', name: 'Aether Spatial', desc: 'Floating rounded spatial glass' },
    { id: 'swiss-grid', name: 'Swiss Grid', desc: 'Flat architectural noir hairlines' },
    { id: 'hyperion-thumb', name: 'Hyperion Thumb-Arc', desc: 'Ergonomic mobile bottom reach' },
    { id: 'chrono-spine', name: 'Chrono Spine', desc: 'Right-rail mirrored workspace' },
    { id: 'obsidian-nano', name: 'Obsidian Nano', desc: 'Minimal fullscreen launcher pill' }
  ];

  const HOME_COMPS = [
    { id: 'bento-deck', name: 'Crystal Bento Deck (Default)', desc: 'Clean cards with 90% video clarity' },
    { id: 'split-cockpit', name: 'Telemetry Split Cockpit', desc: 'Side-by-side Dial + Score telemetry' },
    { id: 'hero-dial', name: 'Hero-Dial Centerpiece', desc: 'Large animated dial center stage' },
    { id: 'diagonal-bento', name: 'Diagonal-Cut Action', desc: '12° sliced diagonal card seams' }
  ];

  const CLOTH_CATEGORIES = [
    'Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts', 'Sweaters',
    'Jackets', 'Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts',
    'Sneakers', 'Crocs', 'Slides', 'Formal Shoes', 'Watches', 'Caps', 'Bags', 'Accessories'
  ];

  const CURATED_STYLE_PICKS = [
    { id: 'sp_1', name: 'Heavyweight Boxy Black Tee', cat: 'T-Shirts', vibe: 'Minimalist', undertone: 'Cool', depth: 'All', build: 'All', why: 'Universal structured drape, sharp shoulder alignment.', trending: 'Trending 2026 • 280 GSM Drop Shoulder', img: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=80', search: 'heavyweight oversized black t shirt men' },
    { id: 'sp_2', name: 'Textured Olive Twill Overshirt', cat: 'Jackets', vibe: 'Smart Casual', undertone: 'Warm', depth: 'Wheatish', build: 'Athletic', why: 'Warm earthy contrast complements wheatish & warm undertones.', trending: 'Trending • Earthy Layering', img: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=80', search: 'olive green overshirt jacket men' },
    { id: 'sp_3', name: 'Relaxed Tailored Charcoal Cargos', cat: 'Cargos', vibe: 'Streetwear', undertone: 'All', depth: 'All', build: 'All', why: 'Elongates leg proportions with clean non-baggy pockets.', trending: 'Trending • Minimalist Utility', img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&auto=format&fit=crop&q=80', search: 'charcoal grey cargo trousers men relaxed' },
    { id: 'sp_4', name: 'Minimalist Clean White Court Sneakers', cat: 'Sneakers', vibe: 'Minimalist', undertone: 'All', depth: 'All', build: 'All', why: 'Essential anchor for 90% of casual & smart-casual outfits.', trending: 'Timeless • Monochrome White', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop&q=80', search: 'plain white sneakers men low top' },
    { id: 'sp_5', name: 'Textured Cream Linen Shirt', cat: 'Shirts', vibe: 'Old Money', undertone: 'Warm', depth: 'Fair', build: 'Slim', why: 'Breathable linen texture adds organic richness to neutral fits.', trending: 'Summer 2026 • Resort Linen', img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&auto=format&fit=crop&q=80', search: 'cream linen shirt men relaxed' }
  ];

  const WIDGET_CATALOG = [
    { type: 'briefing', title: 'Daily Briefing', desc: 'Theme photo fade, readiness & weather', defaultSize: 'full' },
    { type: 'daily_score', title: 'Daily Progress Score', desc: 'Material texture, themed bar & score', defaultSize: 'full' },
    { type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Blueprint watermark, SVG dial & dock', defaultSize: 'full' },
    { type: 'sleep', title: 'Sleep & Readiness', desc: 'Sleep hours, bedtime & readiness wave', defaultSize: 'small' },
    { type: 'exam_goal', title: 'Exam Goal', desc: 'AI-found exam date & countdown', defaultSize: 'small' },
    { type: 'study', title: 'Study Dial', desc: 'Daily hours & active timer', defaultSize: 'small' },
    { type: 'timetable', title: "Today's Timetable", desc: 'Tasks & quick add', defaultSize: 'full' },
    { type: 'fitness', title: 'Fitness & Recovery', desc: 'Streak, steps & workout launch', defaultSize: 'small' },
    { type: 'habits', title: 'Habit Rhythm', desc: 'Trigger-chain habits', defaultSize: 'small' },
    { type: 'screentime', title: 'Screen Time & Shield', desc: 'App usage & daily budgets', defaultSize: 'full' },
    { type: 'note', title: 'Pinned Note', desc: 'Quick scratchpad card', defaultSize: 'small' },
    { type: 'countdown', title: 'Goal Countdown', desc: 'Days to any custom milestone', defaultSize: 'small' }
  ];

  const getNative = () => window.Capacitor?.Plugins?.NexoraNative || null;
  const themeToast = (msg, dur = 3200, act = null) => showToast(`${T().getMeta().toast} • ${msg}`, dur, act);
  const spanCls = (w) => { const s = w.width || (w.size === 'small' || w.size === 'bento-span-4' ? 'half' : 'full'); return s === 'half' ? 'bento-span-4' : 'bento-span-12'; };
  const heightCls = (w) => { const h = w.height || 'med'; return h === 'short' ? 'bento-h-short' : h === 'tall' ? 'bento-h-tall' : 'bento-h-med'; };
  const sectionHead = (title, extra = '') => `<div class="home-section-header"><div class="section-title-row"><h2 class="home-section-title">${escapeHtml(title)}</h2><div class="section-theme-stripe"></div></div>${extra}</div>`;

  // --- BOOT ENGINE ---
  document.addEventListener('DOMContentLoaded', async () => {
    const state = Storage.getState();
    state.stealth = state.stealth || { pinHash: '', bootHidden: true, autoRelock: true, vaultNotes: [] };
    isStealthActive = state.stealth.bootHidden !== false;

    document.addEventListener('click', (e) => {
      if (e.target?.matches('input[type="file"]')) {
        isPickingExternalFile = true;
        setTimeout(() => { isPickingExternalFile = false; }, 120000);
      }
    }, true);
    window.addEventListener('focus', () => setTimeout(() => { isPickingExternalFile = false; }, 800));

    applyAllAppearance();
    await loadCustomWallpaper();
    setupNavigation();
    setupHeaderButtons();
    setupStealthGestures();
    setupNativeBridge();
    updateLiveHeader();
    syncMobileShortcuts();

    if (state.settings?.appLockEnabled && state.settings?.appLockHash) {
      openPinOverlay({
        badge: 'NEXORA LOCK', title: 'Unlock Nexora', sub: 'Enter 4-digit App Lock PIN',
        expectedHash: state.settings.appLockHash, allowCancel: false, onSuccess: () => bootReady(state)
      });
    } else bootReady(state);
  });

  async function bootReady(state) {
    renderActiveView();
    startTimerEngine();
    startScreenTimeTracker();
    await ensureNotifPermission();
    startNotificationWatcher();
    syncAndroidWidgets();
    if (!state.setupCompleted) openOnboardingWizard();

    window.addEventListener('nexora:data-updated', () => {
      syncAndroidWidgets();
      if (activeView === 'home') renderHome();
      if (activeView === 'analytics') renderAnalytics();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !isPickingExternalFile && Storage.getState().stealth?.autoRelock !== false && !isStealthActive) {
        engageStealth(false);
      }
    });
  }

  async function ensureNotifPermission() {
    try {
      const n = getNative();
      if (n?.requestNotificationPermission && Storage.getState().settings?.notificationsMaster !== false) await n.requestNotificationPermission();
    } catch (_) {}
  }

  async function loadCustomWallpaper() {
    const el = document.getElementById('ambient-custom-wallpaper'); if (!el) return;
    if (!Storage.getState().settings?.hasCustomWallpaper) { el.style.backgroundImage = ''; el.classList.remove('has-wallpaper'); return; }
    const u = await Media.getWallpaper();
    if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has-wallpaper'); }
  }

  function applyAllAppearance() {
    const s = Storage.getState().settings, root = document.documentElement;
    const pal = PALETTES.find((p) => p.id === s.palettePreset) || PALETTES[0];
    const conceptId = s.conceptTheme || 'none', th = T().getTheme(conceptId);

    root.setAttribute('data-ui', pal.id);
    root.setAttribute('data-concept', conceptId);
    root.setAttribute('data-layout', s.layoutPreset || 'nebula-bento');
    root.setAttribute('data-home-comp', s.homeComposition || 'bento-deck');
    root.setAttribute('data-glass', s.glassStyle || 'crystal');
    root.setAttribute('data-corners', s.cornerStyle || 'editorial');
    root.setAttribute('data-font', s.fontPreset || 'editorial');
    root.setAttribute('data-density', s.uiDensity || 'balanced');
    root.setAttribute('data-motion', s.motionSpeed || 'cinema');
    root.setAttribute('data-ambient', s.ambientStyle || 'orbs');
    root.setAttribute('data-voice', s.themeVoice || 'immersive');

    const vb = s.videoOpacity != null ? s.videoOpacity : 0.90;
    root.style.setProperty('--video-opacity', String(vb));
    root.style.setProperty('--theme-briefing-img', th?.briefing ? `url("../${th.briefing}")` : 'none');
    root.style.setProperty('--theme-texture-img', th?.texture ? `url("../${th.texture}")` : 'none');

    const anims = s.animations || {};
    Storage.ANIMATION_META.forEach((m) => root.setAttribute(`data-anim-${m.key}`, anims[m.key] === false ? 'off' : 'on'));
    try {
      localStorage.setItem('nexora_theme', pal.id);
      localStorage.setItem('nexora_concept', conceptId);
      localStorage.setItem('nexora_layout', s.layoutPreset || 'nebula-bento');
      localStorage.setItem('nexora_home_comp', s.homeComposition || 'bento-deck');
      localStorage.setItem('nexora_glass', s.glassStyle || 'crystal');
      localStorage.setItem('nexora_corners', s.cornerStyle || 'editorial');
      localStorage.setItem('nexora_font', s.fontPreset || 'editorial');
      localStorage.setItem('nexora_density', s.uiDensity || 'balanced');
      localStorage.setItem('nexora_motion', s.motionSpeed || 'cinema');
      localStorage.setItem('nexora_ambient', s.ambientStyle || 'orbs');
      localStorage.setItem('nexora_voice', s.themeVoice || 'immersive');
      localStorage.setItem('nexora_video_bright', String(vb));
    } catch (_) {}

    document.getElementById('nx-meta-theme-color')?.setAttribute('content', th?.bg || pal.meta);
    const zb = document.getElementById('zen-theme-badge');
    if (zb) zb.textContent = `${T().getMeta(conceptId).toast} • ZEN`;

    T().mountEffects(conceptId);
    renderInlineHeaderNav();
    syncAndroidWidgets();
  }

  function getActiveThemeColors() {
    const s = Storage.getState().settings, th = T().getTheme(s.conceptTheme), pal = PALETTES.find((p) => p.id === s.palettePreset) || PALETTES[0];
    return (th && th.dot) ? { accent: th.dot, secondary: th.sec, bg: th.bg, concept: s.conceptTheme } : { accent: pal.dot, secondary: pal.sec, bg: pal.bg, concept: 'none' };
  }

  function renderInlineHeaderNav() {
    const slot = document.getElementById('header-inline-nav'); if (!slot) return;
    const views = [['home', 'Home'], ['timetable', 'Schedule'], ['study', 'Study'], ['fitness', 'Fitness'], ['habits', 'Habits'], ['styleStudio', 'Style'], ['analytics', 'Stats'], ['settings', 'Settings']];
    slot.innerHTML = views.map(([id, l]) => `<button type="button" class="pill-tab ${activeView === id ? 'active' : ''}" data-iv="${id}">${l}</button>`).join('');
    slot.querySelectorAll('[data-iv]').forEach((b) => b.onclick = () => switchView(b.dataset.iv));
  }

  function syncMobileShortcuts() {
    const shortcuts = (Storage.getState().navigation?.mobileShortcuts || ['home', 'timetable', 'study', 'fitness']).slice(0, 4);
    const wrap = document.getElementById('mobile-nav-buttons'); if (!wrap) return;
    const labels = { home: 'Home', timetable: 'Schedule', study: 'Study', fitness: 'Fitness', habits: 'Habits', styleStudio: 'Style', analytics: 'Stats', settings: 'Settings' };
    const leftShort = shortcuts.slice(0, 2), rightShort = shortcuts.slice(2, 4);
    wrap.innerHTML =
      leftShort.map((v) => `<button type="button" class="mobile-nav-btn ${activeView === v ? 'active' : ''}" data-view="${v}">${Icons[v] || Icons.home}<span>${labels[v] || v}</span></button>`).join('') +
      `<button type="button" class="mobile-nav-btn center-orb-btn" id="nx-center-orb-btn" data-view="study" aria-label="Focus"><span class="center-orb-ring" id="nx-center-orb-icon">${T().renderCrest(getConcept(), 24)}</span></button>` +
      rightShort.map((v) => `<button type="button" class="mobile-nav-btn ${activeView === v ? 'active' : ''}" data-view="${v}">${Icons[v] || Icons.fitness}<span>${labels[v] || v}</span></button>`).join('') +
      `<button type="button" class="mobile-nav-btn" id="open-more-tab-btn" aria-label="More">${Icons.more}<span>More</span></button>`;
    wrap.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => switchView(b.dataset.view));
    document.getElementById('open-more-tab-btn')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('more-sheet-backdrop')?.classList.remove('hidden'); });
  }

  function getThemeRank(xp) {
    const ranks = T().getMeta().ranks || ['Rookie', 'Reserve', 'Points', 'Podium', 'World Champion'];
    const i = xp >= 3500 ? 4 : xp >= 2000 ? 3 : xp >= 1000 ? 2 : xp >= 400 ? 1 : 0;
    return { name: ranks[i], level: i + 1, xp, nextXp: [400, 1000, 2000, 3500, 5000][i] };
  }

  function updateLiveHeader() {
    const state = Storage.getState(), p = state.profile || {}, name = (p.name || 'Friend').trim() || 'Friend', alias = (p.appAlias || 'NEXORA').trim() || 'NEXORA';
    const now = new Date(), stats = getTodayStats(state), meta = T().getMeta(), rank = getThemeRank(state.gamification?.xp || 0);

    if (document.getElementById('brand-wordmark')) document.getElementById('brand-wordmark').textContent = alias;
    if (document.getElementById('brand-avatar-badge')) document.getElementById('brand-avatar-badge').innerHTML = T().renderCrest(getConcept(), 22);
    if (document.getElementById('header-avatar')) document.getElementById('header-avatar').textContent = name.charAt(0).toUpperCase();
    if (document.getElementById('header-date')) document.getElementById('header-date').textContent = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const gEl = document.getElementById('header-greeting');
    if (gEl) {
      const persona = p.headerPersona || 'greeting';
      if (persona === 'clock') gEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      else if (persona === 'exam' && p.examGoal?.targetDate) gEl.textContent = `${p.examGoal.name} • ${getExamDaysLeft(p.examGoal.targetDate)}d left`;
      else if (persona === 'alignment') gEl.textContent = `Score ${stats.score}% • ${stats.readiness.label}`;
      else { const hr = now.getHours(); gEl.textContent = `${hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, ${name}`; }
    }
    const subEl = document.getElementById('header-persona-sub');
    if (subEl) {
      const mantra = p.headerMantra || `${meta.sub} • ${rank.name.toUpperCase()}`;
      subEl.textContent = mantra; subEl.classList.remove('hidden');
    }
    const ticker = document.getElementById('mobile-nav-ticker');
    if (ticker) ticker.textContent = `SCORE ${stats.score}% • ${meta.focus.toUpperCase()} ${formatStudyHours(stats.studyMins)} • ${rank.name.toUpperCase()}`;
    const splitTel = document.getElementById('nav-live-telemetry');
    if (splitTel) splitTel.innerHTML = `<div style="font-weight:700;color:var(--accent-primary);">${rank.name} • ${stats.score}%</div><div style="color:var(--taupe);">${stats.readiness.label}</div>`;
    const nano = document.getElementById('nano-nav-label');
    if (nano) nano.textContent = `${alias} • ${activeView.toUpperCase()}`;
  }

  // --- DUAL STEALTH MODE: 5-SWIPE TOUCH + SECRET #vault COMMAND ---
  function setupStealthGestures() {
    const header = document.getElementById('app-header'); if (!header) return;
    let startX = 0, startTime = 0, slideTimes = [], panicSlide = 0, panicTaps = [];

    header.addEventListener('touchstart', (e) => {
      if (e.target.closest('button, a, input, select, #header-profile-btn')) return;
      const t = e.touches[0]; startX = t.clientX; startTime = Date.now();
    }, { passive: true });

    header.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0]; if (!t) return;
      const dx = t.clientX - startX, dt = Date.now() - startTime, now = Date.now();
      if (Math.abs(dx) >= 32 && dt < 1200) {
        if (isStealthActive) {
          slideTimes = slideTimes.filter((tm) => now - tm < 8000);
          slideTimes.push(now);
          if (slideTimes.length >= 5) { slideTimes = []; triggerStealthUnlock(); }
        } else { panicSlide = now; panicTaps = []; }
        return;
      }
      if (Math.abs(dx) < 14 && dt < 450 && !isStealthActive && panicSlide > 0 && now - panicSlide < 4000) {
        if (panicTaps.length && now - panicTaps[panicTaps.length - 1] < 90) return;
        panicTaps = panicTaps.filter((tm) => now - tm < 2200);
        panicTaps.push(now);
        if (panicTaps.length >= 2) { panicSlide = 0; panicTaps = []; engageStealth(true); }
      }
    }, { passive: true });
  }

  function triggerStealthUnlock() {
    const hash = Storage.getState().stealth?.pinHash;
    if (!hash) {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Set Private PIN', sub: 'Independent 4-digit passcode', setupMode: true, allowCancel: true,
        onSuccess: (pin) => {
          Storage.updateState((s) => { s.stealth = s.stealth || { vaultNotes: [] }; s.stealth.pinHash = hashPin(pin); });
          isStealthActive = false; haptic(14); renderActiveView(); openStealthVaultModal();
        }
      });
    } else {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Enter Private PIN', sub: 'Independent passcode required', expectedHash: hash, allowCancel: true,
        onSuccess: () => { isStealthActive = false; haptic(14); renderActiveView(); openStealthVaultModal(); }
      });
    }
  }

  function engageStealth(withHaptic = true) {
    isStealthActive = true; closeModal();
    if (styleTab === 'outfits') styleTab = 'wardrobe';
    if (withHaptic) haptic(12);
    if (activeView === 'styleStudio' || activeView === 'home') renderActiveView();
  }

  async function openStealthVaultModal() {
    if (isStealthActive) return;
    const st = Storage.getState(); st.stealth = st.stealth || { pinHash: '', bootHidden: true, autoRelock: true, vaultNotes: [] };
    const notes = st.stealth.vaultNotes || [], keys = await Media.listStealthKeys();
    openModal({
      title: 'Private Vault & Security',
      bodyHtml: `
        <div class="app-toggle-row"><div><strong>Boot Hidden by Default</strong><div style="font-size:0.72rem;color:var(--taupe);">Always launch into Stealth mode</div></div><button type="button" class="nx-switch ${st.stealth.bootHidden !== false ? 'on' : ''}" id="sv-b"></button></div>
        <div class="app-toggle-row"><div><strong>Auto-Relock on Minimize</strong><div style="font-size:0.72rem;color:var(--taupe);">Hide immediately when leaving Nexora</div></div><button type="button" class="nx-switch ${st.stealth.autoRelock !== false ? 'on' : ''}" id="sv-a"></button></div>
        <div class="grid-2"><button type="button" id="sv-cp" class="btn btn-ghost btn-sm">Change Private PIN</button><button type="button" id="sv-l" class="btn btn-primary btn-sm">Lock Now</button></div>
        <div class="form-group">
          <label class="form-label">Private Vault Notes (${notes.length})</label>
          <form id="sv-nf" style="display:flex;gap:0.4rem;"><input id="sv-ni" class="input-field" placeholder="Add confidential note..." required/><button class="btn btn-primary btn-sm">Add</button></form>
          ${notes.map((n) => `<div class="catalog-widget-card" style="margin-top:0.35rem;"><span style="font-size:0.84rem;">${escapeHtml(n.text)}</span><button type="button" class="btn btn-danger btn-sm" data-svdn="${escapeHtml(n.id)}">×</button></div>`).join('')}
        </div>
        <div class="form-group"><label class="form-label">Private Photos (${keys.length})</label><input type="file" id="sv-pf" class="input-field" accept="image/*"/><div id="sv-pg" class="lookbook-grid" style="margin-top:0.45rem;"></div></div>
      `,
      onOpen: async (b) => {
        b.querySelector('#sv-b').onclick = () => { Storage.updateState((s) => { s.stealth.bootHidden = s.stealth.bootHidden === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-a').onclick = () => { Storage.updateState((s) => { s.stealth.autoRelock = s.stealth.autoRelock === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-l').onclick = () => engageStealth(true);
        b.querySelector('#sv-cp').onclick = () => { closeModal(); openPinOverlay({ badge: 'PRIVATE SPACE', title: 'New Private PIN', sub: 'Enter new 4-digit passcode', setupMode: true, allowCancel: true, onSuccess: (p) => { Storage.updateState((s) => { s.stealth.pinHash = hashPin(p); }); themeToast('Private PIN updated'); } }); };
        b.querySelector('#sv-nf').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes || []; s.stealth.vaultNotes.unshift({ id: uid('vn'), text: b.querySelector('#sv-ni').value.trim() }); }); openStealthVaultModal(); };
        b.querySelectorAll('[data-svdn]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes.filter((n) => n.id !== x.dataset.svdn); }); openStealthVaultModal(); });
        b.querySelector('#sv-pf').onchange = (e) => { const f = e.target.files?.[0]; isPickingExternalFile = false; if (!f) return; const r = new FileReader(); r.onload = async () => { await Media.saveStealthImage(uid('sp'), r.result); openStealthVaultModal(); }; r.readAsDataURL(f); };
        const g = b.querySelector('#sv-pg');
        for (const k of keys) {
          const u = await Media.getStealthImage(k); if (!u) continue;
          const c = document.createElement('div'); c.className = 'lookbook-card';
          c.innerHTML = `<div class="lookbook-media"><img src="${u}" alt="Vault"/></div><button type="button" class="btn btn-danger btn-sm">Delete</button>`;
          c.querySelector('button').onclick = async () => { await Media.deleteStealthImage(k); openStealthVaultModal(); };
          g.appendChild(c);
        }
      }
    });
  }

  function openPinOverlay({ badge, title, sub, expectedHash = '', setupMode = false, allowCancel = true, onSuccess }) {
    const ov = document.getElementById('pin-lock-overlay'); if (!ov) return;
    let entered = '';
    const subEl = document.getElementById('pin-lock-sub');
    document.getElementById('pin-lock-badge').textContent = badge || 'NEXORA LOCK';
    document.getElementById('pin-lock-title').textContent = title || 'Enter Passcode';
    subEl.textContent = sub || 'Enter 4-digit PIN';
    document.getElementById('pin-cancel-btn').style.visibility = allowCancel ? 'visible' : 'hidden';
    const draw = () => document.querySelectorAll('#pin-dots span').forEach((s, i) => s.classList.toggle('filled', i < entered.length));
    const clean = () => { ov.classList.add('hidden'); document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((b) => { b.onclick = null; }); };
    draw(); ov.classList.remove('hidden');

    document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((btn) => btn.onclick = () => {
      if (Date.now() < pinLockoutUntil) { subEl.textContent = `Locked (${Math.ceil((pinLockoutUntil - Date.now()) / 1000)}s)`; haptic(25); return; }
      if (entered.length >= 4) return;
      entered += btn.dataset.pinKey; haptic(6); draw();
      if (entered.length === 4) {
        if (setupMode || hashPin(entered) === expectedHash) {
          pinAttempts = 0; const ok = entered; clean(); onSuccess(ok);
        } else {
          pinAttempts++; entered = ''; draw(); haptic(30);
          if (pinAttempts >= 5) { pinLockoutUntil = Date.now() + 30000; pinAttempts = 0; subEl.textContent = 'Too many attempts — locked 30s'; }
          else subEl.textContent = `Incorrect PIN (${5 - pinAttempts} left)`;
        }
      }
    });
    document.getElementById('pin-back-btn').onclick = () => { entered = entered.slice(0, -1); draw(); };
    document.getElementById('pin-cancel-btn').onclick = () => { if (allowCancel) clean(); };
  }

  // --- STATS & READINESS SCORE ---
  function getTasksForDate(state, dateStr) {
    const dow = new Date(dateStr + 'T00:00:00').getDay();
    return (state.timetable?.tasks || []).filter((t) => {
      const base = t.date || todayStr();
      if (base === dateStr) return true; if (base > dateStr) return false;
      if (t.repeat === 'daily') return true;
      if (t.repeat === 'weekdays') return dow >= 1 && dow <= 5;
      if (t.repeat === 'weekly') return new Date(base + 'T00:00:00').getDay() === dow;
      return false;
    }).map((t) => ({ ...t, isDoneForDate: t.repeat && t.repeat !== 'once' ? Boolean(t.completedDates?.[dateStr]) : Boolean(t.done) }));
  }
  const getTodayStudyMinutes = (st, ds = todayStr()) => (st.study?.sessions || []).filter((s) => s.date === ds).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
  const getExamDaysLeft = (td) => { if (!td) return 0; const d = Math.ceil((new Date(td + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000); return Number.isFinite(d) ? Math.max(0, d) : 0; };
  const formatStudyHours = (m) => `${(m / 60).toFixed(1)}h`;
  const formatMMSS = (sec) => { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

  function getTodayStats(state) {
    const today = todayStr(), todayTasks = getTasksForDate(state, today), tasksDone = todayTasks.filter((t) => t.isDoneForDate).length;
    const taskPct = todayTasks.length ? Math.round((tasksDone / todayTasks.length) * 100) : 100;
    const habits = state.habits?.items || [], habitsDone = habits.filter((h) => h.completedDates?.[today]).length;
    const habitPct = habits.length ? Math.round((habitsDone / habits.length) * 100) : 0;
    const studyMins = getTodayStudyMinutes(state, today), studyTarget = Math.max(1, state.study?.dailyTargetMinutes || 360);
    const studyPct = Math.min(100, Math.round((studyMins / studyTarget) * 100));
    const score = Math.round(studyPct * 0.4 + habitPct * 0.35 + taskPct * 0.25);
    const screenMins = state.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0;
    const fitStreak = window.NexoraFitness?.getStreak?.() || state.fitness?.streak || 0;
    const fitDoneToday = Boolean((window.NexoraFitness?.getLogs?.() || state.fitness?.logs || {})[today]);

    // Cross-Domain Readiness Calculation
    const sleepLog = state.sleep?.logs?.[today] || { hours: state.sleep?.targetHours || 8, quality: 'good' };
    const sleepScore = Math.min(100, Math.round((Number(sleepLog.hours || 8) / Number(state.sleep?.targetHours || 8)) * 100));
    let readinessScore = Math.round(sleepScore * 0.5 + (100 - Math.min(100, screenMins / 3)) * 0.3 + (fitDoneToday ? 20 : 10));
    readinessScore = Math.max(20, Math.min(100, readinessScore));
    const readinessLabel = readinessScore >= 80 ? 'Peak Readiness' : readinessScore >= 60 ? 'Steady' : 'Recovery Day';

    return { today, todayTasks, tasksDone, taskPct, habits, habitsDone, habitPct, studyMins, studyTarget, studyPct, score, screenMins, fitStreak, fitDoneToday, sleepLog, readiness: { score: readinessScore, label: readinessLabel } };
  }

  // --- HOME (CRYSTAL 1A CLARITY + 3D DEPTH + WATERMARK + BLUEPRINT) ---
  function exitEditMode() { isEditingCanvas = false; document.getElementById('floating-done-pill')?.remove(); }
  function renderHome() {
    const c = document.getElementById('view-home'); if (!c) return;
    const state = Storage.getState(), stats = getTodayStats(state), widgets = (state.homeLayout?.widgets || []).filter((w) => w.visible !== false);
    document.getElementById('floating-done-pill')?.remove();
    if (isEditingCanvas) {
      const btn = document.createElement('button'); btn.id = 'floating-done-pill'; btn.type = 'button'; btn.className = 'floating-done-pill';
      btn.innerHTML = `${Icons.check}<span>Done Editing</span>`; btn.onclick = () => { exitEditMode(); renderHome(); }; document.body.appendChild(btn);
    }
    const stealthBtn = !isStealthActive ? `<button type="button" class="btn btn-ghost btn-sm" id="home-vault-pill">Vault</button>` : '';
    c.innerHTML = `${sectionHead('Home', stealthBtn)}<div class="home-bento-grid ${isEditingCanvas ? 'active-canvas-edit' : ''}">${widgets.map((w) => renderWidgetCard(w, state, stats)).join('')}${isEditingCanvas ? `<button type="button" class="bento-card bento-span-4 bento-add-widget-card" id="btn-add-widget-card"><div class="add-widget-icon">+</div><strong style="color:var(--accent-primary);font-size:0.84rem;">Add Widget</strong></button>` : ''}</div>`;
    document.getElementById('home-vault-pill')?.addEventListener('click', openStealthVaultModal);
    bindHomeEvents();
  }

  function renderWidgetCard(w, state, stats) {
    let mediaLayer = '', extraSvg = '', body = '';
    const props = T().renderCardProps(getConcept(), w.id);
    const meta = T().getMeta();

    if (w.type === 'briefing') {
      mediaLayer = `<div class="nx-card-media-layer briefing-fade"></div>`;
      const isEve = new Date().getHours() >= 18;
      body = `<div style="font-family:var(--font-display);font-size:1.35rem;font-weight:700;">${isEve ? 'Evening Wrap-Up' : 'Morning Briefing'} • <span style="color:var(--accent-primary);">${stats.readiness.label}</span></div><div style="font-size:0.82rem;color:var(--ink-soft);">Score ${stats.score}% • ${stats.todayTasks.length - stats.tasksDone} tasks left • Weather: ${escapeHtml(state.styleStudio?.cachedWeather?.desc || 'Clear')}</div>`;
    } else if (w.type === 'daily_score') {
      mediaLayer = `<div class="nx-card-media-layer texture-fill"></div>`;
      body = `<div class="flex-between"><div class="tabular-nums nx-big-score" style="font-family:var(--font-display);font-size:2.3rem;font-weight:700;">${stats.score}</div><span style="font-size:0.8rem;color:var(--taupe);">/100</span></div>${T().renderBar(stats.score)}<div style="font-size:0.74rem;color:var(--ink-soft);">Study ${stats.studyPct}% • Habits ${stats.habitPct}% • Tasks ${stats.taskPct}%</div><button type="button" class="btn btn-ghost btn-sm" data-ha="go_analytics" style="align-self:flex-start;margin-top:0.2rem;">Analytics ↗</button>`;
    } else if (w.type === 'focus_hub') {
      extraSvg = T().renderBlueprint();
      body = `<div class="focus-hero-inner"><div style="display:flex;align-items:center;gap:0.95rem;">${T().renderGauge(stats.score, { size: 106, centerText: `${stats.score}%` })}<div><div class="tabular-nums" style="font-size:1.1rem;font-weight:700;">${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}</div><div style="font-size:0.74rem;color:var(--taupe);">${meta.focus} Target</div></div></div></div><div class="bento-action-dock"><button type="button" class="dock-btn" data-ha="add_task">${Icons.timetable}<span>Task</span></button><button type="button" class="dock-btn" data-ha="add_habit">${Icons.habits}<span>Habit</span></button><button type="button" class="dock-btn" data-ha="go_study">${Icons.study}<span>Timer</span></button><button type="button" class="dock-btn" data-ha="go_fitness">${Icons.fitness}<span>Workout</span></button></div>`;
    } else if (w.type === 'sleep') {
      body = `<div style="font-size:0.8rem;color:var(--accent-tertiary);font-weight:800;">${meta.sleepTag}</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.8rem;font-weight:700;">${stats.sleepLog.hours}h <span style="font-size:0.75rem;color:var(--taupe);">/ ${state.sleep?.targetHours || 8}h</span></div><div style="font-size:0.72rem;color:var(--taupe);">Bed: ${state.sleep?.bedtime || '23:00'} • Wake: ${state.sleep?.wakeTime || '07:00'}</div>`;
    } else if (w.type === 'exam_goal') {
      const ex = state.profile?.examGoal || { name: 'JEE 2028', targetDate: addDays(stats.today, 365) };
      body = `<div style="font-weight:800;color:var(--accent-primary);font-size:0.88rem;">${escapeHtml(ex.name)}</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.85rem;font-weight:700;">${getExamDaysLeft(ex.targetDate)} <span style="font-size:0.72rem;color:var(--taupe);">days</span></div>`;
    } else if (w.type === 'study') {
      body = `<div class="tabular-nums" style="font-family:var(--font-display);font-size:1.6rem;font-weight:700;">${formatStudyHours(stats.studyMins)}</div><button type="button" class="btn btn-primary btn-sm" data-ha="go_study" style="align-self:flex-start;">${meta.focusBtn}</button>`;
    } else if (w.type === 'fitness') {
      body = `<div style="font-weight:700;">${stats.fitDoneToday ? 'Trained ✓' : 'Train Today'}</div><div style="font-size:0.78rem;color:var(--accent-tertiary);">⚡ ${stats.fitStreak}d Streak</div>`;
    } else if (w.type === 'habits') {
      body = `<div style="font-size:0.78rem;">${stats.habitsDone}/${stats.habits.length} (${stats.habitPct}%)</div>${T().renderBar(stats.habitPct)}`;
    } else if (w.type === 'timetable') {
      body = stats.todayTasks.slice(0, 3).map((t) => `<div class="tt-item-card" style="padding:0.55rem 0.7rem;"><span>${escapeHtml(t.title)}</span><span style="font-size:0.7rem;color:var(--taupe);">${formatTime12h(t.time)}</span></div>`).join('') || `<div style="font-size:0.8rem;color:var(--taupe);">${meta.emptyTitle}</div>`;
    } else if (w.type === 'screentime') {
      body = `<div class="tabular-nums" style="font-size:1.55rem;font-weight:700;">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div><div style="font-size:0.74rem;color:var(--accent-tertiary);">🛡️ ${state.analytics?.blockedToday || 0} blocked today</div>`;
    } else if (w.type === 'note') {
      body = `<div style="font-size:0.82rem;color:var(--ink-soft);">${escapeHtml(w.config?.text || 'Stay focused.')}</div>`;
    } else body = `<div style="font-size:1.75rem;font-weight:700;">${getExamDaysLeft(w.config?.targetDate || addDays(stats.today, 30))}d</div>`;

    return `<div class="bento-card ${spanCls(w)} ${heightCls(w)}" data-wc="${escapeHtml(w.id)}" data-wt="${escapeHtml(w.type)}">${mediaLayer}${extraSvg}${props}<span class="widget-label-badge">${escapeHtml(w.title)}</span>${body}</div>`;
  }

  function bindHomeEvents() {
    document.querySelectorAll('[data-wc]').forEach((card) => {
      const id = card.dataset.wc; let hold = null;
      card.addEventListener('pointerdown', (e) => {
        if (isEditingCanvas || e.target.closest('button,a,input')) return;
        hold = setTimeout(() => { isEditingCanvas = true; haptic(18); renderHome(); }, 440);
      });
      const cancel = () => { if (hold) { clearTimeout(hold); hold = null; } };
      card.addEventListener('pointerup', cancel); card.addEventListener('pointercancel', cancel); card.addEventListener('pointermove', cancel);
      if (isEditingCanvas) card.addEventListener('click', () => openWidgetInspector(id));
    });
    document.getElementById('btn-add-widget-card')?.addEventListener('click', openAddWidgetModal);
    document.querySelectorAll('[data-ha]').forEach((b) => b.onclick = () => {
      if (isEditingCanvas) return;
      const a = b.dataset.ha;
      if (a === 'add_task') openTaskModal(); else if (a === 'add_habit') openHabitModal();
      else if (a === 'go_study') switchView('study'); else if (a === 'go_fitness') switchView('fitness');
      else if (a === 'go_analytics') switchView('analytics');
    });
  }

  function openWidgetInspector(id) {
    const arr = Storage.getState().homeLayout.widgets, idx = arr.findIndex((x) => x.id === id), w = arr[idx]; if (!w) return;
    const cw = w.width || (w.size === 'small' ? 'half' : 'full'), ch = w.height || 'med';
    openModal({
      title: `Edit • ${w.title}`,
      bodyHtml: `
        <div><div class="form-label" style="margin-bottom:0.35rem;">Width</div><div class="segmented-pill-row"><button class="segmented-pill-item ${cw === 'half' ? 'active' : ''}" data-ww="half">Half (1 Col)</button><button class="segmented-pill-item ${cw === 'full' ? 'active' : ''}" data-ww="full">Full Width</button></div></div>
        <div><div class="form-label" style="margin-bottom:0.35rem;">Height</div><div class="segmented-pill-row"><button class="segmented-pill-item ${ch === 'short' ? 'active' : ''}" data-wh="short">Short</button><button class="segmented-pill-item ${ch === 'med' ? 'active' : ''}" data-wh="med">Medium</button><button class="segmented-pill-item ${ch === 'tall' ? 'active' : ''}" data-wh="tall">Tall</button></div></div>
        <div class="grid-2"><button class="btn btn-ghost btn-sm" id="wi-up">↑ Move Up</button><button class="btn btn-ghost btn-sm" id="wi-dn">↓ Move Down</button></div>
        <button class="btn btn-danger btn-sm" id="wi-rm">Hide Widget</button>
      `,
      onOpen: (b) => {
        b.querySelectorAll('[data-ww]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { s.homeLayout.widgets[idx].width = x.dataset.ww; }); renderHome(); openWidgetInspector(id); });
        b.querySelectorAll('[data-wh]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { s.homeLayout.widgets[idx].height = x.dataset.wh; }); renderHome(); openWidgetInspector(id); });
        b.querySelector('#wi-up').onclick = () => { if (idx > 0) { Storage.updateState((s) => { const t = s.homeLayout.widgets[idx - 1]; s.homeLayout.widgets[idx - 1] = s.homeLayout.widgets[idx]; s.homeLayout.widgets[idx] = t; }); renderHome(); openWidgetInspector(id); } };
        b.querySelector('#wi-dn').onclick = () => { if (idx < arr.length - 1) { Storage.updateState((s) => { const t = s.homeLayout.widgets[idx + 1]; s.homeLayout.widgets[idx + 1] = s.homeLayout.widgets[idx]; s.homeLayout.widgets[idx] = t; }); renderHome(); openWidgetInspector(id); } };
        b.querySelector('#wi-rm').onclick = () => { Storage.updateState((s) => { s.homeLayout.widgets[idx].visible = false; }); closeModal(); renderHome(); };
      }
    });
  }

  function openAddWidgetModal() {
    const hidden = (Storage.getState().homeLayout?.widgets || []).filter((w) => w.visible === false);
    openModal({
      title: 'Add Widget',
      bodyHtml: `${hidden.map((w) => `<div class="catalog-widget-card"><strong>${escapeHtml(w.title)}</strong><button class="btn btn-primary btn-sm" data-rw="${escapeHtml(w.id)}">Restore</button></div>`).join('')}${WIDGET_CATALOG.map((c) => `<div class="catalog-widget-card"><div><strong>${escapeHtml(c.title)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(c.desc)}</div></div><button class="btn btn-ghost btn-sm" data-ac="${c.type}">+ Add</button></div>`).join('')}`,
      onOpen: (b) => {
        b.querySelectorAll('[data-rw]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { const w = s.homeLayout.widgets.find((k) => k.id === x.dataset.rw); if (w) w.visible = true; }); closeModal(); renderHome(); });
        b.querySelectorAll('[data-ac]').forEach((x) => x.onclick = () => { const sp = WIDGET_CATALOG.find((k) => k.type === x.dataset.ac); Storage.updateState((s) => s.homeLayout.widgets.push({ id: uid('w_custom'), type: sp.type, title: sp.title, width: sp.defaultSize === 'small' ? 'half' : 'full', height: 'med', visible: true, config: {} })); closeModal(); renderHome(); });
      }
    });
  }

  // --- TIMETABLE & OFFLINE CAMERA OCR SCANNER ---
  function renderTimetable() {
    const c = document.getElementById('view-timetable'); if (!c) return;
    const st = Storage.getState(), sd = st.timetable?.selectedDate || todayStr();
    const tasks = getTasksForDate(st, sd).sort((a, b) => parseTimeToMins(a.time || '23:59') - parseTimeToMins(b.time || '23:59'));
    const list = tasks.filter((t) => timetableFilter === 'pending' ? !t.isDoneForDate : timetableFilter === 'done' ? t.isDoneForDate : true);
    c.innerHTML = `${sectionHead('Timetable', `<div style="display:flex;gap:0.35rem;"><button class="btn btn-ghost btn-sm" id="ttocr">Scan Notes</button><button class="btn btn-primary btn-sm" id="tta">+ Task</button></div>`)}<div class="glass-card" style="padding:0.9rem;display:flex;flex-direction:column;gap:0.6rem;"><div class="flex-between" style="flex-wrap:wrap;"><div style="display:flex;gap:0.35rem;align-items:center;"><button class="btn btn-ghost btn-sm" id="ttp">${Icons.chevronLeft}</button><span style="display:inline-flex;min-width:148px;"><input type="date" id="ttd" value="${escapeHtml(sd)}"/></span><button class="btn btn-ghost btn-sm" id="ttn">${Icons.chevronRight}</button></div><button class="btn btn-ghost btn-sm" id="ttauto">Autopilot</button></div><div class="segmented-pill-row">${['all', 'pending', 'done'].map((f) => `<button class="segmented-pill-item ${timetableFilter === f ? 'active' : ''}" data-tf="${f}">${f.toUpperCase()}</button>`).join('')}</div></div><div class="glass-card" style="padding:1rem;">${list.map((t) => `<div class="tt-item-card"><div class="tt-item-left"><button class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-ttg="${escapeHtml(t.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button><div><strong style="${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${formatTime12h(t.time)} • ${t.duration || 45}m</div></div></div><button class="icon-btn" data-ttx="${escapeHtml(t.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button></div>`).join('') || `<div style="text-align:center;color:var(--taupe);padding:1.2rem;">${T().getMeta().emptyTitle}</div>`}</div>`;
    Utils.upgradeAllControls();
    document.getElementById('tta').onclick = () => openTaskModal(sd);
    document.getElementById('ttocr').onclick = openOcrScannerModal;
    document.getElementById('ttp').onclick = () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(sd, -1); }); renderTimetable(); };
    document.getElementById('ttn').onclick = () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(sd, 1); }); renderTimetable(); };
    document.getElementById('ttd').onchange = (e) => { if (e.target.value) { Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; }); renderTimetable(); } };
    document.getElementById('ttauto').onclick = () => { Storage.updateState((s) => s.timetable.tasks.push({ id: uid('task'), title: `${s.profile.examGoal?.name || 'Study'} Deep Block`, date: sd, time: '09:00', duration: 60, category: 'Study', priority: 'High', repeat: 'once', done: false })); scheduleNativeReminders(); themeToast('Autopilot slotted'); renderTimetable(); };
    document.querySelectorAll('[data-tf]').forEach((b) => b.onclick = () => { timetableFilter = b.dataset.tf; renderTimetable(); });
    document.querySelectorAll('[data-ttg]').forEach((b) => b.onclick = () => {
      Storage.updateState((s) => {
        const t = s.timetable.tasks.find((x) => x.id === b.dataset.ttg);
        if (t) {
          if (t.repeat && t.repeat !== 'once') { t.completedDates = t.completedDates || {}; t.completedDates[sd] = !t.completedDates[sd]; }
          else t.done = !t.done;
        }
      });
      T().playThemeSfx('check'); haptic(14); Storage.addXP(40);
      window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderTimetable();
    });
    document.querySelectorAll('[data-ttx]').forEach((b) => b.onclick = () => { Storage.updateState((s) => { s.timetable.tasks = s.timetable.tasks.filter((x) => x.id !== b.dataset.ttx); }); renderTimetable(); });
  }

  function openTaskModal(defaultDate) {
    openModal({
      title: 'New Task',
      bodyHtml: `<form id="ft" style="display:flex;flex-direction:column;gap:0.85rem;"><input id="ftt" class="input-field" placeholder="Task title" required/><div class="grid-2"><input type="date" id="ftd" value="${escapeHtml(defaultDate || todayStr())}"/><input type="time" id="ftm" value="09:00"/></div><select id="ftr"><option value="once">Once</option><option value="daily">Daily</option><option value="weekdays">Weekdays</option><option value="weekly">Weekly</option></select><button class="btn btn-primary">Save</button></form>`,
      onOpen: (b) => b.querySelector('#ft').onsubmit = (e) => {
        e.preventDefault();
        Storage.updateState((s) => s.timetable.tasks.unshift({ id: uid('task'), title: b.querySelector('#ftt').value.trim(), date: b.querySelector('#ftd').value || todayStr(), time: b.querySelector('#ftm').value || '09:00', duration: 45, category: 'Study', repeat: b.querySelector('#ftr').value, done: false }));
        closeModal(); scheduleNativeReminders(); themeToast('Task scheduled'); renderActiveView();
      }
    });
  }

  function openOcrScannerModal() {
    openModal({
      title: 'Offline Schedule / Notes Scanner',
      bodyHtml: `<div style="display:flex;flex-direction:column;gap:0.8rem;"><p style="margin:0;font-size:0.82rem;color:var(--ink-soft);">Snap a photo of your printed schedule or handwritten notes. Lines will be converted into tasks.</p><input type="file" id="ocr-f" class="input-field" accept="image/*"/><div id="ocr-st" style="font-size:0.8rem;color:var(--accent-primary);"></div><textarea id="ocr-out" class="input-field" rows="4" placeholder="Extracted text will appear here..."></textarea><button type="button" class="btn btn-primary" id="ocr-add-tasks">Import as Tasks</button></div>`,
      onOpen: (b) => {
        const out = b.querySelector('#ocr-out'), stEl = b.querySelector('#ocr-st');
        b.querySelector('#ocr-f').onchange = async (e) => {
          const f = e.target.files?.[0]; isPickingExternalFile = false; if (!f) return;
          stEl.textContent = 'Reading image text offline...';
          try {
            if (!window.Tesseract) {
              await new Promise((res, rej) => { const s = document.createElement('script'); s.src = './assets/ocr/tesseract.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
            }
            const res = await window.Tesseract.recognize(f, 'eng', { corePath: './assets/ocr/tesseract-core.wasm.js', workerPath: './assets/ocr/worker.min.js', langPath: './assets/ocr/tessdata' });
            out.value = res?.data?.text || '';
            stEl.textContent = 'Done! Edit lines below and tap Import.';
          } catch (_) {
            stEl.textContent = 'OCR engine available inside offline APK build.';
          }
        };
        b.querySelector('#ocr-add-tasks').onclick = () => {
          const lines = out.value.split('\n').map((l) => l.trim()).filter((l) => l.length > 2);
          if (!lines.length) return;
          Storage.updateState((s) => {
            lines.forEach((l, i) => s.timetable.tasks.unshift({ id: uid('task'), title: l, date: todayStr(), time: `${String(9 + (i % 8)).padStart(2, '0')}:00`, duration: 45, category: 'Study', repeat: 'once', done: false }));
          });
          closeModal(); themeToast(`Added ${lines.length} tasks`); renderTimetable();
        };
      }
    });
  }

  // --- STUDY TIMER, ZEN MODE & IN-APP PDF READER ---
  function startTimerEngine() {
    if (studyTickInterval) clearInterval(studyTickInterval);
    studyTickInterval = setInterval(() => {
      const state = Storage.getState(), t = state.study?.timer;
      if (!t || t.status !== 'running' || !t.endTimestamp) { updateFloatingMiniTimer(); return; }
      const rem = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      t.remainingSeconds = rem; Storage.saveState(state);
      const tot = (t.phase === 'break' ? state.study.breakDurationMinutes : state.study.studyDurationMinutes) * 60;
      const pct = Math.max(0, Math.min(100, (rem / Math.max(1, tot)) * 100));
      const slot = document.getElementById('study-gauge-slot');
      if (slot) slot.innerHTML = T().renderGauge(pct, { size: 196, centerText: formatMMSS(rem), subText: t.phase === 'break' ? T().getMeta().rest : T().getMeta().focus });
      const zd = document.getElementById('zen-time-display'); if (zd) zd.textContent = formatMMSS(rem);
      updateFloatingMiniTimer();
      if (rem <= 0) completeStudyPhase();
    }, 1000);
  }
  function updateFloatingMiniTimer() {
    const p = document.getElementById('floating-mini-timer'); if (!p) return;
    const t = Storage.getState().study?.timer;
    if (!t || t.status !== 'running' || activeView === 'study') { p.classList.add('hidden'); return; }
    p.classList.remove('hidden'); document.getElementById('mini-timer-clock').textContent = formatMMSS(t.remainingSeconds);
    document.getElementById('mini-timer-toggle').onclick = pauseStudyTimer;
    document.getElementById('mini-timer-zen').onclick = () => document.getElementById('zen-curtain')?.classList.remove('hidden');
  }
  function startStudyTimer() {
    T().playLaunchSequence(() => {
      Storage.updateState((s) => {
        const t = s.study.timer;
        if (!t.remainingSeconds) t.remainingSeconds = s.study.studyDurationMinutes * 60;
        t.endTimestamp = Date.now() + t.remainingSeconds * 1000;
        t.status = 'running';
      });
      getNative()?.showStudyNotification?.({ title: `${T().getMeta().focus} Active`, body: 'Timer running' }).catch(() => {});
      if (activeView === 'study') renderStudy();
      updateFloatingMiniTimer();
    });
  }
  function pauseStudyTimer() {
    Storage.updateState((s) => {
      const t = s.study.timer;
      if (t.endTimestamp) t.remainingSeconds = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      t.endTimestamp = null; t.status = 'paused';
    });
    getNative()?.clearStudyNotification?.().catch(() => {});
    if (activeView === 'study') renderStudy(); updateFloatingMiniTimer();
  }
  function completeStudyPhase() {
    const st = Storage.getState(), wasS = st.study.timer.phase !== 'break', mins = wasS ? st.study.studyDurationMinutes : 0;
    Storage.updateState((s) => {
      if (wasS) s.study.sessions.unshift({ id: uid('ses'), date: todayStr(), minutes: mins, completedAt: new Date().toISOString() });
      s.study.timer.phase = wasS ? 'break' : 'study';
      s.study.timer.status = 'idle'; s.study.timer.endTimestamp = null;
      s.study.timer.remainingSeconds = (wasS ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60;
    });
    if (wasS) Storage.addXP(mins * 2);
    getNative()?.clearStudyNotification?.().catch(() => {});
    playTone(); haptic(25); T().playThemeSfx('check');
    themeToast(wasS ? `+${mins}m logged` : 'Break done');
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    renderActiveView();
  }

  function renderStudy() {
    const c = document.getElementById('view-study'); if (!c) return;
    const state = Storage.getState(), st = state.study, t = st.timer, d = st.distraction || {}, meta = T().getMeta();
    const tot = (t.phase === 'break' ? st.breakDurationMinutes : st.studyDurationMinutes) * 60;
    const pct = Math.max(0, Math.min(100, ((t.remainingSeconds ?? tot) / Math.max(1, tot)) * 100));
    c.innerHTML = `
      ${sectionHead(meta.focus, `<div style="display:flex;gap:0.35rem;"><button class="btn btn-ghost btn-sm" id="spdf">PDF Vault</button><button class="btn btn-ghost btn-sm" id="sz">Zen</button></div>`)}
      <div class="glass-card study-dial-box">
        <div id="study-gauge-slot">${T().renderGauge(pct, { size: 196, centerText: formatMMSS(t.remainingSeconds ?? tot), subText: t.phase === 'break' ? meta.rest : meta.focus })}</div>
        <div style="display:flex;gap:0.5rem;"><button class="btn btn-primary" id="sg">${t.status === 'running' ? 'Pause' : meta.focusBtn}</button><button class="btn btn-ghost" id="sl">Log Session</button></div>
      </div>
      <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;">
        <div class="flex-between"><strong>Focus Shield (${state.analytics?.blockedToday || 0} blocked)</strong><div style="display:flex;gap:0.35rem;"><button class="btn btn-primary btn-sm" id="sh1">On</button><button class="btn btn-ghost btn-sm" id="sh0">Off</button></div></div>
        <div class="shield-grid-2"><div class="shield-tile"><span>Apps</span><button class="nx-switch ${d.appBlockingEnabled ? 'on' : ''}" id="sa1"></button></div><div class="shield-tile"><span>Websites</span><button class="nx-switch ${d.websiteBlockingEnabled ? 'on' : ''}" id="sw1"></button></div></div>
        <button class="btn btn-ghost btn-sm" id="shap">Choose Blocked Apps & Budgets (${(d.blockedApps || []).length})</button>
      </div>
    `;
    document.getElementById('sz').onclick = () => {
      document.getElementById('zen-curtain')?.classList.remove('hidden');
      document.getElementById('zen-exit-btn').onclick = () => document.getElementById('zen-curtain')?.classList.add('hidden');
      document.getElementById('zen-toggle-btn').onclick = () => t.status === 'running' ? pauseStudyTimer() : startStudyTimer();
      document.getElementById('zen-finish-btn').onclick = () => { document.getElementById('zen-curtain')?.classList.add('hidden'); completeStudyPhase(); };
    };
    document.getElementById('sg').onclick = () => t.status === 'running' ? pauseStudyTimer() : startStudyTimer();
    document.getElementById('sl').onclick = completeStudyPhase;
    document.getElementById('spdf').onclick = openPdfReaderModal;
    document.getElementById('sa1').onclick = () => { Storage.updateState((s) => { s.study.distraction.appBlockingEnabled = !s.study.distraction.appBlockingEnabled; }); renderStudy(); };
    document.getElementById('sw1').onclick = () => { Storage.updateState((s) => { s.study.distraction.websiteBlockingEnabled = !s.study.distraction.websiteBlockingEnabled; }); renderStudy(); };
    document.getElementById('sh1').onclick = async () => {
      const n = getNative(); if (!n?.startFocusBlocker) return themeToast('Android APK required');
      await n.startFocusBlocker({ appBlockingEnabled: Boolean(d.appBlockingEnabled), websiteBlockingEnabled: Boolean(d.websiteBlockingEnabled), strictExit: Boolean(d.strictExit), warningMessage: d.warningMessage, blockedPackages: d.blockedApps || [], blockedWebsites: d.blockedWebsites || [] });
      themeToast('Shield active');
    };
    document.getElementById('sh0').onclick = async () => { await getNative()?.stopFocusBlocker?.().catch(() => {}); themeToast('Shield stopped'); };
    document.getElementById('shap').onclick = openBlockedAppsModal;
  }

  function openPdfReaderModal() {
    openModal({
      title: 'In-App PDF Reader & Study Vault',
      bodyHtml: `<div style="display:flex;flex-direction:column;gap:0.75rem;"><input type="file" id="pdf-f" class="input-field" accept="application/pdf"/><div id="pdf-view" style="width:100%;max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:0.5rem;background:#0A0B0E;padding:0.5rem;border-radius:12px;"></div></div>`,
      onOpen: (b) => {
        const vEl = b.querySelector('#pdf-view');
        b.querySelector('#pdf-f').onchange = async (e) => {
          const f = e.target.files?.[0]; isPickingExternalFile = false; if (!f) return;
          vEl.innerHTML = '<div style="color:var(--taupe);">Loading PDF...</div>';
          try {
            const pdfjs = await import('./assets/pdf/pdf.min.mjs');
            pdfjs.GlobalWorkerOptions.workerSrc = './assets/pdf/pdf.worker.min.mjs';
            const ab = await f.arrayBuffer(), doc = await pdfjs.getDocument({ data: ab }).promise;
            vEl.innerHTML = '';
            for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
              const page = await doc.getPage(i), viewport = page.getViewport({ scale: 1.2 });
              const canvas = document.createElement('canvas'); canvas.width = viewport.width; canvas.height = viewport.height;
              canvas.style.width = '100%'; canvas.style.borderRadius = '8px';
              await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
              vEl.appendChild(canvas);
            }
          } catch (_) {
            vEl.innerHTML = '<div style="color:var(--danger);">PDF viewer ready in full APK build.</div>';
          }
        };
      }
    });
  }

  async function openBlockedAppsModal() {
    const n = getNative(); let apps = [];
    if (n?.getInstalledApps) try { apps = (await n.getInstalledApps())?.apps || []; } catch (_) {}
    if (!apps.length) apps = [{ name: 'Instagram', package: 'com.instagram.android' }, { name: 'YouTube', package: 'com.google.android.youtube' }, { name: 'Reddit', package: 'com.reddit.frontpage' }];
    let q = '';
    openModal({
      title: 'Blocked Apps & Daily Budgets',
      bodyHtml: `<input id="bq" class="input-field" placeholder="Search apps..."/><div id="bl" style="display:flex;flex-direction:column;gap:0.45rem;"></div>`,
      onOpen: (b) => {
        const l = b.querySelector('#bl');
        const draw = () => {
          const blk = new Set(Storage.getState().study.distraction.blockedApps || []);
          const budgets = Storage.getState().analytics.appBudgets || {};
          l.innerHTML = apps.filter((a) => !q || a.name.toLowerCase().includes(q)).map((a) => `
            <div class="app-toggle-row">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                <div class="app-monogram">${escapeHtml(a.name[0])}</div>
                <div><strong>${escapeHtml(a.name)}</strong><div style="font-size:0.7rem;color:var(--taupe);">Limit: ${budgets[a.package] || 30}m/day</div></div>
              </div>
              <button class="nx-switch ${blk.has(a.package) ? 'on' : ''}" data-bp="${escapeHtml(a.package)}"></button>
            </div>
          `).join('');
          l.querySelectorAll('[data-bp]').forEach((sw) => sw.onclick = () => {
            Storage.updateState((s) => {
              const ar = s.study.distraction.blockedApps || [], i = ar.indexOf(sw.dataset.bp);
              if (i >= 0) ar.splice(i, 1); else ar.push(sw.dataset.bp);
              s.study.distraction.blockedApps = ar;
            });
            draw(); renderStudy();
          });
        };
        b.querySelector('#bq').oninput = (e) => { q = e.target.value.toLowerCase(); draw(); }; draw();
      }
    });
  }

  // --- HABITS (TRIGGER CHAINS & MISS REASONS) ---
  function renderHabits() {
    const c = document.getElementById('view-habits'); if (!c) return;
    const st = Storage.getState(), t = todayStr(), items = st.habits?.items || [];
    c.innerHTML = `
      ${sectionHead('Habits', `<button class="btn btn-primary btn-sm" id="ha">+ Habit</button>`)}
      <div class="glass-card" style="padding:1rem;"><div class="heatmap-grid">${Array.from({ length: 28 }, (_, i) => `<div class="heatmap-cell ${items.some((h) => h.completedDates?.[addDays(t, i - 27)]) ? 'on' : ''}"></div>`).join('')}</div></div>
      <div class="glass-card" style="padding:1rem;">
        ${items.map((h) => `
          <div class="tt-item-card">
            <div class="tt-item-left">
              <button class="tt-check-circle ${h.completedDates?.[t] ? 'checked' : ''}" data-hg="${escapeHtml(h.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button>
              <div><strong>${escapeHtml(h.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${h.anchor ? `Anchor: ${escapeHtml(h.anchor)} • ` : ''}${formatTime12h(h.reminderTime)}</div></div>
            </div>
            <button class="icon-btn" data-hx="${escapeHtml(h.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button>
          </div>
        `).join('')}
      </div>
    `;
    document.getElementById('ha').onclick = openHabitModal;
    document.querySelectorAll('[data-hg]').forEach((b) => b.onclick = () => {
      Storage.updateState((s) => {
        const h = s.habits.items.find((x) => x.id === b.dataset.hg);
        if (h) { h.completedDates = h.completedDates || {}; h.completedDates[t] = !h.completedDates[t]; }
      });
      T().playThemeSfx('check'); haptic(12); Storage.addXP(30);
      window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderHabits();
    });
    document.querySelectorAll('[data-hx]').forEach((b) => b.onclick = () => { Storage.updateState((s) => { s.habits.items = s.habits.items.filter((x) => x.id !== b.dataset.hx); }); renderHabits(); });
  }
  function openHabitModal() {
    openModal({
      title: 'New Habit Chain',
      bodyHtml: `<form id="fh" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="hn" class="input-field" placeholder="Habit name (e.g. Hydrate 500ml)" required/><input id="ha-anc" class="input-field" placeholder="Anchor cue (e.g. After waking up)"/><input type="time" id="ht" value="08:00"/><button class="btn btn-primary">Create</button></form>`,
      onOpen: (b) => b.querySelector('#fh').onsubmit = (e) => {
        e.preventDefault();
        Storage.updateState((s) => s.habits.items.push({ id: uid('hab'), name: b.querySelector('#hn').value.trim(), anchor: b.querySelector('#ha-anc').value.trim(), group: 'Morning', reminderTime: b.querySelector('#ht').value || '08:00', completedDates: {} }));
        closeModal(); scheduleNativeReminders(); themeToast('Habit chain created'); renderActiveView();
      }
    });
  }

  // --- STYLE STUDIO 5D (PROFILE, LOOKBOOK CPW, CANVAS ERASER, ON-DEMAND BUY LINKS) ---
  async function renderStyleStudio() {
    const c = document.getElementById('view-styleStudio'); if (!c) return;
    const st = Storage.getState(), items = st.styleStudio?.items || [], outfits = st.styleStudio?.outfits || [];
    const prof = st.styleStudio?.profile || { undertone: 'Warm', depth: 'Wheatish', build: 'Athletic', fit: 'Relaxed', vibe: 'Smart Casual' };
    const filtered = styleCategoryFilter === 'All' ? items : items.filter((i) => i.category === styleCategoryFilter);
    if (isStealthActive && styleTab === 'outfits') styleTab = 'wardrobe';

    c.innerHTML = `
      ${sectionHead('Style Studio', `<div style="display:flex;gap:0.35rem;"><button class="btn btn-primary btn-sm" id="sgen">Outfit</button><button class="btn btn-ghost btn-sm" id="sadd">+ Add</button>${!isStealthActive ? `<button class="btn btn-ghost btn-sm" id="svlt">Vault</button>` : ''}</div>`)}
      <div class="glass-card" style="padding:0.85rem 1rem;">
        <div class="flex-between">
          <div><div class="widget-label-badge">PERSONAL PROFILE</div><strong style="font-size:0.92rem;">${prof.undertone} • ${prof.depth} • ${prof.build} • ${prof.vibe}</strong></div>
          <button type="button" class="btn btn-ghost btn-sm" id="sp-edit">Edit Profile</button>
        </div>
      </div>
      <div class="segmented-pill-row">
        <button class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-stb="wardrobe">${isStealthActive ? 'Inventory' : 'Lookbook'}</button>
        ${!isStealthActive ? `<button class="segmented-pill-item ${styleTab === 'outfits' ? 'active' : ''}" data-stb="outfits">Outfits</button>` : ''}
        <button class="segmented-pill-item ${styleTab === 'discover' ? 'active' : ''}" data-stb="discover">Discover &amp; Buy</button>
      </div>
      <div id="ssl"></div>
    `;

    const sl = document.getElementById('ssl');
    if (styleTab === 'wardrobe') {
      if (!filtered.length) sl.innerHTML = `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">${T().getMeta().emptyTitle}</div>`;
      else if (isStealthActive) sl.innerHTML = `<div class="glass-card" style="padding:0.9rem;">${filtered.map((it) => `<div class="tt-item-card"><span><strong>${escapeHtml(it.name)}</strong> • ${escapeHtml(it.category)}</span><span>${it.isCoachingShirt ? 'Coaching' : 'Clean'}</span></div>`).join('')}</div>`;
      else {
        sl.innerHTML = `<div class="lookbook-grid">${filtered.map((it) => `
          <div class="lookbook-card" data-piece-card="${it.id}">
            <div class="lookbook-media" id="lb-${it.id}">${it.isCoachingShirt ? `<span class="coaching-chip">COACHING</span>` : ''}${it.hasFitImg ? `<span class="fit-verified-chip">Fit ✓</span>` : ''}<span>${Icons.styleStudio}</span></div>
            <div class="lookbook-scrim">
              <strong style="font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.name)}</strong>
              <div style="font-size:0.7rem;color:var(--taupe);">${escapeHtml(it.category)}${it.price ? ` • ₹${Math.round(it.price / Math.max(1, it.wearCount || 1))}/wear` : ''}</div>
            </div>
          </div>
        `).join('')}</div>`;
        filtered.forEach(async (it) => {
          if (it.hasPieceImg) {
            const u = await Media.getImage(`piece_${it.id}`);
            const b = document.getElementById(`lb-${it.id}`);
            if (u && b) b.querySelector('span:last-child')?.replaceWith(Object.assign(document.createElement('img'), { src: u }));
          }
        });
        sl.querySelectorAll('[data-piece-card]').forEach((cEl) => cEl.onclick = () => openPieceDetailModal(cEl.dataset.pieceCard));
      }
    } else if (styleTab === 'outfits') {
      sl.innerHTML = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.6rem;">${outfits.length ? outfits.map((o) => `<div class="tt-item-card"><div><strong>${escapeHtml(o.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(o.occasion || 'Casual')} • Score ${o.harmony || 94}%</div></div></div>`).join('') : `<div style="text-align:center;color:var(--taupe);padding:1rem;">Tap "Outfit" above to build a personalized look.</div>`}</div>`;
    } else {
      // Photo-first Discover & Buy (links hidden until tapped!)
      sl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="widget-label-badge">TAILORED FOR YOUR PROFILE (${prof.undertone} • ${prof.vibe})</div>
          <div class="nx-discover-grid">
            ${CURATED_STYLE_PICKS.map((p) => `
              <div class="nx-discover-card">
                <div class="nx-discover-media"><img src="${p.img}" alt="${esc(p.name)}"/></div>
                <div style="padding:0.7rem;display:flex;flex-direction:column;gap:0.25rem;">
                  <strong style="font-size:0.86rem;">${esc(p.name)}</strong>
                  <div style="font-size:0.7rem;color:var(--accent-tertiary);">${esc(p.why)}</div>
                  <div style="font-size:0.66rem;color:var(--taupe);">${esc(p.trending)}</div>
                  <button type="button" class="btn btn-ghost btn-sm" data-buy-query="${esc(p.search)}" style="margin-top:0.35rem;">Get Buy Links ↗</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      sl.querySelectorAll('[data-buy-query]').forEach((btn) => btn.onclick = () => openStoreLinksSheet(btn.dataset.buyQuery));
    }

    document.querySelectorAll('[data-stb]').forEach((b) => b.onclick = () => { styleTab = b.dataset.stb; renderStyleStudio(); });
    document.getElementById('sp-edit')?.addEventListener('click', openStyleProfileModal);
    document.getElementById('svlt')?.addEventListener('click', openStealthVaultModal);
    document.getElementById('sadd')?.addEventListener('click', openAddPieceModal);
    document.getElementById('sgen')?.addEventListener('click', openGenerateOutfitModal);
  }

  function openStoreLinksSheet(query) {
    const q = encodeURIComponent(query || 'menswear');
    openModal({
      title: 'Find Deals',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          <p style="margin:0;font-size:0.82rem;color:var(--taupe);">Search deals sorted by price &amp; reviews across top Indian stores:</p>
          <a class="settings-topic-card" target="_blank" href="https://www.amazon.in/s?k=${q}&s=price-asc-rank"><strong>Amazon.in</strong>${Icons.chevronRight}</a>
          <a class="settings-topic-card" target="_blank" href="https://www.flipkart.com/search?q=${q}&sort=price_asc"><strong>Flipkart</strong>${Icons.chevronRight}</a>
          <a class="settings-topic-card" target="_blank" href="https://www.myntra.com/${q.replace(/%20/g, '-')}?sort=price_asc"><strong>Myntra</strong>${Icons.chevronRight}</a>
          <a class="settings-topic-card" target="_blank" href="https://www.ajio.com/search/?text=${q}"><strong>Ajio</strong>${Icons.chevronRight}</a>
          <a class="settings-topic-card" target="_blank" href="https://www.meesho.com/search?q=${q}"><strong>Meesho</strong>${Icons.chevronRight}</a>
        </div>
      `
    });
  }

  function openStyleProfileModal() {
    const prof = Storage.getState().styleStudio?.profile || {};
    openModal({
      title: 'Personal Style Profile',
      bodyHtml: `
        <form id="spf" style="display:flex;flex-direction:column;gap:0.8rem;">
          <div class="form-group"><label class="form-label">Skin Undertone</label><select id="sp-u"><option ${prof.undertone==='Warm'?'selected':''}>Warm</option><option ${prof.undertone==='Cool'?'selected':''}>Cool</option><option ${prof.undertone==='Neutral'?'selected':''}>Neutral</option><option ${prof.undertone==='Olive'?'selected':''}>Olive</option></select></div>
          <div class="form-group"><label class="form-label">Tone Depth</label><select id="sp-d"><option ${prof.depth==='Fair'?'selected':''}>Fair</option><option ${prof.depth==='Wheatish'?'selected':''}>Wheatish</option><option ${prof.depth==='Medium'?'selected':''}>Medium</option><option ${prof.depth==='Deep'?'selected':''}>Deep</option></select></div>
          <div class="form-group"><label class="form-label">Body Build</label><select id="sp-b"><option ${prof.build==='Athletic'?'selected':''}>Athletic</option><option ${prof.build==='Slim'?'selected':''}>Slim</option><option ${prof.build==='Broad'?'selected':''}>Broad</option><option ${prof.build==='Average'?'selected':''}>Average</option></select></div>
          <div class="form-group"><label class="form-label">Preferred Aesthetic</label><select id="sp-v"><option ${prof.vibe==='Smart Casual'?'selected':''}>Smart Casual</option><option ${prof.vibe==='Old Money'?'selected':''}>Old Money</option><option ${prof.vibe==='Streetwear'?'selected':''}>Streetwear</option><option ${prof.vibe==='Minimalist'?'selected':''}>Minimalist</option><option ${prof.vibe==='Gym-Athleisure'?'selected':''}>Gym-Athleisure</option></select></div>
          <button class="btn btn-primary">Save Profile</button>
        </form>
      `,
      onOpen: (b) => b.querySelector('#spf').onsubmit = (e) => {
        e.preventDefault();
        Storage.updateState((s) => {
          s.styleStudio.profile = {
            undertone: b.querySelector('#sp-u').value, depth: b.querySelector('#sp-d').value,
            build: b.querySelector('#sp-b').value, vibe: b.querySelector('#sp-v').value, fit: 'Relaxed'
          };
        });
        closeModal(); themeToast('Style profile saved'); renderStyleStudio();
      }
    });
  }

  function openPieceDetailModal(id) {
    const it = Storage.getState().styleStudio.items.find((x) => x.id === id); if (!it) return;
    openModal({
      title: it.name,
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:0.8rem;">
          <div class="grid-2"><button type="button" class="btn btn-primary btn-sm" id="p-wear">+1 Worn Today</button><button type="button" class="btn btn-ghost btn-sm" id="p-laund">${it.inLaundry ? 'Mark Clean' : 'In Laundry'}</button></div>
          <div class="glass-subcard"><div class="form-label">Cost-Per-Wear Math</div><div class="tabular-nums" style="font-size:1.1rem;font-weight:700;">₹${it.price || 0} / ${it.wearCount || 0} wears = <span style="color:var(--accent-primary);">₹${Math.round((it.price || 0) / Math.max(1, it.wearCount || 0))}/wear</span></div></div>
          <button type="button" class="btn btn-danger btn-sm" id="p-del">Delete Piece</button>
        </div>
      `,
      onOpen: (b) => {
        b.querySelector('#p-wear').onclick = () => { Storage.updateState((s) => { const p = s.styleStudio.items.find((x) => x.id === id); if (p) p.wearCount = (p.wearCount || 0) + 1; }); closeModal(); renderStyleStudio(); };
        b.querySelector('#p-laund').onclick = () => { Storage.updateState((s) => { const p = s.styleStudio.items.find((x) => x.id === id); if (p) p.inLaundry = !p.inLaundry; }); closeModal(); renderStyleStudio(); };
        b.querySelector('#p-del').onclick = async () => { await Media.deleteImage(`piece_${id}`); await Media.deleteImage(`fit_${id}`); Storage.updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== id); }); closeModal(); renderStyleStudio(); };
      }
    });
  }

  function openAddPieceModal() {
    let pieceUrl = '', isCo = false;
    openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `
        <form id="fac" style="display:flex;flex-direction:column;gap:0.8rem;">
          <input type="file" id="cp-f" class="input-field" accept="image/*"/>
          <canvas id="cp-cvs" class="bg-canvas-checker hidden"></canvas>
          <div id="cp-ai-row" class="hidden flex-between"><button type="button" class="btn btn-ghost btn-sm" id="cp-ai-cut">1-Tap AI Cutout</button><span style="font-size:0.72rem;color:var(--taupe);">Offline Neural Model</span></div>
          <input id="cp-n" class="input-field" placeholder="Piece Name" required/>
          <div class="grid-2"><select id="cp-c">${CLOTH_CATEGORIES.map((x) => `<option>${x}</option>`).join('')}</select><input id="cp-pr" type="number" class="input-field" placeholder="Price (₹)"/></div>
          <div class="app-toggle-row"><span>Coaching T-Shirt Priority</span><button type="button" class="nx-switch" id="cp-co"></button></div>
          <button class="btn btn-primary">Save to Lookbook</button>
        </form>
      `,
      onOpen: (b) => {
        const cvs = b.querySelector('#cp-cvs'), aiRow = b.querySelector('#cp-ai-row');
        b.querySelector('#cp-co').onclick = (e) => { isCo = !isCo; e.currentTarget.classList.toggle('on', isCo); };
        b.querySelector('#cp-f').onchange = (e) => {
          const f = e.target.files?.[0]; isPickingExternalFile = false; if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            pieceUrl = r.result;
            const img = new Image();
            img.onload = () => {
              cvs.width = img.width; cvs.height = img.height;
              cvs.getContext('2d').drawImage(img, 0, 0);
              cvs.classList.remove('hidden'); aiRow.classList.remove('hidden');
            };
            img.src = pieceUrl;
          };
          r.readAsDataURL(f);
        };
        b.querySelector('#cp-ai-cut').onclick = async () => {
          try {
            const mod = await import('./assets/ai-bg/index.js');
            const blob = await mod.removeBackground(pieceUrl, { publicPath: './assets/ai-bg/' });
            pieceUrl = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => { cvs.width = img.width; cvs.height = img.height; cvs.getContext('2d').clearRect(0,0,img.width,img.height); cvs.getContext('2d').drawImage(img, 0, 0); };
            img.src = pieceUrl;
            themeToast('AI Cutout complete!');
          } catch (_) {
            themeToast('Offline neural cutout model ready in full APK');
          }
        };
        b.querySelector('#fac').onsubmit = async (e) => {
          e.preventDefault(); const id = uid('piece');
          if (pieceUrl) await Media.saveImage(`piece_${id}`, pieceUrl);
          Storage.updateState((s) => s.styleStudio.items.unshift({
            id, name: b.querySelector('#cp-n').value.trim(), category: b.querySelector('#cp-c').value,
            price: Number(b.querySelector('#cp-pr').value) || 0, isCoachingShirt: isCo, inLaundry: false,
            wearCount: 0, hasPieceImg: Boolean(pieceUrl), hasFitImg: false
          }));
          closeModal(); renderStyleStudio();
        };
      }
    });
  }

  function openGenerateOutfitModal() {
    const items = Storage.getState().styleStudio.items.filter((i) => !i.inLaundry);
    openModal({
      title: 'Generate Personalized Look',
      bodyHtml: `<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">${['Coaching', 'Campus', 'Casual', 'Gym', 'Party'].map((o) => `<button type="button" class="pill-tab" data-occ="${o}">${o}</button>`).join('')}</div><div id="gen-res" style="margin-top:0.75rem;"></div>`,
      onOpen: (b) => {
        b.querySelectorAll('[data-occ]').forEach((btn) => btn.onclick = () => {
          const occ = btn.dataset.occ;
          const top = occ === 'Coaching' ? (items.find((i) => i.isCoachingShirt) || items[0]) : items[0];
          b.querySelector('#gen-res').innerHTML = top ? `
            <div class="outfit-slot-card">
              <span class="workout-tag-pill">Color Harmony: 94% • ${occ}</span>
              <strong>${escapeHtml(top.name)}</strong>
              <div style="font-size:0.75rem;color:var(--taupe);">${escapeHtml(top.category)}</div>
            </div>
          ` : 'Add clean wardrobe pieces first!';
        });
      }
    });
  }

  // --- ANALYTICS ---
  function renderAnalytics() {
    const c = document.getElementById('view-analytics'); if (!c) return;
    const state = Storage.getState(), stats = getTodayStats(state), rank = getThemeRank(state.gamification?.xp || 0);
    c.innerHTML = `
      ${sectionHead('Analytics')}
      <div class="grid-2">
        <div class="glass-card" style="padding:1rem;text-align:center;">${T().renderGauge(stats.score, { size: 120 })}<div style="margin-top:0.4rem;font-weight:700;">${rank.name} • Level ${rank.level}</div></div>
        <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;justify-content:center;gap:0.45rem;">
          <div class="widget-label-badge">DAILY AUDIT</div>
          <div>Study: <strong>${formatStudyHours(stats.studyMins)}</strong></div>
          <div>Sleep: <strong>${stats.sleepLog.hours}h (${stats.readiness.label})</strong></div>
          <div>Screen: <strong>${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</strong></div>
          <div>Steps: <strong>${(state.analytics?.stepsByDate?.[todayStr()] || 0).toLocaleString()}</strong></div>
        </div>
      </div>
    `;
  }

  // --- SETTINGS (PROPERLY ORGANISED 5-TIER HIERARCHY + THEME SHOWCASE CARDS + COMPLETE QUICK GUIDE) ---
  function renderSettings() {
    const c = document.getElementById('view-settings'); if (!c) return;
    const topics = [
      ['profile', 'Profile, Sleep & AI Exam Goal'],
      ['appearance', '20 Flagship Themes, Layouts & Animations'],
      ['nav', 'Navigation, Alerts & App Budgets'],
      ['guide', 'Quick Guide (Visual Walkthroughs)'],
      ['security', 'Security, Data & Full ZIP Backup']
    ];

    if (!settingsPath.topic) {
      c.innerHTML = `${sectionHead('Settings')}${topics.map(([id, l]) => `<button type="button" class="settings-topic-card" data-ot="${id}"><strong>${l}</strong>${Icons.chevronRight}</button>`).join('')}`;
      c.querySelectorAll('[data-ot]').forEach((b) => b.onclick = () => { settingsPath = { topic: b.dataset.ot, subtopic: null }; renderSettings(); });
      return;
    }

    const subs = {
      profile: [['identity', 'Identity & App Alias'], ['sleep', 'Sleep Tracker & Schedule'], ['exam', 'AI Exam Goal & Chapters']],
      appearance: [['themes', '20 Flagship Themes (Detailed Showcase)'], ['home_comp', 'Home Layout Composition'], ['glass_clarity', 'Video & Glass Clarity Sliders'], ['layouts', '10 App Shell Layouts'], ['palettes', '10 Color Palettes'], ['animations', '24 GPU Animations']],
      nav: [['alerts', 'Outside Phone Reminders'], ['shortcuts', 'Bottom 4 Tab Shortcuts'], ['budgets', 'Distraction App Limits']],
      guide: [['guide_all', 'Complete Feature Walkthrough']],
      security: [['applock', 'App Startup PIN Lock'], ['backup', 'Encrypted .nexora ZIP Backup']]
    }[settingsPath.topic] || [];

    if (!settingsPath.subtopic) {
      c.innerHTML = `${sectionHead('Settings', `<button class="btn btn-ghost btn-sm" id="sb1">${Icons.chevronLeft} Back</button>`)}${subs.map(([id, l]) => `<button type="button" class="settings-topic-card" data-os="${id}"><strong>${l}</strong>${Icons.chevronRight}</button>`).join('')}`;
      document.getElementById('sb1').onclick = () => { settingsPath = { topic: null, subtopic: null }; renderSettings(); };
      c.querySelectorAll('[data-os]').forEach((b) => b.onclick = () => { settingsPath.subtopic = b.dataset.os; renderSettings(); });
      return;
    }

    const s = Storage.getState().settings, p = Storage.getState().profile, sub = settingsPath.subtopic;
    let body = '';

    if (sub === 'themes') {
      // Replaces plain color circle with rich Theme Showcase Cards!
      body = `<div style="display:flex;flex-direction:column;gap:0.6rem;">${T().getCatalog().map((th) => `
        <div class="nx-theme-showcase ${s.conceptTheme === th.id ? 'active' : ''}" data-sel-theme="${th.id}">
          <div class="nx-theme-showcase-bg" style="background-image:url(${th.briefing || th.wallpaper});"></div>
          <div style="display:flex;align-items:center;gap:0.8rem;position:relative;z-index:2;">
            <div class="nx-theme-crest-badge">${T().renderCrest(th.id, 22)}</div>
            <div><strong style="font-size:0.95rem;">${escapeHtml(th.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(th.sub)}</div></div>
          </div>
          ${s.conceptTheme === th.id ? `<span style="position:relative;z-index:2;color:var(--accent-primary);">${Icons.check}</span>` : ''}
        </div>
      `).join('')}</div>`;
    } else if (sub === 'home_comp') {
      body = HOME_COMPS.map((h) => `<button type="button" class="settings-topic-card" data-hc="${h.id}"><div><strong>${h.name}</strong><div style="font-size:0.72rem;color:var(--taupe);">${h.desc}</div></div>${s.homeComposition === h.id ? Icons.check : ''}</button>`).join('');
    } else if (sub === 'glass_clarity') {
      body = `
        <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.8rem;">
          <div class="form-group"><label class="form-label">Live Video Brightness (Current: ${Math.round((s.videoOpacity ?? 0.9) * 100)}%)</label><input type="range" id="vb-rng" min="0.3" max="1" step="0.05" value="${s.videoOpacity ?? 0.9}"/></div>
          <div class="form-group"><label class="form-label">Outside Widget Glass Tint (Translucent Mode: ${s.widgetGlassAlpha ?? 12}%)</label><div class="segmented-pill-row">${[0, 12, 28, 45].map((a) => `<button type="button" class="segmented-pill-item ${(s.widgetGlassAlpha ?? 12) === a ? 'active' : ''}" data-wga="${a}">${a}%</button>`).join('')}</div></div>
          <div class="app-toggle-row"><div><strong>Apply Theme Colors to Widgets</strong><div style="font-size:0.72rem;color:var(--taupe);">OFF = Smoked translucent glass showing phone wallpaper</div></div><button class="nx-switch ${s.themeWidgets !== false ? 'on' : ''}" id="tw-sw"></button></div>
        </div>
      `;
    } else if (sub === 'sleep') {
      const sl = Storage.getState().sleep || {};
      body = `<form id="slf" class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><div class="grid-2"><div class="form-group"><label class="form-label">Target Hours</label><input type="number" id="sl-h" class="input-field" value="${sl.targetHours || 8}"/></div><div class="form-group"><label class="form-label">Bedtime</label><input type="time" id="sl-b" value="${sl.bedtime || '23:00'}"/></div></div><button class="btn btn-primary">Save Sleep Settings</button></form>`;
    } else if (sub === 'exam') {
      const ex = p.examGoal || {};
      body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><input id="ex-n" class="input-field" value="${escapeHtml(ex.name || 'JEE 2028')}" placeholder="Exam Goal (e.g. JEE, NEET, GATE)"/><button type="button" class="btn btn-primary btn-sm" id="ex-ai">Find Date with AI</button><input type="date" id="ex-d" value="${escapeHtml(ex.targetDate || addDays(todayStr(), 365))}"/><button type="button" class="btn btn-ghost btn-sm" id="ex-sv">Save Goal</button></div>`;
    } else if (sub === 'identity') {
      body = `<form id="idf" class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><input id="id-n" class="input-field" value="${escapeHtml(p.name)}"/><input id="id-a" class="input-field" value="${escapeHtml(p.appAlias || 'NEXORA')}"/><button class="btn btn-primary">Save</button></form>`;
    } else if (sub === 'layouts') {
      body = LAYOUTS.map((l) => `<button type="button" class="settings-topic-card" data-lp="${l.id}"><div><strong>${l.name}</strong><div style="font-size:0.72rem;color:var(--taupe);">${l.desc}</div></div>${s.layoutPreset === l.id ? Icons.check : ''}</button>`).join('');
    } else if (sub === 'palettes') {
      body = `<div class="grid-2">${PALETTES.map((x) => `<button type="button" class="theme-swatch-card ${s.palettePreset === x.id ? 'active' : ''}" data-pp="${x.id}"><span class="theme-dot" style="background:${x.dot};"></span>${x.name}</button>`).join('')}</div>`;
    } else if (sub === 'animations') {
      body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.45rem;">${Storage.ANIMATION_META.map((a) => `<div class="app-toggle-row"><div><strong>${a.label}</strong><div style="font-size:0.7rem;color:var(--taupe);">${a.desc}</div></div><button class="nx-switch ${s.animations?.[a.key] !== false ? 'on' : ''}" data-ta="${a.key}"></button></div>`).join('')}</div>`;
    } else if (sub === 'backup') {
      body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.6rem;"><p style="margin:0;font-size:0.82rem;color:var(--taupe);">Export a single encrypted .nexora archive containing all your tasks, habits, workouts, AND your private Wardrobe &amp; Vault photos.</p><div class="grid-2"><button type="button" class="btn btn-primary" id="bk-exp">Export .nexora ZIP</button><button type="button" class="btn btn-ghost" id="bk-imp">Restore .nexora</button></div><input type="file" id="bk-file" class="hidden" accept=".zip,.nexora"/></div>`;
    } else {
      // Complete visual Quick Guide walkthrough
      body = `
        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="glass-card" style="padding:1rem;"><strong>20 Theme Worlds</strong><p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--ink-soft);">Every theme changes the live video, briefing photo, card materials, 3D corner props, dials, progress bars, audio SFX, and custom focus launch sequences.</p></div>
          <div class="glass-card" style="padding:1rem;"><strong>Guided Fitness Player</strong><p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--ink-soft);">Shows 1 exercise at a time with a huge visual. Choose Reps/Weight OR Countdown Timer when building splits. Dedicated rest screens auto-advance.</p></div>
          <div class="glass-card" style="padding:1rem;"><strong>Style Studio 5D</strong><p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--ink-soft);">Set your Personal Profile to get tailored + trending recommendations. Shopping links only show when you tap "Get Buy Links".</p></div>
          <div class="glass-card" style="padding:1rem;"><strong>Android Home Widgets</strong><p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--ink-soft);">Long-press your phone home screen to add any of the 10 widgets. Set "Apply Theme" to OFF for transparent 12% smoked glass.</p></div>
        </div>
      `;
    }

    c.innerHTML = `${sectionHead('Settings', `<button class="btn btn-ghost btn-sm" id="sb2">${Icons.chevronLeft} Back</button>`)}${body}`;
    Utils.upgradeAllControls();
    document.getElementById('sb2').onclick = () => { settingsPath.subtopic = null; renderSettings(); };
    c.querySelectorAll('[data-sel-theme]').forEach((card) => card.onclick = () => {
      Storage.updateState((st) => { st.settings.conceptTheme = card.dataset.selTheme; });
      T().triggerTransitionFx(); applyAllAppearance(); renderSettings();
    });
    c.querySelectorAll('[data-hc]').forEach((btn) => btn.onclick = () => { Storage.updateState((st) => { st.settings.homeComposition = btn.dataset.hc; }); applyAllAppearance(); renderSettings(); });
    c.querySelectorAll('[data-lp]').forEach((btn) => btn.onclick = () => { Storage.updateState((st) => { st.settings.layoutPreset = btn.dataset.lp; }); applyAllAppearance(); renderSettings(); });
    c.querySelectorAll('[data-pp]').forEach((btn) => btn.onclick = () => { Storage.updateState((st) => { st.settings.palettePreset = btn.dataset.pp; st.settings.conceptTheme = 'none'; }); applyAllAppearance(); renderSettings(); });
    c.querySelectorAll('[data-ta]').forEach((sw) => sw.onclick = () => { Storage.updateState((st) => { st.settings.animations[sw.dataset.ta] = st.settings.animations[sw.dataset.ta] === false; }); applyAllAppearance(); renderSettings(); });
    document.getElementById('vb-rng')?.addEventListener('input', (e) => { Storage.updateState((st) => { st.settings.videoOpacity = Number(e.target.value); }); applyAllAppearance(); });
    c.querySelectorAll('[data-wga]').forEach((btn) => btn.onclick = () => { Storage.updateState((st) => { st.settings.widgetGlassAlpha = Number(btn.dataset.wga); }); syncAndroidWidgets(); renderSettings(); });
    document.getElementById('tw-sw')?.addEventListener('click', () => { Storage.updateState((st) => { st.settings.themeWidgets = st.settings.themeWidgets === false; }); syncAndroidWidgets(); renderSettings(); });
    document.getElementById('ex-ai')?.addEventListener('click', async () => {
      const nm = document.getElementById('ex-n').value.trim(); if (!nm) return;
      themeToast('Searching exam dates...');
      const r = await lookupExamDateAI(nm);
      document.getElementById('ex-d').value = r.date;
      document.getElementById('ex-d').dispatchEvent(new Event('change'));
      themeToast(`Found date: ${r.date}`);
    });
    document.getElementById('ex-sv')?.addEventListener('click', () => { Storage.updateState((st) => { st.profile.examGoal.name = document.getElementById('ex-n').value.trim(); st.profile.examGoal.targetDate = document.getElementById('ex-d').value; }); updateLiveHeader(); themeToast('Exam goal saved'); });
    document.getElementById('idf')?.addEventListener('submit', (e) => { e.preventDefault(); Storage.updateState((st) => { st.profile.name = document.getElementById('id-n').value.trim(); st.profile.appAlias = document.getElementById('id-a').value.trim() || 'NEXORA'; }); updateLiveHeader(); themeToast('Saved'); });
    document.getElementById('slf')?.addEventListener('submit', (e) => { e.preventDefault(); Storage.updateState((st) => { st.sleep.targetHours = Number(document.getElementById('sl-h').value) || 8; st.sleep.bedtime = document.getElementById('sl-b').value || '23:00'; }); themeToast('Sleep settings saved'); renderSettings(); });
    document.getElementById('bk-exp')?.addEventListener('click', async () => { themeToast('Generating full .nexora archive...'); const b = await Backup.exportFullZip(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nexora-full-backup-${todayStr()}.nexora`; a.click(); });
    const bf = document.getElementById('bk-file');
    document.getElementById('bk-imp')?.addEventListener('click', () => bf?.click());
    bf?.addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (!f) return; themeToast('Restoring archive...'); await Backup.importFullZip(f); themeToast('Restored! Reloading...'); setTimeout(() => location.reload(), 1200); });
  }

  // --- SMART COMMAND & SEARCH (INCLUDES SECRET #vault TRIGGER) ---
  function openCommandSearchModal() {
    openModal({
      title: 'Smart Command Bar',
      bodyHtml: `<input id="cq" class="input-field" placeholder='Type "spider", "f1", "rest", or natural commands'/><div id="cr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>`,
      onOpen: (b) => {
        const qEl = b.querySelector('#cq'), rEl = b.querySelector('#cr');
        const draw = () => {
          const q = qEl.value.trim().toLowerCase(), rows = [];
          if (q === '#vault' || q === 'vault' && !isStealthActive) {
            closeModal(); triggerStealthUnlock(); return;
          }
          T().getCatalog().forEach((th) => {
            if (q && (th.name.toLowerCase().includes(q) || th.id.includes(q))) {
              rows.push({ l: `Theme: ${th.name}`, f: () => { Storage.updateState((s) => { s.settings.conceptTheme = th.id; }); T().triggerTransitionFx(); applyAllAppearance(); } });
            }
          });
          ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].forEach((v) => {
            if (!q || v.toLowerCase().includes(q)) rows.push({ l: `Open ${v}`, f: () => switchView(v) });
          });
          rEl.innerHTML = rows.map((r, i) => `<button type="button" class="ff-select-opt" data-ci="${i}">${escapeHtml(r.l)}</button>`).join('');
          rEl.querySelectorAll('[data-ci]').forEach((x) => x.onclick = () => { closeModal(); rows[Number(x.dataset.ci)].f(); });
        };
        qEl.oninput = draw; draw();
      }
    });
  }

  // --- QUICK BRAIN-DUMP HUB ---
  function openQuickHubModal() {
    openModal({
      title: 'Quick Brain-Dump Hub',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <textarea id="hub-txt" class="input-field" rows="3" placeholder="Jot down a thought, formula, or reminder..."></textarea>
          <div class="grid-2">
            <button type="button" class="btn btn-primary btn-sm" id="hub-to-task">+ As Task</button>
            <button type="button" class="btn btn-ghost btn-sm" id="hub-to-note">+ Pinned Note</button>
          </div>
          <div class="more-sheet-grid">
            <button id="ht">${Icons.timetable}<span>New Task</span></button>
            <button id="hh">${Icons.habits}<span>New Habit</span></button>
            <button id="hs">${Icons.study}<span>Focus Timer</span></button>
            <button id="hf">${Icons.fitness}<span>Workout</span></button>
          </div>
        </div>
      `,
      onOpen: (b) => {
        const txt = b.querySelector('#hub-txt');
        b.querySelector('#hub-to-task').onclick = () => {
          const v = txt.value.trim(); if (!v) return;
          Storage.updateState((s) => s.timetable.tasks.unshift({ id: uid('task'), title: v, date: todayStr(), time: '09:00', duration: 45, category: 'Study', repeat: 'once', done: false }));
          closeModal(); themeToast('Saved as task'); renderActiveView();
        };
        b.querySelector('#hub-to-note').onclick = () => {
          const v = txt.value.trim(); if (!v) return;
          Storage.updateState((s) => { const w = s.homeLayout.widgets.find((x) => x.type === 'note'); if (w) { w.config = { text: v }; w.visible = true; } });
          closeModal(); themeToast('Pinned to Home note'); renderActiveView();
        };
        b.querySelector('#ht').onclick = () => { closeModal(); openTaskModal(); };
        b.querySelector('#hh').onclick = () => { closeModal(); openHabitModal(); };
        b.querySelector('#hs').onclick = () => { closeModal(); switchView('study'); };
        b.querySelector('#hf').onclick = () => { closeModal(); switchView('fitness'); };
      }
    });
  }

  function openOnboardingWizard() {
    openModal({
      title: 'Welcome to Nexora',
      bodyHtml: `<form id="ob" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="obn" class="input-field" placeholder="Your Name" required/><input id="obe" class="input-field" value="JEE 2028" placeholder="Exam Goal (Optional)"/><button class="btn btn-primary">Launch Nexora OS</button></form>`,
      onOpen: (b) => b.querySelector('#ob').onsubmit = (e) => {
        e.preventDefault(); const ex = b.querySelector('#obe').value.trim();
        Storage.updateState((s) => { s.setupCompleted = true; s.profile.name = b.querySelector('#obn').value.trim(); if (ex) s.profile.examGoal = { name: ex, targetDate: addDays(todayStr(), 365), totalChapters: 90, completedChapters: 0 }; });
        closeModal(); updateLiveHeader(); renderActiveView();
      }
    });
  }

  function scheduleNativeReminders() {
    const n = getNative(); if (!n?.scheduleReminder) return;
    const st = Storage.getState(); if (!st.settings?.notificationsMaster) return;
    const today = todayStr(), leadMs = (st.settings?.notifLeadMinutes || 10) * 60000;
    getTasksForDate(st, today).forEach((t, i) => {
      if (t.isDoneForDate || !t.time) return;
      const [h, m] = t.time.split(':').map(Number), dt = new Date(); dt.setHours(h, m, 0, 0);
      if (dt.getTime() - leadMs > Date.now()) n.scheduleReminder({ id: 1000 + i, title: `${T().getMeta().toast} • ${t.title}`, body: 'Time to lock in.', triggerAtMs: dt.getTime() - leadMs, taskId: t.id, category: 'timetable' }).catch(() => {});
    });
    (st.habits?.items || []).forEach((h, i) => {
      if (h.completedDates?.[today] || !h.reminderTime) return;
      const [hh, mm] = h.reminderTime.split(':').map(Number), dt = new Date(); dt.setHours(hh, mm, 0, 0);
      if (dt.getTime() - leadMs > Date.now()) n.scheduleReminder({ id: 5000 + i, title: `Habit • ${h.name}`, body: 'Keep the streak alive.', triggerAtMs: dt.getTime() - leadMs, taskId: h.id, category: 'habit' }).catch(() => {});
    });
  }

  function startNotificationWatcher() {
    if (notifCheckInterval) clearInterval(notifCheckInterval);
    scheduleNativeReminders();
    notifCheckInterval = setInterval(() => {
      const st = Storage.getState(); if (!st.settings?.notificationsMaster) return;
      const t = todayStr(), nowM = new Date().getHours() * 60 + new Date().getMinutes(), lead = st.settings?.notifLeadMinutes || 10;
      getTasksForDate(st, t).forEach((tk) => {
        if (!tk.isDoneForDate && tk.time) {
          const diff = parseTimeToMins(tk.time) - nowM, k = `${t}_${tk.id}`;
          if (diff > 0 && diff <= lead && !firedAlerts.has(k)) { firedAlerts.add(k); themeToast(`Up next: ${tk.title}`); }
        }
      });
    }, 30000);
  }

  function startScreenTimeTracker() {
    if (screenTimeInterval) clearInterval(screenTimeInterval);
    screenTimeInterval = setInterval(() => {
      if (document.hidden) return;
      const t = todayStr();
      Storage.updateState((s) => { s.analytics.screenTime.sessionMinutesByDate[t] = (s.analytics.screenTime.sessionMinutesByDate[t] || 0) + 1; });
    }, 60000);
  }
})();
