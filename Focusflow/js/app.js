(function () {
  const FF = (window.FF = window.FF || {});
  let homeEditMode = false;
  let deviceScreenMinutes = null;
  let deviceUsagePermissionMissing = false;

  function formatDeviceScreenTime(minutes) {
    const value = Math.max(0, Math.round(Number(minutes) || 0));
    return `${Math.floor(value / 60)}h ${value % 60}m`;
  }

  async function refreshDeviceScreenTime() {
    if (!FF.Native?.isNativeAndroid?.() || !FF.Native?.getAppUsageToday) return null;
    try {
      const result = await FF.Native.getAppUsageToday();
      if (!result?.available) return null;
      deviceUsagePermissionMissing = Boolean(result.permissionMissing);
      deviceScreenMinutes = deviceUsagePermissionMissing ? null : Math.max(0, Number(result.totalMinutes) || 0);

      document.querySelectorAll('[data-device-screen-time]').forEach((el) => {
        el.textContent = deviceUsagePermissionMissing ? 'Enable Usage Access' : formatDeviceScreenTime(deviceScreenMinutes);
      });
      return result;
    } catch (_) {
      return null;
    }
  }

  function renderHeader() {
    const st = FF.Storage.getState(), now = new Date();
    const dateEl = document.getElementById('header-date');
    const greetEl = document.getElementById('header-greeting');
    const avatarEl = document.getElementById('header-avatar');

    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const hr = now.getHours();
    const sal = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (greetEl) greetEl.textContent = `${sal}, ${st.profile?.name || 'Friend'}`;
    if (avatarEl) avatarEl.textContent = (st.profile?.name || 'N').charAt(0).toUpperCase();
  }

  function computeDailyScore(dateStr = FF.Utils.todayStr()) {
    const st = FF.Storage.getState();
    const tasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(dateStr).filter((t) => t.type !== 'unscheduled') : [];
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const ttPts = tasks.length ? Math.round((tasksDone / tasks.length) * 25) : 15;
    const studyMins = (st.study?.sessions || []).filter((s) => s.date === dateStr).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const studyPts = Math.min(35, Math.round((studyMins / Math.max(1, st.study?.dailyTargetMinutes || 360)) * 35));
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { pct: 0 };
    const habitPts = (st.habits?.items || []).length ? Math.round((habitProg.pct / 100) * 25) : 15;
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { loggedToday: false, isRestDay: false };
    const fitPts = fitOv.loggedToday || fitOv.isRestDay ? 15 : 5;
    return {
      total: Math.min(100, ttPts + studyPts + habitPts + fitPts),
      tasksDone,
      tasksTotal: tasks.length,
      studyMins,
      habitPct: habitProg.pct
    };
  }

  function renderWidgetBody(widget, score, today) {
    const st = FF.Storage.getState();
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { isRestDay: false, loggedToday: false, totalMins7d: 0 };
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { done: 0, total: 0, pct: 0 };
    const todayTasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(today).filter((t) => t.type !== 'unscheduled') : [];
    const remainingTasks = todayTasks.filter((t) => !t.completedDates?.[today]);
    const nextTask = remainingTasks[0];

    switch (widget.type) {
      case 'focus_hub': {
        const totalScreenMins = deviceScreenMinutes || 0;
        const screenLabel = deviceUsagePermissionMissing ? 'Enable Usage Access' : formatDeviceScreenTime(totalScreenMins);
        const studyPct = Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100));
        return `
          <div class="stack-sm">
            <div class="grid-2">
              <div class="glass-subcard">
                <div class="tiny-note">Screen Time</div>
                <strong data-device-screen-time class="tabular" style="font-size:1.05rem;">${screenLabel}</strong>
                <div class="progress-track" style="margin-top:0.4rem;height:4px;"><div class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div></div>
              </div>
              <div class="glass-subcard">
                <div class="tiny-note">Study Target</div>
                <strong class="tabular" style="font-size:1.05rem;color:var(--accent-primary);">${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h</strong>
                <div class="progress-track" style="margin-top:0.4rem;height:4px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
              </div>
            </div>
            <div class="glass-subcard tiny-note" style="text-align:center;padding:0.75rem;">All scheduled tasks aligned for today.</div>
          </div>
        `;
      }
      case 'daily_score': {
        return `
          <div class="flex-between">
            <div>
              <div class="tabular" style="font-size:2.6rem;font-weight:700;font-family:var(--font-serif);color:var(--accent-primary);line-height:1;">
                ${score.total} <span style="font-size:1rem;color:var(--taupe);">/ 100</span>
              </div>
              <div class="tiny-note" style="margin-top:0.3rem;">${score.tasksDone}/${score.tasksTotal} tasks • ${habitProg.pct}% habits</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="analytics">View Insights</button>
          </div>
        `;
      }
      case 'study': return `
        <div class="flex-between">
          <div><div class="tabular" style="font-size:1.9rem;font-weight:700;color:var(--accent-primary);">${(studyStats.totalMins / 60).toFixed(1)}h</div><div class="tiny-note">Goal: ${(studyStats.targetMins / 60).toFixed(1)}h</div></div>
          <button type="button" class="btn btn-primary btn-sm" data-go="study">Start Focus</button>
        </div>`;
      case 'fitness': return `
        <div class="stack-sm">
          <div class="flex-between">
            <strong style="color:var(--ink);">${fitOv.isRestDay ? 'Rest & Recovery' : fitOv.loggedToday ? 'Completed' : 'Move Today'}</strong>
            <span class="badge-pill badge-sage tabular">${fitOv.totalMins7d}m / 7d</span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="fitness" style="margin-top:0.35rem;">Open Fitness</button>
        </div>`;
      case 'habits': return `
        <div class="stack-sm">
          <div class="flex-between"><strong class="tabular">${habitProg.done}/${habitProg.total} completed</strong><span class="badge-pill tabular">${habitProg.pct}%</span></div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${habitProg.pct}%;"></div></div>
        </div>`;
      default: return '';
    }
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;

    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), score = computeDailyScore(today);
    const visibleWidgets = (st.homeLayout?.widgets || []).filter((w) => w.visible && w.type !== 'quick_actions');

    document.body.classList.toggle('edit-mode', homeEditMode);
    root.classList.toggle('edit-mode', homeEditMode);

    root.innerHTML = `
      <div class="home-header-row">
        <h2 class="home-title">Home</h2>
        <button type="button" class="home-edit-btn" id="home-edit-toggle-btn" aria-label="Toggle Edit Mode" title="Edit Widgets">
          <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
      </div>

      <div class="stack-md" id="home-widget-stack" style="gap:1.4rem;">
        ${visibleWidgets.map((w) => {
          const size = w.size || 'small';
          const minH = size === 'large' ? '320px' : size === 'medium' ? '220px' : '140px';
          return `
            <div class="glass-card home-widget widget-card" data-widget-id="${w.id}" style="min-height:${minH};">
              <div class="flex-between" style="margin-bottom:0.4rem;">
                <h3 style="font-size:0.84rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent-primary);margin:0;">${FF.Utils.escapeHtml(w.title)}</h3>
              </div>
              ${homeEditMode ? `
                <button type="button" class="widget-remove-btn" data-remove-widget="${w.id}" title="Remove widget"></button>
                <div class="widget-resize-handle" data-resize-widget="${w.id}" title="Tap to cycle size">
                  <svg viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                </div>
              ` : ''}
              ${renderWidgetBody(w, score, today)}
            </div>
          `;
        }).join('')}
      </div>
    `;

    root.querySelector('#home-edit-toggle-btn')?.addEventListener('click', () => {
      homeEditMode = !homeEditMode;
      FF.Utils.haptic?.(10);
      renderHome();
    });

    root.querySelectorAll('[data-remove-widget]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.removeWidget;
        FF.Storage.updateState((s) => {
          const target = s.homeLayout?.widgets?.find((x) => x.id === id);
          if (target) target.visible = false;
        });
        renderHome();
      });
    });

    root.querySelectorAll('[data-resize-widget]').forEach((handle) => {
      handle.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = handle.dataset.resizeWidget;
        FF.Storage.updateState((s) => {
          const target = s.homeLayout?.widgets?.find((x) => x.id === id);
          if (target) {
            target.size = target.size === 'small' ? 'medium' : target.size === 'medium' ? 'large' : 'small';
          }
        });
        FF.Utils.haptic?.(8);
        renderHome();
      });
    });

    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => FF.Navigation.goTo(b.dataset.go)));
    refreshDeviceScreenTime();
  }

  function openSetupWizard() {
    const overlay = document.getElementById('setup-wizard');
    const body = document.getElementById('wizard-body');
    const nextBtn = document.getElementById('wizard-next-btn');
    const skipBtn = document.getElementById('wizard-skip-btn');
    if (!overlay || !body) return;

    body.innerHTML = `
      <h2 style="font-family:var(--font-serif);font-size:1.85rem;margin-bottom:0.35rem;color:var(--ink);">Welcome to Nexora</h2>
      <p class="muted-text" style="margin-bottom:1.15rem;">Your personal offline-first productivity platform.</p>
      <div class="form-group">
        <label class="form-label" for="wz-name">Your Name</label>
        <input id="wz-name" class="input-field" placeholder="e.g., Aarav" autocomplete="off">
      </div>
      <div class="form-group">
        <label class="form-label" for="wz-focus">Primary Focus</label>
        <input id="wz-focus" class="input-field" value="Deep Study & Balanced Habits">
      </div>
    `;

    function finish() {
      const name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
      const focus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      FF.Storage.updateState((s) => {
        s.setupCompleted = true;
        s.profile = s.profile || {};
        s.profile.name = name;
        s.profile.primaryFocus = focus;
      });
      overlay.classList.add('hidden');
      renderHeader();
      FF.Navigation.goTo('home');
    }

    if (nextBtn) nextBtn.onclick = finish;
    if (skipBtn) skipBtn.onclick = finish;
    overlay.classList.remove('hidden');
  }

  function init() {
    renderHeader();
    FF.Navigation.renderNavigation();

    document.getElementById('modal-close-btn')?.addEventListener('click', FF.Utils.closeModal);
    document.getElementById('close-more-sheet')?.addEventListener('click', FF.Navigation.closeMoreSheet);
    document.getElementById('nx-edit-mode-pill')?.addEventListener('click', () => {
      homeEditMode = false;
      renderHome();
    });

    const st = FF.Storage.getState();
    if (!st.setupCompleted) {
      openSetupWizard();
    } else {
      document.getElementById('setup-wizard')?.classList.add('hidden');
      FF.Navigation.goTo('home');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  FF.App = {
    computeDailyScore,
    renderHeader,
    renderHome,
    openSetupWizard,
    refreshDeviceScreenTime
  };
})();
