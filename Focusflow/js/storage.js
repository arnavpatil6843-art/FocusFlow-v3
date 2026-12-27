(function () {
  const FF = (window.FF = window.FF || {});
  const STATE_KEY = 'nexora_v1_state';
  const OLD_STATE_KEY = 'focusflow_v1_state';
  const BACKUPS_KEY = 'nexora_v1_backups';
  const DB_NAME = 'NexoraDB';
  const DB_VERSION = 2;
  const MEDIA_STORE = 'wardrobeMedia';
  const STEALTH_STORE = 'stealthMedia';
  const WALLPAPER_STORE = 'wallpaperMedia';

  const ANIMATION_META = [
    { key: 'viewCrossfade', label: 'View Crossfade & Lift', desc: 'Smooth vertical glide when switching dashboards' },
    { key: 'navPillGlide', label: 'Nav Active Highlight', desc: 'Gliding glow behind active navigation buttons' },
    { key: 'navIconPop', label: 'Nav Icon Micro-Pop', desc: 'Subtle spring pop when tapping nav icons' },
    { key: 'sheetSpring', label: 'Bottom Sheet Spring', desc: 'Momentum slide-up for Explore, Time & Outfit sheets' },
    { key: 'modalIris', label: 'Modal Iris Bloom', desc: 'Smooth center zoom fade for dialogs and pickers' },
    { key: 'cardCascade', label: 'Staggered Card Cascade', desc: 'Cards reveal cleanly one after another on load' },
    { key: 'tactilePress', label: 'Tactile Press Physics', desc: 'Crisp scale-down feedback when pressing cards & buttons' },
    { key: 'editFloat', label: 'Edit Mode Float', desc: 'Gentle floating lift while rearranging Home widgets' },
    { key: 'bentoReflow', label: 'Bento Resize Pop', desc: 'Clean settle pulse when resizing or reordering widgets' },
    { key: 'rimShimmer', label: 'Specular Rim Shimmer', desc: 'Soft light sweep across hero & briefing card borders' },
    { key: 'ringSweep', label: 'Progress Ring Sweep', desc: 'Smooth animated arc fill on Score & Study rings' },
    { key: 'numberRollup', label: 'Telemetry Count-Up', desc: 'Scores and stats count up smoothly when opened' },
    { key: 'zenPulse', label: 'Zen Breathing Halo', desc: 'Slow ambient glow pulse behind active Study & Shield rings' },
    { key: 'miniTimerDot', label: 'Mini-Timer Live Pulse', desc: 'Heartbeat indicator on the floating mini-timer pill' },
    { key: 'barWave', label: 'Analytics Bar Growth', desc: 'Chart bars grow upward smoothly in Analytics' },
    { key: 'checkDraw', label: 'Checkmark Stroke Draw', desc: 'Smooth checkmark draw when completing tasks & habits' },
    { key: 'swipeFollow', label: 'Swipe Gesture Follow', desc: 'Task and habit rows slide smoothly with your finger' },
    { key: 'prGlow', label: 'PR & Streak Gold Glow', desc: 'Celebratory shimmer on new workout PRs and streaks' },
    { key: 'setSweep', label: 'Fitness Set Mint Sweep', desc: 'Soft mint flash when checking off an exercise set' },
    { key: 'toggleSpring', label: 'Spring Toggle Switches', desc: 'Smooth sliding knob across Settings & Shield switches' },
    { key: 'wheelSnap', label: 'Time Wheel Snap', desc: 'Center highlight scaling in the custom Glass Time Picker' },
    { key: 'outfitStagger', label: 'Outfit Card Stagger', desc: 'Generated outfit pieces reveal step-by-step' },
    { key: 'toastSlide', label: 'Toast & Undo Glide', desc: 'Floating alerts & undo banners slide smoothly' },
    { key: 'orbDrift', label: 'Ambient Orb Drift', desc: 'Slow background lighting motion behind frosted glass' }
  ];

  const DEFAULT_ANIMATIONS = ANIMATION_META.reduce((acc, item) => {
    acc[item.key] = true;
    return acc;
  }, {});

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
    book: svgWrap('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
    layout: svgWrap('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
    sliders: svgWrap('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>'),
    trash: svgWrap('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    chevronLeft: svgWrap('<path d="M15 18l-6-6 6-6"/>'),
    chevronRight: svgWrap('<path d="M9 18l6-6-6-6"/>'),
    chevronDown: svgWrap('<path d="M6 9l6 6 6-6"/>'),
    check: svgWrap('<polyline points="20 6 9 17 4 12"/>', 15),
    close: svgWrap('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 14),
    clock: svgWrap('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', 16),
    resize: svgWrap('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>', 14),
    edit: svgWrap('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 15)
  };

  // --- INDEXEDDB MEDIA STORAGE ---
  let dbPromise = null;
  function openMediaDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!window.indexedDB) { resolve(null); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE);
        if (!db.objectStoreNames.contains(STEALTH_STORE)) db.createObjectStore(STEALTH_STORE);
        if (!db.objectStoreNames.contains(WALLPAPER_STORE)) db.createObjectStore(WALLPAPER_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return dbPromise;
  }

  async function idbPut(storeName, key, value) {
    try {
      const db = await openMediaDB();
      if (!db) { localStorage.setItem(`nx_idb_${storeName}_${key}`, value || ''); return; }
      await new Promise((resolve) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  async function idbGet(storeName, key) {
    try {
      const db = await openMediaDB();
      if (!db) return localStorage.getItem(`nx_idb_${storeName}_${key}`) || '';
      return await new Promise((resolve) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result || '');
        req.onerror = () => resolve('');
      });
    } catch (_) {
      return '';
    }
  }

  async function idbDelete(storeName, key) {
    try {
      const db = await openMediaDB();
      if (!db) { localStorage.removeItem(`nx_idb_${storeName}_${key}`); return; }
      await new Promise((resolve) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  async function idbKeys(storeName) {
    try {
      const db = await openMediaDB();
      if (!db) return [];
      return await new Promise((resolve) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAllKeys();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } catch (_) {
      return [];
    }
  }

  FF.Media = {
    saveImage: (key, dataUrl) => idbPut(MEDIA_STORE, key, dataUrl),
    getImage: (key) => idbGet(MEDIA_STORE, key),
    deleteImage: (key) => idbDelete(MEDIA_STORE, key),
    saveStealthImage: (key, dataUrl) => idbPut(STEALTH_STORE, key, dataUrl),
    getStealthImage: (key) => idbGet(STEALTH_STORE, key),
    deleteStealthImage: (key) => idbDelete(STEALTH_STORE, key),
    listStealthKeys: () => idbKeys(STEALTH_STORE),
    saveWallpaper: (dataUrl) => idbPut(WALLPAPER_STORE, 'custom_bg', dataUrl),
    getWallpaper: () => idbGet(WALLPAPER_STORE, 'custom_bg'),
    deleteWallpaper: () => idbDelete(WALLPAPER_STORE, 'custom_bg')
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

  function formatTime12h(hhmm) {
    if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return 'Pick time';
    const [h24, m] = hhmm.split(':').map(Number);
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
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

  function hashPin(pin) {
    const str = `nx_salt_${String(pin || '')}`;
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return (h >>> 0).toString(16);
  }

  function haptic(ms = 10) {
    try {
      const st = loadState();
      if (st.settings?.hapticsEnabled === false || st.settings?.soundProfile === 'silent') return;
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  let audioCtx = null;
  function playTone(kind = 'chime') {
    try {
      const st = loadState();
      if (st.settings?.soundProfile === 'silent') return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const bellTone = st.settings?.bellTone || 'zen';

      if (kind === 'tick') {
        if (st.settings?.soundProfile !== 'mechanical') return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(620, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.045);
        return;
      }

      const freqs = bellTone === 'crystal' ? [880, 1320] : bellTone === 'telemetry' ? [523.25, 659.25, 783.99] : [432, 648];
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = bellTone === 'telemetry' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.14 + 0.65);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.7);
      });
    } catch (_) {}
  }

  function showToast(message, duration = 3200, action = null) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    const span = document.createElement('span');
    span.textContent = message;
    el.appendChild(span);

    if (action && action.label && typeof action.onClick === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action-btn';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        action.onClick();
        el.remove();
      });
      el.appendChild(btn);
    }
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
            ${o.value === selectEl.value ? `<span style="color:var(--accent-primary);">${FF.Icons.check}</span>` : ''}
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
        if (triggerBtn) triggerBtn.querySelector('.ff-picker-val').textContent = formatDateDisplay(b.dataset.pickDate);
        closeGlassPicker();
        dateInp.dispatchEvent(new Event('input', { bubbles: true }));
        dateInp.dispatchEvent(new Event('change', { bubbles: true }));
      }));
    }

    drawCal();
    bd.classList.remove('hidden');
  }

  // AESTHETIC NEXORA GLASS TIME WHEEL PICKER (Zero typing, zero native Android clock popup)
  function openTimePicker(timeInp, triggerBtn, onSelect = null) {
    const bd = ensureGlassPickerBackdrop();
    const titleEl = bd.querySelector('#ff-gp-title');
    const bodyEl = bd.querySelector('#ff-gp-body');
    const lbl = timeInp?.id ? document.querySelector(`label[for="${timeInp.id}"]`) : null;
    titleEl.textContent = lbl ? lbl.textContent.replace('*', '').trim() : 'Select Time';

    const raw = (timeInp?.value && /^\d{2}:\d{2}$/.test(timeInp.value)) ? timeInp.value : '09:00';
    let [h24, mVal] = raw.split(':').map(Number);
    let ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12 || 12;

    const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const mins = Array.from({ length: 12 }, (_, i) => i * 5);
    if (!mins.includes(mVal)) mins.push(mVal);
    mins.sort((a, b) => a - b);

    const presets = [
      { label: '7:00 AM', val: '07:00' },
      { label: '9:00 AM', val: '09:00' },
      { label: '12:00 PM', val: '12:00' },
      { label: '3:00 PM', val: '15:00' },
      { label: '6:00 PM', val: '18:00' },
      { label: '9:00 PM', val: '21:00' }
    ];

    function to24h() {
      let outH = h12 % 12;
      if (ampm === 'PM') outH += 12;
      return `${String(outH).padStart(2, '0')}:${String(mVal).padStart(2, '0')}`;
    }

    function drawTimeUI() {
      const hhmm = to24h();
      bodyEl.innerHTML = `
        <div class="nx-time-readout-pill">${escapeHtml(formatTime12h(hhmm))}</div>
        <div class="nx-time-presets">
          ${presets.map((p) => `<button type="button" class="pill-tab ${hhmm === p.val ? 'active' : ''}" data-tpreset="${p.val}">${p.label}</button>`).join('')}
        </div>
        <div class="nx-time-wheel-grid">
          <div class="nx-wheel-col">
            <div class="nx-wheel-head">HOUR</div>
            <div class="nx-wheel-scroll" id="nx-wheel-hours">
              ${hours.map((h) => `<button type="button" class="nx-wheel-item ${h === h12 ? 'active' : ''}" data-wh="${h}">${String(h).padStart(2, '0')}</button>`).join('')}
            </div>
          </div>
          <div class="nx-wheel-col">
            <div class="nx-wheel-head">MIN</div>
            <div class="nx-wheel-scroll" id="nx-wheel-mins">
              ${mins.map((m) => `<button type="button" class="nx-wheel-item ${m === mVal ? 'active' : ''}" data-wm="${m}">${String(m).padStart(2, '0')}</button>`).join('')}
            </div>
          </div>
          <div class="nx-wheel-col">
            <div class="nx-wheel-head">PERIOD</div>
            <div class="nx-wheel-period">
              <button type="button" class="nx-wheel-item ${ampm === 'AM' ? 'active' : ''}" data-wampm="AM">AM</button>
              <button type="button" class="nx-wheel-item ${ampm === 'PM' ? 'active' : ''}" data-wampm="PM">PM</button>
            </div>
            <div class="nx-fine-step">
              <button type="button" class="btn btn-ghost btn-sm" id="nx-min-minus">-1m</button>
              <button type="button" class="btn btn-ghost btn-sm" id="nx-min-plus">+1m</button>
            </div>
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="nx-time-confirm" style="width:100%;margin-top:0.4rem;">Confirm ${escapeHtml(formatTime12h(hhmm))}</button>
      `;

      bodyEl.querySelectorAll('[data-tpreset]').forEach((b) => {
        b.addEventListener('click', () => {
          const [ph, pm] = b.dataset.tpreset.split(':').map(Number);
          ampm = ph >= 12 ? 'PM' : 'AM';
          h12 = ph % 12 || 12;
          mVal = pm;
          haptic(6);
          drawTimeUI();
        });
      });
      bodyEl.querySelectorAll('[data-wh]').forEach((b) => {
        b.addEventListener('click', () => { h12 = Number(b.dataset.wh); haptic(6); drawTimeUI(); });
      });
      bodyEl.querySelectorAll('[data-wm]').forEach((b) => {
        b.addEventListener('click', () => { mVal = Number(b.dataset.wm); haptic(6); drawTimeUI(); });
      });
      bodyEl.querySelectorAll('[data-wampm]').forEach((b) => {
        b.addEventListener('click', () => { ampm = b.dataset.wampm; haptic(6); drawTimeUI(); });
      });
      bodyEl.querySelector('#nx-min-minus')?.addEventListener('click', () => {
        mVal = (mVal + 59) % 60;
        if (!mins.includes(mVal)) { mins.push(mVal); mins.sort((a, b) => a - b); }
        drawTimeUI();
      });
      bodyEl.querySelector('#nx-min-plus')?.addEventListener('click', () => {
        mVal = (mVal + 1) % 60;
        if (!mins.includes(mVal)) { mins.push(mVal); mins.sort((a, b) => a - b); }
        drawTimeUI();
      });
      bodyEl.querySelector('#nx-time-confirm')?.addEventListener('click', () => {
        const finalVal = to24h();
        if (timeInp) {
          timeInp.value = finalVal;
          timeInp.dispatchEvent(new Event('input', { bubbles: true }));
          timeInp.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (triggerBtn) triggerBtn.querySelector('.ff-picker-val').textContent = formatTime12h(finalVal);
        if (typeof onSelect === 'function') onSelect(finalVal);
        closeGlassPicker();
      });

      requestAnimationFrame(() => {
        bodyEl.querySelector('#nx-wheel-hours .active')?.scrollIntoView({ block: 'center', behavior: 'instant' });
        bodyEl.querySelector('#nx-wheel-mins .active')?.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
    }

    drawTimeUI();
    bd.classList.remove('hidden');
  }

  // AUTOMATIC UPGRADER: Converts <select>, <input type="date">, and <input type="time"> into Nexora glass pickers
  function upgradeAllControls() {
    document.querySelectorAll('select:not([data-ff-upgraded]), input[type="date"]:not([data-ff-upgraded]), input[type="time"]:not([data-ff-upgraded])').forEach((el) => {
      if (el.closest('#ff-glass-picker-backdrop') || !el.parentNode) return;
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
      } else if (el.type === 'time') {
        const disp = el.value ? formatTime12h(el.value) : 'Pick time';
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(disp)}</span><span class="ff-picker-chevron">${FF.Icons.clock}</span>`;
        btn.addEventListener('click', () => openTimePicker(el, btn));
        el.addEventListener('change', () => {
          btn.querySelector('.ff-picker-val').textContent = el.value ? formatTime12h(el.value) : 'Pick time';
        });
      }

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

  function createDefaultState() {
    const today = todayStr();
    return {
      appVersion: '4.0.0',
      setupCompleted: false,
      lastSavedAt: new Date().toISOString(),
      profile: {
        name: 'Friend',
        primaryFocus: 'Deep Study & Balanced Habits',
        appAlias: 'NEXORA',
        headerPersona: 'greeting', // 'greeting' | 'clock' | 'exam' | 'alignment'
        headerMantra: '',
        examGoal: {
          name: 'JEE 2028',
          targetDate: addDays(today, 365),
          totalChapters: 90,
          completedChapters: 12
        }
      },
      homeLayout: {
        mode: 'manual',
        widgets: [
          { id: 'w_briefing', type: 'briefing', title: 'Daily Briefing', size: 'full', visible: true, config: {} },
          { id: 'w_focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', size: 'wide', visible: true, config: {} },
          { id: 'w_score', type: 'daily_score', title: 'Daily Progress Score', size: 'small', visible: true, config: {} },
          { id: 'w_exam', type: 'exam_goal', title: 'Exam Goal', size: 'small', visible: true, config: {} },
          { id: 'w_tt_today', type: 'timetable', title: "Today's Timetable", size: 'wide', visible: true, config: { filter: 'today' } },
          { id: 'w_study', type: 'study', title: 'Study Dial', size: 'small', visible: true, config: {} },
          { id: 'w_fitness', type: 'fitness', title: 'Fitness & Recovery', size: 'small', visible: true, config: {} },
          { id: 'w_habits', type: 'habits', title: 'Habit Rhythm', size: 'medium', visible: true, config: {} },
          { id: 'w_screentime', type: 'screentime', title: 'Screen Time & Shield', size: 'small', visible: true, config: {} }
        ]
      },
      navigation: { mobileShortcuts: ['home', 'timetable', 'study', 'fitness'] },
      timetable: { tasks: [], selectedDate: today, viewMode: 'list' },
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
          autoShieldOnSchedule: false,
          blockedApps: [],
          blockedWebsites: ['instagram.com', 'reddit.com'],
          warningMessage: 'Stay aligned with your focus session.'
        }
      },
      fitness: {
        restDaysPerWeek: [0],
        freezeTokens: 1,
        streak: 0,
        plans: [
          {
            id: 'plan_push',
            name: 'Push Hypertrophy',
            focus: 'Chest • Shoulders • Triceps',
            duration: '50m',
            exercises: [
              { id: 'ex_1', name: 'Bench Press', muscle: 'Chest', sets: 4, reps: 8, weight: 50, restSec: 90 },
              { id: 'ex_2', name: 'Incline DB Press', muscle: 'Chest', sets: 3, reps: 10, weight: 18, restSec: 75 },
              { id: 'ex_3', name: 'Lateral Raises', muscle: 'Shoulders', sets: 4, reps: 15, weight: 8, restSec: 60 },
              { id: 'ex_4', name: 'Tricep Rope Pushdown', muscle: 'Arms', sets: 3, reps: 12, weight: 20, restSec: 60 }
            ]
          },
          {
            id: 'plan_pull',
            name: 'Pull & Back Density',
            focus: 'Back • Biceps • Rear Delts',
            duration: '50m',
            exercises: [
              { id: 'ex_5', name: 'Deadlift', muscle: 'Back', sets: 3, reps: 5, weight: 80, restSec: 120 },
              { id: 'ex_6', name: 'Lat Pulldown', muscle: 'Back', sets: 4, reps: 10, weight: 45, restSec: 75 },
              { id: 'ex_7', name: 'Barbell Row', muscle: 'Back', sets: 3, reps: 10, weight: 40, restSec: 75 },
              { id: 'ex_8', name: 'Hammer Curls', muscle: 'Arms', sets: 3, reps: 12, weight: 12, restSec: 60 }
            ]
          },
          {
            id: 'plan_legs',
            name: 'Legs & Core Ignition',
            focus: 'Quads • Hamstrings • Core',
            duration: '55m',
            exercises: [
              { id: 'ex_9', name: 'Barbell Squat', muscle: 'Legs', sets: 4, reps: 8, weight: 60, restSec: 120 },
              { id: 'ex_10', name: 'Romanian Deadlift', muscle: 'Legs', sets: 3, reps: 10, weight: 50, restSec: 90 },
              { id: 'ex_11', name: 'Hanging Leg Raises', muscle: 'Core', sets: 3, reps: 15, weight: 0, restSec: 60 }
            ]
          }
        ],
        logs: {},
        prRecords: {}
      },
      habits: {
        freezeTokens: 1,
        items: [
          { id: 'hab_1', name: 'Hydrate on waking', anchor: 'After waking up', group: 'Morning', priority: 'medium', reminderTime: '07:30', completedDates: {}, missReasons: {} },
          { id: 'hab_2', name: 'Prepare desk before study', anchor: 'Before opening books', group: 'Focus & Study', priority: 'high', reminderTime: '08:30', completedDates: {}, missReasons: {} },
          { id: 'hab_3', name: '15-min outdoor walk', anchor: 'After evening study', group: 'Health', priority: 'medium', reminderTime: '17:30', completedDates: {}, missReasons: {} }
        ]
      },
      styleStudio: {
        items: [],
        outfits: [],
        weeklyPlan: {},
        geminiApiKey: '',
        weatherCity: 'New Delhi',
        weatherCoords: { lat: 28.6139, lon: 77.2090 },
        cachedWeather: null
      },
      analytics: { screenTime: { sessionMinutesByDate: {} }, blockedToday: 0 },
      settings: {
        palettePreset: 'obsidian-champagne',
        conceptTheme: 'none',
        layoutPreset: 'nebula-bento',
        glassStyle: 'frosted',
        cornerStyle: 'editorial',
        fontPreset: 'editorial',
        uiDensity: 'balanced',
        motionSpeed: 'silky',
        ambientStyle: 'orbs',
        ringStyle: 'gradient',
        checkStyle: 'circle',
        soundProfile: 'chimes',
        bellTone: 'zen',
        notifHumorTone: 'meme',
        notifLeadMinutes: 10,
        swipeMapping: 'complete-delete',
        hasCustomWallpaper: false,
        animations: { ...DEFAULT_ANIMATIONS },
        hapticsEnabled: true,
        notificationsMaster: true,
        appLockEnabled: false,
        appLockHash: '',
        userManuallyEnabledLock: false
      },
      stealth: {
        pinHash: '',
        bootHidden: true,
        autoRelock: true,
        vaultNotes: []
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
  let lastBackupDay = '';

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
      if (cachedState.settings.userManuallyEnabledLock !== true) {
        cachedState.settings.appLockEnabled = false;
        cachedState.settings.appLockHash = '';
        cachedState.settings.userManuallyEnabledLock = false;
      }
      cachedState.settings.animations = { ...DEFAULT_ANIMATIONS, ...(cachedState.settings.animations || {}) };
      return cachedState;
    } catch (_) {
      cachedState = defaults;
      return cachedState;
    }
  }

  function maybeAutoBackup(state) {
    const today = todayStr();
    if (lastBackupDay === today) return;
    lastBackupDay = today;
    try {
      const list = JSON.parse(localStorage.getItem(BACKUPS_KEY) || '[]');
      if (list[0]?.date === today) return;
      list.unshift({ id: uid('bak'), date: today, savedAt: new Date().toISOString(), data: state });
      localStorage.setItem(BACKUPS_KEY, JSON.stringify(list.slice(0, 3)));
    } catch (_) {}
  }

  function saveState(state) {
    cachedState = state;
    state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
      maybeAutoBackup(state);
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

  function getBackups() {
    try { return JSON.parse(localStorage.getItem(BACKUPS_KEY) || '[]'); } catch (_) { return []; }
  }

  function restoreBackup(backupId) {
    const hit = getBackups().find((b) => b.id === backupId);
    if (!hit?.data) return false;
    saveState(deepMerge(createDefaultState(), hit.data));
    return true;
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
    getBackups,
    restoreBackup,
    logError,
    ANIMATION_META,
    DEFAULT_ANIMATIONS
  };

  document.addEventListener('DOMContentLoaded', initGlassControlUpgrader);
  FF.Utils = {
    uid, todayStr, addDays, formatDateDisplay, formatTime12h, parseTimeToMins, minsToTime,
    escapeHtml, hashPin, haptic, playTone, showToast, openModal, closeModal,
    upgradeAllControls, openTimePicker
  };
})();
