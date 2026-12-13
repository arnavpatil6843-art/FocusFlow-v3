
(function () {
  const FF = (window.FF = window.FF || {});
  let inspectedDate = null;

  function formatScreenDuration(minutes) {
    const value = Math.max(0, Math.round(Number(minutes) || 0));
    const hours = Math.floor(value / 60);
    const mins = value % 60;
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }

  function getDateRange(period, customStart, customEnd) {
    const today = FF.Utils.todayStr();
    let start = today, end = today;
    if (period === 'weekly') start = FF.Utils.addDays(today, -6);
    else if (period === 'monthly') start = FF.Utils.addDays(today, -29);
    else if (period === 'yearly') start = FF.Utils.addDays(today, -364);
    else if (period === 'custom' && customStart && customEnd) {
      start = customStart <= customEnd ? customStart : customEnd;
      end = customStart <= customEnd ? customEnd : customStart;
    }

    const dates = [];
    let cur = start, guard = 0;
    while (cur <= end && guard < 370) {
      dates.push(cur);
      cur = FF.Utils.addDays(cur, 1);
      guard++;
    }
    return dates;
  }

  function computeMetricsForDates(dates) {
    const st = FF.Storage.getState();
    const dateSet = new Set(dates);

    const studySessions = st.study.sessions.filter((s) => dateSet.has(s.date));
    const studyMins = studySessions.reduce((a, b) => a + Number(b.durationMinutes || 0), 0);

    let ttPlanned = 0, ttDone = 0, ttMissed = 0;
    dates.forEach((d) => {
      const tasks = FF.Timetable.getTasksForDate(d).filter((t) => t.type !== 'unscheduled');
      tasks.forEach((t) => {
        ttPlanned++;
        if (t.completedDates?.[d]) ttDone++;
        else if (t.missedDates?.[d]) ttMissed++;
      });
    });

    const habits = st.habits.items || [];
    let habitChecks = 0;
    const habitPossible = habits.length * dates.length;
    dates.forEach((d) => {
      habits.forEach((h) => {
        if (h.completedDates?.[d]) habitChecks++;
      });
    });

    const workoutLogs = st.fitness.logs.filter((l) => dateSet.has(l.date));
    const workoutMins = workoutLogs.reduce((a, b) => a + Number(b.durationMins || 0), 0);

    let appScreenMins = 0, manualScreenMins = 0;
    dates.forEach((d) => {
      appScreenMins += Number(st.analytics.screenTime.sessionMinutesByDate?.[d] || 0);
      manualScreenMins += Number(st.analytics.screenTime.manualLogsByDate?.[d]?.totalMins || 0);
    });

    const ttPct = ttPlanned ? Math.round((ttDone / ttPlanned) * 100) : 0;
    const habitPct = habitPossible ? Math.round((habitChecks / habitPossible) * 100) : 0;
    const studyTargetTotal = dates.length * Number(st.study.dailyTargetMinutes || 360);
    const studyPct = studyTargetTotal ? Math.min(100, Math.round((studyMins / studyTargetTotal) * 100)) : 0;
    const overallScore = Math.round((ttPct + habitPct + studyPct) / 3);

    return {
      studyMins, studySessions: studySessions.length, studyPct,
      ttPlanned, ttDone, ttMissed, ttPct,
      habitChecks, habitPct,
      workoutCount: workoutLogs.length, workoutMins,
      appScreenMins, manualScreenMins, overallScore
    };
  }

  function computeEarnedBadges() {
    const st = FF.Storage.getState();
    const badges = [];
    if (st.study.sessions.length >= 1) badges.push({ title: 'First Focus Complete', desc: 'Completed a self-study focus block.' });
    if (st.study.sessions.length >= 10) badges.push({ title: 'Steady Scholar', desc: 'Logged 10+ focus sessions.' });
    if (st.habits.items.some((h) => FF.Habits.calcStreak(h) >= 7)) badges.push({ title: '7-Day Rhythm', desc: 'Sustained a habit for 7 consecutive days.' });
    if (st.fitness.logs.length >= 3) badges.push({ title: 'Balanced Mover', desc: 'Logged 3+ movement sessions.' });
    if (st.styleStudio.items.length >= 3) badges.push({ title: 'Curated Wardrobe', desc: 'Organised wardrobe items in StyleStudio.' });
    return badges;
  }

  function deltaBadge(curVal, prevVal, suffix = '') {
    const diff = curVal - prevVal;
    if (diff === 0) return `<span class="tiny-note">No change vs prior</span>`;
    const arrow = diff > 0 ? '&#9650;' : '&#9660;';
    const color = diff > 0 ? 'var(--success)' : 'var(--danger)';
    return `<div class="tiny-note tabular" style="color:${color};font-weight:700;">${arrow} ${diff > 0 ? '+' : ''}${diff}${suffix} vs prior</div>`;
  }

  function drawComparisonChart(canvasId, detailSlotId, dates, st) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cs = getComputedStyle(document.documentElement);
    const gold = cs.getPropertyValue('--gold').trim() || '#C5A46D';
    const olive = cs.getPropertyValue('--olive').trim() || '#8E9B80';
    const taupe = cs.getPropertyValue('--taupe').trim() || '#76685A';

    const cw = canvas.clientWidth || 300;
    const ch = 200;
    canvas.width = cw;
    canvas.height = ch;

    ctx.clearRect(0, 0, cw, ch);
    const sample = dates.slice(-14);
    const barW = Math.max(10, Math.floor((cw - 36) / Math.max(1, sample.length)) - 6);
    const maxVal = Math.max(
      60,
      ...sample.map((d) => st.study.sessions.filter((s) => s.date === d).reduce((a, b) => a + b.durationMinutes, 0))
    );

    const hitboxes = [];
    sample.forEach((d, idx) => {
      const mins = st.study.sessions.filter((s) => s.date === d).reduce((a, b) => a + b.durationMinutes, 0);
      const barH = Math.max(4, Math.round(((ch - 48) * mins) / maxVal));
      const x = 18 + idx * (barW + 6);
      const y = ch - 28 - barH;

      ctx.fillStyle = d === inspectedDate ? '#FFFDF9' : (mins >= st.study.dailyTargetMinutes ? gold : olive);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, barW, barH, 4);
      else ctx.rect(x, y, barW, barH);
      ctx.fill();

      ctx.fillStyle = taupe;
      ctx.font = '10px sans-serif';
      ctx.fillText(d.slice(8), x, ch - 10);

      hitboxes.push({ date: d, x1: x - 3, x2: x + barW + 3 });
    });

    canvas.onclick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ev.clientX - rect.left;
      const hit = hitboxes.find((b) => clickX >= b.x1 && clickX <= b.x2);
      if (!hit) return;
      inspectedDate = hit.date;
      FF.Utils.haptic?.(8);
      const slot = document.getElementById(detailSlotId);
      if (slot) {
        const m = computeMetricsForDates([hit.date]);
        slot.innerHTML = `
          <div class="glass-subcard" style="margin-top:0.55rem;border-left:3px solid var(--gold);">
            <strong>${FF.Utils.formatDateDisplay(hit.date)}</strong>
            <div class="tiny-note tabular">Study: ${(m.studyMins / 60).toFixed(1)}h (${m.studySessions} blocks) • Tasks: ${m.ttDone}/${m.ttPlanned} • Habits: ${m.habitChecks} • Workouts: ${m.workoutCount}</div>
          </div>
        `;
      }
      drawComparisonChart(canvasId, detailSlotId, dates, st);
    };
  }

  async function hydrateNativeScreenTime(slot) {
    if (!slot || !FF.Native?.isNativeAndroid()) return;
    const res = await FF.Native.getAppUsageToday();
    if (!res.available) return;
    if (res.permissionMissing) {
      slot.innerHTML = `<div class="glass-subcard flex-between"><span class="tiny-note" style="margin:0;">Grant Usage Access for per-app screen time.</span><button type="button" class="btn btn-sage btn-sm" id="an-grant-usage">Grant</button></div>`;
      slot.querySelector('#an-grant-usage')?.addEventListener('click', () => FF.Native.openUsageStatsSettings());
      return;
    }
    const apps = res.apps || [];
    slot.innerHTML = `
      <div class="tiny-note tabular" style="font-weight:700;">Device Usage Today: ${formatScreenDuration(res.totalMinutes)}</div>
      ${apps.slice(0, 6).map((a) => `<div class="glass-subcard flex-between"><span>${FF.Utils.escapeHtml(a.name)}</span><strong class="tabular">${formatScreenDuration(a.minutes)}</strong></div>`).join('')}
    `;
  }

  function render() {
    const root = document.getElementById('view-analytics');
    if (!root) return;
    const st = FF.Storage.getState();
    const an = st.analytics;
    const dates = getDateRange(an.reportPeriod, an.customStart, an.customEnd);
    const prevDates = getDateRange('custom', FF.Utils.addDays(dates[0], -dates.length), FF.Utils.addDays(dates[0], -1));

    const cur = computeMetricsForDates(dates);
    const prev = computeMetricsForDates(prevDates);
    const studyDeltaMins = cur.studyMins - prev.studyMins;
    const badges = computeEarnedBadges();
    const vis = an.visibleSections || ['overall', 'study', 'timetable', 'habits', 'fitness', 'screentime', 'insights', 'badges'];

    const sectionOptions = {
      overall: 'Overall', study: 'Study Chart', timetable: 'Timetable',
      habits: 'Habits', fitness: 'Fitness', screentime: 'Screen Time',
      insights: 'Insights', badges: 'Badges'
    };

    const insightsList = [];
    if (studyDeltaMins >= 0) insightsList.push(`Study volume rose by ${(studyDeltaMins / 60).toFixed(1)}h vs the prior ${dates.length}-day window.`);
    else insightsList.push(`Study volume is ${Math.abs(studyDeltaMins / 60).toFixed(1)}h lower than the prior ${dates.length}-day window.`);
    if (an.insightLevel === 'detailed') {
      insightsList.push(`Timetable completion: ${cur.ttPct}% (${cur.ttDone} completed, ${cur.ttMissed} missed).`);
      insightsList.push(`Habits consistency: ${cur.habitPct}% across ${dates.length} day(s).`);
      insightsList.push(`Fitness movement: ${cur.workoutMins} minutes across ${cur.workoutCount} session(s).`);
    }

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Analytics</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="an-log-st-btn">+ Log Screen Time</button>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.85rem;">
        <div class="flex-between">
          <div class="chip-group">
            ${['daily', 'weekly', 'monthly', 'yearly', 'custom'].map((p) => `
              <button type="button" class="chip-btn ${an.reportPeriod === p ? 'active' : ''}" data-an-period="${p}">${p.charAt(0).toUpperCase() + p.slice(1)}</button>
            `).join('')}
          </div>
          <div class="chip-group">
            <button type="button" class="chip-btn ${an.insightLevel === 'basic' ? 'active' : ''}" data-an-insight="basic">Basic</button>
            <button type="button" class="chip-btn ${an.insightLevel === 'detailed' ? 'active' : ''}" data-an-insight="detailed">Detailed</button>
          </div>
        </div>
        ${an.reportPeriod === 'custom' ? `
          <div class="form-row" style="margin-top:0.4rem;">
            <input type="date" id="an-cust-start" class="input-field" value="${an.customStart}">
            <input type="date" id="an-cust-end" class="input-field" value="${an.customEnd}">
          </div>
        ` : ''}
        <div class="chip-group" style="margin-top:0.3rem;">
          ${Object.entries(sectionOptions).map(([k, lbl]) => `
            <button type="button" class="chip-btn ${vis.includes(k) ? 'active' : ''}" data-an-sec="${k}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      ${vis.includes('overall') ? `
        <div class="grid-4" style="margin-bottom:0.85rem;">
          <div class="glass-card card-pad"><div class="tiny-note">Overall Score</div><div class="tabular" style="font-size:1.5rem;font-weight:700;">${cur.overallScore}/100</div>${deltaBadge(cur.overallScore, prev.overallScore, ' pts')}</div>
          <div class="glass-card card-pad"><div class="tiny-note">Study Time</div><div class="tabular" style="font-size:1.5rem;font-weight:700;">${(cur.studyMins / 60).toFixed(1)}h</div>${deltaBadge(Math.round((cur.studyMins / 60) * 10) / 10, Math.round((prev.studyMins / 60) * 10) / 10, 'h')}</div>
          <div class="glass-card card-pad"><div class="tiny-note">Timetable Rate</div><div class="tabular" style="font-size:1.5rem;font-weight:700;">${cur.ttPct}%</div>${deltaBadge(cur.ttPct, prev.ttPct, '%')}</div>
          <div class="glass-card card-pad"><div class="tiny-note">Habits Rate</div><div class="tabular" style="font-size:1.5rem;font-weight:700;">${cur.habitPct}%</div>${deltaBadge(cur.habitPct, prev.habitPct, '%')}</div>
        </div>
      ` : ''}

      <div class="grid-2" style="margin-bottom:0.85rem;">
        ${vis.includes('study') ? `
          <div class="glass-card card-pad">
            <h3>Study Pattern (Tap Any Bar)</h3>
            <canvas id="an-study-canvas" class="chart-canvas" style="cursor:pointer;"></canvas>
            <div id="an-bar-detail-slot"><p class="tiny-note">Tap a bar above to inspect that day's breakdown.</p></div>
          </div>
        ` : ''}

        ${vis.includes('screentime') ? `
          <div class="glass-card card-pad stack-sm">
            <h3>Screen-Time Analytics</h3>
            <div class="glass-subcard flex-between"><span>FocusFlow Active Time</span><strong class="tabular">${formatScreenDuration(cur.appScreenMins)}</strong></div>
            <div class="glass-subcard flex-between"><span>Manual Device Logged</span><strong class="tabular">${formatScreenDuration(cur.manualScreenMins)}</strong></div>
            <div id="an-native-usage-slot" class="stack-sm">
              <p class="tiny-note">Per-app Android screen time activates inside the Android APK.</p>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="grid-2">
        ${vis.includes('insights') ? `
          <div class="glass-card card-pad stack-sm">
            <h3>Insights</h3>
            ${insightsList.map((txt) => `<div class="glass-subcard">${FF.Utils.escapeHtml(txt)}</div>`).join('')}
          </div>
        ` : ''}

        ${vis.includes('badges') ? `
          <div class="glass-card card-pad stack-sm">
            <h3>Earned Badges</h3>
            ${badges.length === 0 ? '<p class="muted-text">Complete focus blocks, habits, and workouts to earn badges.</p>' : badges.map((b) => `
              <div class="glass-subcard">
                <span class="badge-pill">Badge</span>
                <strong style="margin-left:0.4rem;">${FF.Utils.escapeHtml(b.title)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(b.desc)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;

    if (vis.includes('study')) drawComparisonChart('an-study-canvas', 'an-bar-detail-slot', dates, st);
    if (vis.includes('screentime')) hydrateNativeScreenTime(root.querySelector('#an-native-usage-slot'));

    root.querySelectorAll('[data-an-period]').forEach((b) => b.addEventListener('click', () => { FF.Storage.updateState((s) => { s.analytics.reportPeriod = b.dataset.anPeriod; }); render(); }));
    root.querySelectorAll('[data-an-insight]').forEach((b) => b.addEventListener('click', () => { FF.Storage.updateState((s) => { s.analytics.insightLevel = b.dataset.anInsight; }); render(); }));
    root.querySelectorAll('[data-an-sec]').forEach((b) => b.addEventListener('click', () => {
      const sec = b.dataset.anSec;
      FF.Storage.updateState((s) => {
        const arr = s.analytics.visibleSections || [];
        s.analytics.visibleSections = arr.includes(sec) ? arr.filter((x) => x !== sec) : [...arr, sec];
      });
      render();
    }));
    root.querySelector('#an-cust-start')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.analytics.customStart = e.target.value; }); render(); });
    root.querySelector('#an-cust-end')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.analytics.customEnd = e.target.value; }); render(); });
    root.querySelector('#an-log-st-btn')?.addEventListener('click', () => {
      const today = FF.Utils.todayStr();
      FF.Utils.openModal({
        title: 'Log Daily Device Screen Time',
        bodyHtml: `<div class="form-group"><label class="form-label" for="st-log-mins">Total Screen Time (Minutes)</label><input type="number" id="st-log-mins" class="input-field" min="0" max="1440" value="${st.analytics.screenTime.manualLogsByDate?.[today]?.totalMins || 120}"></div>`,
        footerHtml: '<button type="button" class="btn btn-primary" id="st-log-save">Save</button>',
        onOpen: (body, footer) => footer.querySelector('#st-log-save').addEventListener('click', () => {
          const mins = Math.max(0, Number(body.querySelector('#st-log-mins').value || 0));
          FF.Storage.updateState((s) => { s.analytics.screenTime.manualLogsByDate[today] = { totalMins: mins }; });
          FF.Utils.closeModal();
          render();
        })
      });
    });
  }

  FF.Analytics = { render, computeMetricsForDates };
})();
