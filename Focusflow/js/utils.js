/**
 * Focusflow/js/utils.js — Nexora V10.11 Utilities, Formatters & Auto-Hydrating Glass Pickers
 * • Auto-creates #ff-glass-picker-backdrop at z-index: 9999 (never silently fails)
 * • MutationObserver automatically hydrates EVERY select, date & time input across all views & modals
 * • Pixel-centered SVG close icons
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let activeModalOnClose = null;
  let observerStarted = false;
  let hydrateRaf = null;

  const CLOSE_SVG =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="display:block;"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const CHEV_DOWN_SVG =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;color:var(--accent-primary);"><path d="M6 9l6 6 6-6"/></svg>';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDays(dateStr, delta) {
    const [y, m, d] = String(dateStr || todayStr()).split('-').map(Number);
    const dt = new Date(y || 2026, (m || 1) - 1, (d || 1) + Number(delta || 0));
    return todayStr(dt);
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return 'Today';
    const [y, m, d] = String(dateStr).split('-').map(Number);
    if (!y || !m || !d) return String(dateStr);
    const dt = new Date(y, m - 1, d);
    const today = todayStr();
    const short = dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    if (dateStr === today) return `Today • ${short}`;
    if (dateStr === addDays(today, 1)) return `Tomorrow • ${short}`;
    if (dateStr === addDays(today, -1)) return `Yesterday • ${short}`;
    return dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function formatTime12h(hhmm) {
    const [hRaw, mRaw] = String(hhmm || '09:00').split(':').map(Number);
    const h = Number.isFinite(hRaw) ? hRaw : 9;
    const m = Number.isFinite(mRaw) ? mRaw : 0;
    const suf = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suf}`;
  }

  function parseTimeToMinutes(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function hashPin(pin) {
    const s = String(pin || '');
    let h1 = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h1 ^= s.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    return `nx_${(h1 >>> 0).toString(16).padStart(8, '0')}`;
  }

  function haptic(ms = 8) {
    try {
      if (FF.Storage?.getState?.()?.settings?.hapticsEnabled === false) return;
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  function showToast(msg, opts = {}) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, opts.duration || 2400);
  }

  /* -------------------- Guaranteed Glass Picker DOM -------------------- */
  function ensureGlassPickerDom() {
    let bd = document.getElementById('ff-glass-picker-backdrop');
    let dlg = document.getElementById('ff-glass-picker-dialog');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'ff-glass-picker-backdrop';
      bd.className = 'modal-backdrop hidden';
      document.body.appendChild(bd);
    }
    if (!dlg) {
      dlg = document.createElement('div');
      dlg.id = 'ff-glass-picker-dialog';
      dlg.className = 'ff-glass-picker-dialog glass-card';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      bd.appendChild(dlg);
    }
    bd.style.zIndex = '9999';
    if (!bd.dataset.ffBound) {
      bd.dataset.ffBound = '1';
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeGlassPicker();
      });
    }
    return { bd, dlg };
  }

  function closeGlassPicker() {
    const bd = document.getElementById('ff-glass-picker-backdrop');
    if (bd) bd.classList.add('hidden');
  }

  function syncTriggerLabel(el) {
    const trig = el?._ffTrigger || el?.nextElementSibling;
    if (!trig || !trig.classList?.contains('ff-select-trigger')) return;
    let curText = el.value || 'Select';
    if (el.tagName === 'SELECT') {
      const opt = el.options[el.selectedIndex];
      curText = opt ? opt.textContent : curText;
    } else if (el.type === 'date' && el.value) {
      curText = formatDateDisplay(el.value);
    } else if (el.type === 'time' && el.value) {
      curText = `${el.value} (${formatTime12h(el.value)})`;
    }
    const span = trig.querySelector('.ff-trig-val');
    if (span) span.textContent = curText;
  }

  function openSelectPicker(selectEl) {
    if (!selectEl) return;
    const { bd, dlg } = ensureGlassPickerDom();
    const options = Array.from(selectEl.options || []);
    const label =
      selectEl.getAttribute('aria-label') ||
      selectEl.closest('.form-group')?.querySelector('label')?.textContent ||
      'Select Option';

    dlg.innerHTML = `
      <div class="modal-header" style="padding:0 0 0.55rem;">
        <h3>${escapeHtml(label)}</h3>
        <button type="button" class="icon-btn" id="ff-pk-close" aria-label="Close">${CLOSE_SVG}</button>
      </div>
      <div class="ff-picker-list">
        ${options.map((o) => `
          <button type="button" class="ff-select-opt ${o.value === selectEl.value ? 'active' : ''}" data-pk-val="${escapeHtml(o.value)}">
            <span>${escapeHtml(o.textContent)}</span>
            <span>${o.value === selectEl.value ? '✓' : ''}</span>
          </button>`).join('')}
      </div>`;

    bd.classList.remove('hidden');
    dlg.querySelector('#ff-pk-close').onclick = closeGlassPicker;
    dlg.querySelectorAll('[data-pk-val]').forEach((btn) => {
      btn.onclick = () => {
        selectEl.value = btn.dataset.pkVal;
        syncTriggerLabel(selectEl);
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
    });
  }

  function openDatePicker(inputEl) {
    if (!inputEl) return;
    const { bd, dlg } = ensureGlassPickerDom();
    const base = /^\d{4}-\d{2}-\d{2}$/.test(inputEl.value) ? inputEl.value : todayStr();
    let [yr, mo] = base.split('-').map(Number);

    const draw = () => {
      const firstDay = new Date(yr, mo - 1, 1).getDay();
      const daysInMo = new Date(yr, mo, 0).getDate();
      const moLabel = new Date(yr, mo - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      const wd = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w) => `<div class="tiny-note" style="text-align:center;font-weight:700;">${w}</div>`).join('');
      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div></div>');
      for (let d = 1; d <= daysInMo; d++) {
        const iso = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells.push(`<button type="button" class="ff-cal-cell ${iso === inputEl.value ? 'active' : ''}" data-cal-iso="${iso}">${d}</button>`);
      }
      dlg.innerHTML = `
        <div class="ff-cal-header">
          <button type="button" class="icon-btn" id="ff-cal-prev" aria-label="Previous Month">‹</button>
          <strong>${escapeHtml(moLabel)}</strong>
          <button type="button" class="icon-btn" id="ff-cal-next" aria-label="Next Month">›</button>
        </div>
        <div class="ff-cal-grid">${wd}${cells.join('')}</div>
        <div class="grid-2">
          <button type="button" class="btn btn-sage btn-sm" id="ff-cal-today">Today</button>
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-close">Cancel</button>
        </div>`;

      dlg.querySelector('#ff-cal-prev').onclick = () => { mo--; if (mo < 1) { mo = 12; yr--; } draw(); };
      dlg.querySelector('#ff-cal-next').onclick = () => { mo++; if (mo > 12) { mo = 1; yr++; } draw(); };
      dlg.querySelector('#ff-cal-close').onclick = closeGlassPicker;
      dlg.querySelector('#ff-cal-today').onclick = () => {
        inputEl.value = todayStr();
        syncTriggerLabel(inputEl);
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
      dlg.querySelectorAll('[data-cal-iso]').forEach((b) => {
        b.onclick = () => {
          inputEl.value = b.dataset.calIso;
          syncTriggerLabel(inputEl);
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
          haptic(6);
          closeGlassPicker();
        };
      });
    };
    bd.classList.remove('hidden');
    draw();
  }

  function openTimePicker(inputEl) {
    if (!inputEl) return;
    const { bd, dlg } = ensureGlassPickerDom();
    const parts = String(inputEl.value || '09:00').split(':');
    let hh = Math.max(0, Math.min(23, Number(parts[0]) || 0));
    let mm = Math.max(0, Math.min(59, Number(parts[1]) || 0));

    const pad = (n) => String(n).padStart(2, '0');

    const draw = () => {
      const hrs = Array.from({ length: 24 }, (_, i) => i);
      const mins = Array.from({ length: 12 }, (_, i) => i * 5);
      const curStr = `${pad(hh)}:${pad(mm)}`;
      dlg.innerHTML = `
        <div class="modal-header" style="padding:0 0 0.45rem;">
          <h3>${curStr} <span class="tiny-note">(${formatTime12h(curStr)})</span></h3>
          <button type="button" class="icon-btn" id="ff-tm-close" aria-label="Close">${CLOSE_SVG}</button>
        </div>
        <div class="nx-time-wheel-grid">
          <div class="nx-wheel-col" id="ff-tm-hcol">${hrs.map((h) => `<button type="button" class="ff-select-opt ${h === hh ? 'active' : ''}" data-tm-h="${h}">${pad(h)}h</button>`).join('')}</div>
          <div class="nx-wheel-col" id="ff-tm-mcol">${mins.map((m) => `<button type="button" class="ff-select-opt ${m === mm ? 'active' : ''}" data-tm-m="${m}">${pad(m)}m</button>`).join('')}</div>
        </div>
        <div class="flex-between">
          <button type="button" class="btn btn-ghost btn-sm" id="ff-tm-m-minus">-1m</button>
          <button type="button" class="btn btn-ghost btn-sm" id="ff-tm-m-plus">+1m</button>
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="ff-tm-ok">Apply</button>
        </div>`;

      dlg.querySelector('#ff-tm-close').onclick = closeGlassPicker;
      dlg.querySelector('#ff-tm-m-minus').onclick = () => { mm = (mm + 59) % 60; draw(); };
      dlg.querySelector('#ff-tm-m-plus').onclick = () => { mm = (mm + 1) % 60; draw(); };
      dlg.querySelectorAll('[data-tm-h]').forEach((b) => { b.onclick = () => { hh = Number(b.dataset.tmH); draw(); }; });
      dlg.querySelectorAll('[data-tm-m]').forEach((b) => { b.onclick = () => { mm = Number(b.dataset.tmM); draw(); }; });
      dlg.querySelector('#ff-tm-ok').onclick = () => {
        inputEl.value = `${pad(hh)}:${pad(mm)}`;
        syncTriggerLabel(inputEl);
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
      dlg.querySelector('#ff-tm-hcol .active')?.scrollIntoView({ block: 'center' });
      dlg.querySelector('#ff-tm-mcol .active')?.scrollIntoView({ block: 'center' });
    };
    bd.classList.remove('hidden');
    draw();
  }

  function hydrateGlassPickers(container = document.body) {
    if (!container || !container.querySelectorAll) return;
    container.querySelectorAll('select, input[type="date"], input[type="time"]').forEach((el) => {
      if (el.dataset.ffHydrated === '1' || el.dataset.ffNative === '1') return;
      if (el.closest('#ff-glass-picker-dialog')) return;
      el.dataset.ffHydrated = '1';
      el.classList.add('ff-native-hidden');

      const trig = document.createElement('button');
      trig.type = 'button';
      trig.className = 'ff-select-trigger';
      trig.innerHTML = `<span class="ff-trig-val"></span>${CHEV_DOWN_SVG}`;
      el._ffTrigger = trig;
      el.insertAdjacentElement('afterend', trig);
      syncTriggerLabel(el);

      el.addEventListener('change', () => syncTriggerLabel(el));
      trig.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(6);
        if (el.tagName === 'SELECT') openSelectPicker(el);
        else if (el.type === 'date') openDatePicker(el);
        else openTimePicker(el);
      });
    });
  }

  function startAutoHydrator() {
    if (observerStarted || typeof MutationObserver === 'undefined') return;
    observerStarted = true;
    const schedule = () => {
      if (hydrateRaf) return;
      hydrateRaf = requestAnimationFrame(() => {
        hydrateRaf = null;
        hydrateGlassPickers(document.body);
      });
    };
    const obs = new MutationObserver(schedule);
    const boot = () => {
      ensureGlassPickerDom();
      hydrateGlassPickers(document.body);
      obs.observe(document.body, { childList: true, subtree: true });
    };
    if (document.body) boot();
    else document.addEventListener('DOMContentLoaded', boot);
  }
  startAutoHydrator();

  function openModal({ title = 'Dialog', bodyHtml = '', footerHtml = '', onOpen = null, onClose = null } = {}) {
    const bd = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footEl = document.getElementById('modal-footer');
    if (!bd || !bodyEl) return;

    ensureGlassPickerDom();
    activeModalOnClose = onClose || null;
    if (titleEl) titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    if (footEl) {
      footEl.innerHTML = footerHtml;
      footEl.classList.toggle('hidden', !footerHtml);
    }
    bd.classList.remove('hidden');
    hydrateGlassPickers(bodyEl);
    if (typeof onOpen === 'function') onOpen(bodyEl, footEl);
    hydrateGlassPickers(bodyEl);
  }

  function closeModal() {
    document.getElementById('modal-backdrop')?.classList.add('hidden');
    closeGlassPicker();
    if (typeof activeModalOnClose === 'function') {
      const fn = activeModalOnClose;
      activeModalOnClose = null;
      fn();
    }
  }

  FF.Utils = {
    escapeHtml, uid, todayStr, addDays, formatDateDisplay, formatTime12h, parseTimeToMinutes,
    hashPin, haptic, showToast, openModal, closeModal, hydrateGlassPickers, closeGlassPicker, syncTriggerLabel
  };
})();
