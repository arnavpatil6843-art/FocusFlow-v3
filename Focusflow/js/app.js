/**
 * Nexora Master Application Engine
 * - Connects all 8 dashboards to FF.Storage (storage.js)
 * - Live Home Bento Canvas Customization (Resize, Reorder, Hide/Remove + Add Widget card only in edit mode)
 * - Compact aesthetic Edit / Done toggle button
 * - Full Timetable, Study Timer + Native Shield, Fitness, Habits, Style Studio, Analytics, Settings, Search & Hub
 */

(function () {
  'use strict';

  const { Storage, Utils, Icons } = window.FF;
  const { uid, todayStr, addDays, formatDateDisplay, parseTimeToMins, escapeHtml, haptic, showToast, openModal, closeModal } = Utils;

  let activeView = 'home';
  let isEditingCanvas = false;
  let timetableFilter = 'all';
  let habitFilter = 'All';
  let styleTab = 'wardrobe';
  let styleCategoryFilter = 'All';
  let studyTickInterval = null;
  let screenTimeInterval = null;

  const THEME_MAP = {
    'obsidian-champagne': { name: 'Obsidian Champagne', dot: '#D4C4A8', meta: '#08090C' },
    'cyber-matrix': { name: 'Cyber Matrix', dot: '#00F2FF', meta: '#03070D' },
    'crimson-noir': { name: 'Crimson Noir', dot: '#FB7185', meta: '#100407' },
    'sapphire-abyss': { name: 'Sapphire Abyss', dot: '#60A5FA', meta: '#060B14' }
  };

  const WIDGET_CATALOG = [
    { type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Alignment ring, study target & quick dock', defaultSize: 'wide' },
    { type: 'daily_score', title: 'Daily Progress Score', desc: 'Composite score across study, habits & tasks', defaultSize: 'small' },
    { type: 'momentum', title: 'Momentum Pulse', desc: 'Streak, screen time & habit score snapshot', defaultSize: 'small' },
    { type: 'timetable', title: "Today's Timetable", desc: 'Interactive schedule & quick task adder', defaultSize: 'full' },
    { type: 'study', title: 'Study Dial', desc: 'Live study target & focus timer status', defaultSize: 'small' },
    { type: 'fitness', title: 'Fitness & Recovery', desc: 'Workout streak & quick daily check-in', defaultSize: 'small' },
    { type: 'habits', title: 'Habit Rhythm', desc: 'Quick-toggle today’s daily habits', defaultSize: 'medium' },
    { type: 'screentime', title: 'Screen Time Meter', desc: 'Today’s active workspace & device time', defaultSize: 'small' },
    { type: 'note', title: 'Pinned Focus Note', desc: 'Quick scratchpad right on your Home canvas', defaultSize: 'medium' },
    { type: 'countdown', title: 'Goal Countdown', desc: 'Days remaining toward a key milestone', defaultSize: 'small' }
  ];

  function getNative() {
    return window.Capacitor?.Plugins?.NexoraNative || null;
  }

  function sizeToSpanClass(size) {
    if (size === 'small' || size === 'bento-span-4') return 'bento-span-4';
    if (size === 'medium' || size === 'bento-span-6') return 'bento-span-6';
    if (size === 'wide' || size === 'bento-span-8') return 'bento-span-8';
    return 'bento-span-12';
  }

  function normalizeSizeKey(size) {
    if (size === 'small' || size === 'bento-span-4') return 'small';
    if (size === 'medium' || size === 'bento-span-6') return 'medium';
    if (size === 'wide' || size === 'bento-span-8') return 'wide';
    return 'full';
  }

  // --- INITIALIZATION ---
  document.addEventListener('DOMContentLoaded', () => {
    const state = Storage.getState();
    applyTheme(state.settings?.palettePreset || localStorage.getItem('nexora_theme') || 'obsidian-champagne', false);
    setupNavigation();
    setupHeaderButtons();
    setupNativeBridge();
    updateLiveHeader();

    renderActiveView();
    startTimerEngine();
    startScreenTimeTracker();
    setInterval(updateLiveHeader, 30000);

    window.addEventListener('nexora:data-updated', () => {
      if (activeView === 'home') renderHome();
      if (activeView === 'analytics') renderAnalytics();
    });
  });

  function applyTheme(preset, persist = true) {
    const key = THEME_MAP[preset] ? preset : 'obsidian-champagne';
    document.documentElement.setAttribute('data-ui', key);
    try { localStorage.setItem('nexora_theme', key); } catch (_) {}
    const meta = document.getElementById('nx-meta-theme-color');
    if (meta) meta.setAttribute('content', THEME_MAP[key].meta);
    if (persist) {
      Storage.updateState((s) => { s.settings.palettePreset = key; });
    }
  }

  function updateLiveHeader() {
    const state = Storage.getState();
    const dateEl = document.getElementById('header-date');
    const greetingEl = document.getElementById('header-greeting');
    const avatarEl = document.getElementById('header-avatar');
    const now = new Date();
    const name = (state.profile?.name || 'Friend').trim() || 'Friend';

    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    }
    if (greetingEl) {
      const hr = now.getHours();
      const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
      greetingEl.textContent = `${greet}, ${name}`;
    }
    if (avatarEl) {
      avatarEl.textContent = name.charAt(0).toUpperCase();
    }
  }

  // --- NAVIGATION & SHEETS ---
  function setupNavigation() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const viewId = btn.getAttribute('data-view');
        if (viewId) switchView(viewId);
      });
    });

    const moreBtn = document.getElementById('open-more-tab-btn');
    const moreSheet = document.getElementById('more-sheet-backdrop');
    const closeMoreBtn = document.getElementById('close-more-sheet');

    if (moreBtn && moreSheet) {
      moreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        moreSheet.classList.remove('hidden');
      });
    }
    if (closeMoreBtn && moreSheet) {
      closeMoreBtn.addEventListener('click', () => moreSheet.classList.add('hidden'));
    }
    if (moreSheet) {
      moreSheet.addEventListener('click', (e) => {
        if (e.target === moreSheet) moreSheet.classList.add('hidden');
      });
    }

    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        moreSheet?.classList.add('hidden');
      }
    });
  }

  function setupHeaderButtons() {
    document.getElementById('header-profile-btn')?.addEventListener('click', openProfileModal);
    document.getElementById('header-search-btn')?.addEventListener('click', openSearchModal);
    document.getElementById('header-hub-btn')?.addEventListener('click', openQuickHubModal);
  }

  async function setupNativeBridge() {
    window.addEventListener('nx-native-action', (e) => handleNativeAction(e.detail?.action));
    window.addEventListener('nx-native-task-complete', (e) => {
      const taskId = e.detail?.taskId;
      if (!taskId) return;
      Storage.updateState((s) => {
        const t = s.timetable.tasks.find((x) => x.id === taskId);
        if (t) t.done = true;
      });
      showToast('Task marked complete');
      renderActiveView();
    });

    window.addEventListener('nx-hardware-back-pressed', () => {
      const modal = document.getElementById('modal-backdrop');
      const sheet = document.getElementById('more-sheet-backdrop');
      if (modal && !modal.classList.contains('hidden')) {
        closeModal();
        return;
      }
      if (sheet && !sheet.classList.contains('hidden')) {
        sheet.classList.add('hidden');
        return;
      }
      if (activeView === 'home' && isEditingCanvas) {
        isEditingCanvas = false;
        renderHome();
        return;
      }
      if (activeView !== 'home') {
        switchView('home');
        return;
      }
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
    else if (action === 'log_workout') { switchView('fitness'); window.NexoraFitness?.openNewWorkoutModal?.(); }
  }

  function switchView(viewId) {
    activeView = viewId;
    document.querySelectorAll('.dashboard-view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.mobile-nav-btn, .desktop-nav-links .nav-item-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
    });

    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
    haptic(6);
    renderActiveView();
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

  // --- METRICS HELPERS ---
  function getTodayStudyMinutes(state) {
    const today = todayStr();
    return (state.study?.sessions || [])
      .filter((s) => s.date === today)
      .reduce((acc, s) => acc + (Number(s.minutes) || 0), 0);
  }

  function getTodayStats(state) {
    const today = todayStr();
    const todayTasks = (state.timetable?.tasks || []).filter((t) => (t.date || today) === today);
    const tasksDone = todayTasks.filter((t) => t.done).length;
    const taskPct = todayTasks.length ? Math.round((tasksDone / todayTasks.length) * 100) : 100;

    const habits = state.habits?.items || [];
    const habitsDone = habits.filter((h) => h.completedDates?.[today]).length;
    const habitPct = habits.length ? Math.round((habitsDone / habits.length) * 100) : 0;

    const studyMins = getTodayStudyMinutes(state);
    const studyTarget = Math.max(1, state.study?.dailyTargetMinutes || 360);
    const studyPct = Math.min(100, Math.round((studyMins / studyTarget) * 100));

    const score = Math.round(studyPct * 0.4 + habitPct * 0.35 + taskPct * 0.25);
    const screenMins = state.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0;
    const fitStreak = window.NexoraFitness?.getStreak?.() || 0;
    const fitLogs = window.NexoraFitness?.getLogs?.() || {};
    const fitDoneToday = Boolean(fitLogs[today]);

    return { today, todayTasks, tasksDone, taskPct, habits, habitsDone, habitPct, studyMins, studyTarget, studyPct, score, screenMins, fitStreak, fitDoneToday };
  }

  function formatStudyHours(mins) {
    return (mins / 60).toFixed(1) + 'h';
  }

  function formatMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  // --- HOME DASHBOARD & BENTO CUSTOMIZATION ---
  function renderHome() {
    const container = document.getElementById('view-home');
    if (!container) return;

    const state = Storage.getState();
    const stats = getTodayStats(state);
    const widgets = (state.homeLayout?.widgets || []).filter((w) => w.visible !== false);

    container.innerHTML = `
      <div class="home-section-header">
        <h2 class="home-section-title">Home</h2>
        <button type="button" class="btn-canvas-customize ${isEditingCanvas ? 'is-editing' : ''}" id="btn-toggle-edit-mode" aria-label="${isEditingCanvas ? 'Done editing' : 'Edit widgets'}">
          ${isEditingCanvas ? Icons.check : Icons.edit}
          <span>${isEditingCanvas ? 'Done' : 'Edit'}</span>
        </button>
      </div>

      <div class="home-bento-grid ${isEditingCanvas ? 'active-canvas-edit' : ''}">
        ${widgets.map((w, idx) => renderWidgetCard(w, idx, widgets.length, state, stats)).join('')}
        ${isEditingCanvas ? `
          <button type="button" class="bento-card bento-span-4 bento-add-widget-card" id="btn-add-widget-card">
            <div class="add-widget-icon">+</div>
            <div class="add-widget-title">Add Widget</div>
            <div class="add-widget-sub">Add or restore cards</div>
          </button>
        ` : ''}
      </div>
    `;

    bindHomeEvents();
  }

  function renderWidgetCard(w, index, total, state, stats) {
    const spanClass = sizeToSpanClass(w.size);
    const sizeKey = normalizeSizeKey(w.size);

    const editControls = `
      <div class="widget-edit-actions">
        <div class="widget-size-toggles" role="group" aria-label="Widget size">
          <button type="button" class="size-toggle-pill ${sizeKey === 'small' ? 'active' : ''}" data-resize-widget="${escapeHtml(w.id)}" data-size="small">S</button>
          <button type="button" class="size-toggle-pill ${sizeKey === 'medium' ? 'active' : ''}" data-resize-widget="${escapeHtml(w.id)}" data-size="medium">M</button>
          <button type="button" class="size-toggle-pill ${sizeKey === 'wide' ? 'active' : ''}" data-resize-widget="${escapeHtml(w.id)}" data-size="wide">L</button>
          <button type="button" class="size-toggle-pill ${sizeKey === 'full' ? 'active' : ''}" data-resize-widget="${escapeHtml(w.id)}" data-size="full">Full</button>
        </div>
        ${index > 0 ? `<button type="button" class="widget-ctrl-btn" data-move-widget="${escapeHtml(w.id)}" data-dir="-1" title="Move Left">‹</button>` : ''}
        ${index < total - 1 ? `<button type="button" class="widget-ctrl-btn" data-move-widget="${escapeHtml(w.id)}" data-dir="1" title="Move Right">›</button>` : ''}
        <button type="button" class="widget-ctrl-btn danger" data-remove-widget="${escapeHtml(w.id)}" title="Remove Widget">×</button>
      </div>
    `;

    let body = '';
    if (w.type === 'focus_hub') {
      const dashOffset = Math.round(264 - (264 * stats.score) / 100);
      body = `
        <div class="focus-hero-inner">
          <div class="hero-dial-wrap">
            <svg class="hero-dial-svg" viewBox="0 0 100 100">
              <circle class="hero-dial-track" cx="50" cy="50" r="42" />
              <circle class="hero-dial-bar" cx="50" cy="50" r="42" stroke-dasharray="264" stroke-dashoffset="${dashOffset}" />
            </svg>
            <div>
              <div class="hero-dial-val">${stats.score}%</div>
              <div style="font-size:0.78rem;color:var(--taupe);font-weight:700;">DAILY ALIGNMENT</div>
            </div>
          </div>
          <div>
            <div style="font-size:1.1rem;font-weight:700;">${formatStudyHours(stats.studyMins)} / ${formatStudyHours(stats.studyTarget)}</div>
            <div style="font-size:0.82rem;color:var(--ink-soft);margin-top:0.2rem;">Study Target Achieved</div>
          </div>
        </div>
        <div class="bento-action-dock">
          <button type="button" class="dock-btn" data-home-action="add_task">
            <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>New Task</span>
          </button>
          <button type="button" class="dock-btn" data-home-action="add_habit">
            <svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span>New Habit</span>
          </button>
          <button type="button" class="dock-btn" data-home-action="go_study">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Timer</span>
          </button>
          <button type="button" class="dock-btn" data-home-action="go_fitness">
            <svg viewBox="0 0 24 24"><path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12"/></svg>
            <span>Workout</span>
          </button>
        </div>
      `;
    } else if (w.type === 'daily_score') {
      body = `
        <div style="display:flex;align-items:baseline;justify-content:space-between;">
          <div style="font-family:var(--font-serif);font-size:2.4rem;font-weight:700;color:var(--accent-primary);">${stats.score}</div>
          <span style="font-size:0.8rem;color:var(--taupe);">/ 100 pts</span>
        </div>
        <div style="font-size:0.8rem;color:var(--ink-soft);">Study ${stats.studyPct}% • Habits ${stats.habitPct}% • Tasks ${stats.taskPct}%</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_analytics" style="align-self:flex-start;">View Breakdown</button>
      `;
    } else if (w.type === 'momentum') {
      body = `
        <div style="display:flex;flex-direction:column;gap:0.65rem;margin:auto 0;">
          <div class="flex-between">
            <span style="font-size:0.84rem;color:var(--ink-soft);">Fitness Streak</span>
            <span style="font-weight:800;color:var(--accent-primary);">🔥 ${stats.fitStreak} Days</span>
          </div>
          <div class="flex-between">
            <span style="font-size:0.84rem;color:var(--ink-soft);">App Time Today</span>
            <span style="font-weight:800;color:var(--ink);">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</span>
          </div>
          <div class="flex-between">
            <span style="font-size:0.84rem;color:var(--ink-soft);">Habit Score</span>
            <span style="font-weight:800;color:var(--accent-tertiary);">${stats.habitPct}%</span>
          </div>
        </div>
      `;
    } else if (w.type === 'timetable') {
      const list = stats.todayTasks.slice(0, 5);
      body = `
        <div class="flex-between">
          <span style="font-size:0.82rem;color:var(--ink-soft);">${stats.tasksDone}/${stats.todayTasks.length} completed today</span>
          <button type="button" class="btn btn-ghost btn-sm" data-home-action="add_task">+ Add Task</button>
        </div>
        <div>
          ${list.length ? list.map((t) => `
            <div class="tt-item-card">
              <div class="tt-item-left">
                <button type="button" class="tt-check-circle ${t.done ? 'checked' : ''}" data-home-task-toggle="${escapeHtml(t.id)}" aria-label="Toggle task">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.92rem;${t.done ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                  <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(t.time || 'Anytime')}</div>
                </div>
              </div>
            </div>
          `).join('') : `<div style="font-size:0.86rem;color:var(--taupe);padding:0.4rem 0;">No tasks scheduled for today yet.</div>`}
        </div>
      `;
    } else if (w.type === 'study') {
      const timer = state.study?.timer || {};
      body = `
        <div style="font-family:var(--font-serif);font-size:1.85rem;font-weight:700;">${formatStudyHours(stats.studyMins)} <span style="font-size:0.95rem;color:var(--taupe);">/ ${formatStudyHours(stats.studyTarget)}</span></div>
        <div style="font-size:0.8rem;color:var(--ink-soft);">Timer: ${timer.status === 'running' ? `Running (${formatMMSS(timer.remainingSeconds)})` : `${state.study?.studyDurationMinutes || 50}m Focus Ready`}</div>
        <button type="button" class="btn btn-primary btn-sm" data-home-action="go_study" style="align-self:flex-start;">Open Timer</button>
      `;
    } else if (w.type === 'fitness') {
      body = `
        <div style="font-weight:700;font-size:1.05rem;">${stats.fitDoneToday ? 'Today’s Session Complete ✓' : 'Training Scheduled Today'}</div>
        <div style="font-size:0.82rem;color:var(--accent-tertiary);font-weight:700;">⚡ ${stats.fitStreak} Day Active Streak</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_fitness" style="align-self:flex-start;">Open Fitness</button>
      `;
    } else if (w.type === 'habits') {
      const topHabits = stats.habits.slice(0, 4);
      body = `
        <div style="font-size:0.82rem;color:var(--ink-soft);">${stats.habitsDone} of ${stats.habits.length} habits complete (${stats.habitPct}%)</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${topHabits.map((h) => {
            const done = Boolean(h.completedDates?.[stats.today]);
            return `<button type="button" class="pill-tab ${done ? 'active' : ''}" data-home-habit-toggle="${escapeHtml(h.id)}">${done ? '✓ ' : ''}${escapeHtml(h.name)}</button>`;
          }).join('')}
        </div>
      `;
    } else if (w.type === 'screentime') {
      body = `
        <div style="font-family:var(--font-serif);font-size:1.9rem;font-weight:700;">${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div>
        <div style="font-size:0.8rem;color:var(--taupe);">Active Nexora workspace time today</div>
        <button type="button" class="btn btn-ghost btn-sm" data-home-action="go_analytics" style="align-self:flex-start;">Analytics</button>
      `;
    } else if (w.type === 'note') {
      const noteText = w.config?.text || 'Stay focused on high-leverage work today.';
      body = `
        <div style="font-size:0.9rem;color:var(--ink-soft);white-space:pre-wrap;line-height:1.5;">${escapeHtml(noteText)}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-edit-note-widget="${escapeHtml(w.id)}" style="align-self:flex-start;">Edit Note</button>
      `;
    } else if (w.type === 'countdown') {
      const label = w.config?.label || 'Target Milestone';
      const targetDate = w.config?.targetDate || addDays(stats.today, 30);
      const rawDiff = Math.ceil((new Date(targetDate) - new Date(stats.today)) / 86400000);
      const diffText = Number.isFinite(rawDiff) ? (rawDiff >= 0 ? `${rawDiff}d` : 'Reached') : '--';
      body = `
        <div style="font-family:var(--font-serif);font-size:2rem;font-weight:700;color:var(--accent-primary);">${diffText}</div>
        <div style="font-size:0.84rem;font-weight:700;">${escapeHtml(label)}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
          <span style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(targetDate)}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-edit-countdown-widget="${escapeHtml(w.id)}">Set</button>
        </div>
      `;
    }

    return `
      <div class="bento-card ${spanClass}" data-widget-card="${escapeHtml(w.id)}">
        <div class="widget-micro-bar">
          <span class="widget-label-badge">${escapeHtml(w.title)}</span>
          ${editControls}
        </div>
        ${body}
      </div>
    `;
  }

  function bindHomeEvents() {
    document.getElementById('btn-toggle-edit-mode')?.addEventListener('click', () => {
      isEditingCanvas = !isEditingCanvas;
      haptic(8);
      renderHome();
    });

    document.getElementById('btn-add-widget-card')?.addEventListener('click', openAddWidgetModal);

    document.querySelectorAll('[data-resize-widget]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wId = btn.getAttribute('data-resize-widget');
        const newSize = btn.getAttribute('data-size');
        Storage.updateState((s) => {
          const w = s.homeLayout.widgets.find((x) => x.id === wId);
          if (w) w.size = newSize;
        });
        haptic(8);
        renderHome();
      });
    });

    document.querySelectorAll('[data-move-widget]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wId = btn.getAttribute('data-move-widget');
        const dir = Number(btn.getAttribute('data-dir'));
        Storage.updateState((s) => {
          const visibleList = s.homeLayout.widgets.filter((x) => x.visible !== false);
          const pos = visibleList.findIndex((x) => x.id === wId);
          const targetPos = pos + dir;
          if (pos < 0 || targetPos < 0 || targetPos >= visibleList.length) return;
          const aId = visibleList[pos].id;
          const bId = visibleList[targetPos].id;
          const idxA = s.homeLayout.widgets.findIndex((x) => x.id === aId);
          const idxB = s.homeLayout.widgets.findIndex((x) => x.id === bId);
          const tmp = s.homeLayout.widgets[idxA];
          s.homeLayout.widgets[idxA] = s.homeLayout.widgets[idxB];
          s.homeLayout.widgets[idxB] = tmp;
        });
        haptic(8);
        renderHome();
      });
    });

    document.querySelectorAll('[data-remove-widget]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wId = btn.getAttribute('data-remove-widget');
        Storage.updateState((s) => {
          const idx = s.homeLayout.widgets.findIndex((x) => x.id === wId);
          if (idx === -1) return;
          const w = s.homeLayout.widgets[idx];
          if (w.type === 'note' || w.type === 'countdown' || w.id.startsWith('w_custom_')) {
            s.homeLayout.widgets.splice(idx, 1);
          } else {
            w.visible = false;
          }
        });
        showToast('Widget hidden from Home');
        renderHome();
      });
    });

    document.querySelectorAll('[data-home-task-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tId = btn.getAttribute('data-home-task-toggle');
        Storage.updateState((s) => {
          const t = s.timetable.tasks.find((x) => x.id === tId);
          if (t) t.done = !t.done;
        });
        haptic(10);
        renderHome();
      });
    });

    document.querySelectorAll('[data-home-habit-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hId = btn.getAttribute('data-home-habit-toggle');
        const today = todayStr();
        Storage.updateState((s) => {
          const h = s.habits.items.find((x) => x.id === hId);
          if (h) {
            h.completedDates = h.completedDates || {};
            h.completedDates[today] = !h.completedDates[today];
          }
        });
        haptic(10);
        renderHome();
      });
    });

    document.querySelectorAll('[data-home-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-home-action');
        if (act === 'add_task') openTaskModal();
        else if (act === 'add_habit') openHabitModal();
        else if (act === 'go_study') switchView('study');
        else if (act === 'go_fitness') switchView('fitness');
        else if (act === 'go_analytics') switchView('analytics');
      });
    });

    document.querySelectorAll('[data-edit-note-widget]').forEach((btn) => {
      btn.addEventListener('click', () => openNoteWidgetModal(btn.getAttribute('data-edit-note-widget')));
    });

    document.querySelectorAll('[data-edit-countdown-widget]').forEach((btn) => {
      btn.addEventListener('click', () => openCountdownWidgetModal(btn.getAttribute('data-edit-countdown-widget')));
    });
  }

  function openAddWidgetModal() {
    const state = Storage.getState();
    const existing = state.homeLayout?.widgets || [];
    const hiddenWidgets = existing.filter((w) => w.visible === false);

    openModal({
      title: 'Add Widget',
      bodyHtml: `
        ${hiddenWidgets.length ? `
          <div class="form-group">
            <label class="form-label">Restore Hidden Widgets</label>
            <div style="display:flex;flex-direction:column;gap:0.55rem;">
              ${hiddenWidgets.map((w) => `
                <div class="catalog-widget-card">
                  <div>
                    <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(w.title)}</div>
                    <div style="font-size:0.76rem;color:var(--taupe);">Previously hidden</div>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-restore-widget="${escapeHtml(w.id)}">Restore</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        <div class="form-group">
          <label class="form-label">Widget Catalog</label>
          <div style="display:flex;flex-direction:column;gap:0.55rem;">
            ${WIDGET_CATALOG.map((item) => `
              <div class="catalog-widget-card">
                <div>
                  <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(item.title)}</div>
                  <div style="font-size:0.76rem;color:var(--taupe);">${escapeHtml(item.desc)}</div>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-add-catalog="${escapeHtml(item.type)}">+ Add</button>
              </div>
            `).join('')}
          </div>
        </div>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('[data-restore-widget]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.getAttribute('data-restore-widget');
            Storage.updateState((s) => {
              const w = s.homeLayout.widgets.find((x) => x.id === id);
              if (w) w.visible = true;
            });
            closeModal();
            showToast('Widget restored');
            renderHome();
          });
        });
        bodyEl.querySelectorAll('[data-add-catalog]').forEach((b) => {
          b.addEventListener('click', () => {
            const type = b.getAttribute('data-add-catalog');
            const spec = WIDGET_CATALOG.find((c) => c.type === type);
            if (!spec) return;
            Storage.updateState((s) => {
              const existingHidden = s.homeLayout.widgets.find((x) => x.type === type && x.visible === false);
              if (existingHidden) {
                existingHidden.visible = true;
              } else {
                s.homeLayout.widgets.push({
                  id: uid('w_custom'),
                  type: spec.type,
                  title: spec.title,
                  size: spec.defaultSize,
                  visible: true,
                  config: {}
                });
              }
            });
            closeModal();
            showToast(`${spec.title} added`);
            renderHome();
          });
        });
      }
    });
  }

  function openNoteWidgetModal(widgetId) {
    const state = Storage.getState();
    const w = state.homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    openModal({
      title: 'Edit Pinned Note',
      bodyHtml: `
        <form id="form-widget-note" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Note Content</label>
            <textarea id="wn-text" class="input-field" rows="4" required>${escapeHtml(w.config?.text || '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary">Save Note</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#form-widget-note').addEventListener('submit', (e) => {
          e.preventDefault();
          const text = bodyEl.querySelector('#wn-text').value;
          Storage.updateState((s) => {
            const target = s.homeLayout.widgets.find((x) => x.id === widgetId);
            if (target) {
              target.config = target.config || {};
              target.config.text = text;
            }
          });
          closeModal();
          renderHome();
        });
      }
    });
  }

  function openCountdownWidgetModal(widgetId) {
    const state = Storage.getState();
    const w = state.homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    openModal({
      title: 'Goal Countdown',
      bodyHtml: `
        <form id="form-widget-countdown" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Milestone Name</label>
            <input type="text" id="wc-label" class="input-field" value="${escapeHtml(w.config?.label || 'Target Milestone')}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Target Date</label>
            <input type="date" id="wc-date" class="input-field" value="${escapeHtml(w.config?.targetDate || addDays(todayStr(), 30))}" required />
          </div>
          <button type="submit" class="btn btn-primary">Save Countdown</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#form-widget-countdown').addEventListener('submit', (e) => {
          e.preventDefault();
          const label = bodyEl.querySelector('#wc-label').value.trim();
          const targetDate = bodyEl.querySelector('#wc-date').value;
          Storage.updateState((s) => {
            const target = s.homeLayout.widgets.find((x) => x.id === widgetId);
            if (target) {
              target.config = target.config || {};
              target.config.label = label;
              target.config.targetDate = targetDate;
            }
          });
          closeModal();
          renderHome();
        });
      }
    });
  }

  // --- TIMETABLE DASHBOARD ---
  function renderTimetable() {
    const container = document.getElementById('view-timetable');
    if (!container) return;

    const state = Storage.getState();
    const selectedDate = state.timetable?.selectedDate || todayStr();
    const allTasks = (state.timetable?.tasks || []).filter((t) => (t.date || todayStr()) === selectedDate);
    allTasks.sort((a, b) => parseTimeToMins(a.time || '23:59') - parseTimeToMins(b.time || '23:59'));

    const filtered = allTasks.filter((t) => {
      if (timetableFilter === 'pending') return !t.done;
      if (timetableFilter === 'done') return t.done;
      return true;
    });
    const doneCount = allTasks.filter((t) => t.done).length;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Timetable</h2>
          <div class="header-date">${escapeHtml(formatDateDisplay(selectedDate))}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="tt-add-btn">+ New Task</button>
      </div>

      <div class="glass-card" style="padding:1rem;">
        <div class="flex-between" style="flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="tt-prev-day">${Icons.chevronLeft}</button>
            <span style="display:inline-flex;min-width:155px;max-width:190px;">
              <input type="date" id="tt-date-picker" value="${escapeHtml(selectedDate)}" />
            </span>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-next-day">${Icons.chevronRight}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-today-btn">Today</button>
          </div>
          <div class="segmented-pill-row" style="width:auto;min-width:220px;">
            <button type="button" class="segmented-pill-item ${timetableFilter === 'all' ? 'active' : ''}" data-tt-filter="all">All (${allTasks.length})</button>
            <button type="button" class="segmented-pill-item ${timetableFilter === 'pending' ? 'active' : ''}" data-tt-filter="pending">Pending</button>
            <button type="button" class="segmented-pill-item ${timetableFilter === 'done' ? 'active' : ''}" data-tt-filter="done">Done (${doneCount})</button>
          </div>
        </div>
      </div>

      <div class="glass-card" style="padding:1.15rem;">
        ${filtered.length ? filtered.map((t) => `
          <div class="tt-item-card">
            <div class="tt-item-left">
              <button type="button" class="tt-check-circle ${t.done ? 'checked' : ''}" data-tt-toggle="${escapeHtml(t.id)}" aria-label="Toggle task">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
              </button>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:0.98rem;${t.done ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${escapeHtml(t.title)}</div>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;font-size:0.76rem;color:var(--taupe);margin-top:0.15rem;">
                  <span>${escapeHtml(t.time || 'Anytime')}</span>
                  ${t.duration ? `<span>• ${escapeHtml(t.duration)}m</span>` : ''}
                  ${t.category ? `<span>• ${escapeHtml(t.category)}</span>` : ''}
                  ${t.priority ? `<span>• ${escapeHtml(t.priority)}</span>` : ''}
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.4rem;flex-shrink:0;">
              <button type="button" class="btn btn-ghost btn-sm" data-tt-focus="${escapeHtml(t.id)}" title="Focus on this task">Focus</button>
              <button type="button" class="icon-btn" data-tt-edit="${escapeHtml(t.id)}" style="min-width:34px;height:34px;" aria-label="Edit">${Icons.edit}</button>
              <button type="button" class="icon-btn" data-tt-del="${escapeHtml(t.id)}" style="min-width:34px;height:34px;" aria-label="Delete">${Icons.trash}</button>
            </div>
          </div>
        `).join('') : `
          <div style="text-align:center;padding:2rem 1rem;color:var(--taupe);">
            No tasks scheduled for ${escapeHtml(formatDateDisplay(selectedDate))}. Tap "+ New Task" to plan your day.
          </div>
        `}
      </div>
    `;

    Utils.upgradeAllControls();

    document.getElementById('tt-add-btn')?.addEventListener('click', () => openTaskModal(null, selectedDate));
    document.getElementById('tt-prev-day')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, -1); });
      renderTimetable();
    });
    document.getElementById('tt-next-day')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.timetable.selectedDate = addDays(selectedDate, 1); });
      renderTimetable();
    });
    document.getElementById('tt-today-btn')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.timetable.selectedDate = todayStr(); });
      renderTimetable();
    });
    document.getElementById('tt-date-picker')?.addEventListener('change', (e) => {
      if (e.target.value) {
        Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; });
        renderTimetable();
      }
    });
    document.querySelectorAll('[data-tt-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        timetableFilter = b.getAttribute('data-tt-filter');
        renderTimetable();
      });
    });
    document.querySelectorAll('[data-tt-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-tt-toggle');
        Storage.updateState((s) => {
          const t = s.timetable.tasks.find((x) => x.id === id);
          if (t) t.done = !t.done;
        });
        haptic(10);
        renderTimetable();
      });
    });
    document.querySelectorAll('[data-tt-edit]').forEach((b) => {
      b.addEventListener('click', () => openTaskModal(b.getAttribute('data-tt-edit')));
    });
    document.querySelectorAll('[data-tt-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-tt-del');
        Storage.updateState((s) => {
          s.timetable.tasks = s.timetable.tasks.filter((x) => x.id !== id);
        });
        showToast('Task removed');
        renderTimetable();
      });
    });
    document.querySelectorAll('[data-tt-focus]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-tt-focus');
        Storage.updateState((s) => { s.study.timer.linkedTaskId = id; });
        switchView('study');
      });
    });
  }

  function openTaskModal(taskId = null, defaultDate = null) {
    const state = Storage.getState();
    const existing = taskId ? state.timetable.tasks.find((t) => t.id === taskId) : null;
    let selectedPriority = existing?.priority || 'Medium';

    openModal({
      title: existing ? 'Edit Scheduled Task' : 'Add Scheduled Task',
      bodyHtml: `
        <form id="form-clean-task" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Task Title *</label>
            <input type="text" id="task-title-input" class="input-field" value="${escapeHtml(existing?.title || '')}" placeholder="e.g. Deep Work: System Architecture" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Date</label>
              <input type="date" id="task-date-input" class="input-field" value="${escapeHtml(existing?.date || defaultDate || state.timetable?.selectedDate || todayStr())}" />
            </div>
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <input type="time" id="task-time-input" class="input-field" value="${escapeHtml(existing?.time || '09:00')}" />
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
            <label class="form-label">Priority</label>
            <div class="segmented-pill-row" id="task-priority-pills">
              ${['Low', 'Medium', 'High'].map((p) => `<button type="button" class="segmented-pill-item ${selectedPriority === p ? 'active' : ''}" data-val="${p}">${p}</button>`).join('')}
            </div>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Add to Timetable'}</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('#task-priority-pills .segmented-pill-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            bodyEl.querySelectorAll('#task-priority-pills .segmented-pill-item').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            selectedPriority = btn.getAttribute('data-val');
          });
        });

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
              if (t) Object.assign(t, { title, date, time, duration, category, priority: selectedPriority });
            } else {
              s.timetable.tasks.unshift({ id: uid('task'), title, date, time, duration, category, priority: selectedPriority, done: false });
            }
          });
          closeModal();
          showToast(existing ? 'Task updated' : 'Task added to Timetable');
          renderActiveView();
        });
      }
    });
  }

  // --- STUDY TIMER & DISTRACTION SHIELD ---
  function startTimerEngine() {
    if (studyTickInterval) clearInterval(studyTickInterval);
    studyTickInterval = setInterval(() => {
      const state = Storage.getState();
      const timer = state.study?.timer;
      if (!timer || timer.status !== 'running' || !timer.endTimestamp) return;

      const rem = Math.max(0, Math.ceil((timer.endTimestamp - Date.now()) / 1000));
      timer.remainingSeconds = rem;
      Storage.saveState(state);

      const readout = document.getElementById('study-readout-el');
      const ring = document.getElementById('study-ring-el');
      if (readout) readout.textContent = formatMMSS(rem);
      if (ring) {
        const totalSecs = (timer.phase === 'break' ? state.study.breakDurationMinutes : state.study.studyDurationMinutes) * 60;
        const pct = Math.max(0, Math.min(1, rem / Math.max(1, totalSecs)));
        ring.setAttribute('stroke-dashoffset', String(Math.round(565 * (1 - pct))));
      }

      if (rem <= 0) completeStudyPhase();
    }, 1000);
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
    if (activeView === 'study') renderStudy();
  }

  function pauseStudyTimer() {
    Storage.updateState((s) => {
      const t = s.study.timer;
      if (t.status === 'running' && t.endTimestamp) {
        t.remainingSeconds = Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      }
      t.endTimestamp = null;
      t.status = 'paused';
    });
    if (activeView === 'study') renderStudy();
  }

  function resetStudyTimer(phase = null) {
    Storage.updateState((s) => {
      const nextPhase = phase || s.study.timer.phase || 'study';
      const mins = nextPhase === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes;
      s.study.timer.phase = nextPhase;
      s.study.timer.status = 'idle';
      s.study.timer.endTimestamp = null;
      s.study.timer.remainingSeconds = mins * 60;
    });
    if (activeView === 'study') renderStudy();
  }

  function completeStudyPhase() {
    const state = Storage.getState();
    const wasStudy = state.study.timer.phase !== 'break';
    const loggedMins = wasStudy ? state.study.studyDurationMinutes : 0;

    Storage.updateState((s) => {
      if (wasStudy) {
        s.study.sessions.unshift({
          id: uid('ses'),
          date: todayStr(),
          minutes: loggedMins,
          taskId: s.study.timer.linkedTaskId || null,
          completedAt: new Date().toISOString()
        });
      }
      const nextPhase = wasStudy ? 'break' : 'study';
      const nextMins = nextPhase === 'break' ? s.study.breakDurationMinutes : s.study.studyDurationMinutes;
      s.study.timer.phase = nextPhase;
      s.study.timer.remainingSeconds = nextMins * 60;
      if (s.study.autoStartNext) {
        s.study.timer.status = 'running';
        s.study.timer.endTimestamp = Date.now() + nextMins * 60 * 1000;
      } else {
        s.study.timer.status = 'idle';
        s.study.timer.endTimestamp = null;
      }
    });

    haptic(30);
    showToast(wasStudy ? `Focus session complete! +${loggedMins}m logged` : 'Break finished! Ready for focus');
    if (activeView === 'study') renderStudy();
    else if (activeView === 'home') renderHome();
    else if (activeView === 'analytics') renderAnalytics();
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
    const tasks = state.timetable?.tasks || [];
    const distraction = study.distraction || {};
    const todaySessions = (study.sessions || []).filter((s) => s.date === todayStr());

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Study Timer</h2>
          <div class="header-date">Today: ${todayMins}m / ${study.dailyTargetMinutes}m (${formatStudyHours(todayMins)})</div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="study-config-btn">Settings</button>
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
            <div style="font-size:0.74rem;color:var(--taupe);text-transform:uppercase;letter-spacing:0.1em;">${timer.phase === 'break' ? 'RECOVERY' : 'DEEP FOCUS'}</div>
          </div>
        </div>

        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;justify-content:center;">
          ${timer.status === 'running'
            ? `<button type="button" class="btn btn-primary" id="study-pause-btn">Pause</button>`
            : `<button type="button" class="btn btn-primary" id="study-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
          <button type="button" class="btn btn-ghost" id="study-reset-btn">Reset</button>
          <button type="button" class="btn btn-ghost" id="study-complete-now-btn">Log Now</button>
        </div>

        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="pill-tab" data-preset="25,5">25 / 5</button>
          <button type="button" class="pill-tab" data-preset="50,10">50 / 10</button>
          <button type="button" class="pill-tab" data-preset="90,15">90 / 15</button>
        </div>

        <div class="form-group" style="width:100%;max-width:360px;text-align:left;">
          <label class="form-label" for="study-linked-task">Linked Task</label>
          <select id="study-linked-task">
            <option value="">No linked task</option>
            ${tasks.map((t) => `<option value="${escapeHtml(t.id)}" ${timer.linkedTaskId === t.id ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.85rem;">
        <div class="flex-between">
          <div>
            <div style="font-weight:700;font-size:1.05rem;">Nexora Focus Shield</div>
            <div style="font-size:0.78rem;color:var(--taupe);">Distraction & website blocker for Android native & focus rules</div>
          </div>
          <div style="display:flex;gap:0.45rem;">
            <button type="button" class="btn btn-primary btn-sm" id="shield-start-btn">Activate Shield</button>
            <button type="button" class="btn btn-ghost btn-sm" id="shield-stop-btn">Stop</button>
          </div>
        </div>
        <div class="grid-3">
          <button type="button" class="pill-tab ${distraction.appBlockingEnabled ? 'active' : ''}" id="shield-toggle-apps">App Block: ${distraction.appBlockingEnabled ? 'ON' : 'OFF'}</button>
          <button type="button" class="pill-tab ${distraction.websiteBlockingEnabled ? 'active' : ''}" id="shield-toggle-web">Web Block: ${distraction.websiteBlockingEnabled ? 'ON' : 'OFF'}</button>
          <button type="button" class="pill-tab ${distraction.strictExit ? 'active' : ''}" id="shield-toggle-strict">Strict Mode: ${distraction.strictExit ? 'ON' : 'OFF'}</button>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="shield-apps-btn">Blocked Apps (${(distraction.blockedApps || []).length})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="shield-sites-btn">Blocked Sites (${(distraction.blockedWebsites || []).length})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="shield-perms-btn">Android Permissions</button>
        </div>
      </div>

      <div class="glass-card" style="padding:1.15rem;">
        <div style="font-weight:700;margin-bottom:0.65rem;">Today's Completed Sessions (${todaySessions.length})</div>
        ${todaySessions.length ? todaySessions.slice(0, 6).map((s) => `
          <div class="tt-item-card">
            <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(s.minutes)} min Focus Session</div>
            <div style="font-size:0.76rem;color:var(--taupe);">${new Date(s.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        `).join('') : `<div style="font-size:0.84rem;color:var(--taupe);">Complete or log a session to build today's streak.</div>`}
      </div>
    `;

    Utils.upgradeAllControls();

    document.getElementById('study-start-btn')?.addEventListener('click', startStudyTimer);
    document.getElementById('study-pause-btn')?.addEventListener('click', pauseStudyTimer);
    document.getElementById('study-reset-btn')?.addEventListener('click', () => resetStudyTimer());
    document.getElementById('study-complete-now-btn')?.addEventListener('click', () => {
      if (timer.phase === 'break') resetStudyTimer('study');
      else completeStudyPhase();
    });
    document.getElementById('study-config-btn')?.addEventListener('click', openStudySettingsModal);

    document.querySelectorAll('[data-study-phase]').forEach((b) => {
      b.addEventListener('click', () => resetStudyTimer(b.getAttribute('data-study-phase')));
    });

    document.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [st, br] = b.getAttribute('data-preset').split(',').map(Number);
        Storage.updateState((s) => {
          s.study.studyDurationMinutes = st;
          s.study.breakDurationMinutes = br;
          s.study.timer.status = 'idle';
          s.study.timer.phase = 'study';
          s.study.timer.endTimestamp = null;
          s.study.timer.remainingSeconds = st * 60;
        });
        showToast(`Preset set to ${st}m / ${br}m`);
        renderStudy();
      });
    });

    document.getElementById('study-linked-task')?.addEventListener('change', (e) => {
      Storage.updateState((s) => { s.study.timer.linkedTaskId = e.target.value || null; });
    });

    document.getElementById('shield-toggle-apps')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.distraction.appBlockingEnabled = !s.study.distraction.appBlockingEnabled; });
      renderStudy();
    });
    document.getElementById('shield-toggle-web')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.distraction.websiteBlockingEnabled = !s.study.distraction.websiteBlockingEnabled; });
      renderStudy();
    });
    document.getElementById('shield-toggle-strict')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.distraction.strictExit = !s.study.distraction.strictExit; });
      renderStudy();
    });

    document.getElementById('shield-sites-btn')?.addEventListener('click', openBlockedSitesModal);
    document.getElementById('shield-apps-btn')?.addEventListener('click', openBlockedAppsModal);
    document.getElementById('shield-perms-btn')?.addEventListener('click', openAndroidPermsModal);

    document.getElementById('shield-start-btn')?.addEventListener('click', async () => {
      const native = getNative();
      const d = Storage.getState().study.distraction;
      if (!native?.startFocusBlocker) {
        showToast('Shield preferences saved (Native Android required for system-level blocking)');
        return;
      }
      try {
        await native.startFocusBlocker({
          appBlockingEnabled: Boolean(d.appBlockingEnabled),
          websiteBlockingEnabled: Boolean(d.websiteBlockingEnabled),
          strictExit: Boolean(d.strictExit),
          warningMessage: d.warningMessage || 'Stay aligned with your focus session.',
          blockedPackages: d.blockedApps || [],
          blockedWebsites: d.blockedWebsites || []
        });
        showToast('Nexora Focus Shield Activated');
      } catch (err) {
        showToast('Could not activate shield: ' + (err?.message || 'Check permissions'));
      }
    });

    document.getElementById('shield-stop-btn')?.addEventListener('click', async () => {
      const native = getNative();
      if (native?.stopFocusBlocker) {
        await native.stopFocusBlocker().catch(() => {});
      }
      showToast('Focus Shield stopped');
    });
  }

  function openStudySettingsModal() {
    const s = Storage.getState().study;
    openModal({
      title: 'Study Timer Settings',
      bodyHtml: `
        <form id="form-study-cfg" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Focus Duration (minutes)</label>
            <input type="number" id="sc-focus" class="input-field" min="5" max="180" value="${s.studyDurationMinutes}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Break Duration (minutes)</label>
            <input type="number" id="sc-break" class="input-field" min="1" max="60" value="${s.breakDurationMinutes}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Daily Study Goal (minutes)</label>
            <input type="number" id="sc-target" class="input-field" min="15" max="960" value="${s.dailyTargetMinutes}" required />
          </div>
          <button type="submit" class="btn btn-primary">Save Settings</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#form-study-cfg').addEventListener('submit', (e) => {
          e.preventDefault();
          const f = Number(bodyEl.querySelector('#sc-focus').value) || 50;
          const b = Number(bodyEl.querySelector('#sc-break').value) || 10;
          const t = Number(bodyEl.querySelector('#sc-target').value) || 360;
          Storage.updateState((st) => {
            st.study.studyDurationMinutes = f;
            st.study.breakDurationMinutes = b;
            st.study.dailyTargetMinutes = t;
            if (st.study.timer.status === 'idle') {
              st.study.timer.remainingSeconds = (st.study.timer.phase === 'break' ? b : f) * 60;
            }
          });
          closeModal();
          showToast('Study settings updated');
          renderStudy();
        });
      }
    });
  }

  function openBlockedSitesModal() {
    const sites = Storage.getState().study.distraction.blockedWebsites || [];
    openModal({
      title: 'Blocked Websites',
      bodyHtml: `
        <form id="form-add-site" style="display:flex;gap:0.5rem;">
          <input type="text" id="new-site-inp" class="input-field" placeholder="e.g. youtube.com" required />
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
        <div id="sites-list" style="display:flex;flex-direction:column;gap:0.45rem;">
          ${sites.map((site) => `
            <div class="catalog-widget-card">
              <span>${escapeHtml(site)}</span>
              <button type="button" class="btn btn-danger btn-sm" data-del-site="${escapeHtml(site)}">Remove</button>
            </div>
          `).join('')}
        </div>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#form-add-site').addEventListener('submit', (e) => {
          e.preventDefault();
          const val = bodyEl.querySelector('#new-site-inp').value.trim().toLowerCase();
          if (!val) return;
          Storage.updateState((s) => {
            if (!s.study.distraction.blockedWebsites.includes(val)) s.study.distraction.blockedWebsites.push(val);
          });
          openBlockedSitesModal();
          renderStudy();
        });
        bodyEl.querySelectorAll('[data-del-site]').forEach((b) => {
          b.addEventListener('click', () => {
            const val = b.getAttribute('data-del-site');
            Storage.updateState((s) => {
              s.study.distraction.blockedWebsites = s.study.distraction.blockedWebsites.filter((x) => x !== val);
            });
            openBlockedSitesModal();
            renderStudy();
          });
        });
      }
    });
  }

  async function openBlockedAppsModal() {
    const native = getNative();
    const blocked = new Set(Storage.getState().study.distraction.blockedApps || []);
    let apps = [];
    if (native?.getInstalledApps) {
      try {
        const res = await native.getInstalledApps();
        apps = res?.apps || [];
      } catch (_) {}
    }

    openModal({
      title: 'Blocked Apps',
      bodyHtml: apps.length ? `
        <div style="display:flex;flex-direction:column;gap:0.45rem;">
          ${apps.map((a) => `
            <button type="button" class="ff-select-opt ${blocked.has(a.package) ? 'active' : ''}" data-pkg="${escapeHtml(a.package)}">
              <span>${escapeHtml(a.name)}</span>
              <span>${blocked.has(a.package) ? 'Blocked' : 'Allow'}</span>
            </button>
          `).join('')}
        </div>
      ` : `
        <form id="form-manual-pkg" style="display:flex;gap:0.5rem;">
          <input type="text" id="pkg-inp" class="input-field" placeholder="Package or app name" required />
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
        <div style="font-size:0.82rem;color:var(--taupe);">Installed apps list loads automatically inside the Android APK.</div>
        <div style="display:flex;flex-direction:column;gap:0.45rem;">
          ${Array.from(blocked).map((p) => `
            <div class="catalog-widget-card">
              <span>${escapeHtml(p)}</span>
              <button type="button" class="btn btn-danger btn-sm" data-del-pkg="${escapeHtml(p)}">Remove</button>
            </div>
          `).join('')}
        </div>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('[data-pkg]').forEach((b) => {
          b.addEventListener('click', () => {
            const pkg = b.getAttribute('data-pkg');
            Storage.updateState((s) => {
              const arr = s.study.distraction.blockedApps || [];
              const i = arr.indexOf(pkg);
              if (i >= 0) arr.splice(i, 1);
              else arr.push(pkg);
              s.study.distraction.blockedApps = arr;
            });
            openBlockedAppsModal();
            renderStudy();
          });
        });
        bodyEl.querySelector('#form-manual-pkg')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = bodyEl.querySelector('#pkg-inp').value.trim();
          if (!val) return;
          Storage.updateState((s) => {
            if (!s.study.distraction.blockedApps.includes(val)) s.study.distraction.blockedApps.push(val);
          });
          openBlockedAppsModal();
          renderStudy();
        });
        bodyEl.querySelectorAll('[data-del-pkg]').forEach((b) => {
          b.addEventListener('click', () => {
            const val = b.getAttribute('data-del-pkg');
            Storage.updateState((s) => {
              s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => x !== val);
            });
            openBlockedAppsModal();
            renderStudy();
          });
        });
      }
    });
  }

  async function openAndroidPermsModal() {
    const native = getNative();
    let perms = { overlay: false, usage: false, accessibility: false };
    if (native?.checkPermissions) {
      try { perms = await native.checkPermissions(); } catch (_) {}
    }
    openModal({
      title: 'Android Shield Permissions',
      bodyHtml: native ? `
        <div class="catalog-widget-card">
          <div><strong>Display Over Apps</strong><div style="font-size:0.78rem;color:var(--taupe);">${perms.overlay ? 'Granted' : 'Missing'}</div></div>
          <button type="button" class="btn btn-ghost btn-sm" id="perm-overlay">Open</button>
        </div>
        <div class="catalog-widget-card">
          <div><strong>Usage Access</strong><div style="font-size:0.78rem;color:var(--taupe);">${perms.usage ? 'Granted' : 'Missing'}</div></div>
          <button type="button" class="btn btn-ghost btn-sm" id="perm-usage">Open</button>
        </div>
        <div class="catalog-widget-card">
          <div><strong>Accessibility Service</strong><div style="font-size:0.78rem;color:var(--taupe);">${perms.accessibility ? 'Granted' : 'Missing'}</div></div>
          <button type="button" class="btn btn-ghost btn-sm" id="perm-a11y">Open</button>
        </div>
      ` : `<div style="font-size:0.9rem;color:var(--ink-soft);">Android system permissions are available when running inside the compiled Nexora Android app.</div>`,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#perm-overlay')?.addEventListener('click', () => native?.openOverlaySettings?.());
        bodyEl.querySelector('#perm-usage')?.addEventListener('click', () => native?.openUsageSettings?.());
        bodyEl.querySelector('#perm-a11y')?.addEventListener('click', () => native?.openAccessibilitySettings?.());
      }
    });
  }

  // --- HABITS DASHBOARD ---
  function getHabitStreak(habit) {
    let streak = 0;
    let cursor = todayStr();
    if (!habit.completedDates?.[cursor]) cursor = addDays(cursor, -1);
    while (habit.completedDates?.[cursor]) {
      streak++;
      cursor = addDays(cursor, -1);
    }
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
    const doneToday = items.filter((h) => h.completedDates?.[today]).length;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Habits</h2>
          <div class="header-date">${doneToday} / ${items.length} Completed Today</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="hab-add-btn">+ New Habit</button>
      </div>

      <div class="pill-tabs-scroll">
        ${groups.map((g) => `<button type="button" class="pill-tab ${habitFilter === g ? 'active' : ''}" data-hab-group="${escapeHtml(g)}">${escapeHtml(g)}</button>`).join('')}
      </div>

      <div class="glass-card" style="padding:1.15rem;">
        ${filtered.length ? filtered.map((h) => {
          const done = Boolean(h.completedDates?.[today]);
          const streak = getHabitStreak(h);
          return `
            <div class="tt-item-card">
              <div class="tt-item-left">
                <button type="button" class="tt-check-circle ${done ? 'checked' : ''}" data-hab-toggle="${escapeHtml(h.id)}" aria-label="Toggle habit">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.98rem;">${escapeHtml(h.name)}</div>
                  <div style="display:flex;gap:0.5rem;flex-wrap:wrap;font-size:0.76rem;color:var(--taupe);margin-top:0.15rem;">
                    <span>${escapeHtml(h.group || 'Anytime')}</span>
                    <span>• ${escapeHtml(h.priority || 'medium')}</span>
                    ${h.reminderTime ? `<span>• ${escapeHtml(h.reminderTime)}</span>` : ''}
                    <span style="color:var(--accent-primary);">• 🔥 ${streak}d</span>
                  </div>
                </div>
              </div>
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="icon-btn" data-hab-edit="${escapeHtml(h.id)}" style="min-width:34px;height:34px;" aria-label="Edit">${Icons.edit}</button>
                <button type="button" class="icon-btn" data-hab-del="${escapeHtml(h.id)}" style="min-width:34px;height:34px;" aria-label="Delete">${Icons.trash}</button>
              </div>
            </div>
          `;
        }).join('') : `<div style="text-align:center;padding:1.8rem;color:var(--taupe);">No habits in this group yet.</div>`}
      </div>
    `;

    document.getElementById('hab-add-btn')?.addEventListener('click', () => openHabitModal());
    document.querySelectorAll('[data-hab-group]').forEach((b) => {
      b.addEventListener('click', () => {
        habitFilter = b.getAttribute('data-hab-group');
        renderHabits();
      });
    });
    document.querySelectorAll('[data-hab-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-hab-toggle');
        Storage.updateState((s) => {
          const h = s.habits.items.find((x) => x.id === id);
          if (h) {
            h.completedDates = h.completedDates || {};
            h.completedDates[today] = !h.completedDates[today];
          }
        });
        haptic(10);
        renderHabits();
      });
    });
    document.querySelectorAll('[data-hab-edit]').forEach((b) => {
      b.addEventListener('click', () => openHabitModal(b.getAttribute('data-hab-edit')));
    });
    document.querySelectorAll('[data-hab-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-hab-del');
        Storage.updateState((s) => {
          s.habits.items = s.habits.items.filter((x) => x.id !== id);
        });
        showToast('Habit deleted');
        renderHabits();
      });
    });
  }

  function openHabitModal(habitId = null) {
    const existing = habitId ? Storage.getState().habits.items.find((h) => h.id === habitId) : null;
    let selectedRoutine = existing?.group || 'Morning';
    let selectedPriority = existing?.priority || 'medium';

    openModal({
      title: existing ? 'Edit Habit' : 'Create New Habit',
      bodyHtml: `
        <form id="form-clean-habit" style="display:flex;flex-direction:column;gap:1.05rem;">
          <div class="form-group">
            <label class="form-label">Habit Name *</label>
            <input type="text" id="habit-name-clean" class="input-field" value="${escapeHtml(existing?.name || '')}" placeholder="e.g. Hydrate on waking" required />
          </div>
          <div class="form-group">
            <label class="form-label">Routine Group</label>
            <div class="segmented-pill-row" id="pill-group-routine">
              ${['Morning', 'Afternoon', 'Evening', 'Anytime'].map((g) => `<button type="button" class="segmented-pill-item ${selectedRoutine === g ? 'active' : ''}" data-val="${g}">${g}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <div class="segmented-pill-row" id="pill-group-priority">
              ${['low', 'medium', 'high'].map((p) => `<button type="button" class="segmented-pill-item ${selectedPriority.toLowerCase() === p ? 'active' : ''}" data-val="${p}">${p.charAt(0).toUpperCase() + p.slice(1)}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Target Time (Optional)</label>
            <input type="time" id="habit-time-clean" class="input-field" value="${escapeHtml(existing?.reminderTime || '07:30')}" />
          </div>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Habit' : 'Create Habit'}</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('#pill-group-routine .segmented-pill-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            bodyEl.querySelectorAll('#pill-group-routine .segmented-pill-item').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            selectedRoutine = btn.getAttribute('data-val');
          });
        });
        bodyEl.querySelectorAll('#pill-group-priority .segmented-pill-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            bodyEl.querySelectorAll('#pill-group-priority .segmented-pill-item').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            selectedPriority = btn.getAttribute('data-val');
          });
        });
        bodyEl.querySelector('#form-clean-habit').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = bodyEl.querySelector('#habit-name-clean').value.trim();
          const reminderTime = bodyEl.querySelector('#habit-time-clean').value || '';
          Storage.updateState((s) => {
            if (existing) {
              const h = s.habits.items.find((x) => x.id === existing.id);
              if (h) Object.assign(h, { name, group: selectedRoutine, priority: selectedPriority, reminderTime });
            } else {
              s.habits.items.push({ id: uid('hab'), name, group: selectedRoutine, priority: selectedPriority, reminderTime, completedDates: {} });
            }
          });
          closeModal();
          showToast(existing ? 'Habit updated' : 'Habit created');
          renderActiveView();
        });
      }
    });
  }

  // --- STYLE STUDIO DASHBOARD ---
  function renderStyleStudio() {
    const container = document.getElementById('view-styleStudio');
    if (!container) return;

    const studio = Storage.getState().styleStudio || { items: [], outfits: [] };
    const items = studio.items || [];
    const outfits = studio.outfits || [];
    const categories = ['All', 'Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'];
    const filteredItems = styleCategoryFilter === 'All' ? items : items.filter((i) => i.category === styleCategoryFilter);

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Style Studio</h2>
          <div class="header-date">${items.length} Pieces • ${outfits.length} Outfits</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="style-primary-add">
          ${styleTab === 'wardrobe' ? '+ Add Piece' : '+ New Outfit'}
        </button>
      </div>

      <div class="segmented-pill-row" style="max-width:320px;">
        <button type="button" class="segmented-pill-item ${styleTab === 'wardrobe' ? 'active' : ''}" data-style-tab="wardrobe">Wardrobe</button>
        <button type="button" class="segmented-pill-item ${styleTab === 'outfits' ? 'active' : ''}" data-style-tab="outfits">Outfits</button>
      </div>

      ${styleTab === 'wardrobe' ? `
        <div class="pill-tabs-scroll">
          ${categories.map((c) => `<button type="button" class="pill-tab ${styleCategoryFilter === c ? 'active' : ''}" data-style-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
        ${filteredItems.length ? `
          <div class="wardrobe-grid">
            ${filteredItems.map((it) => `
              <div class="wardrobe-card">
                <div class="wardrobe-thumb">
                  ${it.image ? `<img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.name)}" />` : Icons.styleStudio}
                </div>
                <div style="padding:0.8rem;display:flex;flex-direction:column;gap:0.35rem;">
                  <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(it.name)}</div>
                  <div style="font-size:0.75rem;color:var(--taupe);">${escapeHtml(it.category)} • ${escapeHtml(it.color || 'Neutral')}</div>
                  <button type="button" class="btn btn-ghost btn-sm" data-del-piece="${escapeHtml(it.id)}" style="margin-top:0.25rem;">Remove</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">Your wardrobe is empty. Tap "+ Add Piece" to catalog your clothing.</div>`}
      ` : `
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          ${outfits.length ? outfits.map((o) => `
            <div class="glass-card" style="padding:1.1rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
              <div>
                <div style="font-weight:700;font-size:1rem;">${escapeHtml(o.name)}</div>
                <div style="font-size:0.78rem;color:var(--taupe);">${escapeHtml(o.occasion || 'Everyday')} • Worn ${o.wearCount || 0}x</div>
                <div style="font-size:0.82rem;color:var(--ink-soft);margin-top:0.25rem;">${escapeHtml((o.pieceNames || []).join(' + ') || 'Custom combination')}</div>
              </div>
              <div style="display:flex;gap:0.45rem;">
                <button type="button" class="btn btn-primary btn-sm" data-wear-outfit="${escapeHtml(o.id)}">Wear Today</button>
                <button type="button" class="btn btn-ghost btn-sm" data-del-outfit="${escapeHtml(o.id)}">Delete</button>
              </div>
            </div>
          `).join('') : `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">No saved outfits yet. Tap "+ New Outfit" to combine wardrobe pieces.</div>`}
        </div>
      `}
    `;

    document.querySelectorAll('[data-style-tab]').forEach((b) => {
      b.addEventListener('click', () => { styleTab = b.getAttribute('data-style-tab'); renderStyleStudio(); });
    });
    document.querySelectorAll('[data-style-cat]').forEach((b) => {
      b.addEventListener('click', () => { styleCategoryFilter = b.getAttribute('data-style-cat'); renderStyleStudio(); });
    });
    document.getElementById('style-primary-add')?.addEventListener('click', () => {
      if (styleTab === 'wardrobe') openAddPieceModal();
      else openAddOutfitModal();
    });
    document.querySelectorAll('[data-del-piece]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-piece');
        Storage.updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== id); });
        renderStyleStudio();
      });
    });
    document.querySelectorAll('[data-wear-outfit]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-wear-outfit');
        Storage.updateState((s) => {
          const o = s.styleStudio.outfits.find((x) => x.id === id);
          if (o) o.wearCount = (o.wearCount || 0) + 1;
        });
        showToast('Logged outfit for today');
        renderStyleStudio();
      });
    });
    document.querySelectorAll('[data-del-outfit]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-outfit');
        Storage.updateState((s) => { s.styleStudio.outfits = s.styleStudio.outfits.filter((x) => x.id !== id); });
        renderStyleStudio();
      });
    });
  }

  function compressImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const max = 360;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = () => resolve('');
        img.src = reader.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function openAddPieceModal() {
    openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `
        <form id="form-style-piece" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Piece Name *</label>
            <input type="text" id="sp-name" class="input-field" placeholder="e.g. Black Merino Turtleneck" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Category</label>
              <select id="sp-cat">
                <option value="Top">Top</option>
                <option value="Bottom">Bottom</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Shoes">Shoes</option>
                <option value="Accessory">Accessory</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Color / Tone</label>
              <input type="text" id="sp-color" class="input-field" placeholder="e.g. Charcoal" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Photo (Optional)</label>
            <input type="file" id="sp-img" class="input-field" accept="image/*" />
          </div>
          <button type="submit" class="btn btn-primary">Save Piece</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#form-style-piece').addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = bodyEl.querySelector('#sp-name').value.trim();
          const category = bodyEl.querySelector('#sp-cat').value;
          const color = bodyEl.querySelector('#sp-color').value.trim() || 'Neutral';
          const file = bodyEl.querySelector('#sp-img').files?.[0];
          const image = file ? await compressImageFile(file) : '';
          Storage.updateState((s) => {
            s.styleStudio.items.unshift({ id: uid('piece'), name, category, color, image });
          });
          closeModal();
          showToast('Piece added to Wardrobe');
          renderStyleStudio();
        });
      }
    });
  }

  function openAddOutfitModal() {
    const pieces = Storage.getState().styleStudio?.items || [];
    const selectedIds = new Set();
    openModal({
      title: 'Create Outfit',
      bodyHtml: `
        <form id="form-style-outfit" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Outfit Name *</label>
            <input type="text" id="so-name" class="input-field" placeholder="e.g. Minimalist Studio Look" required />
          </div>
          <div class="form-group">
            <label class="form-label">Occasion</label>
            <input type="text" id="so-occ" class="input-field" placeholder="e.g. Campus / Work / Evening" />
          </div>
          ${pieces.length ? `
            <div class="form-group">
              <label class="form-label">Select Pieces</label>
              <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                ${pieces.map((p) => `<button type="button" class="pill-tab" data-pick-piece="${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>`).join('')}
              </div>
            </div>
          ` : ''}
          <button type="submit" class="btn btn-primary">Save Outfit</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelectorAll('[data-pick-piece]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.getAttribute('data-pick-piece');
            if (selectedIds.has(id)) { selectedIds.delete(id); b.classList.remove('active'); }
            else { selectedIds.add(id); b.classList.add('active'); }
          });
        });
        bodyEl.querySelector('#form-style-outfit').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = bodyEl.querySelector('#so-name').value.trim();
          const occasion = bodyEl.querySelector('#so-occ').value.trim() || 'Everyday';
          const pieceNames = pieces.filter((p) => selectedIds.has(p.id)).map((p) => p.name);
          Storage.updateState((s) => {
            s.styleStudio.outfits.unshift({ id: uid('fit'), name, occasion, pieceIds: Array.from(selectedIds), pieceNames, wearCount: 0 });
          });
          closeModal();
          showToast('Outfit saved');
          renderStyleStudio();
        });
      }
    });
  }

  // --- ANALYTICS DASHBOARD ---
  async function renderAnalytics() {
    const container = document.getElementById('view-analytics');
    if (!container) return;

    const state = Storage.getState();
    const stats = getTodayStats(state);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const ds = addDays(stats.today, -i);
      const studyM = (state.study?.sessions || []).filter((s) => s.date === ds).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
      const habDone = (state.habits?.items || []).filter((h) => h.completedDates?.[ds]).length;
      const habPct = state.habits?.items?.length ? Math.round((habDone / state.habits.items.length) * 100) : 0;
      const label = new Date(ds + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
      days.push({ ds, label, studyM, habPct });
    }
    const maxStudy = Math.max(60, ...days.map((d) => d.studyM));
    const totalStudy7d = days.reduce((a, b) => a + b.studyM, 0);

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Analytics</h2>
          <div class="header-date">7-Day Performance & Telemetry</div>
        </div>
      </div>

      <div class="grid-4">
        <div class="glass-card" style="padding:1rem;">
          <div class="widget-label-badge">Daily Score</div>
          <div style="font-family:var(--font-serif);font-size:2rem;font-weight:700;color:var(--accent-primary);">${stats.score}%</div>
        </div>
        <div class="glass-card" style="padding:1rem;">
          <div class="widget-label-badge">7d Study</div>
          <div style="font-family:var(--font-serif);font-size:2rem;font-weight:700;">${formatStudyHours(totalStudy7d)}</div>
        </div>
        <div class="glass-card" style="padding:1rem;">
          <div class="widget-label-badge">Habits Today</div>
          <div style="font-family:var(--font-serif);font-size:2rem;font-weight:700;color:var(--accent-tertiary);">${stats.habitPct}%</div>
        </div>
        <div class="glass-card" style="padding:1rem;">
          <div class="widget-label-badge">Fitness Streak</div>
          <div style="font-family:var(--font-serif);font-size:2rem;font-weight:700;">${stats.fitStreak}d</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="glass-card" style="padding:1.25rem;">
          <div class="widget-label-badge">7-Day Study Momentum</div>
          <div class="bar-chart-row">
            ${days.map((d) => {
              const h = Math.max(6, Math.round((d.studyM / maxStudy) * 95));
              return `
                <div class="bar-col" title="${d.ds}: ${d.studyM}m">
                  <div style="font-size:0.68rem;color:var(--taupe);">${d.studyM}m</div>
                  <div class="bar-fill" style="height:${h}px;"></div>
                  <div style="font-size:0.72rem;font-weight:700;color:var(--ink-soft);">${d.label}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="glass-card" style="padding:1.25rem;">
          <div class="widget-label-badge">7-Day Habit Consistency</div>
          <div class="bar-chart-row">
            ${days.map((d) => {
              const h = Math.max(6, Math.round((d.habPct / 100) * 95));
              return `
                <div class="bar-col" title="${d.ds}: ${d.habPct}%">
                  <div style="font-size:0.68rem;color:var(--taupe);">${d.habPct}%</div>
                  <div class="bar-fill" style="height:${h}px;background:var(--accent-secondary);"></div>
                  <div style="font-size:0.72rem;font-weight:700;color:var(--ink-soft);">${d.label}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="glass-card" style="padding:1.25rem;" id="analytics-usage-card">
        <div class="flex-between">
          <div>
            <div class="widget-label-badge">Screen Time & Usage</div>
            <div style="font-weight:700;margin-top:0.25rem;">Nexora Session Today: ${Math.floor(stats.screenMins / 60)}h ${stats.screenMins % 60}m</div>
          </div>
        </div>
        <div id="native-usage-slot" style="margin-top:0.75rem;font-size:0.84rem;color:var(--taupe);"></div>
      </div>
    `;

    const native = getNative();
    const slot = document.getElementById('native-usage-slot');
    if (slot && native?.getAppUsageToday) {
      try {
        const res = await native.getAppUsageToday();
        if (res?.permissionMissing) {
          slot.innerHTML = `<button type="button" class="btn btn-ghost btn-sm" id="an-grant-usage">Grant Android Usage Access</button>`;
          document.getElementById('an-grant-usage')?.addEventListener('click', () => native.openUsageSettings?.());
        } else if (res?.apps?.length) {
          const top = [...res.apps].sort((a, b) => b.minutes - a.minutes).slice(0, 6);
          slot.innerHTML = `
            <div style="margin-bottom:0.5rem;color:var(--ink-soft);">Device Screen Time Today: <strong>${Math.floor(res.totalMinutes / 60)}h ${res.totalMinutes % 60}m</strong></div>
            ${top.map((a) => `<div class="flex-between" style="padding:0.25rem 0;"><span>${escapeHtml(a.name)}</span><strong>${a.minutes}m</strong></div>`).join('')}
          `;
        }
      } catch (_) {}
    }
  }

  // --- SETTINGS DASHBOARD ---
  function renderSettings() {
    const container = document.getElementById('view-settings');
    if (!container) return;

    const state = Storage.getState();
    const currentTheme = state.settings?.palettePreset || 'obsidian-champagne';

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Settings</h2>
          <div class="header-date">Workspace, Appearance & Data</div>
        </div>
      </div>

      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.9rem;">
        <div class="widget-label-badge">Profile</div>
        <form id="settings-profile-form" style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Display Name</label>
              <input type="text" id="set-name" class="input-field" value="${escapeHtml(state.profile?.name || 'Friend')}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Primary Focus</label>
              <input type="text" id="set-focus" class="input-field" value="${escapeHtml(state.profile?.primaryFocus || '')}" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Save Profile</button>
        </form>
      </div>

      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.85rem;">
        <div class="widget-label-badge">Theme Palette</div>
        <div class="grid-2">
          ${Object.entries(THEME_MAP).map(([key, info]) => `
            <button type="button" class="theme-swatch-card ${currentTheme === key ? 'active' : ''}" data-pick-theme="${key}">
              <span class="theme-dot" style="background:${info.dot};"></span>
              <span>${escapeHtml(info.name)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;">
        <div class="widget-label-badge">Preferences</div>
        <div class="flex-between">
          <span>Haptic Feedback</span>
          <button type="button" class="pill-tab ${state.settings.hapticsEnabled !== false ? 'active' : ''}" id="set-toggle-haptics">${state.settings.hapticsEnabled !== false ? 'ON' : 'OFF'}</button>
        </div>
        <div class="flex-between">
          <span>Auto-Start Next Study Phase</span>
          <button type="button" class="pill-tab ${state.study.autoStartNext ? 'active' : ''}" id="set-toggle-autonext">${state.study.autoStartNext ? 'ON' : 'OFF'}</button>
        </div>
      </div>

      <div class="glass-card" style="padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;">
        <div class="widget-label-badge">Backup & Data</div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="set-export-btn">Export Backup (JSON)</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            Import Backup
            <input type="file" id="set-import-inp" accept="application/json" style="display:none;" />
          </label>
          <button type="button" class="btn btn-danger btn-sm" id="set-reset-btn">Reset All Data</button>
        </div>
      </div>
    `;

    document.getElementById('settings-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('set-name').value.trim() || 'Friend';
      const primaryFocus = document.getElementById('set-focus').value.trim();
      Storage.updateState((s) => {
        s.profile.name = name;
        s.profile.primaryFocus = primaryFocus;
      });
      updateLiveHeader();
      showToast('Profile saved');
    });

    document.querySelectorAll('[data-pick-theme]').forEach((b) => {
      b.addEventListener('click', () => {
        applyTheme(b.getAttribute('data-pick-theme'), true);
        haptic(10);
        renderSettings();
      });
    });

    document.getElementById('set-toggle-haptics')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.settings.hapticsEnabled = s.settings.hapticsEnabled === false; });
      renderSettings();
    });

    document.getElementById('set-toggle-autonext')?.addEventListener('click', () => {
      Storage.updateState((s) => { s.study.autoStartNext = !s.study.autoStartNext; });
      renderSettings();
    });

    document.getElementById('set-export-btn')?.addEventListener('click', () => {
      const data = JSON.stringify(Storage.getState(), null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexora-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported');
    });

    document.getElementById('set-import-inp')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          Storage.saveState(parsed);
          applyTheme(parsed.settings?.palettePreset || 'obsidian-champagne', false);
          updateLiveHeader();
          showToast('Backup restored');
          renderSettings();
        } catch (_) {
          showToast('Invalid backup file');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('set-reset-btn')?.addEventListener('click', () => {
      openModal({
        title: 'Reset All Data?',
        bodyHtml: `<p style="margin:0;color:var(--ink-soft);">This clears your saved tasks, study sessions, habits, wardrobe, and layout customization.</p>`,
        footerHtml: `
          <button type="button" class="btn btn-ghost" id="confirm-reset-cancel">Cancel</button>
          <button type="button" class="btn btn-danger" id="confirm-reset-ok">Reset</button>
        `,
        onOpen: (b, f) => {
          f.querySelector('#confirm-reset-cancel').addEventListener('click', closeModal);
          f.querySelector('#confirm-reset-ok').addEventListener('click', () => {
            localStorage.removeItem('nexora_v1_state');
            localStorage.removeItem('nexora_fitness_routines');
            localStorage.removeItem('nexora_fitness_logs');
            localStorage.removeItem('nexora_fitness_streak');
            location.reload();
          });
        }
      });
    });
  }

  // --- HEADER BUTTON MODALS (PROFILE, SEARCH, HUB) ---
  function openProfileModal() {
    const state = Storage.getState();
    openModal({
      title: 'Your Profile',
      bodyHtml: `
        <form id="modal-profile-form" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-group">
            <label class="form-label">Name</label>
            <input type="text" id="mp-name" class="input-field" value="${escapeHtml(state.profile?.name || 'Friend')}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Current Focus</label>
            <input type="text" id="mp-focus" class="input-field" value="${escapeHtml(state.profile?.primaryFocus || '')}" />
          </div>
          <div style="display:flex;gap:0.6rem;">
            <button type="submit" class="btn btn-primary" style="flex:1;">Save</button>
            <button type="button" class="btn btn-ghost" id="mp-open-settings">Settings</button>
          </div>
        </form>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#modal-profile-form').addEventListener('submit', (e) => {
          e.preventDefault();
          Storage.updateState((s) => {
            s.profile.name = bodyEl.querySelector('#mp-name').value.trim() || 'Friend';
            s.profile.primaryFocus = bodyEl.querySelector('#mp-focus').value.trim();
          });
          updateLiveHeader();
          closeModal();
          showToast('Profile updated');
        });
        bodyEl.querySelector('#mp-open-settings').addEventListener('click', () => {
          closeModal();
          switchView('settings');
        });
      }
    });
  }

  function openSearchModal() {
    const state = Storage.getState();
    const views = [
      { label: 'Home Dashboard', view: 'home' },
      { label: 'Timetable & Schedule', view: 'timetable' },
      { label: 'Study Timer & Shield', view: 'study' },
      { label: 'Fitness Suite', view: 'fitness' },
      { label: 'Habits Tracker', view: 'habits' },
      { label: 'Style Studio', view: 'styleStudio' },
      { label: 'Analytics', view: 'analytics' },
      { label: 'Settings', view: 'settings' }
    ];

    openModal({
      title: 'Search Nexora',
      bodyHtml: `
        <input type="text" id="global-search-inp" class="input-field" placeholder="Search tasks, habits, wardrobe, dashboards..." autofocus />
        <div id="global-search-results" style="display:flex;flex-direction:column;gap:0.45rem;"></div>
      `,
      onOpen: (bodyEl) => {
        const inp = bodyEl.querySelector('#global-search-inp');
        const resEl = bodyEl.querySelector('#global-search-results');

        function drawResults() {
          const q = inp.value.trim().toLowerCase();
          const matches = [];
          views.forEach((v) => {
            if (!q || v.label.toLowerCase().includes(q)) matches.push({ title: v.label, sub: 'Dashboard', view: v.view });
          });
          (state.timetable?.tasks || []).forEach((t) => {
            if (!q || t.title.toLowerCase().includes(q)) matches.push({ title: t.title, sub: `Task • ${t.date || ''} ${t.time || ''}`, view: 'timetable' });
          });
          (state.habits?.items || []).forEach((h) => {
            if (!q || h.name.toLowerCase().includes(q)) matches.push({ title: h.name, sub: `Habit • ${h.group}`, view: 'habits' });
          });
          (state.styleStudio?.items || []).forEach((it) => {
            if (!q || it.name.toLowerCase().includes(q)) matches.push({ title: it.name, sub: `Wardrobe • ${it.category}`, view: 'styleStudio' });
          });

          resEl.innerHTML = matches.slice(0, 12).map((m) => `
            <button type="button" class="ff-select-opt" data-jump-view="${m.view}">
              <span>${escapeHtml(m.title)}</span>
              <span style="font-size:0.74rem;color:var(--taupe);">${escapeHtml(m.sub)}</span>
            </button>
          `).join('') || `<div style="color:var(--taupe);font-size:0.86rem;">No matches found.</div>`;

          resEl.querySelectorAll('[data-jump-view]').forEach((b) => {
            b.addEventListener('click', () => {
              closeModal();
              switchView(b.getAttribute('data-jump-view'));
            });
          });
        }

        inp.addEventListener('input', drawResults);
        drawResults();
      }
    });
  }

  function openQuickHubModal() {
    openModal({
      title: 'Quick Tools',
      bodyHtml: `
        <div class="more-sheet-grid">
          <button type="button" id="hub-new-task">${Icons.timetable}<span>New Task</span></button>
          <button type="button" id="hub-new-habit">${Icons.habits}<span>New Habit</span></button>
          <button type="button" id="hub-start-focus">${Icons.study}<span>Study Timer</span></button>
          <button type="button" id="hub-new-workout">${Icons.fitness}<span>New Workout</span></button>
          <button type="button" id="hub-edit-home">${Icons.edit}<span>Edit Home</span></button>
          <button type="button" id="hub-settings">${Icons.settings}<span>Settings</span></button>
        </div>
      `,
      onOpen: (bodyEl) => {
        bodyEl.querySelector('#hub-new-task').addEventListener('click', () => { closeModal(); openTaskModal(); });
        bodyEl.querySelector('#hub-new-habit').addEventListener('click', () => { closeModal(); openHabitModal(); });
        bodyEl.querySelector('#hub-start-focus').addEventListener('click', () => { closeModal(); switchView('study'); });
        bodyEl.querySelector('#hub-new-workout').addEventListener('click', () => {
          closeModal();
          switchView('fitness');
          window.NexoraFitness?.openNewWorkoutModal?.();
        });
        bodyEl.querySelector('#hub-edit-home').addEventListener('click', () => {
          closeModal();
          isEditingCanvas = true;
          switchView('home');
        });
        bodyEl.querySelector('#hub-settings').addEventListener('click', () => { closeModal(); switchView('settings'); });
      }
    });
  }

  // --- SCREEN TIME TRACKER ---
  function startScreenTimeTracker() {
    if (screenTimeInterval) clearInterval(screenTimeInterval);
    screenTimeInterval = setInterval(() => {
      if (document.hidden) return;
      const today = todayStr();
      Storage.updateState((s) => {
        s.analytics = s.analytics || { screenTime: { sessionMinutesByDate: {} } };
        s.analytics.screenTime = s.analytics.screenTime || { sessionMinutesByDate: {} };
        s.analytics.screenTime.sessionMinutesByDate = s.analytics.screenTime.sessionMinutesByDate || {};
        s.analytics.screenTime.sessionMinutesByDate[today] = (s.analytics.screenTime.sessionMinutesByDate[today] || 0) + 1;
      });
    }, 60000);
  }
})();
