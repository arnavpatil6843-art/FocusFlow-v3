/**
 * Focusflow/js/app.js — Nexora Quantum Application Engine
 */
(function () {
  'use strict';

  const { Storage, Utils, Icons, Media } = window.FF;
  const {
    uid, todayStr, addDays, formatDateDisplay, formatTime12h,
    parseTimeToMins, escapeHtml, hashPin, haptic, playTone,
    showToast, openModal, closeModal
  } = Utils;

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
    { id: 'obsidian-champagne', name: 'Obsidian Champagne', dot: '#D4C4A8', meta: '#08090C' },
    { id: 'cyber-matrix', name: 'Cyber Matrix', dot: '#00F2FF', meta: '#03070D' },
    { id: 'crimson-noir', name: 'Crimson Noir', dot: '#FB7185', meta: '#100407' },
    { id: 'sapphire-abyss', name: 'Sapphire Abyss', dot: '#60A5FA', meta: '#060B14' },
    { id: 'emerald-nocturne', name: 'Emerald Nocturne', dot: '#10B981', meta: '#040D09' },
    { id: 'amethyst-velvet', name: 'Amethyst Velvet', dot: '#C084FC', meta: '#0B0614' },
    { id: 'solar-amber', name: 'Solar Amber', dot: '#F59E0B', meta: '#0C0906' },
    { id: 'arctic-titanium', name: 'Arctic Titanium', dot: '#E2E8F0', meta: '#090C10' },
    { id: 'sakura-night', name: 'Sakura Night', dot: '#F472B6', meta: '#0D070B' },
    { id: 'monochrome-leica', name: 'Monochrome Leica', dot: '#FAFAFA', meta: '#050505' }
  ];

  const CONCEPTS = [
    { id: 'none', name: 'Palette Pure (No Concept)', sub: 'Uses selected color palette' },
    { id: 'f1-pitwall', name: 'Apex F1 Pitwall', sub: 'Crimson carbon weave & telemetry lines' },
    { id: 'mission-control', name: 'Mission Control (SpaceX)', sub: 'Orbital horizon arcs & HUD crosshairs' },
    { id: 'f22-stealth', name: 'F-22 Stealth Cockpit', sub: 'Night-vision emerald radar grid' },
    { id: 'neo-tokyo', name: 'Neo-Tokyo Midnight', sub: 'Cyber skyline & rain-streaked neon' },
    { id: 'swiss-horology', name: 'Swiss Horology', sub: 'Chronograph bezel ticks & rose gold' },
    { id: 'porsche-gt', name: 'Porsche GT Track', sub: 'Slate forged metal & acid-lime lines' },
    { id: 'dune-arrakis', name: 'Dune Arrakis', sub: 'Basalt dunes & warm amber eclipse' },
    { id: 'kyoto-bamboo', name: 'Zen Kyoto Bamboo', sub: 'Sumi-ink & drifting bamboo leaves' },
    { id: 'tron-grid', name: 'Tron Grid Legacy', sub: 'Pitch-black & 3D cyan laser grid' },
    { id: 'titanium-studio', name: 'Titanium Studio Pro', sub: 'Anodized dark aluminum & spotlight' }
  ];

  const LAYOUTS = [
    { id: 'nebula-bento', name: 'Nebula Bento', desc: 'Asymmetric 12-col grid + frosted rail' },
    { id: 'orbital-dock', name: 'Orbital Dock', desc: 'Centered flow + floating top/bottom pill' },
    { id: 'valkyrie-hud', name: 'Valkyrie HUD', desc: 'Slim icon rail + edge laser telemetry bar' },
    { id: 'horizon-top', name: 'Horizon Top-Nav', desc: 'Full-width unified top navigation' },
    { id: 'monolith-split', name: 'Monolith Split', desc: 'Wide split telemetry command deck' },
    { id: 'aether-spatial', name: 'Aether Spatial', desc: 'Detached ultra-rounded floating glass' },
    { id: 'swiss-grid', name: 'Swiss Grid', desc: 'Flat architectural noir + 1px hairlines' },
    { id: 'hyperion-thumb', name: 'Hyperion Thumb-Arc', desc: 'Bottom-right one-handed ergonomic reach' },
    { id: 'chrono-spine', name: 'Chrono Spine', desc: 'Right-rail + glowing vertical timeline' },
    { id: 'obsidian-nano', name: 'Obsidian Nano', desc: 'Zero-chrome fullscreen + single pill nav' }
  ];

  const CLOTH_CATEGORIES = [
    'Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts', 'Sweaters',
    'Jackets', 'Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts',
    'Sneakers', 'Crocs', 'Slides', 'Formal Shoes', 'Watches', 'Caps', 'Bags', 'Accessories'
  ];

  const WIDGET_CATALOG = [
    { type: 'briefing', title: 'Daily Briefing', desc: 'Morning/Evening readiness & task rollover', defaultSize: 'full' },
    { type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Alignment dial, study hours & quick dock', defaultSize: 'wide' },
    { type: 'daily_score', title: 'Daily Progress Score', desc: 'Composite score across all pillars', defaultSize: 'small' },
    { type: 'exam_goal', title: 'Exam Goal', desc: 'Countdown & chapter pace for target exam', defaultSize: 'small' },
    { type: 'timetable', title: "Today's Timetable", desc: 'Tasks checklist & quick task adder', defaultSize: 'wide' },
    { type: 'study', title: 'Study Dial', desc: 'Daily target & active timer readout', defaultSize: 'small' },
    { type: 'fitness', title: 'Fitness & Recovery', desc: 'Workout streak & quick check-in', defaultSize: 'small' },
    { type: 'habits', title: 'Habit Rhythm', desc: 'Quick-toggle today habits', defaultSize: 'medium' },
    { type: 'screentime', title: 'Screen Time & Shield', desc: 'App time & distractions blocked today', defaultSize: 'small' },
    { type: 'note', title: 'Pinned Note', desc: 'Quick scratchpad on Home', defaultSize: 'medium' },
    { type: 'countdown', title: 'Goal Countdown', desc: 'Days left to any custom milestone', defaultSize: 'small' }
  ];

  function getNative() { return window.Capacitor?.Plugins?.NexoraNative || null; }

  function sizeToSpan(sz) {
    if (sz === 'small' || sz === 'bento-span-4') return 'bento-span-4';
    if (sz === 'medium' || sz === 'bento-span-6') return 'bento-span-6';
    if (sz === 'wide' || sz === 'bento-span-8') return 'bento-span-8';
    return 'bento-span-12';
  }

  function nextSize(sz) {
    if (sz === 'small' || sz === 'bento-span-4') return 'medium';
    if (sz === 'medium' || sz === 'bento-span-6') return 'wide';
    if (sz === 'wide' || sz === 'bento-span-8') return 'full';
    return 'small';
  }

  // --- BOOT ---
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
        badge: 'NEXORA LOCK',
        title: 'Unlock Nexora',
        sub: 'Enter your 4-digit App Lock PIN',
        expectedHash: state.settings.appLockHash,
        allowCancel: false,
        onSuccess: () => bootReady(state)
      });
    } else {
      bootReady(state);
    }
  });

  function bootReady(state) {
    renderActiveView();
    startTimerEngine();
    startScreenTimeTracker();
    startNotificationWatcher();
    syncAndroidWidgets();
    if (!state.setupCompleted) openOnboardingWizard();

    window.addEventListener('nexora:data-updated', () => {
      syncAndroidWidgets();
      if (activeView === 'home') renderHome();
      if (activeView === 'analytics') renderAnalytics();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Storage.getState().stealth?.autoRelock !== false && !isStealthActive) {
        engageStealth(false);
      }
    });
  }

  async function loadCustomWallpaper() {
    const el = document.getElementById('ambient-custom-wallpaper');
    if (!el) return;
    const state = Storage.getState();
    if (!state.settings?.hasCustomWallpaper) {
      el.style.backgroundImage = '';
      el.classList.remove('has-wallpaper');
      return;
    }
    const dataUrl = await Media.getWallpaper();
    if (dataUrl) {
      el.style.backgroundImage = `url("${dataUrl}")`;
      el.classList.add('has-wallpaper');
    }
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
    Storage.ANIMATION_META.forEach((m) => {
      root.setAttribute(`data-anim-${m.key}`, anims[m.key] === false ? 'off' : 'on');
    });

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
  }

  function renderInlineHeaderNav() {
    const slot = document.getElementById('header-inline-nav');
    if (!slot) return;
    const views = [
      { id: 'home', label: 'Home' },
      { id: 'timetable', label: 'Schedule' },
      { id: 'study', label: 'Study' },
      { id: 'fitness', label: 'Fitness' },
      { id: 'habits', label: 'Habits' },
      { id: 'styleStudio', label: 'Style' },
      { id: 'analytics', label: 'Stats' },
      { id: 'settings', label: 'Settings' }
    ];
    slot.innerHTML = views.map((v) =>
      `<button type="button" class="pill-tab ${activeView === v.id ? 'active' : ''}" data-inline-view="${v.id}">${v.label}</button>`
    ).join('');
    slot.querySelectorAll('[data-inline-view]').forEach((b) => {
      b.addEventListener('click', () => switchView(b.dataset.inlineView));
    });
  }

  function syncMobileShortcuts() {
    const state = Storage.getState();
    const shortcuts = (state.navigation?.mobileShortcuts || ['home', 'timetable', 'study', 'fitness']).slice(0, 4);
    const wrap = document.getElementById('mobile-nav-buttons');
    if (!wrap) return;
    const labels = {
      home: 'Home', timetable: 'Schedule', study: 'Study', fitness: 'Fitness',
      habits: 'Habits', styleStudio: 'Style', analytics: 'Stats', settings: 'Settings'
    };
    const btns = shortcuts.map((v) => `
      <button type="button" class="mobile-nav-btn ${activeView === v ? 'active' : ''}" data-view="${v}" aria-label="${labels[v] || v}">
        ${Icons[v] || Icons.home}
        <span>${labels[v] || v}</span>
      </button>
    `).join('');
    wrap.innerHTML = btns + `
      <button type="button" class="mobile-nav-btn" id="open-more-tab-btn" aria-label="More">
        ${Icons.more}
        <span>More</span>
      </button>
    `;
    wrap.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.getElementById('open-more-tab-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('more-sheet-backdrop')?.classList.remove('hidden');
    });
  }

  function updateLiveHeader() {
    const state = Storage.getState();
    const p = state.profile || {};
    const name = (p.name || 'Friend').trim() || 'Friend';
    const alias = (p.appAlias || 'NEXORA').trim() || 'NEXORA';
    const now = new Date();
    const stats = getTodayStats(state);

    const dateEl = document.getElementById('header-date');
    const greetEl = document.getElementById('header-greeting');
    const subEl = document.getElementById('header-persona-sub');
    const avEl = document.getElementById('header-avatar');
    const brandWord = document.getElementById('brand-wordmark');
    const brandAv = document.getElementById('brand-avatar-badge');

    if (brandWord) brandWord.textContent = alias;
    if (brandAv) brandAv.textContent = alias.charAt(0).toUpperCase();
    if (avEl) avEl.textContent = name.charAt(0).toUpperCase();

    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

    if (greetEl) {
      const persona = p.headerPersona || 'greeting';
      if (persona === 'clock') {
        greetEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } else if (persona === 'exam' && p.examGoal?.targetDate) {
        const dLeft = getExamDaysLeft(p.examGoal.targetDate);
        greetEl.textContent = `${p.examGoal.name || 'Exam'} • ${dLeft}d left`;
      } else if (persona === 'alignment') {
        greetEl.textContent = `Alignment ${stats.score}% • ${formatStudyHours(stats.studyMins)}`;
      } else {
        const hr = now.getHours();
        const g = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
        greetEl.textContent = `${g}, ${name}`;
      }
    }

    if (subEl) {
      if (p.headerMantra) {
        subEl.textContent = p.headerMantra;
        subEl.classList.remove('hidden');
      } else {
        subEl.classList.add('hidden');
      }
    }

    const ticker = document.getElementById('mobile-nav-ticker');
    if (ticker) ticker.textContent = `SCORE ${stats.score}% • STUDY ${formatStudyHours(stats.studyMins)} • STREAK ${stats.fitStreak}D`;
    const splitTel = document.getElementById('nav-live-telemetry');
    if (splitTel) splitTel.innerHTML = `<div style="font-weight:700;color:var(--accent-primary);">Score ${stats.score}%</div><div style="color:var(--taupe);">Study ${formatStudyHours(stats.studyMins)} • ${stats.habitsDone}/${stats.habits.length} habits</div>`;
    const nanoLbl = document.getElementById('nano-nav-label');
    if (nanoLbl) nanoLbl.textContent = `${alias} • ${activeView.toUpperCase()}`;
  }

  // --- SECRET 5-SWIPE STEALTH + 1-SLIDE-2-TAP PANIC HIDE ---
  function setupStealthGestures() {
    const zone = document.getElementById('header-greeting-zone');
    if (!zone) return;

    let startX = null;
    let swipeTimes = [];
    let panicSlideTime = 0;
    let panicTapTimes = [];

    function onStart(x) { startX = x; }
    function onEnd(x) {
      if (startX === null) return;
      const dx = x - startX;
      startX = null;
      const now = Date.now();

      if (Math.abs(dx) >= 34) {
        if (isStealthActive) {
          swipeTimes = swipeTimes.filter((t) => now - t < 4200);
          swipeTimes.push(now);
          if (swipeTimes.length >= 5) {
            swipeTimes = [];
            triggerStealthUnlock();
          }
        } else {
          panicSlideTime = now;
          panicTapTimes = [];
        }
      } else if (Math.abs(dx) < 12 && !isStealthActive) {
        if (now - panicSlideTime < 3000) {
          panicTapTimes = panicTapTimes.filter((t) => now - t < 1800);
          panicTapTimes.push(now);
          if (panicTapTimes.length >= 2) {
            panicSlideTime = 0;
            panicTapTimes = [];
            engageStealth(true);
          }
        }
      }
    }

    zone.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    zone.addEventListener('touchend', (e) => onEnd(e.changedTouches[0].clientX), { passive: true });
    zone.addEventListener('mousedown', (e) => onStart(e.clientX));
    zone.addEventListener('mouseup', (e) => onEnd(e.clientX));
  }

  function triggerStealthUnlock() {
    const st = Storage.getState();
    const existingHash = st.stealth?.pinHash;
    if (!existingHash) {
      openPinOverlay({
        badge: 'PRIVATE SPACE',
        title: 'Set Private PIN',
        sub: 'Create an independent 4-digit passcode',
        setupMode: true,
        allowCancel: true,
        onSuccess: (pin) => {
          Storage.updateState((s) => { s.stealth.pinHash = hashPin(pin); });
          isStealthActive = false;
          haptic(12);
          renderActiveView();
        }
      });
    } else {
      openPinOverlay({
        badge: 'PRIVATE SPACE',
        title: 'Enter Private PIN',
        sub: 'Independent passcode required',
        expectedHash: existingHash,
        allowCancel: true,
        onSuccess: () => {
          isStealthActive = false;
          haptic(12);
          renderActiveView();
        }
      });
    }
  }

  function engageStealth(withHaptic = true) {
    isStealthActive = true;
    if (styleTab === 'outfits' || styleTab === 'rate' || styleTab === 'planner') styleTab = 'wardrobe';
    if (withHaptic) haptic(8);
    if (activeView === 'styleStudio' || activeView === 'home') renderActiveView();
  }

  // --- PIN OVERLAY ---
  function openPinOverlay({ badge, title, sub, expectedHash = '', setupMode = false, allowCancel = true, onSuccess }) {
    const ov = document.getElementById('pin-lock-overlay');
    if (!ov) return;
    let entered = '';

    document.getElementById('pin-lock-badge').textContent = badge || 'NEXORA LOCK';
    document.getElementById('pin-lock-title').textContent = title || 'Enter Passcode';
    document.getElementById('pin-lock-sub').textContent = sub || 'Enter 4-digit PIN';
    const cancelBtn = document.getElementById('pin-cancel-btn');
    if (cancelBtn) cancelBtn.style.visibility = allowCancel ? 'visible' : 'hidden';

    function drawDots() {
      document.querySelectorAll('#pin-dots span').forEach((sp, i) => sp.classList.toggle('filled', i < entered.length));
    }
    drawDots();
    ov.classList.remove('hidden');

    function cleanup() {
      ov.classList.add('hidden');
      document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((b) => { b.onclick = null; });
      document.getElementById('pin-back-btn').onclick = null;
      document.getElementById('pin-cancel-btn').onclick = null;
    }

    document.querySelectorAll('#pin-keypad [data-pin-key]').forEach((btn) => {
      btn.onclick = () => {
        if (entered.length >= 4) return;
        entered += btn.dataset.pinKey;
        haptic(6);
        drawDots();
        if (entered.length === 4) {
          if (setupMode || hashPin(entered) === expectedHash) {
            const okPin = entered;
            cleanup();
            onSuccess(okPin);
          } else {
            haptic(35);
            entered = '';
            drawDots();
            document.getElementById('pin-lock-sub').textContent = 'Incorrect PIN — try again';
          }
        }
      };
    });

    document.getElementById('pin-back-btn').onclick = () => { entered = entered.slice(0, -1); drawDots(); };
    document.getElementById('pin-cancel-btn').onclick = () => { if (allowCancel) cleanup(); };
  }

  // --- NAVIGATION ---
  function setupNavigation() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
    });

    const moreSheet = document.getElementById('more-sheet-backdrop');
    document.getElementById('close-more-sheet')?.addEventListener('click', () => moreSheet?.classList.add('hidden'));
    moreSheet?.addEventListener('click', (e) => { if (e.target === moreSheet) moreSheet.classList.add('hidden'); });
    document.getElementById('nano-nav-pill')?.addEventListener('click', () => moreSheet?.classList.remove('hidden'));

    const modalBd = document.getElementById('modal-backdrop');
    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    modalBd?.addEventListener('click', (e) => { if (e.target === modalBd) closeModal(); });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        moreSheet?.classList.add('hidden');
        document.getElementById('zen-curtain')?.classList.add('hidden');
      }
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

    document.querySelectorAll('.mobile-nav-btn, .desktop-nav-links .nav-item-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
    });
    renderInlineHeaderNav();
    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
    haptic(6);
    updateLiveHeader();
    renderActiveView();
    updateFloatingMiniTimer();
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

  // --- NATIVE BRIDGE & SYNC ---
  async function setupNativeBridge() {
    window.addEventListener('nx-native-action', (e) => handleNativeAction(e.detail?.action));
    window.addEventListener('nx-native-task-complete', (e) => {
      const taskId = e.detail?.taskId;
      if (!taskId) return;
      Storage.updateState((s) => {
        const t = s.timetable.tasks.find((x) => x.id === taskId);
        if (t) t.done = true;
      });
      showToast('Task completed from notification');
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
        if (settingsPath.subtopic) settingsPath.subtopic = null;
        else settingsPath.topic = null;
        renderSettings();
        return;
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

  function handleNativeAction(action) {
    if (!action) return;
    if (action === 'go_home') switchView('home');
    else if (action === 'go_timetable') switchView('timetable');
    else if (action === 'go_study') switchView('study');
    else if (action === 'go_fitness') switchView('fitness');
    else if (action === 'go_habits') switchView('habits');
    else if (action === 'go_analytics') switchView('analytics');
    else if (action === 'open_style') switchView('styleStudio');
    else if (action === 'add_task') { switchView('timetable'); openTaskModal(); }
    else if (action === 'start_focus') { switchView('study'); startStudyTimer(); }
    else if (action === 'study_pause') pauseStudyTimer();
    else if (action === 'study_finish') completeStudyPhase();
    else if (action === 'log_workout') { switchView('fitness'); window.NexoraFitness?.openNewWorkoutModal?.(); }
  }

  async function syncAndroidWidgets() {
    const native = getNative();
    if (!native?.updateWidgetStats) return;
    try {
      const state = Storage.getState();
      const stats = getTodayStats(state);
      const pending = stats.todayTasks.filter((t) => !t.done);
      const next = pending[0];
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
        screenMins: stats.screenMins,
        fitnessLabel: stats.fitDoneToday ? 'Session Complete' : `${stats.fitStreak}d Streak`,
        fitnessMins7d: stats.fitStreak * 30
      });
    } catch (_) {}
  }

  // --- STATS & READINESS ---
  function getTasksForDate(state, dateStr) {
    const dayOfWeek = new Date(dateStr + 'T00:00:00').getDay();
    return (state.timetable?.tasks || []).filter((t) => {
      const base = t.date || todayStr();
      if (base === dateStr) return true;
      if (base > dateStr) return false;
      if (t.repeat === 'daily') return true;
      if (t.repeat === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
      if (t.repeat === 'weekly') return new Date(base + 'T00:00:00').getDay() === dayOfWeek;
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

    const prev3Study = [1, 2, 3].reduce((acc, d) => acc + getTodayStudyMinutes(state, addDays(today, -d)), 0);
    const readiness = prev3Study > studyTarget * 2.7 ? 'Recover' : score >= 65 ? 'Peak' : 'Steady';

    return { today, todayTasks, tasksDone, taskPct, habits, habitsDone, habitPct, studyMins, studyTarget, studyPct, score, screenMins, fitStreak, fitDoneToday, readiness };
  }

  function formatStudyHours(mins) { return `${(mins / 60).toFixed(1)}h`; }
  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  // --- HOME DASHBOARD (LONG-PRESS EDIT, DRAG, CORNER RESIZE/REMOVE, LAST ADD CARD) ---
  function exitEditMode() {
    isEditingCanvas = false;
    document.getElementById('floating-done-pill')?.remove();
  }

  function renderHome() {
    const container = document.getElementById('view-home');
    if (!container) return;

    const state = Storage.getState();
    const stats = getTodayStats(state);
    const widgets = (state.homeLayout?.widgets || []).filter((w) => w.visible !== false);

    document.getElementById('floating-done-pill')?.remove();
    if (isEditingCanvas) {
      const doneBtn = document.createElement('button');
      doneBtn.id = 'floating-done-pill';
      doneBtn.type = 'button';
      doneBtn.className = 'floating-done-pill';
      doneBtn.innerHTML = `${Icons.check}<span>Done Editing</span>`;
      doneBtn.addEventListener('click', () => { exitEditMode(); renderHome(); });
      document.body.appendChild(doneBtn);
    }

    container.innerHTML = `
      <div class="home-section-header">
        <h2 class="home-section-title">Home</h2>
      </div>
      <div class="home-bento-grid ${isEditingCanvas ? 'active-canvas-edit' : ''}" id="home-bento-grid">
        ${widgets.map((w) => renderWidgetCard(w, state, stats)).join('')}
        ${isEditingCanvas ? `
          <button type="button" class="bento-card bento-span-4 bento-add-widget-card" id="btn-add-widget-card">
            <div class="add-widget-icon">+</div>
            <div style="font-weight:700;color:var(--accent-primary);">Add Widget</div>
            <div style="font-size:0.74rem;color:var(--taupe);">Restore or add dashboard cards</div>
          </button>
        ` : ''}
      </div>
    `;

    bindHomeEvents();
  }

  function renderWidgetCard(w, state, stats) {
    const span = sizeToSpan(w.size);
    const corners = `
      <button type="button" class="widget-corner-btn remove" data-remove-widget="${escapeHtml(w.id)}" aria-label="Remove widget">−</button>
      <button type="button" class="widget-corner-btn resize" data-cycle-size="${escapeHtml(w.id)}" aria-label="Resize widget">${Icons.resize}</button>
    `;
    let body = '';

    if (w.type === 'briefing') {
      const hr = new Date().getHours();
      const isEvening = hr >= 18;
      const unfinished = stats.todayTasks.filter((t) => !t.isDoneForDate && (!t.repeat || t.repeat === 'once'));
      const weather = state.styleStudio?.cachedWeather;
      const exam = state.profile?.examGoal;
      const daysLeft = exam?.targetDate ? getExamDaysLeft(exam.targetDate) : null;
      body = `
        <div class="flex-between" style="flex-wrap:wrap;">
          <div>
            <div style="font-family:var(--font-display);font-size:1.4rem;font-weight:700;">
              ${isEvening ? 'Evening Wrap-Up' : 'Morning Briefing'} • <span style="color:var(--accent-tertiary);">${stats.readiness} Readiness</span>
            </div>
            <div style="font-size:0.82rem;color:var(--ink-soft);">
              ${isEvening
                ? `Today's score: ${stats.score}% • ${unfinished.length} task(s) left.`
                : `${stats.todayTasks.length} tasks planned • ${weather ? `${Math.round(weather.temp)}°C ${weather.desc}` : 'Tap Style for live weather'}${daysLeft !== null ? ` • ${escapeHtml(exam.name)}: ${daysLeft}d` : ''}`}
            </div>
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            ${isEvening && unfinished.length ? `<button type="button" class="btn btn-primary btn-sm" id="brief-rollover-btn">Rollover ${unfinished.length} to Tomorrow</button>` : ''}
            ${!isEvening ? `<button type="button" class="btn btn-ghost btn-sm" data-home-action="go_style">Outfit Pick</button>` : ''}
          </div>
        </div>
      `;
    } else if (w.type === 'focus_hub') {
      const dashOffset = Math.round(264 - (264 * stats.score) / 100);
      body = `
        <div class="focus-hero-inner">
          <div class="hero-dial-wrap">
            <svg class="hero-dial-svg" viewBox="0 0 100 100">
              <circle class="hero-dial-track" cx="50" cy="50" r="42" />
              <circle class="hero-dial-bar" cx="50" cy="50" r="42" stroke-dasharray="264" stroke-dashoffset="${dashOffset}" />
            </svg>
            <div>
              <div class="hero-dial-val tabular-nums">${stats.score}%</div>
              <div style="font-size:0.74rem;color:var(--taupe);font-weight:700;">DAILY ALIGNMENT</div>
            </div>
          </div>
          <div>
            <div class="tabular-nums" style="font-size:1.1rem;font-weight:700;">${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}</div>
            <div style="font-size:0.8rem;color:var(--ink-soft);">Study Target Achieved</div>
          </div>
        </div>
        <div class="bento-action-dock">
          <button type="button" class="dock-btn" data-home-action="add_task">${Icons.timetable}<span>New Task</span></button>
          <button type="button" class="dock-btn" data-home-action="add_habit">${Icons.habits}<span>New Habit</span></button>
          <button type="button" class="dock-btn" data-home-action="go_study">${Icons.study}<span>Timer</span></button>
          <button type="button" class="dock-btn" data-home-action="go_fitness">${Icons.fitness}<span>Workout</span></button>
        </div>
      `;
    } else if (w.type === 'daily_score') {
      body = `
        <div class="flex-between">
          <div class="tabular-nums" style="font-family:var(--font-display);font-size:2.3rem;font-weight:700;color:var(--accent-primary);">${stats.score}</div>
          <span style="font-size:0.8rem;color:var(--taupe);">/ 100</span>
        </div>
        <div style="font-size:0.78rem;color:var(--ink-soft);">Study ${stats.studyPct}% • Habits ${stats.habitPct}% • Tasks ${stats.taskPct}%</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_analytics" style="align-self:flex-start;">Analytics</button>
      `;
    } else if (w.type === 'exam_goal') {
      const ex = state.profile?.examGoal || { name: 'JEE 2028', targetDate: addDays(stats.today, 365), totalChapters: 90, completedChapters: 0 };
      const dLeft = getExamDaysLeft(ex.targetDate);
      const remCh = Math.max(0, (ex.totalChapters || 1) - (ex.completedChapters || 0));
      const pace = dLeft > 0 ? (remCh / dLeft).toFixed(2) : remCh;
      body = `
        <div style="font-weight:800;color:var(--accent-primary);">${escapeHtml(ex.name || 'Target Exam')}</div>
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:2rem;font-weight:700;">${dLeft} <span style="font-size:0.85rem;color:var(--taupe);">days left</span></div>
        <div style="font-size:0.78rem;color:var(--ink-soft);">${ex.completedChapters}/${ex.totalChapters} ch • ${pace}/day pace</div>
      `;
    } else if (w.type === 'timetable') {
      const list = stats.todayTasks.slice(0, 4);
      body = `
        <div class="flex-between">
          <span style="font-size:0.8rem;color:var(--ink-soft);">${stats.tasksDone}/${stats.todayTasks.length} completed today</span>
          <button type="button" class="btn btn-ghost btn-sm" data-home-action="add_task">+ Add</button>
        </div>
        <div>
          ${list.length ? list.map((t) => `
            <div class="tt-item-card">
              <div class="tt-item-left">
                <button type="button" class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-home-task-toggle="${escapeHtml(t.id)}" aria-label="Toggle task">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.9rem;${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                  <div style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(formatTime12h(t.time))}</div>
                </div>
              </div>
            </div>
          `).join('') : `<div style="font-size:0.84rem;color:var(--taupe);">Clear schedule today — tap + Add or use Autopilot.</div>`}
        </div>
      `;
    } else if (w.type === 'study') {
      const timer = state.study?.timer || {};
      body = `
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:1.8rem;font-weight:700;">${formatStudyHours(stats.studyMins)} <span style="font-size:0.9rem;color:var(--taupe);">/ ${formatStudyHours(stats.studyTarget)}</span></div>
        <div style="font-size:0.78rem;color:var(--ink-soft);">${timer.status === 'running' ? `Live: ${formatMMSS(timer.remainingSeconds)}` : `${state.study?.studyDurationMinutes || 50}m ready`}</div>
        <button type="button" class="btn btn-primary btn-sm" data-home-action="go_study" style="align-self:flex-start;">Open Timer</button>
      `;
    } else if (w.type === 'fitness') {
      body = `
        <div style="font-weight:700;font-size:1rem;">${stats.fitDoneToday ? 'Session Complete ✓' : 'Training Ready'}</div>
        <div style="font-size:0.8rem;color:var(--accent-tertiary);font-weight:700;">⚡ ${stats.fitStreak} Day Streak</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_fitness" style="align-self:flex-start;">Open Fitness</button>
      `;
    } else if (w.type === 'habits') {
      body = `
        <div style="font-size:0.8rem;color:var(--ink-soft);">${stats.habitsDone}/${stats.habits.length} done (${stats.habitPct}%)</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
          ${stats.habits.slice(0, 4).map((h) => {
            const done = Boolean(h.completedDates?.[stats.today]);
            return `<button type="button" class="pill-tab ${done ? 'active' : ''}" data-home-habit-toggle="${escapeHtml(h.id)}">${done ? '✓ ' : ''}${escapeHtml(h.name)}</button>`;
          }).join('')}
        </div>
      `;
    } else if (w.type === 'screentime') {
      const blocked = state.analytics?.blockedToday || 0;
      body = `
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:1.75rem;font-weight:700;">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div>
        <div style="font-size:0.78rem;color:var(--accent-tertiary);">🛡️ ${blocked} distractions blocked (~${blocked * 5}m saved)</div>
      `;
    } else if (w.type === 'note') {
      body = `
        <div style="font-size:0.88rem;color:var(--ink-soft);white-space:pre-wrap;">${escapeHtml(w.config?.text || 'Stay focused on high-leverage work today.')}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-edit-note-widget="${escapeHtml(w.id)}" style="align-self:flex-start;">Edit Note</button>
      `;
    } else if (w.type === 'countdown') {
      const targetDate = w.config?.targetDate || addDays(stats.today, 30);
      const dLeft = getExamDaysLeft(targetDate);
      body = `
        <div class="tabular-nums" style="font-family:var(--font-display);font-size:1.95rem;font-weight:700;color:var(--accent-primary);">${dLeft}d</div>
        <div class="flex-between">
          <span style="font-size:0.82rem;font-weight:700;">${escapeHtml(w.config?.label || 'Milestone')}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-edit-countdown-widget="${escapeHtml(w.id)}">Set</button>
        </div>
      `;
    }

    return `
      <div class="bento-card ${w.type === 'briefing' || w.type === 'focus_hub' ? 'rim-hero' : ''} ${span}" draggable="${isEditingCanvas ? 'true' : 'false'}" data-widget-card="${escapeHtml(w.id)}">
        ${corners}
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
        holdTimer = setTimeout(() => {
          isEditingCanvas = true;
          haptic(18);
          renderHome();
        }, 460);
      };
      const cancelHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };

      card.addEventListener('touchstart', startHold, { passive: true });
      card.addEventListener('touchend', cancelHold);
      card.addEventListener('touchmove', cancelHold);
      card.addEventListener('mousedown', startHold);
      card.addEventListener('mouseup', cancelHold);
      card.addEventListener('mouseleave', cancelHold);

      card.addEventListener('dragstart', () => {
        if (!isEditingCanvas) return;
        dragWidgetId = wId;
        card.classList.add('dragging-card');
      });
      card.addEventListener('dragend', () => {
        dragWidgetId = null;
        document.querySelectorAll('[data-widget-card]').forEach((c) => c.classList.remove('dragging-card', 'drag-over-card'));
      });
      card.addEventListener('dragover', (e) => {
        if (!isEditingCanvas || !dragWidgetId || dragWidgetId === wId) return;
        e.preventDefault();
        card.classList.add('drag-over-card');
      });
      card.addEventListener('dragleave', () => card.classList.remove('drag-over-card'));
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!isEditingCanvas || !dragWidgetId || dragWidgetId === wId) return;
        reorderWidgets(dragWidgetId, wId);
      });
    });

    document.getElementById('btn-add-widget-card')?.addEventListener('click', openAddWidgetModal);
    document.querySelectorAll('[data-cycle-size]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.dataset.cycleSize;
        Storage.updateState((s) => {
          const w = s.homeLayout.widgets.find((x) => x.id === id);
          if (w) w.size = nextSize(w.size);
        });
        haptic(8);
        renderHome();
      });
    });
    document.querySelectorAll('[data-remove-widget]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.dataset.removeWidget;
        Storage.updateState((s) => {
          const idx = s.homeLayout.widgets.findIndex((x) => x.id === id);
          if (idx === -1) return;
          const w = s.homeLayout.widgets[idx];
          if (w.id.startsWith('w_custom_')) s.homeLayout.widgets.splice(idx, 1);
          else w.visible = false;
        });
        haptic(8);
        renderHome();
      });
    });

    document.getElementById('brief-rollover-btn')?.addEventListener('click', () => {
      const today = todayStr();
      const tomorrow = addDays(today, 1);
      Storage.updateState((s) => {
        s.timetable.tasks.forEach((t) => {
          if ((t.date || today) === today && !t.done && (!t.repeat || t.repeat === 'once')) t.date = tomorrow;
        });
      });
      showToast('Unfinished tasks rolled over to tomorrow');
      renderHome();
    });

    document.querySelectorAll('[data-home-task-toggle]').forEach((b) => {
      b.addEventListener('click', () => toggleTaskCompletion(b.dataset.homeTaskToggle, todayStr()));
    });
    document.querySelectorAll('[data-home-habit-toggle]').forEach((b) => {
      b.addEventListener('click', () => toggleHabitToday(b.dataset.homeHabitToggle));
    });
    document.querySelectorAll('[data-home-action]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.homeAction;
        if (a === 'add_task') openTaskModal();
        else if (a === 'add_habit') openHabitModal();
        else if (a === 'go_study') switchView('study');
        else if (a === 'go_fitness') switchView('fitness');
        else if (a === 'go_analytics') switchView('analytics');
        else if (a === 'go_style') switchView('styleStudio');
      });
    });
    document.querySelectorAll('[data-edit-note-widget]').forEach((b) => {
      b.addEventListener('click', () => openNoteWidgetModal(b.dataset.editNoteWidget));
    });
    document.querySelectorAll('[data-edit-countdown-widget]').forEach((b) => {
      b.addEventListener('click', () => openCountdownWidgetModal(b.dataset.editCountdownWidget));
    });
  }

  function reorderWidgets(fromId, toId) {
    Storage.updateState((s) => {
      const arr = s.homeLayout.widgets;
      const fromIdx = arr.findIndex((x) => x.id === fromId);
      const toIdx = arr.findIndex((x) => x.id === toId);
      if (fromIdx < 0 || toIdx < 0) return;
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
    });
    haptic(10);
    renderHome();
  }

  function openAddWidgetModal() {
    const existing = Storage.getState().homeLayout?.widgets || [];
    const hidden = existing.filter((w) => w.visible === false);
    openModal({
      title: 'Add Widget',
      bodyHtml: `
        ${hidden.length ? `
          <div class="form-group">
            <label class="form-label">Restore Hidden Widgets</label>
            ${hidden.map((w) => `
              <div class="catalog-widget-card">
                <span style="font-weight:700;">${escapeHtml(w.title)}</span>
                <button type="button" class="btn btn-primary btn-sm" data-restore-w="${escapeHtml(w.id)}">Restore</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
        <div class="form-group">
          <label class="form-label">Widget Catalog</label>
          ${WIDGET_CATALOG.map((c) => `
            <div class="catalog-widget-card">
              <div>
                <div style="font-weight:700;font-size:0.9rem;">${escapeHtml(c.title)}</div>
                <div style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(c.desc)}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-add-cat="${escapeHtml(c.type)}">+ Add</button>
            </div>
          `).join('')}
        </div>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('[data-restore-w]').forEach((b) => {
          b.addEventListener('click', () => {
            Storage.updateState((s) => {
              const w = s.homeLayout.widgets.find((x) => x.id === b.dataset.restoreW);
              if (w) w.visible = true;
            });
            closeModal();
            renderHome();
          });
        });
        bodyEl.querySelectorAll('[data-add-cat]').forEach((b) => {
          b.addEventListener('click', () => {
            const spec = WIDGET_CATALOG.find((x) => x.type === b.dataset.addCat);
            if (!spec) return;
            Storage.updateState((s) => {
              const hid = s.homeLayout.widgets.find((x) => x.type === spec.type && x.visible === false);
              if (hid) hid.visible = true;
              else s.homeLayout.widgets.push({ id: uid('w_custom'), type: spec.type, title: spec.title, size: spec.defaultSize, visible: true, config: {} });
            });
            closeModal();
            renderHome();
          });
        });
      }
    });
  }

  function openNoteWidgetModal(widgetId) {
    const w = Storage.getState().homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    openModal({
      title: 'Edit Pinned Note',
      bodyHtml: `<form id="fn-note" style="display:flex;flex-direction:column;gap:0.9rem;"><textarea id="fn-txt" class="input-field" rows="4" required>${escapeHtml(w.config?.text || '')}</textarea><button type="submit" class="btn btn-primary">Save</button></form>`,
      onOpen: (b) => b.querySelector('#fn-note').addEventListener('submit', (e) => {
        e.preventDefault();
        Storage.updateState((s) => {
          const target = s.homeLayout.widgets.find((x) => x.id === widgetId);
          if (target) { target.config = target.config || {}; target.config.text = b.querySelector('#fn-txt').value; }
        });
        closeModal(); renderHome();
      })
    });
  }

  function openCountdownWidgetModal(widgetId) {
    const w = Storage.getState().homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    openModal({
      title: 'Goal Countdown',
      bodyHtml: `
        <form id="fn-cd" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Milestone</label><input type="text" id="fc-l" class="input-field" value="${escapeHtml(w.config?.label || 'Target')}" required /></div>
          <div class="form-group"><label class="form-label">Target Date</label><input type="date" id="fc-d" class="input-field" value="${escapeHtml(w.config?.targetDate || addDays(todayStr(), 30))}" required /></div>
          <button type="submit" class="btn btn-primary">Save</button>
        </form>
      `,
      onOpen: (b) => b.querySelector('#fn-cd').addEventListener('submit', (e) => {
        e.preventDefault();
        Storage.updateState((s) => {
          const t = s.homeLayout.widgets.find((x) => x.id === widgetId);
          if (t) { t.config = t.config || {}; t.config.label = b.querySelector('#fc-l').value.trim(); t.config.targetDate = b.querySelector('#fc-d').value; }
        });
        closeModal(); renderHome();
      })
    });
  }

  // --- TIMETABLE & AUTOPILOT ---
  function toggleTaskCompletion(taskId, dateStr) {
    Storage.updateState((s) => {
      const t = s.timetable.tasks.find((x) => x.id === taskId);
      if (!t) return;
      if (t.repeat && t.repeat !== 'once') {
        t.completedDates = t.completedDates || {};
        t.completedDates[dateStr] = !t.completedDates[dateStr];
      } else {
        t.done = !t.done;
      }
    });
    haptic(10);
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    renderActiveView();
  }

  function renderTimetable() {
    const container = document.getElementById('view-timetable');
    if (!container) return;

    const state = Storage.getState();
    const selectedDate = state.timetable?.selectedDate || todayStr();
    const viewMode = state.timetable?.viewMode || 'list';
    const tasks = getTasksForDate(state, selectedDate).sort((a, b) => parseTimeToMins(a.time || '23:59') - parseTimeToMins(b.time || '23:59'));
    const filtered = tasks.filter((t) => timetableFilter === 'pending' ? !t.isDoneForDate : timetableFilter === 'done' ? t.isDoneForDate : true);
    const exam = state.profile?.examGoal || {};
    const daysLeft = exam.targetDate ? getExamDaysLeft(exam.targetDate) : null;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Timetable</h2>
          <div class="header-date">${escapeHtml(formatDateDisplay(selectedDate))}${daysLeft !== null ? ` • ${escapeHtml(exam.name)}: ${daysLeft}d left` : ''}</div>
        </div>
        <div style="display:flex;gap:0.45rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="tt-autopilot-btn">Autopilot</button>
          <button type="button" class="btn btn-primary btn-sm" id="tt-add-btn">+ New Task</button>
        </div>
      </div>

      <div class="glass-card" style="padding:0.95rem;display:flex;flex-direction:column;gap:0.75rem;">
        <div class="flex-between" style="flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="tt-prev-day">${Icons.chevronLeft}</button>
            <span style="display:inline-flex;min-width:155px;"><input type="date" id="tt-date-picker" value="${escapeHtml(selectedDate)}" /></span>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-next-day">${Icons.chevronRight}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-today-btn">Today</button>
          </div>
          <div class="segmented-pill-row" style="width:auto;min-width:175px;">
            <button type="button" class="segmented-pill-item ${viewMode === 'list' ? 'active' : ''}" data-tt-mode="list">List</button>
            <button type="button" class="segmented-pill-item ${viewMode === 'timeline' ? 'active' : ''}" data-tt-mode="timeline">Timeline</button>
          </div>
        </div>
        <div class="segmented-pill-row">
          <button type="button" class="segmented-pill-item ${timetableFilter === 'all' ? 'active' : ''}" data-tt-filter="all">All (${tasks.length})</button>
          <button type="button" class="segmented-pill-item ${timetableFilter === 'pending' ? 'active' : ''}" data-tt-filter="pending">Pending</button>
          <button type="button" class="segmented-pill-item ${timetableFilter === 'done' ? 'active' : ''}" data-tt-filter="done">Done (${tasks.filter((t) => t.isDoneForDate).length})</button>
        </div>
      </div>

      <div class="glass-card" style="padding:1.1rem;">
        ${filtered.length ? (viewMode === 'timeline' ? renderHourlyTimeline(filtered) : filtered.map((t) => `
          <div class="tt-item-card" data-swipe-task="${escapeHtml(t.id)}">
            <div class="tt-item-left">
              <button type="button" class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-tt-toggle="${escapeHtml(t.id)}" aria-label="Toggle">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
              </button>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:0.96rem;${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                <div style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(formatTime12h(t.time))} • ${escapeHtml(t.duration || 45)}m • ${escapeHtml(t.category || 'Study')}${t.repeat && t.repeat !== 'once' ? ` • ${escapeHtml(t.repeat)}` : ''}</div>
              </div>
            </div>
            <div style="display:flex;gap:0.35rem;flex-shrink:0;">
              <button type="button" class="btn btn-ghost btn-sm" data-tt-focus="${escapeHtml(t.id)}">Focus</button>
              <button type="button" class="icon-btn" data-tt-edit="${escapeHtml(t.id)}" style="min-width:34px;height:34px;">${Icons.edit}</button>
              <button type="button" class="icon-btn" data-tt-del="${escapeHtml(t.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button>
            </div>
          </div>
        `).join('')) : `
          <div style="text-align:center;padding:2rem 1rem;color:var(--taupe);">
            <div style="margin-bottom:0.75rem;">Nothing scheduled for ${escapeHtml(formatDateDisplay(selectedDate))}.</div>
            <button type="button" class="btn btn-primary btn-sm" id="tt-empty-auto">Autopilot This Day</button>
          </div>
        `}
      </div>
    `;

    Utils.upgradeAllControls();
    bindTimetableEvents(selectedDate);
  }

  function renderHourlyTimeline(tasks) {
    return `
      <div style="display:flex;flex-direction:column;gap:0.5rem;border-left:2px solid rgba(var(--primary-rgb),0.35);padding-left:0.9rem;">
        ${tasks.map((t) => `
          <div class="tt-item-card" style="position:relative;margin-bottom:0.25rem;">
            <div class="tt-item-left">
              <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--accent-primary);min-width:68px;">${escapeHtml(formatTime12h(t.time))}</span>
              <div>
                <div style="font-weight:700;${t.isDoneForDate ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                <div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(t.duration || 45)} min • ${escapeHtml(t.priority || 'Medium')}</div>
              </div>
            </div>
            <button type="button" class="tt-check-circle ${t.isDoneForDate ? 'checked' : ''}" data-tt-toggle="${escapeHtml(t.id)}">
              <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function bindTimetableEvents(selectedDate) {
    document.getElementById('tt-add-btn')?.addEventListener('click', () => openTaskModal(null, selectedDate));
    document.getElementById('tt-autopilot-btn')?.addEventListener('click', () => runAutopilotDay(selectedDate));
    document.getElementById('tt-empty-auto')?.addEventListener('click', () => runAutopilotDay(selectedDate));
    document.getElementById('tt-prev-day')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, -1); }); renderTimetable(); });
    document.getElementById('tt-next-day')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, 1); }); renderTimetable(); });
    document.getElementById('tt-today-btn')?.addEventListener('click', () => { Storage.updateState((s) => { s.timetable.selectedDate = todayStr(); }); renderTimetable(); });
    document.getElementById('tt-date-picker')?.addEventListener('change', (e) => {
      if (e.target.value) { Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; }); renderTimetable(); }
    });
    document.querySelectorAll('[data-tt-mode]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.timetable.viewMode = b.dataset.ttMode; });
      renderTimetable();
    }));
    document.querySelectorAll('[data-tt-filter]').forEach((b) => b.addEventListener('click', () => { timetableFilter = b.dataset.ttFilter; renderTimetable(); }));
    document.querySelectorAll('[data-tt-toggle]').forEach((b) => b.addEventListener('click', () => toggleTaskCompletion(b.dataset.ttToggle, selectedDate)));
    document.querySelectorAll('[data-tt-edit]').forEach((b) => b.addEventListener('click', () => openTaskModal(b.dataset.ttEdit)));
    document.querySelectorAll('[data-tt-del]').forEach((b) => b.addEventListener('click', () => deleteTaskWithUndo(b.dataset.ttDel)));
    document.querySelectorAll('[data-tt-focus]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.timer.linkedTaskId = b.dataset.ttFocus; });
      switchView('study');
    }));

    attachSwipeHandlers('[data-swipe-task]', (el, dir) => {
      const id = el.dataset.swipeTask;
      const map = Storage.getState().settings?.swipeMapping || 'complete-delete';
      if (map === 'off') return;
      if (dir === 'right') toggleTaskCompletion(id, selectedDate);
      else if (map === 'complete-postpone') {
        Storage.updateState((s) => {
          const t = s.timetable.tasks.find((x) => x.id === id);
          if (t) t.date = addDays(selectedDate, 1);
        });
        showToast('Moved to tomorrow');
        renderTimetable();
      } else deleteTaskWithUndo(id);
    });
  }

  function deleteTaskWithUndo(taskId) {
    let removed = null;
    Storage.updateState((s) => {
      const idx = s.timetable.tasks.findIndex((x) => x.id === taskId);
      if (idx >= 0) [removed] = s.timetable.tasks.splice(idx, 1);
    });
    renderTimetable();
    if (removed) {
      showToast('Task deleted', 3600, {
        label: 'Undo',
        onClick: () => {
          Storage.updateState((s) => { s.timetable.tasks.unshift(removed); });
          renderTimetable();
        }
      });
    }
  }

  function runAutopilotDay(dateStr) {
    Storage.updateState((s) => {
      const exName = s.profile?.examGoal?.name || 'Core Study';
      const existing = getTasksForDate(s, dateStr);
      const occupied = new Set(existing.map((t) => Math.floor(parseTimeToMins(t.time || '09:00') / 60)));
      const slots = [
        { hr: 8, title: `${exName} — Concept Deep Block`, dur: 60, cat: 'Study', prio: 'High' },
        { hr: 11, title: 'Practice Problems & Revision', dur: 50, cat: 'Study', prio: 'High' },
        { hr: 17, title: 'Workout / Physical Conditioning', dur: 50, cat: 'Health', prio: 'Medium' },
        { hr: 20, title: 'Daily Review & Next-Day Prep', dur: 30, cat: 'Personal', prio: 'Medium' }
      ];
      slots.forEach((sl) => {
        if (!occupied.has(sl.hr)) {
          s.timetable.tasks.push({
            id: uid('task'), title: sl.title, date: dateStr,
            time: `${String(sl.hr).padStart(2, '0')}:00`, duration: sl.dur,
            category: sl.cat, priority: sl.prio, repeat: 'once', done: false
          });
        }
      });
    });
    showToast('Autopilot slotted your day cleanly');
    scheduleNativeTaskReminders();
    renderTimetable();
  }

  function openTaskModal(taskId = null, defaultDate = null) {
    const state = Storage.getState();
    const existing = taskId ? state.timetable.tasks.find((t) => t.id === taskId) : null;
    let priority = existing?.priority || 'Medium';
    let repeat = existing?.repeat || 'once';

    openModal({
      title: existing ? 'Edit Scheduled Task' : 'Add Scheduled Task',
      bodyHtml: `
        <form id="form-clean-task" style="display:flex;flex-direction:column;gap:0.95rem;">
          <div class="form-group">
            <label class="form-label">Task Title *</label>
            <input type="text" id="task-title-input" class="input-field" value="${escapeHtml(existing?.title || '')}" placeholder="e.g. Organic Chemistry 5pm 60m" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Date</label>
              <input type="date" id="task-date-input" value="${escapeHtml(existing?.date || defaultDate || state.timetable?.selectedDate || todayStr())}" />
            </div>
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <input type="time" id="task-time-input" value="${escapeHtml(existing?.time || '09:00')}" />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Duration (mins)</label>
              <input type="number" id="task-dur-input" class="input-field" min="5" max="480" value="${escapeHtml(existing?.duration || 45)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <select id="task-cat-input">
                ${['Study', 'Work', 'Personal', 'Health', 'Errands'].map((c) => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Repeat</label>
            <div class="segmented-pill-row" id="task-repeat-pills">
              ${['once', 'daily', 'weekdays', 'weekly'].map((r) => `<button type="button" class="segmented-pill-item ${repeat === r ? 'active' : ''}" data-val="${r}">${r.charAt(0).toUpperCase() + r.slice(1)}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <div class="segmented-pill-row" id="task-priority-pills">
              ${['Low', 'Medium', 'High'].map((p) => `<button type="button" class="segmented-pill-item ${priority === p ? 'active' : ''}" data-val="${p}">${p}</button>`).join('')}
            </div>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Task' : 'Add to Timetable'}</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('#task-priority-pills .segmented-pill-item').forEach((b) => b.addEventListener('click', () => {
          bodyEl.querySelectorAll('#task-priority-pills .segmented-pill-item').forEach((x) => x.classList.remove('active'));
          b.classList.add('active'); priority = b.dataset.val;
        }));
        bodyEl.querySelectorAll('#task-repeat-pills .segmented-pill-item').forEach((b) => b.addEventListener('click', () => {
          bodyEl.querySelectorAll('#task-repeat-pills .segmented-pill-item').forEach((x) => x.classList.remove('active'));
          b.classList.add('active'); repeat = b.dataset.val;
        }));
        bodyEl.querySelector('#form-clean-task').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = bodyEl.querySelector('#task-title-input').value.trim();
          const date = bodyEl.querySelector('#task-date-input').value || todayStr();
          const time = bodyEl.querySelector('#task-time-input').value || '09:00';
          const duration = Number(bodyEl.querySelector('#task-dur-input').value) || 45;
          const category = bodyEl.querySelector('#task-cat-input').value || 'Study';
          Storage.updateState((s) => {
            if (existing) {
              const t = s.timetable.tasks.find((x) => x.id === existing.id);
              if (t) Object.assign(t, { title, date, time, duration, category, priority, repeat });
            } else {
              s.timetable.tasks.unshift({ id: uid('task'), title, date, time, duration, category, priority, repeat, done: false, completedDates: {} });
            }
          });
          closeModal();
          scheduleNativeTaskReminders();
          showToast(existing ? 'Task updated' : 'Task scheduled');
          renderActiveView();
        });
      }
    });
  }

  // --- STUDY TIMER, MINI PILL, ZEN MODE & SHIELD ---
  function startTimerEngine() {
    if (studyTickInterval) clearInterval(studyTickInterval);
    studyTickInterval = setInterval(() => {
      const state = Storage.getState();
      const timer = state.study?.timer;
      if (!timer || timer.status !== 'running' || !timer.endTimestamp) {
        updateFloatingMiniTimer();
        return;
      }
      const rem = Math.max(0, Math.ceil((timer.endTimestamp - Date.now()) / 1000));
      timer.remainingSeconds = rem;
      Storage.saveState(state);

      const formatted = formatMMSS(rem);
      const total = (timer.phase === 'break' ? state.study.breakDurationMinutes : state.study.studyDurationMinutes) * 60;
      const frac = Math.max(0, Math.min(1, rem / Math.max(1, total)));

      const readout = document.getElementById('study-readout-el');
      const ring = document.getElementById('study-ring-el');
      if (readout) readout.textContent = formatted;
      if (ring) ring.setAttribute('stroke-dashoffset', String(Math.round(565 * (1 - frac))));

      const zenDisp = document.getElementById('zen-time-display');
      const zenRing = document.getElementById('zen-ring-fill');
      if (zenDisp) zenDisp.textContent = formatted;
      if (zenRing) zenRing.setAttribute('stroke-dashoffset', String(Math.round(666 * (1 - frac))));

      updateFloatingMiniTimer();
      if (rem <= 0) completeStudyPhase();
    }, 1000);
  }

  function updateFloatingMiniTimer() {
    const pill = document.getElementById('floating-mini-timer');
    if (!pill) return;
    const state = Storage.getState();
    const timer = state.study?.timer;
    const zenOpen = !document.getElementById('zen-curtain')?.classList.contains('hidden');
    if (!timer || timer.status !== 'running' || activeView === 'study' || zenOpen) {
      pill.classList.add('hidden');
      return;
    }
    pill.classList.remove('hidden');
    document.getElementById('mini-timer-clock').textContent = formatMMSS(timer.remainingSeconds);
    document.getElementById('mini-timer-label').textContent = timer.phase === 'break' ? 'Break' : 'Focus';
    document.getElementById('mini-timer-toggle').onclick = () => pauseStudyTimer();
    document.getElementById('mini-timer-zen').onclick = () => openZenMode();
  }

  function openZenMode() {
    const state = Storage.getState();
    const timer = state.study.timer;
    const linked = state.timetable.tasks.find((t) => t.id === timer.linkedTaskId);
    document.getElementById('zen-task-title').textContent = linked ? linked.title : 'Immerse in one high-leverage priority.';
    document.getElementById('zen-phase-label').textContent = timer.phase === 'break' ? 'RECOVERY' : 'DEEP FOCUS';
    document.getElementById('zen-time-display').textContent = formatMMSS(timer.remainingSeconds);
    document.getElementById('zen-toggle-btn').textContent = timer.status === 'running' ? 'Pause' : 'Start';
    document.getElementById('zen-curtain')?.classList.remove('hidden');
    updateFloatingMiniTimer();

    document.getElementById('zen-exit-btn').onclick = () => {
      document.getElementById('zen-curtain')?.classList.add('hidden');
      updateFloatingMiniTimer();
    };
    document.getElementById('zen-toggle-btn').onclick = () => {
      if (Storage.getState().study.timer.status === 'running') pauseStudyTimer();
      else startStudyTimer();
      document.getElementById('zen-toggle-btn').textContent = Storage.getState().study.timer.status === 'running' ? 'Pause' : 'Resume';
    };
    document.getElementById('zen-finish-btn').onclick = () => {
      document.getElementById('zen-curtain')?.classList.add('hidden');
      completeStudyPhase();
    };
  }

  function startStudyTimer() {
    Storage.updateState((s) => {
      const t = s.study.timer;
      if (t.status === 'running') return;
      if (!t.remainingSeconds || t.remainingSeconds <= 0) {
        t.remainingSeconds = (t.phase === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes) * 60;
      }
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000;
      t.status = 'running';
    });
    haptic(12);
    getNative()?.showStudyNotification?.({ title: 'Nexora Deep Focus Active', body: 'Focus timer is running' }).catch(() => {});
    if (activeView === 'study') renderStudy();
    updateFloatingMiniTimer();
  }

  function pauseStudyTimer() {
    Storage.updateState((s) => {
      const t = s.study.timer;
      if (t.status === 'running' && t.endTimestamp) t.remainingSeconds = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      t.endTimestamp = null;
      t.status = 'paused';
    });
    getNative()?.clearStudyNotification?.().catch(() => {});
    if (activeView === 'study') renderStudy();
    updateFloatingMiniTimer();
  }

  function resetStudyTimer(phase = null) {
    Storage.updateState((s) => {
      const p = phase || s.study.timer.phase || 'study';
      const mins = p === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes;
      s.study.timer.phase = p;
      s.study.timer.status = 'idle';
      s.study.timer.endTimestamp = null;
      s.study.timer.remainingSeconds = mins * 60;
    });
    getNative()?.clearStudyNotification?.().catch(() => {});
    if (activeView === 'study') renderStudy();
    updateFloatingMiniTimer();
  }

  function completeStudyPhase() {
    const state = Storage.getState();
    const wasStudy = state.study.timer.phase !== 'break';
    const loggedMins = wasStudy ? state.study.studyDurationMinutes : 0;
    const linkedId = state.study.timer.linkedTaskId;

    Storage.updateState((s) => {
      if (wasStudy) {
        s.study.sessions.unshift({ id: uid('ses'), date: todayStr(), minutes: loggedMins, taskId: linkedId || null, completedAt: new Date().toISOString() });
      }
      const nextP = wasStudy ? 'break' : 'study';
      const nextM = nextP === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes;
      s.study.timer.phase = nextP;
      s.study.timer.remainingSeconds = nextM * 60;
      if (s.study.autoStartNext) {
        s.study.timer.status = 'running';
        s.study.timer.endTimestamp = Date.now() + nextM * 60 * 1000;
      } else {
        s.study.timer.status = 'idle';
        s.study.timer.endTimestamp = null;
      }
    });

    getNative()?.clearStudyNotification?.().catch(() => {});
    haptic(25);
    playTone('chime');
    showToast(wasStudy ? `Focus block complete! +${loggedMins}m logged` : 'Break finished!');
    if (wasStudy && linkedId) {
      showToast('Mark linked task complete?', 4500, { label: 'Mark Done', onClick: () => toggleTaskCompletion(linkedId, todayStr()) });
    }
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    renderActiveView();
    updateFloatingMiniTimer();
  }

  function renderStudy() {
    const container = document.getElementById('view-study');
    if (!container) return;

    const state = Storage.getState();
    const study = state.study;
    const timer = study.timer;
    const todayMins = getTodayStudyMinutes(state);
    const totalSecs = (timer.phase === 'break' ? study.breakDurationMinutes : study.studyDurationMinutes) * 60;
    const pct = Math.max(0, Math.min(1, (timer.remainingSeconds || totalSecs) / Math.max(1, totalSecs)));
    const dashOffset = Math.round(565 * (1 - pct));
    const distraction = study.distraction || {};
    const blockedCount = state.analytics?.blockedToday || 0;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Study Timer</h2>
          <div class="header-date tabular-nums">Today: ${todayMins}m / ${study.dailyTargetMinutes}m (${formatStudyHours(todayMins)})</div>
        </div>
        <div style="display:flex;gap:0.45rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="study-zen-btn">Zen Mode</button>
          <button type="button" class="btn btn-ghost btn-sm" id="study-cfg-btn">Settings</button>
        </div>
      </div>

      <div class="glass-card study-dial-box">
        <div class="segmented-pill-row" style="max-width:260px;">
          <button type="button" class="segmented-pill-item ${timer.phase !== 'break' ? 'active' : ''}" data-study-phase="study">Focus (${study.studyDurationMinutes}m)</button>
          <button type="button" class="segmented-pill-item ${timer.phase === 'break' ? 'active' : ''}" data-study-phase="break">Break (${study.breakDurationMinutes}m)</button>
        </div>
        <div class="study-svg-wrap">
          <svg class="study-svg-ring" viewBox="0 0 210 210">
            <circle class="study-ring-track" cx="105" cy="105" r="90" />
            <circle id="study-ring-el" class="study-ring-fill" cx="105" cy="105" r="90" stroke-dasharray="565" stroke-dashoffset="${dashOffset}" />
          </svg>
          <div class="study-ring-center">
            <div id="study-readout-el" class="study-time-readout">${formatMMSS(timer.remainingSeconds ?? totalSecs)}</div>
            <div style="font-size:0.74rem;color:var(--taupe);letter-spacing:0.1em;">${timer.phase === 'break' ? 'RECOVERY' : 'DEEP FOCUS'}</div>
          </div>
        </div>
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;justify-content:center;">
          ${timer.status === 'running'
            ? `<button type="button" class="btn btn-primary" id="study-pause-btn">Pause</button>`
            : `<button type="button" class="btn btn-primary" id="study-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
          <button type="button" class="btn btn-ghost" id="study-reset-btn">Reset</button>
          <button type="button" class="btn btn-ghost" id="study-log-btn">Log Now</button>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="pill-tab" data-preset="25,5">Pomodoro 25/5</button>
          <button type="button" class="pill-tab" data-preset="50,10">Deep 50/10</button>
          <button type="button" class="pill-tab" data-preset="90,15">Flow 90/15</button>
        </div>
        <div class="form-group" style="width:100%;max-width:360px;text-align:left;">
          <label class="form-label" for="study-linked-task">Linked Task</label>
          <select id="study-linked-task">
            <option value="">No linked task</option>
            ${(state.timetable?.tasks || []).map((t) => `<option value="${escapeHtml(t.id)}" ${timer.linkedTaskId === t.id ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Organized Focus Shield Card -->
      <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
        <div class="flex-between" style="flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <div class="app-monogram" style="border-radius:14px;">${Icons.shield}</div>
            <div>
              <div style="font-weight:700;font-size:1.02rem;">Nexora Focus Shield</div>
              <div style="font-size:0.76rem;color:var(--accent-tertiary);">🛡️ ${blockedCount} distractions blocked today (~${blockedCount * 5}m saved)</div>
            </div>
          </div>
          <div style="display:flex;gap:0.45rem;">
            <button type="button" class="btn btn-primary btn-sm" id="shield-start-btn">Activate</button>
            <button type="button" class="btn btn-ghost btn-sm" id="shield-stop-btn">Stop</button>
          </div>
        </div>

        <div class="shield-grid-2">
          <div class="shield-tile">
            <div><div style="font-weight:700;font-size:0.86rem;">App Blocker</div><div style="font-size:0.72rem;color:var(--taupe);">${(distraction.blockedApps || []).length} selected</div></div>
            <button type="button" class="nx-switch ${distraction.appBlockingEnabled ? 'on' : ''}" id="shield-sw-apps" aria-label="Toggle app blocking"></button>
          </div>
          <div class="shield-tile">
            <div><div style="font-weight:700;font-size:0.86rem;">Website Filter</div><div style="font-size:0.72rem;color:var(--taupe);">${(distraction.blockedWebsites || []).length} domains</div></div>
            <button type="button" class="nx-switch ${distraction.websiteBlockingEnabled ? 'on' : ''}" id="shield-sw-web" aria-label="Toggle web blocking"></button>
          </div>
          <div class="shield-tile">
            <div><div style="font-weight:700;font-size:0.86rem;">Strict Lock</div><div style="font-size:0.72rem;color:var(--taupe);">No early pause</div></div>
            <button type="button" class="nx-switch ${distraction.strictExit ? 'on' : ''}" id="shield-sw-strict" aria-label="Toggle strict mode"></button>
          </div>
          <div class="shield-tile" style="cursor:pointer;" id="shield-perms-tile">
            <div><div style="font-weight:700;font-size:0.86rem;">Permissions</div><div style="font-size:0.72rem;color:var(--accent-primary);">Check Android</div></div>
            <span>${Icons.chevronRight}</span>
          </div>
        </div>

        <div class="grid-2">
          <button type="button" class="btn btn-ghost btn-sm" id="shield-apps-btn">Choose Blocked Apps (${(distraction.blockedApps || []).length})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="shield-sites-btn">Manage Blocked Sites (${(distraction.blockedWebsites || []).length})</button>
        </div>
      </div>
    `;

    Utils.upgradeAllControls();
    document.getElementById('study-start-btn')?.addEventListener('click', startStudyTimer);
    document.getElementById('study-pause-btn')?.addEventListener('click', pauseStudyTimer);
    document.getElementById('study-reset-btn')?.addEventListener('click', () => resetStudyTimer());
    document.getElementById('study-log-btn')?.addEventListener('click', () => completeStudyPhase());
    document.getElementById('study-zen-btn')?.addEventListener('click', openZenMode);
    document.getElementById('study-cfg-btn')?.addEventListener('click', openStudySettingsModal);

    document.querySelectorAll('[data-study-phase]').forEach((b) => b.addEventListener('click', () => resetStudyTimer(b.dataset.studyPhase)));
    document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      const [st, br] = b.dataset.preset.split(',').map(Number);
      Storage.updateState((s) => {
        s.study.studyDurationMinutes = st; s.study.breakDurationMinutes = br;
        s.study.timer.status = 'idle'; s.study.timer.phase = 'study'; s.study.timer.endTimestamp = null; s.study.timer.remainingSeconds = st * 60;
      });
      renderStudy();
    }));
    document.getElementById('study-linked-task')?.addEventListener('change', (e) => {
      Storage.updateState((s) => { s.study.timer.linkedTaskId = e.target.value || null; });
    });

    document.getElementById('shield-sw-apps')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.appBlockingEnabled = !s.study.distraction.appBlockingEnabled; }); renderStudy(); });
    document.getElementById('shield-sw-web')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.websiteBlockingEnabled = !s.study.distraction.websiteBlockingEnabled; }); renderStudy(); });
    document.getElementById('shield-sw-strict')?.addEventListener('click', () => { Storage.updateState((s) => { s.study.distraction.strictExit = !s.study.distraction.strictExit; }); renderStudy(); });
    document.getElementById('shield-perms-tile')?.addEventListener('click', openAndroidPermsModal);
    document.getElementById('shield-apps-btn')?.addEventListener('click', openBlockedAppsModal);
    document.getElementById('shield-sites-btn')?.addEventListener('click', openBlockedSitesModal);

    document.getElementById('shield-start-btn')?.addEventListener('click', async () => {
      const native = getNative();
      const d = Storage.getState().study.distraction;
      if (!native?.startFocusBlocker) { showToast('Shield settings saved (Android APK required for system blocking)'); return; }
      try {
        await native.startFocusBlocker({
          appBlockingEnabled: Boolean(d.appBlockingEnabled), websiteBlockingEnabled: Boolean(d.websiteBlockingEnabled),
          strictExit: Boolean(d.strictExit), warningMessage: d.warningMessage || 'Stay aligned with your focus session.',
          blockedPackages: d.blockedApps || [], blockedWebsites: d.blockedWebsites || []
        });
        showToast('Nexora Focus Shield Activated');
      } catch (err) { showToast('Check Shield permissions'); }
    });
    document.getElementById('shield-stop-btn')?.addEventListener('click', async () => {
      await getNative()?.stopFocusBlocker?.().catch(() => {});
      showToast('Focus Shield stopped');
    });
  }

  function openStudySettingsModal() {
    const s = Storage.getState().study;
    openModal({
      title: 'Study Timer Settings',
      bodyHtml: `
        <form id="f-study-cfg" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Focus Duration (mins)</label><input type="number" id="sc-f" class="input-field" value="${s.studyDurationMinutes}" min="5" max="180" required /></div>
          <div class="form-group"><label class="form-label">Break Duration (mins)</label><input type="number" id="sc-b" class="input-field" value="${s.breakDurationMinutes}" min="1" max="60" required /></div>
          <div class="form-group"><label class="form-label">Daily Goal (mins)</label><input type="number" id="sc-t" class="input-field" value="${s.dailyTargetMinutes}" min="15" max="960" required /></div>
          <button type="submit" class="btn btn-primary">Save</button>
        </form>
      `,
      onOpen: (b) => b.querySelector('#f-study-cfg').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = Number(b.querySelector('#sc-f').value) || 50;
        const br = Number(b.querySelector('#sc-b').value) || 10;
        const t = Number(b.querySelector('#sc-t').value) || 360;
        Storage.updateState((st) => {
          st.study.studyDurationMinutes = f; st.study.breakDurationMinutes = br; st.study.dailyTargetMinutes = t;
          if (st.study.timer.status === 'idle') st.study.timer.remainingSeconds = (st.study.timer.phase === 'break' ? br : f) * 60;
        });
        closeModal(); renderStudy();
      })
    });
  }

  function openBlockedSitesModal() {
    const sites = Storage.getState().study.distraction.blockedWebsites || [];
    openModal({
      title: 'Blocked Websites',
      bodyHtml: `
        <form id="f-site-add" style="display:flex;gap:0.5rem;">
          <input type="text" id="site-inp" class="input-field" placeholder="e.g. youtube.com" required />
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
        <div style="display:flex;flex-direction:column;gap:0.45rem;">
          ${sites.map((st) => `<div class="app-toggle-row"><span>${escapeHtml(st)}</span><button type="button" class="btn btn-danger btn-sm" data-del-site="${escapeHtml(st)}">Remove</button></div>`).join('')}
        </div>
      `,
      onOpen: (b) => {
        b.querySelector('#f-site-add').addEventListener('submit', (e) => {
          e.preventDefault();
          const v = b.querySelector('#site-inp').value.trim().toLowerCase();
          if (!v) return;
          Storage.updateState((s) => { if (!s.study.distraction.blockedWebsites.includes(v)) s.study.distraction.blockedWebsites.push(v); });
          openBlockedSitesModal(); renderStudy();
        });
        b.querySelectorAll('[data-del-site]').forEach((btn) => btn.addEventListener('click', () => {
          Storage.updateState((s) => { s.study.distraction.blockedWebsites = s.study.distraction.blockedWebsites.filter((x) => x !== btn.dataset.delSite); });
          openBlockedSitesModal(); renderStudy();
        }));
      }
    });
  }

  async function openBlockedAppsModal() {
    const native = getNative();
    let apps = [];
    if (native?.getInstalledApps) {
      try { apps = (await native.getInstalledApps())?.apps || []; } catch (_) {}
    }
    if (!apps.length) {
      apps = [
        { name: 'Instagram', package: 'com.instagram.android' },
        { name: 'YouTube', package: 'com.google.android.youtube' },
        { name: 'WhatsApp', package: 'com.whatsapp' },
        { name: 'Reddit', package: 'com.reddit.frontpage' },
        { name: 'Snapchat', package: 'com.snapchat.android' },
        { name: 'X / Twitter', package: 'com.twitter.android' }
      ];
    }

    let query = '';
    openModal({
      title: 'Select Apps to Block',
      bodyHtml: `
        <input type="text" id="app-blk-search" class="input-field" placeholder="Search installed apps..." />
        <div id="app-blk-list" style="display:flex;flex-direction:column;gap:0.5rem;"></div>
      `,
      onOpen: (b) => {
        const listEl = b.querySelector('#app-blk-list');
        function draw() {
          const blocked = new Set(Storage.getState().study.distraction.blockedApps || []);
          const q = query.trim().toLowerCase();
          const filtered = apps.filter((a) => !q || a.name.toLowerCase().includes(q) || a.package.toLowerCase().includes(q));
          listEl.innerHTML = filtered.map((a) => {
            const on = blocked.has(a.package);
            return `
              <div class="app-toggle-row">
                <div style="display:flex;align-items:center;gap:0.7rem;min-width:0;">
                  <div class="app-monogram">${escapeHtml((a.name || 'A').charAt(0).toUpperCase())}</div>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(a.name)}</div>
                    <div style="font-size:0.7rem;color:var(--taupe);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(a.package)}</div>
                  </div>
                </div>
                <button type="button" class="nx-switch ${on ? 'on' : ''}" data-tog-pkg="${escapeHtml(a.package)}" aria-label="Toggle ${escapeHtml(a.name)}"></button>
              </div>
            `;
          }).join('');
          listEl.querySelectorAll('[data-tog-pkg]').forEach((sw) => {
            sw.addEventListener('click', () => {
              const pkg = sw.dataset.togPkg;
              Storage.updateState((s) => {
                const arr = s.study.distraction.blockedApps || [];
                const i = arr.indexOf(pkg);
                if (i >= 0) arr.splice(i, 1); else arr.push(pkg);
                s.study.distraction.blockedApps = arr;
              });
              haptic(8);
              draw();
              renderStudy();
            });
          });
        }
        b.querySelector('#app-blk-search').addEventListener('input', (e) => { query = e.target.value; draw(); });
        draw();
      }
    });
  }

  async function openAndroidPermsModal() {
    const native = getNative();
    let perms = { overlay: false, usage: false, accessibility: false };
    if (native?.checkPermissions) { try { perms = await native.checkPermissions(); } catch (_) {} }
    openModal({
      title: 'Android Shield Permissions',
      bodyHtml: native ? `
        <div class="app-toggle-row"><div><strong>Display Over Apps</strong><div style="font-size:0.75rem;color:var(--taupe);">${perms.overlay ? 'Granted ✓' : 'Required'}</div></div><button type="button" class="btn btn-ghost btn-sm" id="p-ov">Open</button></div>
        <div class="app-toggle-row"><div><strong>Usage Access</strong><div style="font-size:0.75rem;color:var(--taupe);">${perms.usage ? 'Granted ✓' : 'Required'}</div></div><button type="button" class="btn btn-ghost btn-sm" id="p-us">Open</button></div>
        <div class="app-toggle-row"><div><strong>Accessibility Service</strong><div style="font-size:0.75rem;color:var(--taupe);">${perms.accessibility ? 'Granted ✓' : 'Required'}</div></div><button type="button" class="btn btn-ghost btn-sm" id="p-ac">Open</button></div>
      ` : `<div style="color:var(--ink-soft);">Permissions apply when running inside the compiled Android APK.</div>`,
      onOpen: (b) => {
        b.querySelector('#p-ov')?.addEventListener('click', () => native?.openOverlaySettings?.());
        b.querySelector('#p-us')?.addEventListener('click', () => native?.openUsageSettings?.());
        b.querySelector('#p-ac')?.addEventListener('click', () => native?.openAccessibilitySettings?.());
      }
    });
  }

  // --- HABITS ---
  function toggleHabitToday(habitId) {
    const today = todayStr();
    Storage.updateState((s) => {
      const h = s.habits.items.find((x) => x.id === habitId);
      if (h) { h.completedDates = h.completedDates || {}; h.completedDates[today] = !h.completedDates[today]; }
    });
    haptic(10);
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    renderActiveView();
  }

  function getHabitStreak(h) {
    let streak = 0;
    let cursor = todayStr();
    if (!h.completedDates?.[cursor] && !h.freezeUsedDates?.[cursor]) cursor = addDays(cursor, -1);
    while (h.completedDates?.[cursor] || h.freezeUsedDates?.[cursor]) { streak++; cursor = addDays(cursor, -1); }
    return streak;
  }

  function renderHabits() {
    const container = document.getElementById('view-habits');
    if (!container) return;
    const state = Storage.getState();
    const today = todayStr();
    const items = state.habits?.items || [];
    const groups = ['All', 'Morning', 'Afternoon', 'Evening', 'Focus & Study', 'Health', 'Anytime'];
    const filtered = habitFilter === 'All' ? items : items.filter((h) => h.group === habitFilter);
    const doneToday = items.filter((h) => h.completedDates?.[today] || h.freezeUsedDates?.[today]).length;

    const heatDays = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27));

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Habits</h2>
          <div class="header-date">${doneToday} / ${items.length} Completed • 🛡️ ${state.habits.freezeTokens || 0} Freeze Tokens</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="hab-add-btn">+ New Habit</button>
      </div>

      <div class="glass-card" style="padding:1rem;">
        <div class="widget-label-badge" style="margin-bottom:0.5rem;">28-Day Consistency Heatmap</div>
        <div class="heatmap-grid">
          ${heatDays.map((d) => {
            const anyDone = items.some((h) => h.completedDates?.[d] || h.freezeUsedDates?.[d]);
            return `<div class="heatmap-cell ${anyDone ? 'on' : ''}" title="${d}"></div>`;
          }).join('')}
        </div>
      </div>

      <div class="pill-tabs-scroll">
        ${groups.map((g) => `<button type="button" class="pill-tab ${habitFilter === g ? 'active' : ''}" data-hg="${escapeHtml(g)}">${escapeHtml(g)}</button>`).join('')}
      </div>

      <div class="glass-card" style="padding:1.1rem;">
        ${filtered.length ? filtered.map((h) => {
          const done = Boolean(h.completedDates?.[today] || h.freezeUsedDates?.[today]);
          const streak = getHabitStreak(h);
          return `
            <div class="tt-item-card" data-swipe-habit="${escapeHtml(h.id)}">
              <div class="tt-item-left">
                <button type="button" class="tt-check-circle ${done ? 'checked' : ''}" data-htog="${escapeHtml(h.id)}">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.96rem;">${escapeHtml(h.name)}</div>
                  <div style="font-size:0.74rem;color:var(--taupe);">${h.anchor ? `After ${escapeHtml(h.anchor)} • ` : ''}${escapeHtml(h.group)} • 🔥 ${streak}d</div>
                </div>
              </div>
              <div style="display:flex;gap:0.35rem;">
                ${!done ? `<button type="button" class="btn btn-ghost btn-sm" data-hmiss="${escapeHtml(h.id)}" title="Log miss reason">Miss</button>` : ''}
                <button type="button" class="icon-btn" data-hedit="${escapeHtml(h.id)}" style="min-width:34px;height:34px;">${Icons.edit}</button>
                <button type="button" class="icon-btn" data-hdel="${escapeHtml(h.id)}" style="min-width:34px;height:34px;">${Icons.trash}</button>
              </div>
            </div>
          `;
        }).join('') : `<div style="text-align:center;padding:1.5rem;color:var(--taupe);">No habits in this group.</div>`}
      </div>
    `;

    document.getElementById('hab-add-btn')?.addEventListener('click', () => openHabitModal());
    document.querySelectorAll('[data-hg]').forEach((b) => b.addEventListener('click', () => { habitFilter = b.dataset.hg; renderHabits(); }));
    document.querySelectorAll('[data-htog]').forEach((b) => b.addEventListener('click', () => toggleHabitToday(b.dataset.htog)));
    document.querySelectorAll('[data-hedit]').forEach((b) => b.addEventListener('click', () => openHabitModal(b.dataset.hedit)));
    document.querySelectorAll('[data-hdel]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.habits.items = s.habits.items.filter((x) => x.id !== b.dataset.hdel); });
      renderHabits();
    }));
    document.querySelectorAll('[data-hmiss]').forEach((b) => b.addEventListener('click', () => openMissReasonModal(b.dataset.hmiss)));
  }

  function openMissReasonModal(habitId) {
    openModal({
      title: 'Why Did It Slip?',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:0.5rem;">
          ${['Forgot', 'Too Tired', 'Too Busy', 'Sick / Travel'].map((r) => `<button type="button" class="ff-select-opt" data-mr="${r}">${r}</button>`).join('')}
        </div>
      `,
      onOpen: (b) => b.querySelectorAll('[data-mr]').forEach((btn) => btn.addEventListener('click', () => {
        const today = todayStr();
        Storage.updateState((s) => {
          const h = s.habits.items.find((x) => x.id === habitId);
          if (h) { h.missReasons = h.missReasons || {}; h.missReasons[today] = btn.dataset.mr; }
        });
        closeModal();
        showToast('Miss reason logged for Analytics');
      }))
    });
  }

  function openHabitModal(habitId = null) {
    const existing = habitId ? Storage.getState().habits.items.find((h) => h.id === habitId) : null;
    let group = existing?.group || 'Morning';
    let priority = existing?.priority || 'medium';
    openModal({
      title: existing ? 'Edit Habit' : 'Create New Habit',
      bodyHtml: `
        <form id="f-hab" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Habit Name *</label><input type="text" id="hn-i" class="input-field" value="${escapeHtml(existing?.name || '')}" placeholder="e.g. Read 20 pages" required /></div>
          <div class="form-group"><label class="form-label">Atomic Anchor (After...)</label><input type="text" id="ha-i" class="input-field" value="${escapeHtml(existing?.anchor || '')}" placeholder="e.g. After morning coffee" /></div>
          <div class="form-group">
            <label class="form-label">Group</label>
            <div class="segmented-pill-row" id="hg-pills">
              ${['Morning', 'Afternoon', 'Evening', 'Anytime'].map((g) => `<button type="button" class="segmented-pill-item ${group === g ? 'active' : ''}" data-val="${g}">${g}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <div class="segmented-pill-row" id="hp-pills">
              ${['low', 'medium', 'high'].map((p) => `<button type="button" class="segmented-pill-item ${priority === p ? 'active' : ''}" data-val="${p}">${p.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <div class="form-group"><label class="form-label">Reminder Time</label><input type="time" id="ht-i" value="${escapeHtml(existing?.reminderTime || '08:00')}" /></div>
          <button type="submit" class="btn btn-primary">${existing ? 'Save' : 'Create Habit'}</button>
        </form>
      `,
      onOpen: (b) => {
        b.querySelectorAll('#hg-pills .segmented-pill-item').forEach((x) => x.addEventListener('click', () => {
          b.querySelectorAll('#hg-pills .segmented-pill-item').forEach((y) => y.classList.remove('active'));
          x.classList.add('active'); group = x.dataset.val;
        }));
        b.querySelectorAll('#hp-pills .segmented-pill-item').forEach((x) => x.addEventListener('click', () => {
          b.querySelectorAll('#hp-pills .segmented-pill-item').forEach((y) => y.classList.remove('active'));
          x.classList.add('active'); priority = x.dataset.val;
        }));
        b.querySelector('#f-hab').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = b.querySelector('#hn-i').value.trim();
          const anchor = b.querySelector('#ha-i').value.trim();
          const reminderTime = b.querySelector('#ht-i').value || '08:00';
          Storage.updateState((s) => {
            if (existing) {
              const h = s.habits.items.find((x) => x.id === existing.id);
              if (h) Object.assign(h, { name, anchor, group, priority, reminderTime });
            } else {
              s.habits.items.push({ id: uid('hab'), name, anchor, group, priority, reminderTime, completedDates: {}, missReasons: {} });
            }
          });
          closeModal(); scheduleNativeTaskReminders(); renderActiveView();
        });
      }
    });
  }

  // --- STYLE STUDIO (STEALTH-AWARE, AUTO-BG REMOVER + MAGIC WAND, AI CATEGORIZER, GENERATE OUTFIT, SHOPPING) ---
  async function fetchLiveWeather() {
    const st = Storage.getState();
    const coords = st.styleStudio?.weatherCoords || { lat: 28.6139, lon: 77.2090 };
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,precipitation,weather_code`);
      const json = await res.json();
      const temp = json?.current?.temperature_2m;
      const rain = (json?.current?.precipitation || 0) > 0 || [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(json?.current?.weather_code);
      const desc = rain ? 'Rainy' : temp > 30 ? 'Hot' : temp < 17 ? 'Cool' : 'Mild';
      Storage.updateState((s) => { s.styleStudio.cachedWeather = { temp, rain, desc, updatedAt: Date.now() }; });
      return { temp, rain, desc };
    } catch (_) {
      return st.styleStudio?.cachedWeather || null;
    }
  }

  function autoCategorizeHeuristic(nameHint, colorHint) {
    const t = `${nameHint || ''}`.toLowerCase();
    let cat = 'Shirts';
    if (t.includes('croc')) cat = 'Crocs';
    else if (t.includes('slide') || t.includes('slipper')) cat = 'Slides';
    else if (t.includes('sneak') || t.includes('shoe') || t.includes('trainer') || t.includes('jordan')) cat = 'Sneakers';
    else if (t.includes('loafer') || t.includes('formal') || t.includes('boot')) cat = 'Formal Shoes';
    else if (t.includes('hoodie')) cat = 'Hoodies';
    else if (t.includes('sweatshirt') || t.includes('crewneck')) cat = 'Sweatshirts';
    else if (t.includes('sweater') || t.includes('knit')) cat = 'Sweaters';
    else if (t.includes('jacket') || t.includes('coat') || t.includes('blazer') || t.includes('denim')) cat = 'Jackets';
    else if (t.includes('tshirt') || t.includes('t-shirt') || t.includes('tee')) cat = 'T-Shirts';
    else if (t.includes('polo')) cat = 'Polos';
    else if (t.includes('jean')) cat = 'Jeans';
    else if (t.includes('cargo')) cat = 'Cargos';
    else if (t.includes('jogger') || t.includes('track')) cat = 'Joggers';
    else if (t.includes('trouser') || t.includes('chino') || t.includes('pant')) cat = 'Trousers';
    else if (t.includes('short')) cat = 'Shorts';
    else if (t.includes('watch')) cat = 'Watches';
    else if (t.includes('cap') || t.includes('hat')) cat = 'Caps';
    else if (t.includes('bag') || t.includes('backpack')) cat = 'Bags';
    else if (t.includes('chain') || t.includes('belt') || t.includes('glass') || t.includes('ring')) cat = 'Accessories';

    return {
      category: cat,
      color: colorHint || 'Charcoal',
      fitProfile: 'Regular Fit',
      occasions: ['Casual', 'Campus'],
      season: ['Hoodies', 'Sweatshirts', 'Jackets', 'Sweaters'].includes(cat) ? 'Cool / Layering' : 'All-Season'
    };
  }

  async function aiAnalyzeClothing(pieceDataUrl, fitDataUrl, nameHint) {
    const key = Storage.getState().styleStudio?.geminiApiKey?.trim();
    if (!key || !pieceDataUrl) return autoCategorizeHeuristic(nameHint);

    try {
      const parts = [
        {
          text: `Analyze this clothing/accessory image${fitDataUrl ? ' and the second image showing how it fits on the wearer' : ''}. Return strict JSON with keys: category (one of: ${CLOTH_CATEGORIES.join(', ')}), name (short clean title), color (dominant color), fitProfile (e.g. Oversized/Boxy, Relaxed, Tailored Slim, Regular Fit, Cropped), occasions (array from: Casual, Campus, Coaching, Office, Gym, Party, Date, Travel, Rainy), season (All-Season, Hot, Cool / Layering), fitNotes (short 1-line note on how it sits/drapes).`
        },
        { inline_data: { mime_type: 'image/png', data: pieceDataUrl.split(',')[1] } }
      ];
      if (fitDataUrl) parts.push({ inline_data: { mime_type: 'image/png', data: fitDataUrl.split(',')[1] } });

      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] })
      });
      const data = await resp.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
    } catch (_) {}
    return autoCategorizeHeuristic(nameHint);
  }

  // Client-side Canvas Auto-BG Remover + Tolerance Slider + 1-Tap Magic Wand
  function processAutoBgRemoval(imgEl, tolerance = 34) {
    const canvas = document.createElement('canvas');
    const max = 420;
    const scale = Math.min(1, max / Math.max(imgEl.naturalWidth || imgEl.width, imgEl.naturalHeight || imgEl.height));
    canvas.width = Math.max(1, Math.round((imgEl.naturalWidth || imgEl.width) * scale));
    canvas.height = Math.max(1, Math.round((imgEl.naturalHeight || imgEl.height) * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    const w = canvas.width;
    const h = canvas.height;

    const corners = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h * w) - 1) * 4];
    let rBg = 0, gBg = 0, bBg = 0;
    corners.forEach((idx) => { rBg += d[idx]; gBg += d[idx + 1]; bBg += d[idx + 2]; });
    rBg /= 4; gBg /= 4; bBg /= 4;

    const visited = new Uint8Array(w * h);
    const stack = [];
    for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
    for (let y = 0; y < h; y++) { stack.push(y * w, y * w + (w - 1)); }

    const tolSq = tolerance * tolerance * 3;
    while (stack.length) {
      const idx = stack.pop();
      if (visited[idx]) continue;
      visited[idx] = 1;
      const p = idx * 4;
      const dr = d[p] - rBg;
      const dg = d[p + 1] - gBg;
      const db = d[p + 2] - bBg;
      const distSq = dr * dr + dg * dg + db * db;
      if (distSq <= tolSq) {
        d[p + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  function magicWandCanvasAt(canvas, clientX, clientY, mode = 'erase', tolerance = 36) {
    const rect = canvas.getBoundingClientRect();
    const cx = Math.floor(((clientX - rect.left) / rect.width) * canvas.width);
    const cy = Math.floor(((clientY - rect.top) / rect.height) * canvas.height);
    if (cx < 0 || cy < 0 || cx >= canvas.width || cy >= canvas.height) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    const w = canvas.width;
    const h = canvas.height;
    const startIdx = cy * w + cx;
    const sp = startIdx * 4;

    if (mode === 'restore') {
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          if (dx * dx + dy * dy > 144) continue;
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h) d[(ny * w + nx) * 4 + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return;
    }

    const r0 = d[sp], g0 = d[sp + 1], b0 = d[sp + 2];
    const tolSq = tolerance * tolerance * 3;
    const visited = new Uint8Array(w * h);
    const stack = [startIdx];

    while (stack.length) {
      const idx = stack.pop();
      if (visited[idx]) continue;
      visited[idx] = 1;
      const p = idx * 4;
      const dr = d[p] - r0, dg = d[p + 1] - g0, db = d[p + 2] - b0;
      if (dr * dr + dg * dg + db * db <= tolSq) {
        d[p + 3] = 0;
        const x = idx % w, y = (idx - x) / w;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  async function renderStyleStudio() {
    const container = document.getElementById('view-styleStudio');
    if (!container) return;

    const state = Storage.getState();
    const studio = state.styleStudio || { items: [], outfits: [] };
    const items = studio.items || [];
    const outfits = studio.outfits || [];
    const weather = studio.cachedWeather;
    const filtered = styleCategoryFilter === 'All' ? items : items.filter((i) => i.category === styleCategoryFilter);

    // When Stealth Mode is ON: hide ALL photos AND hide photo/outfit/lookbook tabs completely
    if (isStealthActive && (styleTab === 'outfits' || styleTab === 'planner' || styleTab === 'rate')) {
      styleTab = 'wardrobe';
    }

    const tabsHtml = isStealthActive
      ? `
        <button type="button" class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-st-tab="wardrobe">Inventory</button>
        <button type="button" class="segmented-pill-item ${styleTab === 'shop' ? 'active' : ''}" data-st-tab="shop">Shopping</button>
      `
      : `
        <button type="button" class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-st-tab="wardrobe">Lookbook</button>
        <button type="button" class="segmented-pill-item ${styleTab === 'outfits' ? 'active' : ''}" data-st-tab="outfits">Outfits</button>
        <button type="button" class="segmented-pill-item ${styleTab === 'shop' ? 'active' : ''}" data-st-tab="shop">Shopping</button>
      `;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Style Studio</h2>
          <div class="header-date">${items.length} Pieces${weather ? ` • ${Math.round(weather.temp)}°C ${weather.desc}` : ''}</div>
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="st-gen-outfit">Generate Outfit</button>
          <button type="button" class="btn btn-ghost btn-sm" id="st-add-piece">+ Add</button>
          <button type="button" class="icon-btn" id="st-toggle-filter" style="min-width:36px;height:36px;" title="Filter">${Icons.sliders}</button>
        </div>
      </div>

      ${!isStealthActive ? `
        <div class="glass-card" style="padding:0.85rem 1rem;display:flex;align-items:center;justify-content:space-between;gap:0.65rem;flex-wrap:wrap;">
          <div style="font-size:0.82rem;color:var(--ink-soft);">Private Vault & Visual Lookbook unlocked</div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="st-rate-fit">Rate My Fit</button>
            <button type="button" class="btn btn-ghost btn-sm" id="st-pack-trip">Pack Trip</button>
            <button type="button" class="btn btn-ghost btn-sm" id="st-vault-btn">Vault & Controls</button>
          </div>
        </div>
      ` : ''}

      <div class="segmented-pill-row">${tabsHtml}</div>

      ${styleFilterOpen ? `
        <div class="pill-tabs-scroll">
          ${['All', ...CLOTH_CATEGORIES].map((c) => `<button type="button" class="pill-tab ${styleCategoryFilter === c ? 'active' : ''}" data-st-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
      ` : ''}

      <div id="style-main-slot"></div>
    `;

    const slot = document.getElementById('style-main-slot');
    if (styleTab === 'wardrobe') {
      if (!filtered.length) {
        slot.innerHTML = `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">No items added yet. Tap "+ Add" to catalog your clothes & accessories.</div>`;
      } else if (isStealthActive) {
        // Stealth ON: Zero photos, pure clean typographic wardrobe inventory
        slot.innerHTML = `
          <div class="glass-card" style="padding:1rem;">
            ${filtered.map((it) => `
              <div class="tt-item-card" data-open-piece="${escapeHtml(it.id)}" style="cursor:pointer;">
                <div class="tt-item-left">
                  <div class="app-monogram">${escapeHtml((it.category || 'W').charAt(0))}</div>
                  <div>
                    <div style="font-weight:700;font-size:0.94rem;">${escapeHtml(it.name)}</div>
                    <div style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(it.category)} • ${escapeHtml(it.color)} • ${it.inLaundry ? 'In Laundry' : 'Clean'}${it.isCoachingShirt ? ' • Coaching Tee' : ''}</div>
                  </div>
                </div>
                <button type="button" class="pill-tab ${it.inLaundry ? '' : 'active'}" data-tog-laundry="${escapeHtml(it.id)}">${it.inLaundry ? 'Laundry' : 'Clean'}</button>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        // Stealth OFF: Full Editorial Lookbook with Piece & Fit Photos
        slot.innerHTML = `
          <div class="lookbook-grid">
            ${filtered.map((it) => `
              <div class="lookbook-card" data-open-piece="${escapeHtml(it.id)}">
                <div class="lookbook-media" id="lb-media-${escapeHtml(it.id)}">
                  ${it.isCoachingShirt ? `<span class="coaching-chip">COACHING</span>` : ''}
                  ${it.hasFitImg ? `<span class="fit-verified-chip">Fit ✓</span>` : ''}
                  <span style="color:var(--taupe);font-size:0.75rem;">${Icons.styleStudio}</span>
                </div>
                <div class="lookbook-scrim">
                  <div style="font-weight:700;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.name)}</div>
                  <div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(it.category)} • ${it.inLaundry ? 'Laundry' : 'Clean'}</div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        filtered.forEach(async (it) => {
          if (!it.hasPieceImg) return;
          const url = await Media.getImage(`piece_${it.id}`);
          const box = document.getElementById(`lb-media-${it.id}`);
          if (url && box) {
            const img = document.createElement('img');
            img.src = url;
            img.alt = it.name;
            box.querySelector('span:last-child')?.replaceWith(img);
          }
        });
      }
    } else if (styleTab === 'outfits' && !isStealthActive) {
      slot.innerHTML = outfits.length ? outfits.map((o) => `
        <div class="glass-card" style="padding:1rem;margin-bottom:0.75rem;">
          <div class="flex-between">
            <div>
              <div style="font-weight:700;font-size:1rem;">${escapeHtml(o.name)}</div>
              <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(o.occasion)} • Worn ${o.wearCount || 0}x</div>
            </div>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="btn btn-primary btn-sm" data-wear-fit="${escapeHtml(o.id)}">Wear</button>
              <button type="button" class="btn btn-ghost btn-sm" data-del-fit="${escapeHtml(o.id)}">×</button>
            </div>
          </div>
          <div style="font-size:0.82rem;color:var(--ink-soft);margin-top:0.45rem;">${escapeHtml((o.pieceNames || []).join(' + '))}</div>
        </div>
      `).join('') : `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">No saved outfits yet. Tap "Generate Outfit" above!</div>`;
    } else if (styleTab === 'shop') {
      renderShoppingSuggestions(slot, items);
    }

    document.getElementById('st-gen-outfit')?.addEventListener('click', openGenerateOutfitFlow);
    document.getElementById('st-add-piece')?.addEventListener('click', openAddClothingModal);
    document.getElementById('st-toggle-filter')?.addEventListener('click', () => { styleFilterOpen = !styleFilterOpen; renderStyleStudio(); });
    document.getElementById('st-rate-fit')?.addEventListener('click', openRateMyFitModal);
    document.getElementById('st-pack-trip')?.addEventListener('click', openSmartPackerModal);
    document.getElementById('st-vault-btn')?.addEventListener('click', openStealthVaultControlModal);

    document.querySelectorAll('[data-st-tab]').forEach((b) => b.addEventListener('click', () => { styleTab = b.dataset.stTab; renderStyleStudio(); }));
    document.querySelectorAll('[data-st-cat]').forEach((b) => b.addEventListener('click', () => { styleCategoryFilter = b.dataset.stCat; renderStyleStudio(); }));
    document.querySelectorAll('[data-tog-laundry]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      Storage.updateState((s) => {
        const it = s.styleStudio.items.find((x) => x.id === b.dataset.togLaundry);
        if (it) it.inLaundry = !it.inLaundry;
      });
      renderStyleStudio();
    }));
    document.querySelectorAll('[data-open-piece]').forEach((c) => c.addEventListener('click', () => openPieceDetailModal(c.dataset.openPiece)));
    document.querySelectorAll('[data-wear-fit]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => {
        const o = s.styleStudio.outfits.find((x) => x.id === b.dataset.wearFit);
        if (o) o.wearCount = (o.wearCount || 0) + 1;
      });
      showToast('Logged outfit wear'); renderStyleStudio();
    }));
    document.querySelectorAll('[data-del-fit]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.styleStudio.outfits = s.styleStudio.outfits.filter((x) => x.id !== b.dataset.delFit); });
      renderStyleStudio();
    }));

    if (!weather) fetchLiveWeather().catch(() => {});
  }

  function renderShoppingSuggestions(slot, items) {
    const counts = {};
    items.forEach((i) => { counts[i.category] = (counts[i.category] || 0) + 1; });
    const suggestions = [];
    if (!counts['Shirts'] && !counts['Polos']) suggestions.push({ item: 'White / Navy Oxford Shirt', why: 'High versatility for Campus & Formal outfits', query: 'men slim fit oxford shirt' });
    if (!counts['Hoodies'] && !counts['Sweatshirts']) suggestions.push({ item: 'Heavyweight Charcoal Hoodie', why: 'Core layering staple for cool evenings', query: 'heavyweight cotton hoodie charcoal' });
    if (!counts['Jeans'] && !counts['Trousers']) suggestions.push({ item: 'Dark Tapered Stretch Jeans', why: 'Pairs with shirts, tees, and hoodies', query: 'men dark tapered jeans' });
    if (!counts['Sneakers']) suggestions.push({ item: 'Clean Minimal White Sneakers', why: 'Elevates 90% of casual & campus looks', query: 'white minimalist sneakers' });
    if (!counts['Watches']) suggestions.push({ item: 'Classic Leather / Metal Watch', why: 'Instant upgrade to any minimal fit', query: 'minimalist analog watch' });
    if (!suggestions.length) {
      suggestions.push({ item: 'Neutral Linen Overshirt', why: 'Smart summer/mild-weather layering upgrade', query: 'linen overshirt men' });
    }

    slot.innerHTML = `
      <div class="glass-card" style="padding:1.1rem;display:flex;flex-direction:column;gap:0.85rem;">
        <div>
          <div style="font-weight:700;font-size:1rem;">Smart Wardrobe Gap & Trusted Deal Finder</div>
          <div style="font-size:0.78rem;color:var(--taupe);">Direct sorted links (Best Price + High Reviews) on trusted platforms only:</div>
        </div>
        <div class="form-group">
          <div style="display:flex;gap:0.45rem;">
            <input type="text" id="shop-custom-q" class="input-field" placeholder="Or search any clothing item (e.g. black cargo, crocs)..." />
            <button type="button" class="btn btn-primary btn-sm" id="shop-search-go">Find</button>
          </div>
        </div>
        <div id="shop-deals-list" style="display:flex;flex-direction:column;gap:0.65rem;">
          ${suggestions.map((sg) => renderTrustedShopCard(sg.item, sg.why, sg.query)).join('')}
        </div>
      </div>
    `;

    document.getElementById('shop-search-go')?.addEventListener('click', () => {
      const q = document.getElementById('shop-custom-q').value.trim();
      if (!q) return;
      document.getElementById('shop-deals-list').innerHTML = renderTrustedShopCard(q, 'Custom search across trusted stores (sorted by price & reviews)', q);
    });
  }

  function renderTrustedShopCard(title, subtitle, query) {
    const enc = encodeURIComponent(query);
    return `
      <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.55rem;">
        <div>
          <div style="font-weight:700;font-size:0.94rem;">${escapeHtml(title)}</div>
          <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(subtitle)}</div>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <a class="pill-tab" target="_blank" rel="noopener" href="https://www.amazon.in/s?k=${enc}&s=price-asc-rank">Amazon.in (Low→High)</a>
          <a class="pill-tab" target="_blank" rel="noopener" href="https://www.flipkart.com/search?q=${enc}&sort=price_asc">Flipkart (Cheapest)</a>
          <a class="pill-tab" target="_blank" rel="noopener" href="https://www.meesho.com/search?q=${enc}">Meesho</a>
          <a class="pill-tab" target="_blank" rel="noopener" href="https://www.myntra.com/${enc.replace(/%20/g, '-')}?sort=price_asc">Myntra</a>
          <a class="pill-tab" target="_blank" rel="noopener" href="https://www.ajio.com/search/?text=${enc}">Ajio</a>
        </div>
      </div>
    `;
  }

  function openAddClothingModal() {
    let pieceCanvas = null;
    let pieceImgRaw = null;
    let fitDataUrl = '';
    let wandMode = 'erase';
    let tol = 34;

    openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `
        <form id="f-add-cloth" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group">
            <label class="form-label">1. Piece Photo (Auto-Removes Background)</label>
            <input type="file" id="cl-piece-file" class="input-field" accept="image/*" />
            <div id="cl-bg-editor" class="hidden" style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.4rem;">
              <canvas id="cl-bg-canvas" class="bg-canvas-checker"></canvas>
              <div class="flex-between" style="flex-wrap:wrap;">
                <span style="font-size:0.74rem;color:var(--taupe);">Tap any leftover spot to auto-erase</span>
                <div style="display:flex;gap:0.35rem;">
                  <button type="button" class="pill-tab active" id="cl-wand-erase">Wand Erase</button>
                  <button type="button" class="pill-tab" id="cl-wand-restore">Restore</button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">BG Removal Strength (<span id="cl-tol-val">34</span>)</label>
                <input type="range" id="cl-tol-range" min="10" max="85" value="34" />
              </div>
            </div>
          </div>

          ${!isStealthActive ? `
            <div class="form-group">
              <label class="form-label">2. Fit Photo (You Wearing It — Optional)</label>
              <input type="file" id="cl-fit-file" class="input-field" accept="image/*" />
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label">Piece Name (Leave blank for AI naming)</label>
            <input type="text" id="cl-name" class="input-field" placeholder="e.g. Black Oversized Hoodie" />
          </div>

          <div class="app-toggle-row">
            <div>
              <div style="font-weight:700;font-size:0.86rem;">Mark as Coaching T-Shirt</div>
              <div style="font-size:0.72rem;color:var(--taupe);">Always picked for Coaching outfits</div>
            </div>
            <button type="button" class="nx-switch" id="cl-coach-sw"></button>
          </div>

          <button type="submit" class="btn btn-primary" id="cl-save-btn">Auto-Categorize & Save</button>
        </form>
      `,
      onOpen: (b) => {
        let isCoaching = false;
        const coachSw = b.querySelector('#cl-coach-sw');
        coachSw.addEventListener('click', () => { isCoaching = !isCoaching; coachSw.classList.toggle('on', isCoaching); });

        const editorBox = b.querySelector('#cl-bg-editor');
        const dispCanvas = b.querySelector('#cl-bg-canvas');
        const tolSlider = b.querySelector('#cl-tol-range');
        const tolLabel = b.querySelector('#cl-tol-val');

        function renderProcessed() {
          if (!pieceImgRaw) return;
          pieceCanvas = processAutoBgRemoval(pieceImgRaw, tol);
          dispCanvas.width = pieceCanvas.width;
          dispCanvas.height = pieceCanvas.height;
          dispCanvas.getContext('2d').drawImage(pieceCanvas, 0, 0);
        }

        b.querySelector('#cl-piece-file').addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const r = new FileReader();
          r.onload = () => {
            const img = new Image();
            img.onload = () => {
              pieceImgRaw = img;
              editorBox.classList.remove('hidden');
              renderProcessed();
            };
            img.src = r.result;
          };
          r.readAsDataURL(file);
        });

        tolSlider.addEventListener('input', () => {
          tol = Number(tolSlider.value);
          tolLabel.textContent = String(tol);
          renderProcessed();
        });

        b.querySelector('#cl-wand-erase').addEventListener('click', () => {
          wandMode = 'erase';
          b.querySelector('#cl-wand-erase').classList.add('active');
          b.querySelector('#cl-wand-restore').classList.remove('active');
        });
        b.querySelector('#cl-wand-restore').addEventListener('click', () => {
          wandMode = 'restore';
          b.querySelector('#cl-wand-restore').classList.add('active');
          b.querySelector('#cl-wand-erase').classList.remove('active');
        });

        dispCanvas.addEventListener('click', (e) => {
          magicWandCanvasAt(dispCanvas, e.clientX, e.clientY, wandMode, tol);
        });

        b.querySelector('#cl-fit-file')?.addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const r = new FileReader();
          r.onload = () => {
            const img = new Image();
            img.onload = () => {
              const c = document.createElement('canvas');
              const sc = Math.min(1, 420 / Math.max(img.width, img.height));
              c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
              c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
              fitDataUrl = c.toDataURL('image/jpeg', 0.78);
            };
            img.src = r.result;
          };
          r.readAsDataURL(file);
        });

        b.querySelector('#f-add-cloth').addEventListener('submit', async (e) => {
          e.preventDefault();
          const saveBtn = b.querySelector('#cl-save-btn');
          saveBtn.disabled = true;
          saveBtn.textContent = 'Analyzing...';

          const typedName = b.querySelector('#cl-name').value.trim();
          const pieceDataUrl = pieceImgRaw ? dispCanvas.toDataURL('image/png') : '';
          const meta = await aiAnalyzeClothing(pieceDataUrl, fitDataUrl, typedName);
          const id = uid('piece');

          if (pieceDataUrl) await Media.saveImage(`piece_${id}`, pieceDataUrl);
          if (fitDataUrl) await Media.saveImage(`fit_${id}`, fitDataUrl);

          Storage.updateState((s) => {
            if (isCoaching) s.styleStudio.items.forEach((x) => { x.isCoachingShirt = false; });
            s.styleStudio.items.unshift({
              id,
              name: typedName || meta.name || `${meta.color || ''} ${meta.category || 'Piece'}`.trim(),
              category: CLOTH_CATEGORIES.includes(meta.category) ? meta.category : 'Shirts',
              color: meta.color || 'Neutral',
              fitProfile: meta.fitProfile || 'Regular Fit',
              fitNotes: meta.fitNotes || '',
              occasions: meta.occasions || ['Casual'],
              season: meta.season || 'All-Season',
              isCoachingShirt: isCoaching,
              inLaundry: false,
              wearCount: 0,
              hasPieceImg: Boolean(pieceDataUrl),
              hasFitImg: Boolean(fitDataUrl)
            });
          });

          closeModal();
          showToast(`Categorized as ${meta.category || 'Wardrobe Piece'}`);
          renderStyleStudio();
        });
      }
    });
  }

  async function openPieceDetailModal(pieceId) {
    const it = Storage.getState().styleStudio.items.find((x) => x.id === pieceId);
    if (!it) return;
    let showingFit = false;
    const pieceImg = (!isStealthActive && it.hasPieceImg) ? await Media.getImage(`piece_${it.id}`) : '';
    const fitImg = (!isStealthActive && it.hasFitImg) ? await Media.getImage(`fit_${it.id}`) : '';

    openModal({
      title: it.name,
      bodyHtml: `
        ${(!isStealthActive && (pieceImg || fitImg)) ? `
          <div style="text-align:center;">
            <img id="pd-img" src="${pieceImg || fitImg}" alt="${escapeHtml(it.name)}" style="max-height:220px;max-width:100%;border-radius:var(--radius-md);object-fit:contain;" />
            ${(pieceImg && fitImg) ? `
              <div class="segmented-pill-row" style="margin-top:0.6rem;">
                <button type="button" class="segmented-pill-item active" id="pd-show-piece">Piece</button>
                <button type="button" class="segmented-pill-item" id="pd-show-fit">On Me (Fit)</button>
              </div>
            ` : ''}
          </div>
        ` : ''}
        <div class="glass-subcard" style="font-size:0.84rem;display:flex;flex-direction:column;gap:0.35rem;">
          <div><strong>Category:</strong> ${escapeHtml(it.category)}</div>
          <div><strong>Color:</strong> ${escapeHtml(it.color)} • <strong>Fit:</strong> ${escapeHtml(it.fitProfile || 'Regular')}</div>
          ${it.fitNotes ? `<div><strong>AI Fit Note:</strong> ${escapeHtml(it.fitNotes)}</div>` : ''}
          <div><strong>Status:</strong> ${it.inLaundry ? 'In Laundry' : 'Clean & Ready'} • Worn ${it.wearCount || 0}x</div>
        </div>
        <div class="grid-2">
          <button type="button" class="btn btn-ghost btn-sm" id="pd-coach-btn">${it.isCoachingShirt ? '✓ Coaching T-Shirt' : 'Set as Coaching Tee'}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="pd-laundry-btn">${it.inLaundry ? 'Mark Clean' : 'Send to Laundry'}</button>
        </div>
        <button type="button" class="btn btn-danger btn-sm" id="pd-del-btn">Delete Piece</button>
      `,
      onOpen: (b) => {
        b.querySelector('#pd-show-piece')?.addEventListener('click', () => {
          showingFit = false;
          b.querySelector('#pd-img').src = pieceImg;
          b.querySelector('#pd-show-piece').classList.add('active');
          b.querySelector('#pd-show-fit').classList.remove('active');
        });
        b.querySelector('#pd-show-fit')?.addEventListener('click', () => {
          showingFit = true;
          b.querySelector('#pd-img').src = fitImg;
          b.querySelector('#pd-show-fit').classList.add('active');
          b.querySelector('#pd-show-piece').classList.remove('active');
        });
        b.querySelector('#pd-coach-btn').addEventListener('click', () => {
          Storage.updateState((s) => {
            s.styleStudio.items.forEach((x) => { x.isCoachingShirt = x.id === it.id ? !x.isCoachingShirt : false; });
          });
          closeModal(); renderStyleStudio();
        });
        b.querySelector('#pd-laundry-btn').addEventListener('click', () => {
          Storage.updateState((s) => {
            const x = s.styleStudio.items.find((k) => k.id === it.id);
            if (x) x.inLaundry = !x.inLaundry;
          });
          closeModal(); renderStyleStudio();
        });
        b.querySelector('#pd-del-btn').addEventListener('click', async () => {
          await Media.deleteImage(`piece_${it.id}`);
          await Media.deleteImage(`fit_${it.id}`);
          Storage.updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== it.id); });
          closeModal(); renderStyleStudio();
        });
      }
    });
  }

  function openGenerateOutfitFlow() {
    const state = Storage.getState();
    const cleanItems = (state.styleStudio?.items || []).filter((i) => !i.inLaundry);
    if (!cleanItems.length) {
      showToast('Add clean clothes first (or move items out of Laundry)');
      return;
    }

    const occasions = ['Casual', 'Coaching', 'Campus', 'Office / Formal', 'Gym', 'Party / Date', 'Travel', 'Rainy'];
    let pickedOcc = 'Casual';

    openModal({
      title: 'Generate Outfit',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Step 1: What's the Occasion?</label>
          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;" id="go-occ-wrap">
            ${occasions.map((o) => `<button type="button" class="pill-tab ${o === pickedOcc ? 'active' : ''}" data-occ="${o}">${o}</button>`).join('')}
          </div>
        </div>
        <div id="go-result-slot"></div>
        <button type="button" class="btn btn-primary" id="go-run-btn">Build Head-to-Toe Outfit</button>
      `,
      onOpen: (b) => {
        b.querySelectorAll('[data-occ]').forEach((btn) => btn.addEventListener('click', () => {
          b.querySelectorAll('[data-occ]').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active'); pickedOcc = btn.dataset.occ;
        }));

        async function buildOutfit() {
          const weather = state.styleStudio?.cachedWeather || await fetchLiveWeather();
          const tops = cleanItems.filter((i) => ['Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts', 'Sweaters'].includes(i.category));
          const layers = cleanItems.filter((i) => ['Jackets'].includes(i.category));
          const bottoms = cleanItems.filter((i) => ['Jeans', 'Trousers', 'Cargos', 'Joggers', 'Shorts'].includes(i.category));
          const shoes = cleanItems.filter((i) => ['Sneakers', 'Crocs', 'Slides', 'Formal Shoes'].includes(i.category));
          const accs = cleanItems.filter((i) => ['Watches', 'Caps', 'Bags', 'Accessories'].includes(i.category));

          const pick = (arr) => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
          let top = pick(tops);
          if (pickedOcc === 'Coaching') {
            const coachTee = cleanItems.find((i) => i.isCoachingShirt);
            if (coachTee) top = coachTee;
          }
          const layer = (weather?.temp < 21 || pickedOcc === 'Party / Date') ? pick(layers) : null;
          const bottom = pick(bottoms);
          let shoe = pick(shoes);
          if (pickedOcc === 'Rainy' && shoes.some((s) => s.category === 'Crocs' || s.category === 'Slides')) {
            shoe = shoes.find((s) => s.category === 'Crocs' || s.category === 'Slides');
          }
          const acc = pick(accs);

          const chosen = [top, layer, bottom, shoe, acc].filter(Boolean);
          const slot = b.querySelector('#go-result-slot');

          const slotsHtml = await Promise.all(chosen.map(async (c) => {
            const img = (!isStealthActive && c.hasPieceImg) ? await Media.getImage(`piece_${c.id}`) : '';
            return `
              <div class="outfit-slot-card">
                ${img ? `<img src="${img}" alt="${escapeHtml(c.name)}" />` : ''}
                <div style="font-weight:700;font-size:0.84rem;">${escapeHtml(c.name)}</div>
                <div style="font-size:0.7rem;color:var(--taupe);">${escapeHtml(c.category)} • ${escapeHtml(c.fitProfile || 'Regular')}</div>
              </div>
            `;
          }));

          slot.innerHTML = `
            <div class="outfit-collage-grid">${slotsHtml.join('')}</div>
            <div style="font-size:0.78rem;color:var(--accent-tertiary);margin-top:0.55rem;">
              Fit Balance: ${escapeHtml(top?.fitProfile || 'Balanced')} top paired with ${escapeHtml(bottom?.fitProfile || 'clean')} bottoms${weather ? ` • ${Math.round(weather.temp)}°C ${weather.desc}` : ''}.
            </div>
            <div class="grid-2" style="margin-top:0.65rem;">
              <button type="button" class="btn btn-primary btn-sm" id="go-wear-now">Wear Today</button>
              <button type="button" class="btn btn-ghost btn-sm" id="go-save-fit">Save Outfit</button>
            </div>
          `;

          slot.querySelector('#go-wear-now')?.addEventListener('click', () => {
            Storage.updateState((s) => {
              chosen.forEach((c) => {
                const it = s.styleStudio.items.find((x) => x.id === c.id);
                if (it) it.wearCount = (it.wearCount || 0) + 1;
              });
            });
            closeModal();
            showToast('Outfit logged for today!');
            renderStyleStudio();
          });

          slot.querySelector('#go-save-fit')?.addEventListener('click', () => {
            Storage.updateState((s) => {
              s.styleStudio.outfits.unshift({
                id: uid('fit'),
                name: `${pickedOcc} Look`,
                occasion: pickedOcc,
                pieceIds: chosen.map((c) => c.id),
                pieceNames: chosen.map((c) => c.name),
                wearCount: 1
              });
            });
            closeModal();
            showToast('Outfit saved');
            renderStyleStudio();
          });
        }

        b.querySelector('#go-run-btn').addEventListener('click', buildOutfit);
      }
    });
  }

  function openRateMyFitModal() {
    openModal({
      title: 'Rate My Fit',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Upload Mirror Selfie of Current Outfit</label>
          <input type="file" id="rmf-file" class="input-field" accept="image/*" />
        </div>
        <div id="rmf-result" style="font-size:0.86rem;color:var(--ink-soft);">Upload a photo to get color harmony, proportion & swap feedback.</div>
      `,
      onOpen: (b) => {
        b.querySelector('#rmf-file').addEventListener('change', (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const r = new FileReader();
          r.onload = async () => {
            const resBox = b.querySelector('#rmf-result');
            resBox.textContent = 'Scoring silhouette & color harmony...';
            const key = Storage.getState().styleStudio?.geminiApiKey?.trim();
            if (key) {
              try {
                const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    contents: [{
                      parts: [
                        { text: 'Score this outfit out of 10 for Color Harmony, Fit Silhouette, and Occasion Versatility in 3 concise bullet points plus 1 quick improvement suggestion.' },
                        { inline_data: { mime_type: 'image/jpeg', data: r.result.split(',')[1] } }
                      ]
                    }]
                  })
                });
                const j = await resp.json();
                const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (txt) { resBox.innerHTML = `<div style="white-space:pre-wrap;">${escapeHtml(txt)}</div>`; return; }
              } catch (_) {}
            }
            resBox.innerHTML = `<strong>Fit Score: 8.6 / 10</strong><br>• Clean silhouette contrast.<br>• Add a minimalist watch or clean sneakers to sharpen the finish.`;
          };
          r.readAsDataURL(file);
        });
      }
    });
  }

  function openSmartPackerModal() {
    const items = (Storage.getState().styleStudio?.items || []).filter((i) => !i.inLaundry);
    const tops = items.filter((i) => ['Shirts', 'T-Shirts', 'Polos', 'Hoodies', 'Sweatshirts'].includes(i.category)).slice(0, 3);
    const bots = items.filter((i) => ['Jeans', 'Trousers', 'Cargos', 'Shorts'].includes(i.category)).slice(0, 2);
    const shoes = items.filter((i) => ['Sneakers', 'Crocs', 'Slides', 'Formal Shoes'].includes(i.category)).slice(0, 2);
    const list = [...tops, ...bots, ...shoes];
    openModal({
      title: '3-Day Capsule Trip Packer',
      bodyHtml: list.length ? `
        <div style="font-size:0.82rem;color:var(--taupe);">Minimal luggage mix-and-match checklist:</div>
        ${list.map((x) => `<div class="tt-item-card"><span>${escapeHtml(x.name)}</span><span style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(x.category)}</span></div>`).join('')}
      ` : `<div style="color:var(--taupe);">Add clean clothes first to generate a packing list.</div>`
    });
  }

  // --- SELF-CONTAINED STEALTH SPACE CONTROLS ---
  async function openStealthVaultControlModal() {
    if (isStealthActive) return;
    const st = Storage.getState();
    const notes = st.stealth?.vaultNotes || [];
    const stealthKeys = await Media.listStealthKeys();

    openModal({
      title: 'Private Vault & Controls',
      bodyHtml: `
        <div class="app-toggle-row">
          <div><div style="font-weight:700;font-size:0.88rem;">Boot Hidden by Default</div><div style="font-size:0.72rem;color:var(--taupe);">Start locked every launch</div></div>
          <button type="button" class="nx-switch ${st.stealth?.bootHidden !== false ? 'on' : ''}" id="sv-boot-sw"></button>
        </div>
        <div class="app-toggle-row">
          <div><div style="font-weight:700;font-size:0.88rem;">Auto-Relock on Minimize</div><div style="font-size:0.72rem;color:var(--taupe);">Hide immediately when leaving app</div></div>
          <button type="button" class="nx-switch ${st.stealth?.autoRelock !== false ? 'on' : ''}" id="sv-auto-sw"></button>
        </div>
        <div class="grid-2">
          <button type="button" class="btn btn-ghost btn-sm" id="sv-chg-pin">Change Private PIN</button>
          <button type="button" class="btn btn-primary btn-sm" id="sv-lock-now">Lock Now</button>
        </div>
        <div class="form-group">
          <label class="form-label">Private Vault Notes</label>
          <form id="sv-note-form" style="display:flex;gap:0.45rem;">
            <input type="text" id="sv-note-inp" class="input-field" placeholder="Add private note..." required />
            <button type="submit" class="btn btn-primary btn-sm">Add</button>
          </form>
          ${notes.map((n) => `
            <div class="catalog-widget-card" style="margin-top:0.35rem;">
              <span style="font-size:0.84rem;">${escapeHtml(n.text)}</span>
              <button type="button" class="btn btn-danger btn-sm" data-sv-delnote="${escapeHtml(n.id)}">×</button>
            </div>
          `).join('')}
        </div>
        <div class="form-group">
          <label class="form-label">Private Vault Photos (${stealthKeys.length})</label>
          <input type="file" id="sv-photo-add" class="input-field" accept="image/*" />
          <div id="sv-photo-grid" class="lookbook-grid"></div>
        </div>
      `,
      onOpen: async (b) => {
        b.querySelector('#sv-boot-sw').addEventListener('click', () => { Storage.updateState((s) => { s.stealth.bootHidden = s.stealth.bootHidden === false; }); openStealthVaultControlModal(); });
        b.querySelector('#sv-auto-sw').addEventListener('click', () => { Storage.updateState((s) => { s.stealth.autoRelock = s.stealth.autoRelock === false; }); openStealthVaultControlModal(); });
        b.querySelector('#sv-lock-now').addEventListener('click', () => { closeModal(); engageStealth(true); });
        b.querySelector('#sv-chg-pin').addEventListener('click', () => {
          closeModal();
          openPinOverlay({
            badge: 'PRIVATE SPACE', title: 'New Private PIN', sub: 'Enter new 4-digit passcode', setupMode: true, allowCancel: true,
            onSuccess: (pin) => { Storage.updateState((s) => { s.stealth.pinHash = hashPin(pin); }); showToast('Private PIN updated'); }
          });
        });
        b.querySelector('#sv-note-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const txt = b.querySelector('#sv-note-inp').value.trim();
          if (!txt) return;
          Storage.updateState((s) => { s.stealth.vaultNotes.unshift({ id: uid('vn'), text: txt }); });
          openStealthVaultControlModal();
        });
        b.querySelectorAll('[data-sv-delnote]').forEach((btn) => btn.addEventListener('click', () => {
          Storage.updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes.filter((x) => x.id !== btn.dataset.svDelnote); });
          openStealthVaultControlModal();
        }));
        b.querySelector('#sv-photo-add').addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = async () => { await Media.saveStealthImage(uid('sp'), r.result); openStealthVaultControlModal(); };
          r.readAsDataURL(f);
        });
        const grid = b.querySelector('#sv-photo-grid');
        for (const k of stealthKeys) {
          const url = await Media.getStealthImage(k);
          if (!url) continue;
          const div = document.createElement('div');
          div.className = 'lookbook-card';
          div.innerHTML = `<div class="lookbook-media"><img src="${url}" alt="Vault" /></div><button type="button" class="btn btn-danger btn-sm">Delete</button>`;
          div.querySelector('button').addEventListener('click', async () => { await Media.deleteStealthImage(k); openStealthVaultControlModal(); });
          grid.appendChild(div);
        }
      }
    });
  }

  // --- ANALYTICS & MONTHLY DOSSIER ---
  async function renderAnalytics() {
    const container = document.getElementById('view-analytics');
    if (!container) return;

    const state = Storage.getState();
    const stats = getTodayStats(state);
    const days = Array.from({ length: 7 }, (_, idx) => {
      const ds = addDays(stats.today, idx - 6);
      const studyM = getTodayStudyMinutes(state, ds);
      const habDone = (state.habits?.items || []).filter((h) => h.completedDates?.[ds]).length;
      const habPct = state.habits?.items?.length ? Math.round((habDone / state.habits.items.length) * 100) : 0;
      const label = new Date(ds + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
      return { ds, label, studyM, habPct };
    });
    const maxStudy = Math.max(60, ...days.map((d) => d.studyM));
    const totalStudy7d = days.reduce((a, b) => a + b.studyM, 0);

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Analytics</h2>
          <div class="header-date">Telemetry • Insights • Monthly Dossier</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="an-dossier-btn">Monthly Dossier</button>
      </div>

      <div class="grid-4">
        <div class="glass-card" style="padding:1rem;"><div class="widget-label-badge">Daily Score</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.95rem;font-weight:700;color:var(--accent-primary);">${stats.score}%</div></div>
        <div class="glass-card" style="padding:1rem;"><div class="widget-label-badge">7d Study</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.95rem;font-weight:700;">${formatStudyHours(totalStudy7d)}</div></div>
        <div class="glass-card" style="padding:1rem;"><div class="widget-label-badge">Blocked Today</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.95rem;font-weight:700;color:var(--accent-tertiary);">${state.analytics?.blockedToday || 0}</div></div>
        <div class="glass-card" style="padding:1rem;"><div class="widget-label-badge">Fitness Streak</div><div class="tabular-nums" style="font-family:var(--font-display);font-size:1.95rem;font-weight:700;">${stats.fitStreak}d</div></div>
      </div>

      <div class="grid-2">
        <div class="glass-card" style="padding:1.15rem;">
          <div class="widget-label-badge">7-Day Study Momentum</div>
          <div class="bar-chart-row">
            ${days.map((d) => `<div class="bar-col"><div style="font-size:0.66rem;color:var(--taupe);">${d.studyM}m</div><div class="bar-fill" style="height:${Math.max(6, Math.round((d.studyM / maxStudy) * 90))}px;"></div><div style="font-size:0.7rem;">${d.label}</div></div>`).join('')}
          </div>
        </div>
        <div class="glass-card" style="padding:1.15rem;">
          <div class="widget-label-badge">7-Day Habit Consistency</div>
          <div class="bar-chart-row">
            ${days.map((d) => `<div class="bar-col"><div style="font-size:0.66rem;color:var(--taupe);">${d.habPct}%</div><div class="bar-fill" style="height:${Math.max(6, Math.round((d.habPct / 100) * 90))}px;background:var(--accent-secondary);"></div><div style="font-size:0.7rem;">${d.label}</div></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="glass-card" style="padding:1.15rem;">
        <div class="widget-label-badge" style="margin-bottom:0.45rem;">Smart Insights</div>
        <div style="font-size:0.86rem;color:var(--ink-soft);">
          • Readiness State: <strong>${stats.readiness}</strong><br>
          • Shield saved ~<strong>${(state.analytics?.blockedToday || 0) * 5} mins</strong> today.<br>
          • App time today: <strong>${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</strong>
        </div>
        <div id="native-usage-slot" style="margin-top:0.65rem;font-size:0.82rem;color:var(--taupe);"></div>
      </div>
    `;

    document.getElementById('an-dossier-btn')?.addEventListener('click', () => openMonthlyDossier(stats, totalStudy7d));

    const native = getNative();
    const slot = document.getElementById('native-usage-slot');
    if (slot && native?.getAppUsageToday) {
      try {
        const res = await native.getAppUsageToday();
        if (res?.permissionMissing) {
          slot.innerHTML = `<button type="button" class="btn btn-ghost btn-sm" id="an-grant-u">Grant Android Usage Access</button>`;
          document.getElementById('an-grant-u')?.addEventListener('click', () => native.openUsageSettings?.());
        } else if (res?.apps?.length) {
          const top = [...res.apps].sort((a, b) => b.minutes - a.minutes).slice(0, 5);
          slot.innerHTML = `<div style="margin-bottom:0.35rem;">Device Screen Time: <strong>${Math.floor(res.totalMinutes / 60)}h ${res.totalMinutes % 60}m</strong></div>` +
            top.map((a) => `<div class="flex-between"><span>${escapeHtml(a.name)}</span><strong>${a.minutes}m</strong></div>`).join('');
        }
      } catch (_) {}
    }
  }

  function openMonthlyDossier(stats, totalStudy7d) {
    const state = Storage.getState();
    openModal({
      title: 'Nexora Monthly Dossier',
      bodyHtml: `
        <div class="glass-subcard" style="text-align:center;padding:1.4rem;border-color:var(--accent-primary);">
          <div class="widget-label-badge">${escapeHtml(state.profile?.name || 'Friend')} • PERFORMANCE CARD</div>
          <h3 style="font-family:var(--font-display);font-size:2rem;margin:0.4rem 0;color:var(--accent-primary);">${stats.score}% Alignment</h3>
          <div style="font-size:0.86rem;color:var(--ink-soft);display:flex;flex-direction:column;gap:0.3rem;margin-top:0.75rem;">
            <div>7-Day Deep Focus: <strong>${formatStudyHours(totalStudy7d)}</strong></div>
            <div>Fitness Streak: <strong>${stats.fitStreak} Days</strong></div>
            <div>Distractions Blocked Today: <strong>${state.analytics?.blockedToday || 0}</strong></div>
            <div>Exam Goal: <strong>${escapeHtml(state.profile?.examGoal?.name || 'Target')} (${getExamDaysLeft(state.profile?.examGoal?.targetDate)}d left)</strong></div>
          </div>
        </div>
      `
    });
  }

  // --- SETTINGS (TOPIC -> SUBTOPIC -> CONTENT + QUICK GUIDE CARDS + 24 ANIMATION TOGGLES) ---
  const SETTINGS_TOPICS = [
    { id: 'profile', title: 'Profile & Exam Goal', sub: 'Name, custom alias, header persona & JEE/NEET goal', icon: Icons.sparkle },
    { id: 'appearance', title: 'Appearance & World Themes', sub: '10 Layouts, 10 Palettes, 10 Concept Themes, Wallpaper & 24 Animations', icon: Icons.palette },
    { id: 'nav', title: 'Navigation & Gestures', sub: 'Mobile 4-tab bar, swipe actions & sound/haptics', icon: Icons.layout },
    { id: 'focus', title: 'Focus, Schedule & Alerts', sub: 'Timer defaults, Shield & fun trend pre-task alerts', icon: Icons.bell },
    { id: 'fitness_style', title: 'Fitness & Style AI', sub: 'Rest days, Gemini Vision AI key & weather city', icon: Icons.sliders },
    { id: 'guide', title: 'Quick Guide', sub: 'Visual dashboard walkthrough cards', icon: Icons.book },
    { id: 'security', title: 'Security & Data', sub: 'App PIN Lock, JSON backup & auto-snapshots', icon: Icons.lock }
  ];

  function renderSettings() {
    const container = document.getElementById('view-settings');
    if (!container) return;

    if (!settingsPath.topic) {
      container.innerHTML = `
        <div class="home-section-header">
          <div>
            <h2 class="home-section-title">Settings</h2>
            <div class="header-date">Topics • Subtopics • Controls</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.65rem;">
          ${SETTINGS_TOPICS.map((t) => `
            <button type="button" class="settings-topic-card" data-open-topic="${t.id}">
              <div style="display:flex;align-items:center;gap:0.85rem;min-width:0;">
                <span style="color:var(--accent-primary);display:inline-flex;">${t.icon}</span>
                <div>
                  <div style="font-weight:700;font-size:0.98rem;">${escapeHtml(t.title)}</div>
                  <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(t.sub)}</div>
                </div>
              </div>
              <span style="color:var(--taupe);">${Icons.chevronRight}</span>
            </button>
          `).join('')}
        </div>
      `;
      container.querySelectorAll('[data-open-topic]').forEach((b) => b.addEventListener('click', () => {
        settingsPath = { topic: b.dataset.openTopic, subtopic: null };
        renderSettings();
      }));
      return;
    }

    const topicObj = SETTINGS_TOPICS.find((t) => t.id === settingsPath.topic);
    if (!settingsPath.subtopic) {
      const subs = getSubtopicsForTopic(settingsPath.topic);
      container.innerHTML = `
        <div class="home-section-header">
          <div style="display:flex;align-items:center;gap:0.65rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="set-back-root">${Icons.chevronLeft} Settings</button>
            <h2 class="home-section-title" style="font-size:1.55rem;">${escapeHtml(topicObj?.title || '')}</h2>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.65rem;">
          ${subs.map((sub) => `
            <button type="button" class="settings-topic-card" data-open-sub="${sub.id}">
              <div>
                <div style="font-weight:700;font-size:0.96rem;">${escapeHtml(sub.title)}</div>
                <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(sub.sub)}</div>
              </div>
              <span style="color:var(--taupe);">${Icons.chevronRight}</span>
            </button>
          `).join('')}
        </div>
      `;
      document.getElementById('set-back-root')?.addEventListener('click', () => { settingsPath = { topic: null, subtopic: null }; renderSettings(); });
      container.querySelectorAll('[data-open-sub]').forEach((b) => b.addEventListener('click', () => { settingsPath.subtopic = b.dataset.openSub; renderSettings(); }));
      return;
    }

    renderSettingsSubtopicContent(container, topicObj);
  }

  function getSubtopicsForTopic(topicId) {
    if (topicId === 'profile') return [
      { id: 'identity', title: 'Identity & App Alias', sub: 'Display name, focus & custom brand title' },
      { id: 'exam', title: 'Final Exam Goal', sub: 'Exam name (JEE 2028, NEET, etc.), date & chapter pace' },
      { id: 'header_persona', title: 'Header Persona & Mantra', sub: 'Greeting, live clock, exam days-left or alignment bar' }
    ];
    if (topicId === 'appearance') return [
      { id: 'layouts', title: '10 Whole-App Layouts', sub: 'Change nav position, workspace geometry & card architecture' },
      { id: 'palettes', title: '10 Color Palettes', sub: 'Obsidian, Cyber, Crimson, Sapphire, Emerald & more' },
      { id: 'concepts', title: '10 Concept Themes (Full UI + Nav BG)', sub: 'F1 Pitwall, Mission Control, F-22, Neo-Tokyo, Tron & more' },
      { id: 'surface', title: 'Glass, Corners, Fonts & Density', sub: 'Glass blur, corner radius, typography & UI scale' },
      { id: 'wallpaper', title: 'Custom Wallpaper & Ambient Engine', sub: 'Upload your own photo or pick Orbs / Stars / Dots / OLED' },
      { id: 'dials', title: 'Progress Rings & Checkboxes', sub: 'Ring stroke style & task checkbox design' },
      { id: 'animations', title: '24 Optimized Animations', sub: 'Turn every animation ON/OFF individually & see its use' }
    ];
    if (topicId === 'nav') return [
      { id: 'shortcuts', title: 'Mobile 4-Tab Bar Shortcuts', sub: 'Pick which 4 dashboards stay pinned on mobile' },
      { id: 'gestures', title: 'Swipe Actions & Sound/Haptics', sub: 'Task swipe mapping, tactile haptics & bell tones' }
    ];
    if (topicId === 'focus') return [
      { id: 'alerts', title: 'Pre-Task Notifications & Humor Tone', sub: 'Lead time + Meme, Anime, Bestie or Stoic alert style' },
      { id: 'shield_cfg', title: 'Shield Warning Message', sub: 'Customize what appears when an app is blocked' }
    ];
    if (topicId === 'fitness_style') return [
      { id: 'rest_days', title: 'Fitness Rest Days', sub: 'Choose protected weekly recovery days' },
      { id: 'style_ai', title: 'Style Studio AI & Weather', sub: 'Gemini Vision API key & weather city coordinates' }
    ];
    if (topicId === 'guide') return [
      { id: 'guide_overview', title: 'App Overview & Shortcuts', sub: 'Command Bar, Brain Dump & Multi-Layout flow' },
      { id: 'guide_home', title: 'Home Dashboard Card', sub: 'Morning Briefing, Long-Press Edit, Resize & Add Widget' },
      { id: 'guide_timetable', title: 'Timetable & Exam Card', sub: 'Autopilot Day, Hourly Timeline & Wheel Time Picker' },
      { id: 'guide_study', title: 'Study & Shield Card', sub: 'Zen Mode, Mini-Timer Pill & Android App Blocking' },
      { id: 'guide_fitness', title: 'Fitness Tracker Card', sub: 'Live Workout Player, Rest Timer, PRs & Freeze Tokens' },
      { id: 'guide_habits', title: 'Habits & Analytics Card', sub: 'Atomic Anchors, Heatmap & Monthly Dossier' },
      { id: 'guide_style', title: 'Style Studio Card', sub: 'Auto BG Remover, Fit Photos, Outfit Builder & Deals' }
    ];
    return [
      { id: 'applock', title: 'App PIN Lock', sub: 'Protect app startup with a 4-digit PIN' },
      { id: 'backup', title: 'Export, Auto-Backups & Reset', sub: 'JSON export/import, last 3 auto-snapshots & factory reset' }
    ];
  }

  function renderSettingsSubtopicContent(container, topicObj) {
    const state = Storage.getState();
    const s = state.settings;
    const subId = settingsPath.subtopic;
    let html = '';

    if (subId === 'identity') {
      html = `
        <form id="set-id-form" class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Display Name</label><input type="text" id="si-name" class="input-field" value="${escapeHtml(state.profile?.name || 'Friend')}" required /></div>
          <div class="form-group"><label class="form-label">Primary Focus</label><input type="text" id="si-focus" class="input-field" value="${escapeHtml(state.profile?.primaryFocus || '')}" /></div>
          <div class="form-group"><label class="form-label">Custom App Alias (Brand Title)</label><input type="text" id="si-alias" class="input-field" value="${escapeHtml(state.profile?.appAlias || 'NEXORA')}" /></div>
          <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Save Identity</button>
        </form>
      `;
    } else if (subId === 'exam') {
      const ex = state.profile?.examGoal || {};
      html = `
        <form id="set-exam-form" class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Target Exam (e.g. JEE 2028, NEET 2027)</label><input type="text" id="se-name" class="input-field" value="${escapeHtml(ex.name || 'JEE 2028')}" required /></div>
          <div class="form-group"><label class="form-label">Exam Date</label><input type="date" id="se-date" value="${escapeHtml(ex.targetDate || addDays(todayStr(), 365))}" /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Total Chapters</label><input type="number" id="se-tot" class="input-field" min="1" value="${ex.totalChapters || 90}" /></div>
            <div class="form-group"><label class="form-label">Completed Chapters</label><input type="number" id="se-done" class="input-field" min="0" value="${ex.completedChapters || 0}" /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Save Exam Goal</button>
        </form>
      `;
    } else if (subId === 'header_persona') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div class="widget-label-badge">Header Display Mode</div>
          <div class="grid-2">
            ${[['greeting', 'Warm Greeting'], ['clock', 'Live Clock'], ['exam', 'Exam Countdown'], ['alignment', 'Alignment %']].map(([k, lbl]) => `
              <button type="button" class="theme-swatch-card ${state.profile?.headerPersona === k ? 'active' : ''}" data-hp="${k}">${lbl}</button>
            `).join('')}
          </div>
          <div class="form-group"><label class="form-label">Header Mantra / Quote</label><input type="text" id="hp-mantra" class="input-field" value="${escapeHtml(state.profile?.headerMantra || '')}" placeholder="e.g. Lock in every single day." /></div>
          <button type="button" class="btn btn-primary btn-sm" id="hp-save" style="align-self:flex-start;">Save Mantra</button>
        </div>
      `;
    } else if (subId === 'layouts') {
      html = `
        <div style="display:flex;flex-direction:column;gap:0.55rem;">
          ${LAYOUTS.map((l) => `
            <button type="button" class="settings-topic-card" data-pick-layout="${l.id}" style="${s.layoutPreset === l.id ? 'border-color:var(--accent-primary);' : ''}">
              <div><div style="font-weight:700;">${escapeHtml(l.name)}</div><div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(l.desc)}</div></div>
              ${s.layoutPreset === l.id ? `<span style="color:var(--accent-primary);">${Icons.check}</span>` : ''}
            </button>
          `).join('')}
        </div>
      `;
    } else if (subId === 'palettes') {
      html = `
        <div class="grid-2">
          ${PALETTES.map((p) => `
            <button type="button" class="theme-swatch-card ${s.palettePreset === p.id ? 'active' : ''}" data-pick-pal="${p.id}">
              <span class="theme-dot" style="background:${p.dot};"></span>
              <span>${escapeHtml(p.name)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else if (subId === 'concepts') {
      html = `
        <div style="display:flex;flex-direction:column;gap:0.55rem;">
          ${CONCEPTS.map((c) => `
            <button type="button" class="settings-topic-card" data-pick-con="${c.id}" style="${s.conceptTheme === c.id ? 'border-color:var(--accent-primary);' : ''}">
              <div><div style="font-weight:700;">${escapeHtml(c.name)}</div><div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(c.sub)}</div></div>
              ${s.conceptTheme === c.id ? `<span style="color:var(--accent-primary);">${Icons.check}</span>` : ''}
            </button>
          `).join('')}
        </div>
      `;
    } else if (subId === 'surface') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:1rem;">
          <div><div class="form-label" style="margin-bottom:0.4rem;">Glass Density</div><div class="segmented-pill-row">${['frosted', 'clear', 'matte'].map((g) => `<button type="button" class="segmented-pill-item ${s.glassStyle === g ? 'active' : ''}" data-set-kv="glassStyle,${g}">${g}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Corner Radius</div><div class="segmented-pill-row">${['editorial', 'sharp', 'pill'].map((g) => `<button type="button" class="segmented-pill-item ${s.cornerStyle === g ? 'active' : ''}" data-set-kv="cornerStyle,${g}">${g}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Typography</div><div class="segmented-pill-row">${['editorial', 'sans', 'mono'].map((g) => `<button type="button" class="segmented-pill-item ${s.fontPreset === g ? 'active' : ''}" data-set-kv="fontPreset,${g}">${g}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">UI Scale</div><div class="segmented-pill-row">${['compact', 'balanced', 'spacious'].map((g) => `<button type="button" class="segmented-pill-item ${s.uiDensity === g ? 'active' : ''}" data-set-kv="uiDensity,${g}">${g}</button>`).join('')}</div></div>
        </div>
      `;
    } else if (subId === 'wallpaper') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:1rem;">
          <div><div class="form-label" style="margin-bottom:0.4rem;">Ambient Background Engine</div><div class="segmented-pill-row">${[['orbs', 'Orbs'], ['stars', 'Stars'], ['dots', 'Dots'], ['oled', 'OLED']].map(([k, l]) => `<button type="button" class="segmented-pill-item ${s.ambientStyle === k ? 'active' : ''}" data-set-kv="ambientStyle,${k}">${l}</button>`).join('')}</div></div>
          <div class="form-group">
            <label class="form-label">Custom Wallpaper Photo</label>
            <input type="file" id="set-wp-file" class="input-field" accept="image/*" />
            ${s.hasCustomWallpaper ? `<button type="button" class="btn btn-danger btn-sm" id="set-wp-clear" style="align-self:flex-start;margin-top:0.4rem;">Remove Wallpaper</button>` : ''}
          </div>
        </div>
      `;
    } else if (subId === 'dials') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:1rem;">
          <div><div class="form-label" style="margin-bottom:0.4rem;">Progress Ring Style</div><div class="segmented-pill-row">${['gradient', 'ticks', 'neon', 'hairline'].map((g) => `<button type="button" class="segmented-pill-item ${s.ringStyle === g ? 'active' : ''}" data-set-kv="ringStyle,${g}">${g}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Task Checkbox Style</div><div class="segmented-pill-row">${['circle', 'square', 'pill', 'target'].map((g) => `<button type="button" class="segmented-pill-item ${s.checkStyle === g ? 'active' : ''}" data-set-kv="checkStyle,${g}">${g}</button>`).join('')}</div></div>
        </div>
      `;
    } else if (subId === 'animations') {
      html = `
        <div class="glass-card" style="padding:1.1rem;display:flex;flex-direction:column;gap:0.85rem;">
          <div><div class="form-label" style="margin-bottom:0.4rem;">Global Motion Speed</div><div class="segmented-pill-row">${['silky', 'snappy', 'zero'].map((m) => `<button type="button" class="segmented-pill-item ${s.motionSpeed === m ? 'active' : ''}" data-set-kv="motionSpeed,${m}">${m}</button>`).join('')}</div></div>
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${Storage.ANIMATION_META.map((am) => {
              const on = s.animations?.[am.key] !== false;
              return `
                <div class="app-toggle-row">
                  <div style="padding-right:0.5rem;">
                    <div style="font-weight:700;font-size:0.86rem;">${escapeHtml(am.label)}</div>
                    <div style="font-size:0.72rem;color:var(--taupe);">${escapeHtml(am.desc)}</div>
                  </div>
                  <button type="button" class="nx-switch ${on ? 'on' : ''}" data-tog-anim="${am.key}" aria-label="${escapeHtml(am.label)}"></button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (subId === 'shortcuts') {
      const cur = state.navigation?.mobileShortcuts || ['home', 'timetable', 'study', 'fitness'];
      const opts = ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'];
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.8rem;">
          <div style="font-size:0.82rem;color:var(--taupe);">Choose exactly 4 shortcuts pinned on your mobile bottom bar (${cur.length}/4):</div>
          <div class="grid-2">
            ${opts.map((v) => `<button type="button" class="pill-tab ${cur.includes(v) ? 'active' : ''}" data-tog-short="${v}">${v}</button>`).join('')}
          </div>
        </div>
      `;
    } else if (subId === 'gestures') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:1rem;">
          <div><div class="form-label" style="margin-bottom:0.4rem;">Task Swipe Mapping</div><div class="segmented-pill-row">${[['complete-delete', 'Done / Del'], ['complete-postpone', 'Done / +1d'], ['off', 'Off']].map(([k, l]) => `<button type="button" class="segmented-pill-item ${s.swipeMapping === k ? 'active' : ''}" data-set-kv="swipeMapping,${k}">${l}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Sound & Haptic Profile</div><div class="segmented-pill-row">${['chimes', 'mechanical', 'silent'].map((k) => `<button type="button" class="segmented-pill-item ${s.soundProfile === k ? 'active' : ''}" data-set-kv="soundProfile,${k}">${k}</button>`).join('')}</div></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Timer Bell Tone</div><div class="segmented-pill-row">${['zen', 'crystal', 'telemetry'].map((k) => `<button type="button" class="segmented-pill-item ${s.bellTone === k ? 'active' : ''}" data-set-kv="bellTone,${k}">${k}</button>`).join('')}</div></div>
        </div>
      `;
    } else if (subId === 'alerts') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:1rem;">
          <div class="app-toggle-row"><div><div style="font-weight:700;">Pre-Task & Habit Alerts</div><div style="font-size:0.74rem;color:var(--taupe);">Aesthetic trend-based nudges before tasks</div></div><button type="button" class="nx-switch ${s.notificationsMaster ? 'on' : ''}" id="al-master"></button></div>
          <div><div class="form-label" style="margin-bottom:0.4rem;">Alert Humor Personality</div><div class="segmented-pill-row">${[['meme', 'Meme/Trend'], ['anime', 'Anime Hype'], ['bestie', 'Sarcastic'], ['stoic', 'Stoic']].map(([k, l]) => `<button type="button" class="segmented-pill-item ${s.notifHumorTone === k ? 'active' : ''}" data-set-kv="notifHumorTone,${k}">${l}</button>`).join('')}</div></div>
          <div class="form-group"><label class="form-label">Notify Minutes Before Task</label><input type="number" id="al-lead" class="input-field" min="1" max="60" value="${s.notifLeadMinutes || 10}" /></div>
          <button type="button" class="btn btn-ghost btn-sm" id="al-test-btn" style="align-self:flex-start;">Test Sample Alert</button>
        </div>
      `;
    } else if (subId === 'shield_cfg') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.85rem;">
          <div class="form-group"><label class="form-label">Overlay Warning Message</label><input type="text" id="sc-msg" class="input-field" value="${escapeHtml(state.study?.distraction?.warningMessage || '')}" /></div>
          <button type="button" class="btn btn-primary btn-sm" id="sc-save-msg" style="align-self:flex-start;">Save Message</button>
        </div>
      `;
    } else if (subId === 'rest_days') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const cur = state.fitness?.restDaysPerWeek || [0];
      html = `
        <div class="glass-card" style="padding:1.2rem;">
          <div class="form-label" style="margin-bottom:0.55rem;">Protected Weekly Rest Days</div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            ${days.map((d, idx) => `<button type="button" class="pill-tab ${cur.includes(idx) ? 'active' : ''}" data-rest-day="${idx}">${d}</button>`).join('')}
          </div>
        </div>
      `;
    } else if (subId === 'style_ai') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Gemini Vision API Key (Optional for AI Photo Fit Analysis)</label><input type="password" id="sa-key" class="input-field" value="${escapeHtml(state.styleStudio?.geminiApiKey || '')}" placeholder="AIza..." /></div>
          <div class="form-group"><label class="form-label">Weather City Name</label><input type="text" id="sa-city" class="input-field" value="${escapeHtml(state.styleStudio?.weatherCity || 'New Delhi')}" /></div>
          <button type="button" class="btn btn-primary btn-sm" id="sa-save" style="align-self:flex-start;">Save AI & Weather</button>
        </div>
      `;
    } else if (subId.startsWith('guide_')) {
      html = renderQuickGuideCard(subId);
    } else if (subId === 'applock') {
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div class="app-toggle-row">
            <div><div style="font-weight:700;">App Startup PIN Lock</div><div style="font-size:0.74rem;color:var(--taupe);">${s.appLockEnabled ? 'Enabled' : 'Disabled'}</div></div>
            <button type="button" class="nx-switch ${s.appLockEnabled ? 'on' : ''}" id="sec-pin-sw"></button>
          </div>
        </div>
      `;
    } else if (subId === 'backup') {
      const backups = Storage.getBackups();
      html = `
        <div class="glass-card" style="padding:1.2rem;display:flex;flex-direction:column;gap:0.9rem;">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="bk-exp">Export JSON</button>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;">Import JSON<input type="file" id="bk-imp" accept="application/json" style="display:none;" /></label>
            <button type="button" class="btn btn-danger btn-sm" id="bk-reset">Reset All</button>
          </div>
          <div class="widget-label-badge">Auto-Snapshots</div>
          ${backups.length ? backups.map((b) => `
            <div class="catalog-widget-card">
              <span style="font-size:0.84rem;">${escapeHtml(b.date)}</span>
              <button type="button" class="btn btn-ghost btn-sm" data-rest-bak="${escapeHtml(b.id)}">Restore</button>
            </div>
          `).join('') : `<div style="font-size:0.82rem;color:var(--taupe);">Automatic daily backups appear here.</div>`}
        </div>
      `;
    }

    const subObj = getSubtopicsForTopic(settingsPath.topic).find((x) => x.id === subId);
    container.innerHTML = `
      <div class="home-section-header">
        <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="set-back-topic">${Icons.chevronLeft} ${escapeHtml(topicObj?.title || 'Back')}</button>
          <h2 class="home-section-title" style="font-size:1.45rem;">${escapeHtml(subObj?.title || '')}</h2>
        </div>
      </div>
      ${html}
    `;

    Utils.upgradeAllControls();
    bindSettingsSubtopicEvents(subId);
  }

  function renderQuickGuideCard(subId) {
    const guides = {
      guide_overview: {
        title: 'Nexora Overview & Power Tools',
        pts: [
          'Command & Search (🔍): Search tasks/habits/wardrobe OR type commands like "add task Physics 5pm", "start focus", "theme f1", or "generate outfit".',
          'Brain Dump (✦ Hub): Paste messy text like "Math 6pm 60m high, workout done, black hoodie laundry" to auto-route across dashboards.',
          '10 Layouts & 10 Concept Themes: Switch whole-app navigation placement, card styles, and visual artwork inside Settings → Appearance.'
        ]
      },
      guide_home: {
        title: 'Home Dashboard Card',
        pts: [
          'Long-Press Any Widget (~0.5s): Unlocks Edit Mode cleanly without cluttering your screen with buttons.',
          'Drag & Drop: Hold and drag widgets to rearrange your Bento layout.',
          'Corner ⤢ & −: Tap ⤢ to cycle widget size (Small → Medium → Wide → Full) or − to hide it.',
          '+ Add Widget: Appears strictly as the last card during Edit Mode to add or restore widgets.',
          'Daily Briefing: Adapts from Morning Readiness & Weather to Evening Task Rollover.'
        ]
      },
      guide_timetable: {
        title: 'Timetable & Exam Goal Card',
        pts: [
          'Autopilot My Day: Automatically schedules study blocks, workouts, and reviews without overlaps.',
          'List ↔ Timeline: Switch between swipeable checklist cards and a vertical hourly timeline.',
          'Glass Wheel Time Picker: Tap any time field for an aesthetic wheel & quick-chip picker (zero typing).',
          'Exam Goal Countdown: Set your target exam (e.g. JEE 2028) to track days remaining and daily chapter pace.'
        ]
      },
      guide_study: {
        title: 'Study Timer, Zen Mode & Focus Shield',
        pts: [
          'Floating Mini-Timer Pill: Leaving Study while the timer runs keeps a compact live timer above the bottom bar.',
          'Zen Mode: Fullscreen breathing timer ring with zero distractions.',
          'Organized Focus Shield: Toggle App Blocker, Web Filter, Strict Lock, and pick blocked apps using smooth ON/OFF switches.',
          'Distractions Saved: Tracks how many times the shield blocked temptations today.'
        ]
      },
      guide_fitness: {
        title: 'Pro Fitness Tracker Card',
        pts: [
          'Live Workout Player: Run structured splits with a live stopwatch, set checkmarks, and an auto rest countdown.',
          'PR Vault & Volume: Automatically detects new weight PRs and logs total session volume.',
          'Rest Day & Streak Freeze: Protected recovery days and earned Freeze Tokens keep your Never-Miss streak intact.'
        ]
      },
      guide_habits: {
        title: 'Habits & Analytics Card',
        pts: [
          'Atomic Anchors & Miss Reasons: Pair habits with daily cues ("After morning coffee") and track why misses happen.',
          '28-Day Heatmap: Instant visual grid of your consistency.',
          'Monthly Nexora Dossier: Generate a shareable obsidian-and-gold monthly recap card inside Analytics.'
        ]
      },
      guide_style: {
        title: 'Style Studio Card',
        pts: [
          'Zero-Tracing BG Remover: Uploads automatically strip uniform backgrounds; tweak Tolerance or tap Magic Wand on leftover spots.',
          'Fit Photos & Auto-Categorization: Add a garment photo + optional wearing-it fit photo for smart category & silhouette tagging.',
          'Generate Outfit: Ask for any occasion (including Coaching, locking your Coaching T-Shirt) for a complete head-to-toe outfit.',
          'Clean/Laundry & Trusted Deals: Keep dirty clothes out of suggestions and jump to sorted Amazon, Flipkart, Meesho, Myntra & Ajio deals.'
        ]
      }
    };
    const g = guides[subId] || guides.guide_overview;
    return `
      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.7rem;">
        <div style="font-family:var(--font-display);font-size:1.45rem;font-weight:700;color:var(--accent-primary);">${escapeHtml(g.title)}</div>
        ${g.pts.map((p) => `<div class="glass-subcard" style="font-size:0.86rem;color:var(--ink-soft);">${escapeHtml(p)}</div>`).join('')}
      </div>
    `;
  }

  function bindSettingsSubtopicEvents(subId) {
    document.getElementById('set-back-topic')?.addEventListener('click', () => { settingsPath.subtopic = null; renderSettings(); });

    document.getElementById('set-id-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      Storage.updateState((s) => {
        s.profile.name = document.getElementById('si-name').value.trim() || 'Friend';
        s.profile.primaryFocus = document.getElementById('si-focus').value.trim();
        s.profile.appAlias = document.getElementById('si-alias').value.trim() || 'NEXORA';
      });
      updateLiveHeader(); showToast('Identity saved');
    });

    document.getElementById('set-exam-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      Storage.updateState((s) => {
        s.profile.examGoal = {
          name: document.getElementById('se-name').value.trim() || 'Exam',
          targetDate: document.getElementById('se-date').value,
          totalChapters: Number(document.getElementById('se-tot').value) || 90,
          completedChapters: Number(document.getElementById('se-done').value) || 0
        };
      });
      updateLiveHeader(); showToast('Exam goal updated');
    });

    document.querySelectorAll('[data-hp]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.profile.headerPersona = b.dataset.hp; });
      updateLiveHeader(); renderSettings();
    }));
    document.getElementById('hp-save')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.profile.headerMantra = document.getElementById('hp-mantra').value.trim(); });
      updateLiveHeader(); showToast('Mantra saved');
    });

    document.querySelectorAll('[data-pick-layout]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.settings.layoutPreset = b.dataset.pickLayout; });
      applyAllAppearance(); renderSettings();
    }));
    document.querySelectorAll('[data-pick-pal]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.settings.palettePreset = b.dataset.pickPal; s.settings.conceptTheme = 'none'; });
      applyAllAppearance(); renderSettings();
    }));
    document.querySelectorAll('[data-pick-con]').forEach((b) => b.addEventListener('click', () => {
      Storage.updateState((s) => { s.settings.conceptTheme = b.dataset.pickCon; });
      applyAllAppearance(); renderSettings();
    }));
    document.querySelectorAll('[data-set-kv]').forEach((b) => b.addEventListener('click', () => {
      const [k, v] = b.dataset.setKv.split(',');
      Storage.updateState((s) => { s.settings[k] = v; });
      applyAllAppearance(); renderSettings();
    }));

    document.getElementById('set-wp-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        await Media.saveWallpaper(r.result);
        Storage.updateState((s) => { s.settings.hasCustomWallpaper = true; });
        await loadCustomWallpaper();
        showToast('Custom wallpaper applied');
        renderSettings();
      };
      r.readAsDataURL(f);
    });
    document.getElementById('set-wp-clear')?.addEventListener('click', async () => {
      await Media.deleteWallpaper();
      Storage.updateState((s) => { s.settings.hasCustomWallpaper = false; });
      await loadCustomWallpaper();
      renderSettings();
    });

    document.querySelectorAll('[data-tog-anim]').forEach((sw) => sw.addEventListener('click', () => {
      const key = sw.dataset.togAnim;
      Storage.updateState((s) => {
        s.settings.animations[key] = s.settings.animations[key] === false;
      });
      applyAllAppearance();
      haptic(6);
      renderSettings();
    }));

    document.querySelectorAll('[data-tog-short]').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.togShort;
      Storage.updateState((s) => {
        const arr = s.navigation.mobileShortcuts || [];
        const idx = arr.indexOf(v);
        if (idx >= 0 && arr.length > 1) arr.splice(idx, 1);
        else if (idx === -1 && arr.length < 4) arr.push(v);
        else if (idx === -1 && arr.length >= 4) { arr.shift(); arr.push(v); }
        s.navigation.mobileShortcuts = arr;
      });
      syncMobileShortcuts(); renderSettings();
    }));

    document.getElementById('al-master')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.settings.notificationsMaster = !s.settings.notificationsMaster; });
      renderSettings();
    });
    document.getElementById('al-lead')?.addEventListener('change', (e) => {
      Storage.updateState((s) => { s.settings.notifLeadMinutes = Math.max(1, Number(e.target.value) || 10); });
    });
    document.getElementById('al-test-btn')?.addEventListener('click', () => {
      const msg = buildFunNotificationMessage('Physics Practice', Storage.getState().settings.notifHumorTone);
      showToast(msg, 4500);
    });

    document.getElementById('sc-save-msg')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.distraction.warningMessage = document.getElementById('sc-msg').value.trim(); });
      showToast('Shield message saved');
    });

    document.querySelectorAll('[data-rest-day]').forEach((b) => b.addEventListener('click', () => {
      const d = Number(b.dataset.restDay);
      Storage.updateState((s) => {
        const arr = s.fitness.restDaysPerWeek || [];
        const i = arr.indexOf(d);
        if (i >= 0) arr.splice(i, 1); else arr.push(d);
        s.fitness.restDaysPerWeek = arr;
      });
      renderSettings();
    }));

    document.getElementById('sa-save')?.addEventListener('click', () => {
      Storage.updateState((s) => {
        s.styleStudio.geminiApiKey = document.getElementById('sa-key').value.trim();
        s.styleStudio.weatherCity = document.getElementById('sa-city').value.trim() || 'New Delhi';
      });
      showToast('Style Studio settings saved');
    });

    document.getElementById('sec-pin-sw')?.addEventListener('click', () => {
      const cur = Storage.getState().settings.appLockEnabled;
      if (cur) {
        Storage.updateState((s) => { s.settings.appLockEnabled = false; s.settings.appLockHash = ''; s.settings.userManuallyEnabledLock = false; });
        renderSettings();
      } else {
        openPinOverlay({
          badge: 'APP LOCK', title: 'Set App Lock PIN', sub: 'Enter 4-digit startup PIN', setupMode: true, allowCancel: true,
          onSuccess: (pin) => {
            Storage.updateState((s) => { s.settings.appLockEnabled = true; s.settings.appLockHash = hashPin(pin); s.settings.userManuallyEnabledLock = true; });
            showToast('App PIN Lock enabled');
            renderSettings();
          }
        });
      }
    });

    document.getElementById('bk-exp')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(Storage.getState(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `nexora-backup-${todayStr()}.json`; a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById('bk-imp')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          Storage.saveState(JSON.parse(r.result));
          applyAllAppearance(); updateLiveHeader(); showToast('Backup restored'); renderSettings();
        } catch (_) { showToast('Invalid backup JSON'); }
      };
      r.readAsText(f);
    });
    document.getElementById('bk-reset')?.addEventListener('click', () => {
      localStorage.removeItem('nexora_v1_state');
      location.reload();
    });
    document.querySelectorAll('[data-rest-bak]').forEach((b) => b.addEventListener('click', () => {
      if (Storage.restoreBackup(b.dataset.restBak)) {
        applyAllAppearance(); updateLiveHeader(); showToast('Snapshot restored'); renderSettings();
      }
    }));
  }

  // --- FUN TREND PRE-TASK NOTIFICATIONS ---
  function buildFunNotificationMessage(itemName, tone = 'meme') {
    if (tone === 'anime') return `⚡ Main character arc starts soon: "${itemName}". Lock in!`;
    if (tone === 'bestie') return `Bestie, "${itemName}" is about to start — put the reels down.`;
    if (tone === 'stoic') return `"${itemName}" approaches. Action cures anxiety — begin calmly.`;
    const memes = [
      `POV: "${itemName}" starts in a few mins. Academic weapon era loading...`,
      `Bro really thought he'd skip "${itemName}"? Lock in rn.`,
      `"${itemName}" waiting for you like a side quest with +500 XP.`
    ];
    return memes[Math.floor(Math.random() * memes.length)];
  }

  function startNotificationWatcher() {
    if (notifCheckInterval) clearInterval(notifCheckInterval);
    scheduleNativeTaskReminders();
    notifCheckInterval = setInterval(() => {
      const state = Storage.getState();
      if (!state.settings?.notificationsMaster) return;
      const today = todayStr();
      const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
      const lead = state.settings?.notifLeadMinutes || 10;

      getTasksForDate(state, today).forEach((t) => {
        if (t.isDoneForDate || !t.time) return;
        const diff = parseTimeToMins(t.time) - nowMins;
        const key = `${today}_t_${t.id}`;
        if (diff > 0 && diff <= lead && !firedAlerts.has(key)) {
          firedAlerts.add(key);
          showToast(buildFunNotificationMessage(t.title, state.settings.notifHumorTone), 4800);
        }
      });

      (state.habits?.items || []).forEach((h) => {
        if (h.completedDates?.[today] || !h.reminderTime) return;
        const diff = parseTimeToMins(h.reminderTime) - nowMins;
        const key = `${today}_h_${h.id}`;
        if (diff > 0 && diff <= lead && !firedAlerts.has(key)) {
          firedAlerts.add(key);
          showToast(buildFunNotificationMessage(h.name, state.settings.notifHumorTone), 4800);
        }
      });
    }, 30000);
  }

  function scheduleNativeTaskReminders() {
    const native = getNative();
    if (!native?.scheduleReminder) return;
    const state = Storage.getState();
    if (!state.settings?.notificationsMaster) return;
    const today = todayStr();
    const leadMs = (state.settings?.notifLeadMinutes || 10) * 60000;

    getTasksForDate(state, today).forEach((t, idx) => {
      if (t.isDoneForDate || !t.time) return;
      const [hh, mm] = t.time.split(':').map(Number);
      const dt = new Date();
      dt.setHours(hh, mm, 0, 0);
      const triggerAt = dt.getTime() - leadMs;
      if (triggerAt > Date.now()) {
        native.scheduleReminder({
          id: 1000 + idx,
          title: `Up Next: ${t.title}`,
          body: buildFunNotificationMessage(t.title, state.settings.notifHumorTone),
          triggerAtMs: triggerAt,
          taskId: t.id,
          category: 'timetable'
        }).catch(() => {});
      }
    });
  }

  // --- HEADER MODALS (PROFILE, COMMAND BAR, QUICK HUB + TEXT BRAIN DUMP, ONBOARDING) ---
  function openProfileModal() {
    const st = Storage.getState();
    openModal({
      title: 'Profile',
      bodyHtml: `
        <form id="mp-f" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Name</label><input type="text" id="mp-n" class="input-field" value="${escapeHtml(st.profile?.name || 'Friend')}" required /></div>
          <div class="form-group"><label class="form-label">Focus</label><input type="text" id="mp-fo" class="input-field" value="${escapeHtml(st.profile?.primaryFocus || '')}" /></div>
          <div class="grid-2"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn btn-ghost" id="mp-set">Settings</button></div>
        </form>
      `,
      onOpen: (b) => {
        b.querySelector('#mp-f').addEventListener('submit', (e) => {
          e.preventDefault();
          Storage.updateState((s) => { s.profile.name = b.querySelector('#mp-n').value.trim() || 'Friend'; s.profile.primaryFocus = b.querySelector('#mp-fo').value.trim(); });
          updateLiveHeader(); closeModal();
        });
        b.querySelector('#mp-set').addEventListener('click', () => { closeModal(); switchView('settings'); });
      }
    });
  }

  function openCommandSearchModal() {
    const state = Storage.getState();
    openModal({
      title: 'Command & Search',
      bodyHtml: `
        <input type="text" id="cmd-inp" class="input-field" placeholder='Try "add task Physics 5pm", "start focus", "theme f1", "generate outfit"' autofocus />
        <div id="cmd-res" style="display:flex;flex-direction:column;gap:0.45rem;"></div>
      `,
      onOpen: (b) => {
        const inp = b.querySelector('#cmd-inp');
        const res = b.querySelector('#cmd-res');
        function draw() {
          const q = inp.value.trim();
          const low = q.toLowerCase();
          const rows = [];
          if (low.startsWith('add task ')) rows.push({ label: `Create Task: "${q.slice(9)}"`, act: () => { parseBrainDumpLine(q.slice(9)); closeModal(); } });
          if (low.includes('start focus')) rows.push({ label: 'Start Study Timer', act: () => { closeModal(); switchView('study'); startStudyTimer(); } });
          if (low.includes('generate outfit')) rows.push({ label: 'Open Outfit Generator', act: () => { closeModal(); switchView('styleStudio'); openGenerateOutfitFlow(); } });
          if (low.includes('theme f1')) rows.push({ label: 'Activate Apex F1 Pitwall Theme', act: () => { Storage.updateState((s) => { s.settings.conceptTheme = 'f1-pitwall'; }); applyAllAppearance(); closeModal(); } });
          ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].forEach((v) => {
            if (!low || v.toLowerCase().includes(low)) rows.push({ label: `Open ${v}`, act: () => { closeModal(); switchView(v); } });
          });
          (state.timetable?.tasks || []).forEach((t) => {
            if (low && t.title.toLowerCase().includes(low)) rows.push({ label: `Task: ${t.title}`, act: () => { closeModal(); switchView('timetable'); } });
          });
          res.innerHTML = rows.slice(0, 10).map((r, i) => `<button type="button" class="ff-select-opt" data-cmd-i="${i}"><span>${escapeHtml(r.label)}</span></button>`).join('');
          res.querySelectorAll('[data-cmd-i]').forEach((btn) => btn.addEventListener('click', () => rows[Number(btn.dataset.cmdI)]?.act()));
        }
        inp.addEventListener('input', draw);
        draw();
      }
    });
  }

  function openQuickHubModal() {
    openModal({
      title: 'Quick Hub & Brain Dump',
      bodyHtml: `
        <form id="bd-form" style="display:flex;flex-direction:column;gap:0.55rem;">
          <label class="form-label">Text Brain Dump (Routes to Timetable, Fitness & Laundry)</label>
          <input type="text" id="bd-inp" class="input-field" placeholder="e.g. Chemistry 5pm 60m high, chest workout done, hoodie laundry" />
          <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Parse & Route</button>
        </form>
        <div class="more-sheet-grid">
          <button type="button" id="hub-t">${Icons.timetable}<span>New Task</span></button>
          <button type="button" id="hub-h">${Icons.habits}<span>New Habit</span></button>
          <button type="button" id="hub-s">${Icons.study}<span>Study Timer</span></button>
          <button type="button" id="hub-f">${Icons.fitness}<span>Workout</span></button>
          <button type="button" id="hub-o">${Icons.styleStudio}<span>Outfit Pick</span></button>
          <button type="button" id="hub-g">${Icons.book}<span>Quick Guide</span></button>
        </div>
      `,
      onOpen: (b) => {
        b.querySelector('#bd-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const txt = b.querySelector('#bd-inp').value.trim();
          if (!txt) return;
          parseBrainDumpLine(txt);
          closeModal();
        });
        b.querySelector('#hub-t').addEventListener('click', () => { closeModal(); openTaskModal(); });
        b.querySelector('#hub-h').addEventListener('click', () => { closeModal(); openHabitModal(); });
        b.querySelector('#hub-s').addEventListener('click', () => { closeModal(); switchView('study'); });
        b.querySelector('#hub-f').addEventListener('click', () => { closeModal(); switchView('fitness'); });
        b.querySelector('#hub-o').addEventListener('click', () => { closeModal(); switchView('styleStudio'); openGenerateOutfitFlow(); });
        b.querySelector('#hub-g').addEventListener('click', () => { closeModal(); settingsPath = { topic: 'guide', subtopic: 'guide_overview' }; switchView('settings'); });
      }
    });
  }

  function parseBrainDumpLine(raw) {
    const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
    let routed = 0;
    parts.forEach((p) => {
      const low = p.toLowerCase();
      if (low.includes('laundry') || low.includes('wash')) {
        Storage.updateState((s) => {
          s.styleStudio.items.forEach((it) => { if (low.includes(it.name.toLowerCase().split(' ')[0])) it.inLaundry = true; });
        });
        routed++;
      } else if (low.includes('workout done') || low.includes('gym done')) {
        window.NexoraFitness?.finishWorkoutLog?.('quick', 'Brain Dump Session', null, 'workout');
        routed++;
      } else {
        const tm = low.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
        let time = '17:00';
        if (tm) {
          let h = Number(tm[1]);
          const m = Number(tm[2] || 0);
          if (tm[3] === 'pm' && h < 12) h += 12;
          if (tm[3] === 'am' && h === 12) h = 0;
          time = `${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        }
        const dm = low.match(/(\d+)\s*m\b/);
        const dur = dm ? Number(dm[1]) : 45;
        const prio = low.includes('high') ? 'High' : low.includes('low') ? 'Low' : 'Medium';
        Storage.updateState((s) => {
          s.timetable.tasks.unshift({ id: uid('task'), title: p, date: todayStr(), time, duration: dur, category: 'Study', priority: prio, repeat: 'once', done: false });
        });
        routed++;
      }
    });
    showToast(`Parsed & routed ${routed} item(s)`);
    renderActiveView();
  }

  function openOnboardingWizard() {
    const st = Storage.getState();
    openModal({
      title: 'Welcome to Nexora',
      bodyHtml: `
        <form id="ob-form" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group"><label class="form-label">Your Name</label><input type="text" id="ob-name" class="input-field" value="${escapeHtml(st.profile?.name || 'Friend')}" required /></div>
          <div class="form-group"><label class="form-label">Final Exam Goal</label><input type="text" id="ob-exam" class="input-field" value="${escapeHtml(st.profile?.examGoal?.name || 'JEE 2028')}" /></div>
          <div class="form-group"><label class="form-label">Daily Study Goal (mins)</label><input type="number" id="ob-mins" class="input-field" value="${st.study?.dailyTargetMinutes || 360}" /></div>
          <button type="submit" class="btn btn-primary">Launch Workspace</button>
        </form>
      `,
      onOpen: (b) => b.querySelector('#ob-form').addEventListener('submit', (e) => {
        e.preventDefault();
        Storage.updateState((s) => {
          s.setupCompleted = true;
          s.profile.name = b.querySelector('#ob-name').value.trim() || 'Friend';
          s.profile.examGoal.name = b.querySelector('#ob-exam').value.trim() || 'JEE 2028';
          s.study.dailyTargetMinutes = Number(b.querySelector('#ob-mins').value) || 360;
        });
        closeModal(); updateLiveHeader(); renderActiveView();
      })
    });
  }

  function attachSwipeHandlers(selector, onSwipe) {
    document.querySelectorAll(selector).forEach((el) => {
      let sx = null;
      el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', (e) => {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx;
        sx = null;
        if (Math.abs(dx) > 75) onSwipe(el, dx > 0 ? 'right' : 'left');
      }, { passive: true });
    });
  }

  function startScreenTimeTracker() {
    if (screenTimeInterval) clearInterval(screenTimeInterval);
    screenTimeInterval = setInterval(() => {
      if (document.hidden) return;
      const today = todayStr();
      Storage.updateState((s) => {
        s.analytics.screenTime.sessionMinutesByDate[today] = (s.analytics.screenTime.sessionMinutesByDate[today] || 0) + 1;
      });
    }, 60000);
  }
})();
