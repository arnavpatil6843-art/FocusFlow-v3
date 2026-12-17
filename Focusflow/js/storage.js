(function () {
  const FF = (window.FF = window.FF || {});
  const STATE_KEY = 'nexora_v1_state';
  const OLD_STATE_KEY = 'focusflow_v1_state';
  const BACKUPS_KEY = 'nexora_v1_backups';
  const DB_NAME = 'NexoraDB';
  const DB_VERSION = 1;
  const MEDIA_STORE = 'wardrobeMedia';

  // Unified 1.5px Minimalist Line-Art SVG Icon Library (Zero Raw Emojis)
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
    backdrop: svgWrap('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-4 4 3 4-5 5 6"/>'),
    font: svgWrap('<path d="M5 6h14M12 6v13M8 19h8"/>'),
    sparkle: svgWrap('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    lock: svgWrap('<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    cloud: svgWrap('<path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.4 11a3.5 3.5 0 0 1-.9 8z"/>'),
    bell: svgWrap('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
    shield: svgWrap('<path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/>'),
    trash: svgWrap('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    info: svgWrap('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
    play: svgWrap('<polygon points="6,4 20,12 6,20"/>'),
    pause: svgWrap('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'),
    next: svgWrap('<polygon points="5,4 15,12 5,20"/><line x1="19" y1="5" x2="19" y2="19"/>'),
    prev: svgWrap('<polygon points="19,4 9,12 19,20"/><line x1="5" y1="5" x2="5" y2="19"/>'),
    spotify: svgWrap('<circle cx="12" cy="12" r="9"/><path d="M8 10.5c3-.8 6.5-.5 9 .8M8.5 13.5c2.5-.6 5.2-.4 7.3.6M9 16.2c2-.4 4-.2 5.6.5"/>')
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
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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

  function showToast(message, duration = 3200) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, duration);
  }

  function showUndoToast(message, onUndo, duration = 4200) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="btn btn-primary btn-sm">Undo</button>`;
    container.appendChild(el);
    const btn = el.querySelector('button');
    let undone = false;
    btn.addEventListener('click', () => {
      if (undone) return;
      undone = true;
      el.remove();
      if (typeof onUndo === 'function') onUndo();
    });
    setTimeout(() => { if (!undone) el.remove(); }, duration);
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

  const WARDROBE_PALETTE = [
    '#FFFDF9', '#F3EDE2', '#E5D8C5', '#D2B892', '#8C7154', '#352E28',
    '#B7C5AA', '#8E9B80', '#4E634D', '#8FA9A0', '#5F788C', '#24344D',
    '#F2D7D3', '#C89A8E', '#B85D53', '#D69F7E', '#C5A46D', '#8C4343',
    '#E5DFEE', '#9E90B8', '#5E5470', '#D9CFC4', '#6E6E6E', '#1E1E1E'
  ];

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
          <button type="button" id="ff-gp-close" class="icon-btn" aria-label="Close">&times;</button>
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
            ${o.value === selectEl.value ? '<span>&#10003;</span>' : ''}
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
        <div class="flex-between">
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-prev">&larr;</button>
          <strong>${escapeHtml(monthName)}</strong>
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-next">&rarr;</button>
        </div>
        <div class="ff-cal-grid">
          <div class="ff-cal-head">Su</div><div class="ff-cal-head">Mo</div><div class="ff-cal-head">Tu</div>
          <div class="ff-cal-head">We</div><div class="ff-cal-head">Th</div><div class="ff-cal-head">Fr</div><div class="ff-cal-head">Sa</div>
          ${cells.join('')}
        </div>
        <div class="flex-between" style="margin-top:0.85rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-today">Today</button>
          <button type="button" class="btn btn-primary btn-sm" id="ff-cal-cancel">Cancel</button>
        </div>
      `;

      bodyEl.querySelector('#ff-cal-prev').addEventListener('click', () => { viewM--; if (viewM < 1) { viewM = 12; viewY--; } drawCal(); });
      bodyEl.querySelector('#ff-cal-next').addEventListener('click', () => { viewM++; if (viewM > 12) { viewM = 1; viewY++; } drawCal(); });
      bodyEl.querySelector('#ff-cal-cancel').addEventListener('click', closeGlassPicker);
      bodyEl.querySelector('#ff-cal-today').addEventListener('click', () => pick(today));
      bodyEl.querySelectorAll('[data-pick-date]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.pickDate)));
    }

    function pick(ds) {
      dateInp.value = ds;
      triggerBtn.querySelector('.ff-picker-val').textContent = formatDateDisplay(ds);
      closeGlassPicker();
      dateInp.dispatchEvent(new Event('input', { bubbles: true }));
      dateInp.dispatchEvent(new Event('change', { bubbles: true }));
    }

    drawCal();
    bd.classList.remove('hidden');
  }

  function openColorPicker(colorInp, triggerBtn) {
    const bd = ensureGlassPickerBackdrop();
    bd.querySelector('#ff-gp-title').textContent = 'Select Colour Swatch';
    const bodyEl = bd.querySelector('#ff-gp-body');
    const cur = (colorInp.value || '#8E9B80').toUpperCase();

    bodyEl.innerHTML = `
      <div class="stack-sm">
        <div class="ff-color-grid">
          ${WARDROBE_PALETTE.map((hex) => `
            <button type="button" class="ff-color-swatch ${hex.toUpperCase() === cur ? 'active' : ''}" data-pick-hex="${hex}" style="background:${hex};" aria-label="${hex}"></button>
          `).join('')}
        </div>
        <div class="form-group">
          <label class="form-label" for="ff-hex-manual">Or Custom Hex Code</label>
          <div class="flex-center">
            <input id="ff-hex-manual" class="input-field" value="${escapeHtml(cur)}" placeholder="#8E9B80">
            <button type="button" class="btn btn-primary btn-sm" id="ff-hex-apply">Apply</button>
          </div>
        </div>
      </div>
    `;
    bd.classList.remove('hidden');

    function applyHex(hex) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) { showToast('Enter a valid 6-digit hex color like #C5A46D.'); return; }
      colorInp.value = hex;
      triggerBtn.querySelector('.color-dot').style.background = hex;
      triggerBtn.querySelector('.ff-picker-val').textContent = hex.toUpperCase();
      closeGlassPicker();
      colorInp.dispatchEvent(new Event('input', { bubbles: true }));
      colorInp.dispatchEvent(new Event('change', { bubbles: true }));
    }

    bodyEl.querySelectorAll('[data-pick-hex]').forEach((b) => b.addEventListener('click', () => applyHex(b.dataset.pickHex)));
    bodyEl.querySelector('#ff-hex-apply').addEventListener('click', () => applyHex(bodyEl.querySelector('#ff-hex-manual').value.trim()));
  }

  function enableKeyboardSuggestions() {
    document.querySelectorAll('input:not([data-ff-kb]), textarea:not([data-ff-kb])').forEach((el) => {
      el.dataset.ffKb = '1';
      const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (t === 'password' || t === 'number' || t === 'date' || t === 'color' || t === 'file' || t === 'checkbox' || t === 'range') return;
      if (t === 'search') el.setAttribute('type', 'text');
      el.setAttribute('autocorrect', 'on');
      el.setAttribute('autocomplete', 'on');
      el.setAttribute('autocapitalize', 'sentences');
      el.setAttribute('spellcheck', 'true');
    });
  }

  function upgradeAllControls() {
    enableKeyboardSuggestions();
    document.querySelectorAll('select:not([data-ff-upgraded]), input[type="date"]:not([data-ff-upgraded]), input[type="color"]:not([data-ff-upgraded])').forEach((el) => {
      if (el.closest('#ff-glass-picker-backdrop')) return;
      el.dataset.ffUpgraded = '1';
      el.classList.add('ff-native-hidden');
      el.tabIndex = -1;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ff-picker-trigger';

      if (el.tagName === 'SELECT') {
        const curText = el.options[el.selectedIndex]?.textContent || 'Select';
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(curText)}</span><span class="ff-picker-chevron">&#9662;</span>`;
        btn.addEventListener('click', () => openSelectPicker(el, btn));
        el.addEventListener('change', () => {
          btn.querySelector('.ff-picker-val').textContent = el.options[el.selectedIndex]?.textContent || 'Select';
        });
      } else if (el.type === 'date') {
        if (el.style.width === 'auto') btn.style.width = 'auto';
        const disp = el.value ? formatDateDisplay(el.value) : 'Pick date';
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(disp)}</span><span class="ff-picker-chevron">${FF.Icons.timetable}</span>`;
        btn.addEventListener('click', () => openDatePicker(el, btn));
        el.addEventListener('change', () => {
          btn.querySelector('.ff-picker-val').textContent = el.value ? formatDateDisplay(el.value) : 'Pick date';
        });
      } else if (el.type === 'color') {
        const hex = (el.value || '#8E9B80').toUpperCase();
        btn.innerHTML = `<span class="flex-center"><span class="color-dot" style="background:${escapeHtml(hex)};width:18px;height:18px;"></span><span class="ff-picker-val">${escapeHtml(hex)}</span></span><span class="ff-picker-chevron">&#9662;</span>`;
        btn.addEventListener('click', () => openColorPicker(el, btn));
      }

      el.addEventListener('focus', () => btn.focus());
      el.parentNode.insertBefore(btn, el.nextSibling);
    });
  }

  let controlObserverStarted = false;
  function initGlassControlUpgrader() {
    if (controlObserverStarted) return;
    controlObserverStarted = true;
    upgradeAllControls();
    let raf = null;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        upgradeAllControls();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', initGlassControlUpgrader);

  FF.Utils = {
    uid, todayStr, addDays, formatDateDisplay, parseTimeToMins, minsToTime,
    escapeHtml, haptic, playChime, showToast, showUndoToast, openModal, closeModal, confirmDialog,
    upgradeAllControls
  };

  function createDefaultState() {
    const today = todayStr();
    return {
      appVersion: '3.1.0',
      setupCompleted: false,
      deactivated: false,
      lastSavedAt: new Date().toISOString(),
      profile: {
        name: 'Friend',
        primaryFocus: 'Deep Study & Balanced Habits',
        coachingScheduleNote: '',
        coachingShirtName: 'Coaching Tee'
      },
      homeLayout: {
        mode: 'manual',
        dismissedSuggestionKey: '',
        widgets: [
          { id: 'w_focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', size: 'medium', tall: false, visible: true, config: {} },
          { id: 'w_score', type: 'daily_score', title: 'Daily Progress Score', size: 'medium', tall: false, visible: true, config: {} },
          { id: 'w_tt_today', type: 'timetable', title: "Today's Timetable", size: 'medium', tall: false, visible: true, config: { filter: 'today', hideCompleted: false, showNotes: false, showPriority: true, maxItems: 5 } },
          { id: 'w_next', type: 'next_task', title: 'Next Upcoming Task', size: 'small', tall: false, visible: true, config: {} },
          { id: 'w_study', type: 'study', title: 'Study Progress', size: 'small', tall: false, visible: true, config: {} },
          { id: 'w_fitness', type: 'fitness', title: 'Fitness & Recovery', size: 'small', tall: false, visible: true, config: {} },
          { id: 'w_habits', type: 'habits', title: 'Habit Completion', size: 'small', tall: false, visible: true, config: {} },
          { id: 'w_screentime', type: 'screentime', title: 'Screen-Time Overview', size: 'small', tall: false, visible: true, config: {} },
          { id: 'w_style', type: 'styleStudio', title: 'StyleStudio Overview', size: 'small', tall: false, visible: false, config: {} }
        ]
      },
      navigation: {
        mobileShortcuts: ['home', 'study', 'fitness', 'habits'],
        customOrder: ['home', 'timetable', 'study', 'fitness', 'habits', 'styleStudio', 'analytics', 'settings'],
        quickActions: ['add_task', 'start_focus', 'add_habit', 'log_workout', 'add_wardrobe', 'share_progress']
      },
      timetable: { tasks: [], missedRule: 'keep_missed', selectedDate: today, activeView: 'daily', dismissedBreaks: [] },
      study: {
        dailyTargetMinutes: 360, studyDurationMinutes: 50, breakDurationMinutes: 10, autoStartNext: false, reminderEnabled: true,
        standbySpotifyUrl: '',
        timer: { status: 'idle', phase: 'study', remainingSeconds: 3000, endTimestamp: null, linkedTaskId: null, justCompletedPhase: null },
        sessions: [],
        distraction: {
          websiteBlockingEnabled: false, appBlockingEnabled: false, strictExit: false, blockedInterceptCount: 0,
          outsideFocusBehavior: 'allow', blockedWebsites: ['instagram.com', 'reddit.com'], customWebRules: '',
          blockedApps: [],
          warningMessage: 'Stay aligned with your focus session.', interruptionRule: 'Require reason on emergency exit',
          emergencyExits: [], youtubeRestrictedChannels: []
        }
      },
      fitness: {
        restDaysPerWeek: [0, 3], reminderEnabled: true, reminderTime: '17:30',
        plans: [
          {
            id: 'plan_foundation', name: 'Sustainable Full-Body Strength', focus: 'Strength & Posture', suggested: true,
            exercises: [
              { id: 'ex_1', name: 'Goblet Squat', sets: 3, reps: 10, weight: 12, durationMins: 8, difficulty: 'Moderate', notes: 'Controlled descent', instruction: 'Hold weight at chest height, sit hips back, keep knees aligned over toes.', videoUrl: '' },
              { id: 'ex_2', name: 'Incline Push-Up', sets: 3, reps: 12, weight: 0, durationMins: 6, difficulty: 'Moderate', notes: 'Brace core smoothly', instruction: 'Hands on sturdy bench or wall, lower chest gently, press back up.', videoUrl: '' },
              { id: 'ex_3', name: 'Bent-Over Row', sets: 3, reps: 10, weight: 10, durationMins: 8, difficulty: 'Moderate', notes: 'Squeeze shoulder blades', instruction: 'Hinge at hips with flat back, pull weights toward waist.', videoUrl: '' },
              { id: 'ex_4', name: 'Dead Bug Core Hold', sets: 2, reps: 10, weight: 0, durationMins: 5, difficulty: 'Easy', notes: 'Slow breath control', instruction: 'Press lower back into floor, extend opposite arm and leg slowly.', videoUrl: '' }
            ]
          },
          {
            id: 'plan_mobility', name: 'Active Recovery & Mobility Flow', focus: 'Joint Health & Recovery', suggested: true,
            exercises: [
              { id: 'ex_5', name: 'Cat-Cow Thoracic Flow', sets: 2, reps: 10, weight: 0, durationMins: 5, difficulty: 'Easy', notes: 'Gentle breathing', instruction: 'Move spine rhythmically between arch and round.', videoUrl: '' },
              { id: 'ex_6', name: 'Glute Bridge', sets: 3, reps: 12, weight: 0, durationMins: 6, difficulty: 'Easy', notes: 'Pause 2s at top', instruction: 'Drive through heels to lift hips level with knees and shoulders.', videoUrl: '' }
            ]
          }
        ],
        logs: []
      },
      habits: {
        groups: ['Morning', 'Focus & Study', 'Health', 'Evening'],
        items: [
          { id: 'hab_1', name: 'Hydrate on waking', group: 'Morning', priority: 'high', difficulty: 'easy', reminderTime: '07:00', reminderEnabled: false, order: 1, completedDates: {} },
          { id: 'hab_2', name: 'Prepare desk before studying', group: 'Focus & Study', priority: 'medium', difficulty: 'easy', reminderTime: '08:30', reminderEnabled: false, order: 2, completedDates: {} },
          { id: 'hab_3', name: '15-minute outdoor walk', group: 'Health', priority: 'medium', difficulty: 'easy', reminderTime: '17:00', reminderEnabled: false, order: 3, completedDates: {} }
        ],
        visibleMetrics: ['streaks', 'consistency', 'heatmap', 'groups']
      },
      styleStudio: {
        categories: ['Tops', 'Bottoms', 'Shoes', 'Accessories', 'Outerwear'],
        items: [], trendInfluence: 40, includeAccessories: true, enforceCoachingRule: true,
        locationName: '', geminiApiKey: '', outfitHistory: [], savedOutfits: [], wornToday: null
      },
      analytics: {
        reportPeriod: 'weekly', customStart: addDays(today, -6), customEnd: today, insightLevel: 'detailed',
        visibleSections: ['overall', 'study', 'timetable', 'habits', 'fitness', 'screentime', 'insights', 'badges'],
        screenTime: { sessionMinutesByDate: {}, manualLogsByDate: {} }
      },
      settings: {
        palettePreset: 'pearl-glass', fontPreset: 'editorial', backdropPreset: 'pearl-silk', signatureAnimation: 'all',
        glassStyle: 'frosted', cornerStyle: 'editorial', hapticsEnabled: true,
        reducedMotion: false, highContrast: false, largeFont: false, animationsEnabled: true,
        notificationsMaster: true, browserNotificationsEnabled: false,
        dashboardNotifications: { timetable: true, study: true, fitness: true, habits: true, system: true },
        smartTiming: true, immediateMissedAlerts: true, streakAlerts: true, adaptiveRecommendations: true,
        appLockEnabled: false, appLockHash: '', biometricLockEnabled: false, recentAppSecurity: false,
        autoBackupFrequency: 'daily', lastAutoBackupDate: ''
      },
      diagnostics: { errors: [], lastIntegrityCheck: null },
      syncMetadata: {
        phase2Ready: true, provider: 'local-only', status: 'not_configured',
        uid: '', deviceId: '', isAnonymous: true, linkedGoogleEmail: '', googleWebClientId: '',
        revision: 0, lastSyncedRevision: 0, queuedMutations: 0, pendingPush: false,
        lastSyncAt: null, lastError: '', pendingConflict: null
      }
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
      if (!raw) {
        // Safe migration from legacy FocusFlow key
        const oldRaw = localStorage.getItem(OLD_STATE_KEY);
        if (oldRaw) {
          const parsedOld = JSON.parse(oldRaw);
          if (parsedOld && parsedOld.settings) {
            // Guarantee fresh install is never locked out
            parsedOld.settings.appLockEnabled = false;
            parsedOld.settings.appLockHash = '';
          }
          cachedState = deepMerge(defaults, parsedOld);
          saveState(cachedState, true);
          return cachedState;
        }
        cachedState = defaults;
        saveState(cachedState, true);
        return cachedState;
      }
      cachedState = deepMerge(defaults, JSON.parse(raw));
      return cachedState;
    } catch (err) {
      cachedState = defaults;
      logError('Storage load failed', err);
      return cachedState;
    }
  }

  function saveState(state, skipSyncMark = false) {
    cachedState = state;
    state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
      maybeAutoBackup(state);
      if (!skipSyncMark && FF.Sync?.markLocalChange) FF.Sync.markLocalChange();
      return true;
    } catch (err) {
      logError('Storage save failed', err);
      return false;
    }
  }

  function updateState(mutator, skipSyncMark = false) {
    const state = loadState();
    mutator(state);
    saveState(state, skipSyncMark);
    return state;
  }

  function logError(message, err) {
    try {
      const state = cachedState || createDefaultState();
      state.diagnostics = state.diagnostics || { errors: [] };
      state.diagnostics.errors.unshift({ id: uid('err'), time: new Date().toISOString(), message, detail: err ? String(err.message || err) : '' });
      state.diagnostics.errors = state.diagnostics.errors.slice(0, 30);
    } catch (_) {}
  }

  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE, { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveMedia(key, dataUrl) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put({ key, dataUrl, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMedia(key) {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, 'readonly');
        const req = tx.objectStore(MEDIA_STORE).get(key);
        req.onsuccess = () => resolve(req.result ? req.result.dataUrl : null);
        req.onerror = () => resolve(null);
      });
    } catch (_) { return null; }
  }

  async function deleteMedia(key) {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, 'readwrite');
        tx.objectStore(MEDIA_STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (_) { return false; }
  }

  async function clearAllMedia() {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, 'readwrite');
        tx.objectStore(MEDIA_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (_) { return false; }
  }

  async function exportAllMediaMap() {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, 'readonly');
        const req = tx.objectStore(MEDIA_STORE).getAll();
        req.onsuccess = () => {
          const map = {};
          (req.result || []).forEach((row) => { map[row.key] = row.dataUrl; });
          resolve(map);
        };
        req.onerror = () => resolve({});
      });
    } catch (_) { return {}; }
  }

  function getBackups() {
    try { return JSON.parse(localStorage.getItem(BACKUPS_KEY) || '[]'); } catch (_) { return []; }
  }

  function createBackup(label = 'Manual Backup') {
    const state = loadState();
    const backups = getBackups();
    const snapshot = {
      id: uid('bkp'), label, createdAt: new Date().toISOString(),
      summary: {
        tasks: state.timetable.tasks.length, studySessions: state.study.sessions.length,
        habits: state.habits.items.length, workoutLogs: state.fitness.logs.length, wardrobeItems: state.styleStudio.items.length
      },
      data: JSON.parse(JSON.stringify(state))
    };
    backups.unshift(snapshot);
    try { localStorage.setItem(BACKUPS_KEY, JSON.stringify(backups.slice(0, 6))); return snapshot; } catch (_) { return null; }
  }

  function maybeAutoBackup(state) {
    const freq = state.settings?.autoBackupFrequency || 'daily';
    if (freq === 'off') return;
    const today = todayStr();
    if (state.settings.lastAutoBackupDate === today) return;
    if (freq === 'weekly' && state.settings.lastAutoBackupDate && addDays(state.settings.lastAutoBackupDate, 7) > today) return;
    state.settings.lastAutoBackupDate = today;
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); createBackup(`Auto Checkpoint (${today})`); } catch (_) {}
  }

  function restoreBackup(backupId, sections = null) {
    const target = getBackups().find((b) => b.id === backupId);
    if (!target || !target.data) return false;
    if (!sections || sections.length === 0) {
      cachedState = deepMerge(createDefaultState(), target.data);
      saveState(cachedState);
      return true;
    }
    updateState((st) => {
      sections.forEach((sec) => { if (target.data[sec] !== undefined) st[sec] = JSON.parse(JSON.stringify(target.data[sec])); });
    });
    return true;
  }

  function runIntegrityCheck() {
    const state = loadState();
    const issues = [];
    if (!Array.isArray(state.timetable?.tasks)) issues.push('Timetable repaired');
    if (!Array.isArray(state.study?.sessions)) issues.push('Study repaired');
    if (!Array.isArray(state.habits?.items)) issues.push('Habits repaired');
    if (!Array.isArray(state.fitness?.logs)) issues.push('Fitness repaired');
    if (!Array.isArray(state.styleStudio?.items)) issues.push('StyleStudio repaired');
    updateState((st) => {
      if (!Array.isArray(st.timetable.tasks)) st.timetable.tasks = [];
      if (!Array.isArray(st.study.sessions)) st.study.sessions = [];
      if (!Array.isArray(st.habits.items)) st.habits.items = [];
      if (!Array.isArray(st.fitness.logs)) st.fitness.logs = [];
      if (!Array.isArray(st.styleStudio.items)) st.styleStudio.items = [];
      st.diagnostics.lastIntegrityCheck = new Date().toISOString();
    }, true);
    return { ok: issues.length === 0, checkedAt: new Date().toISOString(), issues };
  }

  async function wipeAllData() {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(OLD_STATE_KEY);
    localStorage.removeItem(BACKUPS_KEY);
    await clearAllMedia();
    cachedState = createDefaultState();
    saveState(cachedState, true);
  }

  FF.Storage = {
    getState: loadState, saveState, updateState, createDefaultState, deepMerge, logError,
    saveMedia, getMedia, deleteMedia, exportAllMediaMap,
    getBackups, createBackup, restoreBackup, runIntegrityCheck, wipeAllData
  };
})();
