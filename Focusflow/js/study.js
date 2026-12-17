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
      FF.Native.startFocusBlocker(dist).then((r) => {
        if (r?.error) FF.Utils.showToast(`Focus Shield error: ${r.error}`);
      });
    } else {
      FF.Native.stopFocusBlocker();
    }
  }

  function syncTimerOnLoad() {
    const st = FF.Storage.getState(), timer = st.study.timer;
    if (timer.status === 'running' && timer.endTimestamp) {
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) completeCurrentPhase();
      else {
        FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; });
        startTickLoop();
        syncNativeFocusShield(FF.Storage.getState());
      }
    }
    FF.App?.renderLiveFocusPill?.();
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
        const d3 = document.getElementById('live-pill-digits');
        if (d3) d3.textContent = formatted;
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
    FF.App?.renderLiveFocusPill?.();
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
    FF.App?.renderLiveFocusPill?.();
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
    FF.App?.renderLiveFocusPill?.();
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
    FF.Notifications?.sendBrowserNotification(
      completedPhase === 'study' ? 'Focus Block Completed' : 'Break Finished',
      completedPhase === 'study' ? 'Well done. Time to recover.' : 'Ready for your next deep focus session.'
    );
    if (autoNext) startTimer();
    else FF.Navigation.refreshActiveView();
  }

  function openEmergencyExitModal() {
    const strict = Boolean(FF.Storage.getState().study.distraction?.strictExit);
    let countdown = strict ? 10 : 0, cdTimer = null;
    FF.Utils.openModal({
      title: 'Emergency Exit',
      bodyHtml: `
        <div class="stack-md">
          <p class="muted-text">Pausing Focus Shield early requires a brief reflection.</p>
          ${strict ? '<div class="glass-subcard"><strong>Strict Mode:</strong> Wait <span id="ee-wait-sec" class="tabular">10</span>s and type <code>exit focus</code>.</div>' : ''}
          <div class="form-group"><label class="form-label" for="exit-reason-input">Reason *</label><textarea id="exit-reason-input" class="input-field" placeholder="Why are you pausing early?"></textarea></div>
          ${strict ? '<input type="text" id="ee-phrase-inp" class="input-field" placeholder="Type: exit focus">' : ''}
          <p id="exit-err" class="error-text hidden"></p>
        </div>`,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="ee-cancel">Stay Focused</button>
        <button type="button" class="btn btn-danger" id="ee-confirm" ${strict ? 'disabled' : ''}>${strict ? 'Wait 10s...' : 'Log & Exit'}</button>`,
      onOpen: (body, footer) => {
        const okBtn = footer.querySelector('#ee-confirm');
        if (strict) {
          const waitEl = body.querySelector('#ee-wait-sec');
          cdTimer = setInterval(() => {
            countdown--;
            if (waitEl) waitEl.textContent = String(Math.max(0, countdown));
            if (countdown <= 0) {
              clearInterval(cdTimer);
              okBtn.disabled = false;
              okBtn.textContent = 'Log & Exit';
            }
          }, 1000);
        }
        footer.querySelector('#ee-cancel').addEventListener('click', () => {
          clearInterval(cdTimer);
          FF.Utils.closeModal();
        });
        okBtn.addEventListener('click', () => {
          const reason = body.querySelector('#exit-reason-input').value.trim(), err = body.querySelector('#exit-err');
          if (reason.length < 4) {
            err.textContent = 'Enter at least 4 characters.';
            err.classList.remove('hidden');
            return;
          }
          if (strict && body.querySelector('#ee-phrase-inp').value.trim().toLowerCase() !== 'exit focus') {
            err.textContent = 'Type "exit focus" to confirm.';
            err.classList.remove('hidden');
            return;
          }
          clearInterval(cdTimer);
          const updated = FF.Storage.updateState((s) => {
            s.study.distraction.emergencyExits.unshift({
              id: FF.Utils.uid('exit'),
              time: new Date().toISOString(),
              reason
            });
            if (s.study.timer.status === 'running') {
              s.study.timer.remainingSeconds = Math.max(1, Math.ceil((s.study.timer.endTimestamp - Date.now()) / 1000));
              s.study.timer.status = 'paused';
              s.study.timer.endTimestamp = null;
            }
          });
          if (tickInterval) clearInterval(tickInterval);
          syncNativeFocusShield(updated);
          FF.Utils.closeModal();
          FF.App?.renderLiveFocusPill?.();
          render();
        });
      }
    });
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
            { name: 'Twitter / X', package: 'com.twitter.android' },
            { name: 'Facebook', package: 'com.facebook.katana' },
            { name: 'Snapchat', package: 'com.snapchat.android' },
            { name: 'Netflix', package: 'com.netflix.mediaclient' },
            { name: 'Twitch', package: 'tv.twitch.android.app' }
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

          if (!filtered.length) {
            listEl.innerHTML = '<p class="muted-text" style="padding:0.75rem 0;">No matching apps found.</p>';
            return;
          }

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
              </label>
            `;
          }).join('');

          listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
            chk.addEventListener('change', () => {
              const pkg = chk.dataset.pkg, name = chk.dataset.appname;
              FF.Storage.updateState((s) => {
                if (chk.checked) {
                  if (!s.study.distraction.blockedApps.some((x) => (x.packageName || x.package) === pkg)) {
                    s.study.distraction.blockedApps.push({
                      id: FF.Utils.uid('app'),
                      name,
                      packageName: pkg,
                      package: pkg,
                      dailyLimitMins: 30,
                      allowedDuringFocus: false
                    });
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

  async function updatePermissionsUi(container) {
    if (!container) return;
    const p = await FF.Native.getPermissionStatuses();
    const missing = [];

    if (!p.accessibility) {
      missing.push(`
        <div class="glass-subcard flex-between" style="padding:0.6rem 0.85rem;border-left:3px solid var(--gold);">
          <div>
            <strong>1. Accessibility Service</strong>
            <div class="tiny-note">Instant foreground app kick &amp; browser URL shielding</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="perm-acc-grant">Enable</button>
        </div>
      `);
    }

    if (!p.overlay) {
      missing.push(`
        <div class="glass-subcard flex-between" style="padding:0.6rem 0.85rem;border-left:3px solid var(--gold);">
          <div>
            <strong>2. Display Over Apps (Overlay)</strong>
            <div class="tiny-note">Draws the Obsidian Shield warning card</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="perm-ov-grant">Allow</button>
        </div>
      `);
    }

    if (!p.usageStats) {
      missing.push(`
        <div class="glass-subcard flex-between" style="padding:0.6rem 0.85rem;border-left:3px solid var(--gold);">
          <div>
            <strong>3. Usage Access</strong>
            <div class="tiny-note">Detects active distraction launches</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="perm-usg-grant">Allow</button>
        </div>
      `);
    }

    if (missing.length > 0) {
      container.innerHTML = `
        <div class="glass-subcard stack-sm" style="background:rgba(212,196,168,0.08);border:1px dashed var(--gold);margin-bottom:0.75rem;">
          <div class="flex-between">
            <strong style="color:var(--gold);font-size:0.88rem;">Shield Setup Checklist</strong>
            <span class="badge-pill">${missing.length} missing</span>
          </div>
          <div class="stack-sm">${missing.join('')}</div>
        </div>
      `;
      container.querySelector('#perm-acc-grant')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
      container.querySelector('#perm-ov-grant')?.addEventListener('click', () => FF.Native.openOverlaySettings());
      container.querySelector('#perm-usg-grant')?.addEventListener('click', () => FF.Native.openUsageStatsSettings());
    } else {
      container.innerHTML = `
        <div class="flex-between glass-subcard" style="padding:0.5rem 0.85rem;margin-bottom:0.75rem;background:rgba(140,224,193,0.1);border-color:var(--sage);">
          <span style="font-weight:600;font-size:0.86rem;color:var(--sage);">✓ All Shield Permissions Granted</span>
          <span class="badge-pill badge-sage">Shield Ready</span>
        </div>
      `;
    }
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;
    const st = FF.Storage.getState(), stats = getTodayStudyStats(), timer = st.study.timer, today = FF.Utils.todayStr(), dist = st.study.distraction;
    const blockedCount = (dist.blockedApps || []).length;
    const studyPct = Math.min(100, Math.round((stats.totalMins / Math.max(1, stats.targetMins)) * 100));

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Deep Focus &amp; Study</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="study-log-manual-btn">+ Log Study Block</button>
      </div>

      <!-- Redesigned Obsidian Bento Metric Bar -->
      <div class="study-bento-grid">
        <div class="study-bento-card study-bento-target">
          <div class="study-bento-head">
            <span class="study-bento-title">Daily Target</span>
            <span class="study-bento-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="2"/></svg>
            </span>
          </div>
          <div>
            <div class="study-bento-val">${(stats.targetMins / 60).toFixed(1)}<span style="font-size:0.9rem;font-weight:600;">h</span></div>
            <div class="study-bento-sub">${stats.targetMins} mins planned</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${studyPct}%;"></div></div>
        </div>

        <div class="study-bento-card study-bento-studied">
          <div class="study-bento-head">
            <span class="study-bento-title" style="color:var(--sage);">Studied Today</span>
            <span class="study-bento-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 6 12 12 16 14"/></svg>
            </span>
          </div>
          <div>
            <div class="study-bento-val">${Math.floor(stats.totalMins / 60)}h ${stats.totalMins % 60}m</div>
            <div class="study-bento-sub" style="color:var(--sage);">${studyPct}% of goal reached</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${studyPct}%;background:var(--sage);"></div></div>
        </div>

        <div class="study-bento-card study-bento-rem">
          <div class="study-bento-head">
            <span class="study-bento-title">Remaining</span>
            <span class="study-bento-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </span>
          </div>
          <div>
            <div class="study-bento-val">${Math.floor(stats.remainingMins / 60)}h ${stats.remainingMins % 60}m</div>
            <div class="study-bento-sub">${stats.remainingMins > 0 ? 'To hit baseline' : 'Target completed!'}</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${100 - studyPct}%;background:var(--taupe);"></div></div>
        </div>

        <div class="study-bento-card study-bento-consist">
          <div class="study-bento-head">
            <span class="study-bento-title">Consistency</span>
            <span class="study-bento-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </span>
          </div>
          <div>
            <div class="study-bento-val">${stats.consistencyPct}%</div>
            <div class="study-bento-sub">${stats.sessionsCount} sessions (7d)</div>
          </div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${stats.consistencyPct}%;"></div></div>
        </div>
      </div>

      ${timer.justCompletedPhase === 'study' ? `
        <div class="celebration-banner" style="margin-bottom:0.9rem;">
          <strong>Focus Session Complete!</strong>
          <div style="margin-top:0.45rem;">
            <button type="button" class="btn btn-sage btn-sm" id="study-start-break-btn">Start ${st.study.breakDurationMinutes}m Break</button>
          </div>
        </div>` : timer.justCompletedPhase === 'break' ? `
        <div class="celebration-banner" style="margin-bottom:0.9rem;">
          <strong>Break Finished</strong>
          <div style="margin-top:0.45rem;">
            <button type="button" class="btn btn-primary btn-sm" id="study-resume-after-break">Resume Studying</button>
          </div>
        </div>` : ''}

      <!-- Main Focus Window -->
      <div class="grid-2" style="margin-bottom:0.9rem;">
        <div class="glass-card timer-card">
          <span class="badge-pill">${timer.phase === 'study' ? 'Deep Work Session' : 'Recovery Break'} • ${timer.status.toUpperCase()}</span>
          <div id="study-timer-digits" class="timer-digits">${formatMMSS(timer.remainingSeconds)}</div>

          <!-- Presets -->
          <div class="chip-group" style="justify-content:center;margin-bottom:0.85rem;">
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25 / 5</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50 / 10</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90 / 15</button>
          </div>

          <!-- Controls -->
          <div class="flex-center" style="justify-content:center;flex-wrap:wrap;gap:0.5rem;">
            ${timer.status === 'running' ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn">Pause</button>' : `<button type="button" class="btn btn-primary" id="timer-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
            ${timer.status !== 'idle' ? '<button type="button" class="btn btn-sage" id="timer-complete-btn">Finish</button>' : ''}
            <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
          </div>

          ${timer.status === 'running' ? `
            <div class="flex-center" style="justify-content:center;margin-top:0.75rem;">
              <button type="button" class="btn btn-danger btn-sm" id="study-emergency-exit">Emergency Exit</button>
            </div>` : ''}
        </div>

        <div class="glass-card card-pad stack-sm">
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">Target &amp; Timer Settings</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="std-target-hrs">Daily Target (Hours)</label>
              <input type="number" step="0.5" min="0.5" max="16" id="std-target-hrs" class="input-field" value="${(st.study.dailyTargetMinutes / 60).toFixed(1)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="std-study-mins">Focus Block (Mins)</label>
              <input type="number" min="5" max="180" id="std-study-mins" class="input-field" value="${st.study.studyDurationMinutes}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="std-break-mins">Break Length (Mins)</label>
              <input type="number" min="1" max="60" id="std-break-mins" class="input-field" value="${st.study.breakDurationMinutes}">
            </div>
            <div class="form-group" style="justify-content:flex-end;">
              <label class="switch-row">
                <span>Auto-Start Next Block</span>
                <span class="switch"><input type="checkbox" id="std-auto-next" ${st.study.autoStartNext ? 'checked' : ''}><span class="switch-slider"></span></span>
              </label>
            </div>
          </div>
          <div style="margin-top:0.4rem;">
            <button type="button" class="btn btn-sage btn-sm" id="std-save-prefs">Save Settings</button>
          </div>
        </div>
      </div>

      <!-- Restored & Organized Nexora Shield Window -->
      <div class="glass-card card-pad stack-sm">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.2rem;">Nexora Shield</h3>
            <div class="tiny-note">Automated distraction blocker &amp; website filter</div>
          </div>
          <span class="badge-pill">${blockedCount} apps configured</span>
        </div>

        <!-- Permissions Status Checklist Slot -->
        <div id="study-shield-perms"></div>

        <label class="switch-row" style="padding-top:0.4rem;">
          <div>
            <strong>Block Selected Apps</strong>
            <div class="tiny-note">Boots distractions to home screen and presents Obsidian Shield</div>
          </div>
          <span class="switch">
            <input type="checkbox" id="dist-app-toggle" ${dist.appBlockingEnabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </span>
        </label>

        <div class="flex-center" style="flex-wrap:wrap;margin:0.25rem 0 0.5rem;">
          <button type="button" class="btn btn-primary btn-sm" id="dist-pick-apps-btn">Choose Apps (${blockedCount})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="dist-test-shield-btn">Verify Shield Active</button>
        </div>

        ${blockedCount > 0 ? `
          <div class="chip-group" style="margin-bottom:0.4rem;">
            ${dist.blockedApps.map((a) => `<span class="badge-pill badge-sage">${FF.Utils.escapeHtml(a.name || a.packageName || a.package)}</span>`).join('')}
          </div>` : ''}

        <label class="switch-row">
          <div>
            <strong>Website Filter (Browser URL Shield)</strong>
            <div class="tiny-note">Monitors address bar in Chrome, Brave, Firefox &amp; Samsung Internet</div>
          </div>
          <span class="switch">
            <input type="checkbox" id="dist-web-toggle" ${dist.websiteBlockingEnabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </span>
        </label>

        <div class="form-group">
          <label class="form-label" for="dist-web-list">Blocked Websites (comma separated)</label>
          <input id="dist-web-list" class="input-field" value="${FF.Utils.escapeHtml((dist.blockedWebsites || []).join(', '))}" placeholder="e.g., instagram.com, reddit.com">
        </div>

        <div class="form-group">
          <label class="form-label" for="dist-warning-msg">Shield Overlay Warning Message</label>
          <input id="dist-warning-msg" class="input-field" value="${FF.Utils.escapeHtml(dist.warningMessage || 'Stay aligned with your focus session.')}">
        </div>

        <label class="switch-row">
          <div>
            <strong>Strict Emergency Exit</strong>
            <div class="tiny-note">Requires 10-second wait and confirmation phrase to pause early</div>
          </div>
          <span class="switch">
            <input type="checkbox" id="dist-strict-exit" ${dist.strictExit ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </span>
        </label>

        <div class="flex-center" style="margin-top:0.45rem;">
          <button type="button" class="btn btn-sage" id="dist-save-btn">Save Shield Rules</button>
        </div>
      </div>
    `;

    updatePermissionsUi(root.querySelector('#study-shield-perms'));

    root.querySelector('#dist-test-shield-btn')?.addEventListener('click', async () => {
      const p = await FF.Native.getPermissionStatuses();
      if (!p.accessibility && !p.overlay) {
        FF.Utils.showToast('Please enable Accessibility and Overlay first.');
      } else {
        FF.Utils.showToast('Nexora Shield is armed and ready.');
      }
    });

    root.querySelector('#timer-start-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);
    root.querySelector('#timer-complete-btn')?.addEventListener('click', completeCurrentPhase);
    root.querySelector('#study-start-break-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-resume-after-break')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-emergency-exit')?.addEventListener('click', openEmergencyExitModal);
    root.querySelector('#dist-pick-apps-btn')?.addEventListener('click', openDeviceAppPickerModal);

    root.querySelectorAll('[data-preset-focus]').forEach((chip) => chip.addEventListener('click', () => {
      const [f, b] = chip.dataset.presetFocus.split(':').map(Number);
      FF.Storage.updateState((s) => {
        s.study.studyDurationMinutes = f;
        s.study.breakDurationMinutes = b;
        if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? f : b) * 60;
      });
      FF.Utils.haptic?.(8);
      render();
    }));

    root.querySelector('#std-save-prefs')?.addEventListener('click', () => {
      const hrs = Math.max(0.5, Number(root.querySelector('#std-target-hrs').value || 6));
      const sMins = Math.max(5, Number(root.querySelector('#std-study-mins').value || 50));
      const bMins = Math.max(1, Number(root.querySelector('#std-break-mins').value || 10));
      FF.Storage.updateState((s) => {
        s.study.dailyTargetMinutes = Math.round(hrs * 60);
        s.study.studyDurationMinutes = sMins;
        s.study.breakDurationMinutes = bMins;
        s.study.autoStartNext = root.querySelector('#std-auto-next').checked;
        if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? sMins : bMins) * 60;
      });
      FF.Utils.showToast('Study settings saved.');
      render();
    });

    root.querySelector('#dist-save-btn')?.addEventListener('click', () => {
      const updated = FF.Storage.updateState((s) => {
        s.study.distraction.websiteBlockingEnabled = root.querySelector('#dist-web-toggle').checked;
        s.study.distraction.appBlockingEnabled = root.querySelector('#dist-app-toggle').checked;
        s.study.distraction.strictExit = root.querySelector('#dist-strict-exit').checked;
        s.study.distraction.blockedWebsites = root.querySelector('#dist-web-list').value.split(',').map((x) => x.trim()).filter(Boolean);
        s.study.distraction.warningMessage = root.querySelector('#dist-warning-msg').value.trim() || 'Stay focused.';
      });
      syncNativeFocusShield(updated);
      FF.Utils.showToast('Shield rules saved.');
      render();
    });

    root.querySelector('#study-log-manual-btn')?.addEventListener('click', () => {
      FF.Utils.openModal({
        title: 'Log Self-Study Block',
        bodyHtml: `
          <div class="form-group"><label class="form-label" for="manual-std-mins">Duration (Minutes)</label><input type="number" id="manual-std-mins" class="input-field" min="5" max="600" value="50"></div>
          <div class="form-group"><label class="form-label" for="manual-std-date">Date</label><input type="date" id="manual-std-date" class="input-field" value="${today}"></div>`,
        footerHtml: '<button type="button" class="btn btn-primary" id="manual-std-save">Save Study Time</button>',
        onOpen: (body, footer) => footer.querySelector('#manual-std-save').addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            s.study.sessions.unshift({
              id: FF.Utils.uid('std'),
              date: body.querySelector('#manual-std-date').value || today,
              durationMinutes: Math.max(5, Number(body.querySelector('#manual-std-mins').value || 50)),
              completedAt: new Date().toISOString()
            });
          });
          FF.Utils.closeModal();
          FF.Navigation.refreshActiveView();
        })
      });
    });
  }

  FF.Study = {
    render,
    syncTimerOnLoad,
    startTimer,
    startFromTask,
    pauseTimer,
    resetTimer,
    getTodayStudyStats
  };
})();
