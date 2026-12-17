(function () {
  const FF = (window.FF = window.FF || {});
  const STATE_KEY = 'nexora_v1_state';
  const OLD_STATE_KEY = 'focusflow_v1_state';
  const BACKUPS_KEY = 'nexora_v1_backups';
  const DB_NAME = 'NexoraDB';
  const DB_VERSION = 1;
  const MEDIA_STORE = 'wardrobeMedia';

  const svgWrap = (inner, size = 18) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  FF.Icons = {
    home: svgWrap('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>'),
    timetable: svgWrap('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
    study: svgWrap('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>'),
    fitness: svgWrap('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    habits: svgWrap('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 5-5.5"/>'),
    styleStudio: svgWrap('<path d="M20.38 8.57l-3.77-3.77a2 2 0 0 0-2.16-.44l-2.45 1-2.45-1a2 2 0 0 0-2.16.44L3.62 8.57a1.5 1.5 0 0 0 .1 2.22L6 12.5V20a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7.5l2.28-1.71a1.5 1.5 0 0 0 .1-2.22z"/>'),
    analytics: svgWrap('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
    settings: svgWrap('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    more: svgWrap('<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>'),
    palette: svgWrap('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="14" cy="9" r="1.2" fill="currentColor"/><circle cx="15.5" cy="14" r="1.2" fill="currentColor"/>'),
    font: svgWrap('<path d="M5 6h14M12 6v13M8 19h8"/>'),
    sparkle: svgWrap('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    lock: svgWrap('<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    cloud: svgWrap('<path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.4 11a3.5 3.5 0 0 1-.9 8z"/>'),
    bell: svgWrap('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
    shield: svgWrap('<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/>'),
    trash: svgWrap('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    chevronLeft: svgWrap('<path d="M15 18l-6-6 6-6"/>'),
    chevronRight: svgWrap('<path d="M9 18l6-6-6-6"/>'),
    chevronDown: svgWrap('<path d="M6 9l6 6 6-6"/>'),
    check: svgWrap('<polyline points="20 6 9 17 4 12"/>', 15),
    close: svgWrap('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 14),
    dragDots: svgWrap('<circle cx="9" cy="6" r="1.5" fill="currentColor"/><circle cx="15" cy="6" r="1.5" fill="currentColor"/><circle cx="9" cy="12" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/><circle cx="9" cy="18" r="1.5" fill="currentColor"/><circle cx="15" cy="18" r="1.5" fill="currentColor"/>', 16),
    resizeGrip: svgWrap('<path d="M21 15v6h-6M21 21l-7-7"/>', 14),
    edit: svgWrap('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 15)
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayStr(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(dateStr, delta) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + delta);
    return todayStr(dt);
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function parseTimeToMins(hhmm) {
    if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function minsToTime(totalMins) {
    const clamped = ((Math.round(totalMins) % 1440) + 1440) % 1440;
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function haptic(ms = 10) {
    try {
      const st = loadState();
      if (st.settings?.hapticsEnabled === false) return;
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    } catch (_) {}
  }

  function showToast(message, duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, duration);
  }

  function openModal({ title, bodyHtml, footerHtml = '', onOpen = null }) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');
    if (!backdrop || !titleEl || !bodyEl || !footerEl) return;

    titleEl.textContent = title || 'Nexora';
    bodyEl.innerHTML = bodyHtml || '';
    if (footerHtml) {
      footerEl.innerHTML = footerHtml;
      footerEl.classList.remove('hidden');
    } else {
      footerEl.innerHTML = '';
      footerEl.classList.add('hidden');
    }
    backdrop.classList.remove('hidden');
    if (typeof onOpen === 'function') onOpen(bodyEl, footerEl);
    upgradeAllControls();
  }

  function closeModal() {
    document.getElementById('modal-backdrop')?.classList.add('hidden');
  }

  function confirmDialog({ title, message, confirmText = 'Confirm', danger = false, onConfirm }) {
    openModal({
      title,
      bodyHtml: `<p>${escapeHtml(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="dlg-cancel">Cancel</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="dlg-ok">${escapeHtml(confirmText)}</button>
      `,
      onOpen: (_b, footer) => {
        footer.querySelector('#dlg-cancel').addEventListener('click', closeModal);
        footer.querySelector('#dlg-ok').addEventListener('click', () => {
          closeModal();
          if (typeof onConfirm === 'function') onConfirm();
        });
      }
    });
  }

  function ensureGlassPickerBackdrop() {
    let bd = document.getElementById('ff-glass-picker-backdrop');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'ff-glass-picker-backdrop';
    bd.className = 'modal-backdrop hidden';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.innerHTML = `
      <div class="ff-glass-picker-dialog glass-card">
        <div class="modal-header">
          <h3 id="ff-gp-title">Select</h3>
          <button type="button" id="ff-gp-close" class="icon-btn" aria-label="Close">${FF.Icons.close}</button>
        </div>
        <div id="ff-gp-body" class="modal-body"></div>
      </div>
    `;
    document.body.appendChild(bd);
    bd.querySelector('#ff-gp-close').addEventListener('click', closeGlassPicker);
    bd.addEventListener('click', (e) => { if (e.target === bd) closeGlassPicker(); });
    return bd;
  }

  function closeGlassPicker() {
    document.getElementById('ff-glass-picker-backdrop')?.classList.add('hidden');
  }

  function openSelectPicker(selectEl, triggerBtn) {
    const bd = ensureGlassPickerBackdrop();
    const titleEl = bd.querySelector('#ff-gp-title');
    const bodyEl = bd.querySelector('#ff-gp-body');
    const lbl = selectEl.id ? document.querySelector(`label[for="${selectEl.id}"]`) : null;
    titleEl.textContent = lbl ? lbl.textContent.replace('*', '').trim() : 'Choose Option';

    const opts = Array.from(selectEl.options);
    bodyEl.innerHTML = `
      <div class="ff-select-options">
        ${opts.map((o, idx) => `
          <button type="button" class="ff-select-opt ${o.value === selectEl.value ? 'active' : ''}" data-opt-idx="${idx}">
            <span>${escapeHtml(o.textContent)}</span>
            ${o.value === selectEl.value ? `<span style="color:var(--gold);">${FF.Icons.check}</span>` : ''}
          </button>
        `).join('')}
      </div>
    `;
    bd.classList.remove('hidden');

    bodyEl.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = opts[Number(btn.dataset.optIdx)];
        if (!chosen) return;
        selectEl.value = chosen.value;
        triggerBtn.querySelector('.ff-picker-val').textContent = chosen.textContent;
        closeGlassPicker();
        selectEl.dispatchEvent(new Event('input', { bubbles: true }));
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  function openDatePicker(dateInp, triggerBtn) {
    const bd = ensureGlassPickerBackdrop();
    const titleEl = bd.querySelector('#ff-gp-title');
    const bodyEl = bd.querySelector('#ff-gp-body');
    const lbl = dateInp.id ? document.querySelector(`label[for="${dateInp.id}"]`) : null;
    titleEl.textContent = lbl ? lbl.textContent.replace('*', '').trim() : 'Select Date';

    const today = todayStr();
    let selected = /^\d{4}-\d{2}-\d{2}$/.test(dateInp.value) ? dateInp.value : today;
    let [viewY, viewM] = selected.split('-').map(Number);

    function drawCal() {
      const monthName = new Date(viewY, viewM - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      const firstDay = new Date(viewY, viewM - 1, 1).getDay();
      const daysInM = new Date(viewY, viewM, 0).getDate();

      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div></div>');
      for (let d = 1; d <= daysInM; d++) {
        const ds = `${viewY}-${String(viewM).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells.push(`<button type="button" class="ff-cal-day ${ds === today ? 'today' : ''} ${ds === selected ? 'selected' : ''}" data-pick-date="${ds}">${d}</button>`);
      }

      bodyEl.innerHTML = `
        <div class="flex-between" style="margin-bottom:0.6rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-prev">${FF.Icons.chevronLeft}</button>
          <strong style="color:var(--ink);">${escapeHtml(monthName)}</strong>
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-next">${FF.Icons.chevronRight}</button>
        </div>
        <div class="ff-cal-grid">
          <div class="ff-cal-head">Su</div><div class="ff-cal-head">Mo</div><div class="ff-cal-head">Tu</div>
          <div class="ff-cal-head">We</div><div class="ff-cal-head">Th</div><div class="ff-cal-head">Fr</div><div class="ff-cal-head">Sa</div>
          ${cells.join('')}
        </div>
      `;

      bodyEl.querySelector('#ff-cal-prev').addEventListener('click', () => { viewM--; if (viewM < 1) { viewM = 12; viewY--; } drawCal(); });
      bodyEl.querySelector('#ff-cal-next').addEventListener('click', () => { viewM++; if (viewM > 12) { viewM = 1; viewY++; } drawCal(); });
      bodyEl.querySelectorAll('[data-pick-date]').forEach((b) => b.addEventListener('click', () => {
        dateInp.value = b.dataset.pickDate;
        triggerBtn.querySelector('.ff-picker-val').textContent = formatDateDisplay(b.dataset.pickDate);
        closeGlassPicker();
        dateInp.dispatchEvent(new Event('input', { bubbles: true }));
        dateInp.dispatchEvent(new Event('change', { bubbles: true }));
      }));
    }

    drawCal();
    bd.classList.remove('hidden');
  }

  function upgradeAllControls() {
    document.querySelectorAll('select:not([data-ff-upgraded]), input[type="date"]:not([data-ff-upgraded])').forEach((el) => {
      if (el.closest('#ff-glass-picker-backdrop')) return;
      el.dataset.ffUpgraded = '1';
      el.classList.add('ff-native-hidden');
      el.tabIndex = -1;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ff-picker-trigger';

      if (el.tagName === 'SELECT') {
        const curText = el.options[el.selectedIndex]?.textContent || 'Select';
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(curText)}</span><span class="ff-picker-chevron">${FF.Icons.chevronDown}</span>`;
        btn.addEventListener('click', () => openSelectPicker(el, btn));
        el.addEventListener('change', () => {
          btn.querySelector('.ff-picker-val').textContent = el.options[el.selectedIndex]?.textContent || 'Select';
        });
      } else if (el.type === 'date') {
        const disp = el.value ? formatDateDisplay(el.value) : 'Pick date';
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(disp)}</span><span class="ff-picker-chevron">${FF.Icons.chevronDown}</span>`;
        btn.addEventListener('click', () => openDatePicker(el, btn));
        el.addEventListener('change', () => {
          btn.querySelector('.ff-picker-val').textContent = el.value ? formatDateDisplay(el.value) : 'Pick date';
        });
      }

      el.parentNode.insertBefore(btn, el.nextSibling);
    });
  }

  function createDefaultState() {
    const today = todayStr();
    return {
      appVersion: '3.1.0',
      setupCompleted: false,
      lastSavedAt: new Date().toISOString(),
      profile: {
        name: 'Friend',
        primaryFocus: 'Deep Study & Balanced Habits'
      },
      homeLayout: {
        mode: 'manual',
        widgets: [
          { id: 'w_focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', size: 'medium', visible: true, config: {} },
          { id: 'w_score', type: 'daily_score', title: 'Daily Progress Score', size: 'medium', visible: true, config: {} },
          { id: 'w_tt_today', type: 'timetable', title: "Today's Timetable", size: 'medium', visible: true, config: { filter: 'today' } },
          { id: 'w_study', type: 'study', title: 'Study Dial', size: 'small', visible: true, config: {} },
          { id: 'w_fitness', type: 'fitness', title: 'Fitness & Recovery', size: 'small', visible: true, config: {} },
          { id: 'w_habits', type: 'habits', title: 'Habit Rhythm', size: 'small', visible: true, config: {} },
          { id: 'w_screentime', type: 'screentime', title: 'Screen Time Meter', size: 'small', visible: true, config: {} }
        ]
      },
      navigation: {
        mobileShortcuts: ['home', 'study', 'fitness', 'habits']
      },
      timetable: { tasks: [], selectedDate: today },
      study: {
        dailyTargetMinutes: 360,
        studyDurationMinutes: 50,
        breakDurationMinutes: 10,
        autoStartNext: false,
        timer: { status: 'idle', phase: 'study', remainingSeconds: 3000, endTimestamp: null, linkedTaskId: null },
        sessions: [],
        distraction: {
          appBlockingEnabled: false,
          websiteBlockingEnabled: false,
          strictExit: false,
          blockedApps: [],
          blockedWebsites: ['instagram.com', 'reddit.com'],
          warningMessage: 'Stay aligned with your focus session.'
        }
      },
      fitness: {
        restDaysPerWeek: [0, 3],
        plans: [
          {
            id: 'plan_foundation', name: 'Sustainable Full-Body Strength', focus: 'Strength & Posture',
            exercises: [
              { name: 'Goblet Squat', sets: 3, reps: 10, weight: 12, difficulty: 'Moderate' },
              { name: 'Incline Push-Up', sets: 3, reps: 12, weight: 0, difficulty: 'Moderate' },
              { name: 'Bent-Over Row', sets: 3, reps: 10, weight: 10, difficulty: 'Moderate' }
            ]
          }
        ],
        logs: []
      },
      habits: {
        items: [
          { id: 'hab_1', name: 'Hydrate on waking', group: 'Morning', priority: 'medium', reminderTime: '07:30', completedDates: {} },
          { id: 'hab_2', name: 'Prepare desk before study', group: 'Focus & Study', priority: 'high', reminderTime: '08:30', completedDates: {} },
          { id: 'hab_3', name: '15-min outdoor walk', group: 'Health', priority: 'medium', reminderTime: '17:00', completedDates: {} }
        ]
      },
      styleStudio: { items: [], outfits: [] },
      analytics: { screenTime: { sessionMinutesByDate: {} } },
      settings: {
        palettePreset: 'obsidian-champagne',
        glassStyle: 'frosted',
        cornerStyle: 'editorial',
        fontPreset: 'editorial',
        signatureAnimation: 'all',
        hapticsEnabled: true,
        notificationsMaster: true,
        appLockEnabled: false,
        appLockHash: '',
        userManuallyEnabledLock: false
      },
      diagnostics: { errors: [] }
    };
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const out = Array.isArray(target) ? [...target] : { ...target };
    Object.keys(source).forEach((key) => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        out[key] = deepMerge(target[key], source[key]);
      } else {
        out[key] = source[key];
      }
    });
    return out;
  }

  let cachedState = null;

  function loadState() {
    if (cachedState) return cachedState;
    const defaults = createDefaultState();
    try {
      let raw = localStorage.getItem(STATE_KEY);
      if (!raw) raw = localStorage.getItem(OLD_STATE_KEY);
      if (!raw) {
        cachedState = defaults;
        saveState(cachedState);
        return cachedState;
      }
      cachedState = deepMerge(defaults, JSON.parse(raw));
      if (!cachedState.setupCompleted || cachedState.settings.userManuallyEnabledLock !== true) {
        cachedState.settings.appLockEnabled = false;
        cachedState.settings.appLockHash = '';
        cachedState.settings.userManuallyEnabledLock = false;
      }
      return cachedState;
    } catch (_) {
      cachedState = defaults;
      return cachedState;
    }
  }

  function saveState(state) {
    cachedState = state;
    state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function updateState(mutator) {
    const state = loadState();
    mutator(state);
    saveState(state);
    return state;
  }

  function logError(message, err) {
    try {
      const state = cachedState || createDefaultState();
      state.diagnostics = state.diagnostics || { errors: [] };
      state.diagnostics.errors.unshift({ id: uid('err'), time: new Date().toISOString(), message, detail: String(err?.message || err || '') });
    } catch (_) {}
  }

  FF.Storage = {
    getState: loadState,
    saveState,
    updateState,
    logError
  };

  document.addEventListener('DOMContentLoaded', upgradeAllControls);
  FF.Utils = {
    uid, todayStr, addDays, formatDateDisplay, parseTimeToMins, minsToTime,
    escapeHtml, haptic, playChime, showToast, openModal, closeModal, confirmDialog,
    upgradeAllControls
  };
})();
