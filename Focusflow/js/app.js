
(function () {
  const FF = (window.FF = window.FF || {});
  let screenTimeExpanded = false;
  let homeEditMode = false;

  let ambientRaf = null;
  let ambientCanvas = null;
  let ambientCtx = null;
  let motes = [];
  let pointerPos = { x: -9999, y: -9999 };
  let wavePhase = 0;
  let scrollPauseUntil = 0;

  const WIDGET_LIBRARY_TEMPLATES = [
    { key: 'focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Screen time + Study meter + Next 2 tasks', size: 'medium', config: {} },
    { key: 'daily_score', type: 'daily_score', title: 'Daily Progress Score', desc: '0–100 score + 3 visual rings', size: 'medium', config: {} },
    { key: 'tt_today', type: 'timetable', title: "Today's Timetable", desc: 'Tasks with completion toggles', size: 'medium', config: { filter: 'today', hideCompleted: false, showNotes: false, showPriority: true, maxItems: 5 } },
    { key: 'next_task', type: 'next_task', title: 'Next Upcoming Task', desc: 'Quick complete & focus launch', size: 'small', config: {} },
    { key: 'study', type: 'study', title: 'Study Dial', desc: 'Circular progress dial & timer status', size: 'small', config: {} },
    { key: 'fitness', type: 'fitness', title: 'Fitness & Recovery', desc: '7-day visual movement dots', size: 'small', config: {} },
    { key: 'habits', type: 'habits', title: 'Habit Rhythm', desc: 'Progress bar & 7-day dot matrix', size: 'small', config: {} },
    { key: 'screentime', type: 'screentime', title: 'Screen-Time Meter', desc: 'Visual usage bar & details', size: 'small', config: {} },
    { key: 'consistency', type: 'consistency', title: '7-Day Momentum', desc: 'Mini 7-bar study sparkline chart', size: 'small', config: {} },
    { key: 'styleStudio', type: 'styleStudio', title: 'StyleStudio Outfit', desc: 'Today’s outfit swatches & count', size: 'small', config: {} },
    { key: 'tt_rem', type: 'timetable', title: 'Remaining Schedule', desc: 'Incomplete tasks left today', size: 'medium', config: { filter: 'remaining', hideCompleted: true, showNotes: true, showPriority: true, maxItems: 5 } },
    { key: 'tt_coach', type: 'timetable', title: 'Coaching Schedule', desc: 'Recurring coaching entries', size: 'small', config: { filter: 'coaching', hideCompleted: false, showNotes: true, showPriority: false, maxItems: 4 } }
  ];

  function ensureAmbientCanvas() {
    if (ambientCanvas) return;
    ambientCanvas = document.createElement('canvas');
    ambientCanvas.id = 'ff-ambient-canvas';
    ambientCanvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(ambientCanvas, document.body.firstChild);
    ambientCtx = ambientCanvas.getContext('2d');

    const resize = () => {
      // Capped at 1x resolution for zero-lag Android performance
      ambientCanvas.width = window.innerWidth;
      ambientCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', () => { scrollPauseUntil = Date.now() + 180; }, { passive: true });

    motes = Array.from({ length: 22 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 2 + Math.random() * 4,
      vy: 0.25 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.16 + Math.random() * 0.30,
      hue: Math.random() > 0.4 ? '197, 164, 109' : '255, 253, 249'
    }));
  }

  function syncAmbientCanvas() {
    ensureAmbientCanvas();
    if (ambientRaf) {
      cancelAnimationFrame(ambientRaf);
      ambientRaf = null;
    }

    const st = FF.Storage.getState();
    const disabled = Boolean(st.settings.reducedMotion || !st.settings.animationsEnabled);
    const fx = disabled ? 'none' : (st.settings.signatureAnimation || 'all');
    const drawWaves = fx === 'all' || fx === 'silk-wave';
    const drawMotes = fx === 'all' || fx === 'motes';

    if (!drawWaves && !drawMotes) {
      ambientCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      return;
    }

    let lastTick = 0;
    function frame(ts) {
      ambientRaf = requestAnimationFrame(frame);
      if (document.visibilityState === 'hidden' || Date.now() < scrollPauseUntil) return;
      if (ts - lastTick < 32) return; // ~30fps smooth & battery-friendly
      lastTick = ts;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ambientCtx.clearRect(0, 0, w, h);

      if (drawWaves) {
        wavePhase += 0.012;
        const waves = [
          { yBase: h * 0.70, amp: 28, freq: 0.0042, speed: 1, color: 'rgba(197, 164, 109, 0.15)', width: 2.5 },
          { yBase: h * 0.78, amp: 36, freq: 0.0033, speed: -0.75, color: 'rgba(142, 155, 128, 0.16)', width: 2 }
        ];
        waves.forEach((wv) => {
          ambientCtx.beginPath();
          for (let x = 0; x <= w + 36; x += 36) {
            const y = wv.yBase + Math.sin(x * wv.freq + wavePhase * wv.speed) * wv.amp;
            if (x === 0) ambientCtx.moveTo(x, y);
            else ambientCtx.lineTo(x, y);
          }
          ambientCtx.strokeStyle = wv.color;
          ambientCtx.lineWidth = wv.width;
          ambientCtx.stroke();
        });
      }

      if (drawMotes) {
        motes.forEach((m) => {
          const dx = m.x - pointerPos.x;
          const dy = m.y - pointerPos.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 100 && dist > 1) {
            const force = (100 - dist) / 100;
            m.x += (dx / dist) * force * 2;
            m.y += (dy / dist) * force * 2;
          }
          m.y -= m.vy;
          m.x += m.vx;
          if (m.y < -15) { m.y = h + 15; m.x = Math.random() * w; }
          if (m.x < -15) m.x = w + 15;
          if (m.x > w + 15) m.x = -15;

          ambientCtx.beginPath();
          ambientCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ambientCtx.fillStyle = `rgba(${m.hue}, ${m.alpha})`;
          ambientCtx.fill();
        });
      }
    }

    ambientRaf = requestAnimationFrame(frame);
  }

  function wirePointerFx() {
    let activeCard = null;
    let rafPending = false;
    let lastEv = null;

    function processMove() {
      rafPending = false;
      if (!lastEv) return;
      const e = lastEv;
      pointerPos = { x: e.clientX, y: e.clientY };

      const hasSpec = document.body.classList.contains('fx-specular');
      const hasTilt = document.body.classList.contains('fx-tilt') && !homeEditMode;
      if (!hasSpec && !hasTilt) return;

      const card = e.target?.closest('.main-content .glass-card');
      if (activeCard && activeCard !== card) {
        activeCard.style.setProperty('--rx', '0deg');
        activeCard.style.setProperty('--ry', '0deg');
      }
      activeCard = card;
      if (!card) return;

      const r = card.getBoundingClientRect();
      const px = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
      const py = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;

      if (hasSpec) {
        card.style.setProperty('--mx', `${px}%`);
        card.style.setProperty('--my', `${py}%`);
      }
      if (hasTilt) {
        const ry = ((px - 50) / 50) * 3;
        const rx = ((50 - py) / 50) * 3;
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      }
    }

    document.addEventListener('pointermove', (e) => {
      lastEv = e;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(processMove);
      }
    });

    const resetTilt = () => {
      pointerPos = { x: -9999, y: -9999 };
      if (activeCard) {
        activeCard.style.setProperty('--rx', '0deg');
        activeCard.style.setProperty('--ry', '0deg');
        activeCard = null;
      }
    };
    window.addEventListener('pointerup', resetTilt);
  }

  function setHomeEditMode(flag) {
    homeEditMode = Boolean(flag);
  }

  function computeDailyScore(dateStr = FF.Utils.todayStr()) {
    const st = FF.Storage.getState();
    const tasks = FF.Timetable?.getTasksForDate
      ? FF.Timetable.getTasksForDate(dateStr).filter((t) => t.type !== 'unscheduled')
      : [];
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const ttPts = tasks.length ? Math.round((tasksDone / tasks.length) * 25) : 15;

    const studyMins = (st.study?.sessions || []).filter((s) => s.date === dateStr).reduce((a, b) => a + b.durationMinutes, 0);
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
      habitPct: habitProg.pct,
      fitActive: fitOv.loggedToday || fitOv.isRestDay
    };
  }

  function svgRing(pct, label, valueText) {
    const r = 30;
    const c = 2 * Math.PI * r;
    const offset = c - (Math.max(0, Math.min(100, pct)) / 100) * c;
    return `
      <div class="ring-wrap">
        <svg viewBox="0 0 76 76" aria-hidden="true">
          <circle cx="38" cy="38" r="${r}" fill="none" stroke="rgba(var(--taupe-rgb),0.16)" stroke-width="6.5"/>
          <circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--gold)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"/>
        </svg>
        <div class="ring-center tabular">
          <span>${FF.Utils.escapeHtml(valueText)}</span>
          <span style="font-size:0.62rem;color:var(--taupe);">${FF.Utils.escapeHtml(label)}</span>
        </div>
      </div>
    `;
  }

  function renderHeader() {
    const st = FF.Storage.getState();
    const now = new Date();
    const dateEl = document.getElementById('header-date');
    const greetEl = document.getElementById('header-greeting');
    const avatarEl = document.getElementById('header-avatar');

    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const hr = now.getHours();
    const sal = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (greetEl) greetEl.textContent = `${sal}, ${st.profile.name || 'Friend'}`;
    if (avatarEl) avatarEl.textContent = (st.profile.name || 'F').charAt(0).toUpperCase();
  }

  // Persistent Floating Live Focus Pill across dashboards (#17)
  function renderLiveFocusPill() {
    const slot = document.getElementById('live-focus-pill-slot');
    if (!slot) return;
    const st = FF.Storage.getState();
    const t = st.study?.timer;
    if (!t || t.status === 'idle') {
      slot.innerHTML = '';
      return;
    }
    const sec = Math.max(0, t.remainingSeconds || 0);
    const mmss = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const phaseLabel = t.phase === 'break' ? 'Break' : 'Focus';

    slot.innerHTML = `
      <div class="glass-card live-focus-pill">
        <div class="flex-center">
          <span class="badge-pill badge-sage">${phaseLabel}</span>
          <strong class="tabular" id="live-pill-digits" style="font-size:1rem;">${mmss}</strong>
        </div>
        <div class="flex-center">
          <button type="button" class="btn btn-ghost btn-sm" id="live-pill-toggle">${t.status === 'running' ? 'Pause' : 'Resume'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="live-pill-standby">StandBy</button>
        </div>
      </div>
    `;
    slot.querySelector('#live-pill-toggle')?.addEventListener('click', () => {
      FF.Utils.haptic?.(8);
      if (t.status === 'running') FF.Study?.pauseTimer?.();
      else FF.Study?.startTimer?.();
      renderLiveFocusPill();
    });
    slot.querySelector('#live-pill-standby')?.addEventListener('click', () => FF.Study?.enterStandBy?.());
  }

  function getSmartLayoutSuggestion() {
    const st = FF.Storage.getState();
    if (st.homeLayout.mode !== 'automatic') return null;
    const hr = new Date().getHours();
    const slotKey = hr < 11 ? 'morning' : hr < 17 ? 'focus' : 'evening';
    if (st.homeLayout.dismissedSuggestionKey === `${FF.Utils.todayStr()}_${slotKey}`) return null;

    if (slotKey === 'morning') {
      return { key: `${FF.Utils.todayStr()}_${slotKey}`, label: 'Morning Routine: Focus Hub, Habits & Timetable at top.', orderTypes: ['focus_hub', 'habits', 'timetable', 'next_task', 'daily_score', 'study', 'fitness', 'screentime', 'consistency', 'styleStudio'] };
    }
    if (slotKey === 'focus') {
      return { key: `${FF.Utils.todayStr()}_${slotKey}`, label: 'Deep Work: Focus Hub, Study Dial & Next Task first.', orderTypes: ['focus_hub', 'study', 'next_task', 'timetable', 'daily_score', 'habits', 'fitness', 'consistency', 'screentime', 'styleStudio'] };
    }
    return { key: `${FF.Utils.todayStr()}_${slotKey}`, label: 'Evening Review: Daily Score, Momentum & Fitness first.', orderTypes: ['focus_hub', 'daily_score', 'consistency', 'fitness', 'habits', 'study', 'timetable', 'screentime', 'styleStudio', 'next_task'] };
  }

  function createWidgetFromTemplate(tpl) {
    return {
      id: FF.Utils.uid(`w_${tpl.type}`),
      type: tpl.type,
      title: tpl.title,
      size: tpl.size || 'small',
      tall: false,
      visible: true,
      config: JSON.parse(JSON.stringify(tpl.config || {}))
    };
  }

  function openWidgetConfigModal(widgetId) {
    const st = FF.Storage.getState();
    const w = st.homeLayout.widgets.find((x) => x.id === widgetId);
    if (!w) return;
    FF.Utils.openModal({
      title: `Configure: ${w.title}`,
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="wcfg-title">Widget Title</label>
            <input id="wcfg-title" class="input-field" value="${FF.Utils.escapeHtml(w.title)}">
          </div>
          ${w.type === 'timetable' ? `
            <div class="form-group">
              <label class="form-label" for="wcfg-filter">Task Filter</label>
              <select id="wcfg-filter" class="input-field">
                <option value="today" ${w.config?.filter === 'today' ? 'selected' : ''}>All Today Tasks</option>
                <option value="remaining" ${w.config?.filter === 'remaining' ? 'selected' : ''}>Remaining Incomplete Only</option>
                <option value="coaching" ${w.config?.filter === 'coaching' ? 'selected' : ''}>Coaching Entries Only</option>
              </select>
            </div>
            <label class="switch-row"><span>Hide Completed Tasks</span><span class="switch"><input type="checkbox" id="wcfg-hide-done" ${w.config?.hideCompleted ? 'checked' : ''}><span class="switch-slider"></span></span></label>
            <label class="switch-row"><span>Show Priority</span><span class="switch"><input type="checkbox" id="wcfg-prio" ${w.config?.showPriority ? 'checked' : ''}><span class="switch-slider"></span></span></label>
            <label class="switch-row"><span>Show Notes</span><span class="switch"><input type="checkbox" id="wcfg-notes" ${w.config?.showNotes ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          ` : ''}
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="wcfg-save">Save Widget</button>',
      onOpen: (wb, wf) => wf.querySelector('#wcfg-save').addEventListener('click', () => {
        FF.Storage.updateState((s) => {
          const target = s.homeLayout.widgets.find((x) => x.id === w.id);
          if (target) {
            target.title = wb.querySelector('#wcfg-title').value.trim() || target.title;
            if (target.type === 'timetable') {
              target.config = {
                ...target.config,
                filter: wb.querySelector('#wcfg-filter').value,
                hideCompleted: wb.querySelector('#wcfg-hide-done').checked,
                showPriority: wb.querySelector('#wcfg-prio').checked,
                showNotes: wb.querySelector('#wcfg-notes').checked
              };
            }
          }
        });
        FF.Utils.closeModal();
        renderHome();
      })
    });
  }

  function startLibraryDragToHome(tpl, startEvent) {
    const startX = startEvent.clientX;
    const startY = startEvent.clientY;
    let started = false;
    let ghost = null;
    let dropTargetId = null;

    function clearHighlights() {
      document.querySelectorAll('.widget-drop-target').forEach((el) => el.classList.remove('widget-drop-target'));
    }

    function onMove(ev) {
      if (!started && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) {
        started = true;
        FF.Utils.closeModal();
        ghost = document.createElement('div');
        ghost.className = 'glass-card widget-card widget-drag-ghost';
        ghost.style.width = '220px';
        ghost.innerHTML = `<strong>${FF.Utils.escapeHtml(tpl.title)}</strong><div class="tiny-note">Drop on Home</div>`;
        document.body.appendChild(ghost);
      }
      if (!started || !ghost) return;
      ghost.style.left = `${ev.clientX - 110}px`;
      ghost.style.top = `${ev.clientY - 36}px`;

      clearHighlights();
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const card = under?.closest('[data-widget-id], #home-widget-add-tile');
      if (card) {
        card.classList.add('widget-drop-target');
        dropTargetId = card.dataset.widgetId || '__END__';
      } else {
        dropTargetId = '__END__';
      }
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      clearHighlights();
      if (ghost) ghost.remove();
      if (!started) return;

      const newWidget = createWidgetFromTemplate(tpl);
      FF.Storage.updateState((s) => {
        if (!dropTargetId || dropTargetId === '__END__') s.homeLayout.widgets.push(newWidget);
        else {
          const idx = s.homeLayout.widgets.findIndex((w) => w.id === dropTargetId);
          if (idx >= 0) s.homeLayout.widgets.splice(idx, 0, newWidget);
          else s.homeLayout.widgets.push(newWidget);
        }
      });
      FF.Utils.showToast(`Added "${tpl.title}".`);
      renderHome();
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function openWidgetLibraryModal() {
    const st = FF.Storage.getState();
    const hiddenWidgets = (st.homeLayout.widgets || []).filter((w) => !w.visible && w.type !== 'quick_actions');

    FF.Utils.openModal({
      title: 'Widget Library',
      bodyHtml: `
        <div class="stack-md">
          ${hiddenWidgets.length > 0 ? `
            <div class="stack-sm">
              <strong>Hidden Widgets (Restore)</strong>
              ${hiddenWidgets.map((hw) => `
                <div class="glass-subcard flex-between">
                  <span>${FF.Utils.escapeHtml(hw.title)}</span>
                  <button type="button" class="btn btn-sage btn-sm" data-wl-restore="${hw.id}">Restore</button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="grid-2">
            ${WIDGET_LIBRARY_TEMPLATES.map((tpl) => `
              <div class="glass-subcard stack-sm">
                <div class="flex-between">
                  <strong>${FF.Utils.escapeHtml(tpl.title)}</strong>
                  <span class="widget-drag-handle" style="display:inline-flex;" data-lib-drag="${tpl.key}" title="Drag onto Home">&#8942;&#8942;</span>
                </div>
                <div class="tiny-note">${FF.Utils.escapeHtml(tpl.desc)}</div>
                <button type="button" class="btn btn-primary btn-sm" data-lib-add="${tpl.key}">+ Add</button>
              </div>
            `).join('')}
          </div>
        </div>
      `,
      onOpen: (body) => {
        body.querySelectorAll('[data-wl-restore]').forEach((b) => b.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            const w = s.homeLayout.widgets.find((x) => x.id === b.dataset.wlRestore);
            if (w) w.visible = true;
          });
          FF.Utils.closeModal();
          renderHome();
        }));
        body.querySelectorAll('[data-lib-add]').forEach((b) => b.addEventListener('click', () => {
          const tpl = WIDGET_LIBRARY_TEMPLATES.find((t) => t.key === b.dataset.libAdd);
          if (!tpl) return;
          FF.Storage.updateState((s) => { s.homeLayout.widgets.push(createWidgetFromTemplate(tpl)); });
          FF.Utils.closeModal();
          renderHome();
        }));
        body.querySelectorAll('[data-lib-drag]').forEach((handle) => handle.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          const tpl = WIDGET_LIBRARY_TEMPLATES.find((t) => t.key === handle.dataset.libDrag);
          if (tpl) startLibraryDragToHome(tpl, ev);
        }));
      }
    });
  }

  function renderWidgetBody(widget, score, today) {
    const st = FF.Storage.getState();
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { isRestDay: false, loggedToday: false, activeDays7d: 0, totalMins7d: 0 };
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { done: 0, total: 0, pct: 0 };
    const todayTasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(today).filter((t) => t.type !== 'unscheduled') : [];
    const remainingTasks = todayTasks.filter((t) => !t.completedDates?.[today]);
    const nextTask = remainingTasks[0];

    switch (widget.type) {
      case 'focus_hub': {
        const appMins = st.analytics.screenTime.sessionMinutesByDate?.[today] || 0;
        const manualMins = st.analytics.screenTime.manualLogsByDate?.[today]?.totalMins || 0;
        const totalScreenMins = manualMins > 0 ? manualMins : appMins;
        const studyHrs = (studyStats.totalMins / 60).toFixed(1);
        const targetHrs = (studyStats.targetMins / 60).toFixed(1);
        const studyPct = Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100));
        const nextTwo = remainingTasks.slice(0, 2);

        return `
          <div class="stack-sm">
            <div class="focus-hub-metrics">
              <div class="focus-hub-stat">
                <div class="tiny-note" style="margin:0;">Screen Time</div>
                <strong id="fh-screen-val" class="tabular" style="font-size:1.05rem;">${Math.floor(totalScreenMins / 60)}h ${totalScreenMins % 60}m</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;"><div class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div></div>
              </div>
              <div class="focus-hub-stat">
                <div class="tiny-note" style="margin:0;">Study Target</div>
                <strong class="tabular" style="font-size:1.05rem;">${studyHrs}h / ${targetHrs}h</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
              </div>
            </div>
            <div>
              ${nextTwo.length === 0
                ? '<div class="glass-subcard tiny-note" style="margin:0;">All scheduled tasks complete.</div>'
                : '<div class="stack-sm">' + nextTwo.map((t) => `
                    <div class="glass-subcard flex-between" style="padding:0.5rem 0.7rem;border-left:3px solid ${FF.Utils.escapeHtml(t.color || '#C5A46D')};">
                      <div class="flex-center">
                        <button type="button" class="check-circle" data-home-tt-toggle="${t.id}" aria-label="Complete ${FF.Utils.escapeHtml(t.title)}"></button>
                        <div>
                          <div style="font-weight:600;font-size:0.86rem;">${FF.Utils.escapeHtml(t.title)}</div>
                          <div class="tiny-note" style="margin:0;">${t.type === 'fixed' ? `${t.startTime}–${t.endTime}` : 'Deadline'}</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${t.id}">Focus</button>
                    </div>
                  `).join('') + '</div>'}
            </div>
          </div>
        `;
      }
      case 'daily_score': {
        const studyPct = Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100));
        return `
          <div class="flex-between" style="flex-wrap:wrap;gap:0.8rem;">
            <div>
              <div class="tabular" style="font-size:2.2rem;font-family:var(--font-serif);font-weight:700;">${score.total} <span style="font-size:0.95rem;color:var(--taupe);">/ 100</span></div>
              <div class="tiny-note">${score.tasksDone}/${score.tasksTotal} tasks • ${habitProg.pct}% habits</div>
            </div>
            <div class="flex-center" style="flex-wrap:wrap;">
              ${svgRing(studyPct, 'Study', `${studyPct}%`)}
              ${svgRing(habitProg.pct, 'Habits', `${habitProg.pct}%`)}
              ${svgRing(score.tasksTotal ? Math.round((score.tasksDone / score.tasksTotal) * 100) : 0, 'Tasks', `${score.tasksDone}/${score.tasksTotal}`)}
            </div>
          </div>
        `;
      }
      case 'timetable':
        return FF.Timetable?.renderWidgetContent ? FF.Timetable.renderWidgetContent(widget) : '';
      case 'next_task':
        return nextTask
          ? `<div class="stack-sm">
               <div class="flex-between">
                 <span class="badge-pill">${FF.Utils.escapeHtml(nextTask.category)}</span>
                 <span class="tiny-note tabular" style="margin:0;">${nextTask.type === 'fixed' ? nextTask.startTime : 'Due today'}</span>
               </div>
               <strong>${FF.Utils.escapeHtml(nextTask.title)}</strong>
               <div class="flex-center">
                 <button type="button" class="btn btn-primary btn-sm" data-home-done="${nextTask.id}">Done</button>
                 <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${nextTask.id}">Focus</button>
               </div>
             </div>`
          : '<p class="muted-text">All tasks complete today.</p>';
      case 'study': {
        const pct = Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100));
        return `
          <div class="flex-between">
            ${svgRing(pct, 'Target', `${(studyStats.totalMins / 60).toFixed(1)}h`)}
            <div style="flex:1;" class="stack-sm">
              <div class="tiny-note" style="margin:0;">Goal: ${(studyStats.targetMins / 60).toFixed(1)}h</div>
              <button type="button" class="btn btn-sage btn-sm" data-go="study">Start Focus</button>
              <button type="button" class="btn btn-ghost btn-sm" id="home-standby-btn">StandBy</button>
            </div>
          </div>
        `;
      }
      case 'fitness': {
        const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const dots = Array.from({ length: 7 }, (_, i) => {
          const d = FF.Utils.addDays(today, i - 6);
          const dow = new Date(d + 'T12:00:00').getDay();
          const hasLog = (st.fitness.logs || []).some((l) => l.date === d);
          const isRest = (st.fitness.restDaysPerWeek || []).includes(dow);
          return `<div class="week-dot-pill ${hasLog ? 'done' : isRest ? 'gold' : ''}" title="${d}">${dayLetters[dow]}</div>`;
        }).join('');
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong>${fitOv.isRestDay ? 'Rest Day' : fitOv.loggedToday ? 'Completed' : 'Move Today'}</strong>
              <span class="badge-pill badge-sage tabular">${fitOv.totalMins7d}m</span>
            </div>
            <div class="week-dots-row">${dots}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="fitness">Open Fitness</button>
          </div>
        `;
      }
      case 'habits': {
        const totalHabits = (st.habits.items || []).length;
        const dots = Array.from({ length: 7 }, (_, i) => {
          const d = FF.Utils.addDays(today, i - 6);
          const count = (st.habits.items || []).filter((h) => h.completedDates?.[d]).length;
          const allDone = totalHabits > 0 && count === totalHabits;
          return `<div class="week-dot-pill ${allDone ? 'gold' : count > 0 ? 'done' : ''}" title="${d}: ${count}/${totalHabits}">${count}</div>`;
        }).join('');
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong class="tabular">${habitProg.done}/${habitProg.total} today</strong>
              <span class="badge-pill tabular">${habitProg.pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${habitProg.pct}%;"></div></div>
            <div class="week-dots-row">${dots}</div>
          </div>
        `;
      }
      case 'screentime': {
        const appMins = st.analytics.screenTime.sessionMinutesByDate?.[today] || 0;
        const manualMins = st.analytics.screenTime.manualLogsByDate?.[today]?.totalMins || 0;
        const shownMins = manualMins || appMins;
        const pct = Math.min(100, Math.round((shownMins / 240) * 100));
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong class="tabular">${Math.floor(shownMins / 60)}h ${shownMins % 60}m</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="home-st-expand">${screenTimeExpanded ? 'Less' : 'More'}</button>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
            ${screenTimeExpanded ? `<div class="tiny-note">${appMins}m in FocusFlow • <button type="button" class="btn btn-ghost btn-sm" style="padding:0 0.5rem;min-height:24px;" data-go="analytics">Analytics</button></div>` : ''}
          </div>
        `;
      }
      case 'consistency': {
        const bars = Array.from({ length: 7 }, (_, i) => {
          const d = FF.Utils.addDays(today, i - 6);
          const mins = (st.study.sessions || []).filter((s) => s.date === d).reduce((a, b) => a + b.durationMinutes, 0);
          const h = Math.max(8, Math.min(46, Math.round((mins / Math.max(60, st.study.dailyTargetMinutes)) * 46)));
          return `<rect x="${i * 22 + 4}" y="${50 - h}" width="14" height="${h}" rx="4" fill="${mins >= st.study.dailyTargetMinutes ? 'var(--gold)' : 'var(--olive)'}" opacity="${mins > 0 ? '0.92' : '0.28'}"/>`;
        }).join('');
        return `
          <div class="stack-sm">
            <svg viewBox="0 0 158 54" width="100%" height="58" aria-label="7-day study consistency">${bars}</svg>
            <div class="flex-between tiny-note" style="margin:0;">
              <span>Last 7 days</span>
              <button type="button" class="btn btn-ghost btn-sm" style="padding:0.15rem 0.55rem;min-height:26px;" data-go="analytics">Insights</button>
            </div>
          </div>
        `;
      }
      case 'styleStudio': {
        const worn = st.styleStudio.wornToday;
        const latest = worn || st.styleStudio.savedOutfits?.[0];
        const swatches = (latest?.itemIds || []).slice(0, 4).map((id) => {
          const item = (st.styleStudio.items || []).find((x) => x.id === id);
          return `<span class="color-dot" style="width:18px;height:18px;background:${FF.Utils.escapeHtml(item?.colorHex || '#C5A46D')};"></span>`;
        }).join('');
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong>${latest ? FF.Utils.escapeHtml(latest.occasion || 'Saved Look') : `${st.styleStudio.items.length} pieces`}</strong>
              <div class="flex-center">${swatches}</div>
            </div>
            <div class="tiny-note" style="margin:0;">${latest ? FF.Utils.escapeHtml((latest.itemNames || []).slice(0, 2).join(' + ')) : 'Upload pieces for AI styling'}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="styleStudio">AI Stylist</button>
          </div>
        `;
      }
      default:
        return '';
    }
  }

  function wireHomeWidgetDragAndResize(root) {
    root.querySelectorAll('[data-widget-drag]').forEach((handle) => {
      handle.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        const card = handle.closest('[data-widget-id]');
        if (!card) return;
        const dragId = card.dataset.widgetId;
        const rect = card.getBoundingClientRect();
        const startX = ev.clientX;
        const startY = ev.clientY;
        let moving = false;
        let ghost = null;
        let targetId = null;

        function clearMarks() { root.querySelectorAll('.widget-drop-target').forEach((el) => el.classList.remove('widget-drop-target')); }

        function onMove(e) {
          if (!moving && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
            moving = true;
            ghost = card.cloneNode(true);
            ghost.classList.add('widget-drag-ghost');
            ghost.style.width = `${rect.width}px`;
            ghost.style.height = `${Math.min(rect.height, 160)}px`;
            document.body.appendChild(ghost);
            card.style.opacity = '0.35';
          }
          if (!moving || !ghost) return;
          ghost.style.left = `${e.clientX - rect.width / 2}px`;
          ghost.style.top = `${e.clientY - 26}px`;

          clearMarks();
          const under = document.elementFromPoint(e.clientX, e.clientY);
          const overCard = under?.closest('[data-widget-id]');
          if (overCard && overCard.dataset.widgetId !== dragId) {
            overCard.classList.add('widget-drop-target');
            targetId = overCard.dataset.widgetId;
          } else targetId = null;
        }

        function onUp() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          clearMarks();
          card.style.opacity = '';
          if (ghost) ghost.remove();
          if (moving && targetId && targetId !== dragId) {
            FF.Storage.updateState((s) => {
              const arr = s.homeLayout.widgets;
              const fromIdx = arr.findIndex((x) => x.id === dragId);
              const toIdx = arr.findIndex((x) => x.id === targetId);
              if (fromIdx >= 0 && toIdx >= 0) {
                const [item] = arr.splice(fromIdx, 1);
                arr.splice(toIdx, 0, item);
              }
            });
            FF.Utils.haptic?.(10);
            renderHome();
          }
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    root.querySelectorAll('[data-widget-resize]').forEach((grip) => {
      grip.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const card = grip.closest('[data-widget-id]');
        if (!card) return;
        const wId = card.dataset.widgetId;
        const startX = ev.clientX;
        const startY = ev.clientY;
        const startWidth = card.getBoundingClientRect().width;
        const gridWidth = card.parentElement.getBoundingClientRect().width || 360;
        let dragged = false;
        let currentSize = card.dataset.widgetSize || 'small';
        let currentTall = card.dataset.widgetTall === 'true';

        function applyPreview(sz, tl) {
          card.classList.remove('widget-small', 'widget-medium', 'widget-large', 'widget-tall');
          card.classList.add(`widget-${sz}`);
          if (tl) card.classList.add('widget-tall');
        }

        function onMove(e) {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          if (!dragged && Math.hypot(dx, dy) > 8) dragged = true;
          if (!dragged) return;
          const ratio = (startWidth + dx) / gridWidth;
          currentSize = ratio > 0.72 ? 'large' : ratio > 0.42 ? 'medium' : 'small';
          if (dy > 55) currentTall = true;
          if (dy < -45) currentTall = false;
          applyPreview(currentSize, currentTall);
        }

        function onUp() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          if (!dragged) {
            const order = ['small', 'medium', 'large'];
            currentSize = order[(order.indexOf(currentSize) + 1) % order.length];
          }
          FF.Storage.updateState((s) => {
            const target = s.homeLayout.widgets.find((x) => x.id === wId);
            if (target) { target.size = currentSize; target.tall = currentTall; }
          });
          FF.Utils.haptic?.(10);
          renderHome();
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    // Long-press ONLY triggers Home widget editing
    root.querySelectorAll('[data-widget-id]').forEach((card) => {
      let pressTimer = null;
      card.addEventListener('pointerdown', (ev) => {
        if (homeEditMode) return;
        if (ev.target.closest('button, input, select, a, [data-widget-resize], [data-widget-drag]')) return;
        pressTimer = setTimeout(() => {
          FF.Utils.haptic?.(16);
          homeEditMode = true;
          renderHome();
        }, 420);
      });
      const cancelPress = () => clearTimeout(pressTimer);
      card.addEventListener('pointerup', cancelPress);
      card.addEventListener('pointercancel', cancelPress);
      card.addEventListener('pointermove', cancelPress);
    });
  }

  function syncAndroidWidgets(score, today) {
    if (!FF.Native?.isNativeAndroid()) return;
    const st = FF.Storage.getState();
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const habitProg = FF.Habits?.getTodayHabitProgress ? FF.Habits.getTodayHabitProgress() : { done: 0, total: 0, pct: 0 };
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { isRestDay: false, activeDays7d: 0, totalMins7d: 0, loggedToday: false };

    const todayTasks = (FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(today) : []).filter((t) => t.type !== 'unscheduled');
    const remTasks = todayTasks.filter((t) => !t.completedDates?.[today]);
    const nextT = remTasks[0];

    const weekHabitDots = Array.from({ length: 7 }, (_, i) => {
      const d = FF.Utils.addDays(today, i - 6);
      const total = (st.habits.items || []).length;
      const count = (st.habits.items || []).filter((h) => h.completedDates?.[d]).length;
      return total > 0 ? Math.round((count / total) * 100) : 0;
    });

    const weekStudyPct = Array.from({ length: 7 }, (_, i) => {
      const d = FF.Utils.addDays(today, i - 6);
      const mins = (st.study.sessions || []).filter((s) => s.date === d).reduce((a, b) => a + b.durationMinutes, 0);
      return Math.min(100, Math.round((mins / Math.max(1, studyStats.targetMins)) * 100));
    });

    const appMins = st.analytics.screenTime.sessionMinutesByDate?.[today] || 0;
    const manualMins = st.analytics.screenTime.manualLogsByDate?.[today]?.totalMins || 0;

    FF.Native.updateHomeWidget({
      score: String(score.total),
      studyLabel: `${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h`,
      studyMins: studyStats.totalMins,
      studyTargetMins: studyStats.targetMins,
      nextTaskTitle: nextT ? nextT.title : 'All tasks complete',
      nextTaskTime: nextT && nextT.type === 'fixed' ? `${nextT.startTime}–${nextT.endTime}` : (nextT ? 'Due today' : ''),
      topTasksJson: JSON.stringify(remTasks.slice(0, 3).map((t) => ({ title: t.title, time: t.type === 'fixed' ? t.startTime : 'Due' }))),
      habitPct: habitProg.pct,
      habitLabel: `${habitProg.done}/${habitProg.total}`,
      weekHabitDotsJson: JSON.stringify(weekHabitDots),
      weekStudyPctJson: JSON.stringify(weekStudyPct),
      screenMins: manualMins || appMins,
      fitnessLabel: fitOv.isRestDay ? 'Rest Day' : (fitOv.loggedToday ? 'Done Today' : `${fitOv.activeDays7d}/7d`),
      fitnessMins7d: fitOv.totalMins7d
    });
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;
    try {
      const st = FF.Storage.getState();
      const today = FF.Utils.todayStr();
      const score = computeDailyScore(today);
      const suggestion = getSmartLayoutSuggestion();
      const visibleWidgets = (st.homeLayout.widgets || []).filter((w) => w.visible && w.type !== 'quick_actions');

      syncAndroidWidgets(score, today);

      // Zero descriptions under section titles; NO Edit button unless actively editing via long-press
      root.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">Home</h2>
          ${homeEditMode ? '<button type="button" class="btn btn-primary btn-sm" id="home-edit-done">Done Editing</button>' : ''}
        </div>

        ${st.syncMetadata?.pendingConflict ? `
          <div class="glass-card card-pad flex-between" style="margin-bottom:0.85rem;border-left:4px solid var(--danger);">
            <div><strong>Cloud Sync Conflict</strong><div class="tiny-note">Tap to choose which copy to keep.</div></div>
            <button type="button" class="btn btn-danger btn-sm" id="home-review-conflict">Review</button>
          </div>
        ` : ''}

        ${suggestion ? `
          <div class="glass-card card-pad flex-between" style="margin-bottom:0.85rem;border-left:4px solid var(--gold);">
            <div><strong>Smart Layout</strong><div class="tiny-note">${FF.Utils.escapeHtml(suggestion.label)}</div></div>
            <div class="flex-center">
              <button type="button" class="btn btn-primary btn-sm" id="home-accept-sug">Apply</button>
              <button type="button" class="btn btn-ghost btn-sm" id="home-reject-sug">Keep</button>
            </div>
          </div>
        ` : ''}

        <div class="widget-grid ${homeEditMode ? 'home-editing' : ''}">
          ${visibleWidgets.map((w) => `
            <div class="glass-card widget-card widget-${w.size || 'small'} ${w.tall ? 'widget-tall' : ''}" data-widget-id="${w.id}" data-widget-size="${w.size || 'small'}" data-widget-tall="${Boolean(w.tall)}">
              <div class="widget-head">
                <div class="widget-title-wrap">
                  <span class="widget-drag-handle" data-widget-drag="${w.id}" title="Drag">&#8942;&#8942;</span>
                  <span class="widget-title">${FF.Utils.escapeHtml(w.title)}</span>
                </div>
                <div class="widget-edit-controls">
                  <button type="button" class="btn btn-ghost btn-sm" data-w-cfg="${w.id}">Edit</button>
                  <button type="button" class="widget-remove-badge" data-w-hide="${w.id}" aria-label="Hide widget">&times;</button>
                </div>
              </div>
              ${renderWidgetBody(w, score, today)}
              <div class="widget-resize-handle" data-widget-resize="${w.id}" title="Resize">&#8690;</div>
            </div>
          `).join('')}

          ${homeEditMode ? `
            <button type="button" id="home-widget-add-tile" class="widget-add-tile">
              <span style="font-size:1.5rem;line-height:1;">+</span>
              <strong>Widget Library</strong>
            </button>
          ` : ''}
        </div>
      `;

      if (FF.Native?.isNativeAndroid()) {
        FF.Native.getAppUsageToday().then((res) => {
          if (res.available && !res.permissionMissing && res.totalMinutes > 0) {
            const vEl = root.querySelector('#fh-screen-val');
            if (vEl) vEl.textContent = `${Math.floor(res.totalMinutes / 60)}h ${res.totalMinutes % 60}m`;
          }
        });
      }

      root.querySelector('#home-review-conflict')?.addEventListener('click', () => FF.Sync?.openConflictModal());
      root.querySelector('#home-edit-done')?.addEventListener('click', () => { homeEditMode = false; renderHome(); });
      root.querySelector('#home-widget-add-tile')?.addEventListener('click', openWidgetLibraryModal);
      root.querySelector('#home-standby-btn')?.addEventListener('click', () => FF.Study?.enterStandBy?.());

      root.querySelector('#home-accept-sug')?.addEventListener('click', () => {
        if (!suggestion) return;
        FF.Storage.updateState((s) => {
          s.homeLayout.widgets.sort((a, b) => {
            const ia = suggestion.orderTypes.indexOf(a.type);
            const ib = suggestion.orderTypes.indexOf(b.type);
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
          s.homeLayout.dismissedSuggestionKey = suggestion.key;
        });
        renderHome();
      });
      root.querySelector('#home-reject-sug')?.addEventListener('click', () => {
        if (!suggestion) return;
        FF.Storage.updateState((s) => { s.homeLayout.dismissedSuggestionKey = suggestion.key; });
        renderHome();
      });

      root.querySelectorAll('[data-w-hide]').forEach((b) => b.addEventListener('click', () => {
        FF.Storage.updateState((s) => {
          const w = s.homeLayout.widgets.find((x) => x.id === b.dataset.wHide);
          if (w) w.visible = false;
        });
        renderHome();
      }));
      root.querySelectorAll('[data-w-cfg]').forEach((b) => b.addEventListener('click', () => openWidgetConfigModal(b.dataset.wCfg)));
      root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => FF.Navigation.goTo(b.dataset.go)));
      root.querySelectorAll('[data-home-tt-toggle], [data-home-done]').forEach((b) => b.addEventListener('click', () => {
        FF.Utils.haptic?.(10);
        FF.Timetable.toggleTaskComplete(b.dataset.homeTtToggle || b.dataset.homeDone, today);
        renderHome();
      }));
      root.querySelectorAll('[data-home-focus]').forEach((b) => b.addEventListener('click', () => {
        const task = st.timetable.tasks.find((t) => t.id === b.dataset.homeFocus);
        if (task) { FF.Navigation.goTo('study'); FF.Study.startFromTask(task); }
      }));
      root.querySelector('#home-st-expand')?.addEventListener('click', () => { screenTimeExpanded = !screenTimeExpanded; renderHome(); });

      wireHomeWidgetDragAndResize(root);
    } catch (err) {
      FF.Storage.logError('Home render error', err);
      root.innerHTML = `<div class="glass-card card-pad"><h3>Home Recovering</h3><p class="error-text">${FF.Utils.escapeHtml(err.message)}</p></div>`;
    }
  }

  function wirePullToRefresh() {
    let startY = 0;
    let pulling = false;
    const banner = document.getElementById('ptr-banner');
    document.addEventListener('touchstart', (e) => {
      if (window.scrollY <= 2 && e.touches.length === 1 && !homeEditMode && !document.getElementById('ff-standby-overlay')) {
        startY = e.touches[0].clientY;
        pulling = true;
      }
    }, { passive: true });
    document.addEventListener('touchend', async (e) => {
      if (!pulling) return;
      pulling = false;
      const dy = (e.changedTouches?.[0]?.clientY || 0) - startY;
      if (dy > 95 && window.scrollY <= 2) {
        FF.Utils.haptic?.(12);
        banner?.classList.remove('hidden');
        try { await FF.Sync?.syncNow?.(); } catch (_) {}
        FF.Navigation.refreshActiveView();
        setTimeout(() => banner?.classList.add('hidden'), 850);
      }
    }, { passive: true });
  }

  function openSetupWizard() {
    const overlay = document.getElementById('setup-wizard');
    const ind = document.getElementById('wizard-steps-indicator');
    const body = document.getElementById('wizard-body');
    const prevBtn = document.getElementById('wizard-prev-btn');
    const nextBtn = document.getElementById('wizard-next-btn');
    if (!overlay || !body) return;

    const st = FF.Storage.getState();
    let step = 0;
    const draft = {
      name: st.profile.name === 'Friend' ? '' : st.profile.name,
      primaryFocus: st.profile.primaryFocus,
      studyTargetHours: st.study.dailyTargetMinutes / 60,
      studyMins: st.study.studyDurationMinutes,
      breakMins: st.study.breakDurationMinutes,
      coachingNote: st.profile.coachingScheduleNote || '',
      coachingShirt: st.profile.coachingShirtName || 'Coaching Tee',
      restDays: [...(st.fitness.restDaysPerWeek || [0, 3])],
      homeMode: st.homeLayout.mode || 'manual'
    };

    const steps = [
      () => `
        <h2 id="wizard-heading" class="serif-title">Welcome to FocusFlow</h2>
        <div class="form-group" style="margin-top:1rem;">
          <label class="form-label" for="wz-name">Your Name</label>
          <input id="wz-name" class="input-field" value="${FF.Utils.escapeHtml(draft.name)}" placeholder="e.g., Aarav">
        </div>
        <div class="form-group">
          <label class="form-label" for="wz-focus">Main Focus Right Now</label>
          <input id="wz-focus" class="input-field" value="${FF.Utils.escapeHtml(draft.primaryFocus)}" placeholder="Deep Study & Balanced Habits">
        </div>
      `,
      () => `
        <h2 id="wizard-heading" class="serif-title">Study Rhythm</h2>
        <div class="form-row" style="margin-top:1rem;">
          <div class="form-group"><label class="form-label" for="wz-shrs">Daily Target (Hours)</label><input type="number" step="0.5" min="1" max="16" id="wz-shrs" class="input-field" value="${draft.studyTargetHours}"></div>
          <div class="form-group"><label class="form-label" for="wz-smin">Focus Block (Mins)</label><input type="number" min="10" max="120" id="wz-smin" class="input-field" value="${draft.studyMins}"></div>
        </div>
        <div class="form-group"><label class="form-label" for="wz-bmin">Break Length (Mins)</label><input type="number" min="2" max="45" id="wz-bmin" class="input-field" value="${draft.breakMins}"></div>
      `,
      () => `
        <h2 id="wizard-heading" class="serif-title">Coaching & Wardrobe</h2>
        <div class="form-group" style="margin-top:1rem;"><label class="form-label" for="wz-cnote">Coaching Schedule Note</label><input id="wz-cnote" class="input-field" value="${FF.Utils.escapeHtml(draft.coachingNote)}" placeholder="Optional"></div>
        <div class="form-group"><label class="form-label" for="wz-cshirt">Designated Coaching T-Shirt</label><input id="wz-cshirt" class="input-field" value="${FF.Utils.escapeHtml(draft.coachingShirt)}"></div>
      `,
      () => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return `
          <h2 id="wizard-heading" class="serif-title">Recovery & Home</h2>
          <div class="form-group" style="margin-top:1rem;">
            <span class="form-label">Planned Rest Days</span>
            <div class="chip-group">
              ${days.map((d, idx) => `<button type="button" class="chip-btn ${draft.restDays.includes(idx) ? 'active' : ''}" data-wz-rest="${idx}">${d}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="wz-hmode">Home Layout Mode</label>
            <select id="wz-hmode" class="input-field">
              <option value="manual" ${draft.homeMode === 'manual' ? 'selected' : ''}>Manual Control</option>
              <option value="automatic" ${draft.homeMode === 'automatic' ? 'selected' : ''}>Automatic Suggestions</option>
            </select>
          </div>
        `;
      }
    ];

    function collectStep() {
      if (step === 0) {
        draft.name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
        draft.primaryFocus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      } else if (step === 1) {
        draft.studyTargetHours = Math.max(0.5, Number(body.querySelector('#wz-shrs')?.value || 6));
        draft.studyMins = Math.max(5, Number(body.querySelector('#wz-smin')?.value || 50));
        draft.breakMins = Math.max(1, Number(body.querySelector('#wz-bmin')?.value || 10));
      } else if (step === 2) {
        draft.coachingNote = body.querySelector('#wz-cnote')?.value.trim() || '';
        draft.coachingShirt = body.querySelector('#wz-cshirt')?.value.trim() || 'Coaching Tee';
      } else if (step === 3) {
        draft.homeMode = body.querySelector('#wz-hmode')?.value || 'manual';
      }
    }

    function drawStep() {
      ind.innerHTML = steps.map((_, i) => `<span class="wizard-dot ${i === step ? 'active' : i < step ? 'done' : ''}"></span>`).join('');
      body.innerHTML = steps[step]();
      prevBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
      nextBtn.textContent = step === steps.length - 1 ? 'Launch FocusFlow' : 'Continue';
      body.querySelectorAll('[data-wz-rest]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const idx = Number(chip.dataset.wzRest);
          draft.restDays = draft.restDays.includes(idx) ? draft.restDays.filter((x) => x !== idx) : [...draft.restDays, idx];
          chip.classList.toggle('active');
        });
      });
    }

    prevBtn.onclick = () => { collectStep(); if (step > 0) { step--; drawStep(); } };
    nextBtn.onclick = () => {
      collectStep();
      if (step < steps.length - 1) { step++; drawStep(); }
      else {
        FF.Storage.updateState((s) => {
          s.setupCompleted = true;
          s.profile.name = draft.name || 'Friend';
          s.profile.primaryFocus = draft.primaryFocus;
          s.profile.coachingScheduleNote = draft.coachingNote;
          s.profile.coachingShirtName = draft.coachingShirt;
          s.study.dailyTargetMinutes = Math.round(draft.studyTargetHours * 60);
          s.study.studyDurationMinutes = draft.studyMins;
          s.study.breakDurationMinutes = draft.breakMins;
          if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = draft.studyMins * 60;
          s.fitness.restDaysPerWeek = draft.restDays;
          s.homeLayout.mode = draft.homeMode;
        });
        overlay.classList.add('hidden');
        renderHeader();
        FF.Navigation.goTo('home');
      }
    };

    overlay.classList.remove('hidden');
    drawStep();
  }

  async function tryBiometricUnlock() {
    if (!FF.Native?.isNativeAndroid()) return;
    const res = await FF.Native.authenticateBiometric('Unlock FocusFlow');
    if (res.authenticated) document.getElementById('app-lock-overlay')?.classList.add('hidden');
  }

  function showLockOverlay() {
    const st = FF.Storage.getState();
    const lockEl = document.getElementById('app-lock-overlay');
    const input = document.getElementById('app-lock-input');
    const err = document.getElementById('app-lock-error');
    const bioBtn = document.getElementById('app-lock-bio-btn');
    if (!lockEl) return;
    if (input) input.value = '';
    if (err) err.classList.add('hidden');
    const showBio = Boolean(FF.Native?.isNativeAndroid() && st.settings.biometricLockEnabled);
    if (bioBtn) bioBtn.classList.toggle('hidden', !showBio);
    lockEl.classList.remove('hidden');
    if (showBio) tryBiometricUnlock();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || window.location.protocol === 'file:' || FF.Native?.isNativeAndroid()) return;
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            FF.Utils.showToast('Update ready in Settings -> Diagnostics.');
          }
        });
      });
    }).catch(() => {});
  }

  function init() {
    const st = FF.Storage.getState();

    // Clean up legacy quick_actions widget & ensure 10 aesthetic visual widgets on v3 upgrade
    FF.Storage.updateState((s) => {
      s.homeLayout.widgets = (s.homeLayout.widgets || []).filter((w) => w.type !== 'quick_actions');
      if (!s.homeLayout.v3VisualMigrated) {
        s.homeLayout.v3VisualMigrated = true;
        if (!s.homeLayout.widgets.some((w) => w.type === 'focus_hub')) {
          s.homeLayout.widgets.unshift(createWidgetFromTemplate(WIDGET_LIBRARY_TEMPLATES[0]));
        }
        if (!s.homeLayout.widgets.some((w) => w.type === 'consistency')) {
          s.homeLayout.widgets.push(createWidgetFromTemplate(WIDGET_LIBRARY_TEMPLATES[8]));
        }
        const styleW = s.homeLayout.widgets.find((w) => w.type === 'styleStudio');
        if (styleW) styleW.visible = true;
      }
    }, true);

    if (FF.Settings?.applyAccessibilityClasses) FF.Settings.applyAccessibilityClasses();
    if (FF.TimePicker?.init) FF.TimePicker.init();
    wirePointerFx();
    wirePullToRefresh();

    if (FF.Native?.isNativeAndroid()) {
      FF.Native.setAppSwitcherPrivacy(Boolean(st.settings.appLockEnabled && st.settings.recentAppSecurity));
    }

    const splash = document.getElementById('welcome-splash');
    const delay = st.settings.reducedMotion ? 100 : 850;
    setTimeout(() => splash?.classList.add('fade-out'), delay);

    document.getElementById('modal-close-btn')?.addEventListener('click', FF.Utils.closeModal);
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') FF.Utils.closeModal(); });
    document.getElementById('close-more-sheet')?.addEventListener('click', FF.Navigation.closeMoreSheet);
    document.getElementById('more-sheet-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'more-sheet-backdrop') FF.Navigation.closeMoreSheet(); });

    // Single-row clean header buttons
    document.getElementById('header-search-btn')?.addEventListener('click', FF.Navigation.openGlobalSearch);
    document.getElementById('header-hub-btn')?.addEventListener('click', FF.Navigation.openCommandCentre);
    document.getElementById('header-profile-btn')?.addEventListener('click', () => {
      FF.Settings?.openSubPage?.('profile');
      FF.Navigation.goTo('settings');
    });

    document.getElementById('app-lock-bio-btn')?.addEventListener('click', tryBiometricUnlock);
    document.getElementById('app-lock-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = document.getElementById('app-lock-input').value;
      const hashed = await FF.Settings.hashSecret(val);
      if (hashed === FF.Storage.getState().settings.appLockHash) {
        document.getElementById('app-lock-overlay').classList.add('hidden');
      } else {
        const err = document.getElementById('app-lock-error');
        err.textContent = 'Incorrect PIN or password.';
        err.classList.remove('hidden');
      }
    });

    document.getElementById('reactivate-btn')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.deactivated = false; });
      document.getElementById('deactivated-overlay').classList.add('hidden');
      FF.Navigation.refreshActiveView();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        FF.Navigation.openGlobalSearch();
      }
    });

    renderHeader();
    FF.Navigation.renderNavigation();
    try { FF.Study?.syncTimerOnLoad?.(); } catch (err) { FF.Storage.logError('Study init error', err); }
    try { FF.Notifications?.start?.(); } catch (err) { FF.Storage.logError('Notifications error', err); }
    try { FF.Sync?.init?.(); } catch (err) { FF.Storage.logError('Sync init error', err); }
    registerServiceWorker();

    setInterval(() => {
      if (document.visibilityState === 'visible' && !FF.Storage.getState().deactivated) {
        const today = FF.Utils.todayStr();
        FF.Storage.updateState((s) => {
          s.analytics.screenTime.sessionMinutesByDate[today] = (s.analytics.screenTime.sessionMinutesByDate[today] || 0) + 1;
        });
      }
    }, 60000);

    if (st.deactivated) document.getElementById('deactivated-overlay')?.classList.remove('hidden');
    else if (st.settings.appLockEnabled && st.settings.appLockHash) showLockOverlay();

    if (!st.setupCompleted) openSetupWizard();
    else FF.Navigation.goTo('home');
  }

  document.addEventListener('DOMContentLoaded', init);

  FF.App = {
    computeDailyScore,
    renderHeader,
    renderHome,
    renderLiveFocusPill,
    setHomeEditMode,
    syncAmbientCanvas,
    openSetupWizard,
    showLockOverlay
  };
})();
