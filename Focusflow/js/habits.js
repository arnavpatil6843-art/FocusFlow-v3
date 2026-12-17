(function () {
  const FF = (window.FF = window.FF || {});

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

  function render() {
    const root = document.getElementById('view-habits');
    if (!root) return;
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), prog = getTodayHabitProgress();

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Habit Rhythm</h2>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;">
        <div class="flex-between">
          <strong class="tabular">${prog.done} of ${prog.total} completed</strong>
          <span class="badge-pill tabular">${prog.pct}%</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" style="width:${prog.pct}%;"></div>
        </div>
      </div>

      <div class="stack-sm">
        ${(st.habits?.items || []).map((h) => {
          const isDone = Boolean(h.completedDates?.[today]);
          return `
            <div class="glass-card flex-between" style="padding:0.9rem 1.1rem;cursor:pointer;" data-habit-id="${h.id}">
              <div class="flex-center">
                <button type="button" class="check-circle ${isDone ? 'checked' : ''}"></button>
                <div>
                  <strong style="font-size:0.95rem;">${FF.Utils.escapeHtml(h.name)}</strong>
                  <div class="tiny-note">${FF.Utils.escapeHtml(h.group || 'Daily')}</div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    root.querySelectorAll('[data-habit-id]').forEach((row) => {
      row.addEventListener('click', () => {
        FF.Utils.haptic?.(8);
        toggleHabit(row.dataset.habitId, today);
        render();
      });
    });
  }

  FF.Habits = {
    render,
    getTodayHabitProgress,
    toggleHabit
  };
})();
