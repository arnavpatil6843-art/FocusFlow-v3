(function () {
  const FF = (window.FF = window.FF || {});

  function getTasksForDate(dateStr) {
    const st = FF.Storage.getState();
    return (st.timetable?.tasks || []).filter((t) => t.date === dateStr);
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

  function openTaskModal(date = FF.Utils.todayStr()) {
    FF.Utils.openModal({
      title: 'New Timetable Task',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="tt-title">Task Title *</label>
            <input id="tt-title" class="input-field" placeholder="e.g., Deep Focus Reading" required autocomplete="off">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tt-start">Start Time</label>
              <input id="tt-start" class="input-field" value="09:00" placeholder="09:00">
            </div>
            <div class="form-group">
              <label class="form-label" for="tt-end">End Time</label>
              <input id="tt-end" class="input-field" value="10:00" placeholder="10:00">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="tt-date">Date</label>
            <input type="date" id="tt-date" class="input-field" value="${date}">
          </div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="tt-save-btn">Save Task</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#tt-save-btn')?.addEventListener('click', () => {
          const title = body.querySelector('#tt-title').value.trim();
          if (!title) { FF.Utils.showToast('Please enter a title'); return; }

          FF.Storage.updateState((s) => {
            s.timetable.tasks.unshift({
              id: FF.Utils.uid('task'),
              title,
              startTime: body.querySelector('#tt-start').value || '09:00',
              endTime: body.querySelector('#tt-end').value || '10:00',
              date: body.querySelector('#tt-date').value || date,
              type: 'fixed',
              completedDates: {}
            });
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          FF.Navigation.refreshActiveView();
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-timetable');
    if (!root) return;
    const today = FF.Utils.todayStr();
    const tasks = getTasksForDate(today);

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Timetable</h2>
        <button type="button" class="btn btn-primary btn-sm" id="tt-add-task-btn">+ New Task</button>
      </div>

      <div class="tt-timeline">
        ${tasks.map((t) => {
          const isDone = Boolean(t.completedDates?.[today]);
          return `
            <div class="tt-node">
              <div class="task-item ${isDone ? 'completed' : ''}">
                <button type="button" class="check-circle ${isDone ? 'checked' : ''}" data-tt-check="${t.id}"></button>
                <div style="flex:1;min-width:0;">
                  <div class="task-title-text" style="font-weight:600;font-size:0.92rem;">${FF.Utils.escapeHtml(t.title)}</div>
                  <div class="tiny-note">${t.startTime} – ${t.endTime}</div>
                </div>
              </div>
            </div>
          `;
        }).join('') || '<p class="muted-text" style="padding:1rem 0;">No tasks scheduled for today. Tap "+ New Task" to begin.</p>'}
      </div>
    `;

    root.querySelector('#tt-add-task-btn')?.addEventListener('click', () => openTaskModal());
    root.querySelectorAll('[data-tt-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        FF.Utils.haptic?.(8);
        toggleTaskComplete(btn.dataset.ttCheck, today);
        render();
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
