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
    } catch (e) {
      return null;
    }
  }

  function renderHeader() {
    const st = FF.Storage.getState(), now = new Date();
    const dateEl = document.getElementById('header-date'), greetEl = document.getElementById('header-greeting'), avatarEl = document.getElementById('header-avatar');
    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const hr = now.getHours(), sal = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (greetEl) greetEl.textContent = `${sal}, ${st.profile.name || 'Friend'}`;
    if (avatarEl) avatarEl.textContent = (st.profile.name || 'N').charAt(0).toUpperCase();
  }

  function renderLiveFocusPill() {
    const slot = document.getElementById('live-focus-pill-slot'); if (!slot) return;
    const t = FF.Storage.getState().study?.timer;
    if (!t || t.status === 'idle') { slot.innerHTML = ''; return; }
    const sec = Math.max(0, t.remainingSeconds || 0), mmss = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    slot.innerHTML = `
      <div class="glass-card live-focus-pill" style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem 1rem;margin-bottom:0.9rem;">
        <div class="flex-center" style="gap:0.6rem;">
          <span class="badge-pill">${t.phase === 'break' ? 'Break' : 'Focus'}</span>
          <strong class="tabular" id="live-pill-digits" style="font-size:1.1rem;color:var(--accent-primary);">${mmss}</strong>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="live-pill-toggle">${t.status === 'running' ? 'Pause' : 'Resume'}</button>
      </div>
    `;
    slot.querySelector('#live-pill-toggle')?.addEventListener('click', () => {
      FF.Utils.haptic?.(8);
      if (t.status === 'running') FF.Study?.pauseTimer?.(); else FF.Study?.startTimer?.();
      renderLiveFocusPill();
    });
  }

  function computeDailyScore(dateStr = FF.Utils.todayStr()) {
    const st = FF.Storage.getState();
    const tasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(dateStr).filter((t) => t.type !== 'unscheduled') : [];
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const ttPts = tasks.length ? Math.round((tasksDone / tasks.length) * 25) : 15;
    const studyMins = (st.study?.sessions || []).filter((s) => s.date === dateStr).reduce((a, b) => a + b.durationMinutes, 0);
    const studyPts = Math.min(35, Math.round((studyMins / Math.max(1, st.study?.dailyTargetMinutes || 360)) * 35));
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { pct: 0 };
    const habitPts = (st.habits?.items || []).length ? Math.round((habitProg.pct / 100) * 25) : 15;
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { loggedToday: false, isRestDay: false };
    const fitPts = fitOv.loggedToday || fitOv.isRestDay ? 15 : 5;
    return { total: Math.min(100, ttPts + studyPts + habitPts + fitPts), tasksDone, tasksTotal: tasks.length, studyMins, habitPct: habitProg.pct };
  }

  function renderWidgetBody(widget, score, today) {
    const st = FF.Storage.getState();
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { isRestDay: false, loggedToday: false, totalMins7d: 0 };
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { done: 0, total: 0, pct: 0 };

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
                <strong data-device-screen-time class="tabular">${screenLabel}</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:4px;"><div class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div></div>
              </div>
              <div class="glass-subcard">
                <div class="tiny-note">Study Target</div>
                <strong class="tabular">${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:4px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
              </div>
            </div>
            <div class="glass-subcard tiny-note" style="margin-top:0.4rem;text-align:center;">All scheduled tasks aligned for today.</div>
          </div>
        `;
      }
      case 'daily_score': {
        return `
          <div class="flex-between">
            <div>
              <div class="tabular" style="font-size:2.4rem;font-weight:700;font-family:var(--font-serif);color:var(--accent-primary);">${score.total} <span style="font-size:0.95rem;color:var(--taupe);">/ 100</span></div>
              <div class="tiny-note">${score.tasksDone}/${score.tasksTotal} tasks • ${habitProg.pct}% habits</div>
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
        <div class="flex-between">
          <div><strong>${fitOv.isRestDay ? 'Rest & Recovery' : 'Movement Goal'}</strong><div class="tiny-note">${fitOv.totalMins7d}m recorded this week</div></div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="fitness">Open Fitness</button>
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
    const visibleWidgets = (st.homeLayout.widgets || []).filter((w) => w.visible && w.type !== 'quick_actions');

    // Update body & root classes so edit controls cleanly show/hide
    document.body.classList.toggle('edit-mode', homeEditMode);
    root.classList.toggle('edit-mode', homeEditMode);

    root.innerHTML = `
      <div class="home-header-row">
        <h2 class="home-title">Home</h2>
        <button type="button" class="home-edit-btn" id="home-edit-toggle-btn" aria-label="Toggle Edit Mode" title="Edit Widgets">
          ${homeEditMode ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>'}
        </button>
      </div>

      <div class="stack-md" id="home-widget-stack">
        ${visibleWidgets.map((w) => {
          const currentH = w.size === 'large' ? '340px' : w.size === 'medium' ? '220px' : '140px';
          return `
            <div class="glass-card home-widget" data-widget-id="${w.id}" style="min-height:${currentH};">
              <div class="flex-between" style="margin-bottom:0.4rem;">
                <h3 class="widget-header-title">${FF.Utils.escapeHtml(w.title)}</h3>
              </div>
              ${homeEditMode ? `
                <button type="button" class="widget-remove-btn" data-remove-widget="${w.id}" title="Remove widget" aria-label="Remove widget"></button>
                <div class="widget-resize-handle" data-resize-widget="${w.id}" title="Tap to cycle size">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                </div>
              ` : ''}
              ${renderWidgetBody(w, score, today)}
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Edit toggle
    root.querySelector('#home-edit-toggle-btn')?.addEventListener('click', () => {
      homeEditMode = !homeEditMode;
      FF.Utils.haptic?.(12);
      renderHome();
    });

    // Remove Widget Button [✕]
    root.querySelectorAll('[data-remove-widget]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.removeWidget;
        const card = btn.closest('.home-widget');
        if (card) {
          card.style.transform = 'scale(0.8)';
          card.style.opacity = '0';
          setTimeout(() => {
            FF.Storage.updateState((s) => {
              const target = s.homeLayout.widgets.find((x) => x.id === id);
              if (target) target.visible = false;
            });
            renderHome();
          }, 200);
        }
      });
    });

    // Tap to Resize Widget Handle [⤡] (Small -> Medium -> Large)
    root.querySelectorAll('[data-resize-widget]').forEach((handle) => {
      handle.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = handle.dataset.resizeWidget;
        FF.Storage.updateState((s) => {
          const target = s.homeLayout.widgets.find((x) => x.id === id);
          if (target) {
            target.size = target.size === 'small' ? 'medium' : target.size === 'medium' ? 'large' : 'small';
          }
        });
        FF.Utils.haptic?.(10);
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
      <h2 style="font-family:var(--font-serif);font-size:1.8rem;margin-bottom:0.4rem;">Welcome to Nexora</h2>
      <p class="muted-text" style="margin-bottom:1.2rem;">Your personal offline-first productivity OS.</p>
      <div class="form-group">
        <label class="form-label" for="wz-name">Your Name</label>
        <input id="wz-name" class="input-field" placeholder="e.g., Aarav" autocomplete="off">
      </div>
      <div class="form-group">
        <label class="form-label" for="wz-focus">Primary Focus</label>
        <input id="wz-focus" class="input-field" value="Deep Study & Balanced Habits">
      </div>
    `;

    function closeWizard() {
      const name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
      const focus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      FF.Storage.updateState((s) => {
        s.setupCompleted = true;
        s.profile.name = name;
        s.profile.primaryFocus = focus;
      });
      overlay.classList.add('hidden');
      renderHeader();
      FF.Navigation.goTo('home');
    }

    if (nextBtn) nextBtn.onclick = closeWizard;
    if (skipBtn) skipBtn.onclick = closeWizard;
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
    renderLiveFocusPill,
    openSetupWizard,
    refreshDeviceScreenTime
  };
})();
