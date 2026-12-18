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

  function renderHeader() {
    const st = FF.Storage.getState(), now = new Date();
    const dateEl = document.getElementById('header-date');
    const greetEl = document.getElementById('header-greeting');
    const avatarEl = document.getElementById('header-avatar');

    if (dateEl) dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const hr = now.getHours();
    const sal = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (greetEl) greetEl.textContent = `${sal}, ${st.profile?.name || 'Friend'}`;
    if (avatarEl) avatarEl.textContent = (st.profile?.name || 'N').charAt(0).toUpperCase();
  }

  function renderLiveFocusPill() {
    const slot = document.getElementById('live-focus-pill-slot');
    if (!slot) return;
    const t = FF.Storage.getState().study?.timer;
    if (!t || t.status === 'idle') {
      slot.innerHTML = '';
      return;
    }
    const sec = Math.max(0, t.remainingSeconds || 0);
    const mmss = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    slot.innerHTML = `
      <div class="glass-card live-focus-pill" style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem 1.15rem;margin-bottom:0.95rem;">
        <div class="flex-center" style="gap:0.6rem;">
          <span class="badge-pill">${t.phase === 'break' ? 'Break' : 'Focus'}</span>
          <strong class="tabular" id="live-pill-digits" style="font-size:1.1rem;color:var(--accent-primary);">${mmss}</strong>
        </div>
        <div class="flex-center" style="gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="live-pill-toggle">${t.status === 'running' ? 'Pause' : 'Resume'}</button>
        </div>
      </div>
    `;
    slot.querySelector('#live-pill-toggle')?.addEventListener('click', () => {
      FF.Utils.haptic?.(8);
      if (t.status === 'running') FF.Study?.pauseTimer?.();
      else FF.Study?.startTimer?.();
      renderLiveFocusPill();
    });
  }

  function computeDailyScore(dateStr = FF.Utils.todayStr()) {
    const st = FF.Storage.getState();
    const tasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(dateStr).filter((t) => t.type !== 'unscheduled') : [];
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const ttPts = tasks.length ? Math.round((tasksDone / tasks.length) * 25) : 15;
    const studyMins = (st.study?.sessions || []).filter((s) => s.date === dateStr).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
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

  function renderWidgetBody(widget, score, today) {
    const st = FF.Storage.getState();
    const studyStats = FF.Study?.getTodayStudyStats ? FF.Study.getTodayStudyStats() : { totalMins: 0, targetMins: 360 };
    const fitOv = FF.Fitness?.getFitnessOverview ? FF.Fitness.getFitnessOverview() : { isRestDay: false, loggedToday: false, totalMins7d: 0 };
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
                <strong data-device-screen-time class="tabular" style="font-size:1.05rem;color:var(--ink);">${screenLabel}</strong>
                <div class="progress-track" style="margin-top:0.4rem;height:4px;">
                  <div data-device-screen-progress class="progress-fill" style="width:${Math.min(100, Math.round((totalScreenMins / 240) * 100))}%;"></div>
                </div>
              </div>
              <div class="glass-subcard">
                <div class="tiny-note">Study Target</div>
                <strong class="tabular" style="font-size:1.05rem;color:var(--accent-primary);">${(studyStats.totalMins / 60).toFixed(1)}h / ${(studyStats.targetMins / 60).toFixed(1)}h</strong>
                <div class="progress-track" style="margin-top:0.4rem;height:4px;">
                  <div class="progress-fill" style="width:${studyPct}%;"></div>
                </div>
              </div>
            </div>
            <div>
              ${nextTwo.length === 0 ? '<div class="glass-subcard tiny-note" style="text-align:center;padding:0.75rem;">All scheduled tasks complete today.</div>' : nextTwo.map((t) => `
                <div class="glass-subcard flex-between" style="padding:0.6rem 0.85rem;margin-bottom:0.45rem;border-left:3px solid var(--accent-primary);">
                  <div class="flex-center" style="gap:0.75rem;min-width:0;flex:1;">
                    <button type="button" class="check-circle" data-home-tt-toggle="${t.id}" aria-label="Mark task done"></button>
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:600;font-size:0.88rem;color:var(--ink);">${FF.Utils.escapeHtml(t.title)}</div>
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
              <div class="tabular" style="font-size:2.6rem;font-weight:700;font-family:var(--font-serif);color:var(--accent-primary);line-height:1;">
                ${score.total} <span style="font-size:1rem;color:var(--taupe);">/ 100</span>
              </div>
              <div class="tiny-note" style="margin-top:0.3rem;">${score.tasksDone}/${score.tasksTotal} tasks • ${habitProg.pct}% habits</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="analytics">View Insights</button>
          </div>
        `;
      }
      case 'timetable': return FF.Timetable?.renderWidgetContent ? FF.Timetable.renderWidgetContent(widget) : '';
      case 'next_task': return nextTask ? `
        <div class="stack-sm">
          <div class="flex-between">
            <span class="badge-pill">${FF.Utils.escapeHtml(nextTask.category || 'Task')}</span>
            <span class="tiny-note tabular">${nextTask.type === 'fixed' ? nextTask.startTime : 'Due'}</span>
          </div>
          <strong style="font-size:1rem;color:var(--ink);">${FF.Utils.escapeHtml(nextTask.title)}</strong>
          <div class="flex-center" style="gap:0.45rem;margin-top:0.2rem;">
            <button type="button" class="btn btn-primary btn-sm" data-home-done="${nextTask.id}">Done</button>
            <button type="button" class="btn btn-ghost btn-sm" data-home-focus="${nextTask.id}">Focus</button>
          </div>
        </div>` : '<p class="muted-text" style="margin:0;padding:0.4rem 0;">All tasks complete today.</p>';
      case 'study': return `
        <div class="flex-between">
          <div>
            <div class="tabular" style="font-size:2rem;font-weight:700;color:var(--accent-primary);">${(studyStats.totalMins / 60).toFixed(1)}h</div>
            <div class="tiny-note">Goal: ${(studyStats.targetMins / 60).toFixed(1)}h</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-go="study">Start Focus</button>
        </div>`;
      case 'fitness': return `
        <div class="stack-sm">
          <div class="flex-between">
            <strong style="color:var(--ink);">${fitOv.isRestDay ? 'Rest & Recovery' : fitOv.loggedToday ? 'Completed' : 'Move Today'}</strong>
            <span class="badge-pill badge-sage tabular">${fitOv.totalMins7d}m / 7d</span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="fitness" style="margin-top:0.3rem;">Open Fitness</button>
        </div>`;
      case 'habits': return `
        <div class="stack-sm">
          <div class="flex-between">
            <strong class="tabular" style="color:var(--ink);">${habitProg.done}/${habitProg.total} completed</strong>
            <span class="badge-pill tabular">${habitProg.pct}%</span>
          </div>
          <div class="progress-track" style="height:5px;"><div class="progress-fill" style="width:${habitProg.pct}%;"></div></div>
          <button type="button" class="btn btn-ghost btn-sm" data-go="habits" style="margin-top:0.3rem;">Open Habits</button>
        </div>`;
      case 'screentime': {
        const shownMins = deviceScreenMinutes || 0;
        const screenLabel = deviceUsagePermissionMissing ? 'Enable Usage Access' : (deviceScreenMinutes === null ? 'Loading phone usage…' : formatDeviceScreenTime(shownMins));
        return `
          <div class="stack-sm">
            <div class="flex-between">
              <strong class="tabular" data-device-screen-time style="color:var(--ink);">${screenLabel}</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="home-st-expand">${screenTimeExpanded ? 'Less' : 'More'}</button>
            </div>
            <div class="progress-track" style="height:5px;">
              <div class="progress-fill" data-device-screen-progress style="width:${Math.min(100, Math.round((shownMins / 240) * 100))}%;"></div>
            </div>
          </div>`;
      }
      default: return '';
    }
  }

  function wireHomeWidgetDragAndResize(root) {
    // Reorder dragging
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
          } else {
            targetId = null;
          }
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

    // Resize button / handle
    root.querySelectorAll('[data-widget-resize]').forEach((grip) => {
      grip.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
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

    // Long press to trigger Edit Mode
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
      const visibleWidgets = (st.homeLayout?.widgets || []).filter((w) => w.visible && w.type !== 'quick_actions');

      document.body.classList.toggle('edit-mode', homeEditMode);
      root.classList.toggle('edit-mode', homeEditMode);

      root.innerHTML = `
        <div class="home-header-row">
          <div class="flex-center" style="gap:0.75rem;">
            <h2 class="home-title">Home</h2>
            <button type="button" class="home-edit-btn" id="home-edit-toggle-btn" title="Toggle Edit Mode" aria-label="Edit Widgets">
              ${homeEditMode ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"></polyline></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>'}
            </button>
          </div>
          ${homeEditMode ? '<button type="button" class="btn btn-primary btn-sm" id="home-edit-done">Done</button>' : ''}
        </div>

        <div class="stack-md" id="home-widget-stack" style="gap:1.4rem;">
          ${visibleWidgets.map((w) => {
            const size = w.size || 'small';
            const minH = size === 'large' ? '340px' : size === 'medium' ? '220px' : '140px';
            return `
              <div class="glass-card home-widget widget-card widget-${size}" data-widget-id="${w.id}" data-widget-size="${size}" style="min-height:${minH};">
                <div class="flex-between" style="margin-bottom:0.4rem;">
                  <div class="flex-center" style="gap:0.4rem;">
                    ${homeEditMode ? `<span class="widget-drag-handle" data-widget-drag="${w.id}" style="cursor:grab;color:var(--taupe);">${FF.Icons?.dragDots || '⋮⋮'}</span>` : ''}
                    <h3 class="widget-header-title">${FF.Utils.escapeHtml(w.title)}</h3>
                  </div>
                </div>

                ${homeEditMode ? `
                  <button type="button" class="widget-remove-btn" data-w-hide="${w.id}" aria-label="Remove ${FF.Utils.escapeHtml(w.title)}" title="Remove widget"></button>
                  <div class="widget-resize-handle" data-widget-resize="${w.id}" aria-label="Change widget size" title="Change size">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                  </div>
                ` : ''}

                ${renderWidgetBody(w, score, today)}
              </div>
            `;
          }).join('')}
        </div>
      `;

      root.querySelector('#home-edit-toggle-btn')?.addEventListener('click', () => {
        homeEditMode = !homeEditMode;
        FF.Utils.haptic?.(10);
        renderHome();
      });

      root.querySelector('#home-edit-done')?.addEventListener('click', () => {
        homeEditMode = false;
        renderHome();
      });

      root.querySelectorAll('[data-w-hide]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const wId = b.dataset.wHide;
        const card = b.closest('.home-widget');
        if (card) {
          card.style.transform = 'scale(0.8)';
          card.style.opacity = '0';
          setTimeout(() => {
            FF.Storage.updateState((s) => {
              const target = s.homeLayout?.widgets?.find((x) => x.id === wId);
              if (target) target.visible = false;
            });
            renderHome();
          }, 200);
        }
      }));

      root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => FF.Navigation.goTo(b.dataset.go)));
      root.querySelectorAll('[data-home-tt-toggle], [data-home-done]').forEach((b) => b.addEventListener('click', () => {
        FF.Utils.haptic?.(10);
        FF.Timetable.toggleTaskComplete(b.dataset.homeTtToggle || b.dataset.homeDone, today);
        renderHome();
      }));
      root.querySelectorAll('[data-home-focus]').forEach((b) => b.addEventListener('click', () => {
        const task = st.timetable?.tasks?.find((t) => t.id === b.dataset.homeFocus);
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
      root.innerHTML = `<div class="glass-card card-pad"><h3>Home</h3><p class="error-text">${FF.Utils.escapeHtml(err.message)}</p></div>`;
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
      name: st.profile?.name === 'Friend' ? '' : (st.profile?.name || ''),
      primaryFocus: st.profile?.primaryFocus || 'Deep Study & Balanced Habits'
    };

    body.innerHTML = `
      <h2 style="font-family:var(--font-serif);font-size:1.85rem;margin-bottom:0.35rem;color:var(--ink);">Welcome to Nexora</h2>
      <p class="muted-text" style="margin-bottom:1.15rem;">Your personal offline-first productivity platform.</p>
      <div class="form-group">
        <label class="form-label" for="wz-name">Your Name</label>
        <input id="wz-name" class="input-field" value="${FF.Utils.escapeHtml(draft.name)}" placeholder="e.g., Aarav" autocomplete="off">
      </div>
      <div class="form-group">
        <label class="form-label" for="wz-focus">Primary Focus</label>
        <input id="wz-focus" class="input-field" value="${FF.Utils.escapeHtml(draft.primaryFocus)}">
      </div>
    `;

    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.textContent = 'Launch Nexora';

    function finish() {
      const name = body.querySelector('#wz-name')?.value.trim() || 'Friend';
      const focus = body.querySelector('#wz-focus')?.value.trim() || 'Deep Study & Balanced Habits';
      FF.Storage.updateState((s) => {
        s.setupCompleted = true;
        s.profile = s.profile || {};
        s.profile.name = name;
        s.profile.primaryFocus = focus;
      });
      overlay.classList.add('hidden');
      overlay.style.setProperty('display', 'none', 'important');
      renderHeader();
      FF.Navigation.goTo('home');
    }

    if (nextBtn) nextBtn.onclick = finish;
    if (skipBtn) skipBtn.onclick = finish;

    overlay.classList.remove('hidden');
    overlay.style.removeProperty('display');
  }

  function init() {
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

    document.getElementById('nx-edit-mode-pill')?.addEventListener('click', () => {
      homeEditMode = false;
      renderHome();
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
      const wz = document.getElementById('setup-wizard');
      if (wz) {
        wz.classList.add('hidden');
        wz.style.setProperty('display', 'none', 'important');
      }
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
