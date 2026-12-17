(function () {
  const FF = (window.FF = window.FF || {});
  let tickInterval = null;
  let tickCounter = 0;

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function getTodayStudyStats() {
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), sessions = st.study?.sessions || [];
    const totalMins = sessions.filter((s) => s.date === today).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const targetMins = Number(st.study?.dailyTargetMinutes || 360);
    let activeDays = 0;
    for (let i = 0; i < 7; i++) if (sessions.some((s) => s.date === FF.Utils.addDays(today, -i))) activeDays++;
    return {
      totalMins,
      targetMins,
      remainingMins: Math.max(0, targetMins - totalMins),
      sessionsCount: sessions.filter((s) => s.date === today).length,
      consistencyPct: Math.round((activeDays / 7) * 100)
    };
  }

  function syncNativeFocusShield(st) {
    if (!FF.Native?.isNativeAndroid()) return;
    const t = st.study.timer, dist = st.study.distraction || {};
    const focusActive = t.status === 'running' && t.phase === 'study';
    if (focusActive && (dist.appBlockingEnabled || dist.websiteBlockingEnabled)) {
      FF.Native.startFocusBlocker(dist);
    } else {
      FF.Native.stopFocusBlocker();
    }
  }

  function startTickLoop() {
    if (tickInterval) clearInterval(tickInterval);
    tickCounter = 0;
    tickInterval = setInterval(() => {
      const st = FF.Storage.getState(), timer = st.study.timer;
      if (timer.status !== 'running' || !timer.endTimestamp) {
        clearInterval(tickInterval);
        return;
      }
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) completeCurrentPhase();
      else {
        tickCounter++;
        if (tickCounter % 10 === 0) FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; });
        else timer.remainingSeconds = left;

        const formatted = formatMMSS(left);
        const d1 = document.getElementById('study-timer-digits');
        if (d1) d1.textContent = formatted;

        // Animate circular ring stroke offset
        const ring = document.getElementById('study-dial-arc');
        if (ring) {
          const totalSecs = (timer.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes) * 60;
          const circ = 2 * Math.PI * 88;
          const pct = Math.max(0, left / totalSecs);
          ring.style.strokeDashoffset = `${circ * (1 - pct)}`;
        }
      }
    }, 500);
  }

  function startTimer(linkedTaskId = null) {
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (linkedTaskId) t.linkedTaskId = linkedTaskId;
      t.justCompletedPhase = null;
      if (t.status === 'idle') {
        t.remainingSeconds = (t.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes) * 60;
      }
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000;
      t.status = 'running';
    });
    FF.Utils.haptic?.(10);
    startTickLoop();
    syncNativeFocusShield(updated);
    render();
  }

  function startFromTask(task) {
    startTimer(task.id);
    FF.Utils.showToast(`Focus started: ${task.title}`);
  }

  function pauseTimer() {
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'running' && t.endTimestamp) {
        t.remainingSeconds = Math.max(1, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      }
      t.status = 'paused';
      t.endTimestamp = null;
    });
    FF.Utils.haptic?.(8);
    if (tickInterval) clearInterval(tickInterval);
    syncNativeFocusShield(updated);
    render();
  }

  function resetTimer() {
    if (tickInterval) clearInterval(tickInterval);
    const updated = FF.Storage.updateState((st) => {
      st.study.timer = {
        status: 'idle',
        phase: 'study',
        remainingSeconds: st.study.studyDurationMinutes * 60,
        endTimestamp: null,
        linkedTaskId: null,
        justCompletedPhase: null
      };
    });
    syncNativeFocusShield(updated);
    render();
  }

  function completeCurrentPhase() {
    if (tickInterval) clearInterval(tickInterval);
    const today = FF.Utils.todayStr();
    let completedPhase = 'study', autoNext = false;
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'idle') return;
      completedPhase = t.phase;
      autoNext = Boolean(st.study.autoStartNext);
      if (completedPhase === 'study') {
        const plannedSecs = st.study.studyDurationMinutes * 60;
        const leftSecs = t.endTimestamp ? Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)) : (t.remainingSeconds || 0);
        st.study.sessions.unshift({
          id: FF.Utils.uid('std'),
          date: today,
          durationMinutes: Math.max(1, Math.round(Math.max(60, plannedSecs - leftSecs) / 60)),
          completedAt: new Date().toISOString()
        });
        t.phase = 'break';
        t.remainingSeconds = st.study.breakDurationMinutes * 60;
      } else {
        t.phase = 'study';
        t.remainingSeconds = st.study.studyDurationMinutes * 60;
      }
      t.status = 'idle';
      t.endTimestamp = null;
      t.justCompletedPhase = completedPhase;
    });
    syncNativeFocusShield(updated);
    FF.Utils.haptic?.(16);
    FF.Utils.playChime();
    if (autoNext) startTimer();
    else render();
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;
    const st = FF.Storage.getState(), stats = getTodayStudyStats(), timer = st.study.timer, today = FF.Utils.todayStr(), dist = st.study.distraction;
    const blockedCount = (dist.blockedApps || []).length;
    const circ = 2 * Math.PI * 88;
    const totalSecs = (timer.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes) * 60;
    const leftSecs = timer.status === 'running' && timer.endTimestamp ? Math.max(0, Math.ceil((timer.endTimestamp - Date.now()) / 1000)) : (timer.remainingSeconds || totalSecs);
    const pct = Math.max(0, leftSecs / totalSecs);
    const strokeOffset = circ * (1 - pct);

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Study &amp; Focus</h2>
      </div>

      <!-- LUXURY OBSIDIAN FOCUS DIAL -->
      <div class="glass-card focus-dial-card">
        <div class="focus-dial-wrap">
          <svg class="focus-dial-svg" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
            <circle id="study-dial-arc" cx="100" cy="100" r="88" fill="none" stroke="url(#mintGoldGrad)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${strokeOffset}"/>
            <defs>
              <linearGradient id="mintGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#8CE0C1"/>
                <stop offset="100%" stop-color="#D4C4A8"/>
              </linearGradient>
            </defs>
          </svg>
          <div class="focus-dial-content">
            <span class="badge-pill badge-sage">${timer.phase === 'study' ? 'Deep Focus' : 'Recovery Break'}</span>
            <div id="study-timer-digits" class="focus-dial-digits tabular">${formatMMSS(leftSecs)}</div>
            <div class="tiny-note" style="margin:0;">${timer.status === 'running' ? 'Focus Shield Armed' : 'Ready to begin'}</div>
          </div>
        </div>

        <div class="chip-group" style="justify-content:center;margin-top:0.75rem;">
          <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25m Pomodoro</button>
          <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50m Deep Work</button>
          <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90m Flow State</button>
        </div>

        <div class="flex-center" style="justify-content:center;gap:0.75rem;margin-top:1.1rem;">
          ${timer.status === 'running' 
            ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn" style="min-width:120px;">Pause</button>' 
            : `<button type="button" class="btn btn-primary" id="timer-start-btn" style="min-width:140px;">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
          ${timer.status !== 'idle' ? '<button type="button" class="btn btn-sage" id="timer-complete-btn">Complete</button>' : ''}
          <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
        </div>
      </div>

      <!-- SHIELD STATUS CARD -->
      <div class="glass-card card-pad stack-sm" style="margin-top:0.9rem;">
        <div class="flex-between">
          <h3>Nexora Shield</h3>
          <span class="badge-pill">${blockedCount} apps protected</span>
        </div>
        <p class="tiny-note" style="margin:0;">Shield boots distracting apps to home automatically during active focus.</p>
        <div class="flex-center" style="margin-top:0.35rem;">
          <button type="button" class="btn btn-primary btn-sm" id="dist-pick-apps-btn">Choose Blocked Apps (${blockedCount})</button>
        </div>
        ${blockedCount > 0 ? `
          <div class="chip-group" style="margin-top:0.35rem;">
            ${dist.blockedApps.map((a) => `<span class="badge-pill badge-sage">${FF.Utils.escapeHtml(a.name || a.packageName || a.package)}</span>`).join('')}
          </div>` : ''}
      </div>
    `;

    root.querySelector('#timer-start-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);
    root.querySelector('#timer-complete-btn')?.addEventListener('click', completeCurrentPhase);
    root.querySelector('#dist-pick-apps-btn')?.addEventListener('click', openDeviceAppPickerModal);

    root.querySelectorAll('[data-preset-focus]').forEach((chip) => chip.addEventListener('click', () => {
      const [f, b] = chip.dataset.presetFocus.split(':').map(Number);
      FF.Storage.updateState((s) => {
        s.study.studyDurationMinutes = f;
        s.study.breakDurationMinutes = b;
        if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = f * 60;
      });
      FF.Utils.haptic?.(8);
      render();
    }));
  }

  async function openDeviceAppPickerModal() {
    FF.Utils.openModal({
      title: 'Choose Apps to Block',
      bodyHtml: `
        <div class="stack-sm" style="max-width:100%;overflow-x:hidden;">
          <input type="text" id="dev-app-search" class="input-field" placeholder="Search installed apps..." autocomplete="off">
          <div id="dev-app-list" class="app-picker-list">
            <p class="muted-text">Reading device apps...</p>
          </div>
        </div>`,
      footerHtml: '<button type="button" class="btn btn-primary" id="dev-app-done">Done</button>',
      onOpen: async (body, footer) => {
        const listEl = body.querySelector('#dev-app-list');
        const searchEl = body.querySelector('#dev-app-search');

        let rawApps = [];
        if (FF.Native?.isNativeAndroid()) {
          const res = await FF.Native.getInstalledApps();
          if (Array.isArray(res?.apps)) rawApps = res.apps;
        }

        if (!rawApps || rawApps.length === 0) {
          rawApps = [
            { name: 'YouTube', package: 'com.google.android.youtube' },
            { name: 'Instagram', package: 'com.instagram.android' },
            { name: 'Reddit', package: 'com.reddit.frontpage' },
            { name: 'Chrome', package: 'com.android.chrome' },
            { name: 'TikTok', package: 'com.zhiliaoapp.musically' },
            { name: 'Twitter / X', package: 'com.twitter.android' }
          ];
        }

        function drawApps() {
          const q = searchEl.value.trim().toLowerCase();
          const blockedSet = new Set((FF.Storage.getState().study.distraction.blockedApps || []).map((b) => (b.packageName || b.package || b.name || '').toLowerCase()));
          const filtered = rawApps.filter((a) => {
            const n = (a.name || '').toLowerCase();
            const p = (a.package || a.packageName || '').toLowerCase();
            return !q || n.includes(q) || p.includes(q);
          });

          listEl.innerHTML = filtered.map((app) => {
            const pkg = app.package || app.packageName || app.name;
            const isChecked = blockedSet.has(pkg.toLowerCase()) || blockedSet.has((app.name || '').toLowerCase());
            return `
              <label class="app-picker-item">
                <div class="app-picker-meta">
                  <div class="app-picker-name">${FF.Utils.escapeHtml(app.name)}</div>
                  <div class="app-picker-pkg">${FF.Utils.escapeHtml(pkg)}</div>
                </div>
                <span class="switch">
                  <input type="checkbox" data-pkg="${FF.Utils.escapeHtml(pkg)}" data-appname="${FF.Utils.escapeHtml(app.name)}" ${isChecked ? 'checked' : ''}>
                  <span class="switch-slider"></span>
                </span>
              </label>`;
          }).join('');

          listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
            chk.addEventListener('change', () => {
              const pkg = chk.dataset.pkg, name = chk.dataset.appname;
              FF.Storage.updateState((s) => {
                if (chk.checked) {
                  if (!s.study.distraction.blockedApps.some((x) => (x.packageName || x.package) === pkg)) {
                    s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name, packageName: pkg, package: pkg, dailyLimitMins: 30, allowedDuringFocus: false });
                  }
                } else {
                  s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => (x.packageName || x.package) !== pkg && x.name !== name);
                }
              });
              FF.Utils.haptic?.(8);
            });
          });
        }

        drawApps();
        searchEl.addEventListener('input', drawApps);
        footer.querySelector('#dev-app-done').addEventListener('click', () => {
          FF.Utils.closeModal();
          syncNativeFocusShield(FF.Storage.getState());
          render();
        });
      }
    });
  }

  FF.Study = {
    render,
    startTimer,
    startFromTask,
    pauseTimer,
    resetTimer,
    getTodayStudyStats
  };
})();
