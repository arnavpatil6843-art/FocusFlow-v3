(function () {
  const FF = (window.FF = window.FF || {});

  function calculateStreak(habit, today) {
    let currentStreak = 0;
    let checkDate = today;

    if (!habit.completedDates?.[checkDate]) {
      checkDate = FF.Utils.addDays(today, -1);
    }

    while (habit.completedDates?.[checkDate]) {
      currentStreak++;
      checkDate = FF.Utils.addDays(checkDate, -1);
    }
    return currentStreak;
  }

  function getTodayHabitProgress() {
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), items = st.habits?.items || [];
    const done = items.filter((h) => h.completedDates?.[today]).length;
    return {
      done,
      total: items.length,
      pct: items.length ? Math.round((done / items.length) * 100) : 0
    };
  }

  function toggleHabit(habitId, dateStr) {
    FF.Storage.updateState((s) => {
      s.habits = s.habits || {};
      s.habits.items = s.habits.items || [];
      const h = s.habits.items.find((x) => x.id === habitId);
      if (!h) return;
      h.completedDates = h.completedDates || {};
      if (h.completedDates[dateStr]) {
        delete h.completedDates[dateStr];
      } else {
        h.completedDates[dateStr] = true;
      }
    });
  }

  function openHabitModal(habitToEdit = null) {
    const isEdit = Boolean(habitToEdit);
    const groups = ['Morning', 'Focus & Study', 'Health', 'Evening'];
    const currentGroup = habitToEdit?.group || 'Morning';
    const currentPriority = habitToEdit?.priority || 'medium';

    FF.Utils.openModal({
      title: isEdit ? 'Edit Habit' : 'New Habit',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="hab-name">Habit Name *</label>
            <input id="hab-name" class="input-field" value="${FF.Utils.escapeHtml(habitToEdit?.name || '')}" placeholder="e.g., Hydrate on waking" required autocomplete="off">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="hab-group">Routine Group</label>
              <select id="hab-group" class="input-field">
                ${groups.map((g) => `<option value="${g}" ${g === currentGroup ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hab-priority">Priority</label>
              <select id="hab-priority" class="input-field">
                <option value="high" ${currentPriority === 'high' ? 'selected' : ''}>High Priority</option>
                <option value="medium" ${currentPriority === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="low" ${currentPriority === 'low' ? 'selected' : ''}>Low</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="hab-time">Target Time (Optional)</label>
            <input id="hab-time" class="input-field" value="${FF.Utils.escapeHtml(habitToEdit?.reminderTime || '07:30')}" placeholder="07:30">
          </div>
        </div>
      `,
      footerHtml: `
        <div class="flex-between" style="width:100%;">
          ${isEdit ? '<button type="button" class="btn btn-danger btn-sm" id="hab-del-btn">Delete</button>' : '<span></span>'}
          <button type="button" class="btn btn-primary btn-sm" id="hab-save-btn">${isEdit ? 'Save Changes' : 'Create Habit'}</button>
        </div>
      `,
      onOpen: (body, footer) => {
        footer.querySelector('#hab-save-btn')?.addEventListener('click', () => {
          const name = body.querySelector('#hab-name').value.trim();
          if (!name) { FF.Utils.showToast('Please enter a habit name.'); return; }

          FF.Storage.updateState((s) => {
            s.habits = s.habits || {};
            s.habits.items = s.habits.items || [];
            if (isEdit) {
              const h = s.habits.items.find((x) => x.id === habitToEdit.id);
              if (h) {
                h.name = name;
                h.group = body.querySelector('#hab-group').value;
                h.priority = body.querySelector('#hab-priority').value;
                h.reminderTime = body.querySelector('#hab-time').value;
              }
            } else {
              s.habits.items.push({
                id: FF.Utils.uid('hab'),
                name,
                group: body.querySelector('#hab-group').value,
                priority: body.querySelector('#hab-priority').value,
                reminderTime: body.querySelector('#hab-time').value,
                completedDates: {}
              });
            }
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          render();
        });

        footer.querySelector('#hab-del-btn')?.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            s.habits = s.habits || {};
            s.habits.items = (s.habits.items || []).filter((x) => x.id !== habitToEdit.id);
          });
          FF.Utils.closeModal();
          FF.Utils.haptic?.(12);
          render();
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-habits');
    if (!root) return;

    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), prog = getTodayHabitProgress();
    const items = st.habits?.items || [];
    const groups = ['Morning', 'Focus & Study', 'Health', 'Evening'];

    const grouped = {};
    groups.forEach((g) => { grouped[g] = []; });
    items.forEach((h) => {
      const g = h.group || 'Morning';
      if (!grouped[g]) grouped[g] = [];
      grouped[g].push(h);
    });

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Habit Rhythm</h2>
        <button type="button" class="btn btn-primary btn-sm" id="hab-add-btn">+ New Habit</button>
      </div>

      <!-- Overview Metric Card -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:1.1rem;">
        <div class="flex-between">
          <div>
            <span class="badge-pill badge-sage">Daily Rituals</span>
            <div class="tabular" style="font-size:1.75rem;font-weight:700;font-family:var(--font-serif);margin-top:0.25rem;">
              ${prog.done} of ${prog.total} Completed
            </div>
          </div>
          <span class="badge-pill tabular" style="font-size:0.95rem;padding:0.4rem 0.85rem;">${prog.pct}%</span>
        </div>
        <div class="progress-track" style="height:6px;margin-top:0.35rem;">
          <div class="progress-fill" style="width:${prog.pct}%;"></div>
        </div>
      </div>

      <!-- Clean Groups & Habit Cards -->
      <div class="stack-md">
        ${groups.map((grpName) => {
          const list = grouped[grpName] || [];
          if (!list.length) return '';
          return `
            <div class="stack-sm">
              <div class="flex-between" style="padding:0 0.2rem;margin-top:0.4rem;">
                <span style="font-weight:700;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent-primary);">${grpName}</span>
                <span class="tiny-note tabular">${list.filter((x) => x.completedDates?.[today]).length}/${list.length}</span>
              </div>

              ${list.map((h) => {
                const isDone = Boolean(h.completedDates?.[today]);
                const streak = calculateStreak(h, today);
                return `
                  <div class="glass-card habit-item-card ${isDone ? 'habit-completed' : ''}" data-habit-row="${h.id}">
                    <div class="flex-center" style="gap:0.9rem;flex:1;min-width:0;">
                      <button type="button" class="check-circle ${isDone ? 'checked' : ''}" data-hab-check="${h.id}" aria-label="Toggle habit">
                        ${isDone ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#0A0A0C" stroke-width="2.6"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                      </button>
                      <div class="habit-info-col">
                        <div class="habit-title-text">${FF.Utils.escapeHtml(h.name)}</div>
                        ${h.reminderTime ? `<div class="habit-time-sub">${h.reminderTime}</div>` : ''}
                      </div>
                    </div>

                    <div class="flex-center" style="gap:0.5rem;flex-shrink:0;">
                      <span class="habit-streak-pill tabular ${streak > 0 ? 'active' : ''}">
                        ✦ ${streak}d streak
                      </span>
                      <button type="button" class="icon-btn" style="border:none;background:transparent;min-width:32px;height:32px;" data-hab-edit="${h.id}" aria-label="Edit habit">
                        <svg viewBox="0 0 24 24" width="18" height="18"><polyline points="9 18 15 12 9 6"></polyline></svg>
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }).join('')}

        ${!items.length ? '<p class="muted-text" style="padding:2.5rem 0;text-align:center;">No habits created yet. Tap "+ New Habit" to begin.</p>' : ''}
      </div>
    `;

    root.querySelector('#hab-add-btn')?.addEventListener('click', () => openHabitModal());

    root.querySelectorAll('[data-hab-check]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        FF.Utils.haptic?.(8);
        toggleHabit(btn.dataset.habCheck, today);
        render();
      });
    });

    root.querySelectorAll('[data-hab-edit]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const habit = items.find((x) => x.id === btn.dataset.habEdit);
        if (habit) openHabitModal(habit);
      });
    });
  }

  FF.Habits = {
    render,
    getTodayHabitProgress,
    toggleHabit,
    openHabitModal
  };
})();
