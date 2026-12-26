/**
 * Nexora Master Application Engine (V6.0)
 * - Luxury Bento Canvas & Live Widget Resizer (Removes old ugly edit buttons)
 * - Clean Single-Input Habit & Task Modal (Fixes duplicate input bug)
 * - Silky More Sheet Drawer Controller
 */

(function () {
  'use strict';

  // --- STATE MANAGEMENT ---
  const state = {
    activeView: 'home',
    isEditingCanvas: false,
    widgets: [
      { id: 'w_focus_hero', title: 'Daily Focus Hub', size: 'bento-span-8', enabled: true },
      { id: 'w_quick_stats', title: 'Momentum Pulse', size: 'bento-span-4', enabled: true },
      { id: 'w_timetable', title: "Today's Schedule", size: 'bento-span-12', enabled: true }
    ],
    tasks: [
      { id: 't_1', title: 'Neural Systems Architecture Review', time: '09:00 AM', done: false },
      { id: 't_2', title: 'Deep Work: Code Optimization', time: '11:30 AM', done: true },
      { id: 't_3', title: 'Aerobic & Kinetic Conditioning', time: '05:30 PM', done: false }
    ],
    habits: [
      { id: 'h_1', name: 'Hydrate on waking', routine: 'Morning', priority: 'Medium', done: true },
      { id: 'h_2', name: 'Read 20 pages', routine: 'Evening', priority: 'High', done: false }
    ]
  };

  // --- INITIALIZATION ---
  document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupModalsAndSheets();
    renderHome();
    if (window.NexoraFitness) window.NexoraFitness.init();
    updateLiveClock();
    setInterval(updateLiveClock, 30000);
  });

  function updateLiveClock() {
    const dateEl = document.getElementById('header-date');
    const greetingEl = document.getElementById('header-greeting');
    const now = new Date();
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    }
    if (greetingEl) {
      const hr = now.getHours();
      const timeGreet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
      greetingEl.textContent = `${timeGreet}, Friend`;
    }
  }

  // --- NAVIGATION SYSTEM & MORE SHEET FIX ---
  function setupNavigation() {
    // Top & Bottom Nav button handlers
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const viewId = btn.getAttribute('data-view');
        if (viewId) switchView(viewId);
      });
    });

    // More Sheet Open / Close Handlers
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
      closeMoreBtn.addEventListener('click', () => {
        moreSheet.classList.add('hidden');
      });
    }

    if (moreSheet) {
      moreSheet.addEventListener('click', (e) => {
        if (e.target === moreSheet) moreSheet.classList.add('hidden');
      });
    }

    // Modal Close
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalClose = document.getElementById('modal-close-btn');
    if (modalClose && modalBackdrop) {
      modalClose.addEventListener('click', () => modalBackdrop.classList.add('hidden'));
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) modalBackdrop.classList.add('hidden');
      });
    }
  }

  function switchView(viewId) {
    state.activeView = viewId;
    document.querySelectorAll('.dashboard-view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add('active');

    // Update Nav highlights
    document.querySelectorAll('.mobile-nav-btn, .desktop-nav-links .nav-item-btn').forEach(btn => {
      if (btn.getAttribute('data-view') === viewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Close more sheet if open
    const moreSheet = document.getElementById('more-sheet-backdrop');
    if (moreSheet) moreSheet.classList.add('hidden');

    if (viewId === 'home') renderHome();
    if (viewId === 'fitness' && window.NexoraFitness) window.NexoraFitness.init();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- HOME BENTO DASHBOARD & AESTHETIC RESIZE CONTROLLER ---
  function renderHome() {
    const container = document.getElementById('view-home');
    if (!container) return;

    container.innerHTML = `
      <div class="home-section-header">
        <h2 class="home-section-title">Home</h2>
        <button type="button" class="btn-canvas-customize" id="btn-toggle-edit-mode">
          <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <span>${state.isEditingCanvas ? 'Done Customizing' : 'Customize Canvas'}</span>
        </button>
      </div>

      <div class="home-bento-grid ${state.isEditingCanvas ? 'active-canvas-edit' : ''}">
        <!-- Hero Focus Dial -->
        <div class="bento-card bento-span-8">
          <div class="widget-micro-bar">
            <span class="widget-label-badge">Daily Focus Hub</span>
            <div class="widget-size-toggles">
              <button type="button" class="size-toggle-pill active" data-widget="w_focus_hero" data-size="bento-span-8">Wide</button>
              <button type="button" class="size-toggle-pill" data-widget="w_focus_hero" data-size="bento-span-12">Full</button>
            </div>
          </div>
          <div class="focus-hero-inner">
            <div class="hero-dial-wrap">
              <svg class="hero-dial-svg" viewBox="0 0 100 100">
                <circle class="hero-dial-track" cx="50" cy="50" r="42" />
                <circle class="hero-dial-bar" cx="50" cy="50" r="42" stroke-dasharray="264" stroke-dashoffset="66" />
              </svg>
              <div>
                <div class="hero-dial-val">75%</div>
                <div style="font-size:0.8rem;color:var(--taupe);font-weight:700;">DAILY ALIGNMENT</div>
              </div>
            </div>
            <div>
              <div style="font-size:1.1rem;font-weight:700;">4.5h / 6.0h</div>
              <div style="font-size:0.82rem;color:var(--ink-soft);margin-top:0.2rem;">Study Target Achieved</div>
            </div>
          </div>
          <!-- Quick Dock -->
          <div class="bento-action-dock">
            <button type="button" class="dock-btn" id="dock-add-task">
              <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>New Task</span>
            </button>
            <button type="button" class="dock-btn" id="dock-add-habit">
              <svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <span>New Habit</span>
            </button>
            <button type="button" class="dock-btn" id="dock-go-study">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Timer</span>
            </button>
            <button type="button" class="dock-btn" id="dock-go-fitness">
              <svg viewBox="0 0 24 24"><path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12"/></svg>
              <span>Workout</span>
            </button>
          </div>
        </div>

        <!-- Momentum Pulse Card -->
        <div class="bento-card bento-span-4">
          <div class="widget-micro-bar">
            <span class="widget-label-badge">Momentum</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.75rem;margin:auto 0;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:0.85rem;color:var(--ink-soft);">Active Streak</span>
              <span style="font-weight:800;color:var(--accent-primary);">🔥 6 Days</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:0.85rem;color:var(--ink-soft);">Screen Time</span>
              <span style="font-weight:800;color:var(--ink);">1h 45m</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:0.85rem;color:var(--ink-soft);">Habit Score</span>
              <span style="font-weight:800;color:var(--accent-tertiary);">92%</span>
            </div>
          </div>
        </div>

        <!-- Today's Schedule Card -->
        <div class="bento-card bento-span-12">
          <div class="widget-micro-bar">
            <span class="widget-label-badge">Today's Timetable</span>
            <button type="button" class="btn btn-ghost" id="btn-quick-new-task" style="padding:0.25rem 0.8rem;min-height:32px;font-size:0.76rem;">+ Add Task</button>
          </div>
          <div id="home-tasks-container">
            ${state.tasks.map(t => `
              <div class="tt-item-card">
                <div class="tt-item-left">
                  <div class="tt-check-circle ${t.done ? 'checked' : ''}" data-task-id="${t.id}">
                    ${t.done ? '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                  </div>
                  <div>
                    <div style="font-weight:700;font-size:0.95rem;${t.done ? 'text-decoration:line-through;color:var(--ink-muted);' : ''}">${t.title}</div>
                    <div style="font-size:0.78rem;color:var(--taupe);">${t.time}</div>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    bindHomeEvents();
  }

  function bindHomeEvents() {
    // Canvas customizer toggle button
    const editToggle = document.getElementById('btn-toggle-edit-mode');
    if (editToggle) {
      editToggle.addEventListener('click', () => {
        state.isEditingCanvas = !state.isEditingCanvas;
        renderHome();
      });
    }

    // Task Check Toggle
    document.querySelectorAll('.tt-check-circle').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-task-id');
        const task = state.tasks.find(t => t.id === id);
        if (task) {
          task.done = !task.done;
          renderHome();
        }
      });
    });

    // Quick dock buttons
    const dockTask = document.getElementById('dock-add-task');
    const quickTask = document.getElementById('btn-quick-new-task');
    if (dockTask) dockTask.addEventListener('click', openCleanTaskModal);
    if (quickTask) quickTask.addEventListener('click', openCleanTaskModal);

    const dockHabit = document.getElementById('dock-add-habit');
    if (dockHabit) dockHabit.addEventListener('click', openCleanHabitModal);

    const dockStudy = document.getElementById('dock-go-study');
    if (dockStudy) dockStudy.addEventListener('click', () => switchView('study'));

    const dockFitness = document.getElementById('dock-go-fitness');
    if (dockFitness) dockFitness.addEventListener('click', () => switchView('fitness'));
  }

  // --- LUXURY MODALS WITH UNIFIED CLEAN SEGMENTED PILLS ---
  function openCleanHabitModal() {
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');
    if (!modalBackdrop) return;

    let selectedRoutine = 'Morning';
    let selectedPriority = 'Medium';

    modalTitle.textContent = 'Create New Habit';
    modalBody.innerHTML = `
      <form id="form-clean-habit" style="display:flex;flex-direction:column;gap:1.1rem;">
        <div class="form-group">
          <label class="form-label">Habit Name *</label>
          <input type="text" id="habit-name-clean" class="input-field" placeholder="e.g. Hydrate on waking" required autofocus />
        </div>

        <div class="form-group">
          <label class="form-label">Routine Group</label>
          <div class="segmented-pill-row" id="pill-group-routine">
            <button type="button" class="segmented-pill-item active" data-val="Morning">Morning</button>
            <button type="button" class="segmented-pill-item" data-val="Afternoon">Afternoon</button>
            <button type="button" class="segmented-pill-item" data-val="Evening">Evening</button>
            <button type="button" class="segmented-pill-item" data-val="Anytime">Anytime</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Priority</label>
          <div class="segmented-pill-row" id="pill-group-priority">
            <button type="button" class="segmented-pill-item" data-val="Low">Low</button>
            <button type="button" class="segmented-pill-item active" data-val="Medium">Medium</button>
            <button type="button" class="segmented-pill-item" data-val="High">High</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Target Time (Optional)</label>
          <input type="time" id="habit-time-clean" class="input-field" value="07:30" />
        </div>

        <button type="submit" class="btn btn-primary" style="margin-top:0.4rem;">Create Habit</button>
      </form>
    `;

    modalFooter.classList.add('hidden');
    modalBackdrop.classList.remove('hidden');

    // Handle segmented pill clicks for Routine
    document.querySelectorAll('#pill-group-routine .segmented-pill-item').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pill-group-routine .segmented-pill-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedRoutine = btn.getAttribute('data-val');
      });
    });

    // Handle segmented pill clicks for Priority
    document.querySelectorAll('#pill-group-priority .segmented-pill-item').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pill-group-priority .segmented-pill-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedPriority = btn.getAttribute('data-val');
      });
    });

    document.getElementById('form-clean-habit').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('habit-name-clean').value;
      state.habits.push({
        id: 'h_' + Date.now(),
        name,
        routine: selectedRoutine,
        priority: selectedPriority,
        done: false
      });
      modalBackdrop.classList.add('hidden');
      renderHome();
    });
  }

  function openCleanTaskModal() {
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');
    if (!modalBackdrop) return;

    modalTitle.textContent = 'Add Scheduled Task';
    modalBody.innerHTML = `
      <form id="form-clean-task" style="display:flex;flex-direction:column;gap:1.1rem;">
        <div class="form-group">
          <label class="form-label">Task Title</label>
          <input type="text" id="task-title-input" class="input-field" placeholder="e.g. Deep Work: System Architecture" required autofocus />
        </div>
        <div class="form-group">
          <label class="form-label">Scheduled Time</label>
          <input type="time" id="task-time-input" class="input-field" value="10:00" required />
        </div>
        <button type="submit" class="btn btn-primary" style="margin-top:0.4rem;">Add to Timetable</button>
      </form>
    `;

    modalFooter.classList.add('hidden');
    modalBackdrop.classList.remove('hidden');

    document.getElementById('form-clean-task').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('task-title-input').value;
      const rawTime = document.getElementById('task-time-input').value;
      state.tasks.unshift({
        id: 't_' + Date.now(),
        title,
        time: rawTime,
        done: false
      });
      modalBackdrop.classList.add('hidden');
      renderHome();
    });
  }

  function setupModalsAndSheets() {
    // Global backdrop escape key handling
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('modal-backdrop');
        const sheet = document.getElementById('more-sheet-backdrop');
        if (modal) modal.classList.add('hidden');
        if (sheet) sheet.classList.add('hidden');
      }
    });
  }

})();
