
(function () {
  const FF = (window.FF = window.FF || {});

  const DASHBOARDS = {
    home: { id: 'home', label: 'Home', iconKey: 'home', help: 'Overview of your daily score, long-press editable widgets, and live progress.' },
    timetable: { id: 'timetable', label: 'Timetable', iconKey: 'timetable', help: 'Vertical timeline rail with live NOW marker, clickable free slots, natural-text entry, and conflict resolution.' },
    study: { id: 'study', label: 'Study', iconKey: 'study', help: 'Self-study timer, StandBy split-screen mode, quick presets, and instant Android App/YouTube/Website Focus Shield.' },
    fitness: { id: 'fitness', label: 'Fitness', iconKey: 'fitness', help: '1-tap workout check-off, rest timer, sustainable strength plans, and weekly recovery tracking.' },
    habits: { id: 'habits', label: 'Habits', iconKey: 'habits', help: 'Routine groups, 1-tap group completion, swipe-to-complete, streaks, and 12-week heatmap.' },
    styleStudio: { id: 'styleStudio', label: 'StyleStudio', iconKey: 'styleStudio', help: 'On-device AI garment classifier, manual background cleaner, and guided outfit suggestions.' },
    analytics: { id: 'analytics', label: 'Analytics', iconKey: 'analytics', help: 'Multi-period comparisons, interactive study chart, device screen time, and badges.' },
    settings: { id: 'settings', label: 'Settings', iconKey: 'settings', help: 'Phone-style grouped settings for palettes, glass, backdrops, animations, sync, permissions, and backups.' }
  };

  let currentView = 'home';

  function iconHtml(key) {
    return (FF.Icons && FF.Icons[key]) || '';
  }

  function getOrderedDashboards() {
    const st = FF.Storage.getState();
    const order = st.navigation?.customOrder || Object.keys(DASHBOARDS);
    const valid = order.filter((id) => DASHBOARDS[id]);
    Object.keys(DASHBOARDS).forEach((id) => {
      if (!valid.includes(id)) valid.push(id);
    });
    return valid.map((id) => DASHBOARDS[id]);
  }

  function renderNavigation() {
    const st = FF.Storage.getState();
    const ordered = getOrderedDashboards();

    const desktopLinks = document.getElementById('desktop-nav-links');
    if (desktopLinks) {
      desktopLinks.innerHTML = ordered.map((d) => `
        <button type="button" class="nav-item-btn ${currentView === d.id ? 'active' : ''}" data-nav="${d.id}">
          ${iconHtml(d.iconKey)}
          <span>${FF.Utils.escapeHtml(d.label)}</span>
        </button>
      `).join('');
      desktopLinks.querySelectorAll('[data-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          FF.Utils.haptic?.(6);
          goTo(btn.dataset.nav);
        });
      });
    }

    const mobileNav = document.getElementById('mobile-nav');
    const shortcuts = (st.navigation?.mobileShortcuts || ['home', 'study', 'fitness', 'habits'])
      .filter((id) => DASHBOARDS[id])
      .slice(0, 4);

    if (mobileNav) {
      const moreActive = !shortcuts.includes(currentView);
      mobileNav.innerHTML = shortcuts.map((id) => {
        const d = DASHBOARDS[id];
        return `
          <button type="button" class="mobile-nav-btn ${currentView === d.id ? 'active' : ''}" data-nav="${d.id}">
            ${iconHtml(d.iconKey)}
            <span>${FF.Utils.escapeHtml(d.label)}</span>
          </button>
        `;
      }).join('') + `
        <button type="button" class="mobile-nav-btn ${moreActive ? 'active' : ''}" id="mobile-more-btn">
          ${iconHtml('more')}
          <span>More</span>
        </button>
      `;

      mobileNav.querySelectorAll('[data-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          FF.Utils.haptic?.(6);
          goTo(btn.dataset.nav);
        });
      });
      document.getElementById('mobile-more-btn')?.addEventListener('click', openMoreSheet);
    }

    const moreGrid = document.getElementById('more-sheet-grid');
    if (moreGrid) {
      const remaining = ordered.filter((d) => !shortcuts.includes(d.id));
      moreGrid.innerHTML = remaining.map((d) => `
        <button type="button" class="glass-subcard nav-item-btn ${currentView === d.id ? 'active' : ''}" data-more-nav="${d.id}">
          ${iconHtml(d.iconKey)}
          <span>${FF.Utils.escapeHtml(d.label)}</span>
        </button>
      `).join('');
      moreGrid.querySelectorAll('[data-more-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          FF.Utils.haptic?.(6);
          closeMoreSheet();
          goTo(btn.dataset.moreNav);
        });
      });
    }
  }

  function openMoreSheet() {
    document.getElementById('more-sheet-backdrop')?.classList.remove('hidden');
  }

  function closeMoreSheet() {
    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
  }

  function renderView(viewId) {
    if (viewId === 'home' && FF.App?.renderHome) FF.App.renderHome();
    if (viewId === 'timetable' && FF.Timetable?.render) FF.Timetable.render();
    if (viewId === 'study' && FF.Study?.render) FF.Study.render();
    if (viewId === 'fitness' && FF.Fitness?.render) FF.Fitness.render();
    if (viewId === 'habits' && FF.Habits?.render) FF.Habits.render();
    if (viewId === 'styleStudio' && FF.StyleStudio?.render) FF.StyleStudio.render();
    if (viewId === 'analytics' && FF.Analytics?.render) FF.Analytics.render();
    if (viewId === 'settings' && FF.Settings?.render) FF.Settings.render();
  }

  function goTo(viewId) {
    if (!DASHBOARDS[viewId]) viewId = 'home';
    currentView = viewId;
    document.querySelectorAll('.dashboard-view').forEach((sec) => {
      sec.classList.remove('iris-reveal');
      const isTarget = sec.id === `view-${viewId}`;
      sec.classList.toggle('active', isTarget);
      if (isTarget && document.body.classList.contains('fx-iris')) {
        void sec.offsetWidth;
        sec.classList.add('iris-reveal');
      }
    });
    renderNavigation();
    renderView(viewId);
    FF.App?.renderLiveFocusPill?.();
    const reduced = FF.Storage.getState().settings?.reducedMotion;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  function refreshActiveView() {
    renderView(currentView);
    FF.App?.renderHeader?.();
    FF.App?.renderLiveFocusPill?.();
  }

  function openGlobalSearch() {
    FF.Utils.openModal({
      title: 'Global Search',
      bodyHtml: `
        <div class="stack-md">
          <input type="text" id="global-search-input" class="input-field" placeholder="Search tasks, habits, workouts, wardrobe, settings...">
          <div class="chip-group" id="global-search-filters">
            <button type="button" class="chip-btn active" data-filter="all">All</button>
            <button type="button" class="chip-btn" data-filter="tasks">Tasks</button>
            <button type="button" class="chip-btn" data-filter="habits">Habits</button>
            <button type="button" class="chip-btn" data-filter="fitness">Fitness</button>
            <button type="button" class="chip-btn" data-filter="wardrobe">Wardrobe</button>
            <button type="button" class="chip-btn" data-filter="settings">Settings</button>
          </div>
          <div id="global-search-results" class="stack-sm"></div>
        </div>
      `,
      onOpen: (body) => {
        const input = body.querySelector('#global-search-input');
        const resultsEl = body.querySelector('#global-search-results');
        let activeFilter = 'all';

        function runSearch() {
          const q = input.value.trim().toLowerCase();
          const st = FF.Storage.getState();
          const hits = [];

          if (activeFilter === 'all' || activeFilter === 'tasks') {
            (st.timetable.tasks || []).forEach((t) => {
              if (!q || t.title.toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q)) {
                hits.push({ type: 'Task', title: t.title, meta: `${t.category} • ${t.startTime || t.type}`, view: 'timetable' });
              }
            });
          }
          if (activeFilter === 'all' || activeFilter === 'habits') {
            (st.habits.items || []).forEach((h) => {
              if (!q || h.name.toLowerCase().includes(q) || h.group.toLowerCase().includes(q)) {
                hits.push({ type: 'Habit', title: h.name, meta: `Group: ${h.group}`, view: 'habits' });
              }
            });
          }
          if (activeFilter === 'all' || activeFilter === 'fitness') {
            (st.fitness.plans || []).forEach((p) => {
              if (!q || p.name.toLowerCase().includes(q) || p.exercises.some((e) => e.name.toLowerCase().includes(q))) {
                hits.push({ type: 'Workout', title: p.name, meta: `${p.exercises.length} exercises`, view: 'fitness' });
              }
            });
          }
          if (activeFilter === 'all' || activeFilter === 'wardrobe') {
            (st.styleStudio.items || []).forEach((item) => {
              if (!q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || (item.colorName || '').toLowerCase().includes(q)) {
                hits.push({ type: 'Wardrobe', title: item.name, meta: `${item.category} • ${item.colorName}`, view: 'styleStudio' });
              }
            });
          }
          if (activeFilter === 'all' || activeFilter === 'settings') {
            (FF.Settings?.SEARCH_CATALOG || []).forEach((s) => {
              const hay = `${s.title} ${s.category} ${s.keywords}`.toLowerCase();
              if (!q || hay.includes(q)) {
                hits.push({ type: 'Setting', title: s.title, meta: s.category, view: 'settings', settingSection: s.section });
              }
            });
          }

          if (hits.length === 0) {
            resultsEl.innerHTML = `<p class="muted-text">No matches found for "${FF.Utils.escapeHtml(q)}".</p>`;
            return;
          }

          resultsEl.innerHTML = hits.slice(0, 20).map((h, i) => `
            <button type="button" class="glass-subcard flex-between" style="text-align:left;cursor:pointer;width:100%;" data-hit-idx="${i}">
              <div>
                <span class="badge-pill">${FF.Utils.escapeHtml(h.type)}</span>
                <strong style="margin-left:0.4rem;">${FF.Utils.escapeHtml(h.title)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(h.meta)}</div>
              </div>
              <span class="muted-text">Open &rarr;</span>
            </button>
          `).join('');

          resultsEl.querySelectorAll('[data-hit-idx]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const hit = hits[Number(btn.dataset.hitIdx)];
              FF.Utils.closeModal();
              if (hit.settingSection) {
                FF.Settings?.openSubPage?.(hit.settingSection);
                FF.Settings?.setActiveTab?.(hit.settingSection);
              }
              goTo(hit.view);
            });
          });
        }

        body.querySelectorAll('#global-search-filters .chip-btn').forEach((chip) => {
          chip.addEventListener('click', () => {
            body.querySelectorAll('#global-search-filters .chip-btn').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilter = chip.dataset.filter;
            runSearch();
          });
        });

        input.addEventListener('input', runSearch);
        runSearch();
        setTimeout(() => input.focus(), 60);
      }
    });
  }

  const QUICK_ACTION_CATALOG = {
    add_task: { label: 'Add Timetable Task', desc: 'Schedule task with smart time detect', run: () => { goTo('timetable'); FF.Timetable?.openTaskModal?.(); } },
    start_focus: { label: 'Start Focus Session', desc: 'Begin self-study timer immediately', run: () => { goTo('study'); FF.Study?.startTimer?.(); } },
    open_standby: { label: 'Open StandBy Mode', desc: 'Black split-screen clock & Spotify', run: () => { FF.Study?.enterStandBy?.(); } },
    add_habit: { label: 'Create New Habit', desc: 'Add a daily or grouped habit', run: () => { goTo('habits'); FF.Habits?.openHabitModal?.(); } },
    log_workout: { label: 'Log Workout Exercise', desc: 'Record sets, reps & duration', run: () => { goTo('fitness'); FF.Fitness?.openLogModal?.(); } },
    add_wardrobe: { label: 'Add Wardrobe Item', desc: 'AI auto-classify clothing photo', run: () => { goTo('styleStudio'); FF.StyleStudio?.openItemModal?.(); } },
    share_progress: { label: 'Share Progress', desc: 'Copy or share daily summary', run: () => openProgressShare() },
    create_backup: { label: 'Create Local Backup', desc: 'Save recovery checkpoint now', run: () => { FF.Storage.createBackup('Quick Backup'); FF.Utils.showToast('Recovery checkpoint saved.'); } }
  };

  function openCommandCentre() {
    const st = FF.Storage.getState();
    const pinned = st.navigation.quickActions || Object.keys(QUICK_ACTION_CATALOG).slice(0, 6);

    FF.Utils.openModal({
      title: 'Tools & Quick Actions',
      bodyHtml: `
        <div class="stack-md">
          <div class="grid-2" id="cc-actions-grid">
            ${pinned.filter((k) => QUICK_ACTION_CATALOG[k]).map((k) => `
              <button type="button" class="glass-subcard" style="text-align:left;cursor:pointer;" data-cc-run="${k}">
                <strong>${FF.Utils.escapeHtml(QUICK_ACTION_CATALOG[k].label)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(QUICK_ACTION_CATALOG[k].desc)}</div>
              </button>
            `).join('')}
          </div>
          <div class="flex-center" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="hub-share-btn">Share Progress</button>
            <button type="button" class="btn btn-ghost btn-sm" id="hub-help-btn">Dashboard Help</button>
            ${st.settings.appLockEnabled ? '<button type="button" class="btn btn-sage btn-sm" id="hub-lock-btn">Lock App</button>' : ''}
          </div>
          <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.15);">
          <div>
            <strong style="font-size:0.86rem;">Pin Actions Here</strong>
            <div class="chip-group" style="margin-top:0.45rem;">
              ${Object.entries(QUICK_ACTION_CATALOG).map(([k, v]) => `
                <button type="button" class="chip-btn ${pinned.includes(k) ? 'active' : ''}" data-cc-toggle="${k}">
                  ${FF.Utils.escapeHtml(v.label)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `,
      onOpen: (body) => {
        body.querySelector('#hub-share-btn')?.addEventListener('click', () => { FF.Utils.closeModal(); openProgressShare(); });
        body.querySelector('#hub-help-btn')?.addEventListener('click', () => { FF.Utils.closeModal(); openContextualHelp(); });
        body.querySelector('#hub-lock-btn')?.addEventListener('click', () => { FF.Utils.closeModal(); FF.App?.showLockOverlay?.(); });

        body.querySelectorAll('[data-cc-run]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = QUICK_ACTION_CATALOG[btn.dataset.ccRun];
            FF.Utils.closeModal();
            if (act) act.run();
          });
        });
        body.querySelectorAll('[data-cc-toggle]').forEach((chip) => {
          chip.addEventListener('click', () => {
            const key = chip.dataset.ccToggle;
            FF.Storage.updateState((s) => {
              const cur = s.navigation.quickActions || [];
              if (cur.includes(key)) {
                if (cur.length > 1) s.navigation.quickActions = cur.filter((x) => x !== key);
              } else {
                s.navigation.quickActions = [...cur, key];
              }
            });
            openCommandCentre();
          });
        });
      }
    });
  }

  function openContextualHelp() {
    const dash = DASHBOARDS[currentView] || DASHBOARDS.home;
    FF.Utils.openModal({
      title: `Help — ${dash.label}`,
      bodyHtml: `
        <div class="stack-md">
          <div class="glass-subcard">
            <strong>About ${FF.Utils.escapeHtml(dash.label)}</strong>
            <p class="muted-text" style="margin:0.4rem 0 0;">${FF.Utils.escapeHtml(dash.help)}</p>
          </div>
          <div class="glass-subcard">
            <strong>Tips</strong>
            <ul class="tiny-note" style="padding-left:1.1rem;line-height:1.6;">
              <li><strong>Home Widgets:</strong> Long-press any widget to drag, resize, or add new widgets from the Widget Library.</li>
              <li><strong>Pull-to-Refresh:</strong> Pull down at the top of Home to sync Firebase & refresh Android widgets.</li>
              <li><strong>StandBy Mode:</strong> Open from Study (or Live Focus Pill) for pure-black Clock + Spotify split view.</li>
            </ul>
          </div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="help-ok-btn">Got It</button>',
      onOpen: (_b, footer) => footer.querySelector('#help-ok-btn')?.addEventListener('click', FF.Utils.closeModal)
    });
  }

  function openProgressShare() {
    const today = FF.Utils.todayStr();
    const score = FF.App?.computeDailyScore ? FF.App.computeDailyScore(today) : { total: 0, studyMins: 0, habitPct: 0, tasksDone: 0, tasksTotal: 0 };
    const st = FF.Storage.getState();
    const summaryText =
      `FocusFlow Daily Snapshot (${today})\n` +
      `• Daily Score: ${score.total}/100\n` +
      `• Self-Study: ${(score.studyMins / 60).toFixed(1)}h / ${(st.study.dailyTargetMinutes / 60).toFixed(1)}h\n` +
      `• Timetable: ${score.tasksDone}/${score.tasksTotal} tasks\n` +
      `• Habits: ${score.habitPct}%`;

    FF.Utils.openModal({
      title: 'Share Progress',
      bodyHtml: `
        <div class="stack-md">
          <p class="muted-text">Shares aggregate numbers only—no private task titles or notes.</p>
          <textarea id="share-preview-text" class="input-field" readonly rows="5">${FF.Utils.escapeHtml(summaryText)}</textarea>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="share-copy-btn">Copy</button>
        <button type="button" class="btn btn-primary" id="share-native-btn">Share</button>
      `,
      onOpen: (_body, footer) => {
        footer.querySelector('#share-copy-btn').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(summaryText); FF.Utils.showToast('Copied.'); } catch (_) {}
        });
        footer.querySelector('#share-native-btn').addEventListener('click', async () => {
          if (navigator.share) { try { await navigator.share({ title: 'FocusFlow Progress', text: summaryText }); } catch (_) {} }
          else FF.Utils.showToast('Use Copy above on this device.');
        });
      }
    });
  }

  // Hardware Back-Button / Predictive Back Handler (#8)
  function handleBackAction() {
    const gp = document.getElementById('ff-glass-picker-backdrop');
    if (gp && !gp.classList.contains('hidden')) { gp.classList.add('hidden'); return true; }

    const tp = document.getElementById('timepicker-backdrop');
    if (tp && !tp.classList.contains('hidden')) { FF.TimePicker?.close?.(); return true; }

    const sb = document.getElementById('ff-standby-overlay');
    if (sb) { FF.Study?.exitStandBy?.(); return true; }

    const modal = document.getElementById('modal-backdrop');
    if (modal && !modal.classList.contains('hidden')) { FF.Utils.closeModal(); return true; }

    const sheet = document.getElementById('more-sheet-backdrop');
    if (sheet && !sheet.classList.contains('hidden')) { closeMoreSheet(); return true; }

    if (currentView === 'settings' && FF.Settings?.isSubPageOpen?.()) {
      FF.Settings.closeSubPage();
      return true;
    }

    if (currentView !== 'home') {
      goTo('home');
      return true;
    }
    return false;
  }

  function wireBackSupport() {
    try {
      if (window.Capacitor?.Plugins?.App?.addListener) {
        window.Capacitor.Plugins.App.addListener('backButton', ({ canGoBack }) => {
          const handled = handleBackAction();
          if (!handled && !canGoBack) {
            window.Capacitor.Plugins.App.minimizeApp?.() || window.Capacitor.Plugins.App.exitApp?.();
          }
        });
      }
    } catch (_) {}

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') handleBackAction();
    });
  }

  document.addEventListener('DOMContentLoaded', wireBackSupport);

  FF.Navigation = {
    DASHBOARDS,
    getCurrentView: () => currentView,
    renderNavigation,
    goTo,
    refreshActiveView,
    openMoreSheet,
    closeMoreSheet,
    openGlobalSearch,
    openCommandCentre,
    openContextualHelp,
    openProgressShare,
    handleBackAction
  };
})();
