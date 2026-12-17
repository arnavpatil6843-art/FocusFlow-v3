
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

  function installDashboardGlassStyles() {
    if (document.getElementById('nexora-dashboard-glass-styles')) return;
    const style = document.createElement('style');
    style.id = 'nexora-dashboard-glass-styles';
    style.textContent = `
      .glass-card, .glass-subcard {
        background: linear-gradient(145deg, rgba(255,255,255,.075), rgba(255,255,255,.025) 42%, rgba(18,17,16,.48)) !important;
        -webkit-backdrop-filter: blur(22px) saturate(145%) !important;
        backdrop-filter: blur(22px) saturate(145%) !important;
        border: 1px solid rgba(224,207,177,.22) !important;
        box-shadow: inset 0 1px 0 rgba(255,255,255,.10), inset 0 -1px 0 rgba(212,196,168,.035), 0 14px 36px rgba(0,0,0,.34) !important;
      }
      .glass-subcard {
        background: linear-gradient(135deg, rgba(255,255,255,.065), rgba(255,255,255,.018)) !important;
        -webkit-backdrop-filter: blur(16px) saturate(135%) !important;
        backdrop-filter: blur(16px) saturate(135%) !important;
        border-color: rgba(224,207,177,.15) !important;
      }
      .widget-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:14px;
        align-items:start;
      }
      .widget-card {
        min-width:0;
        padding:15px;
        border-radius:22px !important;
        overflow:hidden;
        position:relative;
        touch-action:pan-y;
        -webkit-user-select:none;
        user-select:none;
      }
      .widget-small { grid-column:span 1; }
      .widget-medium,.widget-large { grid-column:span 2; }
      .widget-tall { min-height:220px; }
      .widget-head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:13px;
        min-height:28px;
      }
      .widget-title-wrap {
        display:flex;
        align-items:center;
        gap:9px;
        min-width:0;
      }
      .widget-title {
        font-size:.98rem;
        font-weight:650;
        letter-spacing:-.02em;
        overflow:hidden;
        text-overflow:ellipsis;
      }
      .widget-edit-controls {
        display:flex;
        align-items:center;
        gap:7px;
      }
      .widget-edit-controls button,
      .widget-drag-handle,
      .widget-resize-handle {
        appearance:none;
        -webkit-appearance:none;
        border:1px solid rgba(212,196,168,.38) !important;
        color:#E8D9BC !important;
        background:linear-gradient(145deg,rgba(212,196,168,.19),rgba(212,196,168,.07)) !important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 4px 12px rgba(0,0,0,.22) !important;
      }
      .widget-remove-badge {
        width:30px;
        height:30px;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        border-radius:50%;
        padding:0;
        cursor:pointer;
      }
      .widget-remove-badge svg { width:15px; height:15px; }
      .widget-drag-handle {
        width:30px;
        height:30px;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        border-radius:10px;
        cursor:grab;
        flex:0 0 auto;
      }
      .widget-drag-handle svg { width:16px; height:16px; }
      .widget-resize-handle {
        position:absolute;
        right:10px;
        bottom:10px;
        width:30px;
        height:30px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:10px;
        cursor:pointer;
      }
      .widget-resize-handle svg { width:15px; height:15px; }
      .home-editing .widget-card {
        outline:1px solid rgba(212,196,168,.34);
        animation:nexoraWidgetEditPulse 1.8s ease-in-out infinite;
      }
      .home-editing .widget-drag-handle { cursor:grab; }
      .widget-drag-ghost {
        position:fixed;
        z-index:99999;
        pointer-events:none;
        opacity:.86;
        transform:scale(1.025);
        border:1px solid rgba(212,196,168,.7) !important;
      }
      .widget-drop-target {
        outline:2px solid rgba(212,196,168,.8) !important;
      }
      @keyframes nexoraWidgetEditPulse {
        0%,100% { border-color:rgba(212,196,168,.28); }
        50% { border-color:rgba(212,196,168,.58); }
      }
      #home-edit-toggle-btn { color:var(--gold) !important; }
      #home-edit-done {
        border-radius:999px;
        background:linear-gradient(135deg,#D8C6A4,#A98B5D) !important;
        color:#171411 !important;
        border:1px solid rgba(255,255,255,.22) !important;
      }
      @media(max-width:520px) {
        .widget-grid {
          grid-template-columns:minmax(0,1fr);
          gap:12px;
        }
        .widget-small,.widget-medium,.widget-large {
          grid-column:span 1;
        }
        .widget-card { padding:14px; }
      }
      @media(prefers-reduced-motion:reduce) {
        .home-editing .widget-card { animation:none; }
      }
    `;
    document.head.appendChild(style);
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
      <div class="glass-card live-focus-pill">
        <div class="flex-center">
          <span class="badge-pill badge-sage">${t.phase === 'break' ? 'Break' : 'Focus'}</span>
          <strong class="tabular" id="live-pill-digits" style="font-size:1rem;">${mmss}</strong>
        </div>
        <div class="flex-center">
          <button type="button" class="btn btn-ghost btn-sm" id="live-pill-toggle">${t.status === 'running' ? 'Pause' : 'Resume'}</button>
        </div>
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
    return { total: Math.min(100, ttPts + studyPts + habitPts + fitPts), tasksDone, tasksTotal: tasks.length, studyMins, habitPct: habitProg.pct, fitActive: fitOv.loggedToday || fitOv.isRestDay };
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
            <div class="grid-2">
              <div class="glass-subcard">
                <div class="tiny-note">Screen Time</div>
                <strong data-device-screen-time class="tabular">${screenLabel}</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;">
                  <div data-device-screen-progress class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div>
                </div>
              </div>
              <div class="glass-subcard">
                <div class="tiny-note">Study Target</div>
                <strong class="tabular">${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h</strong>
                <div class="progress-track" style="margin-top:0.35rem;height:5px;">
                  <div class="progress-fill" style="width:${studyPct}%;"></div>
                </div>
              </div>
            </div>
            <div>
              ${nextTwo.length === 0 ? '<div class="glass-subcard tiny-note">All scheduled tasks complete today.</div>' : nextTwo.map((t) => `
                <div class="glass-subcard flex-between" style="padding:0.5rem 0.7rem;margin-bottom:0.35rem;border-left:3px solid var(--gold);">
                  <div class="flex-center">
                    <button type="button" class="check-circle" data-home-tt-toggle="${t.id}"></button>
                    <div>
                      <div style="font-weight:600;font-size:0.86rem;">${FF.Utils.escapeHtml(t.title)}</div>
                      <div class="tiny-note">${t.type === 'fixed' ? `${t.startTime}–${t.endTime}` : 'Deadline'}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${t.id}">Focus</button>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
      case 'daily_score': {
        return `
          <div class="flex-between">
            <div>
              <div class="tabular" style="font-size:2.4rem;font-weight:700;font-family:var(--font-serif);">${score.total} <span style="font-size:0.95rem;color:var(--taupe);">/ 100</span></div>
              <div class="tiny-note">${score.tasksDone}/${score.tasksTotal} tasks • ${habitProg.pct}% habits</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="analytics">View Insights</button>
          </div>
        `;
      }
      case 'timetable': return FF.Timetable?.renderWidgetContent ? FF.Timetable.renderWidgetContent(widget) : '';
      case 'next_task': return nextTask ? `
        <div class="stack-sm">
          <div class="flex-between"><span class="badge-pill">${FF.Utils.escapeHtml(nextTask.category)}</span><span class="tiny-note tabular">${nextTask.type === 'fixed' ? nextTask.startTime : 'Due'}</span></div>
          <strong>${FF.Utils.escapeHtml(nextTask.title)}</strong>
          <div class="flex-center">
            <button type="button" class="btn btn-primary btn-sm" data-home-done="${nextTask.id}">Done</button>
            <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${nextTask.id}">Focus</button>
          </div>
        </div>` : '<p class="muted-text">All tasks complete today.</p>';
      case 'study': return `
        <div class="flex-between">
          <div><div class="tabular" style="font-size:1.8rem;font-weight:700;">${(studyStats.totalMins / 60).toFixed(1)}h</div><div class="tiny-note">Goal: ${(studyStats.targetMins / 60).toFixed(1)}h</div></div>
          <button type="button" class="btn btn-sage btn-sm" data-go="study">Start Focus</button>
        </div>`;
      case 'fitness': return `
        <div class="stack-sm">
          <div class="flex-between">
            <strong>${fitOv.isRestDay ? 'Rest Day' : fitOv.loggedToday ? 'Completed' : 'Move Today'}</strong>
            <span class="badge-pill badge-sage tabular">${fitOv.totalMins7d}m / 7d</span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="fitness">Open Fitness</button>
        </div>`;
      case 'habits': return `
        <div class="stack-sm">
          <div class="flex-between"><strong class="tabular">${habitProg.done}/${habitProg.total} today</strong><span class="badge-pill tabular">${habitProg.pct}%</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${habitProg.pct}%;"></div></div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="habits">Open Habits</button>
        </div>`;
      case 'screentime': {
        const shownMins = deviceScreenMinutes || 0;
        const screenLabel = deviceUsagePermissionMissing ? 'Enable Usage Access' : (deviceScreenMinutes === null ? 'Loading phone usage…' : formatDeviceScreenTime(shownMins));
        return `
          <div class="stack-sm">
            <div class="flex-between"><strong class="tabular" data-device-screen-time>${screenLabel}</strong><button type="button" class="btn btn-ghost btn-sm" id="home-st-expand">${screenTimeExpanded ? 'Less' : 'More'}</button></div>
            <div class="progress-track"><div class="progress-fill" data-device-screen-progress style="width:${Math.min(100, Math.round((shownMins / 240) * 100))}%;"></div></div>
          </div>`;
      }
      default: return '';
    }
  }

  function wireHomeWidgetDragAndResize(root) {
    root.querySelectorAll('[data-widget-drag]').forEach((handle) => {
      handle.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        const card = handle.closest('[data-widget-id]');
        if (!card) return;
        const dragId = card.dataset.widgetId, rect = card.getBoundingClientRect(), startX = ev.clientX, startY = ev.clientY;
        let moving = false, ghost = null, targetId = null;
        const clearMarks = () => root.querySelectorAll('.widget-drop-target').forEach((el) => el.classList.remove('widget-drop-target'));

        function onMove(e) {
          if (!moving && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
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
        ev.preventDefault(); ev.stopPropagation();
        const card = grip.closest('[data-widget-id]');
        if (!card) return;
        const wId = card.dataset.widgetId;
        const sizes = ['small', 'medium', 'large'];
        const currentSize = card.dataset.widgetSize || 'small';
        const nextSize = sizes[(sizes.indexOf(currentSize) + 1) % sizes.length];

        FF.Storage.updateState((s) => {
          const target = s.homeLayout.widgets.find((x) => x.id === wId);
          if (target) target.size = nextSize;
        });
        FF.Utils.haptic?.(10);
        renderHome();
      });
    });

    root.querySelectorAll('[data-widget-id]').forEach((card) => {
      let pressTimer = null;
      let startX = 0, startY = 0;

      card.addEventListener('pointerdown', (ev) => {
        if (homeEditMode || ev.target.closest('button, input, select, a, [data-widget-resize], [data-widget-drag]')) return;
        startX = ev.clientX;
        startY = ev.clientY;
        pressTimer = setTimeout(() => {
          FF.Utils.haptic?.(18);
          homeEditMode = true;
          renderHome();
        }, 460);
      });

      const cancelPress = (e) => {
        if (e.type === 'pointermove') {
          if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
            clearTimeout(pressTimer);
          }
        } else {
          clearTimeout(pressTimer);
        }
      };

      card.addEventListener('pointerup', cancelPress);
      card.addEventListener('pointercancel', cancelPress);
      card.addEventListener('pointermove', cancelPress);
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
          <div class="flex-center">
            <h2 class="section-title">Home</h2>
            <button type="button" class="icon-btn" style="border:none;background:transparent;" id="home-edit-toggle-btn" title="Edit Widgets" aria-label="Edit Widgets">
              ${FF.Icons.edit}
            </button>
          </div>
          ${homeEditMode ? '<button type="button" class="btn btn-primary btn-sm" id="home-edit-done">Done Editing</button>' : ''}
        </div>
        <div class="widget-grid ${homeEditMode ? 'home-editing' : ''}">
          ${visibleWidgets.map((w) => `
            <div class="glass-card widget-card widget-${w.size || 'small'} ${w.tall ? 'widget-tall' : ''}" data-widget-id="${w.id}" data-widget-size="${w.size || 'small'}" data-widget-tall="${Boolean(w.tall)}">
              <div class="widget-head">
                <div class="widget-title-wrap">
                  ${homeEditMode ? `<span class="widget-drag-handle" data-widget-drag="${w.id}" title="Drag to reorder" aria-label="Drag to reorder">${FF.Icons.dragDots}</span>` : ''}
                  <span class="widget-title">${FF.Utils.escapeHtml(w.title)}</span>
                </div>
                ${homeEditMode ? `<div class="widget-edit-controls">
                  <button type="button" class="widget-remove-badge" data-w-hide="${w.id}" title="Remove widget" aria-label="Remove ${FF.Utils.escapeHtml(w.title)}">${FF.Icons.close}</button>
                </div>` : ''}
              </div>
              ${renderWidgetBody(w, score, today)}
              ${homeEditMode ? `<button type="button" class="widget-resize-handle" data-widget-resize="${w.id}" title="Change widget size" aria-label="Change widget size">${FF.Icons.resizeGrip}</button>` : ''}
            </div>
          `).join('')}
        </div>
      `;

      root.querySelector('#home-edit-toggle-btn')?.addEventListener('click', () => {
        homeEditMode = !homeEditMode;
        renderHome();
      });

      root.querySelector('#home-edit-done')?.addEventListener('click', () => {
        homeEditMode = false;
        renderHome();
      });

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
      root.querySelector('#home-st-expand')?.addEventListener('click', () => {
        screenTimeExpanded = !screenTimeExpanded;
        renderHome();
      });

      wireHomeWidgetDragAndResize(root);
      refreshDeviceScreenTime();
    } catch (err) {
      FF.Storage.logError('Home render error', err);
      root.innerHTML = `<div class="glass-card card-pad"><h3>Home Recovering</h3><p class="error-text">${FF.Utils.escapeHtml(err.message)}</p></div>`;
    }
  }

  function openSetupWizard() {
    const overlay = document.getElementById('setup-wizard');
    const body = document.getElementById('wizard-body');
    const prevBtn = document.getElementById('wizard-prev-btn');
    const nextBtn = document.getElementById('wizard-next-btn');
    const skipBtn = document.getElementById('wizard-skip-btn');
    if (!overlay || !body) return;

    const st = FF.Storage.getState();
    const draft = {
      name: st.profile.name === 'Friend' ? '' : st.profile.name,
      primaryFocus: st.profile.primaryFocus || 'Deep Study & Balanced Habits'
    };

    function draw() {
      body.innerHTML = `
        <h2 class="serif-title" style="font-size:1.6rem;margin-bottom:0.4rem;">Welcome to Nexora</h2>
        <p class="muted-text" style="margin-bottom:1rem;">Your personal offline-first productivity OS.</p>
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
    if (skipBtn) skipBtn.onclick = finish;

    overlay.style.removeProperty('display');
    overlay.classList.remove('hidden');
    draw();
  }

  function init() {
    installDashboardGlassStyles();
    renderHeader();
    FF.Navigation.renderNavigation();

    document.getElementById('modal-close-btn')?.addEventListener('click', FF.Utils.closeModal);
    document.getElementById('close-more-sheet')?.addEventListener('click', FF.Navigation.closeMoreSheet);
    document.getElementById('header-search-btn')?.addEventListener('click', FF.Navigation.openGlobalSearch);
    document.getElementById('header-hub-btn')?.addEventListener('click', FF.Navigation.openCommandCentre);
    document.getElementById('header-profile-btn')?.addEventListener('click', () => {
      FF.Settings?.openSubPage?.('profile');
      FF.Navigation.goTo('settings');
    });

    document.getElementById('app-lock-reset-btn')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.settings.appLockEnabled = false;
        s.settings.appLockHash = '';
        s.settings.userManuallyEnabledLock = false;
      });
      document.getElementById('app-lock-overlay')?.classList.add('hidden');
      FF.Utils.showToast('App lock disabled.');
    });

    document.getElementById('app-lock-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('app-lock-overlay')?.classList.add('hidden');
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
