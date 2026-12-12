(function () {
  const FF = (window.FF = window.FF || {});

  const READY_MADE_HABITS = [
    { name: 'Morning sunlight (10 mins)', group: 'Morning', priority: 'medium', difficulty: 'easy' },
    { name: 'Clear study desk', group: 'Focus & Study', priority: 'high', difficulty: 'easy' },
    { name: 'Read 15 pages', group: 'Evening', priority: 'medium', difficulty: 'easy' },
    { name: 'Stretch shoulders & back', group: 'Health', priority: 'medium', difficulty: 'easy' },
    { name: 'Prepare next day outfit', group: 'Evening', priority: 'low', difficulty: 'easy' }
  ];

  function calcStreak(habit) {
    const today = FF.Utils.todayStr();
    let streak = 0;
    let cursor = habit.completedDates?.[today] ? today : FF.Utils.addDays(today, -1);
    while (habit.completedDates?.[cursor]) {
      streak++;
      cursor = FF.Utils.addDays(cursor, -1);
    }
    return streak;
  }

  function calcConsistency(habit, days = 30) {
    const today = FF.Utils.todayStr();
    let done = 0;
    for (let i = 0; i < days; i++) {
      if (habit.completedDates?.[FF.Utils.addDays(today, -i)]) done++;
    }
    return Math.round((done / days) * 100);
  }

  function getTodayHabitProgress() {
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const items = st.habits.items || [];
    const done = items.filter((h) => h.completedDates?.[today]).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    return { done, total: items.length, pct };
  }

  function toggleHabit(habitId, dateStr = FF.Utils.todayStr()) {
    FF.Storage.updateState((st) => {
      const h = st.habits.items.find((x) => x.id === habitId);
      if (!h) return;
      h.completedDates = h.completedDates || {};
      if (h.completedDates[dateStr]) delete h.completedDates[dateStr];
      else h.completedDates[dateStr] = true;
    });
    FF.Utils.haptic?.(10);
  }

  function completeGroup(groupName, dateStr = FF.Utils.todayStr()) {
    const st = FF.Storage.getState();
    const targets = (st.habits.items || []).filter((h) => h.group === groupName && !h.completedDates?.[dateStr]);
    if (targets.length === 0) return;

    const changedIds = targets.map((t) => t.id);
    FF.Storage.updateState((s) => {
      s.habits.items.forEach((h) => {
        if (changedIds.includes(h.id)) {
          h.completedDates = h.completedDates || {};
          h.completedDates[dateStr] = true;
        }
      });
    });
    FF.Utils.haptic?.(14);
    FF.Navigation.refreshActiveView();

    FF.Utils.showUndoToast(`Completed ${groupName} (${changedIds.length})`, () => {
      FF.Storage.updateState((s) => {
        s.habits.items.forEach((h) => {
          if (changedIds.includes(h.id) && h.completedDates) delete h.completedDates[dateStr];
        });
      });
      FF.Navigation.refreshActiveView();
    });
  }

  function openHabitModal(existing = null) {
    const st = FF.Storage.getState();
    const h = existing || {
      id: null, name: '', group: st.habits.groups[0] || 'Morning',
      priority: 'medium', difficulty: 'easy', reminderTime: '08:00', reminderEnabled: false
    };

    FF.Utils.openModal({
      title: existing ? 'Edit Habit' : 'New Habit',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group"><label class="form-label" for="hb-name">Habit Name *</label><input id="hb-name" class="input-field" value="${FF.Utils.escapeHtml(h.name)}" placeholder="e.g., Drink 2L water"></div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="hb-group">Routine Group</label>
              <select id="hb-group" class="input-field">${st.habits.groups.map((g) => `<option value="${FF.Utils.escapeHtml(g)}" ${h.group === g ? 'selected' : ''}>${FF.Utils.escapeHtml(g)}</option>`).join('')}</select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hb-priority">Priority</label>
              <select id="hb-priority" class="input-field"><option value="high" ${h.priority === 'high' ? 'selected' : ''}>High</option><option value="medium" ${h.priority === 'medium' ? 'selected' : ''}>Medium</option><option value="low" ${h.priority === 'low' ? 'selected' : ''}>Low</option></select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="hb-diff">Difficulty</label>
              <select id="hb-diff" class="input-field"><option value="easy" ${h.difficulty === 'easy' ? 'selected' : ''}>Easy</option><option value="moderate" ${h.difficulty === 'moderate' ? 'selected' : ''}>Moderate</option><option value="challenging" ${h.difficulty === 'challenging' ? 'selected' : ''}>Challenging</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Reminder Time</label>
              <button type="button" id="hb-rem-time-btn" class="btn btn-ghost btn-block tabular">${FF.Utils.escapeHtml(h.reminderTime || '08:00')}</button>
            </div>
          </div>
          <label class="switch-row"><span>Enable Habit Reminder</span><span class="switch"><input type="checkbox" id="hb-rem-on" ${h.reminderEnabled ? 'checked' : ''}><span class="switch-slider"></span></span></label>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="hb-cancel">Cancel</button><button type="button" class="btn btn-primary" id="hb-save">Save Habit</button>',
      onOpen: (body, footer) => {
        let remTime = h.reminderTime || '08:00';
        const timeBtn = body.querySelector('#hb-rem-time-btn');
        timeBtn.addEventListener('click', () => FF.TimePicker.open(remTime, (val) => { remTime = val; timeBtn.textContent = val; }));
        footer.querySelector('#hb-cancel').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#hb-save').addEventListener('click', () => {
          const name = body.querySelector('#hb-name').value.trim();
          if (!name) { FF.Utils.showToast('Please enter a habit name.'); return; }
          FF.Storage.updateState((s) => {
            if (existing) {
              const target = s.habits.items.find((x) => x.id === existing.id);
              if (target) Object.assign(target, {
                name, group: body.querySelector('#hb-group').value, priority: body.querySelector('#hb-priority').value,
                difficulty: body.querySelector('#hb-diff').value, reminderTime: remTime, reminderEnabled: body.querySelector('#hb-rem-on').checked
              });
            } else {
              s.habits.items.push({
                id: FF.Utils.uid('hab'), name, group: body.querySelector('#hb-group').value,
                priority: body.querySelector('#hb-priority').value, difficulty: body.querySelector('#hb-diff').value,
                reminderTime: remTime, reminderEnabled: body.querySelector('#hb-rem-on').checked,
                order: s.habits.items.length + 1, completedDates: {}
              });
            }
          });
          FF.Utils.closeModal();
          FF.Navigation.refreshActiveView();
        });
      }
    });
  }

  function openGroupsModal() {
    const st = FF.Storage.getState();
    FF.Utils.openModal({
      title: 'Habit Groups',
      bodyHtml: `
        <div class="stack-md">
          <div class="flex-center"><input id="new-hgroup-inp" class="input-field" placeholder="New group name"><button type="button" class="btn btn-primary btn-sm" id="add-hgroup-btn">Add</button></div>
          <div class="stack-sm">
            ${st.habits.groups.map((g) => `
              <div class="glass-subcard flex-between"><span>${FF.Utils.escapeHtml(g)}</span>${st.habits.groups.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-del-hg="${FF.Utils.escapeHtml(g)}">Remove</button>` : ''}</div>
            `).join('')}
          </div>
        </div>
      `,
      onOpen: (body) => {
        body.querySelector('#add-hgroup-btn').addEventListener('click', () => {
          const val = body.querySelector('#new-hgroup-inp').value.trim();
          if (!val) return;
          FF.Storage.updateState((s) => { if (!s.habits.groups.includes(val)) s.habits.groups.push(val); });
          openGroupsModal(); render();
        });
        body.querySelectorAll('[data-del-hg]').forEach((b) => b.addEventListener('click', () => {
          const g = b.dataset.delHg;
          FF.Storage.updateState((s) => {
            s.habits.groups = s.habits.groups.filter((x) => x !== g);
            const fallback = s.habits.groups[0] || 'Morning';
            s.habits.items.forEach((it) => { if (it.group === g) it.group = fallback; });
          });
          openGroupsModal(); render();
        }));
      }
    });
  }

  function render() {
    const root = document.getElementById('view-habits');
    if (!root) return;
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const prog = getTodayHabitProgress();
    const visibleMetrics = st.habits.visibleMetrics || ['streaks', 'consistency', 'heatmap', 'groups'];
    const sorted = [...(st.habits.items || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

    const heatmapDays = Array.from({ length: 84 }, (_, idx) => {
      const d = FF.Utils.addDays(today, idx - 83);
      const count = sorted.filter((h) => h.completedDates?.[d]).length;
      const ratio = sorted.length ? count / sorted.length : 0;
      const lvl = ratio === 0 ? '' : ratio < 0.35 ? 'lvl-1' : ratio < 0.65 ? 'lvl-2' : ratio < 1 ? 'lvl-3' : 'lvl-4';
      return `<div class="heatmap-cell ${lvl}" title="${d}: ${count}/${sorted.length}"></div>`;
    }).join('');

    const metricLabels = { streaks: 'Streaks', consistency: '30d Rate', heatmap: 'Heatmap', groups: 'Group Bars' };

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Habits</h2>
        <div class="flex-center" style="flex-wrap:wrap;">
          <span class="badge-pill badge-sage tabular">${prog.done}/${prog.total} (${prog.pct}%)</span>
          <button type="button" class="btn btn-ghost btn-sm" id="hb-groups-btn">Groups</button>
          <button type="button" class="btn btn-primary" id="hb-new-btn">+ New Habit</button>
        </div>
      </div>

      <div class="glass-card card-pad" style="margin-bottom:0.85rem;">
        <div class="chip-group">
          ${Object.entries(metricLabels).map(([k, lbl]) => `
            <button type="button" class="chip-btn ${visibleMetrics.includes(k) ? 'active' : ''}" data-hb-metric="${k}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="stack-md" style="margin-bottom:0.85rem;">
        ${st.habits.groups.map((grp) => {
          const grpItems = sorted.filter((h) => h.group === grp);
          const grpDone = grpItems.filter((h) => h.completedDates?.[today]).length;
          const grpPct = grpItems.length ? Math.round((grpDone / grpItems.length) * 100) : 0;
          const hasIncomplete = grpItems.length > grpDone;
          return `
            <div class="glass-card card-pad">
              <div class="flex-between" style="margin-bottom:0.55rem;">
                <div class="flex-center">
                  <h3>${FF.Utils.escapeHtml(grp)}</h3>
                  ${visibleMetrics.includes('groups') ? `<span class="badge-pill badge-sage tabular">${grpDone}/${grpItems.length}</span>` : ''}
                </div>
                ${hasIncomplete ? `<button type="button" class="btn btn-sage btn-sm" data-complete-grp="${FF.Utils.escapeHtml(grp)}">&#10003; Complete Group</button>` : (grpItems.length ? '<span class="badge-pill">All Done</span>' : '')}
              </div>
              ${visibleMetrics.includes('groups') ? `<div class="progress-track" style="margin-bottom:0.7rem;"><div class="progress-fill" style="width:${grpPct}%;"></div></div>` : ''}
              <div class="stack-sm">
                ${grpItems.length === 0 ? '<p class="tiny-note">No habits in this group yet.</p>' : grpItems.map((h) => {
                  const done = Boolean(h.completedDates?.[today]);
                  const streak = calcStreak(h);
                  const cons = calcConsistency(h, 30);
                  return `
                    <div class="task-item ${done ? 'completed' : ''}" data-swipe-habit="${h.id}" style="border-left-color:var(--olive);">
                      <button type="button" class="check-circle ${done ? 'checked' : ''}" data-hb-toggle="${h.id}" aria-label="Toggle ${FF.Utils.escapeHtml(h.name)}">${done ? '&#10003;' : ''}</button>
                      <div style="flex:1;">
                        <div class="flex-between">
                          <strong class="task-title-text">${FF.Utils.escapeHtml(h.name)}</strong>
                          <span class="badge-pill">${FF.Utils.escapeHtml(h.priority)}</span>
                        </div>
                        <div class="tiny-note tabular">
                          ${visibleMetrics.includes('streaks') ? `Streak: ${streak}d` : ''}
                          ${visibleMetrics.includes('consistency') ? ` • 30d: ${cons}%` : ''}
                          ${h.reminderEnabled ? ` • ${h.reminderTime}` : ''}
                        </div>
                        <div class="flex-center" style="margin-top:0.4rem;flex-wrap:wrap;">
                          <button type="button" class="btn btn-ghost btn-sm" data-hb-up="${h.id}">&uarr;</button>
                          <button type="button" class="btn btn-ghost btn-sm" data-hb-dn="${h.id}">&darr;</button>
                          <button type="button" class="btn btn-ghost btn-sm" data-hb-edit="${h.id}">Edit</button>
                          <button type="button" class="btn btn-danger btn-sm" data-hb-del="${h.id}">Delete</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="grid-2">
        ${visibleMetrics.includes('heatmap') ? `
          <div class="glass-card card-pad">
            <h3 style="margin-bottom:0.5rem;">12-Week Heatmap</h3>
            <div class="heatmap-grid">${heatmapDays}</div>
          </div>
        ` : ''}

        <div class="glass-card card-pad stack-sm">
          <h3>Ready-Made Habits</h3>
          ${READY_MADE_HABITS.map((rm, idx) => `
            <div class="glass-subcard flex-between">
              <div><strong>${FF.Utils.escapeHtml(rm.name)}</strong><div class="tiny-note">${FF.Utils.escapeHtml(rm.group)}</div></div>
              <button type="button" class="btn btn-sage btn-sm" data-add-preset="${idx}">+ Add</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    root.querySelector('#hb-new-btn')?.addEventListener('click', () => openHabitModal(null));
    root.querySelector('#hb-groups-btn')?.addEventListener('click', openGroupsModal);

    root.querySelectorAll('[data-complete-grp]').forEach((btn) => btn.addEventListener('click', () => completeGroup(btn.dataset.completeGrp, today)));

    root.querySelectorAll('[data-hb-metric]').forEach((chip) => chip.addEventListener('click', () => {
      const m = chip.dataset.hbMetric;
      FF.Storage.updateState((s) => {
        const arr = s.habits.visibleMetrics || [];
        s.habits.visibleMetrics = arr.includes(m) ? arr.filter((x) => x !== m) : [...arr, m];
      });
      render();
    }));

    root.querySelectorAll('[data-hb-toggle]').forEach((btn) => btn.addEventListener('click', () => {
      toggleHabit(btn.dataset.hbToggle, today);
      FF.Navigation.refreshActiveView();
    }));

    root.querySelectorAll('[data-swipe-habit]').forEach((row) => {
      let sx = 0, sy = 0;
      row.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      row.addEventListener('touchend', (e) => {
        const dx = (e.changedTouches?.[0]?.clientX || 0) - sx;
        const dy = Math.abs((e.changedTouches?.[0]?.clientY || 0) - sy);
        if (dx > 85 && dy < 45) {
          toggleHabit(row.dataset.swipeHabit, today);
          FF.Navigation.refreshActiveView();
        }
      }, { passive: true });
    });

    root.querySelectorAll('[data-hb-edit]').forEach((btn) => btn.addEventListener('click', () => {
      const h = st.habits.items.find((x) => x.id === btn.dataset.hbEdit);
      if (h) openHabitModal(h);
    }));

    root.querySelectorAll('[data-hb-del]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.hbDel;
      const idx = st.habits.items.findIndex((x) => x.id === id);
      if (idx < 0) return;
      const backup = JSON.parse(JSON.stringify(st.habits.items[idx]));
      FF.Storage.updateState((s) => { s.habits.items = s.habits.items.filter((x) => x.id !== id); });
      render();
      FF.Utils.showUndoToast(`Deleted "${backup.name}"`, () => {
        FF.Storage.updateState((s) => { s.habits.items.splice(Math.min(idx, s.habits.items.length), 0, backup); });
        render();
      });
    }));

    root.querySelectorAll('[data-hb-up], [data-hb-dn]').forEach((btn) => btn.addEventListener('click', () => {
      const isUp = Boolean(btn.dataset.hbUp);
      const id = btn.dataset.hbUp || btn.dataset.hbDn;
      FF.Storage.updateState((s) => {
        s.habits.items.sort((a, b) => (a.order || 0) - (b.order || 0));
        const idx = s.habits.items.findIndex((x) => x.id === id);
        const swap = isUp ? idx - 1 : idx + 1;
        if (idx >= 0 && swap >= 0 && swap < s.habits.items.length) {
          [s.habits.items[idx], s.habits.items[swap]] = [s.habits.items[swap], s.habits.items[idx]];
          s.habits.items.forEach((it, i) => { it.order = i + 1; });
        }
      });
      render();
    }));

    root.querySelectorAll('[data-add-preset]').forEach((btn) => btn.addEventListener('click', () => {
      const rm = READY_MADE_HABITS[Number(btn.dataset.addPreset)];
      if (!rm) return;
      FF.Storage.updateState((s) => {
        if (!s.habits.groups.includes(rm.group)) s.habits.groups.push(rm.group);
        s.habits.items.push({
          id: FF.Utils.uid('hab'), name: rm.name, group: rm.group,
          priority: rm.priority, difficulty: rm.difficulty, reminderTime: '08:00',
          reminderEnabled: false, order: s.habits.items.length + 1, completedDates: {}
        });
      });
      FF.Utils.showToast(`Added "${rm.name}".`);
      render();
    }));
  }

  FF.Habits = { render, openHabitModal, toggleHabit, getTodayHabitProgress, calcStreak };
})();