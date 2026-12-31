/**
 * Focusflow/js/timetable.js — Nexora Timetable, Glass Pickers & Offline OCR Scanner (V10.4)
 * • Uses universal FF.Utils.openTimePicker / Glass Date & Select pickers (zero missing DOM IDs)
 * • Lazy-loaded Offline OCR Timetable & Notes Scanner (Tesseract.js from ./assets/ocr/)
 * • Themed checkmarks, priority accent borders, filters, XP rewards & reminder/widget sync
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const T = () => window.NexoraThemes;
  const esc = (s) => FF.Utils.escapeHtml(s);

  let selectedFilter = 'all';

  function getTasksForDate(dateStr) {
    const st = FF.Storage.getState();
    const tasks = st.timetable?.tasks || [];
    return tasks
      .filter((t) => (t.date || FF.Utils.todayStr()) === dateStr)
      .sort((a, b) => FF.Utils.parseTimeToMins(a.startTime || '23:59') - FF.Utils.parseTimeToMins(b.startTime || '23:59'));
  }

  function toggleTaskComplete(taskId, dateStr) {
    let becameDone = false;
    FF.Storage.updateState((s) => {
      s.timetable = s.timetable || { tasks: [] };
      const task = (s.timetable.tasks || []).find((t) => t.id === taskId);
      if (!task) return;
      task.completedDates = task.completedDates || {};
      if (task.completedDates[dateStr]) {
        delete task.completedDates[dateStr];
      } else {
        task.completedDates[dateStr] = true;
        becameDone = true;
      }
    });
    if (becameDone) {
      FF.Storage.addXP(20);
      T()?.playThemeSfx?.('check');
      FF.Utils.showToast(T()?.getMeta?.()?.doneToast || 'Task completed');
    }
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    FF.Notifications?.syncAllReminders?.();
  }

  function openTimeSelectorModal(initialTime, onConfirm) {
    const fakeInput = {
      value: /^\d{2}:\d{2}$/.test(initialTime || '') ? initialTime : '09:00',
      dispatchEvent() {}
    };
    if (typeof FF.Utils.openTimePicker === 'function') {
      FF.Utils.openTimePicker(fakeInput, null, (val) => {
        if (typeof onConfirm === 'function') onConfirm(val);
      });
    } else if (typeof onConfirm === 'function') {
      onConfirm(fakeInput.value);
    }
  }

  function openTaskModal(taskToEdit = null, defaultDate = FF.Utils.todayStr()) {
    const isEdit = Boolean(taskToEdit);
    const categories = ['Study', 'Workout', 'Work', 'Personal', 'Coaching'];
    const currentCat = taskToEdit?.category || 'Study';
    const currentPrio = taskToEdit?.priority || 'medium';
    const currentType = taskToEdit?.type || 'fixed';
    let startTime = taskToEdit?.startTime || '09:00';
    let endTime = taskToEdit?.endTime || '10:00';

    FF.Utils.openModal({
      title: isEdit ? 'Edit Task' : 'New Timetable Task',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="tt-title">Task Title *</label>
            <input id="tt-title" class="input-field" value="${esc(taskToEdit?.title || '')}" placeholder="e.g., Physics Mechanics Revision" required autocomplete="off">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <button type="button" class="ff-select-opt input-field flex-between" id="tt-start-btn">
                <span>${esc(FF.Utils.formatTime12h(startTime))}</span>
                <span>${FF.Icons.clock}</span>
              </button>
            </div>
            <div class="form-group">
              <label class="form-label">End Time</label>
              <button type="button" class="ff-select-opt input-field flex-between" id="tt-end-btn">
                <span>${esc(FF.Utils.formatTime12h(endTime))}</span>
                <span>${FF.Icons.clock}</span>
              </button>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tt-cat">Category</label>
              <select id="tt-cat" class="input-field">
                ${categories.map((c) => `<option value="${c}" ${c === currentCat ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-prio">Priority</label>
              <select id="tt-prio" class="input-field">
                <option value="high" ${currentPrio === 'high' ? 'selected' : ''}>High Priority</option>
                <option value="medium" ${currentPrio === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="low" ${currentPrio === 'low' ? 'selected' : ''}>Low</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tt-type">Schedule Type</label>
              <select id="tt-type" class="input-field">
                <option value="fixed" ${currentType === 'fixed' ? 'selected' : ''}>Fixed Time Slot</option>
                <option value="deadline" ${currentType === 'deadline' ? 'selected' : ''}>Due by Time</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-date">Date</label>
              <input type="date" id="tt-date" class="input-field" value="${esc(taskToEdit?.date || defaultDate)}">
            </div>
          </div>
        </div>`,
      footerHtml: `
        <div class="flex-between" style="width:100%;">
          ${isEdit ? '<button type="button" class="btn btn-danger btn-sm" id="tt-del-btn">Delete</button>' : '<span></span>'}
          <div style="display:flex;gap:0.45rem;">
            ${isEdit ? '<button type="button" class="btn btn-sage btn-sm" id="tt-focus-btn">Focus</button>' : ''}
            <button type="button" class="btn btn-primary btn-sm" id="tt-save-btn">${isEdit ? 'Save Changes' : 'Create Task'}</button>
          </div>
        </div>`,
      onOpen: (body, footer) => {
        const sBtn = body.querySelector('#tt-start-btn');
        const eBtn = body.querySelector('#tt-end-btn');

        sBtn?.addEventListener('click', () => {
          openTimeSelectorModal(startTime, (val) => {
            startTime = val;
            sBtn.querySelector('span').textContent = FF.Utils.formatTime12h(val);
          });
        });

        eBtn?.addEventListener('click', () => {
          openTimeSelectorModal(endTime, (val) => {
            endTime = val;
            eBtn.querySelector('span').textContent = FF.Utils.formatTime12h(val);
          });
        });

        footer.querySelector('#tt-focus-btn')?.addEventListener('click', () => {
          FF.Utils.closeModal();
          FF.Navigation.goTo('study');
          setTimeout(() => {
            T()?.playLaunchSequence?.(() => FF.Study?.startFromTask?.(taskToEdit));
          }, 80);
        });

        footer.querySelector('#tt-save-btn')?.addEventListener('click', () => {
          const title = body.querySelector('#tt-title').value.trim();
          if (!title) {
            FF.Utils.showToast('Please enter a task title.');
            return;
          }
          const chosenDate = body.querySelector('#tt-date').value || defaultDate;

          FF.Storage.updateState((s) => {
            s.timetable = s.timetable || { tasks: [] };
            if (isEdit) {
              const t = s.timetable.tasks.find((x) => x.id === taskToEdit.id);
              if (t) {
                t.title = title;
                t.startTime = startTime;
                t.endTime = endTime;
                t.category = body.querySelector('#tt-cat').value;
                t.priority = body.querySelector('#tt-prio').value;
                t.type = body.querySelector('#tt-type').value;
                t.date = chosenDate;
              }
            } else {
              s.timetable.tasks.unshift({
                id: FF.Utils.uid('task'),
                title,
                startTime,
                endTime,
                category: body.querySelector('#tt-cat').value,
                priority: body.querySelector('#tt-prio').value,
                type: body.querySelector('#tt-type').value,
                date: chosenDate,
                completedDates: {}
              });
            }
            s.timetable.selectedDate = chosenDate;
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          T()?.playThemeSfx?.('tap');
          FF.Notifications?.syncAllReminders?.();
          window.dispatchEvent(new CustomEvent('nexora:data-updated'));
          FF.Utils.showToast(isEdit ? 'Task updated' : 'Task added');
          render();
        });

        footer.querySelector('#tt-del-btn')?.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            s.timetable.tasks = (s.timetable.tasks || []).filter((x) => x.id !== taskToEdit.id);
          });
          FF.Utils.closeModal();
          FF.Notifications?.syncAllReminders?.();
          window.dispatchEvent(new CustomEvent('nexora:data-updated'));
          render();
        });
      }
    });
  }

  /* -------------------- Offline OCR Timetable & Notes Scanner -------------------- */
  function to24h(hourStr, minStr, ampm) {
    let h = Number(hourStr) || 9;
    const m = Math.max(0, Math.min(59, Number(minStr) || 0));
    if (ampm) {
      const p = ampm.toUpperCase();
      if (p === 'PM' && h < 12) h += 12;
      if (p === 'AM' && h === 12) h = 0;
    }
    return `${String(Math.max(0, Math.min(23, h))).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function parseOcrTextToTasks(rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\s•\-*]+/, '').trim())
      .filter((l) => l.length >= 3);

    const parsed = [];
    const timeRegex = /\b(\d{1,2})[:.](\d{2})\s*(AM|PM|am|pm)?(?:\s*[-–to]+\s*(\d{1,2})[:.](\d{2})\s*(AM|PM|am|pm)?)?/;

    lines.forEach((line, idx) => {
      const m = line.match(timeRegex);
      let startTime = `${String(Math.min(21, 8 + idx)).padStart(2, '0')}:00`;
      let endTime = `${String(Math.min(22, 9 + idx)).padStart(2, '0')}:00`;
      let title = line;

      if (m) {
        startTime = to24h(m[1], m[2], m[3]);
        if (m[4] && m[5]) {
          endTime = to24h(m[4], m[5], m[6] || m[3]);
        } else {
          const sm = FF.Utils.parseTimeToMins(startTime) + 60;
          endTime = `${String(Math.min(23, Math.floor(sm / 60))).padStart(2, '0')}:${String(sm % 60).padStart(2, '0')}`;
        }
        title = line.replace(m[0], '').replace(/^[\s\-–:|]+|[\s\-–:|]+$/g, '').trim();
      }
      if (title.length >= 2) {
        parsed.push({ title: title.slice(0, 72), startTime, endTime, selected: true });
      }
    });
    return parsed.slice(0, 15);
  }

  function loadTesseractScript() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './assets/ocr/tesseract.min.js';
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error('Tesseract bundle not found in ./assets/ocr/'));
      document.head.appendChild(s);
    });
  }

  function openOcrScannerModal(defaultDate = FF.Utils.todayStr()) {
    let parsedTasks = [];

    FF.Utils.openModal({
      title: 'Offline OCR Schedule Scanner',
      bodyHtml: `
        <div class="stack-sm">
          <p class="tiny-note" style="margin:0;">Scan a printed/handwritten timetable photo offline (Tesseract.js) or paste text lines to import tasks into ${esc(FF.Utils.formatDateDisplay(defaultDate))}.</p>
          <label class="btn btn-primary btn-sm" style="cursor:pointer;" for="ocr-file-inp">
            ${FF.Icons.camera} Scan Timetable Photo
            <input type="file" id="ocr-file-inp" accept="image/*" class="hidden">
          </label>
          <div id="ocr-status" class="tiny-note"></div>
          <textarea id="ocr-raw-text" class="input-field" placeholder="Or paste schedule lines here (e.g., 09:00 - 10:30 Electrostatics)..."></textarea>
          <button type="button" class="btn btn-ghost btn-sm" id="ocr-parse-btn">Parse Lines into Tasks</button>
          <div id="ocr-preview" class="stack-sm"></div>
        </div>`,
      footerHtml: '<button type="button" class="btn btn-primary btn-sm hidden" id="ocr-import-btn">Import Selected Tasks</button>',
      onOpen: (body, footer) => {
        const statusEl = body.querySelector('#ocr-status');
        const rawEl = body.querySelector('#ocr-raw-text');
        const previewEl = body.querySelector('#ocr-preview');
        const importBtn = footer.querySelector('#ocr-import-btn');

        const drawParsed = () => {
          if (!parsedTasks.length) {
            previewEl.innerHTML = '<p class="tiny-note">No tasks detected yet.</p>';
            importBtn.classList.add('hidden');
            return;
          }
          importBtn.classList.remove('hidden');
          previewEl.innerHTML = parsedTasks.map((t, i) => `
            <label class="glass-subcard flex-between" style="cursor:pointer;padding:0.5rem 0.7rem;">
              <div style="min-width:0;flex:1;">
                <strong style="font-size:0.84rem;">${esc(t.title)}</strong>
                <div class="tiny-note tabular-nums">${esc(FF.Utils.formatTime12h(t.startTime))} – ${esc(FF.Utils.formatTime12h(t.endTime))}</div>
              </div>
              <input type="checkbox" data-ocr-i="${i}" ${t.selected ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent-primary);">
            </label>`).join('');
          previewEl.querySelectorAll('[data-ocr-i]').forEach((chk) => {
            chk.onchange = () => { parsedTasks[Number(chk.dataset.ocrI)].selected = chk.checked; };
          });
        };

        body.querySelector('#ocr-parse-btn').onclick = () => {
          parsedTasks = parseOcrTextToTasks(rawEl.value);
          statusEl.textContent = `Detected ${parsedTasks.length} schedule line(s).`;
          drawParsed();
        };

        body.querySelector('#ocr-file-inp').onchange = async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          statusEl.textContent = 'Loading offline Tesseract OCR engine...';
          let worker = null;
          try {
            const Tesseract = await loadTesseractScript();
            const base = new URL('./assets/ocr/', window.location.href).href;
            worker = await Tesseract.createWorker('eng', 1, {
              workerPath: `${base}worker.min.js`,
              corePath: base,
              langPath: `${base}tessdata/`,
              gzip: true
            });
            statusEl.textContent = 'Reading text from image...';
            const result = await worker.recognize(file);
            const text = result?.data?.text || '';
            rawEl.value = text;
            parsedTasks = parseOcrTextToTasks(text);
            statusEl.textContent = `OCR finished — ${parsedTasks.length} task(s) detected.`;
            drawParsed();
          } catch (err) {
            statusEl.textContent = `Offline OCR runs inside the bundled APK (${err?.message || 'engine unavailable'}). Paste lines above instead.`;
          } finally {
            try { await worker?.terminate?.(); } catch (_) {}
          }
        };

        importBtn.onclick = () => {
          const chosen = parsedTasks.filter((t) => t.selected);
          if (!chosen.length) return;
          FF.Storage.updateState((s) => {
            s.timetable = s.timetable || { tasks: [] };
            chosen.forEach((c) => {
              s.timetable.tasks.unshift({
                id: FF.Utils.uid('task'),
                title: c.title,
                startTime: c.startTime,
                endTime: c.endTime,
                category: 'Study',
                priority: 'medium',
                type: 'fixed',
                date: defaultDate,
                completedDates: {}
              });
            });
            s.timetable.selectedDate = defaultDate;
          });
          FF.Storage.addXP(chosen.length * 10);
          FF.Notifications?.syncAllReminders?.();
          window.dispatchEvent(new CustomEvent('nexora:data-updated'));
          FF.Utils.closeModal();
          FF.Utils.showToast(`Imported ${chosen.length} tasks!`);
          render();
        };
      }
    });
  }

  function render() {
    const root = document.getElementById('view-timetable');
    if (!root) return;

    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const activeDate = st.timetable?.selectedDate || today;
    const tasks = getTasksForDate(activeDate);
    const meta = T()?.getMeta?.() || {};

    const filtered = tasks.filter((t) => {
      const done = Boolean(t.completedDates?.[activeDate]);
      if (selectedFilter === 'remaining') return !done;
      if (selectedFilter === 'completed') return done;
      return true;
    });

    const completedCount = tasks.filter((t) => t.completedDates?.[activeDate]).length;
    const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

    root.innerHTML = `
      <div class="section-header">
        <div class="section-title-row">
          <h2 class="section-title">Timetable</h2>
          <div class="section-theme-stripe"></div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="tt-ocr-btn">${FF.Icons.camera} Scan OCR</button>
          <button type="button" class="btn btn-primary btn-sm" id="tt-add-task-btn">+ Task</button>
        </div>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.85rem;">
        <div class="flex-between">
          <button type="button" class="icon-btn" id="tt-prev-day" aria-label="Previous day">${FF.Icons.chevronLeft}</button>
          <div style="text-align:center;">
            <div style="font-weight:700;font-size:0.98rem;">${esc(FF.Utils.formatDateDisplay(activeDate))}</div>
            <div class="tiny-note tabular-nums">${completedCount}/${tasks.length} completed (${pct}%)</div>
          </div>
          <button type="button" class="icon-btn" id="tt-next-day" aria-label="Next day">${FF.Icons.chevronRight}</button>
        </div>
        ${T()?.renderBar?.(pct) || ''}
      </div>

      <div class="segmented-pill-row">
        <button type="button" class="segmented-pill-item ${selectedFilter === 'all' ? 'active' : ''}" data-tt-flt="all">All (${tasks.length})</button>
        <button type="button" class="segmented-pill-item ${selectedFilter === 'remaining' ? 'active' : ''}" data-tt-flt="remaining">Open (${tasks.length - completedCount})</button>
        <button type="button" class="segmented-pill-item ${selectedFilter === 'completed' ? 'active' : ''}" data-tt-flt="completed">Done (${completedCount})</button>
      </div>

      <div class="tt-timeline">
        ${filtered.map((t) => {
          const isDone = Boolean(t.completedDates?.[activeDate]);
          const prioColor = t.priority === 'high' ? '#EF4444' : t.priority === 'low' ? '#55A88B' : 'var(--accent-primary)';
          return `
            <div class="task-item ${isDone ? 'completed' : ''}" style="border-left-color:${prioColor};">
              <button type="button" class="tt-check-circle ${isDone ? 'checked' : ''}" data-tt-check="${esc(t.id)}" aria-label="Toggle task">
                ${isDone ? FF.Icons.check : ''}
              </button>
              <div style="flex:1;min-width:0;">
                <div class="task-title-text" style="font-weight:700;font-size:0.9rem;">${esc(t.title)}</div>
                <div style="display:flex;gap:0.45rem;margin-top:0.18rem;align-items:center;flex-wrap:wrap;">
                  <span class="tiny-note tabular-nums">${esc(FF.Utils.formatTime12h(t.startTime))} – ${esc(FF.Utils.formatTime12h(t.endTime))}</span>
                  <span class="badge-pill" style="font-size:0.58rem;padding:0.12rem 0.45rem;">${esc(t.category || 'Task')}</span>
                </div>
              </div>
              <button type="button" class="icon-btn" style="border:none;background:transparent;min-width:32px;height:32px;" data-tt-edit="${esc(t.id)}" aria-label="Edit task">
                ${FF.Icons.chevronRight}
              </button>
            </div>`;
        }).join('')}
        ${!filtered.length ? `<div class="glass-card card-pad" style="text-align:center;"><p class="tiny-note">${esc(meta.emptyTitle || 'No scheduled tasks for this date.')}</p></div>` : ''}
      </div>`;

    root.querySelector('#tt-add-task-btn').onclick = () => openTaskModal(null, activeDate);
    root.querySelector('#tt-ocr-btn').onclick = () => openOcrScannerModal(activeDate);

    root.querySelector('#tt-prev-day').onclick = () => {
      FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(activeDate, -1); });
      FF.Utils.haptic?.(6);
      render();
    };
    root.querySelector('#tt-next-day').onclick = () => {
      FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(activeDate, 1); });
      FF.Utils.haptic?.(6);
      render();
    };

    root.querySelectorAll('[data-tt-flt]').forEach((btn) => {
      btn.onclick = () => { selectedFilter = btn.dataset.ttFlt; render(); };
    });

    root.querySelectorAll('[data-tt-check]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        FF.Utils.haptic?.(10);
        toggleTaskComplete(btn.dataset.ttCheck, activeDate);
        render();
      };
    });

    root.querySelectorAll('[data-tt-edit]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const task = tasks.find((x) => x.id === btn.dataset.ttEdit);
        if (task) openTaskModal(task, activeDate);
      };
    });
  }

  FF.Timetable = {
    render,
    getTasksForDate,
    toggleTaskComplete,
    openTaskModal,
    openTimeSelectorModal,
    openOcrScannerModal
  };
})();
