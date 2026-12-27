(function () {
  'use strict';

  const { Storage, Utils, Icons, Media } = window.FF;
  const { uid, todayStr, addDays, formatDateDisplay, formatTime12h, parseTimeToMins, escapeHtml, hashPin, haptic, playTone, showToast, openModal, closeModal } = Utils;

  let activeView = 'home';
  let isEditingCanvas = false;
  let isStealthActive = true;
  let timetableFilter = 'all';
  let habitFilter = 'All';
  let styleTab = 'wardrobe';
  let styleFilterOpen = false;
  let styleCategoryFilter = 'All';
  let settingsPath = { topic: null, subtopic: null };
  let studyTickInterval = null;
  let screenTimeInterval = null;
  let notifCheckInterval = null;
  let dragWidgetId = null;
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

  const CONCEPTS = [
    { id: 'none', name: 'Palette Pure', sub: 'Uses selected color palette', dot: '', sec: '', bg: '' },
    { id: 'f1-pitwall', name: 'Apex F1 Pitwall', sub: 'Carbon weave, apex curbs & RPM gauge', dot: '#EF4444', sec: '#FACC15', bg: '#120C0E' },
    { id: 'mission-control', name: 'Mission Control', sub: 'Orbital Earth arc & vector dials', dot: '#38BDF8', sec: '#E2E8F0', bg: '#061020' },
    { id: 'f22-stealth', name: 'F-22 Stealth Cockpit', sub: 'Night-vision emerald radar HUD', dot: '#34D399', sec: '#FBBF24', bg: '#07120E' },
    { id: 'neo-tokyo', name: 'Neo-Tokyo Midnight', sub: 'Neon skyline & cyber rain', dot: '#F43F5E', sec: '#00F2FF', bg: '#100720' },
    { id: 'swiss-horology', name: 'Swiss Horology', sub: 'Chronograph bezel ticks & rose gold', dot: '#E2B887', sec: '#A1A1AA', bg: '#121014' },
    { id: 'porsche-gt', name: 'Porsche GT Track', sub: 'Acid-lime chrono & aero lines', dot: '#A3E635', sec: '#EF4444', bg: '#0E1214' },
    { id: 'dune-arrakis', name: 'Dune Arrakis', sub: 'Desert ridges & amber eclipse', dot: '#F59E0B', sec: '#D97706', bg: '#16100A' },
    { id: 'kyoto-bamboo', name: 'Zen Kyoto Bamboo', sub: 'Sumi-ink & bamboo serenity', dot: '#86EFAC', sec: '#D4C4A8', bg: '#0A120C' },
    { id: 'tron-grid', name: 'Tron Grid Legacy', sub: 'Pitch-black & 3D cyan laser grid', dot: '#00E5FF', sec: '#FF6B00', bg: '#030608' },
    { id: 'titanium-studio', name: 'Titanium Studio', sub: 'Anodized dark aluminum & cobalt', dot: '#F4F4F5', sec: '#3B82F6', bg: '#121218' }
  ];

  const LAYOUTS = [
    { id: 'nebula-bento', name: 'Nebula Bento', desc: '12-col desktop / 2-col mobile bento + frosted rail' },
    { id: 'orbital-dock', name: 'Orbital Dock', desc: 'Centered flow + floating capsule dock' },
    { id: 'valkyrie-hud', name: 'Valkyrie HUD', desc: 'Slim icon rail + edge laser telemetry bar' },
    { id: 'horizon-top', name: 'Horizon Top-Nav', desc: 'Full-width unified top navigation' },
    { id: 'monolith-split', name: 'Monolith Split', desc: 'Wide split telemetry command deck' },
    { id: 'aether-spatial', name: 'Aether Spatial', desc: 'Detached ultra-rounded floating glass' },
    { id: 'swiss-grid', name: 'Swiss Grid', desc: 'Flat architectural noir + hairlines' },
    { id: 'hyperion-thumb', name: 'Hyperion Thumb-Arc', desc: 'Bottom-right ergonomic mobile reach' },
    { id: 'chrono-spine', name: 'Chrono Spine', desc: 'Right-rail + glowing vertical timeline' },
    { id: 'obsidian-nano', name: 'Obsidian Nano', desc: 'Fullscreen canvas + single launcher pill' }
  ];

  const CLOTH_CATEGORIES = [
    'Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts', 'Sweaters',
    'Jackets', 'Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts',
    'Sneakers', 'Crocs', 'Slides', 'Formal Shoes', 'Watches', 'Caps', 'Bags', 'Accessories'
  ];

  const WIDGET_CATALOG = [
    { type: 'briefing', title: 'Daily Briefing', desc: 'Morning/Evening readiness & rollover', defaultSize: 'full' },
    { type: 'daily_score', title: 'Daily Progress Score', desc: 'Score, bar & breakdown', defaultSize: 'full' },
    { type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Gauge dial, study target & dock', defaultSize: 'full' },
    { type: 'exam_goal', title: 'Exam Goal', desc: 'Days left & chapter pace', defaultSize: 'small' },
    { type: 'study', title: 'Study Dial', desc: 'Daily hours & active timer', defaultSize: 'small' },
    { type: 'timetable', title: "Today's Timetable", desc: 'Schedule & quick add', defaultSize: 'full' },
    { type: 'fitness', title: 'Fitness & Recovery', desc: 'Streak & quick workout link', defaultSize: 'small' },
    { type: 'habits', title: 'Habit Rhythm', desc: 'Quick-toggle habits', defaultSize: 'small' },
    { type: 'screentime', title: 'Screen Time & Shield', desc: 'Active time & blocked saves', defaultSize: 'full' },
    { type: 'note', title: 'Pinned Note', desc: 'Quick scratchpad card', defaultSize: 'small' },
    { type: 'countdown', title: 'Goal Countdown', desc: 'Custom date countdown', defaultSize: 'small' }
  ];

  const SIZE_LABELS = { small: '1×1', medium: '1×2 Tall', wide: '2×1 Wide', full: 'Full' };
  const SIZE_ORDER = ['small', 'medium', 'wide', 'full'];

  function getNative() { return window.Capacitor?.Plugins?.NexoraNative || null; }
  function normSize(sz) {
    if (sz === 'small' || sz === 'bento-span-4') return 'small';
    if (sz === 'medium' || sz === 'bento-span-6') return 'medium';
    if (sz === 'wide' || sz === 'bento-span-8') return 'wide';
    return 'full';
  }
  function sizeToSpan(sz) {
    const k = normSize(sz);
    return k === 'small' ? 'bento-span-4' : k === 'medium' ? 'bento-span-6' : k === 'wide' ? 'bento-span-8' : 'bento-span-12';
  }
  function nextSize(sz) {
    const idx = SIZE_ORDER.indexOf(normSize(sz));
    return SIZE_ORDER[(idx + 1) % SIZE_ORDER.length];
  }
  function sectionHead(title, extraHtml = '') {
    return `<div class="home-section-header"><div class="section-title-row"><h2 class="home-section-title">${escapeHtml(title)}</h2><div class="section-theme-stripe"></div></div>${extraHtml}</div>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const state = Storage.getState();
    isStealthActive = state.stealth?.bootHidden !== false;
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
        badge: 'NEXORA LOCK', title: 'Unlock Nexora', sub: 'Enter your 4-digit App Lock PIN',
        expectedHash: state.settings.appLockHash, allowCancel: false, onSuccess: () => bootReady(state)
      });
    } else {
      bootReady(state);
    }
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
      if (document.hidden && Storage.getState().stealth?.autoRelock !== false && !isStealthActive) engageStealth(false);
    });
  }

  async function ensureNotifPermission() {
    try {
      const native = getNative();
      if (native?.requestNotificationPermission && Storage.getState().settings?.notificationsMaster !== false) {
        await native.requestNotificationPermission();
      }
    } catch (_) {}
  }

  async function loadCustomWallpaper() {
    const el = document.getElementById('ambient-custom-wallpaper');
    if (!el) return;
    if (!Storage.getState().settings?.hasCustomWallpaper) {
      el.style.backgroundImage = ''; el.classList.remove('has-wallpaper'); return;
    }
    const dataUrl = await Media.getWallpaper();
    if (dataUrl) { el.style.backgroundImage = `url("${dataUrl}")`; el.classList.add('has-wallpaper'); }
  }

  function applyAllAppearance() {
    const s = Storage.getState().settings;
    const root = document.documentElement;
    const pal = PALETTES.find((p) => p.id === s.palettePreset) || PALETTES[0];
    root.setAttribute('data-ui', pal.id);
    root.setAttribute('data-concept', s.conceptTheme || 'none');
    root.setAttribute('data-layout', s.layoutPreset || 'nebula-bento');
    root.setAttribute('data-glass', s.glassStyle || 'frosted');
    root.setAttribute('data-corners', s.cornerStyle || 'editorial');
    root.setAttribute('data-font', s.fontPreset || 'editorial');
    root.setAttribute('data-density', s.uiDensity || 'balanced');
    root.setAttribute('data-motion', s.motionSpeed || 'silky');
    root.setAttribute('data-ambient', s.ambientStyle || 'orbs');
    root.setAttribute('data-ring', s.ringStyle || 'gradient');
    root.setAttribute('data-check', s.checkStyle || 'circle');

    const anims = s.animations || {};
    Storage.ANIMATION_META.forEach((m) => root.setAttribute(`data-anim-${m.key}`, anims[m.key] === false ? 'off' : 'on'));
    try {
      localStorage.setItem('nexora_theme', pal.id);
      localStorage.setItem('nexora_concept', s.conceptTheme || 'none');
      localStorage.setItem('nexora_layout', s.layoutPreset || 'nebula-bento');
      localStorage.setItem('nexora_glass', s.glassStyle || 'frosted');
      localStorage.setItem('nexora_corners', s.cornerStyle || 'editorial');
      localStorage.setItem('nexora_font', s.fontPreset || 'editorial');
      localStorage.setItem('nexora_density', s.uiDensity || 'balanced');
      localStorage.setItem('nexora_motion', s.motionSpeed || 'silky');
      localStorage.setItem('nexora_ambient', s.ambientStyle || 'orbs');
      localStorage.setItem('nexora_ring', s.ringStyle || 'gradient');
      localStorage.setItem('nexora_check', s.checkStyle || 'circle');
    } catch (_) {}
    document.getElementById('nx-meta-theme-color')?.setAttribute('content', pal.meta);
    renderInlineHeaderNav();
    syncAndroidWidgets();
  }

  function getActiveThemeColors() {
    const s = Storage.getState().settings;
    const con = CONCEPTS.find((c) => c.id === s.conceptTheme);
    const pal = PALETTES.find((p) => p.id === s.palettePreset) || PALETTES[0];
    if (con && con.dot) return { accent: con.dot, secondary: con.sec, bg: con.bg, concept: con.id };
    return { accent: pal.dot, secondary: pal.sec, bg: pal.bg, concept: 'none' };
  }

  function renderInlineHeaderNav() {
    const slot = document.getElementById('header-inline-nav');
    if (!slot) return;
    const views = [['home', 'Home'], ['timetable', 'Schedule'], ['study', 'Study'], ['fitness', 'Fitness'], ['habits', 'Habits'], ['styleStudio', 'Style'], ['analytics', 'Stats'], ['settings', 'Settings']];
    slot.innerHTML = views.map(([id, l]) => `<button type="button" class="pill-tab ${activeView === id ? 'active' : ''}" data-inline-view="${id}">${l}</button>`).join('');
    slot.querySelectorAll('[data-inline-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.inlineView)));
  }

  function syncMobileShortcuts() {
    const shortcuts = (Storage.getState().navigation?.mobileShortcuts || ['home', 'timetable', 'study', 'fitness']).slice(0, 4);
    const wrap = document.getElementById('mobile-nav-buttons');
    if (!wrap) return;
    const labels = { home: 'Home', timetable: 'Schedule', study: 'Study', fitness: 'Fitness', habits: 'Habits', styleStudio: 'Style', analytics: 'Stats', settings: 'Settings' };
    wrap.innerHTML = shortcuts.map((v) => `<button type="button" class="mobile-nav-btn ${activeView === v ? 'active' : ''}" data-view="${v}">${Icons[v] || Icons.home}<span>${labels[v] || v}</span></button>`).join('') +
      `<button type="button" class="mobile-nav-btn" id="open-more-tab-btn">${Icons.more}<span>More</span></button>`;
    wrap.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.getElementById('open-more-tab-btn')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('more-sheet-backdrop')?.classList.remove('hidden'); });
  }

  function updateLiveHeader() {
    const state = Storage.getState();
    const p = state.profile || {};
    const name = (p.name || 'Friend').trim() || 'Friend';
    const alias = (p.appAlias || 'NEXORA').trim() || 'NEXORA';
    const now = new Date();
    const stats = getTodayStats(state);

    const brandWord = document.getElementById('brand-wordmark');
    const brandAv = document.getElementById('brand-avatar-badge');
    const avEl = document.getElementById('header-avatar');
    if (brandWord) brandWord.textContent = alias;
    if (brandAv) brandAv.textContent = alias.charAt(0).toUpperCase();
    if (avEl) avEl.textContent = name.charAt(0).toUpperCase();

    const dateEl = document.getElementById('header-date');
    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

    const greetEl = document.getElementById('header-greeting');
    if (greetEl) {
      const persona = p.headerPersona || 'greeting';
      if (persona === 'clock') greetEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      else if (persona === 'exam' && p.examGoal?.targetDate) greetEl.textContent = `${p.examGoal.name || 'Exam'} • ${getExamDaysLeft(p.examGoal.targetDate)}d left`;
      else if (persona === 'alignment') greetEl.textContent = `Alignment ${stats.score}% • ${formatStudyHours(stats.studyMins)}`;
      else {
        const hr = now.getHours();
        greetEl.textContent = `${hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, ${name}`;
      }
    }

    const subEl = document.getElementById('header-persona-sub');
    if (subEl) { subEl.textContent = p.headerMantra || ''; subEl.classList.toggle('hidden', !p.headerMantra); }
    const ticker = document.getElementById('mobile-nav-ticker');
    if (ticker) ticker.textContent = `SCORE ${stats.score}% • STUDY ${formatStudyHours(stats.studyMins)} • STREAK ${stats.fitStreak}D`;
    const splitTel = document.getElementById('nav-live-telemetry');
    if (splitTel) splitTel.innerHTML = `<div style="font-weight:700;color:var(--accent-primary);">Score ${stats.score}%</div><div style="color:var(--taupe);">Study ${formatStudyHours(stats.studyMins)} • ${stats.habitsDone}/${stats.habits.length} habits</div>`;
    const nanoLbl = document.getElementById('nano-nav-label');
    if (nanoLbl) nanoLbl.textContent = `${alias} • ${activeView.toUpperCase()}`;
  }

  // --- BULLETPROOF STEALTH GESTURE (5 CONTINUOUS OR DISCRETE SLIDES; 1 SLIDE + 2 TAPS TO PANIC HIDE) ---
  function setupStealthGestures() {
    const zone = document.getElementById('header-greeting-zone');
    if (!zone) return;

    let lastX = null;
    let totalMove = 0;
    let segDir = 0;
    let segStartX = null;
    let slideCount = 0;
    let lastSlideAt = 0;
    let panicSlideAt = 0;
    let panicTaps = [];

    function begin(x) { lastX = x; segStartX = x; totalMove = 0; segDir = 0; }
    function move(x) {
      if (lastX === null || segStartX === null) return;
      const stepDx = x - lastX;
      lastX = x;
      if (Math.abs(stepDx) < 3) return;
      const dir = stepDx > 0 ? 1 : -1;
      const dist = Math.abs(x - segStartX);
      totalMove += Math.abs(stepDx);

      if (segDir === 0) segDir = dir;
      if (dir !== segDir && dist >= 28) {
        registerSlide();
        segDir = dir;
        segStartX = x;
      } else if (dist >= 58) {
        registerSlide();
        segStartX = x;
      }
    }
    function end(x) {
      if (lastX === null) return;
      const now = Date.now();
      if (totalMove < 12 && !isStealthActive && now - panicSlideAt < 3500) {
        panicTaps = panicTaps.filter((t) => now - t < 1800);
        panicTaps.push(now);
        if (panicTaps.length >= 2) {
          panicSlideAt = 0; panicTaps = [];
          engageStealth(true);
        }
      }
      lastX = null; segStartX = null;
    }

    function registerSlide() {
      const now = Date.now();
      if (isStealthActive) {
        if (now - lastSlideAt > 4500) slideCount = 0;
        lastSlideAt = now;
        slideCount++;
        if (slideCount >= 5) {
          slideCount = 0;
          triggerStealthUnlock();
        }
      } else {
        panicSlideAt = now;
        panicTaps = [];
      }
    }

    zone.addEventListener('touchstart', (e) => begin(e.touches[0].clientX), { passive: true });
    zone.addEventListener('touchmove', (e) => { move(e.touches[0].clientX); }, { passive: true });
    zone.addEventListener('touchend', (e) => end(e.changedTouches[0].clientX), { passive: true });
    zone.addEventListener('mousedown', (e) => begin(e.clientX));
    zone.addEventListener('mousemove', (e) => { if (e.buttons === 1) move(e.clientX); });
    zone.addEventListener('mouseup', (e) => end(e.clientX));
  }

  function triggerStealthUnlock() {
    const existingHash = Storage.getState().stealth?.pinHash;
    if (!existingHash) {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Set Private PIN', sub: 'Independent 4-digit passcode',
        setupMode: true, allowCancel: true,
        onSuccess: (pin) => { Storage.updateState((s) => { s.stealth.pinHash = hashPin(pin); }); isStealthActive = false; haptic(14); renderActiveView(); }
      });
    } else {
      openPinOverlay({
        badge: 'PRIVATE SPACE', title: 'Enter Private PIN', sub: 'Independent passcode required',
        expectedHash: existingHash, allowCancel: true,
        onSuccess: () => { isStealthActive = false; haptic(14); renderActiveView(); }
      });
    }
  }

  function engageStealth(withHaptic = true) {
    isStealthActive = true;
    if (styleTab === 'outfits') styleTab = 'wardrobe';
    if (withHaptic) haptic(10);
    if (activeView === 'styleStudio' || activeView === 'home') renderActiveView();
  }

  function openPinOverlay({ badge, title, sub, expectedHash = '', setupMode = false, allowCancel = true, onSuccess }) {
    const ov = document.getElementById('pin-lock-overlay');
    if (!ov) return;
    let entered = '';
    document.getElementById('pin-lock-badge').textContent = badge || 'NEXORA LOCK';
    document.getElementById('pin-lock-title').textContent = title || 'Enter Passcode';
    document.getElementById('pin-lock-sub').textContent = sub || 'Enter 4-digit PIN';
    document.getElementById('pin-cancel-btn').style.visibility = allowCancel ? 'visible' : 'hidden';

    const drawDots = () => document.querySelectorAll('#pin-dots span').forEach((sp, i) => sp.classList.toggle('filled', i < entered.length));
    const cleanup = () => {
      ov.classList.add('hidden');
      document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((b) => { b.onclick = null; });
      document.getElementById('pin-back-btn').onclick = null;
      document.getElementById('pin-cancel-btn').onclick = null;
    };
    drawDots();
    ov.classList.remove('hidden');

    document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((btn) => {
      btn.onclick = () => {
        if (entered.length >= 4) return;
        entered += btn.dataset.pinKey; haptic(6); drawDots();
        if (entered.length === 4) {
          if (setupMode || hashPin(entered) === expectedHash) { const okPin = entered; cleanup(); onSuccess(okPin); }
          else { haptic(35); entered = ''; drawDots(); document.getElementById('pin-lock-sub').textContent = 'Incorrect PIN — try again'; }
        }
      };
    });
    document.getElementById('pin-back-btn').onclick = () => { entered = entered.slice(0, -1); drawDots(); };
    document.getElementById('pin-cancel-btn').onclick = () => { if (allowCancel) cleanup(); };
  }

  function setupNavigation() {
    document.querySelectorAll('[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    const moreSheet = document.getElementById('more-sheet-backdrop');
    document.getElementById('close-more-sheet')?.addEventListener('click', () => moreSheet?.classList.add('hidden'));
    moreSheet?.addEventListener('click', (e) => { if (e.target === moreSheet) moreSheet.classList.add('hidden'); });
    document.getElementById('nano-nav-pill')?.addEventListener('click', () => moreSheet?.classList.remove('hidden'));
    const modalBd = document.getElementById('modal-backdrop');
    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    modalBd?.addEventListener('click', (e) => { if (e.target === modalBd) closeModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeModal(); moreSheet?.classList.add('hidden'); document.getElementById('zen-curtain')?.classList.add('hidden'); }
    });
  }

  function setupHeaderButtons() {
    document.getElementById('header-profile-btn')?.addEventListener('click', openProfileModal);
    document.getElementById('header-search-btn')?.addEventListener('click', openCommandSearchModal);
    document.getElementById('header-hub-btn')?.addEventListener('click', openQuickHubModal);
  }

  function switchView(viewId) {
    if (!viewId) return;
    if (viewId !== 'home') exitEditMode();
    activeView = viewId;
    document.querySelectorAll('.dashboard-view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${viewId}`)?.classList.add('active');
    document.querySelectorAll('.mobile-nav-btn, .desktop-nav-links .nav-item-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    renderInlineHeaderNav();
    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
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
      const taskId = e.detail?.taskId;
      if (!taskId) return;
      Storage.updateState((s) => {
        const t = s.timetable.tasks.find((x) => x.id === taskId);
        if (t) t.done = true;
        const h = s.habits.items.find((x) => x.id === taskId);
        if (h) { h.completedDates = h.completedDates || {}; h.completedDates[todayStr()] = true; }
      });
      showToast('Completed from notification!');
      renderActiveView();
    });
    window.addEventListener('nx-hardware-back-pressed', () => {
      const zen = document.getElementById('zen-curtain');
      if (zen && !zen.classList.contains('hidden')) { zen.classList.add('hidden'); return; }
      const gp = document.getElementById('ff-glass-picker-backdrop');
      if (gp && !gp.classList.contains('hidden')) { gp.classList.add('hidden'); return; }
      const modal = document.getElementById('modal-backdrop');
      if (modal && !modal.classList.contains('hidden')) { closeModal(); return; }
      const sheet = document.getElementById('more-sheet-backdrop');
      if (sheet && !sheet.classList.contains('hidden')) { sheet.classList.add('hidden'); return; }
      if (activeView === 'home' && isEditingCanvas) { exitEditMode(); renderHome(); return; }
      if (activeView === 'settings' && (settingsPath.topic || settingsPath.subtopic)) {
        if (settingsPath.subtopic) settingsPath.subtopic = null; else settingsPath.topic = null;
        renderSettings(); return;
      }
      if (activeView !== 'home') { switchView('home'); return; }
      getNative()?.exitApp?.().catch(() => {});
    });

    try {
      const native = getNative();
      if (native?.consumePendingLaunch) {
        const res = await native.consumePendingLaunch();
        if (res?.taskId) {
          Storage.updateState((s) => {
            const t = s.timetable.tasks.find((x) => x.id === res.taskId);
            if (t) t.done = true;
          });
        }
        if (res?.action) handleNativeAction(res.action);
      }
      if (native?.getShieldStats) {
        const st = await native.getShieldStats();
        Storage.updateState((s) => { s.analytics.blockedToday = st?.blockedCount || 0; });
      }
    } catch (_) {}
  }

  function handleNativeAction(a) {
    if (a === 'go_home') switchView('home');
    else if (a === 'go_timetable') switchView('timetable');
    else if (a === 'go_study') switchView('study');
    else if (a === 'go_fitness') switchView('fitness');
    else if (a === 'go_habits') switchView('habits');
    else if (a === 'go_analytics') switchView('analytics');
    else if (a === 'open_style') switchView('styleStudio');
    else if (a === 'add_task') { switchView('timetable'); openTaskModal(); }
    else if (a === 'start_focus') { switchView('study'); startStudyTimer(); }
    else if (a === 'study_pause') pauseStudyTimer();
    else if (a === 'study_finish') completeStudyPhase();
    else if (a === 'log_workout') { switchView('fitness'); window.NexoraFitness?.openNewWorkoutModal?.(); }
  }

  async function syncAndroidWidgets() {
    const native = getNative();
    if (!native?.updateWidgetStats) return;
    try {
      const state = Storage.getState();
      const stats = getTodayStats(state);
      const pending = stats.todayTasks.filter((t) => !t.isDoneForDate);
      const next = pending[0];
      const weekHabits = Array.from({ length: 7 }, (_, i) => {
        const ds = addDays(stats.today, i - 6);
        const done = stats.habits.filter((h) => h.completedDates?.[ds]).length;
        return stats.habits.length ? Math.round((done / stats.habits.length) * 100) : 0;
      });
      const weekStudy = Array.from({ length: 7 }, (_, i) => {
        const ds = addDays(stats.today, i - 6);
        return Math.min(100, Math.round((getTodayStudyMinutes(state, ds) / stats.studyTarget) * 100));
      });
      const themeColors = getActiveThemeColors();

      await native.updateWidgetStats({
        score: String(stats.score),
        studyLabel: `${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}`,
        studyMins: stats.studyMins,
        studyTargetMins: stats.studyTarget,
        nextTaskTitle: next ? next.title : 'All tasks complete',
        nextTaskTime: next ? formatTime12h(next.time) : '',
        topTasksJson: JSON.stringify(pending.slice(0, 3).map((t) => ({ title: t.title, time: formatTime12h(t.time) }))),
        habitPct: stats.habitPct,
        habitLabel: `${stats.habitsDone}/${stats.habits.length}`,
        weekHabitDotsJson: JSON.stringify(weekHabits),
        weekStudyPctJson: JSON.stringify(weekStudy),
        screenMins: stats.screenMins,
        fitnessLabel: stats.fitDoneToday ? 'Session Complete' : `${stats.fitStreak}d Streak`,
        fitnessMins7d: stats.fitStreak * 30,
        themeWidgets: state.settings?.themeWidgets !== false,
        themeAccent: themeColors.accent,
        themeSecondary: themeColors.secondary,
        themeBg: themeColors.bg,
        themeConcept: themeColors.concept
      });
    } catch (_) {}
  }

  function getTasksForDate(state, dateStr) {
    const dow = new Date(dateStr + 'T00:00:00').getDay();
    return (state.timetable?.tasks || []).filter((t) => {
      const base = t.date || todayStr();
      if (base === dateStr) return true;
      if (base > dateStr) return false;
      if (t.repeat === 'daily') return true;
      if (t.repeat === 'weekdays') return dow >= 1 && dow <= 5;
      if (t.repeat === 'weekly') return new Date(base + 'T00:00:00').getDay() === dow;
      return false;
    }).map((t) => ({ ...t, isDoneForDate: t.repeat && t.repeat !== 'once' ? Boolean(t.completedDates?.[dateStr]) : Boolean(t.done) }));
  }

  function getTodayStudyMinutes(state, ds = todayStr()) {
    return (state.study?.sessions || []).filter((s) => s.date === ds).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
  }
  function getExamDaysLeft(targetDate) {
    if (!targetDate) return 0;
    const diff = Math.ceil((new Date(targetDate + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000);
    return Number.isFinite(diff) ? Math.max(0, diff) : 0;
  }
  function getTodayStats(state) {
    const today = todayStr();
    const todayTasks = getTasksForDate(state, today);
    const tasksDone = todayTasks.filter((t) => t.isDoneForDate).length;
    const taskPct = todayTasks.length ? Math.round((tasksDone / todayTasks.length) * 100) : 100;
    const habits = state.habits?.items || [];
    const habitsDone = habits.filter((h) => h.completedDates?.[today] || h.freezeUsedDates?.[today]).length;
    const habitPct = habits.length ? Math.round((habitsDone / habits.length) * 100) : 0;
    const studyMins = getTodayStudyMinutes(state, today);
    const studyTarget = Math.max(1, state.study?.dailyTargetMinutes || 360);
    const studyPct = Math.min(100, Math.round((studyMins / studyTarget) * 100));
    const score = Math.round(studyPct * 0.4 + habitPct * 0.35 + taskPct * 0.25);
    const screenMins = state.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0;
    const fitStreak = window.NexoraFitness?.getStreak?.() || state.fitness?.streak || 0;
    const fitLogs = window.NexoraFitness?.getLogs?.() || state.fitness?.logs || {};
    const fitDoneToday = Boolean(fitLogs[today]);
    const prev3 = [1, 2, 3].reduce((acc, d) => acc + getTodayStudyMinutes(state, addDays(today, -d)), 0);
    const readiness = prev3 > studyTarget * 2.7 ? 'Recover' : score >= 65 ? 'Peak' : 'Steady';
    return { today, todayTasks, tasksDone, taskPct, habits, habitsDone, habitPct, studyMins, studyTarget, studyPct, score, screenMins, fitStreak, fitDoneToday, readiness };
  }
  function formatStudyHours(m) { return `${(m / 60).toFixed(1)}h`; }
  function formatMMSS(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

  // --- HOME DASHBOARD (2-COL MOBILE RESIZABLE BENTO + CLIPPED SHINE + LONG-PRESS EDIT) ---
  function exitEditMode() { isEditingCanvas = false; document.getElementById('floating-done-pill')?.remove(); }

  function renderHome() {
    const container = document.getElementById('view-home');
    if (!container) return;
    const state = Storage.getState();
    const stats = getTodayStats(state);
    const widgets = (state.homeLayout?.widgets || []).filter((w) => w.visible !== false);

    document.getElementById('floating-done-pill')?.remove();
    if (isEditingCanvas) {
      const doneBtn = document.createElement('button');
      doneBtn.id = 'floating-done-pill'; doneBtn.type = 'button'; doneBtn.className = 'floating-done-pill';
      doneBtn.innerHTML = `${Icons.check}<span>Done Editing</span>`;
      doneBtn.addEventListener('click', () => { exitEditMode(); renderHome(); });
      document.body.appendChild(doneBtn);
    }

    container.innerHTML = `
      ${sectionHead('Home')}
      <div class="home-bento-grid ${isEditingCanvas ? 'active-canvas-edit' : ''}">
        ${widgets.map((w) => renderWidgetCard(w, state, stats)).join('')}
        ${isEditingCanvas ? `
          <button type="button" class="bento-card bento-span-4 bento-add-widget-card" id="btn-add-widget-card">
            <div class="add-widget-icon">+</div>
            <div style="font-weight:700;color:var(--accent-primary);font-size:0.86rem;">Add Widget</div>
          </button>
        ` : ''}
      </div>
    `;
    bindHomeEvents();
  }

  function renderWidgetCard(w, state, stats) {
    const szKey = normSize(w.size);
    const span = sizeToSpan(szKey);
    const artCls = w.type === 'briefing' ? 'theme-hero-card rim-hero' : (w.type === 'focus_hub' || w.type === 'study') ? 'theme-dial-card' : '';
    let body = '';

    if (w.type === 'briefing') {
      const isEve = new Date().getHours() >= 18;
      const unfinished = stats.todayTasks.filter((t) => !t.isDoneForDate && (!t.repeat || t.repeat === 'once'));
      body = `
        <div style="font-family:var(--font-display);font-size:1.38rem;font-weight:700;">
          ${isEve ? 'Evening Wrap-Up' : 'Morning Briefing'} • <span style="color:var(--accent-primary);">${stats.readiness} Readiness</span>
        </div>
        <div style="font-size:0.82rem;color:var(--ink-soft);">Today's score: ${stats.score}% • ${unfinished.length} task(s) left.</div>
        ${isEve && unfinished.length ? `<button type="button" class="btn btn-primary btn-sm" id="brief-rollover-btn" style="align-self:flex-start;">Rollover ${unfinished.length}</button>` : ''}
      `;
    } else if (w.type === 'daily_score') {
      body = `
        <div class="flex-between"><div class="tabular-nums" style="font-family:var(--font-display);font-size:2.3rem;font-weight:700;">${stats.score}</div><span style="font-size:0.8rem;color:var(--taupe);">/ 100</span></div>
        <div class="score-bar-track"><div class="score-bar-fill" style="width:${stats.score}%;"></div></div>
        <div style="font-size:0.74rem;color:var(--ink-soft);">Study ${stats.studyPct}% • Habits ${stats.habitPct}% • Tasks ${stats.taskPct}%</div>
        <button type="button" class="btn btn-glow-cta btn-sm" data-home-action="go_analytics" style="align-self:flex-start;">Analytics ↗</button>
      `;
    } else if (w.type === 'focus_hub') {
      const dashOffset = Math.round(264 - (264 * stats.score) / 100);
      body = `
        <div class="focus-hero-inner">
          <div class="hero-dial-wrap">
            <svg class="hero-dial-svg" viewBox="0 0 100 100">
              <circle class="hero-dial-ticks" cx="50" cy="50" r="34" />
              <circle class="hero-dial-track" cx="50" cy="50" r="42" />
              <circle class="hero-dial-bar" cx="50" cy="50" r="42" stroke-dasharray="264" stroke-dashoffset="${dashOffset}" />
            </svg>
            <div>
              <div class="hero-dial-val tabular-nums">${stats.score}%</div>
              <div style="font-size:0.68rem;color:var(--taupe);font-weight:700;">DAILY ALIGNMENT</div>
            </div>
          </div>
          <div>
            <div class="tabular-nums" style="font-size:1rem;font-weight:700;">${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}</div>
            <div style="font-size:0.74rem;color:var(--ink-soft);">Study Target</div>
          </div>
        </div>
        <div class="bento-action-dock">
          <button type="button" class="dock-btn" data-home-action="add_task">${Icons.timetable}<span>Task</span></button>
          <button type="button" class="dock-btn" data-home-action="add_habit">${Icons.habits}<span>Habit</span></button>
          <button type="button" class="dock-btn" data-home-action="go_study">${Icons.study}<span>Timer</span></button>
          <button type="button" class="dock-btn" data-home-action="go_fitness">${Icons.fitness}<span>Workout</span></button>
        </div>
      `;
    } else if (w.type === 'exam_goal') {
      const ex = state.profile?.examGoal || { name: 'JEE 2028', targetDate: addDays(stats.today, 365), totalChapters: 90, completedChapters: 0 };
      const dLeft = getExamDaysLeft(ex.targetDate);
      body = `
        <div style="font-weight:800;color:var(--accent-primary);font-size:0.9rem;">${escapeHtml(ex.name)}</div>
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:1.85rem;font-weight:700;">${dLeft} <span style="font-size:0.75rem;color:var(--taupe);">days</span></div>
        <div style="font-size:0.72rem;color:var(--ink-soft);">${ex.completedChapters}/${ex.totalChapters} ch</div>
      `;
    } else if (w.type === 'timetable') {
      const list = stats.todayTasks.slice(0, 4);
      body = `
        <div class="flex-between"><span style="font-size:0.76rem;color:var(--ink-soft);">${stats.tasksDone}/${stats.todayTasks.length} done</span><button type="button" class="btn btn-ghost btn-sm" data-home-action="add_task">+ Add</button></div>
        <div>
          ${list.length ? list.map((t) => `<div class="tt-item-card"><div class="tt-item-left"><button type="button" class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-home-task-toggle="${escapeHtml(t.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button><div style="min-width:0;"><div style="font-weight:700;font-size:0.86rem;${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div><div style="font-size:0.7rem;color:var(--taupe);">${formatTime12h(t.time)}</div></div></div></div>`).join('') : `<div style="font-size:0.8rem;color:var(--taupe);">No tasks today.</div>`}
        </div>
      `;
    } else if (w.type === 'study') {
      const timer = state.study?.timer || {};
      body = `
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:1.55rem;font-weight:700;">${formatStudyHours(stats.studyMins)}</div>
        <div style="font-size:0.72rem;color:var(--ink-soft);">${timer.status === 'running' ? formatMMSS(timer.remainingSeconds) : `Goal ${formatStudyHours(stats.studyTarget)}`}</div>
        <button type="button" class="btn btn-primary btn-sm" data-home-action="go_study" style="align-self:flex-start;">Timer</button>
      `;
    } else if (w.type === 'fitness') {
      body = `
        <div style="font-weight:700;font-size:0.9rem;">${stats.fitDoneToday ? 'Done ✓' : 'Train'}</div>
        <div style="font-size:0.76rem;color:var(--accent-tertiary);font-weight:700;">⚡ ${stats.fitStreak}d Streak</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_fitness" style="align-self:flex-start;">Open</button>
      `;
    } else if (w.type === 'habits') {
      body = `
        <div style="font-size:0.76rem;color:var(--ink-soft);">${stats.habitsDone}/${stats.habits.length} (${stats.habitPct}%)</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.3rem;">
          ${stats.habits.slice(0, 3).map((h) => { const d = Boolean(h.completedDates?.[stats.today]); return `<button type="button" class="pill-tab ${d ? 'active' : ''}" data-home-habit-toggle="${escapeHtml(h.id)}">${d ? '✓ ' : ''}${escapeHtml(h.name)}</button>`; }).join('')}
        </div>
      `;
    } else if (w.type === 'screentime') {
      const blocked = state.analytics?.blockedToday || 0;
      body = `<div class="tabular-nums" style="font-family:var(--font-display);font-size:1.65rem;font-weight:700;">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div><div style="font-size:0.74rem;color:var(--accent-tertiary);">🛡️ ${blocked} blocked (~${blocked * 5}m saved)</div>`;
    } else if (w.type === 'note') {
      body = `<div style="font-size:0.82rem;color:var(--ink-soft);">${escapeHtml(w.config?.text || 'Stay focused.')}</div><button type="button" class="btn btn-ghost btn-sm" data-edit-note-widget="${escapeHtml(w.id)}" style="align-self:flex-start;">Edit</button>`;
    } else if (w.type === 'countdown') {
      body = `<div class="tabular-nums" style="font-family:var(--font-display);font-size:1.8rem;font-weight:700;color:var(--accent-primary);">${getExamDaysLeft(w.config?.targetDate || addDays(stats.today, 30))}d</div><div style="font-size:0.76rem;">${escapeHtml(w.config?.label || 'Milestone')}</div>`;
    }

    return `
      <div class="bento-card ${artCls} ${span}" draggable="${isEditingCanvas ? 'true' : 'false'}" data-widget-card="${escapeHtml(w.id)}">
        <button type="button" class="widget-corner-btn remove" data-remove-widget="${escapeHtml(w.id)}">−</button>
        <button type="button" class="widget-corner-btn resize" data-cycle-size="${escapeHtml(w.id)}">${Icons.resize}</button>
        <span class="widget-size-pill">${SIZE_LABELS[szKey]}</span>
        <span class="widget-label-badge">${escapeHtml(w.title)}</span>
        ${body}
      </div>
    `;
  }

  function bindHomeEvents() {
    document.querySelectorAll('[data-widget-card]').forEach((card) => {
      const wId = card.dataset.widgetCard;
      let holdTimer = null;
      const startHold = (e) => {
        if (isEditingCanvas || e.target.closest('button, a, input')) return;
        holdTimer = setTimeout(() => { isEditingCanvas = true; haptic(18); renderHome(); }, 420);
      };
      const cancelHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };
      card.addEventListener('touchstart', startHold, { passive: true });
      card.addEventListener('touchend', cancelHold);
      card.addEventListener('touchmove', cancelHold);
      card.addEventListener('mousedown', startHold);
      card.addEventListener('mouseup', cancelHold);
      card.addEventListener('dragstart', () => { if (!isEditingCanvas) return; dragWidgetId = wId; card.classList.add('dragging-card'); });
      card.addEventListener('dragend', () => { dragWidgetId = null; document.querySelectorAll('[data-widget-card]').forEach((c) => c.classList.remove('dragging-card', 'drag-over-card')); });
      card.addEventListener('dragover', (e) => { if (isEditingCanvas && dragWidgetId && dragWidgetId !== wId) { e.preventDefault(); card.classList.add('drag-over-card'); } });
      card.addEventListener('dragleave', () => card.classList.remove('drag-over-card'));
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!isEditingCanvas || !dragWidgetId || dragWidgetId === wId) return;
        Storage.updateState((s) => {
          const arr = s.homeLayout.widgets;
          const fi = arr.findIndex((x) => x.id === dragWidgetId), ti = arr.findIndex((x) => x.id === wId);
          if (fi >= 0 && ti >= 0) { const [mv] = arr.splice(fi, 1); arr.splice(ti, 0, mv); }
        });
        haptic(10); renderHome();
      });
    });

    document.getElementById('btn-add-widget-card')?.addEventListener('click', openAddWidgetModal);
    document.querySelectorAll('[data-cycle-size]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      Storage.updateState((s) => { const w = s.homeLayout.widgets.find((x) => x.id === b.dataset.cycleSize); if (w) w.size = nextSize(w.size); });
      haptic(8); renderHome();
    }));
    document.querySelectorAll('[data-remove-widget]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      Storage.updateState((s) => {
        const idx = s.homeLayout.widgets.findIndex((x) => x.id === b.dataset.removeWidget);
        if (idx >= 0) { if (s.homeLayout.widgets[idx].id.startsWith('w_custom_')) s.homeLayout.widgets.splice(idx, 1); else s.homeLayout.widgets[idx].visible = false; }
      });
      renderHome();
    }));
    document.getElementById('brief-rollover-btn')?.addEventListener('click', () => {
      const today = todayStr(), tomorrow = addDays(today, 1);
      Storage.updateState((s) => s.timetable.tasks.forEach((t) => { if ((t.date || today) === today && !t.done && (!t.repeat || t.repeat === 'once')) t.date = tomorrow; }));
      showToast('Rolled over to tomorrow'); renderHome();
    });
    document.querySelectorAll('[data-home-task-toggle]').forEach((b) => b.addEventListener('click', () => toggleTaskCompletion(b.dataset.homeTaskToggle, todayStr())));
    document.querySelectorAll('[data-home-habit-toggle]').forEach((b) => b.addEventListener('click', () => toggleHabitToday(b.dataset.homeHabitToggle)));
    document.querySelectorAll('[data-home-action]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.homeAction;
      if (a === 'add_task') openTaskModal(); else if (a === 'add_habit') openHabitModal();
      else if (a === 'go_study') switchView('study'); else if (a === 'go_fitness') switchView('fitness'); else if (a === 'go_analytics') switchView('analytics');
    }));
    document.querySelectorAll('[data-edit-note-widget]').forEach((b) => b.addEventListener('click', () => openNoteWidgetModal(b.dataset.editNoteWidget)));
  }

  function openAddWidgetModal() {
    const hidden = (Storage.getState().homeLayout?.widgets || []).filter((w) => w.visible === false);
    openModal({
      title: 'Add Widget',
      bodyHtml: `
        ${hidden.length ? `<div class="form-group"><label class="form-label">Restore Hidden</label>${hidden.map((w) => `<div class="catalog-widget-card"><strong>${escapeHtml(w.title)}</strong><button type="button" class="btn btn-primary btn-sm" data-rw="${escapeHtml(w.id)}">Restore</button></div>`).join('')}</div>` : ''}
        <div class="form-group"><label class="form-label">Catalog</label>${WIDGET_CATALOG.map((c) => `<div class="catalog-widget-card"><div><strong>${escapeHtml(c.title)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(c.desc)}</div></div><button type="button" class="btn btn-ghost btn-sm" data-ac="${c.type}">+ Add</button></div>`).join('')}</div>
      `,
      onOpen: (b) => {
        b.querySelectorAll('[data-rw]').forEach((btn) => btn.addEventListener('click', () => {
          Storage.updateState((s) => { const w = s.homeLayout.widgets.find((x) => x.id === btn.dataset.rw); if (w) w.visible = true; });
          closeModal(); renderHome();
        }));
        b.querySelectorAll('[data-ac]').forEach((btn) => btn.addEventListener('click', () => {
          const spec = WIDGET_CATALOG.find((x) => x.type === btn.dataset.ac);
          Storage.updateState((s) => {
            const h = s.homeLayout.widgets.find((x) => x.type === spec.type && x.visible === false);
            if (h) h.visible = true; else s.homeLayout.widgets.push({ id: uid('w_custom'), type: spec.type, title: spec.title, size: spec.defaultSize, visible: true, config: {} });
          });
          closeModal(); renderHome();
        }));
      }
    });
  }

  function openNoteWidgetModal(widgetId) {
    const w = Storage.getState().homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    openModal({
      title: 'Pinned Note',
      bodyHtml: `<form id="fn-n" style="display:flex;flex-direction:column;gap:0.8rem;"><textarea id="fn-t" class="input-field" rows="4">${escapeHtml(w.config?.text || '')}</textarea><button type="submit" class="btn btn-primary">Save</button></form>`,
      onOpen: (b) => b.querySelector('#fn-n').addEventListener('submit', (e) => {
        e.preventDefault();
        Storage.updateState((s) => { const t = s.homeLayout.widgets.find((x) => x.id === widgetId); if (t) { t.config = t.config || {}; t.config.text = b.querySelector('#fn-t').value; } });
        closeModal(); renderHome();
      })
    });
  }

  // --- TIMETABLE ---
  function toggleTaskCompletion(taskId, dateStr) {
    Storage.updateState((s) => {
      const t = s.timetable.tasks.find((x) => x.id === taskId);
      if (!t) return;
      if (t.repeat && t.repeat !== 'once') { t.completedDates = t.completedDates || {}; t.completedDates[dateStr] = !t.completedDates[dateStr]; }
      else t.done = !t.done;
    });
    haptic(10); window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderActiveView();
  }

  function renderTimetable() {
    const container = document.getElementById('view-timetable');
    if (!container) return;
    const state = Storage.getState();
    const selectedDate = state.timetable?.selectedDate || todayStr();
    const viewMode = state.timetable?.viewMode || 'list';
    const tasks = getTasksForDate(state, selectedDate).sort((a, b) => parseTimeToMins(a.time || '23:59') - parseTimeToMins(b.time || '23:59'));
    const filtered = tasks.filter((t) => timetableFilter === 'pending' ? !t.isDoneForDate : timetableFilter === 'done' ? t.isDoneForDate : true);

    container.innerHTML = `
      ${sectionHead('Timetable', `<div style="display:flex;gap:0.4rem;"><button type="button" class="btn btn-ghost btn-sm" id="tt-autopilot-btn">Autopilot</button><button type="button" class="btn btn-primary btn-sm" id="tt-add-btn">+ Task</button></div>`)}
      <div class="glass-card" style="padding:0.9rem;display:flex;flex-direction:column;gap:0.65rem;">
        <div class="flex-between" style="flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="tt-prev-day">${Icons.chevronLeft}</button>
            <span style="display:inline-flex;min-width:148px;"><input type="date" id="tt-date-picker" value="${escapeHtml(selectedDate)}" /></span>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-next-day">${Icons.chevronRight}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-today-btn">Today</button>
          </div>
          <div class="segmented-pill-row" style="width:auto;min-width:165px;">
            <button type="button" class="segmented-pill-item ${viewMode === 'list' ? 'active' : ''}" data-tt-mode="list">List</button>
            <button type="button" class="segmented-pill-item ${viewMode === 'timeline' ? 'active' : ''}" data-tt-mode="timeline">Timeline</button>
          </div>
        </div>
        <div class="segmented-pill-row">
          <button type="button" class="segmented-pill-item ${timetableFilter === 'all' ? 'active' : ''}" data-tt-filter="all">All (${tasks.length})</button>
          <button type="button" class="segmented-pill-item ${timetableFilter === 'pending' ? 'active' : ''}" data-tt-filter="pending">Pending</button>
          <button type="button" class="segmented-pill-item ${timetableFilter === 'done' ? 'active' : ''}" data-tt-filter="done">Done</button>
        </div>
      </div>
      <div class="glass-card" style="padding:1rem;">
        ${filtered.length ? filtered.map((t) => `
          <div class="tt-item-card" data-swipe-task="${escapeHtml(t.id)}">
            <div class="tt-item-left">
              <button type="button" class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-tt-toggle="${escapeHtml(t.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:0.94rem;${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                <div style="font-size:0.72rem;color:var(--taupe);">${formatTime12h(t.time)} • ${t.duration || 45}m • ${escapeHtml(t.category || 'Study')}${t.repeat && t.repeat !== 'once' ? ` • ${t.repeat}` : ''}</div>
              </div>
            </div>
            <div style="display:flex;gap:0.3rem;flex-shrink:0;">
              <button type="button" class="btn btn-ghost btn-sm" data-tt-focus="${escapeHtml(t.id)}">Focus</button>
              <button type="button" class="icon-btn" data-tt-del="${escapeHtml(t.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button>
            </div>
          </div>
        `).join('') : `<div style="text-align:center;padding:1.5rem;color:var(--taupe);">No tasks on ${escapeHtml(formatDateDisplay(selectedDate))}.</div>`}
      </div>
    `;
    Utils.upgradeAllControls();
    document.getElementById('tt-add-btn')?.addEventListener('click', () => openTaskModal(null, selectedDate));
    document.getElementById('tt-autopilot-btn')?.addEventListener('click', () => {
      Storage.updateState((s) => {
        const occ = new Set(getTasksForDate(s, selectedDate).map((x) => Math.floor(parseTimeToMins(x.time || '09:00') / 60)));
        [[8, `${s.profile?.examGoal?.name || 'Study'} Deep Block`, 60], [11, 'Practice & Revision', 50], [17, 'Workout Session', 50], [20, 'Evening Review', 30]].forEach(([hr, title, dur]) => {
          if (!occ.has(hr)) s.timetable.tasks.push({ id: uid('task'), title, date: selectedDate, time: `${String(hr).padStart(2, '0')}:00`, duration: dur, category: 'Study', priority: 'High', repeat: 'once', done: false });
        });
      });
      scheduleNativeTaskReminders(); showToast('Autopilot scheduled your day'); renderTimetable();
    });
    document.getElementById('tt-prev-day')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, -1); }); renderTimetable(); });
    document.getElementById('tt-next-day')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, 1); }); renderTimetable(); });
    document.getElementById('tt-today-btn')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = todayStr(); }); renderTimetable(); });
    document.getElementById('tt-date-picker')?.addEventListener('change', (e) => { if (e.target.value) { Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; }); renderTimetable(); } });
    document.querySelectorAll('[data-tt-mode]').forEach((b) => b.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.viewMode = b.dataset.ttMode; }); renderTimetable(); }));
    document.querySelectorAll('[data-tt-filter]').forEach((b) => b.addEventListener('click', () => { timetableFilter = b.dataset.ttFilter; renderTimetable(); }));
    document.querySelectorAll('[data-tt-toggle]').forEach((b) => b.addEventListener('click', () => toggleTaskCompletion(b.dataset.ttToggle, selectedDate)));
    document.querySelectorAll('[data-tt-del]').forEach((b) => b.addEventListener('click', () => {
      let rem = null;
      Storage.updateState((s) => { const i = s.timetable.tasks.findIndex((x) => x.id === b.dataset.ttDel); if (i >= 0) [rem] = s.timetable.tasks.splice(i, 1); });
      renderTimetable();
      if (rem) showToast('Task deleted', 3200, { label: 'Undo', onClick: () => { Storage.updateState((s) => s.timetable.tasks.unshift(rem)); renderTimetable(); } });
    }));
    document.querySelectorAll('[data-tt-focus]').forEach((b) => b.addEventListener('click', () => { Storage.updateState((s) => { s.study.timer.linkedTaskId = b.dataset.ttFocus; }); switchView('study'); }));
  }

  function openTaskModal(taskId = null, defaultDate = null) {
    const state = Storage.getState();
    const existing = taskId ? state.timetable.tasks.find((t) => t.id === taskId) : null;
    let priority = existing?.priority || 'Medium', repeat = existing?.repeat || 'once';
    openModal({
      title: existing ? 'Edit Task' : 'New Task',
      bodyHtml: `
        <form id="f-task" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Title *</label><input type="text" id="t-title" class="input-field" value="${escapeHtml(existing?.title || '')}" required /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Date</label><input type="date" id="t-date" value="${escapeHtml(existing?.date || defaultDate || todayStr())}" /></div>
            <div class="form-group"><label class="form-label">Start Time</label><input type="time" id="t-time" value="${escapeHtml(existing?.time || '09:00')}" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Minutes</label><input type="number" id="t-dur" class="input-field" value="${existing?.duration || 45}" min="5" /></div>
            <div class="form-group"><label class="form-label">Category</label><select id="t-cat">${['Study', 'Work', 'Personal', 'Health'].map((c) => `<option value="${c}">${c}</option>`).join('')}</select></div>
          </div>
          <div class="segmented-pill-row" id="t-rep">${['once', 'daily', 'weekdays', 'weekly'].map((r) => `<button type="button" class="segmented-pill-item ${repeat === r ? 'active' : ''}" data-val="${r}">${r}</button>`).join('')}</div>
          <div class="segmented-pill-row" id="t-pri">${['Low', 'Medium', 'High'].map((p) => `<button type="button" class="segmented-pill-item ${priority === p ? 'active' : ''}" data-val="${p}">${p}</button>`).join('')}</div>
          <button type="submit" class="btn btn-primary">Save Task</button>
        </form>
      `,
      onOpen: (b) => {
        b.querySelectorAll('#t-rep .segmented-pill-item').forEach((x) => x.addEventListener('click', () => { b.querySelectorAll('#t-rep .segmented-pill-item').forEach((y) => y.classList.remove('active')); x.classList.add('active'); repeat = x.dataset.val; }));
        b.querySelectorAll('#t-pri .segmented-pill-item').forEach((x) => x.addEventListener('click', () => { b.querySelectorAll('#t-pri .segmented-pill-item').forEach((y) => y.classList.remove('active')); x.classList.add('active'); priority = x.dataset.val; }));
        b.querySelector('#f-task').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = b.querySelector('#t-title').value.trim(), date = b.querySelector('#t-date').value || todayStr(), time = b.querySelector('#t-time').value || '09:00', duration = Number(b.querySelector('#t-dur').value) || 45, category = b.querySelector('#t-cat').value || 'Study';
          Storage.updateState((s) => { s.timetable.tasks.unshift({ id: uid('task'), title, date, time, duration, category, priority, repeat, done: false, completedDates: {} }); });
          closeModal(); scheduleNativeTaskReminders(); renderActiveView();
        });
      }
    });
  }

  // --- STUDY, MINI-TIMER, ZEN & SHIELD ---
  function startTimerEngine() {
    if (studyTickInterval) clearInterval(studyTickInterval);
    studyTickInterval = setInterval(() => {
      const state = Storage.getState();
      const t = state.study?.timer;
      if (!t || t.status !== 'running' || !t.endTimestamp) { updateFloatingMiniTimer(); return; }
      const rem = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      t.remainingSeconds = rem; Storage.saveState(state);
      const txt = formatMMSS(rem);
      const tot = (t.phase === 'break' ? state.study.breakDurationMinutes : state.study.studyDurationMinutes) * 60;
      const frac = Math.max(0, Math.min(1, rem / Math.max(1, tot)));
      const ro = document.getElementById('study-readout-el'), rg = document.getElementById('study-ring-el');
      if (ro) ro.textContent = txt; if (rg) rg.setAttribute('stroke-dashoffset', String(Math.round(565 * (1 - frac))));
      const zd = document.getElementById('zen-time-display'), zr = document.getElementById('zen-ring-fill');
      if (zd) zd.textContent = txt; if (zr) zr.setAttribute('stroke-dashoffset', String(Math.round(666 * (1 - frac))));
      updateFloatingMiniTimer();
      if (rem <= 0) completeStudyPhase();
    }, 1000);
  }

  function updateFloatingMiniTimer() {
    const pill = document.getElementById('floating-mini-timer');
    if (!pill) return;
    const t = Storage.getState().study?.timer;
    const zenOpen = !document.getElementById('zen-curtain')?.classList.contains('hidden');
    if (!t || t.status !== 'running' || activeView === 'study' || zenOpen) { pill.classList.add('hidden'); return; }
    pill.classList.remove('hidden');
    document.getElementById('mini-timer-clock').textContent = formatMMSS(t.remainingSeconds);
    document.getElementById('mini-timer-toggle').onclick = () => pauseStudyTimer();
    document.getElementById('mini-timer-zen').onclick = () => openZenMode();
  }

  function openZenMode() {
    const s = Storage.getState(); const t = s.study.timer;
    document.getElementById('zen-time-display').textContent = formatMMSS(t.remainingSeconds);
    document.getElementById('zen-curtain')?.classList.remove('hidden');
    document.getElementById('zen-exit-btn').onclick = () => { document.getElementById('zen-curtain')?.classList.add('hidden'); updateFloatingMiniTimer(); };
    document.getElementById('zen-toggle-btn').onclick = () => { if (Storage.getState().study.timer.status === 'running') pauseStudyTimer(); else startStudyTimer(); };
    document.getElementById('zen-finish-btn').onclick = () => { document.getElementById('zen-curtain')?.classList.add('hidden'); completeStudyPhase(); };
  }

  function startStudyTimer() {
    Storage.updateState((s) => {
      const t = s.study.timer; if (t.status === 'running') return;
      if (!t.remainingSeconds || t.remainingSeconds <= 0) t.remainingSeconds = (t.phase === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60;
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000; t.status = 'running';
    });
    getNative()?.showStudyNotification?.({ title: 'Nexora Deep Focus', body: 'Session active' }).catch(() => {});
    if (activeView === 'study') renderStudy(); updateFloatingMiniTimer();
  }
  function pauseStudyTimer() {
    Storage.updateState((s) => { const t = s.study.timer; if (t.status === 'running' && t.endTimestamp) t.remainingSeconds = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)); t.endTimestamp = null; t.status = 'paused'; });
    getNative()?.clearStudyNotification?.().catch(() => {});
    if (activeView === 'study') renderStudy(); updateFloatingMiniTimer();
  }
  function resetStudyTimer(phase = null) {
    Storage.updateState((s) => { const p = phase || s.study.timer.phase || 'study'; s.study.timer.phase = p; s.study.timer.status = 'idle'; s.study.timer.endTimestamp = null; s.study.timer.remainingSeconds = (p === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60; });
    getNative()?.clearStudyNotification?.().catch(() => {});
    if (activeView === 'study') renderStudy(); updateFloatingMiniTimer();
  }
  function completeStudyPhase() {
    const state = Storage.getState(); const wasStudy = state.study.timer.phase !== 'break';
    const logged = wasStudy ? state.study.studyDurationMinutes : 0;
    Storage.updateState((s) => {
      if (wasStudy) s.study.sessions.unshift({ id: uid('ses'), date: todayStr(), minutes: logged, completedAt: new Date().toISOString() });
      const np = wasStudy ? 'break' : 'study'; s.study.timer.phase = np; s.study.timer.remainingSeconds = (np === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60;
      s.study.timer.status = 'idle'; s.study.timer.endTimestamp = null;
    });
    getNative()?.clearStudyNotification?.().catch(() => {});
    playTone('chime'); haptic(25); showToast(wasStudy ? `+${logged}m logged!` : 'Break done!');
    window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderActiveView();
  }

  function renderStudy() {
    const container = document.getElementById('view-study');
    if (!container) return;
    const state = Storage.getState(), study = state.study, timer = study.timer, d = study.distraction || {};
    const tot = (timer.phase === 'break' ? study.breakDurationMinutes : study.studyDurationMinutes) * 60;
    const off = Math.round(565 * (1 - Math.max(0, Math.min(1, (timer.remainingSeconds || tot) / Math.max(1, tot)))));
    container.innerHTML = `
      ${sectionHead('Study Timer', `<button type="button" class="btn btn-ghost btn-sm" id="study-zen-btn">Zen Mode</button>`)}
      <div class="glass-card study-dial-box">
        <div class="segmented-pill-row" style="max-width:250px;">
          <button type="button" class="segmented-pill-item ${timer.phase !== 'break' ? 'active' : ''}" data-sp="study">Focus ${study.studyDurationMinutes}m</button>
          <button type="button" class="segmented-pill-item ${timer.phase === 'break' ? 'active' : ''}" data-sp="break">Break ${study.breakDurationMinutes}m</button>
        </div>
        <div class="study-svg-wrap">
          <svg class="study-svg-ring" viewBox="0 0 210 210"><circle class="study-ring-track" cx="105" cy="105" r="90"/><circle id="study-ring-el" class="study-ring-fill" cx="105" cy="105" r="90" stroke-dasharray="565" stroke-dashoffset="${off}"/></svg>
          <div class="study-ring-center"><div id="study-readout-el" class="study-time-readout">${formatMMSS(timer.remainingSeconds ?? tot)}</div><div style="font-size:0.72rem;color:var(--taupe);">${timer.phase === 'break' ? 'RECOVERY' : 'FOCUS'}</div></div>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="btn btn-primary" id="study-go-btn">${timer.status === 'running' ? 'Pause' : 'Start'}</button>
          <button type="button" class="btn btn-ghost" id="study-rst-btn">Reset</button>
          <button type="button" class="btn btn-ghost" id="study-log-btn">Log Now</button>
        </div>
        <div style="display:flex;gap:0.4rem;"><button type="button" class="pill-tab" data-pr="25,5">25/5</button><button type="button" class="pill-tab" data-pr="50,10">50/10</button><button type="button" class="pill-tab" data-pr="90,15">90/15</button></div>
      </div>

      <div class="glass-card" style="padding:1.1rem;display:flex;flex-direction:column;gap:0.8rem;">
        <div class="flex-between" style="flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.65rem;"><div class="app-monogram" style="border-radius:14px;">${Icons.shield}</div><div><strong>Focus Shield</strong><div style="font-size:0.74rem;color:var(--accent-tertiary);">🛡️ ${state.analytics?.blockedToday || 0} blocked today</div></div></div>
          <div style="display:flex;gap:0.4rem;"><button type="button" class="btn btn-primary btn-sm" id="sh-on">Activate</button><button type="button" class="btn btn-ghost btn-sm" id="sh-off">Stop</button></div>
        </div>
        <div class="shield-grid-2">
          <div class="shield-tile"><span>App Blocker</span><button type="button" class="nx-switch ${d.appBlockingEnabled ? 'on' : ''}" id="sw-ab"></button></div>
          <div class="shield-tile"><span>Web Filter</span><button type="button" class="nx-switch ${d.websiteBlockingEnabled ? 'on' : ''}" id="sw-wb"></button></div>
          <div class="shield-tile"><span>Strict Lock</span><button type="button" class="nx-switch ${d.strictExit ? 'on' : ''}" id="sw-st"></button></div>
          <div class="shield-tile" id="sh-apps-btn" style="cursor:pointer;"><span>Blocked Apps (${(d.blockedApps || []).length})</span><span>${Icons.chevronRight}</span></div>
        </div>
        <div class="grid-2"><button type="button" class="btn btn-ghost btn-sm" id="sh-sites-btn">Blocked Sites</button><button type="button" class="btn btn-ghost btn-sm" id="sh-perms-btn">Android Permissions</button></div>
      </div>
    `;

    document.getElementById('study-zen-btn')?.addEventListener('click', openZenMode);
    document.getElementById('study-go-btn')?.addEventListener('click', () => timer.status === 'running' ? pauseStudyTimer() : startStudyTimer());
    document.getElementById('study-rst-btn')?.addEventListener('click', () => resetStudyTimer());
    document.getElementById('study-log-btn')?.addEventListener('click', completeStudyPhase);
    document.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => resetStudyTimer(b.dataset.sp)));
    document.querySelectorAll('[data-pr]').forEach((b) => b.addEventListener('click', () => { const [st, br] = b.dataset.pr.split(',').map(Number); Storage.updateState((s) => { s.study.studyDurationMinutes = st; s.study.breakDurationMinutes = br; }); resetStudyTimer('study'); }));
    document.getElementById('sw-ab')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.appBlockingEnabled = !s.study.distraction.appBlockingEnabled; }); renderStudy(); });
    document.getElementById('sw-wb')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.websiteBlockingEnabled = !s.study.distraction.websiteBlockingEnabled; }); renderStudy(); });
    document.getElementById('sw-st')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.strictExit = !s.study.distraction.strictExit; }); renderStudy(); });
    document.getElementById('sh-apps-btn')?.addEventListener('click', openBlockedAppsModal);
    document.getElementById('sh-sites-btn')?.addEventListener('click', () => openModal({ title: 'Blocked Websites', bodyHtml: `<form id="fs" style="display:flex;gap:0.45rem;"><input id="si" class="input-field" placeholder="youtube.com" required/><button class="btn btn-primary btn-sm">Add</button></form>${(d.blockedWebsites || []).map((x) => `<div class="app-toggle-row"><span>${escapeHtml(x)}</span><button class="btn btn-danger btn-sm" data-ds="${escapeHtml(x)}">×</button></div>`).join('')}`, onOpen: (b) => { b.querySelector('#fs').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => s.study.distraction.blockedWebsites.push(b.querySelector('#si').value.trim().toLowerCase())); closeModal(); renderStudy(); }; b.querySelectorAll('[data-ds]').forEach((x) => x.onclick = () => { Storage.updateState((s) => { s.study.distraction.blockedWebsites = s.study.distraction.blockedWebsites.filter((k) => k !== x.dataset.ds); }); closeModal(); renderStudy(); }); } }));
    document.getElementById('sh-perms-btn')?.addEventListener('click', async () => { const n = getNative(); const p = n?.checkPermissions ? await n.checkPermissions() : {}; openModal({ title: 'Permissions', bodyHtml: n ? `<div class="app-toggle-row"><span>Overlay (${p.overlay ? 'OK' : 'Off'})</span><button class="btn btn-ghost btn-sm" id="po">Open</button></div><div class="app-toggle-row"><span>Usage (${p.usage ? 'OK' : 'Off'})</span><button class="btn btn-ghost btn-sm" id="pu">Open</button></div><div class="app-toggle-row"><span>Accessibility (${p.accessibility ? 'OK' : 'Off'})</span><button class="btn btn-ghost btn-sm" id="pa">Open</button></div>` : 'Available inside Android APK.', onOpen: (b) => { b.querySelector('#po')?.addEventListener('click', () => n.openOverlaySettings()); b.querySelector('#pu')?.addEventListener('click', () => n.openUsageSettings()); b.querySelector('#pa')?.addEventListener('click', () => n.openAccessibilitySettings()); } }); });
    document.getElementById('sh-on')?.addEventListener('click', async () => { const n = getNative(); if (!n?.startFocusBlocker) { showToast('Saved (Android APK required for blocking)'); return; } await n.startFocusBlocker({ appBlockingEnabled: Boolean(d.appBlockingEnabled), websiteBlockingEnabled: Boolean(d.websiteBlockingEnabled), strictExit: Boolean(d.strictExit), warningMessage: d.warningMessage, blockedPackages: d.blockedApps || [], blockedWebsites: d.blockedWebsites || [] }); showToast('Shield Activated'); });
    document.getElementById('sh-off')?.addEventListener('click', async () => { await getNative()?.stopFocusBlocker?.().catch(() => {}); showToast('Shield Stopped'); });
  }

  async function openBlockedAppsModal() {
    const n = getNative();
    let apps = [];
    if (n?.getInstalledApps) try { apps = (await n.getInstalledApps())?.apps || []; } catch (_) {}
    if (!apps.length) apps = [{ name: 'Instagram', package: 'com.instagram.android' }, { name: 'YouTube', package: 'com.google.android.youtube' }, { name: 'WhatsApp', package: 'com.whatsapp' }, { name: 'Reddit', package: 'com.reddit.frontpage' }];
    let q = '';
    openModal({
      title: 'Blocked Apps',
      bodyHtml: `<input id="ab-q" class="input-field" placeholder="Search apps..."/><div id="ab-l" style="display:flex;flex-direction:column;gap:0.45rem;"></div>`,
      onOpen: (b) => {
        const list = b.querySelector('#ab-l');
        const draw = () => {
          const blk = new Set(Storage.getState().study.distraction.blockedApps || []);
          list.innerHTML = apps.filter((a) => !q || a.name.toLowerCase().includes(q)).map((a) => `<div class="app-toggle-row"><div style="display:flex;align-items:center;gap:0.65rem;"><div class="app-monogram">${escapeHtml(a.name.charAt(0))}</div><strong>${escapeHtml(a.name)}</strong></div><button type="button" class="nx-switch ${blk.has(a.package) ? 'on' : ''}" data-tp="${escapeHtml(a.package)}"></button></div>`).join('');
          list.querySelectorAll('[data-tp]').forEach((sw) => sw.addEventListener('click', () => {
            Storage.updateState((s) => { const arr = s.study.distraction.blockedApps || []; const i = arr.indexOf(sw.dataset.tp); if (i >= 0) arr.splice(i, 1); else arr.push(sw.dataset.tp); s.study.distraction.blockedApps = arr; });
            haptic(8); draw(); renderStudy();
          }));
        };
        b.querySelector('#ab-q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
        draw();
      }
    });
  }

  // --- HABITS ---
  function toggleHabitToday(hId) {
    const today = todayStr();
    Storage.updateState((s) => { const h = s.habits.items.find((x) => x.id === hId); if (h) { h.completedDates = h.completedDates || {}; h.completedDates[today] = !h.completedDates[today]; } });
    haptic(10); window.dispatchEvent(new CustomEvent('nexora:data-updated')); renderActiveView();
  }
  function renderHabits() {
    const container = document.getElementById('view-habits'); if (!container) return;
    const state = Storage.getState(), today = todayStr(), items = state.habits?.items || [];
    const heat = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27));
    container.innerHTML = `
      ${sectionHead('Habits', `<button type="button" class="btn btn-primary btn-sm" id="hab-add">+ Habit</button>`)}
      <div class="glass-card" style="padding:1rem;"><div class="widget-label-badge" style="margin-bottom:0.45rem;">28-Day Heatmap</div><div class="heatmap-grid">${heat.map((d) => `<div class="heatmap-cell ${items.some((h) => h.completedDates?.[d]) ? 'on' : ''}"></div>`).join('')}</div></div>
      <div class="glass-card" style="padding:1rem;">
        ${items.map((h) => { const done = Boolean(h.completedDates?.[today]); return `<div class="tt-item-card"><div class="tt-item-left"><button type="button" class="tt-check-circle ${done ? 'checked' : ''}" data-ht="${escapeHtml(h.id)}"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button><div><div style="font-weight:700;">${escapeHtml(h.name)}</div><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(h.group)} • ${formatTime12h(h.reminderTime)}</div></div></div><button type="button" class="icon-btn" data-hd="${escapeHtml(h.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button></div>`; }).join('')}
      </div>
    `;
    document.getElementById('hab-add')?.addEventListener('click', openHabitModal);
    document.querySelectorAll('[data-ht]').forEach((b) => b.addEventListener('click', () => toggleHabitToday(b.dataset.ht)));
    document.querySelectorAll('[data-hd]').forEach((b) => b.addEventListener('click', () => { Storage.updateState((s) => { s.habits.items = s.habits.items.filter((x) => x.id !== b.dataset.hd); }); renderHabits(); }));
  }
  function openHabitModal() {
    let group = 'Morning';
    openModal({
      title: 'New Habit',
      bodyHtml: `<form id="fh" style="display:flex;flex-direction:column;gap:0.85rem;"><input id="hn" class="input-field" placeholder="Habit name" required/><div class="segmented-pill-row" id="hgp">${['Morning', 'Afternoon', 'Evening', 'Anytime'].map((g) => `<button type="button" class="segmented-pill-item ${g === group ? 'active' : ''}" data-v="${g}">${g}</button>`).join('')}</div><input type="time" id="htm" value="08:00"/><button class="btn btn-primary">Create</button></form>`,
      onOpen: (b) => {
        b.querySelectorAll('#hgp .segmented-pill-item').forEach((x) => x.addEventListener('click', () => { b.querySelectorAll('#hgp .segmented-pill-item').forEach((y) => y.classList.remove('active')); x.classList.add('active'); group = x.dataset.v; }));
        b.querySelector('#fh').addEventListener('submit', (e) => {
          e.preventDefault();
          Storage.updateState((s) => s.habits.items.push({ id: uid('hab'), name: b.querySelector('#hn').value.trim(), group, priority: 'medium', reminderTime: b.querySelector('#htm').value || '08:00', completedDates: {} }));
          closeModal(); scheduleNativeTaskReminders(); renderActiveView();
        });
      }
    });
  }

  // --- STYLE STUDIO ---
  async function renderStyleStudio() {
    const container = document.getElementById('view-styleStudio'); if (!container) return;
    const state = Storage.getState(), items = state.styleStudio?.items || [], outfits = state.styleStudio?.outfits || [];
    if (isStealthActive && styleTab === 'outfits') styleTab = 'wardrobe';
    const filtered = styleCategoryFilter === 'All' ? items : items.filter((i) => i.category === styleCategoryFilter);

    container.innerHTML = `
      ${sectionHead('Style Studio', `<div style="display:flex;gap:0.35rem;"><button type="button" class="btn btn-primary btn-sm" id="st-gen">Outfit</button><button type="button" class="btn btn-ghost btn-sm" id="st-add">+ Add</button><button type="button" class="icon-btn" id="st-flt" style="min-width:34px;height:34px;">${Icons.sliders}</button></div>`)}
      ${!isStealthActive ? `<div class="glass-card" style="padding:0.75rem 0.95rem;display:flex;justify-content:space-between;align-items:center;gap:0.5rem;"><span style="font-size:0.78rem;color:var(--ink-soft);">Private Vault Ready</span><button type="button" class="btn btn-ghost btn-sm" id="st-vault">Vault Controls</button></div>` : ''}
      <div class="segmented-pill-row">
        <button type="button" class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-stt="wardrobe">${isStealthActive ? 'Inventory' : 'Lookbook'}</button>
        ${!isStealthActive ? `<button type="button" class="segmented-pill-item ${styleTab === 'outfits' ? 'active' : ''}" data-stt="outfits">Outfits</button>` : ''}
        <button type="button" class="segmented-pill-item ${styleTab === 'shop' ? 'active' : ''}" data-stt="shop">Shopping</button>
      </div>
      ${styleFilterOpen ? `<div class="pill-tabs-scroll">${['All', ...CLOTH_CATEGORIES].map((c) => `<button type="button" class="pill-tab ${styleCategoryFilter === c ? 'active' : ''}" data-stc="${c}">${c}</button>`).join('')}</div>` : ''}
      <div id="st-slot"></div>
    `;

    const slot = document.getElementById('st-slot');
    if (styleTab === 'wardrobe') {
      if (!filtered.length) slot.innerHTML = `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">No items yet. Tap "+ Add".</div>`;
      else if (isStealthActive) {
        slot.innerHTML = `<div class="glass-card" style="padding:0.9rem;">${filtered.map((it) => `<div class="tt-item-card" data-op="${escapeHtml(it.id)}"><div><strong>${escapeHtml(it.name)}</strong><div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(it.category)} • ${it.inLaundry ? 'Laundry' : 'Clean'}${it.isCoachingShirt ? ' • Coaching Tee' : ''}</div></div></div>`).join('')}</div>`;
      } else {
        slot.innerHTML = `<div class="lookbook-grid">${filtered.map((it) => `<div class="lookbook-card" data-op="${escapeHtml(it.id)}"><div class="lookbook-media" id="lbm-${it.id}">${it.isCoachingShirt ? `<span class="coaching-chip">COACHING</span>` : ''}${it.hasFitImg ? `<span class="fit-verified-chip">Fit ✓</span>` : ''}<span>${Icons.styleStudio}</span></div><div class="lookbook-scrim"><strong style="font-size:0.84rem;">${escapeHtml(it.name)}</strong><span style="font-size:0.7rem;color:var(--taupe);">${escapeHtml(it.category)}</span></div></div>`).join('')}</div>`;
        filtered.forEach(async (it) => { if (it.hasPieceImg) { const u = await Media.getImage(`piece_${it.id}`); const b = document.getElementById(`lbm-${it.id}`); if (u && b) b.querySelector('span:last-child')?.replaceWith(Object.assign(document.createElement('img'), { src: u })); } });
      }
    } else if (styleTab === 'outfits' && !isStealthActive) {
      slot.innerHTML = outfits.map((o) => `<div class="glass-card" style="padding:0.95rem;margin-bottom:0.65rem;"><strong>${escapeHtml(o.name)}</strong><div style="font-size:0.78rem;color:var(--taupe);">${escapeHtml((o.pieceNames || []).join(' + '))}</div></div>`).join('') || `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">No saved outfits yet.</div>`;
    } else if (styleTab === 'shop') {
      const q = 'men minimalist sneakers';
      slot.innerHTML = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.7rem;"><strong>Trusted Deal Finder</strong><div style="display:flex;gap:0.4rem;"><input id="shq" class="input-field" placeholder="Search black hoodie, crocs..."/><button id="shgo" class="btn btn-primary btn-sm">Go</button></div><div id="shlinks" style="display:flex;gap:0.4rem;flex-wrap:wrap;"></div></div>`;
      const drawLinks = (query) => { const e = encodeURIComponent(query); document.getElementById('shlinks').innerHTML = `<a class="pill-tab" target="_blank" href="https://www.amazon.in/s?k=${e}&s=price-asc-rank">Amazon.in</a><a class="pill-tab" target="_blank" href="https://www.flipkart.com/search?q=${e}&sort=price_asc">Flipkart</a><a class="pill-tab" target="_blank" href="https://www.meesho.com/search?q=${e}">Meesho</a><a class="pill-tab" target="_blank" href="https://www.myntra.com/${e.replace(/%20/g, '-')}?sort=price_asc">Myntra</a><a class="pill-tab" target="_blank" href="https://www.ajio.com/search/?text=${e}">Ajio</a>`; };
      drawLinks(q); document.getElementById('shgo').onclick = () => { const v = document.getElementById('shq').value.trim(); if (v) drawLinks(v); };
    }

    document.getElementById('st-gen')?.addEventListener('click', openGenerateOutfitFlow);
    document.getElementById('st-add')?.addEventListener('click', openAddClothingModal);
    document.getElementById('st-flt')?.addEventListener('click', () => { styleFilterOpen = !styleFilterOpen; renderStyleStudio(); });
    document.getElementById('st-vault')?.addEventListener('click', openStealthVaultModal);
    document.querySelectorAll('[data-stt]').forEach((b) => b.addEventListener('click', () => { styleTab = b.dataset.stt; renderStyleStudio(); }));
    document.querySelectorAll('[data-stc]').forEach((b) => b.addEventListener('click', () => { styleCategoryFilter = b.dataset.stc; renderStyleStudio(); }));
    document.querySelectorAll('[data-op]').forEach((c) => c.addEventListener('click', () => {
      const it = items.find((x) => x.id === c.dataset.op); if (!it) return;
      openModal({ title: it.name, bodyHtml: `<div class="glass-subcard">${escapeHtml(it.category)} • ${it.inLaundry ? 'Laundry' : 'Clean'}</div><div class="grid-2"><button id="pc" class="btn btn-ghost btn-sm">${it.isCoachingShirt ? '✓ Coaching Tee' : 'Coaching Tee'}</button><button id="pl" class="btn btn-ghost btn-sm">${it.inLaundry ? 'Mark Clean' : 'Laundry'}</button></div><button id="pd" class="btn btn-danger btn-sm">Delete</button>`, onOpen: (b) => { b.querySelector('#pc').onclick = () => { Storage.updateState((s) => s.styleStudio.items.forEach((x) => { x.isCoachingShirt = x.id === it.id ? !x.isCoachingShirt : false; })); closeModal(); renderStyleStudio(); }; b.querySelector('#pl').onclick = () => { Storage.updateState((s) => { const x = s.styleStudio.items.find((k) => k.id === it.id); if (x) x.inLaundry = !x.inLaundry; }); closeModal(); renderStyleStudio(); }; b.querySelector('#pd').onclick = async () => { await Media.deleteImage(`piece_${it.id}`); Storage.updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== it.id); }); closeModal(); renderStyleStudio(); }; } });
    }));
  }

  function openAddClothingModal() {
    let rawImg = null, fitUrl = '', wandMode = 'erase', tol = 34;
    openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `
        <form id="fac" style="display:flex;flex-direction:column;gap:0.8rem;">
          <input type="file" id="cp-f" class="input-field" accept="image/*" />
          <div id="cp-ed" class="hidden" style="display:flex;flex-direction:column;gap:0.45rem;">
            <canvas id="cp-cv" class="bg-canvas-checker"></canvas>
            <div style="display:flex;gap:0.35rem;"><button type="button" id="cp-er" class="pill-tab active">Magic Erase</button><button type="button" id="cp-rs" class="pill-tab">Restore</button><input type="range" id="cp-tol" min="10" max="85" value="34" style="flex:1;"/></div>
          </div>
          ${!isStealthActive ? `<label class="form-label">Fit Photo (On You)</label><input type="file" id="cp-fit" class="input-field" accept="image/*" />` : ''}
          <input type="text" id="cp-n" class="input-field" placeholder="Name (e.g. Black Hoodie, Crocs)" />
          <select id="cp-c">${CLOTH_CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
          <div class="app-toggle-row"><span>Coaching T-Shirt</span><button type="button" class="nx-switch" id="cp-co"></button></div>
          <button type="submit" class="btn btn-primary">Save Piece</button>
        </form>
      `,
      onOpen: (b) => {
        let isCoach = false;
        b.querySelector('#cp-co').onclick = (e) => { isCoach = !isCoach; e.currentTarget.classList.toggle('on', isCoach); };
        const cv = b.querySelector('#cp-cv'), ed = b.querySelector('#cp-ed');
        const drawBg = () => {
          if (!rawImg) return;
          const sc = Math.min(1, 360 / Math.max(rawImg.width, rawImg.height));
          cv.width = Math.round(rawImg.width * sc); cv.height = Math.round(rawImg.height * sc);
          const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(rawImg, 0, 0, cv.width, cv.height);
          const id = ctx.getImageData(0, 0, cv.width, cv.height), d = id.data;
          const rb = d[0], gb = d[1], bb = d[2], tsq = tol * tol * 3;
          for (let i = 0; i < d.length; i += 4) if ((d[i] - rb) ** 2 + (d[i + 1] - gb) ** 2 + (d[i + 2] - bb) ** 2 <= tsq) d[i + 3] = 0;
          ctx.putImageData(id, 0, 0);
        };
        b.querySelector('#cp-f').onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { rawImg = img; ed.classList.remove('hidden'); drawBg(); }; img.src = r.result; }; r.readAsDataURL(f); };
        b.querySelector('#cp-tol').oninput = (e) => { tol = Number(e.target.value); drawBg(); };
        b.querySelector('#cp-er').onclick = () => { wandMode = 'erase'; b.querySelector('#cp-er').classList.add('active'); b.querySelector('#cp-rs').classList.remove('active'); };
        b.querySelector('#cp-rs').onclick = () => { wandMode = 'restore'; b.querySelector('#cp-rs').classList.add('active'); b.querySelector('#cp-er').classList.remove('active'); };
        cv.onclick = (e) => {
          const rect = cv.getBoundingClientRect(), cx = Math.floor(((e.clientX - rect.left) / rect.width) * cv.width), cy = Math.floor(((e.clientY - rect.top) / rect.height) * cv.height);
          const ctx = cv.getContext('2d', { willReadFrequently: true }), id = ctx.getImageData(0, 0, cv.width, cv.height), d = id.data;
          for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) { const nx = cx + dx, ny = cy + dy; if (dx * dx + dy * dy <= 256 && nx >= 0 && ny >= 0 && nx < cv.width && ny < cv.height) d[(ny * cv.width + nx) * 4 + 3] = wandMode === 'restore' ? 255 : 0; }
          ctx.putImageData(id, 0, 0);
        };
        b.querySelector('#cp-fit')?.addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { fitUrl = r.result; }; r.readAsDataURL(f); });
        b.querySelector('#fac').onsubmit = async (e) => {
          e.preventDefault();
          const pid = uid('piece'), pUrl = rawImg ? cv.toDataURL('image/png') : '';
          if (pUrl) await Media.saveImage(`piece_${pid}`, pUrl);
          if (fitUrl) await Media.saveImage(`fit_${pid}`, fitUrl);
          Storage.updateState((s) => {
            if (isCoach) s.styleStudio.items.forEach((x) => { x.isCoachingShirt = false; });
            s.styleStudio.items.unshift({ id: pid, name: b.querySelector('#cp-n').value.trim() || b.querySelector('#cp-c').value, category: b.querySelector('#cp-c').value, isCoachingShirt: isCoach, inLaundry: false, hasPieceImg: Boolean(pUrl), hasFitImg: Boolean(fitUrl) });
          });
          closeModal(); renderStyleStudio();
        };
      }
    });
  }

  function openGenerateOutfitFlow() {
    const clean = (Storage.getState().styleStudio?.items || []).filter((i) => !i.inLaundry);
    if (!clean.length) { showToast('Add clean clothes first'); return; }
    let occ = 'Casual';
    openModal({
      title: 'Generate Outfit',
      bodyHtml: `<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">${['Casual', 'Coaching', 'Campus', 'Party', 'Gym', 'Rainy'].map((o) => `<button type="button" class="pill-tab ${o === occ ? 'active' : ''}" data-oc="${o}">${o}</button>`).join('')}</div><div id="gor"></div><button id="go-b" class="btn btn-primary">Generate</button>`,
      onOpen: (b) => {
        b.querySelectorAll('[data-oc]').forEach((x) => x.onclick = () => { b.querySelectorAll('[data-oc]').forEach((y) => y.classList.remove('active')); x.classList.add('active'); occ = x.dataset.oc; });
        b.querySelector('#go-b').onclick = () => {
          const pick = (cats) => { const pool = clean.filter((i) => cats.includes(i.category)); return pool[Math.floor(Math.random() * pool.length)]; };
          let top = occ === 'Coaching' ? (clean.find((i) => i.isCoachingShirt) || pick(['Shirts', 'T-Shirts', 'Hoodies', 'Sweatshirts'])) : pick(['Shirts', 'T-Shirts', 'Hoodies', 'Sweatshirts', 'Polos']);
          const bot = pick(['Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts']);
          const sh = pick(['Sneakers', 'Crocs', 'Slides', 'Formal Shoes']);
          const acc = pick(['Watches', 'Caps', 'Bags', 'Accessories']);
          const chosen = [top, bot, sh, acc].filter(Boolean);
          b.querySelector('#gor').innerHTML = `<div class="outfit-collage-grid">${chosen.map((c) => `<div class="outfit-slot-card"><strong>${escapeHtml(c.name)}</strong><span style="font-size:0.7rem;color:var(--taupe);">${escapeHtml(c.category)}</span></div>`).join('')}</div>`;
        };
      }
    });
  }

  function openStealthVaultModal() {
    if (isStealthActive) return;
    const st = Storage.getState();
    openModal({
      title: 'Private Vault Controls',
      bodyHtml: `
        <div class="app-toggle-row"><span>Boot Hidden</span><button type="button" class="nx-switch ${st.stealth?.bootHidden !== false ? 'on' : ''}" id="sv-b"></button></div>
        <div class="app-toggle-row"><span>Auto-Relock</span><button type="button" class="nx-switch ${st.stealth?.autoRelock !== false ? 'on' : ''}" id="sv-a"></button></div>
        <button id="sv-l" class="btn btn-primary btn-sm">Lock Now</button>
      `,
      onOpen: (b) => {
        b.querySelector('#sv-b').onclick = () => { Storage.updateState((s) => { s.stealth.bootHidden = s.stealth.bootHidden === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-a').onclick = () => { Storage.updateState((s) => { s.stealth.autoRelock = s.stealth.autoRelock === false; }); openStealthVaultModal(); };
        b.querySelector('#sv-l').onclick = () => { closeModal(); engageStealth(true); };
      }
    });
  }

  // --- ANALYTICS ---
  async function renderAnalytics() {
    const container = document.getElementById('view-analytics'); if (!container) return;
    const state = Storage.getState(), stats = getTodayStats(state);
    const days = Array.from({ length: 7 }, (_, i) => { const ds = addDays(stats.today, i - 6); return { label: new Date(ds + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2), m: getTodayStudyMinutes(state, ds) }; });
    const mx = Math.max(60, ...days.map((x) => x.m));
    container.innerHTML = `
      ${sectionHead('Analytics')}
      <div class="grid-4">
        <div class="glass-card" style="padding:0.9rem;"><div class="widget-label-badge">Score</div><div style="font-size:1.75rem;font-weight:700;color:var(--accent-primary);">${stats.score}%</div></div>
        <div class="glass-card" style="padding:0.9rem;"><div class="widget-label-badge">Blocked</div><div style="font-size:1.75rem;font-weight:700;">${state.analytics?.blockedToday || 0}</div></div>
        <div class="glass-card" style="padding:0.9rem;"><div class="widget-label-badge">Habits</div><div style="font-size:1.75rem;font-weight:700;">${stats.habitPct}%</div></div>
        <div class="glass-card" style="padding:0.9rem;"><div class="widget-label-badge">Streak</div><div style="font-size:1.75rem;font-weight:700;">${stats.fitStreak}d</div></div>
      </div>
      <div class="glass-card" style="padding:1.1rem;"><div class="widget-label-badge">7-Day Study</div><div class="bar-chart-row">${days.map((d) => `<div class="bar-col"><div style="font-size:0.65rem;color:var(--taupe);">${d.m}m</div><div class="bar-fill" style="height:${Math.max(6, Math.round((d.m / mx) * 88))}px;"></div><div style="font-size:0.68rem;">${d.label}</div></div>`).join('')}</div></div>
    `;
  }

  // --- SETTINGS (TOPIC -> SUBTOPIC -> CONTENT + THEME WIDGETS + 24 ANIMATIONS + QUICK GUIDE) ---
  const TOPICS = [
    { id: 'profile', title: 'Profile & Exam Goal', icon: Icons.sparkle },
    { id: 'appearance', title: 'Appearance & Themes', icon: Icons.palette },
    { id: 'nav', title: 'Navigation & Alerts', icon: Icons.bell },
    { id: 'guide', title: 'Quick Guide', icon: Icons.book },
    { id: 'security', title: 'Security & Data', icon: Icons.lock }
  ];

  function renderSettings() {
    const container = document.getElementById('view-settings'); if (!container) return;
    if (!settingsPath.topic) {
      container.innerHTML = `${sectionHead('Settings')}${TOPICS.map((t) => `<button type="button" class="settings-topic-card" data-ot="${t.id}"><span style="display:flex;align-items:center;gap:0.7rem;">${t.icon}<strong>${t.title}</strong></span>${Icons.chevronRight}</button>`).join('')}`;
      container.querySelectorAll('[data-ot]').forEach((b) => b.onclick = () => { settingsPath = { topic: b.dataset.ot, subtopic: null }; renderSettings(); });
      return;
    }
    const subs = {
      profile: [['identity', 'Identity & Alias'], ['exam', 'Exam Goal (JEE/NEET)'], ['persona', 'Header Display']],
      appearance: [['layouts', '10 Whole-App Layouts'], ['palettes', '10 Color Palettes'], ['concepts', '10 Concept Themes'], ['widgets_theme', 'Theme Android Widgets'], ['surface', 'Glass, Corners & Fonts'], ['wallpaper', 'Custom Wallpaper'], ['animations', '24 Animations']],
      nav: [['shortcuts', 'Bottom 4 Tabs'], ['alerts', 'Phone Notifications']],
      guide: [['guide_home', 'Home & Edit Guide'], ['guide_fitness', 'Fitness Guide'], ['guide_study', 'Study & Shield Guide'], ['guide_style', 'Style Studio Guide']],
      security: [['applock', 'App PIN Lock'], ['backup', 'Backup & Reset']]
    }[settingsPath.topic] || [];

    if (!settingsPath.subtopic) {
      container.innerHTML = `${sectionHead(TOPICS.find((t) => t.id === settingsPath.topic).title, `<button class="btn btn-ghost btn-sm" id="sbk">${Icons.chevronLeft} Back</button>`)}${subs.map(([id, l]) => `<button type="button" class="settings-topic-card" data-os="${id}"><strong>${l}</strong>${Icons.chevronRight}</button>`).join('')}`;
      document.getElementById('sbk').onclick = () => { settingsPath = { topic: null, subtopic: null }; renderSettings(); };
      container.querySelectorAll('[data-os]').forEach((b) => b.onclick = () => { settingsPath.subtopic = b.dataset.os; renderSettings(); });
      return;
    }

    const s = Storage.getState().settings, p = Storage.getState().profile, sub = settingsPath.subtopic;
    let body = '';
    if (sub === 'identity') body = `<form id="si-f" class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><input id="si-n" class="input-field" value="${escapeHtml(p.name)}"/><input id="si-a" class="input-field" value="${escapeHtml(p.appAlias || 'NEXORA')}"/><button class="btn btn-primary btn-sm">Save</button></form>`;
    else if (sub === 'exam') body = `<form id="se-f" class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem;"><input id="se-n" class="input-field" value="${escapeHtml(p.examGoal?.name || 'JEE 2028')}"/><input type="date" id="se-d" value="${escapeHtml(p.examGoal?.targetDate || addDays(todayStr(), 365))}"/><button class="btn btn-primary btn-sm">Save</button></form>`;
    else if (sub === 'persona') body = `<div class="grid-2">${[['greeting', 'Greeting'], ['clock', 'Live Clock'], ['exam', 'Exam Days'], ['alignment', 'Alignment %']].map(([k, l]) => `<button class="theme-swatch-card ${p.headerPersona === k ? 'active' : ''}" data-hp="${k}">${l}</button>`).join('')}</div>`;
    else if (sub === 'layouts') body = LAYOUTS.map((l) => `<button class="settings-topic-card" data-pl="${l.id}"><div><strong>${l.name}</strong><div style="font-size:0.74rem;color:var(--taupe);">${l.desc}</div></div>${s.layoutPreset === l.id ? Icons.check : ''}</button>`).join('');
    else if (sub === 'palettes') body = `<div class="grid-2">${PALETTES.map((x) => `<button class="theme-swatch-card ${s.palettePreset === x.id ? 'active' : ''}" data-pp="${x.id}"><span class="theme-dot" style="background:${x.dot};"></span>${x.name}</button>`).join('')}</div>`;
    else if (sub === 'concepts') body = CONCEPTS.map((c) => `<button class="settings-topic-card" data-pc="${c.id}"><div><strong>${c.name}</strong><div style="font-size:0.74rem;color:var(--taupe);">${c.sub}</div></div>${s.conceptTheme === c.id ? Icons.check : ''}</button>`).join('');
    else if (sub === 'widgets_theme') body = `<div class="glass-card" style="padding:1rem;"><div class="app-toggle-row"><div><strong>Apply Theme to Android Home Widgets</strong><div style="font-size:0.74rem;color:var(--taupe);">Colors outside widgets using your active Concept Theme / Palette</div></div><button class="nx-switch ${s.themeWidgets !== false ? 'on' : ''}" id="tw-sw"></button></div></div>`;
    else if (sub === 'surface') body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.8rem;"><div class="segmented-pill-row">${['frosted', 'clear', 'matte'].map((g) => `<button class="segmented-pill-item ${s.glassStyle === g ? 'active' : ''}" data-kv="glassStyle,${g}">${g}</button>`).join('')}</div><div class="segmented-pill-row">${['editorial', 'sharp', 'pill'].map((g) => `<button class="segmented-pill-item ${s.cornerStyle === g ? 'active' : ''}" data-kv="cornerStyle,${g}">${g}</button>`).join('')}</div></div>`;
    else if (sub === 'wallpaper') body = `<div class="glass-card" style="padding:1rem;"><input type="file" id="wp-f" class="input-field" accept="image/*"/>${s.hasCustomWallpaper ? `<button id="wp-c" class="btn btn-danger btn-sm" style="margin-top:0.5rem;">Remove</button>` : ''}</div>`;
    else if (sub === 'animations') body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.5rem;">${Storage.ANIMATION_META.map((a) => `<div class="app-toggle-row"><div><strong>${a.label}</strong><div style="font-size:0.7rem;color:var(--taupe);">${a.desc}</div></div><button class="nx-switch ${s.animations?.[a.key] !== false ? 'on' : ''}" data-ta="${a.key}"></button></div>`).join('')}</div>`;
    else if (sub === 'shortcuts') { const cur = Storage.getState().navigation?.mobileShortcuts || []; body = `<div class="grid-2">${['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].map((v) => `<button class="pill-tab ${cur.includes(v) ? 'active' : ''}" data-sh="${v}">${v}</button>`).join('')}</div>`; }
    else if (sub === 'alerts') body = `<div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.8rem;"><div class="app-toggle-row"><span>Outside Phone Notifications</span><button class="nx-switch ${s.notificationsMaster ? 'on' : ''}" id="nm-sw"></button></div><div class="segmented-pill-row">${['meme', 'anime', 'bestie', 'stoic'].map((t) => `<button class="segmented-pill-item ${s.notifHumorTone === t ? 'active' : ''}" data-kv="notifHumorTone,${t}">${t}</button>`).join('')}</div><button id="nm-test" class="btn btn-primary btn-sm">Schedule Test Alert (10s)</button></div>`;
    else if (sub === 'applock') body = `<div class="glass-card" style="padding:1rem;"><div class="app-toggle-row"><span>App Startup PIN Lock</span><button class="nx-switch ${s.appLockEnabled ? 'on' : ''}" id="al-sw"></button></div></div>`;
    else if (sub === 'backup') body = `<div class="glass-card" style="padding:1rem;display:flex;gap:0.5rem;flex-wrap:wrap;"><button id="bk-ex" class="btn btn-primary btn-sm">Export JSON</button><button id="bk-rs" class="btn btn-danger btn-sm">Reset All</button></div>`;
    else body = `<div class="glass-card" style="padding:1.1rem;font-size:0.86rem;color:var(--ink-soft);"><strong>${escapeHtml(sub.replace('guide_', '').toUpperCase())}</strong><br>Long-press Home widgets to drag, tap ⤢ to resize (1×1 / 1×2 Tall / 2×1 Wide / Full), or tap + Add Widget. Use Custom Wheel Time Picker in Timetable & Habits, add ANY exercise in Fitness with anatomical visuals, and switch Themes for full UI + Android widget styling.</div>`;

    container.innerHTML = `${sectionHead(sub.replace('_', ' ').toUpperCase(), `<button class="btn btn-ghost btn-sm" id="sbk2">${Icons.chevronLeft} Back</button>`)}${body}`;
    Utils.upgradeAllControls();
    document.getElementById('sbk2').onclick = () => { settingsPath.subtopic = null; renderSettings(); };
    document.getElementById('si-f')?.addEventListener('submit', (e) => { e.preventDefault(); Storage.updateState((st) => { st.profile.name = document.getElementById('si-n').value.trim(); st.profile.appAlias = document.getElementById('si-a').value.trim() || 'NEXORA'; }); updateLiveHeader(); showToast('Saved'); });
    document.getElementById('se-f')?.addEventListener('submit', (e) => { e.preventDefault(); Storage.updateState((st) => { st.profile.examGoal.name = document.getElementById('se-n').value.trim(); st.profile.examGoal.targetDate = document.getElementById('se-d').value; }); updateLiveHeader(); showToast('Saved'); });
    document.querySelectorAll('[data-hp]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.profile.headerPersona = b.dataset.hp; }); updateLiveHeader(); renderSettings(); });
    document.querySelectorAll('[data-pl]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.layoutPreset = b.dataset.pl; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-pp]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.palettePreset = b.dataset.pp; st.settings.conceptTheme = 'none'; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-pc]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { st.settings.conceptTheme = b.dataset.pc; }); applyAllAppearance(); renderSettings(); });
    document.getElementById('tw-sw')?.addEventListener('click', () => { Storage.updateState((st) => { st.settings.themeWidgets = st.settings.themeWidgets === false; }); syncAndroidWidgets(); renderSettings(); });
    document.querySelectorAll('[data-kv]').forEach((b) => b.onclick = () => { const [k, v] = b.dataset.kv.split(','); Storage.updateState((st) => { st.settings[k] = v; }); applyAllAppearance(); renderSettings(); });
    document.getElementById('wp-f')?.addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { await Media.saveWallpaper(r.result); Storage.updateState((st) => { st.settings.hasCustomWallpaper = true; }); await loadCustomWallpaper(); renderSettings(); }; r.readAsDataURL(f); });
    document.getElementById('wp-c')?.addEventListener('click', async () => { await Media.deleteWallpaper(); Storage.updateState((st) => { st.settings.hasCustomWallpaper = false; }); await loadCustomWallpaper(); renderSettings(); });
    document.querySelectorAll('[data-ta]').forEach((sw) => sw.onclick = () => { Storage.updateState((st) => { st.settings.animations[sw.dataset.ta] = st.settings.animations[sw.dataset.ta] === false; }); applyAllAppearance(); renderSettings(); });
    document.querySelectorAll('[data-sh]').forEach((b) => b.onclick = () => { Storage.updateState((st) => { const a = st.navigation.mobileShortcuts || []; const i = a.indexOf(b.dataset.sh); if (i >= 0 && a.length > 1) a.splice(i, 1); else if (i === -1 && a.length < 4) a.push(b.dataset.sh); else if (i === -1) { a.shift(); a.push(b.dataset.sh); } st.navigation.mobileShortcuts = a; }); syncMobileShortcuts(); renderSettings(); });
    document.getElementById('nm-sw')?.addEventListener('click', async () => { Storage.updateState((st) => { st.settings.notificationsMaster = !st.settings.notificationsMaster; }); await ensureNotifPermission(); scheduleNativeTaskReminders(); renderSettings(); });
    document.getElementById('nm-test')?.addEventListener('click', async () => { await ensureNotifPermission(); const n = getNative(); const msg = buildFunMessage('Focus Check', s.notifHumorTone); if (n?.scheduleReminder) { await n.scheduleReminder({ id: 9999, title: 'Nexora Test Alert', body: msg, triggerAtMs: Date.now() + 10000, taskId: '', category: 'test' }); showToast('Phone notification scheduled in 10s (try closing app!)'); } else showToast(msg); });
    document.getElementById('al-sw')?.addEventListener('click', () => { if (s.appLockEnabled) { Storage.updateState((st) => { st.settings.appLockEnabled = false; st.settings.appLockHash = ''; st.settings.userManuallyEnabledLock = false; }); renderSettings(); } else openPinOverlay({ badge: 'APP LOCK', title: 'Set PIN', sub: '4-digit startup PIN', setupMode: true, allowCancel: true, onSuccess: (pin) => { Storage.updateState((st) => { st.settings.appLockEnabled = true; st.settings.appLockHash = hashPin(pin); st.settings.userManuallyEnabledLock = true; }); renderSettings(); } }); });
    document.getElementById('bk-ex')?.addEventListener('click', () => { const url = URL.createObjectURL(new Blob([JSON.stringify(Storage.getState(), null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = `nexora-${todayStr()}.json`; a.click(); URL.revokeObjectURL(url); });
    document.getElementById('bk-rs')?.addEventListener('click', () => { localStorage.removeItem('nexora_v1_state'); location.reload(); });
  }

  // --- OUTSIDE PHONE NOTIFICATIONS (BOTH TIMETABLE TASKS & HABITS) ---
  function buildFunMessage(title, tone = 'meme') {
    if (tone === 'anime') return `⚡ Main character arc: "${title}" starts soon!`;
    if (tone === 'bestie') return `Bestie, put the reels down — "${title}" is starting.`;
    if (tone === 'stoic') return `"${title}" awaits. Begin calmly and execute.`;
    return `POV: "${title}" starts soon. Academic weapon era loading...`;
  }

  function scheduleNativeTaskReminders() {
    const native = getNative();
    if (!native?.scheduleReminder) return;
    const state = Storage.getState();
    if (!state.settings?.notificationsMaster) return;
    const today = todayStr();
    const leadMs = (state.settings?.notifLeadMinutes || 10) * 60000;
    const tone = state.settings?.notifHumorTone || 'meme';

    getTasksForDate(state, today).forEach((t, i) => {
      if (t.isDoneForDate || !t.time) return;
      const [hh, mm] = t.time.split(':').map(Number);
      const dt = new Date(); dt.setHours(hh, mm, 0, 0);
      const trig = dt.getTime() - leadMs;
      if (trig > Date.now()) {
        native.scheduleReminder({ id: 1000 + i, title: `Up Next: ${t.title}`, body: buildFunMessage(t.title, tone), triggerAtMs: trig, taskId: t.id, category: 'timetable' }).catch(() => {});
      }
    });

    (state.habits?.items || []).forEach((h, i) => {
      if (h.completedDates?.[today] || !h.reminderTime) return;
      const [hh, mm] = h.reminderTime.split(':').map(Number);
      const dt = new Date(); dt.setHours(hh, mm, 0, 0);
      const trig = dt.getTime() - leadMs;
      if (trig > Date.now()) {
        native.scheduleReminder({ id: 5000 + i, title: `Habit Time: ${h.name}`, body: buildFunMessage(h.name, tone), triggerAtMs: trig, taskId: h.id, category: 'habit' }).catch(() => {});
      }
    });
  }

  function startNotificationWatcher() {
    if (notifCheckInterval) clearInterval(notifCheckInterval);
    scheduleNativeTaskReminders();
    notifCheckInterval = setInterval(() => {
      const state = Storage.getState(); if (!state.settings?.notificationsMaster) return;
      const today = todayStr(), nowM = new Date().getHours() * 60 + new Date().getMinutes(), lead = state.settings?.notifLeadMinutes || 10;
      getTasksForDate(state, today).forEach((t) => {
        if (t.isDoneForDate || !t.time) return;
        const diff = parseTimeToMins(t.time) - nowM, k = `${today}_t_${t.id}`;
        if (diff > 0 && diff <= lead && !firedAlerts.has(k)) { firedAlerts.add(k); showToast(buildFunMessage(t.title, state.settings.notifHumorTone), 4800); }
      });
    }, 30000);
  }

  // --- HEADER MODALS ---
  function openProfileModal() {
    const st = Storage.getState();
    openModal({ title: 'Profile', bodyHtml: `<form id="mp" style="display:flex;flex-direction:column;gap:0.85rem;"><input id="mpn" class="input-field" value="${escapeHtml(st.profile?.name || 'Friend')}" required/><button class="btn btn-primary">Save</button></form>`, onOpen: (b) => b.querySelector('#mp').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => { s.profile.name = b.querySelector('#mpn').value.trim(); }); updateLiveHeader(); closeModal(); } });
  }
  function openCommandSearchModal() {
    openModal({ title: 'Command & Search', bodyHtml: `<input id="cmdq" class="input-field" placeholder='Try "theme f1", "start focus", "add task Physics 5pm"'/><div id="cmdr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>`, onOpen: (b) => {
      const qEl = b.querySelector('#cmdq'), rEl = b.querySelector('#cmdr');
      const draw = () => {
        const q = qEl.value.trim().toLowerCase(), rows = [];
        if (q.includes('theme f1')) rows.push({ l: 'Activate Apex F1 Theme', f: () => { Storage.updateState((s) => { s.settings.conceptTheme = 'f1-pitwall'; }); applyAllAppearance(); } });
        if (q.includes('start focus')) rows.push({ l: 'Start Focus Timer', f: () => { switchView('study'); startStudyTimer(); } });
        ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].forEach((v) => { if (!q || v.toLowerCase().includes(q)) rows.push({ l: `Open ${v}`, f: () => switchView(v) }); });
        rEl.innerHTML = rows.map((r, i) => `<button class="ff-select-opt" data-ci="${i}">${escapeHtml(r.l)}</button>`).join('');
        rEl.querySelectorAll('[data-ci]').forEach((x) => x.onclick = () => { closeModal(); rows[Number(x.dataset.ci)].f(); });
      };
      qEl.oninput = draw; draw();
    } });
  }
  function openQuickHubModal() {
    openModal({ title: 'Quick Hub', bodyHtml: `<div class="more-sheet-grid"><button id="ht">${Icons.timetable}<span>New Task</span></button><button id="hh">${Icons.habits}<span>New Habit</span></button><button id="hs">${Icons.study}<span>Study</span></button><button id="hf">${Icons.fitness}<span>Fitness</span></button><button id="ho">${Icons.styleStudio}<span>Outfit</span></button><button id="hg">${Icons.book}<span>Guide</span></button></div>`, onOpen: (b) => {
      b.querySelector('#ht').onclick = () => { closeModal(); openTaskModal(); }; b.querySelector('#hh').onclick = () => { closeModal(); openHabitModal(); };
      b.querySelector('#hs').onclick = () => { closeModal(); switchView('study'); }; b.querySelector('#hf').onclick = () => { closeModal(); switchView('fitness'); };
      b.querySelector('#ho').onclick = () => { closeModal(); switchView('styleStudio'); openGenerateOutfitFlow(); };
      b.querySelector('#hg').onclick = () => { closeModal(); settingsPath = { topic: 'guide', subtopic: null }; switchView('settings'); };
    } });
  }
  function openOnboardingWizard() {
    openModal({ title: 'Welcome to Nexora', bodyHtml: `<form id="ob" style="display:flex;flex-direction:column;gap:0.8rem;"><input id="obn" class="input-field" placeholder="Your Name" required/><input id="obe" class="input-field" value="JEE 2028" placeholder="Target Exam"/><button class="btn btn-primary">Launch</button></form>`, onOpen: (b) => b.querySelector('#ob').onsubmit = (e) => { e.preventDefault(); Storage.updateState((s) => { s.setupCompleted = true; s.profile.name = b.querySelector('#obn').value.trim(); s.profile.examGoal.name = b.querySelector('#obe').value.trim(); }); closeModal(); updateLiveHeader(); renderActiveView(); } });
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
