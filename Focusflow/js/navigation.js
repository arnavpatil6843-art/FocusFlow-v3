/**
 * Focusflow/js/navigation.js — Nexora Navigation Shell & Center Study Orb (V10.4)
 * • Preserves #nx-center-orb-btn with the permanent Open Study Book emblem
 * • Syncs desktop sidebar, inline top-bar, mobile dock & Explore bottom sheet
 * • Dual Stealth secret command "#vault" supported inside Global Search
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});

  function getDashboards() {
    const I = FF.Icons || {};
    return {
      home: { label: 'Home', short: 'Home', icon: I.home || '' },
      timetable: { label: 'Timetable', short: 'Schedule', icon: I.timetable || '' },
      study: { label: 'Study Timer', short: 'Study', icon: I.study || '' },
      fitness: { label: 'Fitness', short: 'Fitness', icon: I.fitness || '' },
      habits: { label: 'Habits', short: 'Habits', icon: I.habits || '' },
      styleStudio: { label: 'Style Studio', short: 'Style', icon: I.styleStudio || '' },
      analytics: { label: 'Analytics', short: 'Stats', icon: I.analytics || '' },
      settings: { label: 'Settings', short: 'Settings', icon: I.settings || '' }
    };
  }

  let currentView = 'home';
  const navHistory = ['home'];

  function getCurrentView() {
    return currentView;
  }

  function goTo(viewId, pushHistory = true) {
    const DASH = getDashboards();
    if (!DASH[viewId]) return;

    if (pushHistory && viewId !== currentView) {
      navHistory.push(viewId);
      if (navHistory.length > 20) navHistory.shift();
    }
    const changed = viewId !== currentView;
    currentView = viewId;

    document.querySelectorAll('.dashboard-view').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add('active');

    if (changed) {
      window.NexoraThemes?.triggerTransitionFx?.();
      window.NexoraThemes?.playThemeSfx?.('tap');
    }

    renderNavigation();
    refreshActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBackInApp() {
    const picker = document.getElementById('ff-glass-picker-backdrop');
    if (picker && !picker.classList.contains('hidden')) {
      picker.classList.add('hidden');
      return true;
    }

    const zen = document.getElementById('zen-curtain');
    if (zen && !zen.classList.contains('hidden')) {
      FF.App?.exitZen?.();
      return true;
    }

    const pin = document.getElementById('pin-lock-overlay');
    if (pin && !pin.classList.contains('hidden')) {
      FF.App?.cancelPinOverlay?.();
      return true;
    }

    const modal = document.getElementById('modal-backdrop');
    if (modal && !modal.classList.contains('hidden')) {
      FF.Utils.closeModal();
      return true;
    }

    const moreSheet = document.getElementById('more-sheet-backdrop');
    if (moreSheet && !moreSheet.classList.contains('hidden')) {
      closeMoreSheet();
      return true;
    }

    if (currentView === 'settings' && FF.Settings?.isSubPageOpen?.()) {
      FF.Settings.closeSubPage();
      return true;
    }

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
    try {
      if (currentView === 'home') FF.App?.renderHome?.();
      else if (currentView === 'timetable') FF.Timetable?.render?.();
      else if (currentView === 'study') FF.Study?.render?.();
      else if (currentView === 'fitness') (window.NexoraFitness?.render || window.NexoraFitness?.init)?.();
      else if (currentView === 'habits') FF.Habits?.render?.();
      else if (currentView === 'styleStudio') FF.StyleStudio?.render?.();
      else if (currentView === 'analytics') FF.Analytics?.render?.();
      else if (currentView === 'settings') FF.Settings?.render?.();
    } catch (err) {
      FF.Storage?.logError?.(`render:${currentView}`, err);
      const target = document.getElementById(`view-${currentView}`);
      if (target) {
        target.innerHTML = `<div class="glass-card card-pad"><strong style="color:#FCA5A5;">View failed to render</strong><p class="tiny-note">${FF.Utils.escapeHtml(err?.message || err)}</p></div>`;
      }
    }
  }

  function syncMobileShortcuts() {
    const row = document.getElementById('mobile-nav-buttons');
    if (!row) return;

    const DASH = getDashboards();
    const st = FF.Storage?.getState?.();
    const saved = Array.isArray(st?.navigation?.mobileShortcuts)
      ? st.navigation.mobileShortcuts.filter((k) => k && k !== 'study' && DASH[k])
      : ['home', 'timetable', 'fitness'];

    const leftKeys = [saved[0] || 'home', saved[1] || 'timetable'];
    const rightKey = saved.find((k) => !leftKeys.includes(k)) || 'fitness';

    const bookSvg = window.NexoraThemes?.STUDY_BOOK_SVG || FF.Icons?.study || '';

    const sideBtn = (k) => {
      const d = DASH[k] || DASH.home;
      return `<button type="button" class="mobile-nav-btn ${k === currentView ? 'active' : ''}" data-view="${k}" aria-label="${FF.Utils.escapeHtml(d.label)}">
        ${d.icon}
        <span>${FF.Utils.escapeHtml(d.short)}</span>
      </button>`;
    };

    row.innerHTML = `
      ${sideBtn(leftKeys[0])}
      ${sideBtn(leftKeys[1])}
      <button type="button" class="mobile-nav-btn center-orb-btn ${currentView === 'study' ? 'active' : ''}" id="nx-center-orb-btn" data-view="study" aria-label="Study">
        <span class="center-orb-ring" id="nx-center-orb-icon">${bookSvg}</span>
        <span class="center-orb-label">Study</span>
      </button>
      ${sideBtn(rightKey)}
      <button type="button" class="mobile-nav-btn" id="open-more-tab-btn" aria-label="More">
        ${FF.Icons.more}
        <span>More</span>
      </button>`;

    row.querySelectorAll('[data-view]').forEach((btn) => {
      btn.onclick = () => {
        FF.Utils.haptic?.(8);
        goTo(btn.dataset.view);
      };
    });

    const moreBtn = document.getElementById('open-more-tab-btn');
    if (moreBtn) moreBtn.onclick = openMoreSheet;

    const nanoLabel = document.getElementById('nano-nav-label');
    if (nanoLabel) {
      const alias = st?.profile?.appAlias || 'NEXORA';
      nanoLabel.textContent = `${alias.toUpperCase()} • ${(DASH[currentView]?.short || 'HOME').toUpperCase()}`;
    }

    const nanoPill = document.getElementById('nano-nav-pill');
    if (nanoPill) nanoPill.onclick = openMoreSheet;
  }

  function renderNavigation() {
    const DASH = getDashboards();
    const desktopNav = document.getElementById('desktop-nav-links');
    const inlineNav = document.getElementById('header-inline-nav');

    if (desktopNav) {
      desktopNav.innerHTML = Object.entries(DASH).map(([k, v]) => `
        <button type="button" class="nav-item-btn ${k === currentView ? 'active' : ''}" data-nav-to="${k}">
          ${v.icon}
          <span>${FF.Utils.escapeHtml(v.label)}</span>
        </button>`).join('');
      desktopNav.querySelectorAll('[data-nav-to]').forEach((btn) => {
        btn.onclick = () => {
          FF.Utils.haptic?.(8);
          goTo(btn.dataset.navTo);
        };
      });
    }

    if (inlineNav) {
      inlineNav.innerHTML = ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'].map((k) => {
        const v = DASH[k];
        return `<button type="button" class="chip-btn ${k === currentView ? 'active' : ''}" data-nav-to="${k}">${FF.Utils.escapeHtml(v.short)}</button>`;
      }).join('');
      inlineNav.querySelectorAll('[data-nav-to]').forEach((btn) => {
        btn.onclick = () => {
          FF.Utils.haptic?.(8);
          goTo(btn.dataset.navTo);
        };
      });
    }

    syncMobileShortcuts();

    const closeMore = document.getElementById('close-more-sheet');
    if (closeMore) closeMore.onclick = closeMoreSheet;
    const moreBd = document.getElementById('more-sheet-backdrop');
    if (moreBd) {
      moreBd.onclick = (e) => {
        if (e.target === moreBd) closeMoreSheet();
      };
    }
  }

  function openMoreSheet() {
    const backdrop = document.getElementById('more-sheet-backdrop');
    const grid = document.getElementById('more-sheet-grid');
    if (!backdrop || !grid) return;

    const DASH = getDashboards();
    grid.innerHTML = Object.entries(DASH).map(([k, v]) => `
      <button type="button" class="nav-item-btn glass-subcard ${k === currentView ? 'active' : ''}" style="justify-content:flex-start;" data-more-to="${k}">
        <span style="color:var(--accent-primary);display:flex;">${v.icon}</span>
        <span>${FF.Utils.escapeHtml(v.label)}</span>
      </button>`).join('');

    backdrop.classList.remove('hidden');
    grid.querySelectorAll('[data-more-to]').forEach((btn) => {
      btn.onclick = () => {
        closeMoreSheet();
        FF.Utils.haptic?.(8);
        goTo(btn.dataset.moreTo);
      };
    });
  }

  function closeMoreSheet() {
    document.getElementById('more-sheet-backdrop')?.classList.add('hidden');
  }

  function openGlobalSearch() {
    FF.Utils.openModal({
      title: 'Command & Search',
      bodyHtml: `
        <div class="stack-sm">
          <input type="text" id="g-search-inp" class="input-field" placeholder="Search tasks, habits, workouts, or run command..." autocomplete="off">
          <div id="g-search-results" class="stack-sm" style="max-height:52vh;overflow-y:auto;">
            <p class="tiny-note">Type to jump across Timetable, Habits, Fitness, and Dashboards.</p>
          </div>
        </div>`,
      onOpen: (body) => {
        const inp = body.querySelector('#g-search-inp');
        const res = body.querySelector('#g-search-results');
        inp?.focus();

        inp?.addEventListener('input', () => {
          const raw = inp.value.trim();
          const q = raw.toLowerCase();

          // Secret zero-trace command trigger
          if (q === '#vault') {
            inp.value = '';
            FF.Utils.closeModal();
            FF.App?.openStealthVaultFlow?.();
            return;
          }

          if (!q) {
            res.innerHTML = '<p class="tiny-note">Type to jump across Timetable, Habits, Fitness, and Dashboards.</p>';
            return;
          }

          const st = FF.Storage.getState();
          const matches = [];
          const DASH = getDashboards();

          Object.entries(DASH).forEach(([k, v]) => {
            if (v.label.toLowerCase().includes(q)) {
              matches.push({ title: `Open ${v.label}`, sub: 'Dashboard', go: k });
            }
          });
          (st.timetable?.tasks || []).forEach((t) => {
            if ((t.title || '').toLowerCase().includes(q)) {
              matches.push({ title: t.title, sub: `Task • ${t.date || 'Today'}`, go: 'timetable' });
            }
          });
          (st.habits?.items || []).forEach((h) => {
            if ((h.name || '').toLowerCase().includes(q)) {
              matches.push({ title: h.name, sub: `Habit • ${h.group || 'Daily'}`, go: 'habits' });
            }
          });
          (st.fitness?.plans || []).forEach((p) => {
            if ((p.name || '').toLowerCase().includes(q)) {
              matches.push({ title: p.name, sub: 'Workout Split', go: 'fitness' });
            }
          });
          (st.brainDump || []).forEach((n) => {
            if ((n.text || '').toLowerCase().includes(q)) {
              matches.push({ title: n.text, sub: 'Quick Note', go: 'home' });
            }
          });

          if (!matches.length) {
            res.innerHTML = '<p class="muted-text">No matching items found.</p>';
            return;
          }

          res.innerHTML = matches.slice(0, 10).map((m) => `
            <button type="button" class="glass-subcard flex-between" style="cursor:pointer;text-align:left;width:100%;" data-g-go="${m.go}">
              <div>
                <strong>${FF.Utils.escapeHtml(m.title)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(m.sub)}</div>
              </div>
              <span style="color:var(--taupe);">${FF.Icons.chevronRight}</span>
            </button>`).join('');

          res.querySelectorAll('[data-g-go]').forEach((el) => {
            el.onclick = () => {
              FF.Utils.closeModal();
              goTo(el.dataset.gGo);
            };
          });
        });
      }
    });
  }

  function openCommandCentre() {
    openMoreSheet();
  }

  window.addEventListener('nx-hardware-back-pressed', () => {
    const handled = goBackInApp();
    if (!handled && FF.Native?.isNativeAndroid?.()) {
      FF.Native.callNative?.('exitApp');
    }
  });

  FF.Navigation = {
    get DASHBOARDS() { return getDashboards(); },
    getCurrentView,
    goTo,
    goBackInApp,
    renderNavigation,
    syncMobileShortcuts,
    refreshActiveView,
    openMoreSheet,
    closeMoreSheet,
    openGlobalSearch,
    openCommandCentre
  };
})();
