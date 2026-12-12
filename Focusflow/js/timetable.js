
(function () {
  const FF = (window.FF = window.FF || {});

  const CATEGORIES = {
    Study: '#8E9B80',
    Coaching: '#C5A46D',
    Fitness: '#6F8E7B',
    Work: '#76685A',
    Personal: '#B68D65',
    Break: '#B7C5AA',
    Other: '#9C8F82'
  };

  let tpResolve = null;
  let tpHour = 9;
  let tpMinute = 0;

  function initTimePickerDom() {
    const hWheel = document.getElementById('wheel-hours');
    const mWheel = document.getElementById('wheel-minutes');
    const presetsEl = document.getElementById('timepicker-presets');
    if (!hWheel || !mWheel) return;

    hWheel.innerHTML = Array.from({ length: 24 }, (_, h) =>
      `<div class="wheel-item tabular" data-val="${h}">${String(h).padStart(2, '0')}</div>`
    ).join('');

    mWheel.innerHTML = Array.from({ length: 60 }, (_, m) =>
      `<div class="wheel-item tabular" data-val="${m}">${String(m).padStart(2, '0')}</div>`
    ).join('');

    const presets = ['06:00', '08:00', '09:00', '14:00', '17:00', '20:00'];
    if (presetsEl) {
      presetsEl.innerHTML = presets.map((p) =>
        `<button type="button" class="chip-btn tabular" data-tp-preset="${p}">${p}</button>`
      ).join('');
      presetsEl.querySelectorAll('[data-tp-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          const [h, m] = b.dataset.tpPreset.split(':').map(Number);
          setTimePickerValues(h, m);
        });
      });
    }

    function bindWheel(wheelEl, isHour) {
      let scrollTimer = null;
      wheelEl.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const idx = Math.round(wheelEl.scrollTop / 36);
          const max = isHour ? 23 : 59;
          const clamped = Math.max(0, Math.min(max, idx));
          if (isHour) tpHour = clamped;
          else tpMinute = clamped;
          updateTimePickerReadout();
        }, 55);
      });

      wheelEl.querySelectorAll('.wheel-item').forEach((item) => {
        item.addEventListener('click', () => {
          const v = Number(item.dataset.val);
          if (isHour) tpHour = v;
          else tpMinute = v;
          wheelEl.scrollTo({ top: v * 36, behavior: 'smooth' });
          updateTimePickerReadout();
        });
      });
    }

    bindWheel(hWheel, true);
    bindWheel(mWheel, false);

    document.getElementById('timepicker-close-btn')?.addEventListener('click', closeTimePicker);
    document.getElementById('timepicker-cancel-btn')?.addEventListener('click', closeTimePicker);
    document.getElementById('timepicker-confirm-btn')?.addEventListener('click', () => {
      const val = `${String(tpHour).padStart(2, '0')}:${String(tpMinute).padStart(2, '0')}`;
      const cb = tpResolve;
      closeTimePicker();
      FF.Utils.haptic?.(8);
      if (typeof cb === 'function') cb(val);
    });
  }

  function updateTimePickerReadout() {
    const readout = document.getElementById('timepicker-readout');
    if (readout) readout.textContent = `${String(tpHour).padStart(2, '0')}:${String(tpMinute).padStart(2, '0')}`;
    document.querySelectorAll('#wheel-hours .wheel-item').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.val) === tpHour);
    });
    document.querySelectorAll('#wheel-minutes .wheel-item').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.val) === tpMinute);
    });
  }

  function setTimePickerValues(h, m) {
    tpHour = Math.max(0, Math.min(23, Number(h) || 0));
    tpMinute = Math.max(0, Math.min(59, Number(m) || 0));
    const hWheel = document.getElementById('wheel-hours');
    const mWheel = document.getElementById('wheel-minutes');
    if (hWheel) hWheel.scrollTop = tpHour * 36;
    if (mWheel) mWheel.scrollTop = tpMinute * 36;
    updateTimePickerReadout();
  }

  function openTimePicker(initialTime = '09:00', onSelect = null) {
    const backdrop = document.getElementById('timepicker-backdrop');
    if (!backdrop) return;
    const [h, m] = (initialTime || '09:00').split(':').map(Number);
    tpResolve = onSelect;
    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => setTimePickerValues(h, m));
  }

  function closeTimePicker() {
    document.getElementById('timepicker-backdrop')?.classList.add('hidden');
    tpResolve = null;
  }

  FF.TimePicker = { init: initTimePickerDom, open: openTimePicker, close: closeTimePicker };

  function to24h(hStr, mStr, ampm) {
    let h = Number(hStr);
    const m = Number(mStr || 0);
    if (ampm) {
      const ap = ampm.toLowerCase();
      if (ap === 'pm' && h < 12) h += 12;
      if (ap === 'am' && h === 12) h = 0;
    }
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  // Smart Natural-Text Parser (#21): "Physics 4pm to 5:30pm" or "Coaching 6pm 90m"
  function parseNaturalTaskInput(text) {
    const raw = String(text || '').trim();
    if (!raw) return null;
    const res = {};

    const rangeMatch = raw.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
    if (rangeMatch) {
      const sAp = rangeMatch[3] || rangeMatch[6] || '';
      const eAp = rangeMatch[6] || rangeMatch[3] || '';
      const st = to24h(rangeMatch[1], rangeMatch[2], sAp);
      const en = to24h(rangeMatch[4], rangeMatch[5], eAp);
      if (st && en && FF.Utils.parseTimeToMins(en) > FF.Utils.parseTimeToMins(st)) {
        res.startTime = st;
        res.endTime = en;
      }
    } else {
      const singleMatch = raw.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
      const durMatch = raw.match(/\b(\d{2,3})\s*(?:m|min|mins|minutes)\b/i);
      const hrMatch = raw.match(/\b(\d(?:\.\d)?)\s*(?:h|hr|hrs|hour|hours)\b/i);
      if (singleMatch) {
        const st = to24h(singleMatch[1], singleMatch[2], singleMatch[3]);
        if (st) {
          res.startTime = st;
          const dur = durMatch ? Number(durMatch[1]) : hrMatch ? Math.round(Number(hrMatch[1]) * 60) : 60;
          res.endTime = FF.Utils.minsToTime(FF.Utils.parseTimeToMins(st) + Math.max(15, dur));
        }
      }
    }

    const low = raw.toLowerCase();
    if (low.includes('coach')) { res.category = 'Coaching'; res.isCoaching = true; }
    else if (low.includes('gym') || low.includes('workout') || low.includes('run') || low.includes('fitness')) res.category = 'Fitness';
    else if (low.includes('study') || low.includes('physics') || low.includes('math') || low.includes('chem') || low.includes('revision') || low.includes('read')) res.category = 'Study';
    else if (low.includes('break') || low.includes('rest')) res.category = 'Break';

    return (res.startTime || res.category) ? res : null;
  }

  function taskOccursOnDate(task, dateStr) {
    if (!task) return false;
    if (task.type === 'unscheduled') return !task.completedDates || Object.keys(task.completedDates).length === 0 || Boolean(task.completedDates[dateStr]);
    if (task.type === 'deadline') return (task.deadlineDate || task.date) === dateStr;
    if (dateStr < task.date) return false;
    const rec = task.recurrence || 'none';
    if (rec === 'none') return task.date === dateStr;
    if (rec === 'daily') return true;
    const [y1, m1, d1] = task.date.split('-').map(Number);
    const [y2, m2, d2] = dateStr.split('-').map(Number);
    const dt1 = new Date(y1, m1 - 1, d1);
    const dt2 = new Date(y2, m2 - 1, d2);
    const diffDays = Math.round((dt2 - dt1) / 86400000);
    if (rec === 'weekly') return dt1.getDay() === dt2.getDay();
    if (rec === 'selectedDays') return (task.selectedDays || []).includes(dt2.getDay());
    if (rec === 'customInterval') {
      const step = Math.max(1, Number(task.customIntervalDays || 2));
      return diffDays % step === 0;
    }
    return false;
  }

  function getTasksForDate(dateStr) {
    const st = FF.Storage.getState();
    return (st.timetable.tasks || [])
      .filter((t) => taskOccursOnDate(t, dateStr))
      .sort((a, b) => {
        if (a.type === 'fixed' && b.type === 'fixed') {
          return FF.Utils.parseTimeToMins(a.startTime) - FF.Utils.parseTimeToMins(b.startTime);
        }
        if (a.type === 'fixed') return -1;
        if (b.type === 'fixed') return 1;
        return 0;
      });
  }

  function detectConflicts(candidateTask, ignoreId = null) {
    if (candidateTask.type !== 'fixed') return [];
    const cStart = FF.Utils.parseTimeToMins(candidateTask.startTime);
    const cEnd = FF.Utils.parseTimeToMins(candidateTask.endTime);
    const sameDayTasks = getTasksForDate(candidateTask.date).filter(
      (t) => t.type === 'fixed' && t.id !== ignoreId
    );
    return sameDayTasks.filter((t) => {
      const tStart = FF.Utils.parseTimeToMins(t.startTime);
      const tEnd = FF.Utils.parseTimeToMins(t.endTime);
      return cStart < tEnd && cEnd > tStart;
    });
  }

  function findNextFreeSlot(dateStr, durationMins, afterMins = 360) {
    const fixed = getTasksForDate(dateStr).filter((t) => t.type === 'fixed');
    let cursor = afterMins;
    for (const t of fixed) {
      const s = FF.Utils.parseTimeToMins(t.startTime);
      const e = FF.Utils.parseTimeToMins(t.endTime);
      if (cursor + durationMins <= s) {
        return { startTime: FF.Utils.minsToTime(cursor), endTime: FF.Utils.minsToTime(cursor + durationMins) };
      }
      if (e > cursor) cursor = e;
    }
    if (cursor + durationMins <= 1435) {
      return { startTime: FF.Utils.minsToTime(cursor), endTime: FF.Utils.minsToTime(cursor + durationMins) };
    }
    return null;
  }

  function getSuggestedBreaksForDate(dateStr) {
    const st = FF.Storage.getState();
    const dismissed = st.timetable.dismissedBreaks || [];
    const fixed = getTasksForDate(dateStr).filter((t) => t.type === 'fixed' && t.category !== 'Break');
    const suggestions = [];

    for (let i = 0; i < fixed.length; i++) {
      const t = fixed[i];
      const dur = FF.Utils.parseTimeToMins(t.endTime) - FF.Utils.parseTimeToMins(t.startTime);
      const next = fixed[i + 1];
      if (next) {
        const gap = FF.Utils.parseTimeToMins(next.startTime) - FF.Utils.parseTimeToMins(t.endTime);
        if (dur >= 90 && gap >= 0 && gap < 10) {
          const key = `${dateStr}_${t.id}`;
          if (!dismissed.includes(key)) {
            suggestions.push({
              key,
              title: 'Recovery Break',
              startTime: t.endTime,
              endTime: FF.Utils.minsToTime(FF.Utils.parseTimeToMins(t.endTime) + 15),
              reason: `After "${t.title}" (${dur}m) before "${next.title}"`
            });
          }
        }
      }
    }
    return suggestions;
  }

  function scheduleNativeTaskAlarm(task) {
    if (!FF.Native?.isNativeAndroid() || task.type !== 'fixed' || !Number(task.reminderMinutes)) return;
    const today = FF.Utils.todayStr();
    if (task.date !== today && task.recurrence === 'none') return;
    const [y, m, d] = (task.date === today ? today : today).split('-').map(Number);
    const [hh, mm] = task.startTime.split(':').map(Number);
    const triggerMs = new Date(y, m - 1, d, hh, mm, 0).getTime() - Number(task.reminderMinutes) * 60000;
    if (triggerMs > Date.now()) {
      const numId = Math.abs(task.id.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)) % 90000;
      FF.Native.scheduleNativeNotification({
        id: numId + 1000,
        title: `Upcoming: ${task.title}`,
        body: `Starts at ${task.startTime}`,
        triggerAtMs: triggerMs,
        taskId: task.id,
        category: 'timetable'
      });
    }
  }

  function toggleTaskComplete(taskId, dateStr) {
    let becameDone = false;
    FF.Storage.updateState((st) => {
      const task = st.timetable.tasks.find((t) => t.id === taskId);
      if (!task) return;
      task.completedDates = task.completedDates || {};
      if (task.completedDates[dateStr]) {
        delete task.completedDates[dateStr];
        becameDone = false;
      } else {
        task.completedDates[dateStr] = true;
        becameDone = true;
      }
    });
    FF.Utils.haptic?.(10);
    FF.Utils.showToast(becameDone ? 'Task completed.' : 'Task marked incomplete.', 1800);
  }

  function deleteTask(taskId) {
    const st = FF.Storage.getState();
    const index = st.timetable.tasks.findIndex((t) => t.id === taskId);
    if (index < 0) return;
    const backup = JSON.parse(JSON.stringify(st.timetable.tasks[index]));

    FF.Storage.updateState((s) => {
      s.timetable.tasks = s.timetable.tasks.filter((t) => t.id !== taskId);
    });
    FF.Utils.haptic?.(12);
    FF.Navigation.refreshActiveView();

    FF.Utils.showUndoToast(`Deleted "${backup.title}"`, () => {
      FF.Storage.updateState((s) => {
        s.timetable.tasks.splice(Math.min(index, s.timetable.tasks.length), 0, backup);
      });
      FF.Navigation.refreshActiveView();
    });
  }

  function openTaskModal(existingTask = null, defaultDate = null) {
    const st = FF.Storage.getState();
    const selDate = defaultDate || st.timetable.selectedDate || FF.Utils.todayStr();
    const t = existingTask || {
      id: null,
      title: '',
      type: 'fixed',
      date: selDate,
      startTime: '09:00',
      endTime: '10:00',
      category: 'Study',
      color: CATEGORIES.Study,
      notes: '',
      priority: 'medium',
      deadlineDate: selDate,
      recurrence: 'none',
      selectedDays: [1, 3, 5],
      customIntervalDays: 2,
      isCoaching: false,
      reminderMinutes: 10
    };

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    FF.Utils.openModal({
      title: existingTask && existingTask.id ? 'Edit Task' : 'New Timetable Task',
      bodyHtml: `
        <form id="tt-task-form" class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="tt-title">Task Title (try: "Physics 4pm to 5:30pm") *</label>
            <input id="tt-title" class="input-field" value="${FF.Utils.escapeHtml(t.title)}" placeholder="e.g., Physics revision 4pm to 5:30pm" required>
            <div id="tt-smart-hint" class="tiny-note hidden" style="color:var(--gold);font-weight:600;"></div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tt-type">Schedule Type</label>
              <select id="tt-type" class="input-field">
                <option value="fixed" ${t.type === 'fixed' ? 'selected' : ''}>Fixed-Time Task</option>
                <option value="deadline" ${t.type === 'deadline' ? 'selected' : ''}>Deadline-Based Task</option>
                <option value="unscheduled" ${t.type === 'unscheduled' ? 'selected' : ''}>Unscheduled Task</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-category">Category</label>
              <select id="tt-category" class="input-field">
                ${Object.keys(CATEGORIES).map((c) => `<option value="${c}" ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-row" id="tt-date-row">
            <div class="form-group">
              <label class="form-label" for="tt-date">Date</label>
              <input type="date" id="tt-date" class="input-field" value="${FF.Utils.escapeHtml(t.date || selDate)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-priority">Priority</label>
              <select id="tt-priority" class="input-field">
                <option value="high" ${t.priority === 'high' ? 'selected' : ''}>High</option>
                <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="low" ${t.priority === 'low' ? 'selected' : ''}>Low</option>
              </select>
            </div>
          </div>

          <div id="tt-fixed-fields" class="${t.type === 'fixed' ? '' : 'hidden'}">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Start Time</label>
                <button type="button" id="tt-start-btn" class="btn btn-ghost btn-block tabular">${FF.Utils.escapeHtml(t.startTime || '09:00')}</button>
              </div>
              <div class="form-group">
                <label class="form-label">End Time</label>
                <button type="button" id="tt-end-btn" class="btn btn-ghost btn-block tabular">${FF.Utils.escapeHtml(t.endTime || '10:00')}</button>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="tt-recurrence">Recurrence</label>
                <select id="tt-recurrence" class="input-field">
                  <option value="none" ${t.recurrence === 'none' ? 'selected' : ''}>One-time</option>
                  <option value="daily" ${t.recurrence === 'daily' ? 'selected' : ''}>Daily</option>
                  <option value="weekly" ${t.recurrence === 'weekly' ? 'selected' : ''}>Weekly</option>
                  <option value="selectedDays" ${t.recurrence === 'selectedDays' ? 'selected' : ''}>Selected Days</option>
                  <option value="customInterval" ${t.recurrence === 'customInterval' ? 'selected' : ''}>Every N Days</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="tt-reminder">Reminder Before</label>
                <select id="tt-reminder" class="input-field">
                  <option value="0" ${Number(t.reminderMinutes) === 0 ? 'selected' : ''}>None</option>
                  <option value="5" ${Number(t.reminderMinutes) === 5 ? 'selected' : ''}>5 minutes</option>
                  <option value="10" ${Number(t.reminderMinutes) === 10 ? 'selected' : ''}>10 minutes</option>
                  <option value="15" ${Number(t.reminderMinutes) === 15 ? 'selected' : ''}>15 minutes</option>
                  <option value="30" ${Number(t.reminderMinutes) === 30 ? 'selected' : ''}>30 minutes</option>
                </select>
              </div>
            </div>
            <div id="tt-days-picker" class="form-group ${t.recurrence === 'selectedDays' ? '' : 'hidden'}">
              <span class="form-label">Repeat on Days</span>
              <div class="chip-group">
                ${days.map((d, idx) => `<button type="button" class="chip-btn ${(t.selectedDays || []).includes(idx) ? 'active' : ''}" data-day-idx="${idx}">${d}</button>`).join('')}
              </div>
            </div>
            <div id="tt-interval-picker" class="form-group ${t.recurrence === 'customInterval' ? '' : 'hidden'}">
              <label class="form-label" for="tt-interval-days">Repeat Every (Days)</label>
              <input type="number" min="2" max="60" id="tt-interval-days" class="input-field" value="${Number(t.customIntervalDays || 2)}">
            </div>
            <label class="switch-row">
              <span>Mark as Coaching Entry</span>
              <span class="switch">
                <input type="checkbox" id="tt-coaching" ${t.isCoaching ? 'checked' : ''}>
                <span class="switch-slider"></span>
              </span>
            </label>
          </div>

          <div id="tt-deadline-fields" class="form-group ${t.type === 'deadline' ? '' : 'hidden'}">
            <label class="form-label" for="tt-deadline-date">Deadline Date</label>
            <input type="date" id="tt-deadline-date" class="input-field" value="${FF.Utils.escapeHtml(t.deadlineDate || selDate)}">
          </div>

          <div class="form-group">
            <label class="form-label" for="tt-notes">Notes</label>
            <textarea id="tt-notes" class="input-field" placeholder="Optional details">${FF.Utils.escapeHtml(t.notes || '')}</textarea>
          </div>
          <p id="tt-form-error" class="error-text hidden"></p>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="tt-cancel-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="tt-save-btn">${existingTask && existingTask.id ? 'Save Changes' : 'Add Task'}</button>
      `,
      onOpen: (body, footer) => {
        let startTime = t.startTime || '09:00';
        let endTime = t.endTime || '10:00';
        let selectedDays = [...(t.selectedDays || [1, 3, 5])];
        let manualTimeTouched = Boolean(existingTask);

        const titleInp = body.querySelector('#tt-title');
        const smartHint = body.querySelector('#tt-smart-hint');
        const typeSel = body.querySelector('#tt-type');
        const catSel = body.querySelector('#tt-category');
        const coachChk = body.querySelector('#tt-coaching');
        const recSel = body.querySelector('#tt-recurrence');
        const fixedBox = body.querySelector('#tt-fixed-fields');
        const deadlineBox = body.querySelector('#tt-deadline-fields');
        const daysBox = body.querySelector('#tt-days-picker');
        const intervalBox = body.querySelector('#tt-interval-picker');
        const startBtn = body.querySelector('#tt-start-btn');
        const endBtn = body.querySelector('#tt-end-btn');
        const errEl = body.querySelector('#tt-form-error');

        titleInp.addEventListener('input', () => {
          const parsed = parseNaturalTaskInput(titleInp.value);
          if (!parsed) { smartHint.classList.add('hidden'); return; }
          const parts = [];
          if (!manualTimeTouched && parsed.startTime && parsed.endTime) {
            startTime = parsed.startTime;
            endTime = parsed.endTime;
            startBtn.textContent = startTime;
            endBtn.textContent = endTime;
            parts.push(`${startTime}–${endTime}`);
          }
          if (parsed.category) {
            catSel.value = parsed.category;
            catSel.dispatchEvent(new Event('change'));
            parts.push(parsed.category);
          }
          if (parsed.isCoaching) coachChk.checked = true;
          if (parts.length) {
            smartHint.textContent = `Auto-filled: ${parts.join(' • ')}`;
            smartHint.classList.remove('hidden');
          }
        });

        typeSel.addEventListener('change', () => {
          fixedBox.classList.toggle('hidden', typeSel.value !== 'fixed');
          deadlineBox.classList.toggle('hidden', typeSel.value !== 'deadline');
        });
        recSel.addEventListener('change', () => {
          daysBox.classList.toggle('hidden', recSel.value !== 'selectedDays');
          intervalBox.classList.toggle('hidden', recSel.value !== 'customInterval');
        });

        startBtn.addEventListener('click', () => {
          openTimePicker(startTime, (val) => {
            manualTimeTouched = true;
            startTime = val;
            startBtn.textContent = val;
            if (FF.Utils.parseTimeToMins(endTime) <= FF.Utils.parseTimeToMins(startTime)) {
              endTime = FF.Utils.minsToTime(FF.Utils.parseTimeToMins(startTime) + 60);
              endBtn.textContent = endTime;
            }
          });
        });

        endBtn.addEventListener('click', () => {
          openTimePicker(endTime, (val) => {
            manualTimeTouched = true;
            endTime = val;
            endBtn.textContent = val;
          });
        });

        body.querySelectorAll('[data-day-idx]').forEach((chip) => {
          chip.addEventListener('click', () => {
            const idx = Number(chip.dataset.dayIdx);
            if (selectedDays.includes(idx)) selectedDays = selectedDays.filter((x) => x !== idx);
            else selectedDays.push(idx);
            chip.classList.toggle('active');
          });
        });

        footer.querySelector('#tt-cancel-btn').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#tt-save-btn').addEventListener('click', () => {
          const title = titleInp.value.trim();
          if (!title) {
            errEl.textContent = 'Please enter a task title.';
            errEl.classList.remove('hidden');
            return;
          }
          const type = typeSel.value;
          if (type === 'fixed' && FF.Utils.parseTimeToMins(endTime) <= FF.Utils.parseTimeToMins(startTime)) {
            errEl.textContent = 'End time must be after start time.';
            errEl.classList.remove('hidden');
            return;
          }

          const category = catSel.value;
          const candidate = {
            id: existingTask && existingTask.id ? existingTask.id : FF.Utils.uid('task'),
            title,
            type,
            date: body.querySelector('#tt-date').value || selDate,
            startTime,
            endTime,
            duration: type === 'fixed' ? FF.Utils.parseTimeToMins(endTime) - FF.Utils.parseTimeToMins(startTime) : 30,
            category,
            color: CATEGORIES[category] || CATEGORIES.Other,
            notes: body.querySelector('#tt-notes').value.trim(),
            priority: body.querySelector('#tt-priority').value,
            deadlineDate: body.querySelector('#tt-deadline-date').value || selDate,
            recurrence: recSel.value,
            selectedDays,
            customIntervalDays: Number(body.querySelector('#tt-interval-days').value || 2),
            isCoaching: coachChk.checked,
            reminderMinutes: Number(body.querySelector('#tt-reminder').value || 0),
            completedDates: existingTask?.completedDates || {},
            missedDates: existingTask?.missedDates || {}
          };

          const isEdit = Boolean(existingTask && existingTask.id);
          const conflicts = detectConflicts(candidate, isEdit ? existingTask.id : null);
          if (conflicts.length > 0) {
            openConflictModal(candidate, conflicts, isEdit);
            return;
          }
          commitTask(candidate, isEdit);
        });
      }
    });
  }

  function commitTask(task, isEdit) {
    FF.Storage.updateState((st) => {
      if (isEdit) {
        const idx = st.timetable.tasks.findIndex((x) => x.id === task.id);
        if (idx >= 0) st.timetable.tasks[idx] = task;
        else st.timetable.tasks.push(task);
      } else {
        st.timetable.tasks.push(task);
      }
      st.timetable.selectedDate = task.date;
    });
    scheduleNativeTaskAlarm(task);
    FF.Utils.closeModal();
    FF.Utils.haptic?.(8);
    FF.Utils.showToast(isEdit ? 'Task updated.' : 'Task scheduled.');
    FF.Navigation.refreshActiveView();
  }

  function openConflictModal(candidate, conflicts, isEdit) {
    const dur = candidate.duration || 60;
    const nextSlot = findNextFreeSlot(candidate.date, dur, FF.Utils.parseTimeToMins(candidate.startTime));
    const firstConflictStart = FF.Utils.parseTimeToMins(conflicts[0].startTime);
    const candidateStart = FF.Utils.parseTimeToMins(candidate.startTime);
    const canShorten = firstConflictStart - candidateStart >= 15;

    FF.Utils.openModal({
      title: 'Schedule Conflict',
      bodyHtml: `
        <div class="stack-md">
          <div class="glass-subcard" style="border-left:4px solid var(--warning);">
            <strong>"${FF.Utils.escapeHtml(candidate.title)}" (${candidate.startTime}–${candidate.endTime}) overlaps with:</strong>
            <ul class="muted-text" style="margin:0.4rem 0 0;padding-left:1.1rem;">
              ${conflicts.map((c) => `<li>${FF.Utils.escapeHtml(c.title)} (${c.startTime}–${c.endTime})</li>`).join('')}
            </ul>
          </div>
          <div class="stack-sm">
            ${nextSlot ? `<button type="button" class="btn btn-primary btn-block" id="cf-shift-btn">Move to next free slot (${nextSlot.startTime}–${nextSlot.endTime})</button>` : ''}
            ${canShorten ? `<button type="button" class="btn btn-sage btn-block" id="cf-shorten-btn">Shorten before conflict (${candidate.startTime}–${conflicts[0].startTime})</button>` : ''}
            <button type="button" class="btn btn-ghost btn-block" id="cf-keep-btn">Keep Both (Overlap)</button>
            <button type="button" class="btn btn-ghost btn-block" id="cf-manual-btn">Edit Manually</button>
          </div>
        </div>
      `,
      onOpen: (body) => {
        body.querySelector('#cf-shift-btn')?.addEventListener('click', () => {
          candidate.startTime = nextSlot.startTime;
          candidate.endTime = nextSlot.endTime;
          commitTask(candidate, isEdit);
        });
        body.querySelector('#cf-shorten-btn')?.addEventListener('click', () => {
          candidate.endTime = conflicts[0].startTime;
          candidate.duration = firstConflictStart - candidateStart;
          commitTask(candidate, isEdit);
        });
        body.querySelector('#cf-keep-btn')?.addEventListener('click', () => commitTask(candidate, isEdit));
        body.querySelector('#cf-manual-btn')?.addEventListener('click', () => openTaskModal(candidate, candidate.date));
      }
    });
  }

  function renderTaskRow(task, dateStr, isCurrent = false) {
    const done = Boolean(task.completedDates?.[dateStr]);
    const missed = !done && Boolean(task.missedDates?.[dateStr]);
    const glowStyle = isCurrent ? 'box-shadow:0 0 0 1.5px var(--gold);' : '';
    return `
      <div class="task-item ${done ? 'completed' : ''}" data-swipe-task="${task.id}" style="border-left-color:${FF.Utils.escapeHtml(task.color || '#C5A46D')};${glowStyle}">
        <button type="button" class="check-circle ${done ? 'checked' : ''}" data-tt-toggle="${task.id}" aria-label="Toggle ${FF.Utils.escapeHtml(task.title)}">
          ${done ? '&#10003;' : ''}
        </button>
        <div style="flex:1;min-width:0;">
          <div class="flex-between">
            <strong class="task-title-text">${FF.Utils.escapeHtml(task.title)}</strong>
            <div class="flex-center">
              ${isCurrent ? '<span class="badge-pill badge-sage">Active Now</span>' : ''}
              ${task.isCoaching ? '<span class="badge-pill">Coaching</span>' : ''}
              ${missed ? '<span class="badge-pill badge-danger">Missed</span>' : ''}
              <span class="badge-pill">${FF.Utils.escapeHtml(task.category)}</span>
            </div>
          </div>
          <div class="tiny-note tabular">
            ${task.type === 'fixed' ? `${task.startTime} – ${task.endTime} (${task.duration || 60}m)` : task.type === 'deadline' ? `Deadline: ${task.deadlineDate}` : 'Flexible'}
            • ${FF.Utils.escapeHtml(task.priority)}
            ${task.recurrence && task.recurrence !== 'none' ? `• ${FF.Utils.escapeHtml(task.recurrence)}` : ''}
          </div>
          ${task.notes ? `<p class="muted-text" style="margin:0.3rem 0 0;font-size:0.84rem;">${FF.Utils.escapeHtml(task.notes)}</p>` : ''}
          <div class="flex-center" style="margin-top:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" data-tt-focus="${task.id}">Focus</button>
            ${missed ? `<button type="button" class="btn btn-sage btn-sm" data-tt-reschedule="${task.id}">Reschedule</button>` : ''}
            <button type="button" class="btn btn-ghost btn-sm" data-tt-edit="${task.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-tt-del="${task.id}">Delete</button>
          </div>
        </div>
      </div>
    `;
  }

  function computeTimetableStats(dateStr, daysCount = 7) {
    let planned = 0, completed = 0, missed = 0, plannedMins = 0, completedMins = 0;
    for (let i = 0; i < daysCount; i++) {
      const d = FF.Utils.addDays(dateStr, -i);
      const tasks = getTasksForDate(d).filter((t) => t.type !== 'unscheduled');
      tasks.forEach((t) => {
        planned++;
        const mins = Number(t.duration || 30);
        plannedMins += mins;
        if (t.completedDates?.[d]) { completed++; completedMins += mins; }
        else if (t.missedDates?.[d]) missed++;
      });
    }
    return { planned, completed, missed, plannedMins, completedMins, consistency: planned > 0 ? Math.round((completed / planned) * 100) : 0 };
  }

  function renderDailyTimeline(selDate, fixedAndDeadline, breakSuggestions) {
    const today = FF.Utils.todayStr();
    const isToday = selDate === today;
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const nowTimeStr = FF.Utils.minsToTime(nowMins);
    let nowInserted = false;
    const nodes = [];

    if (fixedAndDeadline.length === 0) {
      return `<div class="glass-card card-pad stack-sm" style="text-align:center;">
        <p class="muted-text">No tasks scheduled for ${FF.Utils.formatDateDisplay(selDate)}.</p>
        <div><button type="button" class="btn btn-primary btn-sm" id="tt-empty-add">+ Add First Task</button></div>
      </div>`;
    }

    const fixed = fixedAndDeadline.filter((t) => t.type === 'fixed');
    const deadlines = fixedAndDeadline.filter((t) => t.type !== 'fixed');

    fixed.forEach((task, idx) => {
      const sMins = FF.Utils.parseTimeToMins(task.startTime);
      const eMins = FF.Utils.parseTimeToMins(task.endTime);
      const isCurrent = isToday && nowMins >= sMins && nowMins < eMins;

      if (isToday && !nowInserted && nowMins < sMins) {
        nodes.push(`<div class="tt-now-line tabular">NOW • ${nowTimeStr}</div>`);
        nowInserted = true;
      }

      nodes.push(`<div class="tt-node">${renderTaskRow(task, selDate, isCurrent)}</div>`);

      if (isToday && !nowInserted && isCurrent) {
        nodes.push(`<div class="tt-now-line tabular">NOW • ${nowTimeStr}</div>`);
        nowInserted = true;
      }

      const next = fixed[idx + 1];
      if (next) {
        const nextStart = FF.Utils.parseTimeToMins(next.startTime);
        const gap = nextStart - eMins;
        if (gap >= 20) {
          nodes.push(`
            <button type="button" class="tt-gap-pill tabular" data-gap-start="${task.endTime}" data-gap-end="${next.startTime}">
              + ${gap}m Free Slot (${task.endTime}–${next.startTime})
            </button>
          `);
        }
      }
    });

    if (isToday && !nowInserted) {
      nodes.push(`<div class="tt-now-line tabular">NOW • ${nowTimeStr}</div>`);
    }

    deadlines.forEach((task) => {
      nodes.push(`<div class="tt-node">${renderTaskRow(task, selDate, false)}</div>`);
    });

    return `
      <div class="stack-md">
        ${breakSuggestions.map((b) => `
          <div class="glass-subcard flex-between" style="border-left:4px solid var(--sage);">
            <div><strong>Break Suggestion: ${b.startTime}–${b.endTime}</strong><div class="tiny-note">${FF.Utils.escapeHtml(b.reason)}</div></div>
            <div class="flex-center">
              <button type="button" class="btn btn-sage btn-sm" data-accept-break="${FF.Utils.escapeHtml(b.key)}" data-b-start="${b.startTime}" data-b-end="${b.endTime}">Add</button>
              <button type="button" class="btn btn-ghost btn-sm" data-reject-break="${FF.Utils.escapeHtml(b.key)}">Dismiss</button>
            </div>
          </div>
        `).join('')}
        <div class="tt-timeline">${nodes.join('')}</div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('view-timetable');
    if (!root) return;
    const st = FF.Storage.getState();
    const selDate = st.timetable.selectedDate || FF.Utils.todayStr();
    const view = st.timetable.activeView || 'daily';
    const dayTasks = getTasksForDate(selDate);
    const fixedAndDeadline = dayTasks.filter((t) => t.type !== 'unscheduled');
    const unscheduled = (st.timetable.tasks || []).filter((t) => t.type === 'unscheduled');
    const breakSuggestions = getSuggestedBreaksForDate(selDate);
    const statsWeek = computeTimetableStats(selDate, 7);

    let mainViewHtml = '';
    if (view === 'daily') {
      mainViewHtml = renderDailyTimeline(selDate, fixedAndDeadline, breakSuggestions);
    } else if (view === 'weekly') {
      const [y, m, d] = selDate.split('-').map(Number);
      const base = new Date(y, m - 1, d);
      const startOffset = -base.getDay();
      const weekDates = Array.from({ length: 7 }, (_, i) => FF.Utils.addDays(selDate, startOffset + i));
      mainViewHtml = `
        <div class="grid-2">
          ${weekDates.map((wd) => {
            const wTasks = getTasksForDate(wd).filter((t) => t.type !== 'unscheduled');
            return `
              <div class="glass-card card-pad">
                <div class="flex-between" style="margin-bottom:0.6rem;">
                  <strong>${FF.Utils.formatDateDisplay(wd)}</strong>
                  <button type="button" class="btn btn-ghost btn-sm" data-select-date="${wd}">Open</button>
                </div>
                ${wTasks.length === 0 ? '<p class="tiny-note">Open schedule</p>' : wTasks.map((t) => `
                  <div class="glass-subcard flex-between" style="margin-bottom:0.4rem;">
                    <span>${t.completedDates?.[wd] ? '&#10003; ' : ''}${FF.Utils.escapeHtml(t.title)}</span>
                    <span class="tiny-note tabular">${t.type === 'fixed' ? t.startTime : 'Due'}</span>
                  </div>
                `).join('')}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      const [y, m] = selDate.split('-').map(Number);
      const first = new Date(y, m - 1, 1);
      const daysInMonth = new Date(y, m, 0).getDate();
      const startBlank = first.getDay();
      const today = FF.Utils.todayStr();
      const cells = [];
      for (let i = 0; i < startBlank; i++) cells.push('<div></div>');
      for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dTasks = getTasksForDate(ds).filter((t) => t.type !== 'unscheduled');
        cells.push(`
          <button type="button" class="calendar-cell ${ds === selDate ? 'selected' : ''} ${ds === today ? 'today' : ''}" data-select-date="${ds}">
            <strong>${day}</strong>
            <div class="calendar-dots">
              ${dTasks.slice(0, 4).map((t) => `<span class="cal-dot" style="background:${FF.Utils.escapeHtml(t.color || '#C5A46D')};"></span>`).join('')}
            </div>
          </button>
        `);
      }
      mainViewHtml = `
        <div class="glass-card card-pad">
          <div class="calendar-grid" style="margin-bottom:0.4rem;text-align:center;font-weight:700;font-size:0.8rem;">
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>
          <div class="calendar-grid">${cells.join('')}</div>
        </div>
      `;
    }

    // Zero subtitle description under section title
    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Timetable</h2>
        <div class="flex-center" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="tt-copy-tomorrow">Copy to Tomorrow</button>
          <button type="button" class="btn btn-ghost btn-sm" id="tt-smart-suggest-btn">Smart Slot</button>
          <button type="button" class="btn btn-primary" id="tt-new-task-btn">+ New Task</button>
        </div>
      </div>

      <div class="glass-card card-pad" style="margin-bottom:0.85rem;">
        <div class="flex-between">
          <div class="chip-group">
            <button type="button" class="chip-btn ${view === 'daily' ? 'active' : ''}" data-tt-view="daily">Daily</button>
            <button type="button" class="chip-btn ${view === 'weekly' ? 'active' : ''}" data-tt-view="weekly">Weekly</button>
            <button type="button" class="chip-btn ${view === 'monthly' ? 'active' : ''}" data-tt-view="monthly">Monthly</button>
          </div>
          <div class="flex-center">
            <button type="button" class="btn btn-ghost btn-sm" id="tt-prev-day">&larr;</button>
            <input type="date" id="tt-jump-date" class="input-field" style="width:auto;" value="${selDate}">
            <button type="button" class="btn btn-ghost btn-sm" id="tt-next-day">&rarr;</button>
            <button type="button" class="btn btn-ghost btn-sm" id="tt-today-btn">Today</button>
          </div>
        </div>
      </div>

      <div class="grid-3" style="margin-bottom:0.85rem;">
        <div class="glass-card card-pad">
          <div class="tiny-note">7-Day Consistency</div>
          <div class="tabular" style="font-size:1.45rem;font-weight:700;">${statsWeek.consistency}%</div>
          <div class="tiny-note">${statsWeek.completed} done • ${statsWeek.missed} missed</div>
        </div>
        <div class="glass-card card-pad">
          <div class="tiny-note">Completed / Planned (7d)</div>
          <div class="tabular" style="font-size:1.45rem;font-weight:700;">${(statsWeek.completedMins / 60).toFixed(1)}h / ${(statsWeek.plannedMins / 60).toFixed(1)}h</div>
        </div>
        <div class="glass-card card-pad">
          <label class="form-label" for="tt-missed-rule">Missed Policy</label>
          <select id="tt-missed-rule" class="input-field">
            <option value="keep_missed" ${st.timetable.missedRule === 'keep_missed' ? 'selected' : ''}>Keep missed mark</option>
            <option value="suggest_reschedule" ${st.timetable.missedRule === 'suggest_reschedule' ? 'selected' : ''}>Preserve & suggest reschedule</option>
            <option value="auto_copy_next" ${st.timetable.missedRule === 'auto_copy_next' ? 'selected' : ''}>Preserve & copy forward</option>
          </select>
        </div>
      </div>

      ${mainViewHtml}

      <div class="glass-card card-pad" style="margin-top:0.85rem;">
        <div class="flex-between" style="margin-bottom:0.7rem;">
          <h3>Flexible Backlog (${unscheduled.length})</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="tt-add-unsched">+ Add Flexible</button>
        </div>
        <div class="stack-sm">
          ${unscheduled.length === 0 ? '<p class="muted-text">No unscheduled tasks.</p>' : unscheduled.map((t) => renderTaskRow(t, selDate)).join('')}
        </div>
      </div>
    `;

    root.querySelector('#tt-new-task-btn')?.addEventListener('click', () => openTaskModal(null, selDate));
    root.querySelector('#tt-empty-add')?.addEventListener('click', () => openTaskModal(null, selDate));
    root.querySelector('#tt-add-unsched')?.addEventListener('click', () => openTaskModal({ title: '', type: 'unscheduled', date: selDate, category: 'Personal', color: CATEGORIES.Personal, priority: 'medium', recurrence: 'none' }, selDate));

    root.querySelectorAll('[data-gap-start]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openTaskModal({
          title: '',
          type: 'fixed',
          date: selDate,
          startTime: btn.dataset.gapStart,
          endTime: btn.dataset.gapEnd,
          category: 'Study',
          color: CATEGORIES.Study,
          priority: 'medium',
          recurrence: 'none',
          reminderMinutes: 10
        }, selDate);
      });
    });

    root.querySelector('#tt-copy-tomorrow')?.addEventListener('click', () => {
      const tomorrow = FF.Utils.addDays(selDate, 1);
      const copyable = getTasksForDate(selDate).filter((t) => t.type !== 'unscheduled' && t.recurrence === 'none');
      if (copyable.length === 0) {
        FF.Utils.showToast('No one-time tasks to copy (recurring tasks repeat automatically).');
        return;
      }
      let added = 0;
      FF.Storage.updateState((s) => {
        copyable.forEach((src) => {
          const exists = s.timetable.tasks.some((x) => x.date === tomorrow && x.title === src.title && x.startTime === src.startTime);
          if (!exists) {
            s.timetable.tasks.push({
              ...JSON.parse(JSON.stringify(src)),
              id: FF.Utils.uid('task'),
              date: tomorrow,
              deadlineDate: tomorrow,
              completedDates: {},
              missedDates: {}
            });
            added++;
          }
        });
      });
      FF.Utils.showToast(added ? `Copied ${added} task(s) to ${FF.Utils.formatDateDisplay(tomorrow)}.` : 'Tasks already exist tomorrow.');
    });

    root.querySelectorAll('[data-tt-reschedule]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = FF.Storage.getState().timetable.tasks.find((x) => x.id === btn.dataset.ttReschedule);
        if (!src) return;
        const today = FF.Utils.todayStr();
        const slot = findNextFreeSlot(today, src.duration || 60, new Date().getHours() * 60 + 30) || { startTime: '18:00', endTime: '19:00' };
        openTaskModal({
          ...JSON.parse(JSON.stringify(src)),
          id: null,
          date: today,
          startTime: slot.startTime,
          endTime: slot.endTime,
          recurrence: 'none',
          completedDates: {},
          missedDates: {}
        }, today);
      });
    });

    root.querySelectorAll('[data-tt-view]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.timetable.activeView = btn.dataset.ttView; });
      render();
    }));

    root.querySelector('#tt-prev-day')?.addEventListener('click', () => { FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(selDate, -1); }); render(); });
    root.querySelector('#tt-next-day')?.addEventListener('click', () => { FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(selDate, 1); }); render(); });
    root.querySelector('#tt-today-btn')?.addEventListener('click', () => { FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.todayStr(); }); render(); });
    root.querySelector('#tt-jump-date')?.addEventListener('change', (e) => {
      if (!e.target.value) return;
      FF.Storage.updateState((s) => { s.timetable.selectedDate = e.target.value; });
      render();
    });
    root.querySelector('#tt-missed-rule')?.addEventListener('change', (e) => {
      FF.Storage.updateState((s) => { s.timetable.missedRule = e.target.value; });
      FF.Utils.showToast('Missed policy saved.');
    });

    root.querySelectorAll('[data-select-date]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.timetable.selectedDate = btn.dataset.selectDate; s.timetable.activeView = 'daily'; });
      render();
    }));

    root.querySelectorAll('[data-tt-toggle]').forEach((btn) => btn.addEventListener('click', () => {
      toggleTaskComplete(btn.dataset.ttToggle, selDate);
      FF.Navigation.refreshActiveView();
    }));

    // Swipe-right gesture to complete task
    root.querySelectorAll('[data-swipe-task]').forEach((row) => {
      let sx = 0, sy = 0;
      row.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      row.addEventListener('touchend', (e) => {
        const dx = (e.changedTouches?.[0]?.clientX || 0) - sx;
        const dy = Math.abs((e.changedTouches?.[0]?.clientY || 0) - sy);
        if (dx > 85 && dy < 45) {
          toggleTaskComplete(row.dataset.swipeTask, selDate);
          FF.Navigation.refreshActiveView();
        }
      }, { passive: true });
    });

    root.querySelectorAll('[data-tt-edit]').forEach((btn) => btn.addEventListener('click', () => {
      const task = FF.Storage.getState().timetable.tasks.find((x) => x.id === btn.dataset.ttEdit);
      if (task) openTaskModal(task, selDate);
    }));
    root.querySelectorAll('[data-tt-del]').forEach((btn) => btn.addEventListener('click', () => deleteTask(btn.dataset.ttDel)));
    root.querySelectorAll('[data-tt-focus]').forEach((btn) => btn.addEventListener('click', () => {
      const task = FF.Storage.getState().timetable.tasks.find((x) => x.id === btn.dataset.ttFocus);
      if (task && FF.Study?.startFromTask) { FF.Navigation.goTo('study'); FF.Study.startFromTask(task); }
    }));

    root.querySelectorAll('[data-accept-break]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.timetable.tasks.push({
          id: FF.Utils.uid('brk'), title: 'Recovery Break', type: 'fixed', date: selDate,
          startTime: btn.dataset.bStart, endTime: btn.dataset.bEnd, duration: 15,
          category: 'Break', color: CATEGORIES.Break, priority: 'low', recurrence: 'none',
          notes: 'Rest and hydrate', completedDates: {}, missedDates: {}
        });
        s.timetable.dismissedBreaks.push(btn.dataset.acceptBreak);
      });
      render();
    }));

    root.querySelectorAll('[data-reject-break]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.timetable.dismissedBreaks.push(btn.dataset.rejectBreak); });
      render();
    }));

    root.querySelector('#tt-smart-suggest-btn')?.addEventListener('click', () => {
      const slot = findNextFreeSlot(selDate, 60, 480);
      if (!slot) { FF.Utils.showToast('No 60-minute open gap left today.'); return; }
      openTaskModal({
        title: 'Focused Block', type: 'fixed', date: selDate,
        startTime: slot.startTime, endTime: slot.endTime,
        category: 'Study', color: CATEGORIES.Study, priority: 'medium', recurrence: 'none', reminderMinutes: 10
      }, selDate);
    });
  }

  function renderWidgetContent(widget) {
    const today = FF.Utils.todayStr();
    const tasks = getTasksForDate(today).filter((t) => t.type !== 'unscheduled');
    const cfg = widget.config || {};
    let filtered = cfg.filter === 'remaining'
      ? tasks.filter((t) => !t.completedDates?.[today])
      : cfg.filter === 'coaching'
        ? tasks.filter((t) => t.isCoaching)
        : tasks;

    if (cfg.hideCompleted) {
      filtered = filtered.filter((t) => !t.completedDates?.[today]);
    }

    const shown = filtered.slice(0, Number(cfg.maxItems || 5));
    if (shown.length === 0) return `<p class="muted-text">No tasks remaining today.</p>`;
    return `
      <div class="stack-sm">
        ${shown.map((t) => {
          const done = Boolean(t.completedDates?.[today]);
          return `
            <div class="glass-subcard flex-between" style="border-left:3px solid ${FF.Utils.escapeHtml(t.color || '#C5A46D')};">
              <div class="flex-center">
                <button type="button" class="check-circle ${done ? 'checked' : ''}" data-home-tt-toggle="${t.id}">${done ? '&#10003;' : ''}</button>
                <div>
                  <div style="font-weight:600;${done ? 'text-decoration:line-through;opacity:0.65;' : ''}">${FF.Utils.escapeHtml(t.title)}</div>
                  <div class="tiny-note tabular">${t.type === 'fixed' ? `${t.startTime}–${t.endTime}` : 'Deadline'}${cfg.showPriority ? ` • ${t.priority}` : ''}</div>
                  ${cfg.showNotes && t.notes ? `<div class="tiny-note">${FF.Utils.escapeHtml(t.notes)}</div>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  FF.Timetable = {
    CATEGORIES,
    render,
    openTaskModal,
    getTasksForDate,
    toggleTaskComplete,
    computeTimetableStats,
    renderWidgetContent
  };
})();
