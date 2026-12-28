/**
 * Focusflow/js/storage.js — Nexora V10.3 Persistence, MediaDB & Full Backup Engine
 * • Sleep Tracker • Style Profile (Undertone/Build/Fit/Vibe) • Screen-Time Budgets & Steps
 * • XP Ranks & Boss Battles • Quick Brain-Dump Hub • Exercise mode ('reps' | 'timer')
 * • Full .nexora ZIP Backup/Restore (Data + Wardrobe + Stealth Vault Photos)
 */
(function () {
  'use strict';
  const FF = (window.FF = window.FF || {});
  const STATE_KEY = 'nexora_v1_state', OLD_STATE_KEY = 'focusflow_v1_state', BACKUPS_KEY = 'nexora_v1_backups';
  const DB_NAME = 'NexoraDB', DB_VERSION = 2;
  const MEDIA_STORE = 'wardrobeMedia', STEALTH_STORE = 'stealthMedia', WALLPAPER_STORE = 'wallpaperMedia';

  const ANIMATION_META = [
    { key: 'viewCrossfade', label: 'Theme View Transitions', desc: 'Theme-exclusive tab switching (F1 snap, Web drop, Katana slice, System arise)' },
    { key: 'navPillGlide', label: 'Nav Active Highlight', desc: 'Gliding glow behind active navigation buttons' },
    { key: 'navIconPop', label: 'Nav Icon Micro-Pop', desc: 'Spring pop when tapping Center Orb & nav tabs' },
    { key: 'sheetSpring', label: 'Bottom Sheet Spring', desc: 'Momentum slide-up for Explore, Time & Style sheets' },
    { key: 'modalIris', label: 'Modal Iris Bloom', desc: 'Smooth center zoom for dialogs and pickers' },
    { key: 'cardCascade', label: 'Staggered Card Reveal', desc: 'Cards cascade smoothly on dashboard open' },
    { key: 'tactilePress', label: 'Tactile Press Recoil', desc: 'Crisp scale-down feedback on cards & buttons' },
    { key: 'editFloat', label: 'Edit Mode Float', desc: 'Visual highlight while rearranging Home widgets' },
    { key: 'bentoReflow', label: 'Bento Resize Pop', desc: 'Clean settle when resizing or reordering widgets' },
    { key: 'rimShimmer', label: 'Gyro & Touch Specular Light', desc: 'Real-time metallic light tracking finger/tilt across glass' },
    { key: 'ringSweep', label: 'Gauge Perimeter Sweep', desc: 'Arc Reactor coils, Diamond perimeter & 24-LED RPM motion' },
    { key: 'numberRollup', label: 'Telemetry Updates', desc: 'Live numerical readout updates' },
    { key: 'zenPulse', label: 'Zen Launch Sequences', desc: 'F1 5-Light car race, rocket ignition, shoji doors & ARISE' },
    { key: 'miniTimerDot', label: 'Mini-Timer Live Pulse', desc: 'Heartbeat dot on floating mini-timer' },
    { key: 'barWave', label: 'Themed Bar Motion', desc: 'Ammo-clip tracer glow & LED progress bars' },
    { key: 'checkDraw', label: 'Checkmark Stroke Draw', desc: 'Checkmark draw + theme SFX on task completion' },
    { key: 'swipeFollow', label: 'Gesture Tracking', desc: 'Responsive swipe tracking across headers & rows' },
    { key: 'prGlow', label: 'PR & Rank Gold Shimmer', desc: 'Celebration highlight on new PRs & theme ranks' },
    { key: 'setSweep', label: 'Guided Player Transitions', desc: 'Smooth transition into Rest & Next Exercise' },
    { key: 'toggleSpring', label: 'Theme Toggle Physics', desc: 'Custom slider physics per theme (DRS, Web, Reactor, Coin)' },
    { key: 'wheelSnap', label: 'Time Wheel Snap', desc: 'Center highlight scaling in Glass Time Picker' },
    { key: 'outfitStagger', label: 'Style Studio Reveals', desc: 'Lookbook & Discover recommendation stagger' },
    { key: 'toastSlide', label: 'Theme Alerts & Toasts', desc: 'Themed floating alerts slide cleanly' },
    { key: 'orbDrift', label: '120Hz Canvas Particle FX', desc: 'F1 pit smoke, swaying webs, forge embers & shadow smoke' }
  ];

  const DEFAULT_ANIMATIONS = ANIMATION_META.reduce((a, m) => { a[m.key] = true; return a; }, {});
  const svgWrap = (inner, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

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
    sleep: svgWrap('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
    camera: svgWrap('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
    book: svgWrap('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
    trophy: svgWrap('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),
    sparkle: svgWrap('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    trash: svgWrap('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    chevronLeft: svgWrap('<path d="M15 18l-6-6 6-6"/>'),
    chevronRight: svgWrap('<path d="M9 18l6-6-6-6"/>'),
    chevronDown: svgWrap('<path d="M6 9l6 6 6-6"/>'),
    check: svgWrap('<polyline points="20 6 9 17 4 12"/>', 15),
    close: svgWrap('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 14),
    clock: svgWrap('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', 16),
    edit: svgWrap('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 15)
  };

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

  async function idbPut(store, key, val) { try { const db = await openMediaDB(); if (!db) { localStorage.setItem(`nx_idb_${store}_${key}`, val || ''); return; } await new Promise((r) => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(val, key); tx.oncomplete = r; tx.onerror = r; }); } catch (_) {} }
  async function idbGet(store, key) { try { const db = await openMediaDB(); if (!db) return localStorage.getItem(`nx_idb_${store}_${key}`) || ''; return await new Promise((r) => { const tx = db.transaction(store, 'readonly'); const rq = tx.objectStore(store).get(key); rq.onsuccess = () => r(rq.result || ''); rq.onerror = () => r(''); }); } catch (_) { return ''; } }
  async function idbDelete(store, key) { try { const db = await openMediaDB(); if (!db) { localStorage.removeItem(`nx_idb_${store}_${key}`); return; } await new Promise((r) => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).delete(key); tx.oncomplete = r; tx.onerror = r; }); } catch (_) {} }
  async function idbKeys(store) { try { const db = await openMediaDB(); if (!db) return []; return await new Promise((r) => { const tx = db.transaction(store, 'readonly'); const rq = tx.objectStore(store).getAllKeys(); rq.onsuccess = () => r(rq.result || []); rq.onerror = () => r([]); }); } catch (_) { return []; } }

  FF.Media = {
    saveImage: (k, v) => idbPut(MEDIA_STORE, k, v),
    getImage: (k) => idbGet(MEDIA_STORE, k),
    deleteImage: (k) => idbDelete(MEDIA_STORE, k),
    listImageKeys: () => idbKeys(MEDIA_STORE),
    saveStealthImage: (k, v) => idbPut(STEALTH_STORE, k, v),
    getStealthImage: (k) => idbGet(STEALTH_STORE, k),
    deleteStealthImage: (k) => idbDelete(STEALTH_STORE, k),
    listStealthKeys: () => idbKeys(STEALTH_STORE),
    saveWallpaper: (v) => idbPut(WALLPAPER_STORE, 'custom_bg', v),
    getWallpaper: () => idbGet(WALLPAPER_STORE, 'custom_bg'),
    deleteWallpaper: () => idbDelete(WALLPAPER_STORE, 'custom_bg')
  };

  function uid(prefix = 'id') { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`; }
  function todayStr(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function addDays(dateStr, delta) { const [y, m, d] = dateStr.split('-').map(Number); return todayStr(new Date(y, m - 1, d + delta)); }
  function formatDateDisplay(ds) { if (!ds) return ''; const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function formatTime12h(hhmm) { if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return 'Pick time'; const [h24, m] = hhmm.split(':').map(Number); return `${String(h24 % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`; }
  function parseTimeToMins(hhmm) { if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return 0; const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
  function escapeHtml(s) { return (s === null || s === undefined) ? '' : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function hashPin(pin) { const s = `nx_salt_${String(pin || '')}`; let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24); } return (h >>> 0).toString(16); }

  function haptic(ms = 10) { try { const st = loadState(); if (st.settings?.hapticsEnabled === false || st.settings?.soundProfile === 'silent') return; navigator.vibrate?.(ms); } catch (_) {} }
  let audioCtx = null;
  function playTone() {
    try {
      const st = loadState(); if (st.settings?.soundProfile === 'silent') return;
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx(); if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, idx) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, now + idx * 0.12);
        g.gain.setValueAtTime(0.001, now + idx * 0.12); g.gain.linearRampToValueAtTime(0.09, now + idx * 0.12 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.12 + 0.5);
        o.connect(g); g.connect(audioCtx.destination); o.start(now + idx * 0.12); o.stop(now + idx * 0.12 + 0.55);
      });
    } catch (_) {}
  }

  function showToast(message, duration = 3200, action = null) {
    const c = document.getElementById('toast-container'); if (!c) return;
    const el = document.createElement('div'); el.className = 'toast';
    const sp = document.createElement('span'); sp.textContent = message; el.appendChild(sp);
    if (action?.label && typeof action.onClick === 'function') {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-action-btn'; b.textContent = action.label;
      b.onclick = () => { action.onClick(); el.remove(); }; el.appendChild(b);
    }
    c.appendChild(el); setTimeout(() => el.remove(), duration);
  }

  function openModal({ title, bodyHtml, footerHtml = '', onOpen = null }) {
    const bd = document.getElementById('modal-backdrop'), t = document.getElementById('modal-title'), b = document.getElementById('modal-body'), f = document.getElementById('modal-footer');
    if (!bd || !t || !b || !f) return;
    t.textContent = title || 'Nexora'; b.innerHTML = bodyHtml || '';
    if (footerHtml) { f.innerHTML = footerHtml; f.classList.remove('hidden'); } else { f.innerHTML = ''; f.classList.add('hidden'); }
    bd.classList.remove('hidden');
    if (typeof onOpen === 'function') onOpen(b, f);
    upgradeAllControls();
  }
  function closeModal() { document.getElementById('modal-backdrop')?.classList.add('hidden'); }

  function ensureGlassPickerBackdrop() {
    let bd = document.getElementById('ff-glass-picker-backdrop'); if (bd) return bd;
    bd = document.createElement('div'); bd.id = 'ff-glass-picker-backdrop'; bd.className = 'modal-backdrop hidden';
    bd.innerHTML = `<div class="ff-glass-picker-dialog glass-card"><div class="modal-header"><h3 id="ff-gp-title">Select</h3><button type="button" id="ff-gp-close" class="icon-btn">${FF.Icons.close}</button></div><div id="ff-gp-body" class="modal-body"></div></div>`;
    document.body.appendChild(bd);
    bd.querySelector('#ff-gp-close').onclick = closeGlassPicker;
    bd.onclick = (e) => { if (e.target === bd) closeGlassPicker(); };
    return bd;
  }
  function closeGlassPicker() { document.getElementById('ff-glass-picker-backdrop')?.classList.add('hidden'); }

  function openSelectPicker(sel, trig) {
    const bd = ensureGlassPickerBackdrop(), titleEl = bd.querySelector('#ff-gp-title'), bodyEl = bd.querySelector('#ff-gp-body');
    const lbl = sel.id ? document.querySelector(`label[for="${sel.id}"]`) : null;
    titleEl.textContent = lbl ? lbl.textContent.replace('*', '').trim() : 'Choose Option';
    const opts = Array.from(sel.options);
    bodyEl.innerHTML = `<div class="ff-select-options">${opts.map((o, i) => `<button type="button" class="ff-select-opt ${o.value === sel.value ? 'active' : ''}" data-oi="${i}"><span>${escapeHtml(o.textContent)}</span>${o.value === sel.value ? `<span style="color:var(--accent-primary);">${FF.Icons.check}</span>` : ''}</button>`).join('')}</div>`;
    bd.classList.remove('hidden');
    bodyEl.querySelectorAll('[data-oi]').forEach((b) => b.onclick = () => {
      const ch = opts[Number(b.dataset.oi)]; if (!ch) return;
      sel.value = ch.value; trig.querySelector('.ff-picker-val').textContent = ch.textContent;
      closeGlassPicker(); sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function openDatePicker(inp, trig) {
    const bd = ensureGlassPickerBackdrop(), titleEl = bd.querySelector('#ff-gp-title'), bodyEl = bd.querySelector('#ff-gp-body');
    titleEl.textContent = 'Select Date';
    const today = todayStr(); let sel = /^\d{4}-\d{2}-\d{2}$/.test(inp.value) ? inp.value : today, [vy, vm] = sel.split('-').map(Number);
    const draw = () => {
      const mn = new Date(vy, vm - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), fd = new Date(vy, vm - 1, 1).getDay(), dim = new Date(vy, vm, 0).getDate();
      const cells = []; for (let i = 0; i < fd; i++) cells.push('<div></div>');
      for (let d = 1; d <= dim; d++) { const ds = `${vy}-${String(vm).padStart(2, '0')}-${String(d).padStart(2, '0')}`; cells.push(`<button type="button" class="ff-cal-day ${ds === today ? 'today' : ''} ${ds === sel ? 'selected' : ''}" data-pd="${ds}">${d}</button>`); }
      bodyEl.innerHTML = `<div class="flex-between" style="margin-bottom:0.6rem;"><button type="button" class="btn btn-ghost btn-sm" id="fcp">${FF.Icons.chevronLeft}</button><strong>${escapeHtml(mn)}</strong><button type="button" class="btn btn-ghost btn-sm" id="fcn">${FF.Icons.chevronRight}</button></div><div class="ff-cal-grid"><div class="ff-cal-head">Su</div><div class="ff-cal-head">Mo</div><div class="ff-cal-head">Tu</div><div class="ff-cal-head">We</div><div class="ff-cal-head">Th</div><div class="ff-cal-head">Fr</div><div class="ff-cal-head">Sa</div>${cells.join('')}</div>`;
      bodyEl.querySelector('#fcp').onclick = () => { vm--; if (vm < 1) { vm = 12; vy--; } draw(); };
      bodyEl.querySelector('#fcn').onclick = () => { vm++; if (vm > 12) { vm = 1; vy++; } draw(); };
      bodyEl.querySelectorAll('[data-pd]').forEach((b) => b.onclick = () => {
        inp.value = b.dataset.pd; if (trig) trig.querySelector('.ff-picker-val').textContent = formatDateDisplay(b.dataset.pd);
        closeGlassPicker(); inp.dispatchEvent(new Event('change', { bubbles: true }));
      });
    };
    draw(); bd.classList.remove('hidden');
  }

  function openTimePicker(inp, trig, onSel = null) {
    const bd = ensureGlassPickerBackdrop(), titleEl = bd.querySelector('#ff-gp-title'), bodyEl = bd.querySelector('#ff-gp-body');
    titleEl.textContent = 'Select Time';
    const raw = (inp?.value && /^\d{2}:\d{2}$/.test(inp.value)) ? inp.value : '09:00';
    let [h24, mVal] = raw.split(':').map(Number), ampm = h24 >= 12 ? 'PM' : 'AM', h12 = h24 % 12 || 12;
    const hrs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], mins = Array.from({ length: 12 }, (_, i) => i * 5);
    if (!mins.includes(mVal)) { mins.push(mVal); mins.sort((a, b) => a - b); }
    const to24 = () => `${String((h12 % 12) + (ampm === 'PM' ? 12 : 0)).padStart(2, '0')}:${String(mVal).padStart(2, '0')}`;
    const draw = () => {
      const hhmm = to24();
      bodyEl.innerHTML = `<div class="nx-time-readout-pill">${escapeHtml(formatTime12h(hhmm))}</div><div class="nx-time-presets">${['07:00', '09:00', '12:00', '15:00', '18:00', '21:00'].map((p) => `<button type="button" class="pill-tab ${hhmm === p ? 'active' : ''}" data-tp="${p}">${formatTime12h(p)}</button>`).join('')}</div><div class="nx-time-wheel-grid"><div class="nx-wheel-col"><div class="nx-wheel-head">HR</div><div class="nx-wheel-scroll">${hrs.map((h) => `<button type="button" class="nx-wheel-item ${h === h12 ? 'active' : ''}" data-wh="${h}">${String(h).padStart(2, '0')}</button>`).join('')}</div></div><div class="nx-wheel-col"><div class="nx-wheel-head">MIN</div><div class="nx-wheel-scroll">${mins.map((m) => `<button type="button" class="nx-wheel-item ${m === mVal ? 'active' : ''}" data-wm="${m}">${String(m).padStart(2, '0')}</button>`).join('')}</div></div><div class="nx-wheel-col"><div class="nx-wheel-head">AM/PM</div><div class="nx-wheel-period"><button type="button" class="nx-wheel-item ${ampm === 'AM' ? 'active' : ''}" data-wa="AM">AM</button><button type="button" class="nx-wheel-item ${ampm === 'PM' ? 'active' : ''}" data-wa="PM">PM</button></div><div class="nx-fine-step"><button type="button" class="btn btn-ghost btn-sm" id="nxmm">-1m</button><button type="button" class="btn btn-ghost btn-sm" id="nxmp">+1m</button></div></div></div><button type="button" class="btn btn-primary" id="nxtc" style="width:100%;margin-top:0.4rem;">Confirm ${escapeHtml(formatTime12h(hhmm))}</button>`;
      bodyEl.querySelectorAll('[data-tp]').forEach((b) => b.onclick = () => { const [ph, pm] = b.dataset.tp.split(':').map(Number); ampm = ph >= 12 ? 'PM' : 'AM'; h12 = ph % 12 || 12; mVal = pm; draw(); });
      bodyEl.querySelectorAll('[data-wh]').forEach((b) => b.onclick = () => { h12 = Number(b.dataset.wh); draw(); });
      bodyEl.querySelectorAll('[data-wm]').forEach((b) => b.onclick = () => { mVal = Number(b.dataset.wm); draw(); });
      bodyEl.querySelectorAll('[data-wa]').forEach((b) => b.onclick = () => { ampm = b.dataset.wa; draw(); });
      bodyEl.querySelector('#nxmm').onclick = () => { mVal = (mVal + 59) % 60; if (!mins.includes(mVal)) { mins.push(mVal); mins.sort((a, b) => a - b); } draw(); };
      bodyEl.querySelector('#nxmp').onclick = () => { mVal = (mVal + 1) % 60; if (!mins.includes(mVal)) { mins.push(mVal); mins.sort((a, b) => a - b); } draw(); };
      bodyEl.querySelector('#nxtc').onclick = () => {
        const val = to24();
        if (inp) { inp.value = val; inp.dispatchEvent(new Event('change', { bubbles: true })); }
        if (trig) trig.querySelector('.ff-picker-val').textContent = formatTime12h(val);
        if (onSel) onSel(val); closeGlassPicker();
      };
    };
    draw(); bd.classList.remove('hidden');
  }

  function upgradeAllControls() {
    document.querySelectorAll('select:not([data-ff-upgraded]), input[type="date"]:not([data-ff-upgraded]), input[type="time"]:not([data-ff-upgraded])').forEach((el) => {
      if (el.closest('#ff-glass-picker-backdrop') || !el.parentNode) return;
      el.dataset.ffUpgraded = '1'; el.classList.add('ff-native-hidden'); el.tabIndex = -1;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ff-picker-trigger';
      if (el.tagName === 'SELECT') {
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(el.options[el.selectedIndex]?.textContent || 'Select')}</span><span>${FF.Icons.chevronDown}</span>`;
        btn.onclick = () => openSelectPicker(el, btn);
        el.addEventListener('change', () => { btn.querySelector('.ff-picker-val').textContent = el.options[el.selectedIndex]?.textContent || 'Select'; });
      } else if (el.type === 'date') {
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(el.value ? formatDateDisplay(el.value) : 'Pick date')}</span><span>${FF.Icons.chevronDown}</span>`;
        btn.onclick = () => openDatePicker(el, btn);
        el.addEventListener('change', () => { btn.querySelector('.ff-picker-val').textContent = el.value ? formatDateDisplay(el.value) : 'Pick date'; });
      } else {
        btn.innerHTML = `<span class="ff-picker-val">${escapeHtml(el.value ? formatTime12h(el.value) : 'Pick time')}</span><span>${FF.Icons.clock}</span>`;
        btn.onclick = () => openTimePicker(el, btn);
        el.addEventListener('change', () => { btn.querySelector('.ff-picker-val').textContent = el.value ? formatTime12h(el.value) : 'Pick time'; });
      }
      el.parentNode.insertBefore(btn, el.nextSibling);
    });
  }

  let obsStarted = false;
  function initGlassControlUpgrader() {
    if (obsStarted) return; obsStarted = true; upgradeAllControls();
    let raf = null;
    new MutationObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = null; upgradeAllControls(); }); }).observe(document.body, { childList: true, subtree: true });
  }

  function createDefaultState() {
    const today = todayStr();
    return {
      appVersion: '10.3.0', setupCompleted: false, lastSavedAt: new Date().toISOString(),
      profile: {
        name: 'Friend', appAlias: 'NEXORA', headerPersona: 'greeting', headerMantra: '',
        examGoal: { name: 'JEE 2028', targetDate: addDays(today, 365), totalChapters: 90, completedChapters: 12 }
      },
      sleep: { targetHours: 8, bedtime: '23:00', wakeTime: '07:00', logs: {} },
      brainDump: [],
      gamification: { xp: 0, boss: { active: false, title: 'Weekend Boss Sprint', targetStudyMins: 480, startDate: today, endsOn: addDays(today, 2) } },
      homeLayout: {
        mode: 'manual',
        widgets: [
          { id: 'w_briefing', type: 'briefing', title: 'Daily Briefing', size: 'full', visible: true, config: {} },
          { id: 'w_score', type: 'daily_score', title: 'Daily Progress Score', size: 'full', visible: true, config: {} },
          { id: 'w_focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', size: 'full', visible: true, config: {} },
          { id: 'w_sleep', type: 'sleep', title: 'Sleep & Readiness', size: 'small', visible: true, config: {} },
          { id: 'w_exam', type: 'exam_goal', title: 'Exam Goal', size: 'small', visible: true, config: {} },
          { id: 'w_study', type: 'study', title: 'Study Dial', size: 'small', visible: true, config: {} },
          { id: 'w_tt_today', type: 'timetable', title: "Today's Timetable", size: 'full', visible: true, config: {} },
          { id: 'w_fitness', type: 'fitness', title: 'Fitness & Recovery', size: 'small', visible: true, config: {} },
          { id: 'w_habits', type: 'habits', title: 'Habit Rhythm', size: 'small', visible: true, config: {} },
          { id: 'w_screentime', type: 'screentime', title: 'Screen Time & Shield', size: 'full', visible: true, config: {} }
        ]
      },
      navigation: { mobileShortcuts: ['home', 'timetable', 'study', 'fitness'] },
      timetable: { tasks: [], selectedDate: today, viewMode: 'list' },
      study: {
        dailyTargetMinutes: 360, studyDurationMinutes: 50, breakDurationMinutes: 10,
        timer: { status: 'idle', phase: 'study', remainingSeconds: 3000, endTimestamp: null, linkedTaskId: null },
        sessions: [],
        distraction: { appBlockingEnabled: false, websiteBlockingEnabled: false, strictExit: false, blockedApps: [], blockedWebsites: ['instagram.com', 'reddit.com'], warningMessage: 'Stay aligned with your focus session.' }
      },
      fitness: {
        restDaysPerWeek: [0], freezeTokens: 1, streak: 0, bodyWeights: [], logs: {}, prRecords: {},
        plans: [
          {
            id: 'plan_push', name: 'Push Hypertrophy', focus: 'Chest • Shoulders • Triceps', duration: '50m',
            exercises: [
              { id: 'ex_1', name: 'Barbell Bench Press - Medium Grip', muscle: 'Chest', mode: 'reps', sets: 4, reps: 8, weight: 50, durationSec: 45, restSec: 90 },
              { id: 'ex_2', name: 'Incline Dumbbell Press', muscle: 'Chest', mode: 'reps', sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
              { id: 'ex_3', name: 'Side Lateral Raise', muscle: 'Shoulders', mode: 'reps', sets: 4, reps: 15, weight: 8, durationSec: 45, restSec: 60 },
              { id: 'ex_4', name: 'Triceps Pushdown - Rope Attachment', muscle: 'Triceps', mode: 'reps', sets: 3, reps: 12, weight: 20, durationSec: 45, restSec: 60 }
            ]
          },
          {
            id: 'plan_pull', name: 'Pull & Back Density', focus: 'Back • Biceps • Forearms', duration: '50m',
            exercises: [
              { id: 'ex_5', name: 'One-Arm Dumbbell Row', muscle: 'Back', mode: 'reps', sets: 3, reps: 10, weight: 24, durationSec: 45, restSec: 75 },
              { id: 'ex_6', name: 'Bent Over Two-Dumbbell Row', muscle: 'Back', mode: 'reps', sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
              { id: 'ex_7', name: 'Hammer Curls', muscle: 'Biceps', mode: 'reps', sets: 3, reps: 12, weight: 12, durationSec: 45, restSec: 60 },
              { id: 'ex_8', name: 'Seated Palm-Up Barbell Wrist Curl', muscle: 'Forearms', mode: 'reps', sets: 3, reps: 15, weight: 10, durationSec: 45, restSec: 45 }
            ]
          },
          {
            id: 'plan_legs', name: 'Legs & Core Ignition', focus: 'Legs • Abs & Core', duration: '55m',
            exercises: [
              { id: 'ex_9', name: 'Barbell Squat', muscle: 'Legs', mode: 'reps', sets: 4, reps: 8, weight: 60, durationSec: 45, restSec: 120 },
              { id: 'ex_10', name: 'Romanian Deadlift', muscle: 'Legs', mode: 'reps', sets: 3, reps: 10, weight: 50, durationSec: 45, restSec: 90 },
              { id: 'ex_11', name: 'Flat Bench Lying Leg Raise', muscle: 'Abs', mode: 'reps', sets: 3, reps: 15, weight: 0, durationSec: 45, restSec: 60 },
              { id: 'ex_12', name: 'Plank', muscle: 'Abs', mode: 'timer', sets: 1, reps: 1, weight: 0, durationSec: 60, restSec: 45 }
            ]
          }
        ]
      },
      habits: {
        freezeTokens: 1,
        items: [
          { id: 'hab_1', name: 'Hydrate 500ml on waking', anchor: 'After waking up', group: 'Morning', reminderTime: '07:30', completedDates: {}, missReasons: {} },
          { id: 'hab_2', name: 'Prepare desk before study', anchor: 'Before opening books', group: 'Focus & Study', reminderTime: '08:30', completedDates: {}, missReasons: {} },
          { id: 'hab_3', name: '15-min outdoor walk', anchor: 'After evening study', group: 'Health', reminderTime: '17:30', completedDates: {}, missReasons: {} }
        ]
      },
      styleStudio: {
        items: [], outfits: [], weeklyPlan: {}, geminiApiKey: '',
        profile: { undertone: 'Warm', depth: 'Wheatish', build: 'Athletic', fit: 'Relaxed', vibe: 'Smart Casual' },
        weatherCity: 'New Delhi', weatherCoords: { lat: 28.6139, lon: 77.2090 }, cachedWeather: null
      },
      analytics: { screenTime: { sessionMinutesByDate: {} }, blockedToday: 0, appBudgets: { 'com.instagram.android': 25, 'com.google.android.youtube': 45 }, stepsByDate: {}, stepGoal: 8000 },
      settings: {
        palettePreset: 'obsidian-champagne', conceptTheme: 'none', layoutPreset: 'nebula-bento', homeComposition: 'bento-deck',
        themeWidgets: true, widgetGlassAlpha: 12, videoOpacity: 0.90, themeVoice: 'immersive', launcherIcon: 'default',
        glassStyle: 'crystal', cornerStyle: 'editorial', fontPreset: 'editorial', uiDensity: 'balanced', motionSpeed: 'cinema',
        ambientStyle: 'orbs', soundProfile: 'chimes', notifLeadMinutes: 10, hasCustomWallpaper: false,
        animations: { ...DEFAULT_ANIMATIONS }, hapticsEnabled: true, notificationsMaster: true,
        appLockEnabled: false, appLockHash: '', userManuallyEnabledLock: false
      },
      stealth: { pinHash: '', bootHidden: true, autoRelock: true, vaultNotes: [] },
      diagnostics: { errors: [] }
    };
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const out = Array.isArray(target) ? [...target] : { ...target };
    Object.keys(source).forEach((k) => {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) out[k] = deepMerge(target[k], source[k]);
      else out[k] = source[k];
    });
    return out;
  }

  let cachedState = null, lastBackupDay = '';
  function loadState() {
    if (cachedState) return cachedState;
    const def = createDefaultState();
    try {
      let raw = localStorage.getItem(STATE_KEY) || localStorage.getItem(OLD_STATE_KEY);
      if (!raw) { cachedState = def; saveState(cachedState); return cachedState; }
      cachedState = deepMerge(def, JSON.parse(raw));
      if (cachedState.settings.userManuallyEnabledLock !== true) { cachedState.settings.appLockEnabled = false; cachedState.settings.appLockHash = ''; }
      cachedState.settings.animations = { ...DEFAULT_ANIMATIONS, ...(cachedState.settings.animations || {}) };
      return cachedState;
    } catch (_) { cachedState = def; return cachedState; }
  }

  function saveState(state) {
    cachedState = state; state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
      const today = todayStr();
      if (lastBackupDay !== today) {
        lastBackupDay = today;
        const list = JSON.parse(localStorage.getItem(BACKUPS_KEY) || '[]');
        if (list[0]?.date !== today) { list.unshift({ id: uid('bak'), date: today, data: state }); localStorage.setItem(BACKUPS_KEY, JSON.stringify(list.slice(0, 3))); }
      }
      return true;
    } catch (_) { return false; }
  }

  function updateState(mutator) { const st = loadState(); mutator(st); saveState(st); return st; }
  function addXP(amt) { updateState((s) => { s.gamification = s.gamification || { xp: 0 }; s.gamification.xp = Math.max(0, (s.gamification.xp || 0) + Number(amt || 0)); }); }

  // Full .nexora ZIP Backup (State + Wardrobe + Stealth Vault Photos!)
  async function loadJSZip() {
    if (window.JSZip) return window.JSZip;
    await new Promise((res, rej) => { const s = document.createElement('script'); s.src = './assets/vendor/jszip.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    return window.JSZip;
  }
  async function exportFullZip() {
    const JSZip = await loadJSZip(), zip = new JSZip();
    zip.file('state.json', JSON.stringify(loadState(), null, 2));
    const wKeys = await FF.Media.listImageKeys();
    for (const k of wKeys) { if (!String(k).startsWith('nexora_exdb')) { const v = await FF.Media.getImage(k); if (v) zip.file(`wardrobe/${k}.txt`, v); } }
    const sKeys = await FF.Media.listStealthKeys();
    for (const k of sKeys) { const v = await FF.Media.getStealthImage(k); if (v) zip.file(`stealth/${k}.txt`, v); }
    const wp = await FF.Media.getWallpaper(); if (wp) zip.file('wallpaper.txt', wp);
    return await zip.generateAsync({ type: 'blob' });
  }
  async function importFullZip(file) {
    const JSZip = await loadJSZip(), zip = await JSZip.loadAsync(file);
    const stTxt = await zip.file('state.json')?.async('string');
    if (stTxt) saveState(deepMerge(createDefaultState(), JSON.parse(stTxt)));
    for (const [p, entry] of Object.entries(zip.files)) {
      if (entry.dir) continue;
      if (p.startsWith('wardrobe/')) await FF.Media.saveImage(p.replace('wardrobe/', '').replace('.txt', ''), await entry.async('string'));
      else if (p.startsWith('stealth/')) await FF.Media.saveStealthImage(p.replace('stealth/', '').replace('.txt', ''), await entry.async('string'));
      else if (p === 'wallpaper.txt') await FF.Media.saveWallpaper(await entry.async('string'));
    }
    return true;
  }

  FF.Storage = { getState: loadState, saveState, updateState, addXP, ANIMATION_META, DEFAULT_ANIMATIONS };
  FF.Backup = { exportFullZip, importFullZip };
  document.addEventListener('DOMContentLoaded', initGlassControlUpgrader);
  FF.Utils = { uid, todayStr, addDays, formatDateDisplay, formatTime12h, parseTimeToMins, escapeHtml, hashPin, haptic, playTone, showToast, openModal, closeModal, upgradeAllControls, openTimePicker };
})();
