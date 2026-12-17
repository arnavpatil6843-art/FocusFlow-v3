(function () {
  const FF = (window.FF = window.FF || {});
  let deviceScreenMinutes = null;
  let deviceUsagePermissionMissing = false;
  let deviceUsageRequest = null;

  function formatDeviceScreenTime(minutes) {
    const value = Math.max(0, Math.round(Number(minutes) || 0));
    return `${Math.floor(value / 60)}h ${value % 60}m`;
  }

  async function refreshDeviceScreenTime() {
    if (!FF.Native?.isNativeAndroid?.() || !FF.Native?.getAppUsageToday) return null;
    if (deviceUsageRequest) return deviceUsageRequest;
    deviceUsageRequest = (async () => {
      try {
        const result = await FF.Native.getAppUsageToday();
        if (!result?.available) return null;
        deviceUsagePermissionMissing = Boolean(result.permissionMissing);
        deviceScreenMinutes = deviceUsagePermissionMissing ? null : Math.max(0, Number(result.totalMinutes) || 0);

        document.querySelectorAll('[data-device-screen-time]').forEach((el) => {
          el.textContent = deviceUsagePermissionMissing ? 'Enable Usage Access' : formatDeviceScreenTime(deviceScreenMinutes);
        });
        document.querySelectorAll('[data-device-screen-progress]').forEach((el) => {
          el.style.width = `${Math.min(100, Math.round(((deviceScreenMinutes || 0) / 240) * 100))}%`;
        });
        return result;
      } catch (error) {
        FF.Storage?.logError?.('Device screen-time refresh', error);
        return null;
      } finally {
        deviceUsageRequest = null;
      }
    })();
    return deviceUsageRequest;
  }

  function wireTouchAura() {
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.btn, .icon-btn, .chip-btn, .mobile-nav-btn, .glass-card');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const aura = document.createElement('span');
      aura.className = 'touch-aura';
      const size = Math.max(rect.width, rect.height) * 1.8;
      aura.style.width = `${size}px`;
      aura.style.height = `${size}px`;
      aura.style.left = `${e.clientX - rect.left - size / 2}px`;
      aura.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(aura);
      setTimeout(() => aura.remove(), 480);
    }, { passive: true });
  }

  function renderHeader() {
    const st = FF.Storage.getState(), now = new Date();
    const dateEl = document.getElementById('header-date'), greetEl = document.getElementById('header-greeting'), avatarEl = document.getElementById('header-avatar');
    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const hr = now.getHours(), sal = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (greetEl) greetEl.textContent = `${sal}, ${st.profile.name || 'Friend'}`;
    if (avatarEl) avatarEl.textContent = (st.profile.name || 'N').charAt(0).toUpperCase();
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
    return { total: Math.min(100, ttPts + studyPts + habitPts + fitPts), tasksDone, tasksTotal: tasks.length, studyMins, habitPct: habitProg.pct, fitActive: fitOv.loggedToday || fitOv.isRestDay };
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), score = computeDailyScore(today);
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { done: 0, total: 0, pct: 0 };

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Home</h2>
      </div>

      <div class="grid-2" style="margin-bottom:0.9rem;">
        <div class="glass-card card-pad stack-sm" style="cursor:pointer;" data-go="study">
          <div class="flex-between">
            <span class="badge-pill badge-sage">Focus Hub</span>
            <span class="tiny-note">Today</span>
          </div>
          <div class="tabular" style="font-size:2.2rem;font-weight:700;font-family:var(--font-serif);">${(studyStats.totalMins / 60).toFixed(1)}h</div>
          <div class="tiny-note">of ${(studyStats.targetMins / 60).toFixed(1)}h Daily Goal</div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, (studyStats.totalMins / studyStats.targetMins) * 100)}%;"></div></div>
        </div>

        <div class="glass-card card-pad stack-sm" style="cursor:pointer;" data-go="analytics">
          <div class="flex-between">
            <span class="badge-pill">Daily Score</span>
            <span class="tiny-note tabular">${score.tasksDone}/${score.tasksTotal} tasks</span>
          </div>
          <div class="tabular" style="font-size:2.2rem;font-weight:700;font-family:var(--font-serif);">${score.total} <span style="font-size:1rem;color:var(--taupe);">/ 100</span></div>
          <div class="tiny-note">${habitProg.pct}% Habits Completed</div>
          <div class="progress-track"><div class="progress-fill" style="width:${score.total}%;"></div></div>
        </div>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.9rem;">
        <div class="flex-between">
          <strong>Screen Time Meter</strong>
          <span class="badge-pill" data-device-screen-time>Loading usage…</span>
        </div>
        <div class="progress-track" style="height:6px;">
          <div class="progress-fill" data-device-screen-progress style="width:0%;"></div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => FF.Navigation.goTo(b.dataset.go)));
    refreshDeviceScreenTime();
  }

  function openSetupWizard() {
    const overlay = document.getElementById('setup-wizard');
    const body = document.getElementById('wizard-body');
    const prevBtn = document.getElementById('wizard-prev-btn');
    const nextBtn = document.getElementById('wizard-next-btn');
    const skipBtn = document.getElementById('wizard-skip-btn');
    if (!overlay || !body) return;

    let step = 0;
    const st = FF.Storage.getState();
    const draft = {
      name: st.profile.name === 'Friend' ? '' : st.profile.name,
      primaryFocus: st.profile.primaryFocus || 'Deep Study & Balanced Habits'
    };

    function draw() {
      body.innerHTML = `
        <h2 class="serif-title" style="font-size:1.6rem;margin-bottom:0.4rem;">Welcome to Nexora</h2>
        <p class="muted-text" style="margin-bottom:1rem;">Let's customize your workspace.</p>
        <div class="form-group">
          <label class="form-label" for="wz-name">Your Name</label>
          <input id="wz-name" class="input-field" value="${FF.Utils.escapeHtml(draft.name)}" placeholder="e.g., Aarav" autocomplete="off">
        </div>
        <div class="form-group">
          <label class="form-label" for="wz-focus">Primary Focus</label>
          <input id="wz-focus" class="input-field" value="${FF.Utils.escapeHtml(draft.primaryFocus)}">
        </div>
      `;
      prevBtn.style.display = 'none';
      nextBtn.textContent = 'Launch Nexora';
    }

    function finish() {
      const name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
      const focus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      FF.Storage.updateState((s) => {
        s.setupCompleted = true;
        s.profile.name = name;
        s.profile.primaryFocus = focus;
      });
      overlay.style.setProperty('display', 'none', 'important');
      overlay.classList.add('hidden');
      renderHeader();
      FF.Navigation.goTo('home');
    }

    nextBtn.onclick = finish;
    skipBtn.onclick = finish;

    overlay.style.removeProperty('display');
    overlay.classList.remove('hidden');
    draw();
  }

  function init() {
    renderHeader();
    FF.Navigation.renderNavigation();
    wireTouchAura();
    refreshDeviceScreenTime();

    document.getElementById('modal-close-btn')?.addEventListener('click', FF.Utils.closeModal);
    document.getElementById('close-more-sheet')?.addEventListener('click', FF.Navigation.closeMoreSheet);
    document.getElementById('header-search-btn')?.addEventListener('click', FF.Navigation.openGlobalSearch);
    document.getElementById('header-hub-btn')?.addEventListener('click', FF.Navigation.openCommandCentre);
    document.getElementById('header-profile-btn')?.addEventListener('click', () => {
      FF.Settings?.openSubPage?.('profile');
      FF.Navigation.goTo('settings');
    });

    // Permanent Reset Lock handler
    document.getElementById('app-lock-reset-btn')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.settings.appLockEnabled = false;
        s.settings.appLockHash = '';
        s.settings.userManuallyEnabledLock = false;
      });
      document.getElementById('app-lock-overlay')?.classList.add('hidden');
      FF.Utils.showToast('App lock disabled.');
    });

    document.getElementById('app-lock-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      document.getElementById('app-lock-overlay')?.classList.add('hidden');
    });

    document.getElementById('welcome-splash')?.classList.add('fade-out');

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
