(function () {
  const FF = (window.FF = window.FF || {});
  let selectedFilter = 'all';

  function getTasksForDate(dateStr) {
    const st = FF.Storage.getState();
    const tasks = st.timetable?.tasks || [];
    return tasks.filter((t) => (t.date || FF.Utils.todayStr()) === dateStr);
  }

  function toggleTaskComplete(taskId, dateStr) {
    FF.Storage.updateState((s) => {
      s.timetable = s.timetable || {};
      s.timetable.tasks = s.timetable.tasks || [];
      const task = s.timetable.tasks.find((t) => t.id === taskId);
      if (!task) return;
      task.completedDates = task.completedDates || {};
      if (task.completedDates[dateStr]) {
        delete task.completedDates[dateStr];
      } else {
        task.completedDates[dateStr] = true;
      }
    });
  }

  function openTimeSelectorModal(initialTime, onConfirm) {
    const backdrop = document.getElementById('timepicker-backdrop');
    const readout = document.getElementById('timepicker-readout');
    const presetsBox = document.getElementById('timepicker-presets');
    const hoursGrid = document.getElementById('timepicker-hours-grid');
    const minsGrid = document.getElementById('timepicker-mins-grid');
    const cancelBtn = document.getElementById('timepicker-cancel-btn');
    const confirmBtn = document.getElementById('timepicker-confirm-btn');
    const closeBtn = document.getElementById('timepicker-close-btn');

    if (!backdrop || !readout) return;

    let [curH, curM] = (initialTime || '09:00').split(':').map((x) => String(x || '00').padStart(2, '0'));

    function updateReadout() {
      readout.textContent = `${curH}:${curM}`;
      hoursGrid?.querySelectorAll('.time-pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.val === curH));
      minsGrid?.querySelectorAll('.time-pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.val === curM));
    }

    if (presetsBox) {
      const presets = ['08:00', '09:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '21:00'];
      presetsBox.innerHTML = presets.map((p) => `<button type="button" class="time-pill-btn" data-time-preset="${p}">${p}</button>`).join('');
      presetsBox.querySelectorAll('[data-time-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          const [h, m] = b.dataset.timePreset.split(':');
          curH = h;
          curM = m;
          updateReadout();
        });
      });
    }

    if (hoursGrid) {
      const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
      hoursGrid.innerHTML = hours.map((h) => `<button type="button" class="time-pill-btn ${h === curH ? 'active' : ''}" data-val="${h}">${h}</button>`).join('');
      hoursGrid.querySelectorAll('.time-pill-btn').forEach((b) => {
        b.addEventListener('click', () => {
          curH = b.dataset.val;
          updateReadout();
        });
      });
    }

    if (minsGrid) {
      const mins = ['00', '15', '30', '45'];
      minsGrid.innerHTML = mins.map((m) => `<button type="button" class="time-pill-btn ${m === curM ? 'active' : ''}" data-val="${m}">:${m}</button>`).join('');
      minsGrid.querySelectorAll('.time-pill-btn').forEach((b) => {
        b.addEventListener('click', () => {
          curM = b.dataset.val;
          updateReadout();
        });
      });
    }

    updateReadout();
    backdrop.classList.remove('hidden');
    backdrop.style.display = 'flex';

    function closePicker() {
      backdrop.classList.add('hidden');
      backdrop.style.display = 'none';
    }

    if (cancelBtn) cancelBtn.onclick = closePicker;
    if (closeBtn) closeBtn.onclick = closePicker;
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        closePicker();
        if (typeof onConfirm === 'function') onConfirm(`${curH}:${curM}`);
      };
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
        <div class="stack-sm" style="max-width:100%;box-sizing:border-box;">
          <div class="form-group">
            <label class="form-label" for="tt-title">Task Title *</label>
            <input id="tt-title" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.title || '')}" placeholder="e.g., Deep Work Session" required autocomplete="off">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <button type="button" class="time-trigger-pill" id="tt-start-btn">${startTime}</button>
            </div>
            <div class="form-group">
              <label class="form-label">End Time</label>
              <button type="button" class="time-trigger-pill" id="tt-end-btn">${endTime}</button>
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
              <input type="date" id="tt-date" class="input-field" value="${taskToEdit?.date || defaultDate}">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="tt-notes">Notes (Optional)</label>
            <input id="tt-notes" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.notes || '')}" placeholder="Objectives or focus materials">
          </div>
        </div>
      `,
      footerHtml: `
        <div class="flex-between" style="width:100%;">
          ${isEdit ? '<button type="button" class="btn btn-danger btn-sm" id="tt-del-btn">Delete</button>' : '<span></span>'}
          <button type="button" class="btn btn-primary btn-sm" id="tt-save-btn">${isEdit ? 'Save Changes' : 'Create Task'}</button>
        </div>
      `,
      onOpen: (body, footer) => {
        body.querySelector('#tt-start-btn')?.addEventListener('click', () => {
          openTimeSelectorModal(startTime, (newTime) => {
            startTime = newTime;
            body.querySelector('#tt-start-btn').textContent = newTime;
          });
        });

        body.querySelector('#tt-end-btn')?.addEventListener('click', () => {
          openTimeSelectorModal(endTime, (newTime) => {
            endTime = newTime;
            body.querySelector('#tt-end-btn').textContent = newTime;
          });
        });

        footer.querySelector('#tt-save-btn')?.addEventListener('click', () => {
          const title = body.querySelector('#tt-title').value.trim();
          if (!title) {
            FF.Utils.showToast('Please enter a task title.');
            return;
          }

          const chosenDate = body.querySelector('#tt-date').value || defaultDate;

          FF.Storage.updateState((s) => {
            s.timetable = s.timetable || {};
            s.timetable.tasks = s.timetable.tasks || [];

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
                t.notes = body.querySelector('#tt-notes').value.trim();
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
                notes: body.querySelector('#tt-notes').value.trim(),
                completedDates: {}
              });
            }

            s.timetable.selectedDate = chosenDate;
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          FF.Utils.showToast(isEdit ? 'Task updated' : 'Task added to timetable');
          render();
        });

        footer.querySelector('#tt-del-btn')?.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            s.timetable = s.timetable || {};
            s.timetable.tasks = (s.timetable.tasks || []).filter((x) => x.id !== taskToEdit.id);
          });
          FF.Utils.closeModal();
          FF.Utils.haptic?.(12);
          render();
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-timetable');
    if (!root) return;

    const st = FF.Storage.getState();
    const activeDate = st.timetable?.selectedDate || FF.Utils.todayStr();
    const tasks = getTasksForDate(activeDate);

    const filtered = tasks.filter((t) => {
      const isDone = Boolean(t.completedDates?.[activeDate]);
      if (selectedFilter === 'remaining') return !isDone;
      if (selectedFilter === 'completed') return isDone;
      return true;
    });

    const completedCount = tasks.filter((t) => t.completedDates?.[activeDate]).length;

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Timetable</h2>
        <button type="button" class="btn btn-primary btn-sm" id="tt-add-task-btn">+ New Task</button>
      </div>

      <div class="glass-card flex-between" style="padding:0.8rem 1.15rem;margin-bottom:0.95rem;">
        <button type="button" class="icon-btn" id="tt-prev-day" aria-label="Previous day">
          <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <div style="text-align:center;">
          <div style="font-weight:700;font-size:1rem;color:var(--ink);">${FF.Utils.formatDateDisplay(activeDate)}</div>
          <div class="tiny-note tabular">${completedCount}/${tasks.length} tasks completed</div>
        </div>
        <button type="button" class="icon-btn" id="tt-next-day" aria-label="Next day">
          <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>

      <div class="chip-group" style="margin-bottom:1rem;">
        <button type="button" class="chip-btn ${selectedFilter === 'all' ? 'active' : ''}" data-tt-flt="all">All (${tasks.length})</button>
        <button type="button" class="chip-btn ${selectedFilter === 'remaining' ? 'active' : ''}" data-tt-flt="remaining">Remaining (${tasks.length - completedCount})</button>
        <button type="button" class="chip-btn ${selectedFilter === 'completed' ? 'active' : ''}" data-tt-flt="completed">Completed (${completedCount})</button>
      </div>

      <div class="tt-timeline">
        ${filtered.map((t) => {
          const isDone = Boolean(t.completedDates?.[activeDate]);
          const prioColor = t.priority === 'high' ? 'var(--danger)' : t.priority === 'low' ? 'var(--sage)' : 'var(--gold)';
          return `
            <div class="tt-node">
              <div class="task-item ${isDone ? 'completed' : ''}" style="border-left-color:${prioColor};">
                <button type="button" class="check-circle ${isDone ? 'checked' : ''}" data-tt-check="${t.id}" aria-label="Toggle task">
                  ${isDone ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#0A0A0C" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                </button>
                <div style="flex:1;min-width:0;">
                  <div class="task-title-text" style="font-weight:600;font-size:0.95rem;color:var(--ink);">${FF.Utils.escapeHtml(t.title)}</div>
                  <div class="flex-center" style="gap:0.45rem;margin-top:0.2rem;flex-wrap:wrap;">
                    <span class="tiny-note tabular">${t.startTime} – ${t.endTime}</span>
                    <span class="badge-pill" style="font-size:0.68rem;padding:0.15rem 0.5rem;">${FF.Utils.escapeHtml(t.category || 'Task')}</span>
                    ${t.priority === 'high' ? '<span class="badge-pill" style="background:rgba(224,123,112,0.2);color:var(--danger);border-color:rgba(224,123,112,0.4);font-size:0.65rem;">High</span>' : ''}
                  </div>
                  ${t.notes ? `<div class="tiny-note" style="margin-top:0.3rem;">${FF.Utils.escapeHtml(t.notes)}</div>` : ''}
                </div>
                <div class="flex-center" style="gap:0.35rem;flex-shrink:0;">
                  <button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;padding:0.25rem 0.75rem;" data-tt-focus="${t.id}">Focus</button>
                  <button type="button" class="icon-btn" style="border:none;background:transparent;min-width:32px;height:32px;" data-tt-edit="${t.id}" aria-label="Edit task">
                    <svg viewBox="0 0 24 24" width="16" height="16"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}

        ${!filtered.length ? '<p class="muted-text" style="padding:2.5rem 0;text-align:center;">No scheduled tasks for this date.</p>' : ''}
      </div>
    `;

    root.querySelector('#tt-add-task-btn')?.addEventListener('click', () => openTaskModal(null, activeDate));

    root.querySelector('#tt-prev-day')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.timetable = s.timetable || {};
        s.timetable.selectedDate = FF.Utils.addDays(activeDate, -1);
      });
      FF.Utils.haptic?.(6);
      render();
    });

    root.querySelector('#tt-next-day')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.timetable = s.timetable || {};
        s.timetable.selectedDate = FF.Utils.addDays(activeDate, 1);
      });
      FF.Utils.haptic?.(6);
      render();
    });

    root.querySelectorAll('[data-tt-flt]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedFilter = chip.dataset.ttFlt;
        render();
      });
    });

    root.querySelectorAll('[data-tt-check]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        FF.Utils.haptic?.(8);
        toggleTaskComplete(btn.dataset.ttCheck, activeDate);
        render();
      });
    });

    root.querySelectorAll('[data-tt-edit]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const task = tasks.find((x) => x.id === btn.dataset.ttEdit);
        if (task) openTaskModal(task, activeDate);
      });
    });

    root.querySelectorAll('[data-tt-focus]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const task = tasks.find((x) => x.id === btn.dataset.ttFocus);
        if (task) {
          FF.Navigation?.goTo('study');
          FF.Study?.startFromTask(task);
        }
      });
    });
  }

  FF.Timetable = {
    render,
    getTasksForDate,
    toggleTaskComplete,
    openTaskModal,
    openTimeSelectorModal
  };
})();
