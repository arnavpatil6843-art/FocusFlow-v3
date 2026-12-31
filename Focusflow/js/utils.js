/**
 * Focusflow/js/utils.js — Nexora V10.9 Utilities, Formatters, Glass Pickers & Modal
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let activeModalOnClose = null;
  let pickerBound = false;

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

  function closeGlassPicker() {
    document.getElementById('ff-glass-picker-backdrop')?.classList.add('hidden');
  }

  function openSelectPicker(selectEl) {
    const bd = document.getElementById('ff-glass-picker-backdrop');
    const dlg = document.getElementById('ff-glass-picker-dialog');
    if (!bd || !dlg || !selectEl) return;
    const options = Array.from(selectEl.options || []);
    const label = selectEl.getAttribute('aria-label') || selectEl.closest('.form-group')?.querySelector('label')?.textContent || 'Select';
    dlg.innerHTML = `
      <div class="modal-header" style="padding:0 0 0.55rem;"><h3>${escapeHtml(label)}</h3><button type="button" class="icon-btn" id="ff-pk-close">✕</button></div>
      <div class="ff-picker-list">${options.map((o) => `<button type="button" class="ff-select-opt ${o.value === selectEl.value ? 'active' : ''}" data-pk-val="${escapeHtml(o.value)}"><span>${escapeHtml(o.textContent)}</span><span>${o.value === selectEl.value ? '✓' : ''}</span></button>`).join('')}</div>`;
    bd.classList.remove('hidden');
    dlg.querySelector('#ff-pk-close').onclick = closeGlassPicker;
    dlg.querySelectorAll('[data-pk-val]').forEach((btn) => {
      btn.onclick = () => {
        selectEl.value = btn.dataset.pkVal;
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        const trig = selectEl.nextElementSibling;
        if (trig?.classList?.contains('ff-select-trigger')) {
          const picked = options.find((x) => x.value === selectEl.value);
          trig.querySelector('.ff-trig-val').textContent = picked ? picked.textContent : selectEl.value;
        }
        closeGlassPicker();
      };
    });
  }

  function openDatePicker(inputEl) {
    const bd = document.getElementById('ff-glass-picker-backdrop');
    const dlg = document.getElementById('ff-glass-picker-dialog');
    if (!bd || !dlg || !inputEl) return;
    const base = /^\d{4}-\d{2}-\d{2}$/.test(inputEl.value) ? inputEl.value : todayStr();
    let [yr, mo] = base.split('-').map(Number);

    const draw = () => {
      const firstDay = new Date(yr, mo - 1, 1).getDay();
      const daysInMo = new Date(yr, mo, 0).getDate();
      const moLabel = new Date(yr, mo - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div></div>');
      for (let d = 1; d <= daysInMo; d++) {
        const iso = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells.push(`<button type="button" class="ff-cal-cell ${iso === inputEl.value ? 'active' : ''}" data-cal-iso="${iso}">${d}</button>`);
      }
      dlg.innerHTML = `
        <div class="ff-cal-header">
          <button type="button" class="icon-btn" id="ff-cal-prev">‹</button>
          <strong>${escapeHtml(moLabel)}</strong>
          <button type="button" class="icon-btn" id="ff-cal-next">›</button>
        </div>
        <div class="ff-cal-grid">${cells.join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-close">Cancel</button>`;
      dlg.querySelector('#ff-cal-prev').onclick = () => { mo--; if (mo < 1) { mo = 12; yr--; } draw(); };
      dlg.querySelector('#ff-cal-next').onclick = () => { mo++; if (mo > 12) { mo = 1; yr++; } draw(); };
      dlg.querySelector('#ff-cal-close').onclick = closeGlassPicker;
      dlg.querySelectorAll('[data-cal-iso]').forEach((b) => {
        b.onclick = () => {
          inputEl.value = b.dataset.calIso;
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
          const trig = inputEl.nextElementSibling;
          if (trig?.classList?.contains('ff-select-trigger')) trig.querySelector('.ff-trig-val').textContent = inputEl.value;
          closeGlassPicker();
        };
      });
    };
    bd.classList.remove('hidden');
    draw();
  }

  function openTimePicker(inputEl) {
    const bd = document.getElementById('ff-glass-picker-backdrop');
    const dlg = document.getElementById('ff-glass-picker-dialog');
    if (!bd || !dlg || !inputEl) return;
    const parts = String(inputEl.value || '09:00').split(':');
    let hh = String(Math.max(0, Math.min(23, Number(parts[0]) || 0))).padStart(2, '0');
    let mm = String(Math.max(0, Math.min(59, Number(parts[1]) || 0))).padStart(2, '0');

    const draw = () => {
      const hrs = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
      const mins = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
      dlg.innerHTML = `
        <div class="modal-header" style="padding:0 0 0.45rem;"><h3>Time (${hh}:${mm})</h3><button type="button" class="icon-btn" id="ff-tm-close">✕</button></div>
        <div class="nx-time-wheel-grid">
          <div class="nx-wheel-col">${hrs.map((h) => `<button type="button" class="ff-select-opt ${h === hh ? 'active' : ''}" data-tm-h="${h}">${h}h</button>`).join('')}</div>
          <div class="nx-wheel-col">${mins.map((m) => `<button type="button" class="ff-select-opt ${m === mm ? 'active' : ''}" data-tm-m="${m}">${m}m</button>`).join('')}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="ff-tm-ok">Apply</button>`;
      dlg.querySelector('#ff-tm-close').onclick = closeGlassPicker;
      dlg.querySelectorAll('[data-tm-h]').forEach((b) => { b.onclick = () => { hh = b.dataset.tmH; draw(); }; });
      dlg.querySelectorAll('[data-tm-m]').forEach((b) => { b.onclick = () => { mm = b.dataset.tmM; draw(); }; });
      dlg.querySelector('#ff-tm-ok').onclick = () => {
        inputEl.value = `${hh}:${mm}`;
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        const trig = inputEl.nextElementSibling;
        if (trig?.classList?.contains('ff-select-trigger')) trig.querySelector('.ff-trig-val').textContent = inputEl.value;
        closeGlassPicker();
      };
    };
    bd.classList.remove('hidden');
    draw();
  }

  function hydrateGlassPickers(container) {
    if (!container) return;
    container.querySelectorAll('select, input[type="date"], input[type="time"]').forEach((el) => {
      if (el.dataset.ffHydrated === '1') return;
      el.dataset.ffHydrated = '1';
      el.classList.add('ff-native-hidden');
      const trig = document.createElement('button');
      trig.type = 'button';
      trig.className = 'ff-select-trigger';
      let curText = el.value || 'Select';
      if (el.tagName === 'SELECT') {
        const opt = el.options[el.selectedIndex];
        curText = opt ? opt.textContent : curText;
      }
      trig.innerHTML = `<span class="ff-trig-val">${escapeHtml(curText)}</span><span style="color:var(--accent-primary);">▾</span>`;
      trig.onclick = (e) => {
        e.preventDefault();
        if (el.tagName === 'SELECT') openSelectPicker(el);
        else if (el.type === 'date') openDatePicker(el);
        else openTimePicker(el);
      };
      el.insertAdjacentElement('afterend', trig);
    });
  }

  function openModal({ title = 'Dialog', bodyHtml = '', footerHtml = '', onOpen = null, onClose = null } = {}) {
    const bd = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footEl = document.getElementById('modal-footer');
    if (!bd || !bodyEl) return;

    if (!pickerBound) {
      pickerBound = true;
      document.getElementById('ff-glass-picker-backdrop')?.addEventListener('click', (e) => {
        if (e.target.id === 'ff-glass-picker-backdrop') closeGlassPicker();
      });
    }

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
    hashPin, haptic, showToast, openModal, closeModal, hydrateGlassPickers, closeGlassPicker
  };
})();
