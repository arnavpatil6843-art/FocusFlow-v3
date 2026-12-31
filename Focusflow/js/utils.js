/**
 * Focusflow/js/utils.js — Nexora V10.13 Utilities, Formatters & Bulletproof Glass Pickers
 * • Self-healing picker backdrop mounted directly on document.body at z-index: 999999
 * • Strictly idempotent hydration (scrubs any duplicate triggers & hides native controls)
 * • Exports openSelectPicker, openDatePicker, openTimePicker, syncPickerTrigger
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let activeModalOnClose = null;

  const SVG_CHEVRON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const SVG_CLOCK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const SVG_CAL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/></svg>';
  const SVG_CLOSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  const SVG_CHECK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const SVG_PREV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  const SVG_NEXT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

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

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Number(v) || 0));
  }

  function todayStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDays(dateStr, delta) {
    const [y, m, d] = String(dateStr || todayStr()).split('-').map(Number);
    const dt = new Date(y || 2027, (m || 1) - 1, (d || 1) + Number(delta || 0));
    return todayStr(dt);
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return 'Select Date';
    const [y, m, d] = String(dateStr).split('-').map(Number);
    if (!y || !m || !d) return String(dateStr);
    const dt = new Date(y, m - 1, d);
    const today = todayStr();
    const short = dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    if (dateStr === today) return `Today • ${short}`;
    if (dateStr === addDays(today, 1)) return `Tomorrow • ${short}`;
    if (dateStr === addDays(today, -1)) return `Yesterday • ${short}`;
    return dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatTime12h(hhmm) {
    const [hRaw, mRaw] = String(hhmm || '09:00').split(':').map(Number);
    const h = Number.isFinite(hRaw) ? hRaw : 9;
    const m = Number.isFinite(mRaw) ? mRaw : 0;
    const suf = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suf}`;
  }

  function parseTimeToMinutes(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function formatDuration(mins) {
    const m = Math.max(0, Math.round(Number(mins || 0)));
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h > 0 ? `${h}h ${r}m` : `${r}m`;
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

  /* -------------------- Self-Healing Frosted Glass Pickers -------------------- */
  function ensurePickerOverlay() {
    let bd = document.getElementById('ff-glass-picker-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'ff-glass-picker-backdrop';
      bd.className = 'modal-backdrop hidden';
      document.body.appendChild(bd);
    } else if (bd.parentElement !== document.body) {
      document.body.appendChild(bd);
    }

    let dlg = document.getElementById('ff-glass-picker-dialog');
    if (!dlg) {
      dlg = document.createElement('div');
      dlg.id = 'ff-glass-picker-dialog';
      dlg.className = 'ff-glass-picker-dialog glass-card';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      bd.appendChild(dlg);
    }

    bd.style.zIndex = '999999';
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

  function getDisplayTextForControl(el) {
    if (!el) return 'Select';
    if (el.tagName === 'SELECT') {
      const opt = el.options[el.selectedIndex];
      return opt ? opt.textContent.trim() : (el.value || 'Select');
    }
    if (el.type === 'date') return formatDateDisplay(el.value || todayStr());
    if (el.type === 'time') return formatTime12h(el.value || '09:00');
    return el.value || 'Select';
  }

  function syncPickerTrigger(el) {
    if (!el) return;
    const trig = el.nextElementSibling;
    if (!trig || !trig.classList.contains('ff-select-trigger')) return;
    const valNode = trig.querySelector('.ff-trig-val');
    if (valNode) valNode.textContent = getDisplayTextForControl(el);
  }

  function openSelectPicker(selectEl) {
    if (!selectEl) return;
    const { bd, dlg } = ensurePickerOverlay();
    const options = Array.from(selectEl.options || []);
    const label = selectEl.getAttribute('aria-label') || selectEl.closest('.form-group')?.querySelector('label')?.textContent || 'Select Option';

    dlg.innerHTML = `
      <div class="modal-header" style="padding:0 0 0.6rem;">
        <h3>${escapeHtml(label)}</h3>
        <button type="button" class="icon-btn" id="ff-pk-close" aria-label="Close">${SVG_CLOSE}</button>
      </div>
      <div class="ff-picker-list">
        ${options.map((o) => {
          const active = o.value === selectEl.value;
          return `<button type="button" class="ff-select-opt ${active ? 'active' : ''}" data-pk-val="${escapeHtml(o.value)}">
            <span>${escapeHtml(o.textContent)}</span>
            <span style="display:inline-flex;color:var(--accent-primary);">${active ? SVG_CHECK : ''}</span>
          </button>`;
        }).join('')}
      </div>`;

    bd.classList.remove('hidden');
    dlg.querySelector('#ff-pk-close').onclick = closeGlassPicker;
    dlg.querySelectorAll('[data-pk-val]').forEach((btn) => {
      btn.onclick = () => {
        selectEl.value = btn.dataset.pkVal;
        syncPickerTrigger(selectEl);
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
    });
  }

  function openDatePicker(inputEl) {
    if (!inputEl) return;
    const { bd, dlg } = ensurePickerOverlay();
    const curVal = /^\d{4}-\d{2}-\d{2}$/.test(inputEl.value) ? inputEl.value : todayStr();
    let [yr, mo] = curVal.split('-').map(Number);

    const draw = () => {
      const firstDay = new Date(yr, mo - 1, 1).getDay();
      const daysInMo = new Date(yr, mo, 0).getDate();
      const moLabel = new Date(yr, mo - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      const today = todayStr();
      const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div></div>');
      for (let d = 1; d <= daysInMo; d++) {
        const iso = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isSel = iso === inputEl.value;
        const isTod = iso === today;
        cells.push(`<button type="button" class="ff-cal-cell ${isSel ? 'active' : ''}" style="${!isSel && isTod ? 'border-color:var(--accent-primary);color:var(--accent-primary);' : ''}" data-cal-iso="${iso}">${d}</button>`);
      }

      dlg.innerHTML = `
        <div class="ff-cal-header">
          <button type="button" class="icon-btn" id="ff-cal-prev" aria-label="Previous month">${SVG_PREV}</button>
          <strong style="font-size:0.95rem;">${escapeHtml(moLabel)}</strong>
          <button type="button" class="icon-btn" id="ff-cal-next" aria-label="Next month">${SVG_NEXT}</button>
        </div>
        <div class="ff-cal-grid" style="margin-bottom:-2px;">
          ${weekdays.map((w) => `<div class="tiny-note" style="text-align:center;font-weight:700;">${w}</div>`).join('')}
        </div>
        <div class="ff-cal-grid">${cells.join('')}</div>
        <div class="grid-2" style="margin-top:0.2rem;">
          <button type="button" class="btn btn-sage btn-sm" id="ff-cal-today">Today</button>
          <button type="button" class="btn btn-ghost btn-sm" id="ff-cal-close">Cancel</button>
        </div>`;

      dlg.querySelector('#ff-cal-prev').onclick = () => { mo--; if (mo < 1) { mo = 12; yr--; } draw(); };
      dlg.querySelector('#ff-cal-next').onclick = () => { mo++; if (mo > 12) { mo = 1; yr++; } draw(); };
      dlg.querySelector('#ff-cal-close').onclick = closeGlassPicker;
      dlg.querySelector('#ff-cal-today').onclick = () => {
        inputEl.value = today;
        syncPickerTrigger(inputEl);
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
      dlg.querySelectorAll('[data-cal-iso]').forEach((b) => {
        b.onclick = () => {
          inputEl.value = b.dataset.calIso;
          syncPickerTrigger(inputEl);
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
    const { bd, dlg } = ensurePickerOverlay();
    const parts = String(inputEl.value || '09:00').split(':');
    const h24Init = clamp(parts[0], 0, 23);
    const mInit = clamp(parts[1], 0, 59);

    let ampm = h24Init >= 12 ? 'PM' : 'AM';
    let h12 = h24Init % 12 || 12;
    let mm = Math.round(mInit / 5) * 5;
    if (mm >= 60) mm = 55;

    const to24h = () => {
      let h = h12 % 12;
      if (ampm === 'PM') h += 12;
      return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    };

    const draw = () => {
      const hrs = Array.from({ length: 12 }, (_, i) => i + 1);
      const mins = Array.from({ length: 12 }, (_, i) => i * 5);
      const preview = `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${ampm}`;

      dlg.innerHTML = `
        <div class="modal-header" style="padding:0 0 0.5rem;">
          <h3 class="tabular-nums">${preview}</h3>
          <button type="button" class="icon-btn" id="ff-tm-close" aria-label="Close">${SVG_CLOSE}</button>
        </div>
        <div class="segmented-pill-row" style="margin-bottom:0.2rem;">
          <button type="button" class="segmented-pill-item ${ampm === 'AM' ? 'active' : ''}" data-tm-ap="AM">AM</button>
          <button type="button" class="segmented-pill-item ${ampm === 'PM' ? 'active' : ''}" data-tm-ap="PM">PM</button>
        </div>
        <div class="nx-time-wheel-grid">
          <div class="nx-wheel-col">
            <div class="tiny-note" style="text-align:center;padding:0.2rem 0;font-weight:700;">HOUR</div>
            ${hrs.map((h) => `<button type="button" class="ff-select-opt ${h === h12 ? 'active' : ''}" style="justify-content:center;" data-tm-h="${h}">${String(h).padStart(2, '0')}</button>`).join('')}
          </div>
          <div class="nx-wheel-col">
            <div class="tiny-note" style="text-align:center;padding:0.2rem 0;font-weight:700;">MIN</div>
            ${mins.map((m) => `<button type="button" class="ff-select-opt ${m === mm ? 'active' : ''}" style="justify-content:center;" data-tm-m="${m}">${String(m).padStart(2, '0')}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="ff-tm-ok">Apply Time</button>`;

      dlg.querySelector('#ff-tm-close').onclick = closeGlassPicker;
      dlg.querySelectorAll('[data-tm-ap]').forEach((b) => { b.onclick = () => { ampm = b.dataset.tmAp; draw(); }; });
      dlg.querySelectorAll('[data-tm-h]').forEach((b) => { b.onclick = () => { h12 = Number(b.dataset.tmH); draw(); }; });
      dlg.querySelectorAll('[data-tm-m]').forEach((b) => { b.onclick = () => { mm = Number(b.dataset.tmM); draw(); }; });
      dlg.querySelector('#ff-tm-ok').onclick = () => {
        inputEl.value = to24h();
        syncPickerTrigger(inputEl);
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        haptic(6);
        closeGlassPicker();
      };
    };

    bd.classList.remove('hidden');
    draw();
  }

  function hydrateGlassPickers(container) {
    if (!container) return;
    ensurePickerOverlay();

    container.querySelectorAll('select, input[type="date"], input[type="time"]').forEach((el) => {
      if (el.dataset.noGlass === '1') return;
      if (el.classList.contains('hidden') && !el.classList.contains('ff-native-hidden')) return;

      let next = el.nextElementSibling;
      let existingTrig = null;
      while (next && next.classList.contains('ff-select-trigger')) {
        const following = next.nextElementSibling;
        if (!existingTrig) existingTrig = next;
        else next.remove();
        next = following;
      }

      const bindTrigger = (trig) => {
        trig.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (el.tagName === 'SELECT') openSelectPicker(el);
          else if (el.type === 'date') openDatePicker(el);
          else openTimePicker(el);
        };
      };

      el.dataset.ffHydrated = '1';
      el.classList.add('ff-native-hidden');
      el.style.display = 'none';

      if (existingTrig) {
        syncPickerTrigger(el);
        bindTrigger(existingTrig);
        return;
      }

      const iconSvg = el.type === 'time' ? SVG_CLOCK : (el.type === 'date' ? SVG_CAL : SVG_CHEVRON);
      const trig = document.createElement('button');
      trig.type = 'button';
      trig.className = 'ff-select-trigger';
      trig.innerHTML = `<span class="ff-trig-val">${escapeHtml(getDisplayTextForControl(el))}</span><span class="ff-trig-icon">${iconSvg}</span>`;
      bindTrigger(trig);
      el.insertAdjacentElement('afterend', trig);
    });
  }

  function openModal({ title = 'Dialog', bodyHtml = '', footerHtml = '', onOpen = null, onClose = null } = {}) {
    const bd = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footEl = document.getElementById('modal-footer');
    if (!bd || !bodyEl) return;

    ensurePickerOverlay();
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
    escapeHtml, uid, clamp, todayStr, addDays, formatDateDisplay, formatTime12h,
    parseTimeToMinutes, formatDuration, hashPin, haptic, showToast,
    openModal, closeModal, hydrateGlassPickers, syncPickerTrigger,
    openSelectPicker, openDatePicker, openTimePicker, closeGlassPicker
  };
})();
