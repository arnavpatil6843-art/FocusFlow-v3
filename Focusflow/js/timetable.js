(function () {
  const FF = (window.FF = window.FF || {});
  let selectedFilter = 'all'; // 'all' | 'remaining' | 'completed'

  function getTasksForDate(dateStr) {
    const st = FF.Storage.getState();
    return (st.timetable?.tasks || []).filter((t) => (t.date || FF.Utils.todayStr()) === dateStr);
  }

  function toggleTaskComplete(taskId, dateStr) {
    FF.Storage.updateState((s) => {
      const task = (s.timetable.tasks || []).find((t) => t.id === taskId);
      if (!task) return;
      task.completedDates = task.completedDates || {};
      if (task.completedDates[dateStr]) {
        delete task.completedDates[dateStr];
      } else {
        task.completedDates[dateStr] = true;
      }
    });
  }

  function openTaskModal(taskToEdit = null, defaultDate = FF.Utils.todayStr()) {
    const isEdit = Boolean(taskToEdit);
    const categories = ['Study', 'Workout', 'Work', 'Personal', 'Coaching'];
    const currentCat = taskToEdit?.category || 'Study';
    const currentPrio = taskToEdit?.priority || 'medium';
    const currentType = taskToEdit?.type || 'fixed';

    FF.Utils.openModal({
      title: isEdit ? 'Edit Task' : 'New Timetable Task',
      bodyHtml: `
        <div class="stack-sm" style="max-width:100%;box-sizing:border-box;">
          <div class="form-group">
            <label class="form-label" for="tt-title">Task Title *</label>
            <input id="tt-title" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.title || '')}" placeholder="e.g., Deep Focus Reading" required autocomplete="off">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tt-start">Start Time</label>
              <input id="tt-start" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.startTime || '09:00')}" placeholder="09:00">
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-end">End Time</label>
              <input id="tt-end" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.endTime || '10:00')}" placeholder="10:00">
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
            <input id="tt-notes" class="input-field" value="${FF.Utils.escapeHtml(taskToEdit?.notes || '')}" placeholder="Objectives, resources or links">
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
        footer.querySelector('#tt-save-btn')?.addEventListener('click', () => {
          const title = body.querySelector('#tt-title').value.trim();
          if (!title) { FF.Utils.showToast('Please enter a task title.'); return; }

          FF.Storage.updateState((s) => {
            s.timetable.tasks = s.timetable.tasks || [];
            if (isEdit) {
              const t = s.timetable.tasks.find((x) => x.id === taskToEdit.id);
              if (t) {
                t.title = title;
                t.startTime = body.querySelector('#tt-start').value || '09:00';
                t.endTime = body.querySelector('#tt-end').value || '10:00';
                t.category = body.querySelector('#tt-cat').value;
                t.priority = body.querySelector('#tt-prio').value;
                t.type = body.querySelector('#tt-type').value;
                t.date = body.querySelector('#tt-date').value || defaultDate;
                t.notes = body.querySelector('#tt-notes').value.trim();
              }
            } else {
              s.timetable.tasks.unshift({
                id: FF.Utils.uid('task'),
                title,
                startTime: body.querySelector('#tt-start').value || '09:00',
                endTime: body.querySelector('#tt-end').value || '10:00',
                category: body.querySelector('#tt-cat').value,
                priority: body.querySelector('#tt-prio').value,
                type: body.querySelector('#tt-type').value,
                date: body.querySelector('#tt-date').value || defaultDate,
                notes: body.querySelector('#tt-notes').value.trim(),
                completedDates: {}
              });
            }
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          render();
        });

        footer.querySelector('#tt-del-btn')?.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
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

    // Filter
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

      <!-- Date Navigator Bar -->
      <div class="glass-card flex-between" style="padding:0.7rem 1rem;margin-bottom:0.85rem;">
        <button type="button" class="icon-btn" id="tt-prev-day" aria-label="Previous day">
          ${FF.Icons.chevronLeft}
        </button>
        <div style="text-align:center;">
          <div style="font-weight:700;font-size:0.95rem;color:var(--ink);">${FF.Utils.formatDateDisplay(activeDate)}</div>
          <div class="tiny-note tabular">${completedCount}/${tasks.length} tasks completed</div>
        </div>
        <button type="button" class="icon-btn" id="tt-next-day" aria-label="Next day">
          ${FF.Icons.chevronRight}
        </button>
      </div>

      <!-- Filter Chips -->
      <div class="chip-group" style="margin-bottom:0.95rem;">
        <button type="button" class="chip-btn ${selectedFilter === 'all' ? 'active' : ''}" data-tt-flt="all">All Tasks (${tasks.length})</button>
        <button type="button" class="chip-btn ${selectedFilter === 'remaining' ? 'active' : ''}" data-tt-flt="remaining">Remaining (${tasks.length - completedCount})</button>
        <button type="button" class="chip-btn ${selectedFilter === 'completed' ? 'active' : ''}" data-tt-flt="completed">Completed (${completedCount})</button>
      </div>

      <!-- Contained Timeline List -->
      <div class="tt-timeline">
        ${filtered.map((t) => {
          const isDone = Boolean(t.completedDates?.[activeDate]);
          const prioColor = t.priority === 'high' ? 'var(--danger)' : t.priority === 'low' ? 'var(--sage)' : 'var(--gold)';
          return `
            <div class="tt-node">
              <div class="task-item ${isDone ? 'completed' : ''}" style="border-left-color:${prioColor};">
                <button type="button" class="check-circle ${isDone ? 'checked' : ''}" data-tt-check="${t.id}" aria-label="Toggle task">
                  ${isDone ? FF.Icons.check : ''}
                </button>
                <div style="flex:1;min-width:0;">
                  <div class="task-title-text" style="font-weight:600;font-size:0.92rem;color:var(--ink);">${FF.Utils.escapeHtml(t.title)}</div>
                  <div class="flex-center" style="gap:0.45rem;margin-top:0.15rem;flex-wrap:wrap;">
                    <span class="tiny-note tabular" style="margin:0;">${t.startTime} – ${t.endTime}</span>
                    <span class="badge-pill" style="font-size:0.68rem;padding:0.15rem 0.5rem;">${FF.Utils.escapeHtml(t.category || 'Task')}</span>
                    ${t.priority === 'high' ? '<span class="badge-pill badge-danger" style="font-size:0.65rem;">High</span>' : ''}
                  </div>
                  ${t.notes ? `<div class="tiny-note" style="margin-top:0.3rem;opacity:0.85;">${FF.Utils.escapeHtml(t.notes)}</div>` : ''}
                </div>
                <div class="flex-center" style="gap:0.3rem;flex-shrink:0;">
                  <button type="button" class="btn btn-ghost btn-sm" style="min-height:30px;padding:0.25rem 0.65rem;" data-tt-focus="${t.id}">Focus</button>
                  <button type="button" class="icon-btn" style="border:none;background:transparent;min-width:30px;height:30px;padding:0;" data-tt-edit="${t.id}" aria-label="Edit task">
                    ${FF.Icons.chevronRight}
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}

        ${!filtered.length ? '<p class="muted-text" style="padding:2rem 0;text-align:center;">No scheduled tasks found for this view.</p>' : ''}
      </div>
    `;

    root.querySelector('#tt-add-task-btn')?.addEventListener('click', () => openTaskModal(null, activeDate));

    root.querySelector('#tt-prev-day')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(activeDate, -1); });
      FF.Utils.haptic?.(6);
      render();
    });

    root.querySelector('#tt-next-day')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.timetable.selectedDate = FF.Utils.addDays(activeDate, 1); });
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
    openTaskModal
  };
})();
