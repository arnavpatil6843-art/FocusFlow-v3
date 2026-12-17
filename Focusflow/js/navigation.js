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

  function getCurrentView() { return currentView; }

  function goTo(viewId, pushHistory = true) {
    if (!DASHBOARDS[viewId]) return;
    if (viewId === currentView) return;

    if (pushHistory) navHistory.push(viewId);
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
    const picker = document.getElementById('ff-glass-picker-backdrop');
    if (picker && !picker.classList.contains('hidden')) { picker.classList.add('hidden'); return true; }

    const timepicker = document.getElementById('timepicker-backdrop');
    if (timepicker && !timepicker.classList.contains('hidden')) { timepicker.classList.add('hidden'); return true; }

    const modal = document.getElementById('modal-backdrop');
    if (modal && !modal.classList.contains('hidden')) { FF.Utils.closeModal(); return true; }

    const moreSheet = document.getElementById('more-sheet-backdrop');
    if (moreSheet && !moreSheet.classList.contains('hidden')) { closeMoreSheet(); return true; }

    if (currentView === 'settings' && FF.Settings?.isSubPageOpen?.()) { FF.Settings.closeSubPage(); return true; }

    if (navHistory.length > 1) {
      navHistory.pop();
      goTo(navHistory[navHistory.length - 1], false);
      return true;
    }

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
    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
  }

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
    closeMoreSheet
  };
})();
