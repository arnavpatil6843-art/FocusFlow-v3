
(function () {
  const FF = (window.FF = window.FF || {});
  let tickInterval = null;
  let tickCounter = 0;
  let standbyOpen = false;
  let standbyClockTimer = null;
  let standbyMediaTimer = null;
  let wakeLockSentinel = null;
  let pixelShiftOffset = 0;
  let lastNowPlaying = { active: false, title: '', artist: '', packageName: '' };

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatClockNow() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function toSpotifyEmbedUrl(rawUrl) {
    const clean = String(rawUrl || '').trim();
    if (!clean) return '';
    const match = clean.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/i);
    if (match) return `https://open.spotify.com/embed/${match[1].toLowerCase()}/${match[2]}?theme=0`;
    const uriMatch = clean.match(/spotify:(track|album|playlist|episode|show):([a-zA-Z0-9]+)/i);
    if (uriMatch) return `https://open.spotify.com/embed/${uriMatch[1].toLowerCase()}/${uriMatch[2]}?theme=0`;
    return '';
  }

  function getTodayStudyStats() {
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const sessions = st.study?.sessions || [];
    const todaySessions = sessions.filter((s) => s.date === today);
    const totalMins = todaySessions.reduce((acc, s) => acc + Number(s.durationMinutes || 0), 0);
    const targetMins = Number(st.study?.dailyTargetMinutes || 360);
    const remainingMins = Math.max(0, targetMins - totalMins);

    let activeDays = 0;
    for (let i = 0; i < 7; i++) {
      const d = FF.Utils.addDays(today, -i);
      if (sessions.some((s) => s.date === d)) activeDays++;
    }

    return {
      totalMins,
      targetMins,
      remainingMins,
      sessionsCount: todaySessions.length,
      consistencyPct: Math.round((activeDays / 7) * 100)
    };
  }

  function syncNativeFocusShield(st) {
    if (!FF.Native?.isNativeAndroid()) return;
    const t = st.study.timer;
    const dist = st.study.distraction || {};
    if (t.status === 'running' && t.phase === 'study' && (dist.appBlockingEnabled || dist.websiteBlockingEnabled)) {
      FF.Native.startFocusBlocker(dist);
    } else {
      FF.Native.stopFocusBlocker();
    }
  }

  async function acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    try {
      if (wakeLockSentinel) {
        wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_) {}
  }

  async function refreshStandByNowPlaying(overlay) {
    if (!overlay || !FF.Native?.isNativeAndroid()) return;
    const np = await FF.Native.getNowPlaying();
    if (np && np.available) {
      lastNowPlaying = np;
      const titleEl = overlay.querySelector('#sb-np-title');
      const artistEl = overlay.querySelector('#sb-np-artist');
      const permEl = overlay.querySelector('#sb-np-perm-hint');
      if (titleEl) titleEl.textContent = np.title || 'Spotify Ready';
      if (artistEl) artistEl.textContent = np.artist || (np.active ? 'Playing on device' : 'Tap Play or Open Spotify');
      if (permEl) permEl.classList.toggle('hidden', Boolean(np.listenerEnabled));
    }
  }

  // Pure-Black Split-Screen StandBy Mode (Left: Clock & Countdown | Right: Spotify)
  function renderStandByOverlay() {
    let overlay = document.getElementById('ff-standby-overlay');
    if (!standbyOpen) {
      if (overlay) overlay.remove();
      return;
    }
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'ff-standby-overlay';
      overlay.className = 'standby-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'StandBy Focus Mode');
      document.body.appendChild(overlay);
    }

    const st = FF.Storage.getState();
    const timer = st.study.timer;
    const stats = getTodayStudyStats();
    const today = FF.Utils.todayStr();
    const dayTasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(today) : [];
    const linkedTask = timer.linkedTaskId
      ? (st.timetable.tasks || []).find((t) => t.id === timer.linkedTaskId)
      : dayTasks.find((t) => !t.completedDates?.[today]);
    const pct = Math.min(100, Math.round((stats.totalMins / Math.max(1, stats.targetMins)) * 100));
    const embedSrc = toSpotifyEmbedUrl(st.study.standbySpotifyUrl || '');
    const isFinalMinute = timer.status === 'running' && timer.remainingSeconds <= 60;
    const isNative = FF.Native?.isNativeAndroid();

    overlay.innerHTML = `
      <div class="standby-topbar">
        <span style="font-size:0.78rem;letter-spacing:0.08em;color:rgba(255,255,255,0.55);text-transform:uppercase;">FocusFlow StandBy</span>
        <button type="button" class="standby-btn" id="sb-exit-btn">Exit StandBy</button>
      </div>

      <div class="standby-split">
        <!-- LEFT PANEL: Clock + Study Countdown + Controls (Double-Tap to Pause/Resume) -->
        <div class="standby-panel standby-left" id="sb-left-panel" style="${isFinalMinute ? 'border-color:rgba(197,164,109,0.75);box-shadow:0 0 28px rgba(197,164,109,0.22);' : ''}">
          <div id="sb-left-shift" style="display:flex;flex-direction:column;align-items:center;gap:0.7rem;width:100%;transform:translate(${pixelShiftOffset}px, ${pixelShiftOffset}px);">
            <div id="standby-clock-now" class="standby-clock-now">${formatClockNow()}</div>
            <div style="font-size:0.78rem;color:#C5A46D;font-weight:700;letter-spacing:0.06em;">
              ${timer.phase === 'study' ? 'DEEP FOCUS' : 'RECOVERY BREAK'} • ${timer.status.toUpperCase()}
            </div>
            <div id="standby-timer-digits" class="standby-digits">${formatMMSS(timer.remainingSeconds)}</div>
            <div style="font-size:0.86rem;color:rgba(255,255,255,0.72);">
              ${linkedTask ? FF.Utils.escapeHtml(linkedTask.title) : 'Double-tap panel to pause / resume'}
            </div>
            <div style="width:100%;max-width:290px;">
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:rgba(255,255,255,0.55);margin-bottom:0.25rem;" class="tabular">
                <span>${(stats.totalMins / 60).toFixed(1)}h done</span>
                <span>${pct}% of ${(stats.targetMins / 60).toFixed(1)}h</span>
              </div>
              <div class="progress-track" style="background:rgba(255,255,255,0.14);"><div class="progress-fill" style="width:${pct}%;"></div></div>
            </div>
            <div class="flex-center" style="justify-content:center;flex-wrap:wrap;margin-top:0.3rem;">
              ${timer.status === 'running'
                ? '<button type="button" class="standby-btn" id="sb-pause-btn">Pause</button>'
                : `<button type="button" class="standby-btn gold" id="sb-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
              ${timer.status !== 'idle' ? '<button type="button" class="standby-btn" id="sb-finish-btn">Finish Phase</button>' : ''}
            </div>
          </div>
        </div>

        <!-- RIGHT PANEL: Pure-Black Spotify Hub (Native Media Controller + Open Spotify + Embedded Player) -->
        <div class="standby-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <div class="flex-center" style="color:#1DB954;">
              ${FF.Icons.spotify}
              <strong style="color:#FFFFFF;font-size:1rem;">Spotify</strong>
            </div>
            ${isNative ? '<button type="button" class="standby-btn accent" id="sb-open-spotify">Open Spotify</button>' : '<a class="standby-btn accent" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Open Spotify</a>'}
          </div>

          <div class="standby-media-box" style="margin:0.65rem 0;">
            <div style="font-size:0.72rem;color:rgba(255,255,255,0.48);margin-bottom:0.2rem;">DEVICE PLAYBACK</div>
            <div id="sb-np-title" style="font-weight:700;font-size:1rem;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${FF.Utils.escapeHtml(lastNowPlaying.title || 'Spotify Ready')}</div>
            <div id="sb-np-artist" style="font-size:0.82rem;color:rgba(255,255,255,0.62);margin-bottom:0.7rem;">${FF.Utils.escapeHtml(lastNowPlaying.artist || (isNative ? 'Control background playback' : 'Play Spotify in app or embed below'))}</div>
            <div class="flex-center" style="justify-content:center;gap:0.9rem;">
              <button type="button" class="standby-btn" id="sb-prev-btn" aria-label="Previous track">${FF.Icons.prev}</button>
              <button type="button" class="standby-btn accent" id="sb-playpause-btn" aria-label="Play or Pause">${FF.Icons.play}</button>
              <button type="button" class="standby-btn" id="sb-next-btn" aria-label="Next track">${FF.Icons.next}</button>
            </div>
            ${isNative ? `<div id="sb-np-perm-hint" class="hidden" style="margin-top:0.55rem;text-align:center;">
              <button type="button" class="standby-btn" id="sb-grant-notif-listener" style="font-size:0.74rem;padding:0.3rem 0.7rem;">Enable Track Name Display</button>
            </div>` : ''}
          </div>

          <div style="display:flex;flex-direction:column;gap:0.45rem;">
            ${embedSrc ? `<iframe class="standby-embed-frame" src="${FF.Utils.escapeHtml(embedSrc)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : ''}
            <div style="display:flex;gap:0.4rem;">
              <input type="text" id="sb-spotify-url" class="input-field" style="background:rgba(255,255,255,0.08);color:#FFFFFF;border-color:rgba(255,255,255,0.16);padding:0.45rem 0.7rem;font-size:0.8rem;" placeholder="Paste Spotify playlist/track link..." value="${FF.Utils.escapeHtml(st.study.standbySpotifyUrl || '')}">
              <button type="button" class="standby-btn" id="sb-save-spotify">Load</button>
            </div>
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#sb-exit-btn')?.addEventListener('click', exitStandBy);
    overlay.querySelector('#sb-start-btn')?.addEventListener('click', () => startTimer());
    overlay.querySelector('#sb-pause-btn')?.addEventListener('click', pauseTimer);
    overlay.querySelector('#sb-finish-btn')?.addEventListener('click', completeCurrentPhase);

    // Double-Tap Left Panel to Pause/Resume (#4)
    let lastTap = 0;
    overlay.querySelector('#sb-left-panel')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const nowMs = Date.now();
      if (nowMs - lastTap < 340) {
        FF.Utils.haptic?.(12);
        const curStatus = FF.Storage.getState().study.timer.status;
        if (curStatus === 'running') pauseTimer();
        else startTimer();
      }
      lastTap = nowMs;
    });

    overlay.querySelector('#sb-open-spotify')?.addEventListener('click', () => FF.Native.openSpotifyApp());
    overlay.querySelector('#sb-prev-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(8); FF.Native.mediaControl('previous'); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });
    overlay.querySelector('#sb-playpause-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(8); FF.Native.mediaControl('play_pause'); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });
    overlay.querySelector('#sb-next-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(8); FF.Native.mediaControl('next'); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });
    overlay.querySelector('#sb-grant-notif-listener')?.addEventListener('click', () => FF.Native.openNotificationListenerSettings());

    overlay.querySelector('#sb-save-spotify')?.addEventListener('click', () => {
      const url = overlay.querySelector('#sb-spotify-url').value.trim();
      FF.Storage.updateState((s) => { s.study.standbySpotifyUrl = url; });
      if (url && !toSpotifyEmbedUrl(url)) FF.Utils.showToast('Paste a valid open.spotify.com playlist, album, or track URL.');
      renderStandByOverlay();
    });

    refreshStandByNowPlaying(overlay);
  }

  function enterStandBy() {
    standbyOpen = true;
    acquireWakeLock();
    try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (_) {}

    if (standbyClockTimer) clearInterval(standbyClockTimer);
    let secCount = 0;
    standbyClockTimer = setInterval(() => {
      const clockEl = document.getElementById('standby-clock-now');
      if (clockEl) clockEl.textContent = formatClockNow();
      secCount++;
      if (secCount % 60 === 0) {
        pixelShiftOffset = pixelShiftOffset === 1 ? -1 : 1;
        const shiftEl = document.getElementById('sb-left-shift');
        if (shiftEl) shiftEl.style.transform = `translate(${pixelShiftOffset}px, ${pixelShiftOffset}px)`;
      }
    }, 1000);

    if (standbyMediaTimer) clearInterval(standbyMediaTimer);
    standbyMediaTimer = setInterval(() => {
      const ov = document.getElementById('ff-standby-overlay');
      if (ov) refreshStandByNowPlaying(ov);
    }, 3000);

    renderStandByOverlay();
  }

  function exitStandBy() {
    standbyOpen = false;
    releaseWakeLock();
    try { screen.orientation?.unlock?.(); } catch (_) {}
    if (standbyClockTimer) clearInterval(standbyClockTimer);
    if (standbyMediaTimer) clearInterval(standbyMediaTimer);
    renderStandByOverlay();
  }

  function syncTimerOnLoad() {
    const st = FF.Storage.getState();
    const timer = st.study.timer;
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
      const st = FF.Storage.getState();
      const timer = st.study.timer;
      if (timer.status !== 'running' || !timer.endTimestamp) {
        clearInterval(tickInterval);
        return;
      }
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        completeCurrentPhase();
      } else {
        tickCounter++;
        if (tickCounter % 10 === 0) {
          FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; });
        } else {
          timer.remainingSeconds = left;
        }
        const formatted = formatMMSS(left);
        const d1 = document.getElementById('study-timer-digits');
        if (d1) d1.textContent = formatted;
        const d2 = document.getElementById('standby-timer-digits');
        if (d2) d2.textContent = formatted;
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
        const mins = t.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes;
        t.remainingSeconds = mins * 60;
      }
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000;
      t.status = 'running';
    });
    FF.Utils.haptic?.(10);
    startTickLoop();
    syncNativeFocusShield(updated);
    FF.App?.renderLiveFocusPill?.();
    render();
    if (standbyOpen) renderStandByOverlay();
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
    if (standbyOpen) renderStandByOverlay();
  }

  function resetTimer() {
    if (tickInterval) clearInterval(tickInterval);
    const updated = FF.Storage.updateState((st) => {
      st.study.timer = {
        status: 'idle', phase: 'study', remainingSeconds: st.study.studyDurationMinutes * 60,
        endTimestamp: null, linkedTaskId: null, justCompletedPhase: null
      };
    });
    syncNativeFocusShield(updated);
    FF.App?.renderLiveFocusPill?.();
    render();
    if (standbyOpen) renderStandByOverlay();
  }

  function completeCurrentPhase() {
    if (tickInterval) clearInterval(tickInterval);
    const today = FF.Utils.todayStr();
    let completedPhase = 'study';
    let autoNext = false;

    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'idle') return;
      completedPhase = t.phase;
      autoNext = Boolean(st.study.autoStartNext);

      if (completedPhase === 'study') {
        const plannedSecs = st.study.studyDurationMinutes * 60;
        const leftSecs = t.endTimestamp ? Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)) : (t.remainingSeconds || 0);
        const loggedMins = Math.max(1, Math.round(Math.max(60, plannedSecs - leftSecs) / 60));
        st.study.sessions.unshift({ id: FF.Utils.uid('std'), date: today, durationMinutes: loggedMins, completedAt: new Date().toISOString() });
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
      completedPhase === 'study' ? 'Focus Session Complete' : 'Break Finished',
      completedPhase === 'study' ? 'Time for your recovery break.' : 'Ready to resume studying.'
    );

    if (autoNext) startTimer();
    else {
      FF.Navigation.refreshActiveView();
      if (standbyOpen) renderStandByOverlay();
    }
  }

  function openEmergencyExitModal() {
    const st = FF.Storage.getState();
    const strict = Boolean(st.study.distraction?.strictExit);
    let countdown = strict ? 10 : 0;
    let cdTimer = null;

    FF.Utils.openModal({
      title: 'Emergency Exit',
      bodyHtml: `
        <div class="stack-md">
          <p class="muted-text">Stopping Focus Shield early requires a brief reason.</p>
          ${strict ? '<div class="glass-subcard" id="ee-strict-box"><strong>Strict Mode:</strong> Wait <span id="ee-wait-sec" class="tabular">10</span>s and type <code>exit focus</code> below.</div>' : ''}
          <div class="form-group">
            <label class="form-label" for="exit-reason-input">Reason *</label>
            <textarea id="exit-reason-input" class="input-field" placeholder="Why are you pausing early?"></textarea>
          </div>
          ${strict ? '<input type="text" id="ee-phrase-inp" class="input-field" placeholder="Type: exit focus">' : ''}
          <p id="exit-err" class="error-text hidden"></p>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="ee-cancel">Stay Focused</button>
        <button type="button" class="btn btn-danger" id="ee-confirm" ${strict ? 'disabled' : ''}>${strict ? 'Wait 10s...' : 'Log & Exit'}</button>
      `,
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

        footer.querySelector('#ee-cancel').addEventListener('click', () => { clearInterval(cdTimer); FF.Utils.closeModal(); });
        okBtn.addEventListener('click', () => {
          const reason = body.querySelector('#exit-reason-input').value.trim();
          const err = body.querySelector('#exit-err');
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
            s.study.distraction.emergencyExits.unshift({ id: FF.Utils.uid('exit'), time: new Date().toISOString(), reason });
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

  // Choose Apps from Device Toggle Picker
  async function openDeviceAppPickerModal() {
    const isNative = FF.Native?.isNativeAndroid();
    if (!isNative) {
      FF.Utils.openModal({
        title: 'Choose Apps to Block',
        bodyHtml: `
          <div class="stack-sm">
            <p class="muted-text">In the installed Android APK, this window lists every app on your phone with instant On/Off toggles.</p>
            <p class="tiny-note">You can still pre-select common apps below for when you sync to your APK:</p>
            <div id="web-app-presets" class="stack-sm"></div>
          </div>
        `,
        footerHtml: '<button type="button" class="btn btn-primary" id="wap-done">Done</button>',
        onOpen: (body, footer) => {
          const common = [
            { name: 'YouTube', packageName: 'com.google.android.youtube' },
            { name: 'Instagram', packageName: 'com.instagram.android' },
            { name: 'Reddit', packageName: 'com.reddit.frontpage' },
            { name: 'X / Twitter', packageName: 'com.twitter.android' },
            { name: 'Facebook', packageName: 'com.facebook.katana' },
            { name: 'Chrome', packageName: 'com.android.chrome' }
          ];
          const listEl = body.querySelector('#web-app-presets');
          function draw() {
            const blocked = FF.Storage.getState().study.distraction.blockedApps || [];
            const pkgSet = new Set(blocked.map((a) => (a.packageName || a.name).toLowerCase()));
            listEl.innerHTML = common.map((app, i) => {
              const on = pkgSet.has(app.packageName) || pkgSet.has(app.name.toLowerCase());
              return `
                <label class="glass-subcard switch-row">
                  <div><strong>${app.name}</strong><div class="tiny-note">${app.packageName}</div></div>
                  <span class="switch"><input type="checkbox" data-wap-idx="${i}" ${on ? 'checked' : ''}><span class="switch-slider"></span></span>
                </label>
              `;
            }).join('');
            listEl.querySelectorAll('[data-wap-idx]').forEach((chk) => chk.addEventListener('change', () => {
              const app = common[Number(chk.dataset.wapIdx)];
              FF.Storage.updateState((s) => {
                if (chk.checked) {
                  if (!s.study.distraction.blockedApps.some((x) => x.packageName === app.packageName)) {
                    s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name: app.name, packageName: app.packageName, dailyLimitMins: 30, allowedDuringFocus: false });
                  }
                } else {
                  s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => x.packageName !== app.packageName && x.name.toLowerCase() !== app.name.toLowerCase());
                }
              });
            }));
          }
          draw();
          footer.querySelector('#wap-done').addEventListener('click', () => { FF.Utils.closeModal(); render(); });
        }
      });
      return;
    }

    FF.Utils.openModal({
      title: 'Choose Apps from Device',
      bodyHtml: `
        <div class="stack-sm">
          <input type="text" id="dev-app-search" class="input-field" placeholder="Search installed apps (e.g. YouTube, Instagram)...">
          <div id="dev-app-list" class="stack-sm"><p class="muted-text">Loading installed apps...</p></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="dev-app-done">Done</button>',
      onOpen: async (body, footer) => {
        const listEl = body.querySelector('#dev-app-list');
        const searchEl = body.querySelector('#dev-app-search');
        const res = await FF.Native.getInstalledApps();
        const apps = res?.apps || [];

        function drawApps() {
          const q = searchEl.value.trim().toLowerCase();
          const blocked = FF.Storage.getState().study.distraction.blockedApps || [];
          const blockedSet = new Set(blocked.map((b) => (b.packageName || b.name).toLowerCase()));
          const filtered = apps.filter((a) => !q || a.name.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q));

          if (filtered.length === 0) {
            listEl.innerHTML = '<p class="muted-text">No matching apps found.</p>';
            return;
          }

          listEl.innerHTML = filtered.map((app) => {
            const on = blockedSet.has(app.packageName.toLowerCase()) || blockedSet.has(app.name.toLowerCase());
            return `
              <label class="glass-subcard switch-row">
                <div style="min-width:0;">
                  <strong>${FF.Utils.escapeHtml(app.name)}</strong>
                  <div class="tiny-note" style="overflow:hidden;text-overflow:ellipsis;">${FF.Utils.escapeHtml(app.packageName)}</div>
                </div>
                <span class="switch">
                  <input type="checkbox" data-pkg="${FF.Utils.escapeHtml(app.packageName)}" data-appname="${FF.Utils.escapeHtml(app.name)}" ${on ? 'checked' : ''}>
                  <span class="switch-slider"></span>
                </span>
              </label>
            `;
          }).join('');

          listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
            chk.addEventListener('change', () => {
              const pkg = chk.dataset.pkg;
              const name = chk.dataset.appname;
              const updated = FF.Storage.updateState((s) => {
                if (chk.checked) {
                  if (!s.study.distraction.blockedApps.some((x) => x.packageName === pkg)) {
                    s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name, packageName: pkg, dailyLimitMins: 30, allowedDuringFocus: false });
                  }
                } else {
                  s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => x.packageName !== pkg && x.name !== name);
                }
              });
              FF.Utils.haptic?.(8);
              syncNativeFocusShield(updated);
            });
          });
        }

        drawApps();
        searchEl.addEventListener('input', drawApps);
        footer.querySelector('#dev-app-done').addEventListener('click', () => { FF.Utils.closeModal(); render(); });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;
    const st = FF.Storage.getState();
    const stats = getTodayStudyStats();
    const timer = st.study.timer;
    const today = FF.Utils.todayStr();
    const dist = st.study.distraction;
    const isNative = FF.Native?.isNativeAndroid();

    let weekMins = 0;
    for (let i = 0; i < 7; i++) {
      const d = FF.Utils.addDays(today, -i);
      weekMins += (st.study.sessions || []).filter((s) => s.date === d).reduce((a, b) => a + b.durationMinutes, 0);
    }

    const startOrResumeLabel = timer.status === 'paused' ? 'Resume' : 'Start Focus';
    const blockedCount = (dist.blockedApps || []).length;

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Study</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="study-log-manual-btn">+ Log Study Block</button>
      </div>

      <div class="grid-4" style="margin-bottom:0.85rem;">
        <div class="glass-card card-pad"><div class="tiny-note">Daily Target</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${(stats.targetMins / 60).toFixed(1)}h</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Studied Today</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${Math.floor(stats.totalMins / 60)}h ${stats.totalMins % 60}m</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Remaining</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${Math.floor(stats.remainingMins / 60)}h ${stats.remainingMins % 60}m</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Sessions / 7d</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${stats.sessionsCount} • ${stats.consistencyPct}%</div></div>
      </div>

      ${timer.justCompletedPhase === 'study' ? `
        <div class="celebration-banner" style="margin-bottom:0.85rem;">
          <strong>Focus Session Complete!</strong>
          <div style="margin-top:0.45rem;"><button type="button" class="btn btn-sage btn-sm" id="study-start-break-btn">Start ${st.study.breakDurationMinutes}m Break</button></div>
        </div>
      ` : timer.justCompletedPhase === 'break' ? `
        <div class="celebration-banner" style="margin-bottom:0.85rem;">
          <strong>Break Finished</strong>
          <div style="margin-top:0.45rem;"><button type="button" class="btn btn-primary btn-sm" id="study-resume-after-break">Resume Studying</button></div>
        </div>
      ` : ''}

      <div class="grid-2" style="margin-bottom:0.85rem;">
        <div class="glass-card timer-card">
          <span class="badge-pill">${timer.phase === 'study' ? 'Focus Session' : 'Recovery Break'} • ${timer.status.toUpperCase()}</span>
          <div id="study-timer-digits" class="timer-digits">${formatMMSS(timer.remainingSeconds)}</div>
          <div class="chip-group" style="justify-content:center;margin-bottom:0.75rem;">
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25 / 5</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50 / 10</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90 / 15</button>
          </div>
          <div class="flex-center" style="justify-content:center;flex-wrap:wrap;">
            ${timer.status === 'running'
              ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn">Pause</button>'
              : `<button type="button" class="btn btn-primary" id="timer-start-btn">${startOrResumeLabel}</button>`}
            ${timer.status !== 'idle' ? '<button type="button" class="btn btn-sage" id="timer-complete-btn">Finish</button>' : ''}
            <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
          </div>
          <div class="flex-center" style="justify-content:center;flex-wrap:wrap;margin-top:0.7rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="study-standby-btn">${FF.Icons.sparkle} StandBy Mode</button>
            ${timer.status === 'running' ? '<button type="button" class="btn btn-danger btn-sm" id="study-emergency-exit">Emergency Exit</button>' : ''}
          </div>
        </div>

        <div class="glass-card card-pad stack-sm">
          <h3>Timer & Target Settings</h3>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="std-target-hrs">Daily Target (Hours)</label><input type="number" step="0.5" min="0.5" max="16" id="std-target-hrs" class="input-field" value="${(st.study.dailyTargetMinutes / 60).toFixed(1)}"></div>
            <div class="form-group"><label class="form-label" for="std-study-mins">Focus Length (Mins)</label><input type="number" min="5" max="180" id="std-study-mins" class="input-field" value="${st.study.studyDurationMinutes}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="std-break-mins">Break Length (Mins)</label><input type="number" min="1" max="60" id="std-break-mins" class="input-field" value="${st.study.breakDurationMinutes}"></div>
            <div class="form-group" style="justify-content:flex-end;">
              <label class="switch-row"><span>Auto-Start Next</span><span class="switch"><input type="checkbox" id="std-auto-next" ${st.study.autoStartNext ? 'checked' : ''}><span class="switch-slider"></span></span></label>
            </div>
          </div>
          <button type="button" class="btn btn-sage btn-sm" id="std-save-prefs">Save Settings</button>
          <div class="tiny-note">7-Day Total: ${(weekMins / 60).toFixed(1)} hours</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <h3>Focus Shield (App, YouTube & Web Blocker)</h3>
            <span class="badge-pill">${blockedCount} apps</span>
          </div>
          <div id="study-shield-perms"></div>
          <label class="switch-row">
            <span>Block Selected Apps & YouTube</span>
            <span class="switch"><input type="checkbox" id="dist-app-toggle" ${dist.appBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <button type="button" class="btn btn-primary btn-sm" id="dist-pick-apps-btn">Choose Apps from Device (${blockedCount} selected)</button>
          ${blockedCount > 0 ? `<div class="chip-group">${dist.blockedApps.map((a) => `<span class="badge-pill badge-sage">${FF.Utils.escapeHtml(a.name)}</span>`).join('')}</div>` : ''}
          <label class="switch-row">
            <span>Website Blocking (DNS + Browser Bar)</span>
            <span class="switch"><input type="checkbox" id="dist-web-toggle" ${dist.websiteBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <div class="form-group">
            <label class="form-label" for="dist-web-list">Blocked Websites (comma-separated)</label>
            <input id="dist-web-list" class="input-field" value="${FF.Utils.escapeHtml((dist.blockedWebsites || []).join(', '))}">
          </div>
          <div class="form-group">
            <label class="form-label" for="dist-warning-msg">Shield Warning Message</label>
            <input id="dist-warning-msg" class="input-field" value="${FF.Utils.escapeHtml(dist.warningMessage)}">
          </div>
          <label class="switch-row">
            <span>Strict Emergency Exit (10s Wait + Phrase)</span>
            <span class="switch"><input type="checkbox" id="dist-strict-exit" ${dist.strictExit ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <button type="button" class="btn btn-sage btn-sm" id="dist-save-btn">Save Shield Rules</button>
        </div>

        <div class="glass-card card-pad stack-sm">
          <h3>YouTube Keywords & Session Log</h3>
          <div class="form-group">
            <label class="form-label" for="yt-restricted-input">Blocked YouTube Keywords / Shorts / Channels (checked when Accessibility Shield is ON)</label>
            <input id="yt-restricted-input" class="input-field" placeholder="e.g., Shorts, Gaming, Reels" value="${FF.Utils.escapeHtml((dist.youtubeRestrictedChannels || []).join(', '))}">
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="yt-save-btn">Save YouTube Filter</button>
          <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.14);">
          <strong>Recent Focus Sessions</strong>
          ${(st.study.sessions || []).slice(0, 5).map((s) => `<div class="glass-subcard flex-between"><span>${FF.Utils.formatDateDisplay(s.date)}</span><strong class="tabular">${s.durationMinutes} mins</strong></div>`).join('') || '<p class="tiny-note">No sessions logged yet.</p>'}
        </div>
      </div>
    `;

    if (isNative) {
      FF.Native.getPermissionStatuses().then((p) => {
        const slot = root.querySelector('#study-shield-perms');
        if (!slot) return;
        const missing = [];
        if (!p.accessibility) missing.push('<button type="button" class="btn btn-primary btn-sm" id="sh-grant-acc">Enable Instant Shield (Accessibility)</button>');
        if (!p.overlay) missing.push('<button type="button" class="btn btn-ghost btn-sm" id="sh-grant-ov">Allow Overlay</button>');
        slot.innerHTML = missing.length ? `<div class="glass-subcard stack-sm"><div class="tiny-note" style="margin:0;">Grant these once so App & YouTube blocking fires immediately:</div><div class="flex-center" style="flex-wrap:wrap;">${missing.join('')}</div></div>` : '<div class="badge-pill badge-sage">Instant Android Shield Ready</div>';
        slot.querySelector('#sh-grant-acc')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
        slot.querySelector('#sh-grant-ov')?.addEventListener('click', () => FF.Native.openOverlaySettings());
      });
    }

    root.querySelector('#timer-start-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);
    root.querySelector('#timer-complete-btn')?.addEventListener('click', completeCurrentPhase);
    root.querySelector('#study-standby-btn')?.addEventListener('click', enterStandBy);
    root.querySelector('#study-start-break-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-resume-after-break')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-emergency-exit')?.addEventListener('click', openEmergencyExitModal);
    root.querySelector('#dist-pick-apps-btn')?.addEventListener('click', openDeviceAppPickerModal);

    root.querySelectorAll('[data-preset-focus]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const [f, b] = chip.dataset.presetFocus.split(':').map(Number);
        FF.Storage.updateState((s) => {
          s.study.studyDurationMinutes = f;
          s.study.breakDurationMinutes = b;
          if (s.study.timer.status === 'idle') {
            s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? f : b) * 60;
          }
        });
        FF.Utils.haptic?.(8);
        render();
      });
    });

    root.querySelector('#std-save-prefs')?.addEventListener('click', () => {
      const hrs = Math.max(0.5, Number(root.querySelector('#std-target-hrs').value || 6));
      const sMins = Math.max(5, Number(root.querySelector('#std-study-mins').value || 50));
      const bMins = Math.max(1, Number(root.querySelector('#std-break-mins').value || 10));
      const autoNext = root.querySelector('#std-auto-next').checked;
      FF.Storage.updateState((s) => {
        s.study.dailyTargetMinutes = Math.round(hrs * 60);
        s.study.studyDurationMinutes = sMins;
        s.study.breakDurationMinutes = bMins;
        s.study.autoStartNext = autoNext;
        if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? sMins : bMins) * 60;
      });
      FF.Utils.showToast('Study settings saved.');
      render();
    });

    root.querySelector('#dist-save-btn')?.addEventListener('click', () => {
      const webOn = root.querySelector('#dist-web-toggle').checked;
      const appOn = root.querySelector('#dist-app-toggle').checked;
      const strict = root.querySelector('#dist-strict-exit').checked;
      const webs = root.querySelector('#dist-web-list').value.split(',').map((x) => x.trim()).filter(Boolean);
      const warn = root.querySelector('#dist-warning-msg').value.trim() || 'Stay focused.';
      const updated = FF.Storage.updateState((s) => {
        s.study.distraction.websiteBlockingEnabled = webOn;
        s.study.distraction.appBlockingEnabled = appOn;
        s.study.distraction.strictExit = strict;
        s.study.distraction.blockedWebsites = webs;
        s.study.distraction.warningMessage = warn;
      });
      syncNativeFocusShield(updated);
      FF.Utils.showToast('Shield rules saved.');
    });

    root.querySelector('#yt-save-btn')?.addEventListener('click', () => {
      const list = root.querySelector('#yt-restricted-input').value.split(',').map((x) => x.trim()).filter(Boolean);
      const updated = FF.Storage.updateState((s) => { s.study.distraction.youtubeRestrictedChannels = list; });
      syncNativeFocusShield(updated);
      FF.Utils.showToast('YouTube filter saved.');
    });

    root.querySelector('#study-log-manual-btn')?.addEventListener('click', () => {
      FF.Utils.openModal({
        title: 'Log Self-Study Block',
        bodyHtml: `
          <div class="form-group"><label class="form-label" for="manual-std-mins">Duration (Minutes)</label><input type="number" id="manual-std-mins" class="input-field" min="5" max="600" value="50"></div>
          <div class="form-group"><label class="form-label" for="manual-std-date">Date</label><input type="date" id="manual-std-date" class="input-field" value="${today}"></div>
        `,
        footerHtml: '<button type="button" class="btn btn-primary" id="manual-std-save">Save Study Time</button>',
        onOpen: (body, footer) => footer.querySelector('#manual-std-save').addEventListener('click', () => {
          const mins = Math.max(5, Number(body.querySelector('#manual-std-mins').value || 50));
          const dt = body.querySelector('#manual-std-date').value || today;
          FF.Storage.updateState((s) => {
            s.study.sessions.unshift({ id: FF.Utils.uid('std'), date: dt, durationMinutes: mins, completedAt: new Date().toISOString() });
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
    enterStandBy,
    exitStandBy,
    enterSanctuary: enterStandBy,
    exitSanctuary: exitStandBy,
    getTodayStudyStats
  };
})();
