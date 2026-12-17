(function () {
  const FF = (window.FF = window.FF || {});

  function renderScoreBreakdown(today) {
    const score = FF.App?.computeDailyScore ? FF.App.computeDailyScore(today) : { total: 0, tasksDone: 0, tasksTotal: 0, studyMins: 0, habitPct: 0 };
    return `
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;">
        <div class="flex-between">
          <div>
            <span class="badge-pill badge-sage">Daily Performance Index</span>
            <div class="tabular" style="font-size:2.4rem;font-weight:700;font-family:var(--font-serif);margin-top:0.25rem;">
              ${score.total} <span style="font-size:1rem;color:var(--taupe);">/ 100</span>
            </div>
          </div>
          <div class="tiny-note tabular">${today}</div>
        </div>
        <div class="progress-track" style="height:7px;">
          <div class="progress-fill" style="width:${score.total}%;"></div>
        </div>
        <div class="grid-4" style="margin-top:0.6rem;">
          <div class="glass-subcard">
            <div class="tiny-note">Tasks Done</div>
            <strong>${score.tasksDone} / ${score.tasksTotal}</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Study Time</div>
            <strong>${(score.studyMins / 60).toFixed(1)}h</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Habit Score</div>
            <strong>${score.habitPct}%</strong>
          </div>
          <div class="glass-subcard">
            <div class="tiny-note">Movement</div>
            <strong>${score.fitActive ? 'Done' : 'Pending'}</strong>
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
      const h = Math.max(8, Math.min(68, Math.round((mins / targetMins) * 68)));
      const isTargetMet = mins >= targetMins;

      return `
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:0.35rem;">
          <div style="height:72px;display:flex;align-items:flex-end;width:100%;">
            <div style="width:100%;height:${h}px;border-radius:6px;background:${isTargetMet ? 'var(--gold)' : 'var(--sage)'};opacity:${mins > 0 ? 0.95 : 0.22};"></div>
          </div>
          <span class="tiny-note" style="font-size:0.7rem;font-weight:700;">${dayName}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.15rem;">7-Day Study Momentum</h3>
            <div class="tiny-note">Focus blocks compared to baseline goal</div>
          </div>
          <span class="badge-pill">Goal: ${(targetMins / 60).toFixed(1)}h/day</span>
        </div>
        <div style="display:flex;gap:0.45rem;padding-top:0.75rem;">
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
