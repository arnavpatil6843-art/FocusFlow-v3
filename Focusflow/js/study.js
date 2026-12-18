(function () {
  const FF = (window.FF = window.FF || {});
  let tickInterval = null;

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

  function startTickLoop() {
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = setInterval(() => {
      const st = FF.Storage.getState(), timer = st.study.timer;
      if (timer.status !== 'running' || !timer.endTimestamp) {
        clearInterval(tickInterval);
        return;
      }
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) completeCurrentPhase();
      else {
        timer.remainingSeconds = left;
        const formatted = formatMMSS(left);
        const d1 = document.getElementById('study-timer-digits');
        if (d1) d1.textContent = formatted;
        const d3 = document.getElementById('live-pill-digits');
        if (d3) d3.textContent = formatted;
      }
    }, 500);
  }

  function startTimer() {
    FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'idle') {
        t.remainingSeconds = (t.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes) * 60;
      }
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000;
      t.status = 'running';
    });
    FF.Utils.haptic?.(10);
    startTickLoop();
    render();
  }

  function pauseTimer() {
    FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'running' && t.endTimestamp) {
        t.remainingSeconds = Math.max(1, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      }
      t.status = 'paused';
      t.endTimestamp = null;
    });
    if (tickInterval) clearInterval(tickInterval);
    render();
  }

  function resetTimer() {
    if (tickInterval) clearInterval(tickInterval);
    FF.Storage.updateState((st) => {
      st.study.timer = {
        status: 'idle',
        phase: 'study',
        remainingSeconds: st.study.studyDurationMinutes * 60,
        endTimestamp: null
      };
    });
    render();
  }

  function completeCurrentPhase() {
    if (tickInterval) clearInterval(tickInterval);
    FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.phase === 'study') {
        st.study.sessions.unshift({
          id: FF.Utils.uid('std'),
          date: FF.Utils.todayStr(),
          durationMinutes: st.study.studyDurationMinutes,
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
    });
    FF.Utils.playChime?.();
    render();
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;

    const st = FF.Storage.getState(), stats = getTodayStudyStats(), timer = st.study.timer;
    const studyPct = Math.min(100, Math.round((stats.totalMins / Math.max(1, stats.targetMins)) * 100));

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Deep Focus &amp; Study</h2>
      </div>

      <!-- Bento Metric Bar -->
      <div class="study-bento-grid">
        <div class="study-bento-card">
          <div class="study-bento-head">
            <span class="study-bento-title">Daily Target</span>
            <span class="study-bento-icon">🎯</span>
          </div>
          <div>
            <div class="study-bento-val">${(stats.targetMins / 60).toFixed(1)}h</div>
            <div class="study-bento-sub">${stats.targetMins} mins planned</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
        </div>

        <div class="study-bento-card">
          <div class="study-bento-head">
            <span class="study-bento-title">Studied Today</span>
            <span class="study-bento-icon">⏱️</span>
          </div>
          <div>
            <div class="study-bento-val">${Math.floor(stats.totalMins / 60)}h ${stats.totalMins % 60}m</div>
            <div class="study-bento-sub">${studyPct}% reached</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
        </div>
      </div>

      <!-- Centered Timer Centerpiece -->
      <div class="glass-card study-timer-card">
        <span class="study-session-pill">${timer.phase === 'study' ? 'Deep Work Session' : 'Recovery Break'} • ${timer.status.toUpperCase()}</span>
        <div id="study-timer-digits" class="study-timer-display">${formatMMSS(timer.remainingSeconds)}</div>

        <!-- Presets -->
        <div class="study-preset-row">
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25 / 5</button>
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50 / 10</button>
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90 / 15</button>
        </div>

        <!-- Controls -->
        <div class="study-action-row">
          ${timer.status === 'running' ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn">Pause</button>' : `<button type="button" class="btn btn-primary" id="timer-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
          <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
        </div>
      </div>

      <!-- Settings -->
      <div class="glass-card card-pad stack-sm">
        <h3 style="font-size:1.1rem;margin:0 0 0.5rem 0;">Focus Block Duration</h3>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="std-target-hrs">Daily Target (Hours)</label>
            <input type="number" step="0.5" id="std-target-hrs" class="input-field" value="${(st.study.dailyTargetMinutes / 60).toFixed(1)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="std-study-mins">Focus Block (Mins)</label>
            <input type="number" id="std-study-mins" class="input-field" value="${st.study.studyDurationMinutes}">
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="std-save-prefs" style="margin-top:0.4rem;">Save Settings</button>
      </div>
    `;

    root.querySelector('#timer-start-btn')?.addEventListener('click', startTimer);
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);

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

    root.querySelector('#std-save-prefs')?.addEventListener('click', () => {
      const hrs = Number(root.querySelector('#std-target-hrs').value || 6);
      const sMins = Number(root.querySelector('#std-study-mins').value || 50);
      FF.Storage.updateState((s) => {
        s.study.dailyTargetMinutes = Math.round(hrs * 60);
        s.study.studyDurationMinutes = sMins;
        if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = sMins * 60;
      });
      FF.Utils.showToast('Settings saved.');
      render();
    });
  }

  FF.Study = {
    render,
    startTimer,
    pauseTimer,
    resetTimer,
    getTodayStudyStats
  };
})();
