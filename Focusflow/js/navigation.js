(function () {
  const FF = (window.FF = window.FF || {});

  const DASHBOARDS = {
    home: { label: 'Home', icon: FF.Icons.home },
    timetable: { label: 'Timetable', icon: FF.Icons.timetable },
    study: { label: 'Study', icon: FF.Icons.study },
    fitness: { label: 'Fitness', icon: FF.Icons.fitness },
    habits: { label: 'Habits', icon: FF.Icons.habits },
    styleStudio: { label: 'StyleStudio', icon: FF.Icons.styleStudio },
    analytics: { label: 'Analytics', icon: FF.Icons.analytics },
    settings: { label: 'Settings', icon: FF.Icons.settings }
  };

  let currentView = 'home';
  const navHistory = ['home'];

  function getCurrentView() {
    return currentView;
  }

  function goTo(viewId, pushHistory = true) {
    if (!DASHBOARDS[viewId]) return;
    if (viewId === currentView) return;

    if (pushHistory) {
      navHistory.push(viewId);
    }

    currentView = viewId;

    document.querySelectorAll('.dashboard-view').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) {
      target.classList.add('active');
      target.classList.add('genie-open');
      setTimeout(() => target.classList.remove('genie-open'), 300);
    }

    renderNavigation();
    refreshActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBackInApp() {
    // 1. Close pickers if open
    const picker = document.getElementById('ff-glass-picker-backdrop');
    if (picker && !picker.classList.contains('hidden')) {
      picker.classList.add('hidden');
      return true;
    }
    const timepicker = document.getElementById('timepicker-backdrop');
    if (timepicker && !timepicker.classList.contains('hidden')) {
      timepicker.classList.add('hidden');
      return true;
    }
    // 2. Close modals if open
    const modal = document.getElementById('modal-backdrop');
    if (modal && !modal.classList.contains('hidden')) {
      FF.Utils.closeModal();
      return true;
    }
    // 3. Close More sheet if open
    const moreSheet = document.getElementById('more-sheet-backdrop');
    if (moreSheet && !moreSheet.classList.contains('hidden')) {
      closeMoreSheet();
      return true;
    }
    // 4. Close Settings sub-pages if inside settings
    if (currentView === 'settings' && FF.Settings?.isSubPageOpen?.()) {
      FF.Settings.closeSubPage();
      return true;
    }
    // 5. Navigate back in history
    if (navHistory.length > 1) {
      navHistory.pop();
      const prev = navHistory[navHistory.length - 1];
      goTo(prev, false);
      return true;
    }
    // 6. If already on home with empty stack, return false to trigger double-back exit
    if (currentView !== 'home') {
      goTo('home', false);
      return true;
    }

    return false;
  }

  function refreshActiveView() {
    if (currentView === 'home') FF.App?.renderHome?.();
    else if (currentView === 'timetable') FF.Timetable?.render?.();
    else if (currentView === 'study') FF.Study?.render?.();
    else if (currentView === 'fitness') FF.Fitness?.render?.();
    else if (currentView === 'habits') FF.Habits?.render?.();
    else if (currentView === 'styleStudio') FF.StyleStudio?.render?.();
    else if (currentView === 'analytics') FF.Analytics?.render?.();
    else if (currentView === 'settings') FF.Settings?.render?.();
  }

  function renderNavigation() {
    const desktopNav = document.getElementById('desktop-nav-links');
    const mobileNav = document.getElementById('mobile-nav');
    const st = FF.Storage.getState();
    const shortcuts = st.navigation.mobileShortcuts || ['home', 'study', 'fitness', 'habits'];

    if (desktopNav) {
      desktopNav.innerHTML = Object.entries(DASHBOARDS).map(([k, v]) => `
        <button type="button" class="nav-item-btn ${k === currentView ? 'active' : ''}" data-nav-to="${k}">
          ${v.icon}
          <span>${v.label}</span>
        </button>
      `).join('');
      desktopNav.querySelectorAll('[data-nav-to]').forEach((btn) => {
        btn.addEventListener('click', () => {
          FF.Utils.haptic?.(8);
          goTo(btn.dataset.navTo);
        });
      });
    }

    if (mobileNav) {
      const btns = shortcuts.map((k) => {
        const v = DASHBOARDS[k] || DASHBOARDS.home;
        return `
          <button type="button" class="mobile-nav-btn ${k === currentView ? 'active' : ''}" data-nav-to="${k}">
            ${v.icon}
            <span>${v.label}</span>
          </button>
        `;
      });
      btns.push(`
        <button type="button" class="mobile-nav-btn" id="mobile-more-btn">
          ${FF.Icons.more}
          <span>More</span>
        </button>
      `);
      mobileNav.innerHTML = btns.join('');

      mobileNav.querySelectorAll('[data-nav-to]').forEach((btn) => {
        btn.addEventListener('click', () => {
          FF.Utils.haptic?.(8);
          goTo(btn.dataset.navTo);
        });
      });

      document.getElementById('mobile-more-btn')?.addEventListener('click', openMoreSheet);
    }
  }

  function openMoreSheet() {
    const backdrop = document.getElementById('more-sheet-backdrop');
    const grid = document.getElementById('more-sheet-grid');
    if (!backdrop || !grid) return;

    grid.innerHTML = Object.entries(DASHBOARDS).map(([k, v]) => `
      <button type="button" class="glass-subcard flex-center" style="padding:0.9rem;border-radius:16px;cursor:pointer;font-family:inherit;font-weight:600;gap:0.75rem;" data-more-to="${k}">
        <span style="color:var(--gold);">${v.icon}</span>
        <span>${v.label}</span>
      </button>
    `).join('');

    backdrop.classList.remove('hidden');

    grid.querySelectorAll('[data-more-to]').forEach((b) => {
      b.addEventListener('click', () => {
        closeMoreSheet();
        FF.Utils.haptic?.(8);
        goTo(b.dataset.moreTo);
      });
    });
  }

  function closeMoreSheet() {
    const backdrop = document.getElementById('more-sheet-backdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  function openGlobalSearch() {
    FF.Utils.openModal({
      title: 'Global Search',
      bodyHtml: `
        <div class="stack-sm">
          <input type="text" id="g-search-inp" class="input-field" placeholder="Search tasks, habits, study..." autocomplete="off">
          <div id="g-search-results" class="stack-sm" style="max-height:50vh;overflow-y:auto;padding:0.4rem 0;">
            <p class="muted-text">Type to search anything across Nexora.</p>
          </div>
        </div>
      `,
      onOpen: (body) => {
        const inp = body.querySelector('#g-search-inp');
        const res = body.querySelector('#g-search-results');
        inp?.focus();

        inp?.addEventListener('input', () => {
          const q = inp.value.trim().toLowerCase();
          if (!q) {
            res.innerHTML = '<p class="muted-text">Type to search anything across Nexora.</p>';
            return;
          }
          const st = FF.Storage.getState();
          const matches = [];

          (st.timetable.tasks || []).forEach((t) => {
            if ((t.title || '').toLowerCase().includes(q)) {
              matches.push({ title: t.title, sub: `Task • ${t.date || 'Today'}`, go: 'timetable' });
            }
          });
          (st.habits.items || []).forEach((h) => {
            if ((h.name || '').toLowerCase().includes(q)) {
              matches.push({ title: h.name, sub: `Habit • ${h.group}`, go: 'habits' });
            }
          });

          if (!matches.length) {
            res.innerHTML = '<p class="muted-text">No matching items found.</p>';
            return;
          }

          res.innerHTML = matches.slice(0, 8).map((m) => `
            <div class="glass-subcard flex-between" style="cursor:pointer;" data-g-go="${m.go}">
              <div>
                <strong>${FF.Utils.escapeHtml(m.title)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(m.sub)}</div>
              </div>
              <span>&rsaquo;</span>
            </div>
          `).join('');

          res.querySelectorAll('[data-g-go]').forEach((el) => {
            el.addEventListener('click', () => {
              FF.Utils.closeModal();
              goTo(el.dataset.gGo);
            });
          });
        });
      }
    });
  }

  function openCommandCentre() {
    openMoreSheet();
  }

  // Intercept native Android back button event from MainActivity
  window.addEventListener('nx-hardware-back-pressed', () => {
    const handled = goBackInApp();
    if (!handled && FF.Native?.isNativeAndroid?.()) {
      FF.Native.callNative?.('exitApp');
    }
  });

  FF.Navigation = {
    DASHBOARDS,
    getCurrentView,
    goTo,
    goBackInApp,
    renderNavigation,
    refreshActiveView,
    openMoreSheet,
    closeMoreSheet,
    openGlobalSearch,
    openCommandCentre
  };
})();
