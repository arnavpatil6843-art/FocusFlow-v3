/**
 * Focusflow/js/app.js — Nexora V9.1 Complete Application Engine
 * • Bulletproof Stealth Mode (setPointerCapture + header slide tracking + file-picker relock guard)
 * • All 20 Themes wired (Card 1 Briefing fade, Card 2 Texture, Card 3 Blueprint, 3D Corner Props, Canvas FX)
 * • Precision Home Widget Inspector, Timetable, Study + Focus Shield, Habits, Style Studio, Analytics, Settings
 */
(function () {
  'use strict';

  const { Storage, Utils, Icons, Media } = window.FF;
  const { uid, todayStr, addDays, formatTime12h, parseTimeToMins, escapeHtml, hashPin, haptic, playTone, showToast, openModal, closeModal } = Utils;
  const T = () => window.NexoraThemes || {
    getMeta: () => ({ toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'BREAK', emptyTitle: 'All clear.' }),
    getTheme: () => ({}), getCatalog: () => [],
    renderGauge: (p, o = {}) => `<div style="font-size:1.8rem;font-weight:700;">${o.centerText || Math.round(p) + '%'}</div>`,
    renderBar: (p) => `<div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.max(0, Math.min(100, p))}%;"></div></div>`,
    renderBlueprint: () => '', renderCardProps: () => '', mountEffects: () => {}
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
    { id: 'nebula-bento', name: 'Nebula Bento', desc: '12-col desktop / 2-col mobile bento + frosted rail' },
    { id: 'orbital-dock', name: 'Orbital Dock', desc: 'Centered flow + floating capsule dock' },
    { id: 'valkyrie-hud', name: 'Valkyrie HUD', desc: 'Slim icon rail + edge bottom bar' },
    { id: 'horizon-top', name: 'Horizon Top-Nav', desc: 'Full-width unified top navigation' },
    { id: 'monolith-split', name: 'Monolith Split', desc: 'Wide split telemetry command deck' },
    { id: 'aether-spatial', name: 'Aether Spatial', desc: 'Detached ultra-rounded floating glass' },
    { id: 'swiss-grid', name: 'Swiss Grid', desc: 'Flat architectural noir + hairlines' },
    { id: 'hyperion-thumb', name: 'Hyperion Thumb-Arc', desc: 'Bottom-right ergonomic mobile reach' },
    { id: 'chrono-spine', name: 'Chrono Spine', desc: 'Right-rail mirror workspace' },
    { id: 'obsidian-nano', name: 'Obsidian Nano', desc: 'Fullscreen canvas + single launcher pill' }
  ];

  const CLOTH_CATEGORIES = [
    'Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts', 'Sweaters',
    'Jackets', 'Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts',
    'Sneakers', 'Crocs', 'Slides', 'Formal Shoes', 'Watches', 'Caps', 'Bags', 'Accessories'
  ];

  const WIDGET_CATALOG = [
    { type: 'briefing', title: 'Daily Briefing', desc: 'Theme photo fade & readiness', defaultSize: 'full' },
    { type: 'daily_score', title: 'Daily Progress Score', desc: 'Material texture, themed bar & score', defaultSize: 'full' },
    { type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Blueprint watermark, SVG dial & dock', defaultSize: 'full' },
    { type: 'exam_goal', title: 'Exam Goal', desc: 'AI-found exam date & countdown', defaultSize: 'small' },
    { type: 'study', title: 'Study Dial', desc: 'Daily hours & active timer', defaultSize: 'small' },
    { type: 'timetable', title: "Today's Timetable", desc: 'Tasks & quick add', defaultSize: 'full' },
    { type: 'fitness', title: 'Fitness & Recovery', desc: 'Streak & workout launch', defaultSize: 'small' },
    { type: 'habits', title: 'Habit Rhythm', desc: 'Quick-toggle habits', defaultSize: 'small' },
    { type: 'screentime', title: 'Screen Time & Shield', desc: 'Active time & blocked count', defaultSize: 'full' },
    { type: 'note', title: 'Pinned Note', desc: 'Quick scratchpad card', defaultSize: 'small' },
    { type: 'countdown', title: 'Goal Countdown', desc: 'Days to any custom milestone', defaultSize: 'small' }
  ];

  const getNative = () => window.Capacitor?.Plugins?.NexoraNative || null;
  const themeToast = (msg, dur = 3200, act = null) => showToast(`${T().getMeta().toast} • ${msg}`, dur, act);
  const spanCls = (w) => { const s = w.width || (w.size === 'small' || w.size === 'bento-span-4' ? 'half' : 'full'); return s === 'half' ? 'bento-span-4' : 'bento-span-12'; };
  const heightCls = (w) => { const h = w.height || 'med'; return h === 'short' ? 'bento-h-short' : h === 'tall' ? 'bento-h-tall' : 'bento-h-med'; };
  const sectionHead = (title, extra = '') => `<div class="home-section-header"><div class="section-title-row"><h2 class="home-section-title">${escapeHtml(title)}</h2><div class="section-theme-stripe"></div></div>${extra}</div>`;

  // --- BOOT ---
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
    root.setAttribute('data-glass', s.glassStyle || 'frosted');
    root.setAttribute('data-corners', s.cornerStyle || 'editorial');
    root.setAttribute('data-font', s.fontPreset || 'editorial');
    root.setAttribute('data-density', s.uiDensity || 'balanced');
    root.setAttribute('data-motion', s.motionSpeed || 'silky');
    root.setAttribute('data-ambient', s.ambientStyle || 'orbs');

    root.style.setProperty('--theme-briefing-img', th?.briefing ? `url("../${th.briefing}")` : 'none');
    root.style.setProperty('--theme-texture-img', th?.texture ? `url("../${th.texture}")` : 'none');

    const anims = s.animations || {};
    Storage.ANIMATION_META.forEach((m) => root.setAttribute(`data-anim-${m.key}`, anims[m.key] === false ? 'off' : 'on'));
    try {
      localStorage.setItem('nexora_theme', pal.id);
      localStorage.setItem('nexora_concept', conceptId);
      localStorage.setItem('nexora_layout', s.layoutPreset || 'nebula-bento');
      localStorage.setItem('nexora_glass', s.glassStyle || 'frosted');
      localStorage.setItem('nexora_corners', s.cornerStyle || 'editorial');
      localStorage.setItem('nexora_font', s.fontPreset || 'editorial');
      localStorage.setItem('nexora_density', s.uiDensity || 'balanced');
      localStorage.setItem('nexora_motion', s.motionSpeed || 'silky');
      localStorage.setItem('nexora_ambient', s.ambientStyle || 'orbs');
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
    wrap.innerHTML = shortcuts.map((v) => `<button type="button" class="mobile-nav-btn ${activeView === v ? 'active' : ''}" data-view="${v}">${Icons[v] || Icons.home}<span>${labels[v] || v}</span></button>`).join('') +
      `<button type="button" class="mobile-nav-btn" id="open-more-tab-btn">${Icons.more}<span>More</span></button>`;
    wrap.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => switchView(b.dataset.view));
    document.getElementById('open-more-tab-btn')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('more-sheet-backdrop')?.classList.remove('hidden'); });
  }

  function updateLiveHeader() {
    const state = Storage.getState(), p = state.profile || {}, name = (p.name || 'Friend').trim() || 'Friend', alias = (p.appAlias || 'NEXORA').trim() || 'NEXORA';
    const now = new Date(), stats = getTodayStats(state);
    if (document.getElementById('brand-wordmark')) document.getElementById('brand-wordmark').textContent = alias;
    if (document.getElementById('brand-avatar-badge')) document.getElementById('brand-avatar-badge').textContent = alias.charAt(0).toUpperCase();
    if (document.getElementById('header-avatar')) document.getElementById('header-avatar').textContent = name.charAt(0).toUpperCase();
    if (document.getElementById('header-date')) document.getElementById('header-date').textContent = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const gEl = document.getElementById('header-greeting');
    if (gEl) {
      const persona = p.headerPersona || 'greeting';
      if (persona === 'clock') gEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      else if (persona === 'exam' && p.examGoal?.targetDate) gEl.textContent = `${p.examGoal.name} • ${getExamDaysLeft(p.examGoal.targetDate)}d left`;
      else if (persona === 'alignment') gEl.textContent = `Score ${stats.score}% • ${formatStudyHours(stats.studyMins)}`;
      else { const hr = now.getHours(); gEl.textContent = `${hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, ${name}`; }
    }
    const subEl = document.getElementById('header-persona-sub');
    if (subEl) { subEl.textContent = p.headerMantra || ''; subEl.classList.toggle('hidden', !p.headerMantra); }
    const ticker = document.getElementById('mobile-nav-ticker');
    if (ticker) ticker.textContent = `SCORE ${stats.score}% • STUDY ${formatStudyHours(stats.studyMins)} • ${stats.fitStreak}D`;
    const splitTel = document.getElementById('nav-live-telemetry');
    if (splitTel) splitTel.innerHTML = `<div style="font-weight:700;color:var(--accent-primary);">Score ${stats.score}%</div><div style="color:var(--taupe);">Study ${formatStudyHours(stats.studyMins)}</div>`;
    const nano = document.getElementById('nano-nav-label');
    if (nano) nano.textContent = `${alias} • ${activeView.toUpperCase()}`;
  }

  // --- STEALTH MODE GESTURE ENGINE (5 Horizontal Slides to Unlock • 1 Slide + 2 Taps Panic Hide) ---
  function setupStealthGestures() {
    const header = document.getElementById('app-header');
    if (!header) return;
    let activePtrId = null, startX = 0, startTime = 0, slideTimes = [], panicSlideTime = 0, panicTaps = [];

    header.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, #header-profile-btn')) return;
      if (activePtrId !== null) return;
      activePtrId = e.pointerId; startX = e.clientX; startTime = Date.now();
      try { header.setPointerCapture(e.pointerId); } catch (_) {}
    });

    const finishPtr = (e) => {
      if (e.pointerId !== activePtrId) return;
      const dx = e.clientX - startX, dt = Date.now() - startTime, now = Date.now();
      try { header.releasePointerCapture(e.pointerId); } catch (_) {}
      activePtrId = null;

      if (Math.abs(dx) >= 26 && dt < 1400) {
        if (isStealthActive) {
          slideTimes = slideTimes.filter((t) => now - t < 8000);
          slideTimes.push(now);
          if (slideTimes.length >= 5) { slideTimes = []; triggerStealthUnlock(); }
        } else {
          panicSlideTime = now;
          panicTaps = [];
        }
        return;
      }

      if (Math.abs(dx) < 16 && dt < 500 && !isStealthActive && panicSlideTime > 0 && now - panicSlideTime < 4000) {
        if (panicTaps.length && now - panicTaps[panicTaps.length - 1] < 90) return;
        panicTaps = panicTaps.filter((t) => now - t < 2400);
        panicTaps.push(now);
        if (panicTaps.length >= 2) { panicSlideTime = 0; panicTaps = []; engageStealth(true); }
      }
    };

    header.addEventListener('pointerup', finishPtr);
    header.addEventListener('pointercancel', (e) => {
      if (e.pointerId === activePtrId) {
        try { header.releasePointerCapture(e.pointerId); } catch (_) {}
        activePtrId = null;
      }
    });
  }

  function triggerStealthUnlock() {
    const existingHash = Storage.getState().stealth?.pinHash;
    if (!existingHash) {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Set Private PIN', sub: 'Independent 4-digit passcode',
        setupMode: true, allowCancel: true,
        onSuccess: (pin) => {
          Storage.updateState((s) => { s.stealth = s.stealth || { vaultNotes: [] }; s.stealth.pinHash = hashPin(pin); });
          isStealthActive = false; haptic(14); renderActiveView(); openStealthVaultModal();
        }
      });
    } else {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Enter Private PIN', sub: 'Independent passcode required',
        expectedHash: existingHash, allowCancel: true,
        onSuccess: () => { isStealthActive = false; haptic(14); renderActiveView(); openStealthVaultModal(); }
      });
    }
  }

  function engageStealth(withHaptic = true) {
    isStealthActive = true; closeModal();
    if (styleTab === 'outfits') styleTab = 'wardrobe';
    if (withHaptic) haptic(10);
    if (activeView === 'styleStudio' || activeView === 'home') renderActiveView();
  }

  async function openStealthVaultModal() {
    if (isStealthActive) return;
    const st = Storage.getState(); st.stealth = st.stealth || { pinHash: '', bootHidden: true, autoRelock: true, vaultNotes: [] };
    const notes = st.stealth.vaultNotes || [], keys = await Media.listStealthKeys();
    openModal({
      title: 'Private Vault & Settings',
      bodyHtml: `
        <div class="app-toggle-row"><div><strong>Boot Hidden by Default</strong><div style="font-size:0.72rem;color:var(--taupe);">Always launch into Stealth mode</div></div><button type="button" class="nx-switch ${st.stealth.bootHidden !== false ? 'on' : ''}" id="sv-b"></button></div>
        <div class="app-toggle-row"><div><strong>Auto-Relock on Minimize</strong><div style="font-size:0.72rem;color:var(--taupe);">Hide immediately when leaving Nexora</div></div><button type="button" class="nx-switch ${st.stealth.autoRelock !== false ? 'on' : ''}" id="sv-a"></button></div>
        <div class="grid-2"><button type="button" id="sv-cp" class="btn btn-ghost btn-sm">Change Private PIN</button><button type="button" id="sv-l" class="btn btn-primary btn-sm">Lock Now</button></div>
        <div class="form-group">
          <label class="form-label">Private Vault Notes (${notes.length})</label>
          <form id="sv-nf" style="display:flex;gap:0.4rem;"><input id="sv-ni" class="input-field" placeholder="Add private note..." required/><button class="btn btn-primary btn-sm">Add</button></form>
          ${notes.map((n) => `<div class="catalog-widget-card" style="margin-top:0.35rem;"><span style="font-size:0.84rem;">${escapeHtml(n.text)}</span><button type="button" class="btn btn-danger btn-sm" data-svdn="${escapeHtml(n.id)}">×</button></div>`).join('')}
        </div>
        <div class="form-group"><label class="form-label">Private Vault Photos (${keys.length})</label><input type="file" id="sv-pf" class="input-field" accept="image/*"/><div id="sv-pg" class="lookbook-grid" style="margin-top:0.45rem;"></div></div>
      `,
      onOpen: async (b) => {
        b.querySelector('#sv-b').onclick = () => { Storage.updateState((s) => { s.stealth.bootHidden = s.stealth.bootHidden === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-a').onclick = () => { Storage.updateState((s) => { s.stealth.autoRelock = s.stealth.autoRelock === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-l').onclick = () => engageStealth(true);
        b.querySelector('#sv-cp').onclick = () => {
          closeModal();
          openPinOverlay({ badge: 'PRIVATE SPACE', title: 'New Private PIN', sub: 'Enter new 4-digit passcode', setupMode: true, allowCancel: true, onSuccess: (pin) => { Storage.updateState((s) => { s.stealth.pinHash = hashPin(pin); }); themeToast('Private PIN updated'); } });
        };
        b.querySelector('#sv-nf').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes || []; s.stealth.vaultNotes.unshift({ id: uid('vn'), text: b.querySelector('#sv-ni').value.trim() }); }); openStealthVaultModal(); };
        b.querySelectorAll('[data-svdn]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes.filter((n) => n.id !== x.dataset.svdn); }); openStealthVaultModal(); });
        b.querySelector('#sv-pf').onchange = (e) => {
          const f = e.target.files?.[0]; isPickingExternalFile = false; if (!f) return;
          const r = new FileReader(); r.onload = async () => { await Media.saveStealthImage(uid('sp'), r.result); openStealthVaultModal(); }; r.readAsDataURL(f);
        };
        const grid = b.querySelector('#sv-pg');
        for (const k of keys) {
          const url = await Media.getStealthImage(k); if (!url) continue;
          const card = document.createElement('div'); card.className = 'lookbook-card';
          card.innerHTML = `<div class="lookbook-media"><img src="${url}" alt="Vault"/></div><button type="button" class="btn btn-danger btn-sm">Delete</button>`;
          card.querySelector('button').onclick = async () => { await Media.deleteStealthImage(k); openStealthVaultModal(); };
          grid.appendChild(card);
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
      if (Date.now() < pinLockoutUntil) {
        subEl.textContent = `Locked (${Math.ceil((pinLockoutUntil - Date.now()) / 1000)}s)`;
        haptic(25); return;
      }
      if (entered.length >= 4) return;
      entered += btn.dataset.pinKey; haptic(6); draw();
      if (entered.length === 4) {
        if (setupMode || hashPin(entered) === expectedHash) {
          pinAttempts = 0; const ok = entered; clean(); onSuccess(ok);
        } else {
          pinAttempts++; entered = ''; draw(); haptic(30);
          if (pinAttempts >= 5) {
            pinLockoutUntil = Date.now() + 30000; pinAttempts = 0;
            subEl.textContent = 'Too many attempts — locked 30s';
          } else {
            subEl.textContent = `Incorrect PIN (${5 - pinAttempts} tries left)`;
          }
        }
      }
    });
    document.getElementById('pin-back-btn').onclick = () => { entered = entered.slice(0, -1); draw(); };
    document.getElementById('pin-cancel-btn').onclick = () => { if (allowCancel) clean(); };
  }

  // --- AI EXAM DATE LOOKUP ---
  function offlineExamEstimate(name) {
    const t = String(name || '').toLowerCase(), yrMatch = t.match(/20\d{2}/), yr = yrMatch ? Number(yrMatch[0]) : (new Date().getFullYear() + 1);
    if (/jee\s*adv/.test(t)) return { date: `${yr}-05-24`, chapters: 88, note: 'Estimated (late May)' };
    if (/jee/.test(t)) return { date: `${yr}-01-24`, chapters: 90, note: 'Estimated (late Jan Session 1)' };
    if (/neet/.test(t)) return { date: `${yr}-05-03`, chapters: 96, note: 'Estimated (first Sunday of May)' };
    if (/gate/.test(t)) return { date: `${yr}-02-07`, chapters: 65, note: 'Estimated (early Feb)' };
    if (/upsc|cse/.test(t)) return { date: `${yr}-05-25`, chapters: 110, note: 'Estimated (late May Prelims)' };
    if (/cat/.test(t)) return { date: `${yr}-11-28`, chapters: 48, note: 'Estimated (last Sunday of Nov)' };
    if (/board|cbse|icse/.test(t)) return { date: `${yr}-02-18`, chapters: 60, note: 'Estimated (mid Feb)' };
    return { date: `${yr}-05-01`, chapters: 60, note: 'Estimated — refine anytime' };
  }
  async function lookupExamDateAI(examName) {
    const key = Storage.getState().styleStudio?.geminiApiKey?.trim();
    if (key) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `Return strict JSON only: {"date":"YYYY-MM-DD","chapters":number,"note":"short source note"} for the expected next exam date of "${examName}".` }] }] })
        });
        const j = await res.json();
        const m = (j?.candidates?.[0]?.content?.parts?.[0]?.text || '').match(/\{[\s\S]*\}/);
        if (m) { const p = JSON.parse(m[0]); if (/^\d{4}-\d{2}-\d{2}$/.test(p.date)) return p; }
      } catch (_) {}
    }
    return offlineExamEstimate(examName);
  }

  // --- NAVIGATION & BRIDGE ---
  function setupNavigation() {
    document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => switchView(b.dataset.view));
    const ms = document.getElementById('more-sheet-backdrop');
    document.getElementById('close-more-sheet')?.addEventListener('click', () => ms?.classList.add('hidden'));
    ms?.addEventListener('click', (e) => { if (e.target === ms) ms.classList.add('hidden'); });
    document.getElementById('nano-nav-pill')?.addEventListener('click', () => ms?.classList.remove('hidden'));
    const mb = document.getElementById('modal-backdrop');
    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    mb?.addEventListener('click', (e) => { if (e.target === mb) closeModal(); });
  }
  function setupHeaderButtons() {
    document.getElementById('header-profile-btn')?.addEventListener('click', () => openModal({ title: 'Profile', bodyHtml: `<form id="pfm" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="pfn" class="input-field" value="${escapeHtml(Storage.getState().profile.name)}" required/><button class="btn btn-primary">Save</button></form>`, onOpen: (b) => b.querySelector('#pfm').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => { s.profile.name = b.querySelector('#pfn').value.trim(); }); updateLiveHeader(); closeModal(); } }));
    document.getElementById('header-search-btn')?.addEventListener('click', openCommandSearchModal);
    document.getElementById('header-hub-btn')?.addEventListener('click', openQuickHubModal);
  }
  function switchView(v) {
    if (!v) return;
    if (v !== 'home') exitEditMode();
    activeView = v;
    document.querySelectorAll('.dashboard-view').forEach((x) => x.classList.remove('active'));
    document.getElementById(`view-${v}`)?.classList.add('active');
    document.querySelectorAll('.mobile-nav-btn, .desktop-nav-links .nav-item-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    renderInlineHeaderNav(); document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
    haptic(6); updateLiveHeader(); renderActiveView(); updateFloatingMiniTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderActiveView() {
    if (activeView === 'home') renderHome();
    else if (activeView === 'timetable') renderTimetable();
    else if (activeView === 'study') renderStudy();
    else if (activeView === 'fitness') window.NexoraFitness?.init?.();
    else if (activeView === 'habits') renderHabits();
    else if (activeView === 'styleStudio') renderStyleStudio();
    else if (activeView === 'analytics') renderAnalytics();
    else if (activeView === 'settings') renderSettings();
  }

  async function setupNativeBridge() {
    window.addEventListener('nx-native-action', (e) => handleNativeAction(e.detail?.action));
    window.addEventListener('nx-native-task-complete', (e) => {
      const id = e.detail?.taskId; if (!id) return;
      Storage.updateState((s) => {
        const t = s.timetable.tasks.find((x) => x.id === id); if (t) t.done = true;
        const h = s.habits.items.find((x) => x.id === id); if (h) { h.completedDates = h.completedDates || {}; h.completedDates[todayStr()] = true; }
      });
      themeToast('Marked complete'); renderActiveView();
    });
    window.addEventListener('nx-hardware-back-pressed', () => {
      if (!document.getElementById('zen-curtain')?.classList.contains('hidden')) { document.getElementById('zen-curtain').classList.add('hidden'); return; }
      if (!document.getElementById('ff-glass-picker-backdrop')?.classList.contains('hidden')) { document.getElementById('ff-glass-picker-backdrop').classList.add('hidden'); return; }
      if (!document.getElementById('modal-backdrop')?.classList.contains('hidden')) { closeModal(); return; }
      if (!document.getElementById('more-sheet-backdrop')?.classList.contains('hidden')) { document.getElementById('more-sheet-backdrop').classList.add('hidden'); return; }
      if (activeView === 'home' && isEditingCanvas) { exitEditMode(); renderHome(); return; }
      if (activeView === 'settings' && (settingsPath.topic || settingsPath.subtopic)) { if (settingsPath.subtopic) settingsPath.subtopic = null; else settingsPath.topic = null; renderSettings(); return; }
      if (activeView !== 'home') { switchView('home'); return; }
      getNative()?.exitApp?.().catch(() => {});
    });
    try {
      const n = getNative();
      if (n?.consumePendingLaunch) { const r = await n.consumePendingLaunch(); if (r?.action) handleNativeAction(r.action); }
      if (n?.getShieldStats) { const st = await n.getShieldStats(); Storage.updateState((s) => { s.analytics.blockedToday = st?.blockedCount || 0; }); }
    } catch (_) {}
  }
  function handleNativeAction(a) {
    if (a === 'go_home') switchView('home'); else if (a === 'go_timetable') switchView('timetable');
    else if (a === 'go_study') switchView('study'); else if (a === 'go_fitness') switchView('fitness');
    else if (a === 'go_habits') switchView('habits'); else if (a === 'go_analytics') switchView('analytics');
    else if (a === 'open_style') switchView('styleStudio'); else if (a === 'study_pause') pauseStudyTimer();
    else if (a === 'study_finish') completeStudyPhase(); else if (a === 'start_focus') { switchView('study'); startStudyTimer(); }
    else if (a === 'add_task') { switchView('timetable'); openTaskModal(); }
  }

  async function syncAndroidWidgets() {
    const n = getNative(); if (!n?.updateWidgetStats) return;
    try {
      const state = Storage.getState(), stats = getTodayStats(state), pending = stats.todayTasks.filter((t) => !t.isDoneForDate), next = pending[0];
      const wh = Array.from({ length: 7 }, (_, i) => { const ds = addDays(stats.today, i - 6); const d = stats.habits.filter((h) => h.completedDates?.[ds]).length; return stats.habits.length ? Math.round((d / stats.habits.length) * 100) : 0; });
      const ws = Array.from({ length: 7 }, (_, i) => Math.min(100, Math.round((getTodayStudyMinutes(state, addDays(stats.today, i - 6)) / stats.studyTarget) * 100)));
      const tc = getActiveThemeColors();
      await n.updateWidgetStats({
        score: String(stats.score), studyLabel: `${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}`,
        studyMins: stats.studyMins, studyTargetMins: stats.studyTarget, nextTaskTitle: next ? next.title : 'All clear',
        nextTaskTime: next ? formatTime12h(next.time) : '', topTasksJson: JSON.stringify(pending.slice(0, 3).map((t) => ({ title: t.title, time: formatTime12h(t.time) }))),
        habitPct: stats.habitPct, habitLabel: `${stats.habitsDone}/${stats.habits.length}`,
        weekHabitDotsJson: JSON.stringify(wh), weekStudyPctJson: JSON.stringify(ws),
        screenMins: stats.screenMins, fitnessLabel: stats.fitDoneToday ? 'Done Today' : `${stats.fitStreak}d Streak`, fitnessMins7d: stats.fitStreak * 30,
        themeWidgets: state.settings?.themeWidgets !== false, themeAccent: tc.accent, themeSecondary: tc.secondary, themeBg: tc.bg, themeConcept: tc.concept
      });
    } catch (_) {}
  }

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
    return { today, todayTasks, tasksDone, taskPct, habits, habitsDone, habitPct, studyMins, studyTarget, studyPct, score, screenMins, fitStreak, fitDoneToday };
  }

  // --- HOME BENTO ---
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
    const props = T().renderCardProps();

    if (w.type === 'briefing') {
      mediaLayer = `<div class="nx-card-media-layer briefing-fade"></div>`;
      const isEve = new Date().getHours() >= 18;
      body = `<div style="font-family:var(--font-display);font-size:1.38rem;font-weight:700;">${isEve ? 'Evening Wrap-Up' : 'Morning Briefing'} • <span style="color:var(--accent-primary);">${stats.score >= 70 ? 'Peak' : 'Steady'}</span></div><div style="font-size:0.82rem;color:var(--ink-soft);">Today's score: ${stats.score}% • ${stats.todayTasks.length - stats.tasksDone} task(s) left.</div>`;
    } else if (w.type === 'daily_score') {
      mediaLayer = `<div class="nx-card-media-layer texture-fill"></div>`;
      body = `<div class="flex-between"><div class="tabular-nums nx-big-score" style="font-family:var(--font-display);font-size:2.3rem;font-weight:700;">${stats.score}</div><span style="font-size:0.8rem;color:var(--taupe);">/100</span></div>${T().renderBar(stats.score)}<div style="font-size:0.74rem;color:var(--ink-soft);">Study ${stats.studyPct}% • Habits ${stats.habitPct}% • Tasks ${stats.taskPct}%</div><button type="button" class="btn btn-ghost btn-sm" data-ha="go_analytics" style="align-self:flex-start;margin-top:0.2rem;">Analytics ↗</button>`;
    } else if (w.type === 'focus_hub') {
      extraSvg = T().renderBlueprint();
      body = `<div class="focus-hero-inner"><div style="display:flex;align-items:center;gap:0.95rem;">${T().renderGauge(stats.score, { size: 106, centerText: `${stats.score}%` })}<div><div class="tabular-nums" style="font-size:1.12rem;font-weight:700;">${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}</div><div style="font-size:0.74rem;color:var(--taupe);">Study Target Achieved</div></div></div></div><div class="bento-action-dock"><button type="button" class="dock-btn" data-ha="add_task">${Icons.timetable}<span>Task</span></button><button type="button" class="dock-btn" data-ha="add_habit">${Icons.habits}<span>Habit</span></button><button type="button" class="dock-btn" data-ha="go_study">${Icons.study}<span>Timer</span></button><button type="button" class="dock-btn" data-ha="go_fitness">${Icons.fitness}<span>Workout</span></button></div>`;
    } else if (w.type === 'exam_goal') {
      const ex = state.profile?.examGoal || { name: 'JEE 2028', targetDate: addDays(stats.today, 365) };
      body = `<div style="font-weight:800;color:var(--accent-primary);font-size:0.88rem;">${escapeHtml(ex.name)}</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.85rem;font-weight:700;">${getExamDaysLeft(ex.targetDate)} <span style="font-size:0.72rem;color:var(--taupe);">days</span></div>`;
    } else if (w.type === 'study') {
      body = `<div class="tabular-nums" style="font-family:var(--font-display);font-size:1.6rem;font-weight:700;">${formatStudyHours(stats.studyMins)}</div><button type="button" class="btn btn-primary btn-sm" data-ha="go_study" style="align-self:flex-start;">Timer</button>`;
    } else if (w.type === 'fitness') {
      body = `<div style="font-weight:700;">${stats.fitDoneToday ? 'Done ✓' : 'Train'}</div><div style="font-size:0.78rem;color:var(--accent-tertiary);">⚡ ${stats.fitStreak}d Streak</div>`;
    } else if (w.type === 'habits') {
      body = `<div style="font-size:0.78rem;">${stats.habitsDone}/${stats.habits.length} (${stats.habitPct}%)</div>${T().renderBar(stats.habitPct)}`;
    } else if (w.type === 'timetable') {
      body = stats.todayTasks.slice(0, 3).map((t) => `<div class="tt-item-card" style="padding:0.55rem 0.7rem;"><span>${escapeHtml(t.title)}</span><span style="font-size:0.7rem;color:var(--taupe);">${formatTime12h(t.time)}</span></div>`).join('') || `<div style="font-size:0.8rem;color:var(--taupe);">${T().getMeta().emptyTitle}</div>`;
    } else if (w.type === 'screentime') {
      body = `<div class="tabular-nums" style="font-size:1.55rem;font-weight:700;">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div><div style="font-size:0.74rem;color:var(--accent-tertiary);">🛡️ ${state.analytics?.blockedToday || 0} blocked today</div>`;
    } else if (w.type === 'note') {
      body = `<div style="font-size:0.82rem;color:var(--ink-soft);">${escapeHtml(w.config?.text || 'Stay focused.')}</div>`;
    } else body = `<div style="font-size:1.75rem;font-weight:700;">${getExamDaysLeft(w.config?.targetDate || addDays(stats.today, 30))}d</div>`;

    return `<div class="bento-card ${spanCls(w)} ${heightCls(w)}" data-wc="${escapeHtml(w.id)}">${mediaLayer}${extraSvg}${props}<span class="widget-label-badge">${escapeHtml(w.title)}</span>${body}</div>`;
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

  // --- TIMETABLE ---
  function renderTimetable() {
    const c = document.getElementById('view-timetable'); if (!c) return;
    const st = Storage.getState(), sd = st.timetable?.selectedDate || todayStr();
    const tasks = getTasksForDate(st, sd).sort((a, b) => parseTimeToMins(a.time || '23:59') - parseTimeToMins(b.time || '23:59'));
    const list = tasks.filter((t) => timetableFilter === 'pending' ? !t.isDoneForDate : timetableFilter === 'done' ? t.isDoneForDate : true);
    c.innerHTML = `${sectionHead('Timetable', `<button class="btn btn-primary btn-sm" id="tta">+ Task</button>`)}<div class="glass-card" style="padding:0.9rem;display:flex;flex-direction:column;gap:0.6rem;"><div class="flex-between" style="flex-wrap:wrap;"><div style="display:flex;gap:0.35rem;align-items:center;"><button class="btn btn-ghost btn-sm" id="ttp">${Icons.chevronLeft}</button><span style="display:inline-flex;min-width:148px;"><input type="date" id="ttd" value="${escapeHtml(sd)}"/></span><button class="btn btn-ghost btn-sm" id="ttn">${Icons.chevronRight}</button></div><button class="btn btn-ghost btn-sm" id="ttauto">Autopilot</button></div><div class="segmented-pill-row">${['all', 'pending', 'done'].map((f) => `<button class="segmented-pill-item ${timetableFilter === f ? 'active' : ''}" data-tf="${f}">${f.toUpperCase()}</button>`).join('')}</div></div><div class="glass-card" style="padding:1rem;">${list.map((t) => `<div class="tt-item-card"><div class="tt-item-left"><button class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-ttg="${escapeHtml(t.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button><div><strong style="${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${formatTime12h(t.time)} • ${t.duration || 45}m</div></div></div><button class="icon-btn" data-ttx="${escapeHtml(t.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button></div>`).join('') || `<div style="text-align:center;color:var(--taupe);padding:1.2rem;">${T().getMeta().emptyTitle}</div>`}</div>`;
    Utils.upgradeAllControls();
    document.getElementById('tta').onclick = () => openTaskModal(sd);
    document.getElementById('ttp').onclick = () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(sd, -1); }); renderTimetable(); };
    document.getElementById('ttn').onclick = () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(sd, 1); }); renderTimetable(); };
    document.getElementById('ttd').onchange = (e) => { if (e.target.value) { Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; }); renderTimetable(); } };
    document.getElementById('ttauto').onclick = () => { Storage.updateState((s) => s.timetable.tasks.push({ id: uid('task'), title: `${s.profile.examGoal?.name || 'Study'} Deep Block`, date: sd, time: '09:00', duration: 60, category: 'Study', priority: 'High', repeat: 'once', done: false })); scheduleNativeReminders(); themeToast('Autopilot slotted'); renderTimetable(); };
    document.querySelectorAll('[data-tf]').forEach((b) => b.onclick = () => { timetableFilter = b.dataset.tf; renderTimetable(); });
    document.querySelectorAll('[data-ttg]').forEach((b) => b.onclick = () => { Storage.updateState((s) => { const t = s.timetable.tasks.find((x) => x.id === b.dataset.ttg); if (t) { if (t.repeat && t.repeat !== 'once') { t.completedDates = t.completedDates || {}; t.completedDates[sd] = !t.completedDates[sd]; } else t.done = !t.done; } }); window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderTimetable(); });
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

  // --- STUDY, MINI-TIMER, ZEN & SHIELD ---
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
  function startStudyTimer() { Storage.updateState((s) => { const t = s.study.timer; if (!t.remainingSeconds) t.remainingSeconds = s.study.studyDurationMinutes * 60; t.endTimestamp = Date.now() + t.remainingSeconds * 1000; t.status = 'running'; }); getNative()?.showStudyNotification?.({ title: 'Nexora Focus Active', body: 'Timer running' }).catch(() => {}); if (activeView === 'study') renderStudy(); updateFloatingMiniTimer(); }
  function pauseStudyTimer() { Storage.updateState((s) => { const t = s.study.timer; if (t.endTimestamp) t.remainingSeconds = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)); t.endTimestamp = null; t.status = 'paused'; }); getNative()?.clearStudyNotification?.().catch(() => {}); if (activeView === 'study') renderStudy(); updateFloatingMiniTimer(); }
  function completeStudyPhase() {
    const st = Storage.getState(), wasS = st.study.timer.phase !== 'break', mins = wasS ? st.study.studyDurationMinutes : 0;
    Storage.updateState((s) => { if (wasS) s.study.sessions.unshift({ id: uid('ses'), date: todayStr(), minutes: mins, completedAt: new Date().toISOString() }); s.study.timer.phase = wasS ? 'break' : 'study'; s.study.timer.status = 'idle'; s.study.timer.endTimestamp = null; s.study.timer.remainingSeconds = (wasS ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60; });
    getNative()?.clearStudyNotification?.().catch(() => {}); playTone('chime'); haptic(25); themeToast(wasS ? `+${mins}m logged` : 'Break done'); window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderActiveView();
  }
  function renderStudy() {
    const c = document.getElementById('view-study'); if (!c) return;
    const state = Storage.getState(), st = state.study, t = st.timer, d = st.distraction || {};
    const tot = (t.phase === 'break' ? st.breakDurationMinutes : st.studyDurationMinutes) * 60;
    const pct = Math.max(0, Math.min(100, ((t.remainingSeconds ?? tot) / Math.max(1, tot)) * 100));
    c.innerHTML = `${sectionHead('Study Timer', `<button class="btn btn-ghost btn-sm" id="sz">Zen</button>`)}<div class="glass-card study-dial-box"><div id="study-gauge-slot">${T().renderGauge(pct, { size: 196, centerText: formatMMSS(t.remainingSeconds ?? tot), subText: t.phase === 'break' ? T().getMeta().rest : T().getMeta().focus })}</div><div style="display:flex;gap:0.5rem;"><button class="btn btn-primary" id="sg">${t.status === 'running' ? 'Pause' : 'Start'}</button><button class="btn btn-ghost" id="sl">Log Now</button></div></div><div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><div class="flex-between"><strong>Focus Shield (${state.analytics?.blockedToday || 0} blocked)</strong><div style="display:flex;gap:0.35rem;"><button class="btn btn-primary btn-sm" id="sh1">On</button><button class="btn btn-ghost btn-sm" id="sh0">Off</button></div></div><div class="shield-grid-2"><div class="shield-tile"><span>Apps</span><button class="nx-switch ${d.appBlockingEnabled ? 'on' : ''}" id="sa1"></button></div><div class="shield-tile"><span>Web</span><button class="nx-switch ${d.websiteBlockingEnabled ? 'on' : ''}" id="sw1"></button></div></div><button class="btn btn-ghost btn-sm" id="shap">Choose Blocked Apps (${(d.blockedApps || []).length})</button></div>`;
    document.getElementById('sz').onclick = () => {
      document.getElementById('zen-curtain')?.classList.remove('hidden');
      document.getElementById('zen-exit-btn').onclick = () => document.getElementById('zen-curtain')?.classList.add('hidden');
      document.getElementById('zen-toggle-btn').onclick = () => t.status === 'running' ? pauseStudyTimer() : startStudyTimer();
      document.getElementById('zen-finish-btn').onclick = () => { document.getElementById('zen-curtain')?.classList.add('hidden'); completeStudyPhase(); };
    };
    document.getElementById('sg').onclick = () => t.status === 'running' ? pauseStudyTimer() : startStudyTimer();
    document.getElementById('sl').onclick = completeStudyPhase;
    document.getElementById('sa1').onclick = () => { Storage.updateState((s) => { s.study.distraction.appBlockingEnabled = !s.study.distraction.appBlockingEnabled; }); renderStudy(); };
    document.getElementById('sw1').onclick = () => { Storage.updateState((s) => { s.study.distraction.websiteBlockingEnabled = !s.study.distraction.websiteBlockingEnabled; }); renderStudy(); };
    document.getElementById('sh1').onclick = async () => { const n = getNative(); if (!n?.startFocusBlocker) { themeToast('Android APK required for blocking'); return; } await n.startFocusBlocker({ appBlockingEnabled: Boolean(d.appBlockingEnabled), websiteBlockingEnabled: Boolean(d.websiteBlockingEnabled), strictExit: Boolean(d.strictExit), warningMessage: d.warningMessage, blockedPackages: d.blockedApps || [], blockedWebsites: d.blockedWebsites || [] }); themeToast('Shield active'); };
    document.getElementById('sh0').onclick = async () => { await getNative()?.stopFocusBlocker?.().catch(() => {}); themeToast('Shield stopped'); };
    document.getElementById('shap').onclick = openBlockedAppsModal;
  }
  async function openBlockedAppsModal() {
    const n = getNative(); let apps = [];
    if (n?.getInstalledApps) try { apps = (await n.getInstalledApps())?.apps || []; } catch (_) {}
    if (!apps.length) apps = [{ name: 'Instagram', package: 'com.instagram.android' }, { name: 'YouTube', package: 'com.google.android.youtube' }, { name: 'Reddit', package: 'com.reddit.frontpage' }];
    let q = '';
    openModal({
      title: 'Blocked Apps', bodyHtml: `<input id="bq" class="input-field" placeholder="Search apps..."/><div id="bl" style="display:flex;flex-direction:column;gap:0.45rem;"></div>`,
      onOpen: (b) => {
        const l = b.querySelector('#bl');
        const draw = () => {
          const blk = new Set(Storage.getState().study.distraction.blockedApps || []);
          l.innerHTML = apps.filter((a) => !q || a.name.toLowerCase().includes(q)).map((a) => `<div class="app-toggle-row"><div style="display:flex;align-items:center;gap:0.65rem;"><div class="app-monogram">${escapeHtml(a.name[0])}</div><strong>${escapeHtml(a.name)}</strong></div><button class="nx-switch ${blk.has(a.package) ? 'on' : ''}" data-bp="${escapeHtml(a.package)}"></button></div>`).join('');
          l.querySelectorAll('[data-bp]').forEach((sw) => sw.onclick = () => { Storage.updateState((s) => { const ar = s.study.distraction.blockedApps || []; const i = ar.indexOf(sw.dataset.bp); if (i >= 0) ar.splice(i, 1); else ar.push(sw.dataset.bp); s.study.distraction.blockedApps = ar; }); draw(); renderStudy(); });
        };
        b.querySelector('#bq').oninput = (e) => { q = e.target.value.toLowerCase(); draw(); }; draw();
      }
    });
  }

  // --- HABITS, STYLE STUDIO & ANALYTICS ---
  function renderHabits() {
    const c = document.getElementById('view-habits'); if (!c) return;
    const st = Storage.getState(), t = todayStr(), items = st.habits?.items || [];
    c.innerHTML = `${sectionHead('Habits', `<button class="btn btn-primary btn-sm" id="ha">+ Habit</button>`)}<div class="glass-card" style="padding:1rem;"><div class="heatmap-grid">${Array.from({ length: 28 }, (_, i) => `<div class="heatmap-cell ${items.some((h) => h.completedDates?.[addDays(t, i - 27)]) ? 'on' : ''}"></div>`).join('')}</div></div><div class="glass-card" style="padding:1rem;">${items.map((h) => `<div class="tt-item-card"><div class="tt-item-left"><button class="tt-check-circle ${h.completedDates?.[t] ? 'checked' : ''}" data-hg="${escapeHtml(h.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button><div><strong>${escapeHtml(h.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${formatTime12h(h.reminderTime)}</div></div></div><button class="icon-btn" data-hx="${escapeHtml(h.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button></div>`).join('')}</div>`;
    document.getElementById('ha').onclick = openHabitModal;
    document.querySelectorAll('[data-hg]').forEach((b) => b.onclick = () => { Storage.updateState((s) => { const h = s.habits.items.find((x) => x.id === b.dataset.hg); if (h) { h.completedDates = h.completedDates || {}; h.completedDates[t] = !h.completedDates[t]; } }); window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderHabits(); });
    document.querySelectorAll('[data-hx]').forEach((b) => b.onclick = () => { Storage.updateState((s) => { s.habits.items = s.habits.items.filter((x) => x.id !== b.dataset.hx); }); renderHabits(); });
  }
  function openHabitModal() {
    openModal({ title: 'New Habit', bodyHtml: `<form id="fh" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="hn" class="input-field" placeholder="Habit name" required/><input type="time" id="ht" value="08:00"/><button class="btn btn-primary">Create</button></form>`, onOpen: (b) => b.querySelector('#fh').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => s.habits.items.push({ id: uid('hab'), name: b.querySelector('#hn').value.trim(), group: 'Morning', reminderTime: b.querySelector('#ht').value || '08:00', completedDates: {} })); closeModal(); scheduleNativeReminders(); themeToast('Habit created'); renderActiveView(); } });
  }

  async function renderStyleStudio() {
    const c = document.getElementById('view-styleStudio'); if (!c) return;
    const st = Storage.getState(), items = st.styleStudio?.items || [], outfits = st.styleStudio?.outfits || [];
    const filtered = styleCategoryFilter === 'All' ? items : items.filter((i) => i.category === styleCategoryFilter);
    if (isStealthActive && styleTab === 'outfits') styleTab = 'wardrobe';
    c.innerHTML = `${sectionHead('Style Studio', `<div style="display:flex;gap:0.35rem;"><button class="btn btn-primary btn-sm" id="sgen">Outfit</button><button class="btn btn-ghost btn-sm" id="sadd">+ Add</button>${!isStealthActive ? `<button class="btn btn-ghost btn-sm" id="svlt">Vault</button>` : ''}</div>`)}<div class="segmented-pill-row"><button class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-stb="wardrobe">${isStealthActive ? 'Inventory' : 'Lookbook'}</button>${!isStealthActive ? `<button class="segmented-pill-item ${styleTab === 'outfits' ? 'active' : ''}" data-stb="outfits">Outfits</button>` : ''}<button class="segmented-pill-item ${styleTab === 'shop' ? 'active' : ''}" data-stb="shop">Shop</button></div><div id="ssl"></div>`;
    const sl = document.getElementById('ssl');

    if (styleTab === 'wardrobe') {
      if (!filtered.length) sl.innerHTML = `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">${T().getMeta().emptyTitle}</div>`;
      else if (isStealthActive) sl.innerHTML = `<div class="glass-card" style="padding:0.9rem;">${filtered.map((it) => `<div class="tt-item-card"><span><strong>${escapeHtml(it.name)}</strong> • ${escapeHtml(it.category)}</span><span>${it.isCoachingShirt ? 'Coaching' : (it.inLaundry ? 'Wash' : 'Clean')}</span></div>`).join('')}</div>`;
      else {
        sl.innerHTML = `<div class="lookbook-grid">${filtered.map((it) => `<div class="lookbook-card"><div class="lookbook-media" id="lb-${it.id}">${it.isCoachingShirt ? `<span class="coaching-chip">COACHING</span>` : ''}${it.hasFitImg ? `<span class="fit-verified-chip">Fit ✓</span>` : ''}<span>${Icons.styleStudio}</span></div><div class="lookbook-scrim"><strong>${escapeHtml(it.name)}</strong><span style="font-size:0.7rem;color:var(--taupe);">${escapeHtml(it.category)}</span></div></div>`).join('')}</div>`;
        filtered.forEach(async (it) => { if (it.hasPieceImg) { const u = await Media.getImage(`piece_${it.id}`); const b = document.getElementById(`lb-${it.id}`); if (u && b) b.querySelector('span:last-child')?.replaceWith(Object.assign(document.createElement('img'), { src: u })); } });
      }
    } else if (styleTab === 'outfits') {
      sl.innerHTML = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.6rem;">${outfits.length ? outfits.map((o) => `<div class="tt-item-card"><div><strong>${escapeHtml(o.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(o.occasion || 'Casual')}</div></div></div>`).join('') : `<div style="text-align:center;color:var(--taupe);padding:1rem;">Tap "Outfit" above to build a look from your wardrobe.</div>`}</div>`;
    } else if (styleTab === 'shop') {
      sl.innerHTML = `<div class="glass-card" style="padding:1rem;"><div style="display:flex;gap:0.4rem;margin-bottom:0.65rem;"><input id="sq" class="input-field" placeholder="Search black hoodie, crocs..."/><button id="sg0" class="btn btn-primary btn-sm">Find</button></div><div id="slk" style="display:flex;gap:0.4rem;flex-wrap:wrap;"></div></div>`;
      const draw = (q) => { const e = encodeURIComponent(q); document.getElementById('slk').innerHTML = `<a class="pill-tab" target="_blank" href="https://www.amazon.in/s?k=${e}&s=price-asc-rank">Amazon.in</a><a class="pill-tab" target="_blank" href="https://www.flipkart.com/search?q=${e}&sort=price_asc">Flipkart</a><a class="pill-tab" target="_blank" href="https://www.meesho.com/search?q=${e}">Meesho</a><a class="pill-tab" target="_blank" href="https://www.myntra.com/${e.replace(/%20/g, '-')}?sort=price_asc">Myntra</a><a class="pill-tab" target="_blank" href="https://www.ajio.com/search/?text=${e}">Ajio</a>`; };
      draw('white sneakers men'); document.getElementById('sg0').onclick = () => { const v = document.getElementById('sq').value.trim(); if (v) draw(v); };
    }

    document.querySelectorAll('[data-stb]').forEach((b) => b.onclick = () => { styleTab = b.dataset.stb; renderStyleStudio(); });
    document.getElementById('svlt')?.addEventListener('click', openStealthVaultModal);
    document.getElementById('sadd').onclick = () => openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `<form id="fac" style="display:flex;flex-direction:column;gap:0.8rem;"><input type="file" id="cp-f" class="input-field" accept="image/*"/><input id="cp-n" class="input-field" placeholder="Name" required/><select id="cp-c">${CLOTH_CATEGORIES.map((x) => `<option>${x}</option>`).join('')}</select><div class="app-toggle-row"><span>Coaching T-Shirt</span><button type="button" class="nx-switch" id="cp-co"></button></div><button class="btn btn-primary">Save</button></form>`,
      onOpen: (b) => {
        let isCo = false, pUrl = '';
        b.querySelector('#cp-co').onclick = (e) => { isCo = !isCo; e.currentTarget.classList.toggle('on', isCo); };
        b.querySelector('#cp-f').onchange = (e) => { isPickingExternalFile = false; const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = () => { pUrl = r.result; }; r.readAsDataURL(f); } };
        b.querySelector('#fac').onsubmit = async (e) => {
          e.preventDefault(); const id = uid('piece');
          if (pUrl) await Media.saveImage(`piece_${id}`, pUrl);
          Storage.updateState((s) => s.styleStudio.items.unshift({ id, name: b.querySelector('#cp-n').value.trim(), category: b.querySelector('#cp-c').value, isCoachingShirt: isCo, inLaundry: false, hasPieceImg: Boolean(pUrl), hasFitImg: false }));
          closeModal(); renderStyleStudio();
        };
      }
    });
    document.getElementById('sgen').onclick = () => {
      const clean = items.filter((i) => !i.inLaundry);
      openModal({
        title: 'Generate Outfit',
        bodyHtml: `<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">${['Casual', 'Coaching', 'Campus', 'Party', 'Gym'].map((o) => `<button class="pill-tab" data-oc="${o}">${o}</button>`).join('')}</div><div id="gr" style="margin-top:0.5rem;"></div>`,
        onOpen: (b) => b.querySelectorAll('[data-oc]').forEach((x) => x.onclick = () => {
          const occ = x.dataset.oc, top = occ === 'Coaching' ? (clean.find((i) => i.isCoachingShirt) || clean[0]) : clean[0];
          b.querySelector('#gr').innerHTML = top ? `<div class="outfit-slot-card"><strong>${escapeHtml(top.name)}</strong><span style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(occ)} Look</span></div>` : 'Add clothes first!';
        })
      });
    };
  }

  function renderAnalytics() {
    const c = document.getElementById('view-analytics'); if (!c) return;
    const state = Storage.getState(), stats = getTodayStats(state);
    c.innerHTML = `${sectionHead('Analytics')}<div class="grid-2"><div class="glass-card" style="padding:1rem;text-align:center;">${T().renderGauge(stats.score, { size: 120 })}</div><div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;justify-content:center;gap:0.5rem;"><div class="widget-label-badge">Today</div><div>Study: <strong>${formatStudyHours(stats.studyMins)}</strong></div><div>Habits: <strong>${stats.habitPct}%</strong></div><div>Blocked: <strong>${state.analytics?.blockedToday || 0}</strong></div></div></div>`;
  }

  // --- SETTINGS ---
  function renderSettings() {
    const c = document.getElementById('view-settings'); if (!c) return;
    const topics = [['profile', 'Profile & AI Exam Goal'], ['appearance', '20 Flagship Themes, Palettes & Animations'], ['nav', 'Navigation & Phone Alerts'], ['guide', 'Quick Guide'], ['security', 'Security & Data']];
    if (!settingsPath.topic) {
      c.innerHTML = `${sectionHead('Settings')}${topics.map(([id, l]) => `<button class="settings-topic-card" data-ot="${id}"><strong>${l}</strong>${Icons.chevronRight}</button>`).join('')}`;
      c.querySelectorAll('[data-ot]').forEach((b) => b.onclick = () => { settingsPath = { topic: b.dataset.ot, subtopic: null }; renderSettings(); });
      return;
    }
    const subs = {
      profile: [['exam', 'AI Exam Goal & Auto-Date'], ['identity', 'Identity & Alias']],
      appearance: [['concepts', '20 Flagship Themes (Videos, 3D UI & FX)'], ['palettes', '10 Color Palettes'], ['layouts', '10 Whole-App Layouts'], ['widgets_theme', 'Outside Widget Theme / Translucent'], ['animations', '24 Animations']],
      nav: [['alerts', 'Outside Phone Notifications'], ['shortcuts', 'Bottom 4 Tabs']],
      guide: [['guide_all', 'Dashboard Quick Guide']],
      security: [['applock', 'App PIN Lock'], ['backup', 'Export / Reset']]
    }[settingsPath.topic] || [];
    if (!settingsPath.subtopic) {
      c.innerHTML = `${sectionHead('Settings', `<button class="btn btn-ghost btn-sm" id="sb1">${Icons.chevronLeft} Back</button>`)}${subs.map(([id, l]) => `<button class="settings-topic-card" data-os="${id}"><strong>${l}</strong>${Icons.chevronRight}</button>`).join('')}`;
      document.getElementById('sb1').onclick = () => { settingsPath = { topic: null, subtopic: null }; renderSettings(); };
      c.querySelectorAll('[data-os]').forEach((b) => b.onclick = () => { settingsPath.subtopic = b.dataset.os; renderSettings(); });
      return;
    }

    const s = Storage.getState().settings, p = Storage.getState().profile, sub = settingsPath.subtopic, concepts = T().getCatalog();
    let body = '';
    if (sub === 'exam') {
      const ex = p.examGoal || {};
      body = `<div class="glass-card" style="padding:1.1rem;display:flex;flex-direction:column;gap:0.8rem;"><input id="ex-n" class="input-field" value="${escapeHtml(ex.name || 'JEE 2028')}" placeholder="Any exam (e.g. JEE 2028, NEET 2028)"/><button type="button" class="btn btn-primary btn-sm" id="ex-ai">Find Date with AI</button><div id="ex-info" style="font-size:0.82rem;color:var(--accent-tertiary);">${ex.targetDate ? `Target: ${ex.targetDate} (${getExamDaysLeft(ex.targetDate)} days left)` : ''}</div><input type="date" id="ex-d" value="${escapeHtml(ex.targetDate || addDays(todayStr(), 365))}"/><button type="button" class="btn btn-ghost btn-sm" id="ex-sv">Save Exam Goal</button></div>`;
    } else if (sub === 'identity') {
      body = `<form id="id-f" class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.8rem;"><input id="id-n" class="input-field" value="${escapeHtml(p.name)}"/><input id="id-a" class="input-field" value="${escapeHtml(p.appAlias || 'NEXORA')}"/><button class="btn btn-primary btn-sm">Save</button></form>`;
    } else if (sub === 'concepts') {
      body = concepts.map((x) => `<button class="settings-topic-card" data-pc="${x.id}"><div style="display:flex;align-items:center;gap:0.7rem;"><span class="theme-dot" style="background:${x.dot || '#D4C4A8'};"></span><div><strong>${escapeHtml(x.name)}</strong><div style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(x.sub)}</div></div></div>${s.conceptTheme === x.id ? Icons.check : ''}</button>`).join('');
    } else if (sub === 'palettes') {
      body = `<div class="grid-2">${PALETTES.map((x) => `<button class="theme-swatch-card ${s.palettePreset === x.id ? 'active' : ''}" data-pp="${x.id}"><span class="theme-dot" style="background:${x.dot};"></span>${x.name}</button>`).join('')}</div>`;
    } else if (sub === 'layouts') {
      body = LAYOUTS.map((x) => `<button class="settings-topic-card" data-pl="${x.id}"><div><strong>${x.name}</strong><div style="font-size:0.74rem;color:var(--taupe);">${x.desc}</div></div>${s.layoutPreset === x.id ? Icons.check : ''}</button>`).join('');
    } else if (sub === 'widgets_theme') {
      body = `<div class="glass-card" style="padding:1rem;"><div class="app-toggle-row"><div><strong>Apply Theme to Android Widgets</strong><div style="font-size:0.74rem;color:var(--taupe);">ON = Active theme colors • OFF = Translucent glass</div></div><button class="nx-switch ${s.themeWidgets !== false ? 'on' : ''}" id="tw-s"></button></div></div>`;
    } else if (sub === 'animations') {
      body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.45rem;">${Storage.ANIMATION_META.map((a) => `<div class="app-toggle-row"><div><strong>${a.label}</strong><div style="font-size:0.7rem;color:var(--taupe);">${a.desc}</div></div><button class="nx-switch ${s.animations?.[a.key] !== false ? 'on' : ''}" data-ta="${a.key}"></button></div>`).join('')}</div>`;
    } else if (sub === 'alerts') {
      body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.8rem;"><div class="app-toggle-row"><span>Outside Phone Notifications</span><button class="nx-switch ${s.notificationsMaster ? 'on' : ''}" id="nm-s"></button></div><button class="btn btn-primary btn-sm" id="nm-t">Send Test Phone Notification (10s)</button></div>`;
    } else if (sub === 'shortcuts') {
      const cur = Storage.getState().navigation?.mobileShortcuts || [];
      body = `<div class="grid-2">${['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].map((v) => `<button class="pill-tab ${cur.includes(v) ? 'active' : ''}" data-sh="${v}">${v}</button>`).join('')}</div>`;
    } else if (sub === 'applock') {
      body = `<div class="glass-card" style="padding:1rem;"><div class="app-toggle-row"><span>App Startup PIN Lock</span><button class="nx-switch ${s.appLockEnabled ? 'on' : ''}" id="ap-s"></button></div></div>`;
    } else if (sub === 'backup') {
      body = `<div class="glass-card" style="padding:1rem;display:flex;gap:0.5rem;"><button class="btn btn-primary btn-sm" id="be">Export JSON</button><button class="btn btn-danger btn-sm" id="br">Reset</button></div>`;
    } else {
      body = `<div class="glass-card" style="padding:1.1rem;font-size:0.84rem;color:var(--ink-soft);"><strong>20 Themes:</strong> Each theme transforms the video backdrop, briefing photo, card material textures, 3D corner props, gauges, progress bars, toggles, and animated atmospheric particles.<br><br><strong>Home:</strong> Long-press any widget, then tap it for Precision Width/Height/Order controls.<br><br><strong>Fitness:</strong> Tap any grey/orange anatomical figure to inspect large 2-frame form & muscle cues.<br><br><strong>Widgets:</strong> Turn "Apply Theme" OFF for translucent wallpaper-visible home widgets.</div>`;
    }

    c.innerHTML = `${sectionHead('Settings', `<button class="btn btn-ghost btn-sm" id="sb2">${Icons.chevronLeft} Back</button>`)}${body}`;
    Utils.upgradeAllControls();
    document.getElementById('sb2').onclick = () => { settingsPath.subtopic = null; renderSettings(); };
    document.getElementById('ex-ai')?.addEventListener('click', async () => { const nm = document.getElementById('ex-n').value.trim(); if (!nm) return; document.getElementById('ex-info').textContent = 'Searching exam date...'; const r = await lookupExamDateAI(nm); document.getElementById('ex-d').value = r.date; document.getElementById('ex-d').dispatchEvent(new Event('change')); document.getElementById('ex-info').textContent = `${r.date} • ${getExamDaysLeft(r.date)} days left (${r.note})`; });
    document.getElementById('ex-sv')?.addEventListener('click', () => { Storage.updateState((st) => { st.profile.examGoal.name = document.getElementById('ex-n').value.trim(); st.profile.examGoal.targetDate = document.getElementById('ex-d').value; }); updateLiveHeader(); themeToast('Exam goal saved'); });
    document.getElementById('id-f')?.addEventListener('submit', (e) => { e.preventDefault(); Storage.updateState((st) => { st.profile.name = document.getElementById('id-n').value.trim(); st.profile.appAlias = document.getElementById('id-a').value.trim() || 'NEXORA'; }); updateLiveHeader(); themeToast('Saved'); });
    document.querySelectorAll('[data-pc]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.conceptTheme = b.dataset.pc; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-pp]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.palettePreset = b.dataset.pp; st.settings.conceptTheme = 'none'; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-pl]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.layoutPreset = b.dataset.pl; }); applyAllAppearance(); renderSettings(); });
    document.getElementById('tw-s')?.addEventListener('click', () => { Storage.updateState((st) => { st.settings.themeWidgets = st.settings.themeWidgets === false; }); syncAndroidWidgets(); renderSettings(); });
    document.querySelectorAll('[data-ta]').forEach((sw) => sw.onclick = () => { Storage.updateState((st) => { st.settings.animations[sw.dataset.ta] = st.settings.animations[sw.dataset.ta] === false; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-sh]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { const a = st.navigation.mobileShortcuts || []; const i = a.indexOf(b.dataset.sh); if (i >= 0 && a.length > 1) a.splice(i, 1); else if (i === -1 && a.length < 4) a.push(b.dataset.sh); else if (i === -1) { a.shift(); a.push(b.dataset.sh); } st.navigation.mobileShortcuts = a; }); syncMobileShortcuts(); renderSettings(); });
    document.getElementById('nm-s')?.addEventListener('click', async () => { Storage.updateState((st) => { st.settings.notificationsMaster = !st.settings.notificationsMaster; }); await ensureNotifPermission(); scheduleNativeReminders(); renderSettings(); });
    document.getElementById('nm-t')?.addEventListener('click', async () => { await ensureNotifPermission(); const n = getNative(); if (n?.scheduleReminder) { await n.scheduleReminder({ id: 9999, title: `${T().getMeta().toast} • Test Alert`, body: 'Outside notifications are working!', triggerAtMs: Date.now() + 10000, taskId: '', category: 'test' }); themeToast('Scheduled in 10s — close app to test!'); } else themeToast('Android APK required'); });
    document.getElementById('ap-s')?.addEventListener('click', () => { if (s.appLockEnabled) { Storage.updateState((st) => { st.settings.appLockEnabled = false; st.settings.appLockHash = ''; st.settings.userManuallyEnabledLock = false; }); renderSettings(); } else openPinOverlay({ badge: 'APP LOCK', title: 'Set PIN', sub: '4-digit startup PIN', setupMode: true, allowCancel: true, onSuccess: (pin) => { Storage.updateState((st) => { st.settings.appLockEnabled = true; st.settings.appLockHash = hashPin(pin); st.settings.userManuallyEnabledLock = true; }); renderSettings(); } }); });
    document.getElementById('be')?.addEventListener('click', () => { const u = URL.createObjectURL(new Blob([JSON.stringify(Storage.getState(), null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = `nexora-${todayStr()}.json`; a.click(); URL.revokeObjectURL(u); });
    document.getElementById('br')?.addEventListener('click', () => { localStorage.removeItem('nexora_v1_state'); location.reload(); });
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
      getTasksForDate(st, t).forEach((tk) => { if (!tk.isDoneForDate && tk.time) { const diff = parseTimeToMins(tk.time) - nowM, k = `${t}_${tk.id}`; if (diff > 0 && diff <= lead && !firedAlerts.has(k)) { firedAlerts.add(k); themeToast(`Up next: ${tk.title}`); } } });
    }, 30000);
  }

  function openCommandSearchModal() {
    openModal({
      title: 'Command & Search',
      bodyHtml: `<input id="cq" class="input-field" placeholder='Try "spider", "f1", "iron"'/><div id="cr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>`,
      onOpen: (b) => {
        const qEl = b.querySelector('#cq'), rEl = b.querySelector('#cr');
        const draw = () => {
          const q = qEl.value.trim().toLowerCase(), rows = [];
          T().getCatalog().forEach((th) => {
            if (q && (th.name.toLowerCase().includes(q) || th.id.includes(q))) {
              rows.push({ l: `Theme: ${th.name}`, f: () => { Storage.updateState((s) => { s.settings.conceptTheme = th.id; }); applyAllAppearance(); } });
            }
          });
          ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].forEach((v) => {
            if (!q || v.toLowerCase().includes(q)) rows.push({ l: `Open ${v}`, f: () => switchView(v) });
          });
          rEl.innerHTML = rows.map((r, i) => `<button class="ff-select-opt" data-ci="${i}">${escapeHtml(r.l)}</button>`).join('');
          rEl.querySelectorAll('[data-ci]').forEach((x) => x.onclick = () => { closeModal(); rows[Number(x.dataset.ci)].f(); });
        };
        qEl.oninput = draw; draw();
      }
    });
  }
  function openQuickHubModal() {
    openModal({
      title: 'Quick Hub',
      bodyHtml: `<div class="more-sheet-grid"><button id="ht">${Icons.timetable}<span>New Task</span></button><button id="hh">${Icons.habits}<span>New Habit</span></button><button id="hs">${Icons.study}<span>Study</span></button><button id="hf">${Icons.fitness}<span>Fitness</span></button></div>`,
      onOpen: (b) => {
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
      bodyHtml: `<form id="ob" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="obn" class="input-field" placeholder="Your Name" required/><input id="obe" class="input-field" value="JEE 2028" placeholder="Any Exam Goal"/><button class="btn btn-primary">Launch</button></form>`,
      onOpen: (b) => b.querySelector('#ob').onsubmit = async (e) => {
        e.preventDefault(); const ex = b.querySelector('#obe').value.trim(), est = await lookupExamDateAI(ex);
        Storage.updateState((s) => { s.setupCompleted = true; s.profile.name = b.querySelector('#obn').value.trim(); s.profile.examGoal = { name: ex, targetDate: est.date, totalChapters: est.chapters, completedChapters: 0 }; });
        closeModal(); updateLiveHeader(); renderActiveView();
      }
    });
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
