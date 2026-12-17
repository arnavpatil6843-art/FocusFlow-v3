(function () {
  const FF = (window.FF = window.FF || {});

  function calculateStreak(habit, today) {
    let currentStreak = 0;
    let checkDate = today;

    // Check if completed today or started yesterday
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
      const h = (s.habits.items || []).find((x) => x.id === habitId);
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
            <input id="hab-name" class="input-field" value="${FF.Utils.escapeHtml(habitToEdit?.name || '')}" placeholder="e.g., Read 20 pages" required autocomplete="off">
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
            <input id="hab-time" class="input-field" value="${FF.Utils.escapeHtml(habitToEdit?.reminderTime || '08:00')}" placeholder="08:00">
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

    // Group items
    const grouped = {};
    groups.forEach((g) => { grouped[g] = []; });
    items.forEach((h) => {
      const g = h.group || 'Morning';
      if (!grouped[g]) grouped[g] = [];
      grouped[g].push(h);
    });

    // 7-day past date tracker
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const d = FF.Utils.addDays(today, i - 6);
      return {
        dateStr: d,
        label: new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })
      };
    });

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Habit Rhythm</h2>
        <button type="button" class="btn btn-primary btn-sm" id="hab-add-btn">+ New Habit</button>
      </div>

      <!-- Overview Metric Card -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;">
        <div class="flex-between">
          <div>
            <span class="badge-pill badge-sage">Daily Rituals</span>
            <div class="tabular" style="font-size:1.6rem;font-weight:700;font-family:var(--font-serif);margin-top:0.2rem;">
              ${prog.done} of ${prog.total} Completed
            </div>
          </div>
          <span class="badge-pill tabular" style="font-size:0.9rem;padding:0.35rem 0.8rem;">${prog.pct}%</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" style="width:${prog.pct}%;"></div>
        </div>
      </div>

      <!-- Groups & Habits List -->
      <div class="stack-md">
        ${groups.map((grpName) => {
          const list = grouped[grpName] || [];
          if (!list.length) return '';
          return `
            <div class="stack-sm">
              <div class="flex-between" style="padding:0 0.2rem;">
                <span class="tiny-note" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--gold);">${grpName}</span>
                <span class="tiny-note tabular">${list.filter((x) => x.completedDates?.[today]).length}/${list.length}</span>
              </div>

              ${list.map((h) => {
                const isDone = Boolean(h.completedDates?.[today]);
                const streak = calculateStreak(h, today);
                return `
                  <div class="glass-card habit-item-card ${isDone ? 'habit-completed' : ''}" data-habit-row="${h.id}">
                    <div class="flex-center" style="gap:0.8rem;flex:1;min-width:0;">
                      <button type="button" class="check-circle ${isDone ? 'checked' : ''}" data-hab-check="${h.id}" aria-label="Toggle habit">
                        ${isDone ? FF.Icons.check : ''}
                      </button>
                      <div style="min-width:0;flex:1;">
                        <div class="habit-title-text" style="font-weight:600;font-size:0.95rem;color:var(--ink);">${FF.Utils.escapeHtml(h.name)}</div>
                        <div class="flex-center" style="gap:0.4rem;margin-top:0.15rem;">
                          <span class="tiny-note tabular">${h.reminderTime ? h.reminderTime + ' • ' : ''}</span>
                          <span class="habit-streak-pill tabular ${streak > 0 ? 'active' : ''}">
                            ${FF.Icons.sparkle} ${streak}d streak
                          </span>
                        </div>
                      </div>
                    </div>

                    <!-- 7-Day Mini Dots Track -->
                    <div class="habit-week-track">
                      ${weekDays.map((wd) => {
                        const doneOnDay = Boolean(h.completedDates?.[wd.dateStr]);
                        return `
                          <div class="habit-mini-dot ${doneOnDay ? 'done' : ''} ${wd.dateStr === today ? 'today' : ''}" title="${wd.dateStr}">
                            <span>${wd.label}</span>
                          </div>
                        `;
                      }).join('')}
                    </div>

                    <button type="button" class="icon-btn" style="border:none;background:transparent;min-width:32px;height:32px;padding:0;" data-hab-edit="${h.id}" aria-label="Edit habit">
                      ${FF.Icons.chevronRight}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }).join('')}

        ${!items.length ? '<p class="muted-text" style="padding:2rem 0;text-align:center;">No habits created yet. Tap "+ New Habit" to build your daily rituals.</p>' : ''}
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
