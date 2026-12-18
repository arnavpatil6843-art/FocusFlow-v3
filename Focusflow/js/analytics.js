(function () {
  const FF = (window.FF = window.FF || {});

  function renderScoreBreakdown(today) {
    const score = FF.App?.computeDailyScore ? FF.App.computeDailyScore(today) : { total: 0, tasksDone: 0, tasksTotal: 0, studyMins: 0, habitPct: 0 };
    return `
      <div class="glass-card card-pad stack-md" style="margin-bottom:1.25rem;">
        <div class="flex-between">
          <div>
            <span class="badge-pill badge-sage">Daily Performance Index</span>
            <div class="tabular" style="font-size:2.8rem;font-weight:700;font-family:var(--font-serif);color:var(--accent-primary);margin-top:0.35rem;line-height:1;">
              ${score.total} <span style="font-size:1.05rem;color:var(--taupe);">/ 100</span>
            </div>
          </div>
          <div class="tiny-note tabular">${today}</div>
        </div>

        <div class="progress-track" style="height:7px;">
          <div class="progress-fill" style="width:${score.total}%;"></div>
        </div>

        <!-- 2x2 Balanced Bento Grid on Mobile -->
        <div class="grid-2" style="margin-top:0.4rem;">
          <div class="glass-subcard">
            <div class="tiny-note">Tasks Done</div>
            <strong style="font-size:1.15rem;color:var(--ink);">${score.tasksDone} / ${score.tasksTotal}</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Study Time</div>
            <strong style="font-size:1.15rem;color:var(--accent-primary);">${(score.studyMins / 60).toFixed(1)}h</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Habit Score</div>
            <strong style="font-size:1.15rem;color:var(--accent-tertiary);">${score.habitPct}%</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Movement</div>
            <strong style="font-size:1.15rem;color:var(--ink);">${score.fitActive ? 'Done' : 'Pending'}</strong>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudyMomentum(today) {
    const st = FF.Storage.getState();
    const sessions = st.study?.sessions || [];
    const targetMins = Math.max(60, st.study?.dailyTargetMinutes || 360);

    const bars = Array.from({ length: 7 }, (_, i) => {
      const d = FF.Utils.addDays(today, i - 6);
      const dayName = new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' });
      const mins = sessions.filter((s) => s.date === d).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
      const h = Math.max(10, Math.min(76, Math.round((mins / targetMins) * 76)));
      const isTargetMet = mins >= targetMins;

      return `
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:0.45rem;">
          <div style="height:80px;display:flex;align-items:flex-end;width:100%;">
            <div style="width:100%;height:${h}px;border-radius:6px;background:${isTargetMet ? 'var(--accent-primary)' : 'var(--accent-secondary)'};opacity:${mins > 0 ? 0.95 : 0.25};"></div>
          </div>
          <span class="tiny-note" style="font-size:0.75rem;font-weight:700;">${dayName}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="glass-card card-pad stack-md" style="margin-bottom:1.25rem;">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.2rem;margin:0 0 0.2rem 0;">7-Day Study Momentum</h3>
            <div class="tiny-note">Focus blocks compared to baseline goal</div>
          </div>
          <span class="badge-pill">Goal: ${(targetMins / 60).toFixed(1)}h/day</span>
        </div>
        <div style="display:flex;gap:0.55rem;padding-top:0.85rem;">
          ${bars}
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('view-analytics');
    if (!root) return;
    const today = FF.Utils.todayStr();

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Analytics &amp; Insights</h2>
      </div>
      ${renderScoreBreakdown(today)}
      ${renderStudyMomentum(today)}
    `;
  }

  FF.Analytics = { render };
})();
