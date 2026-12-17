(function () {
  const FF = (window.FF = window.FF || {});
  let screenTimeExpanded = false;
  let homeEditMode = false;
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

  const WIDGET_LIBRARY_TEMPLATES = [
    { key: 'focus_hub', type: 'focus_hub', title: 'Daily Focus Hub', desc: 'Screen time + Study meter + Next 2 tasks', size: 'medium', config: {} },
    { key: 'daily_score', type: 'daily_score', title: 'Daily Progress Score', desc: '0–100 score + 3 visual rings', size: 'medium', config: {} },
    { key: 'tt_today', type: 'timetable', title: "Today's Timetable", desc: 'Tasks with completion toggles', size: 'medium', config: { filter: 'today', hideCompleted: false, showNotes: false, showPriority: true, maxItems: 5 } },
    { key: 'next_task', type: 'next_task', title: 'Next Upcoming Task', desc: 'Quick complete & focus launch', size: 'small', config: {} },
    { key: 'study', type: 'study', title: 'Study Dial', desc: 'Circular progress dial & timer status', size: 'small', config: {} },
    { key: 'fitness', type: 'fitness', title: 'Fitness & Movement', desc: '7-day luxury activity capsule bar', size: 'small', config: {} },
    { key: 'habits', type: 'habits', title: 'Habit Rhythm', desc: 'Progress bar & 7-day dot matrix', size: 'small', config: {} },
    { key: 'screentime', type: 'screentime', title: 'Screen-Time Meter', desc: 'Visual usage bar & details', size: 'small', config: {} },
    { key: 'consistency', type: 'consistency', title: '7-Day Momentum', desc: 'Mini 7-bar study sparkline chart', size: 'small', config: {} },
    { key: 'styleStudio', type: 'styleStudio', title: 'StyleStudio Outfit', desc: 'Today’s outfit swatches & count', size: 'small', config: {} }
  ];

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

  function svgRing(pct, label, valueText) {
    const r = 30, c = 2 * Math.PI * r, offset = c - (Math.max(0, Math.min(100, pct)) / 100) * c;
    return `<div class="ring-wrap"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="rgba(var(--taupe-rgb),0.16)" stroke-width="6.5"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--gold)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"/></svg><div class="ring-center tabular"><span>${FF.Utils.escapeHtml(valueText)}</span><span style="font-size:0.62rem;color:var(--taupe);">${FF.Utils.escapeHtml(label)}</span></div></div>`;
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
        const totalScreenMins = deviceScreenMinutes || 0;
        const screenLabel = deviceUsagePermissionMissing ? 'Enable Usage Access' : (deviceScreenMinutes === null ? 'Loading phone usage…' : formatDeviceScreenTime(totalScreenMins));
        const studyPct = Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100));
        const nextTwo = remainingTasks.slice(0, 2);
        return `
          <div class="stack-sm">
            <div class="focus-hub-metrics">
              <div class="focus-hub-stat">
                <div class="tiny-note" style="margin:0;">Phone Screen Time</div>
                <strong id="fh-screen-val" data-device-screen-time class="tabular" style="font-size:1.05rem;">${screenLabel}</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;"><div id="fh-screen-progress" data-device-screen-progress class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div></div>
              </div>
              <div class="focus-hub-stat">
                <div class="tiny-note" style="margin:0;">Study Target</div>
                <strong class="tabular" style="font-size:1.05rem;">${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
              </div>
            </div>
            <div>
              ${nextTwo.length === 0 ? '<div class="glass-subcard tiny-note" style="margin:0;">All scheduled tasks complete.</div>' : '<div class="stack-sm">' + nextTwo.map((t) => `
                <div class="glass-subcard flex-between" style="padding:0.5rem 0.7rem;border-left:3px solid ${FF.Utils.escapeHtml(t.color || '#C5A46D')};">
                  <div class="flex-center">
                    <button type="button" class="check-circle" data-home-tt-toggle="${t.id}"></button>
                    <div>
                      <div style="font-weight:600;font-size:0.86rem;">${FF.Utils.escapeHtml(t.title)}</div>
                      <div class="tiny-note" style="margin:0;">${t.type === 'fixed' ? `${t.startTime}–${t.endTime}` : 'Deadline'}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${t.id}">Focus</button>
                </div>
              `).join('') + '</div>'}
            </div>
          </div>`;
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
          </div>`;
      }
      case 'timetable': return FF.Timetable?.renderWidgetContent ? FF.Timetable.renderWidgetContent(widget) : '';
      case 'next_task': return nextTask ? `
        <div class="stack-sm">
          <div class="flex-between"><span class="badge-pill">${FF.Utils.escapeHtml(nextTask.category)}</span><span class="tiny-note tabular" style="margin:0;">${nextTask.type === 'fixed' ? nextTask.startTime : 'Due'}</span></div>
          <strong>${FF.Utils.escapeHtml(nextTask.title)}</strong>
          <div class="flex-center">
            <button type="button" class="btn btn-primary btn-sm" data-home-done="${nextTask.id}">Done</button>
            <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${nextTask.id}">Focus</button>
          </div>
        </div>` : '<p class="muted-text">All tasks complete today.</p>';
      case 'study': return `
        <div class="flex-between">
          ${svgRing(Math.min(100, Math.round((studyStats.totalMins / Math.max(1, studyStats.targetMins)) * 100)), 'Target', `${(studyStats.totalMins / 60).toFixed(1)}h`)}
          <div style="flex:1;" class="stack-sm">
            <div class="tiny-note" style="margin:0;">Goal: ${(studyStats.targetMins / 60).toFixed(1)}h</div>
            <button type="button" class="btn btn-sage btn-sm" data-go="study">Start Focus</button>
          </div>
        </div>`;
      case 'fitness': {
        const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const capsules = Array.from({ length: 7 }, (_, i) => {
          const d = FF.Utils.addDays(today, i - 6);
          const dow = new Date(d + 'T12:00:00').getDay();
          const isDone = (st.fitness.logs || []).some((l) => l.date === d);
          const isRest = (st.fitness.restDaysPerWeek || []).includes(dow);
          const cls = isDone ? 'active' : isRest ? 'rest' : 'idle';
          return `
            <div class="fitness-day-capsule ${cls}">
              <span class="capsule-letter">${dayLetters[dow]}</span>
              <span class="capsule-dot"></span>
            </div>`;
        }).join('');

        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong>${fitOv.isRestDay ? 'Rest & Recovery' : fitOv.loggedToday ? 'Goal Reached' : 'Movement Goal'}</strong>
              <span class="badge-pill badge-sage tabular">${fitOv.totalMins7d}m / 7d</span>
            </div>
            <div class="fitness-strip">${capsules}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="fitness">Open Fitness</button>
          </div>`;
      }
      case 'habits': {
        const totalHabits = (st.habits.items || []).length;
        const dots = Array.from({ length: 7 }, (_, i) => {
          const d = FF.Utils.addDays(today, i - 6);
          const count = (st.habits.items || []).filter((h) => h.completedDates?.[d]).length;
          return `<div class="week-dot-pill ${totalHabits > 0 && count === totalHabits ? 'gold' : count > 0 ? 'done' : ''}">${count}</div>`;
        }).join('');
        return `
          <div class="stack-sm">
            <div class="flex-between"><strong class="tabular">${habitProg.done}/${habitProg.total} today</strong><span class="badge-pill tabular">${habitProg.pct}%</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${habitProg.pct}%;"></div></div>
            <div class="week-dots-row">${dots}</div>
          </div>`;
      }
      case 'screentime': {
        const shownMins = deviceScreenMinutes || 0;
        const screenLabel = deviceUsagePermissionMissing ? 'Enable Usage Access' : (deviceScreenMinutes === null ? 'Loading phone usage…' : formatDeviceScreenTime(shownMins));
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong class="tabular" data-device-screen-time>${screenLabel}</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="home-st-expand">${screenTimeExpanded ? 'Less' : 'More'}</button>
            </div>
            <div class="progress-track"><div class="progress-fill" data-device-screen-progress style="width:${Math.min(100, Math.round((shownMins / 240) * 100))}%;"></div></div>
            ${screenTimeExpanded ? `<div class="tiny-note">Total phone usage across apps today • <button type="button" class="btn btn-ghost btn-sm" style="padding:0 0.5rem;min-height:24px;" data-go="analytics">App breakdown</button></div>` : ''}
          </div>`;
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
            <svg viewBox="0 0 158 54" width="100%" height="58">${bars}</svg>
            <div class="flex-between tiny-note" style="margin:0;"><span>Last 7 days</span><button type="button" class="btn btn-ghost btn-sm" style="padding:0.15rem 0.55rem;min-height:26px;" data-go="analytics">Insights</button></div>
          </div>`;
      }
      case 'styleStudio': {
        const latest = st.styleStudio.wornToday || st.styleStudio.savedOutfits?.[0];
        const swatches = (latest?.itemIds || []).slice(0, 4).map((id) => `<span class="color-dot" style="width:18px;height:18px;background:${FF.Utils.escapeHtml((st.styleStudio.items || []).find((x) => x.id === id)?.colorHex || '#C5A46D')};"></span>`).join('');
        return `
          <div class="stack-sm">
            <div class="flex-between"><strong>${latest ? FF.Utils.escapeHtml(latest.occasion || 'Saved Look') : `${st.styleStudio.items.length} pieces`}</strong><div class="flex-center">${swatches}</div></div>
            <div class="tiny-note" style="margin:0;">${latest ? FF.Utils.escapeHtml((latest.itemNames || []).slice(0, 2).join(' + ')) : 'Upload pieces for AI styling'}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="styleStudio">AI Stylist</button>
          </div>`;
      }
      default: return '';
    }
  }

  function wireHomeWidgetDragAndResize(root) {
    // 420ms Long-Press on Widget Card to activate Edit Mode
    root.querySelectorAll('[data-widget-id]').forEach((card) => {
      let pressTimer = null;
      card.addEventListener('pointerdown', (ev) => {
        if (homeEditMode || ev.target.closest('button, input, select, a, [data-widget-resize], [data-widget-drag]')) return;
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

    root.querySelectorAll('[data-widget-drag]').forEach((handle) => {
      handle.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        const card = handle.closest('[data-widget-id]');
        if (!card) return;
        const dragId = card.dataset.widgetId, rect = card.getBoundingClientRect(), startX = ev.clientX, startY = ev.clientY;
        let moving = false, ghost = null, targetId = null;
        const clearMarks = () => root.querySelectorAll('.widget-drop-target').forEach((el) => el.classList.remove('widget-drop-target'));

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
          const overCard = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-widget-id]');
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
              const arr = s.homeLayout.widgets, fromIdx = arr.findIndex((x) => x.id === dragId), toIdx = arr.findIndex((x) => x.id === targetId);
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
        const order = ['small', 'medium', 'large'];
        let currentSize = card.dataset.widgetSize || 'small';
        const nextSize = order[(order.indexOf(currentSize) + 1) % order.length];

        FF.Storage.updateState((s) => {
          const target = s.homeLayout.widgets.find((x) => x.id === wId);
          if (target) target.size = nextSize;
        });
        FF.Utils.haptic?.(10);
        renderHome();
      });
    });
  }

  function openWidgetLibraryModal() {
    const hiddenWidgets = (FF.Storage.getState().homeLayout.widgets || []).filter((w) => !w.visible && w.type !== 'quick_actions');
    FF.Utils.openModal({
      title: 'Widget Library',
      bodyHtml: `
        <div class="stack-md">
          ${hiddenWidgets.length > 0 ? `
            <div class="stack-sm">
              <strong>Hidden Widgets</strong>
              ${hiddenWidgets.map((hw) => `
                <div class="glass-subcard flex-between">
                  <span>${FF.Utils.escapeHtml(hw.title)}</span>
                  <button type="button" class="btn btn-sage btn-sm" data-wl-restore="${hw.id}">Restore</button>
                </div>
              `).join('')}
            </div>` : ''}
          <div class="grid-2">
            ${WIDGET_LIBRARY_TEMPLATES.map((tpl) => `
              <div class="glass-subcard stack-sm">
                <div class="flex-between">
                  <strong>${FF.Utils.escapeHtml(tpl.title)}</strong>
                </div>
                <div class="tiny-note">${FF.Utils.escapeHtml(tpl.desc)}</div>
                <button type="button" class="btn btn-primary btn-sm" data-lib-add="${tpl.key}">+ Add</button>
              </div>
            `).join('')}
          </div>
        </div>`,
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
          if (tpl) {
            FF.Storage.updateState((s) => {
              s.homeLayout.widgets.push({
                id: FF.Utils.uid(`w_${tpl.type}`),
                type: tpl.type,
                title: tpl.title,
                size: tpl.size || 'small',
                tall: false,
                visible: true,
                config: JSON.parse(JSON.stringify(tpl.config || {}))
              });
            });
          }
          FF.Utils.closeModal();
          renderHome();
        }));
      }
    });
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;
    try {
      const st = FF.Storage.getState(), today = FF.Utils.todayStr(), score = computeDailyScore(today);
      const visibleWidgets = (st.homeLayout.widgets || []).filter((w) => w.visible && w.type !== 'quick_actions');

      root.innerHTML = `
        <div class="section-header">
          <h2 class="section-title">Home</h2>
          ${homeEditMode ? '<button type="button" class="btn btn-primary btn-sm" id="home-edit-done">Done Editing</button>' : ''}
        </div>

        <div class="widget-grid ${homeEditMode ? 'home-editing' : ''}">
          ${visibleWidgets.map((w) => `
            <div class="glass-card widget-card widget-${w.size || 'small'} ${w.tall ? 'widget-tall' : ''}" data-widget-id="${w.id}" data-widget-size="${w.size || 'small'}">
              <div class="widget-head">
                <div class="widget-title-wrap">
                  <span class="widget-drag-handle" data-widget-drag="${w.id}">&#8942;&#8942;</span>
                  <span class="widget-title">${FF.Utils.escapeHtml(w.title)}</span>
                </div>
                <div class="widget-edit-controls">
                  <button type="button" class="widget-remove-badge" data-w-hide="${w.id}">&times;</button>
                </div>
              </div>
              ${renderWidgetBody(w, score, today)}
              <div class="widget-resize-handle" data-widget-resize="${w.id}">&#8690;</div>
            </div>
          `).join('')}

          ${homeEditMode ? `
            <button type="button" id="home-widget-add-tile" class="widget-add-tile">
              <span style="font-size:1.6rem;line-height:1;">+</span>
              <strong>Widget Library</strong>
            </button>` : ''}
        </div>
      `;

      if (FF.Native?.isNativeAndroid()) refreshDeviceScreenTime();
      root.querySelector('#home-edit-done')?.addEventListener('click', () => { homeEditMode = false; renderHome(); });
      root.querySelector('#home-widget-add-tile')?.addEventListener('click', openWidgetLibraryModal);
      root.querySelectorAll('[data-w-hide]').forEach((b) => b.addEventListener('click', () => {
        FF.Storage.updateState((s) => {
          const w = s.homeLayout.widgets.find((x) => x.id === b.dataset.wHide);
          if (w) w.visible = false;
        });
        renderHome();
      }));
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
    }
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
      primaryFocus: st.profile.primaryFocus || 'Deep Study & Balanced Habits',
      studyTargetHours: (st.study.dailyTargetMinutes || 360) / 60,
      studyMins: st.study.studyDurationMinutes || 50,
      breakMins: st.study.breakDurationMinutes || 10
    };

    const steps = [
      () => `
        <h2 id="wizard-heading" class="serif-title">Welcome to Nexora</h2>
        <p class="muted-text">Your personal operating system for focus, discipline, and daily rhythm.</p>
        <div class="form-group" style="margin-top:1.1rem;">
          <label class="form-label" for="wz-name">Your Name</label>
          <input id="wz-name" class="input-field" value="${FF.Utils.escapeHtml(draft.name)}" placeholder="Enter your name">
        </div>
        <div class="form-group">
          <label class="form-label" for="wz-focus">Primary Focus</label>
          <input id="wz-focus" class="input-field" value="${FF.Utils.escapeHtml(draft.primaryFocus)}">
        </div>`,
      () => `
        <h2 id="wizard-heading" class="serif-title">Study Rhythm</h2>
        <p class="muted-text">Set your baseline daily focus target.</p>
        <div class="form-row" style="margin-top:1.1rem;">
          <div class="form-group"><label class="form-label" for="wz-shrs">Daily Target (Hours)</label><input type="number" step="0.5" min="1" max="16" id="wz-shrs" class="input-field" value="${draft.studyTargetHours}"></div>
          <div class="form-group"><label class="form-label" for="wz-smin">Focus Block (Mins)</label><input type="number" min="10" max="120" id="wz-smin" class="input-field" value="${draft.studyMins}"></div>
        </div>
        <div class="form-group"><label class="form-label" for="wz-bmin">Break Length (Mins)</label><input type="number" min="2" max="45" id="wz-bmin" class="input-field" value="${draft.breakMins}"></div>`
    ];

    function drawStep() {
      ind.innerHTML = steps.map((_, i) => `<span class="wizard-dot ${i === step ? 'active' : i < step ? 'done' : ''}"></span>`).join('');
      body.innerHTML = steps[step]();
      prevBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
      nextBtn.textContent = step === steps.length - 1 ? 'Launch Nexora' : 'Continue';
    }

    prevBtn.onclick = () => { if (step > 0) { step--; drawStep(); } };
    nextBtn.onclick = () => {
      if (step === 0) {
        draft.name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
        draft.primaryFocus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      } else if (step === 1) {
        draft.studyTargetHours = Math.max(0.5, Number(body.querySelector('#wz-shrs')?.value || 6));
        draft.studyMins = Math.max(5, Number(body.querySelector('#wz-smin')?.value || 50));
        draft.breakMins = Math.max(1, Number(body.querySelector('#wz-bmin')?.value || 10));
      }

      if (step < steps.length - 1) {
        step++;
        drawStep();
      } else {
        localStorage.setItem('nx_wizard_v3', 'true');
        FF.Storage.updateState((s) => {
          s.setupCompleted = true;
          s.profile.name = draft.name;
          s.profile.primaryFocus = draft.primaryFocus;
          s.study.dailyTargetMinutes = Math.round(draft.studyTargetHours * 60);
          s.study.studyDurationMinutes = draft.studyMins;
          s.study.breakDurationMinutes = draft.breakMins;
        });
        overlay.classList.add('hidden');
        renderHeader();
        FF.Navigation.goTo('home');
      }
    };

    overlay.classList.remove('hidden');
    drawStep();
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

    document.getElementById('welcome-splash')?.classList.add('fade-out');

    // GUARANTEED WIZARD TRIGGER FOR FRESH UPDATE
    const hasSeenWizard = localStorage.getItem('nx_wizard_v3') === 'true';
    if (!hasSeenWizard) {
      openSetupWizard();
    } else {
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
