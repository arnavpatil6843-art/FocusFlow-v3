/**
 * Focusflow/js/study.js — Nexora Deep Focus Timer, Shield & Offline PDF Reader (V10.4)
 * • Theme-native Focus Launch choreography + Zen Focus entry
 * • Full Android Focus Shield & Website Filter integration + live ongoing notification
 * • In-App Offline PDF Reader (PDF.js lazy-loaded from ./assets/pdf/ + NexoraDB library)
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const T = () => window.NexoraThemes;
  const esc = (s) => FF.Utils.escapeHtml(s);

  let tickInterval = null;
  let tickCounter = 0;

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function getTodayStudyStats() {
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const sessions = st.study?.sessions || [];
    const totalMins = sessions
      .filter((s) => s.date === today)
      .reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const targetMins = Math.max(30, Number(st.study?.dailyTargetMinutes || 360));
    let activeDays = 0;
    for (let i = 0; i < 7; i++) {
      if (sessions.some((s) => s.date === FF.Utils.addDays(today, -i))) activeDays++;
    }
    return {
      totalMins,
      targetMins,
      remainingMins: Math.max(0, targetMins - totalMins),
      sessionsCount: sessions.filter((s) => s.date === today).length,
      consistencyPct: Math.round((activeDays / 7) * 100)
    };
  }

  function syncNativeFocusShield(st) {
    if (!FF.Native?.isNativeAndroid?.()) return;
    const t = st.study.timer;
    const dist = st.study.distraction || {};
    const focusActive = t.status === 'running' && t.phase === 'study';

    if (focusActive) {
      FF.Native.showStudyNotification(
        'Deep Focus Active',
        `${formatMMSS(t.remainingSeconds)} remaining`
      );
    } else {
      FF.Native.clearStudyNotification();
    }

    if (focusActive && (dist.appBlockingEnabled || dist.websiteBlockingEnabled)) {
      FF.Native.startFocusBlocker(dist).then((r) => {
        if (r?.error) FF.Utils.showToast(`Focus Shield error: ${r.error}`);
      });
    } else {
      FF.Native.stopFocusBlocker();
    }
  }

  function syncTimerOnLoad() {
    const st = FF.Storage.getState();
    const timer = st.study.timer;
    if (timer.status === 'running' && timer.endTimestamp) {
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        completeCurrentPhase();
      } else {
        FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; }, true);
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
        tickInterval = null;
        return;
      }
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        completeCurrentPhase();
      } else {
        tickCounter++;
        if (tickCounter % 10 === 0) {
          FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; }, true);
        } else {
          timer.remainingSeconds = left;
        }
        const formatted = formatMMSS(left);
        const d1 = document.getElementById('study-timer-digits');
        if (d1) d1.textContent = formatted;
        const d3 = document.getElementById('mini-timer-clock');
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
    T()?.playThemeSfx?.('tap');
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
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
    syncNativeFocusShield(updated);
    FF.App?.renderLiveFocusPill?.();
    render();
  }

  function resetTimer() {
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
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
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
    const today = FF.Utils.todayStr();
    let completedPhase = 'study';
    let loggedMins = 0;
    let autoNext = false;

    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'idle') return;
      completedPhase = t.phase;
      autoNext = Boolean(st.study.autoStartNext);
      if (completedPhase === 'study') {
        const plannedSecs = st.study.studyDurationMinutes * 60;
        const leftSecs = t.endTimestamp ? Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)) : (t.remainingSeconds || 0);
        loggedMins = Math.max(1, Math.round(Math.max(60, plannedSecs - leftSecs) / 60));
        st.study.sessions.unshift({
          id: FF.Utils.uid('std'),
          date: today,
          durationMinutes: loggedMins,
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

    if (loggedMins > 0) FF.Storage.addXP(Math.min(180, loggedMins * 2));
    syncNativeFocusShield(updated);
    FF.Utils.haptic?.(16);
    FF.Utils.playTone?.();
    FF.Notifications?.sendBrowserNotification?.(
      completedPhase === 'study' ? 'Focus Block Completed' : 'Break Finished',
      completedPhase === 'study' ? `Logged ${loggedMins} min deep work.` : 'Ready for your next block.'
    );
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    FF.App?.renderLiveFocusPill?.();
    if (autoNext) startTimer();
    else FF.Navigation?.refreshActiveView?.();
  }

  /* -------------------- In-App Offline PDF Reader (PDF.js) -------------------- */
  async function openPdfReader(title, arrayBufferOrDataUrl) {
    let pageNum = 1;
    let totalPages = 1;
    let scale = 1.25;
    let pdfDoc = null;

    FF.Utils.openModal({
      title: title || 'PDF Reader',
      bodyHtml: `
        <div class="stack-sm">
          <div class="flex-between" style="flex-wrap:wrap;gap:0.4rem;">
            <div style="display:flex;gap:0.35rem;align-items:center;">
              <button type="button" class="btn btn-ghost btn-sm" id="pdf-prev">←</button>
              <span id="pdf-page-info" class="tiny-note tabular-nums">Loading...</span>
              <button type="button" class="btn btn-ghost btn-sm" id="pdf-next">→</button>
            </div>
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="btn btn-ghost btn-sm" id="pdf-z-out">−</button>
              <button type="button" class="btn btn-ghost btn-sm" id="pdf-z-in">+</button>
            </div>
          </div>
          <div style="max-height:62vh;overflow:auto;border-radius:12px;background:#05060A;border:1px solid var(--surface-border);text-align:center;">
            <canvas id="pdf-canvas" style="max-width:100%;height:auto;display:inline-block;"></canvas>
          </div>
          <div id="pdf-err" class="tiny-note"></div>
        </div>`,
      onOpen: async (body) => {
        const canvas = body.querySelector('#pdf-canvas');
        const infoEl = body.querySelector('#pdf-page-info');
        const errEl = body.querySelector('#pdf-err');

        const renderPage = async () => {
          if (!pdfDoc) return;
          const page = await pdfDoc.getPage(pageNum);
          const vp = page.getViewport({ scale });
          canvas.width = vp.width;
          canvas.height = vp.height;
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
          infoEl.textContent = `Page ${pageNum} / ${totalPages}`;
        };

        try {
          const pdfUrl = new URL('./assets/pdf/pdf.min.mjs', window.location.href).href;
          const workerUrl = new URL('./assets/pdf/pdf.worker.min.mjs', window.location.href).href;
          const cMapUrl = new URL('./assets/pdf/cmaps/', window.location.href).href;

          const pdfjs = await import(/* @vite-ignore */ pdfUrl);
          if (pdfjs.GlobalWorkerOptions) pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

          let data = arrayBufferOrDataUrl;
          if (typeof data === 'string' && data.startsWith('data:')) {
            const resp = await fetch(data);
            data = await resp.arrayBuffer();
          }
          pdfDoc = await pdfjs.getDocument({ data, cMapUrl, cMapPacked: true }).promise;
          totalPages = pdfDoc.numPages || 1;
          await renderPage();
        } catch (err) {
          infoEl.textContent = 'Viewer unavailable';
          errEl.textContent = `Offline PDF.js engine runs inside the full APK build (${err?.message || 'asset missing'}).`;
        }

        body.querySelector('#pdf-prev').onclick = () => { if (pageNum > 1) { pageNum--; renderPage(); } };
        body.querySelector('#pdf-next').onclick = () => { if (pageNum < totalPages) { pageNum++; renderPage(); } };
        body.querySelector('#pdf-z-out').onclick = () => { scale = Math.max(0.7, scale - 0.2); renderPage(); };
        body.querySelector('#pdf-z-in').onclick = () => { scale = Math.min(2.6, scale + 0.2); renderPage(); };
      }
    });
  }

  /* -------------------- Emergency Exit & App Picker -------------------- */
  function openEmergencyExitModal() {
    const strict = Boolean(FF.Storage.getState().study.distraction?.strictExit);
    let countdown = strict ? 10 : 0;
    let cdTimer = null;

    FF.Utils.openModal({
      title: 'Emergency Exit',
      bodyHtml: `
        <div class="stack-md">
          <p class="muted-text">Pausing Focus Shield early requires brief reflection.</p>
          ${strict ? '<div class="glass-subcard"><strong>Strict Mode:</strong> Wait <span id="ee-wait-sec" class="tabular-nums">10</span>s and type <code>exit focus</code>.</div>' : ''}
          <div class="form-group">
            <label class="form-label" for="exit-reason-input">Reason *</label>
            <textarea id="exit-reason-input" class="input-field" placeholder="Why are you pausing early?"></textarea>
          </div>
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
        footer.querySelector('#ee-cancel').onclick = () => {
          clearInterval(cdTimer);
          FF.Utils.closeModal();
        };
        okBtn.onclick = () => {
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
            s.study.distraction.emergencyExits = s.study.distraction.emergencyExits || [];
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
          if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
          syncNativeFocusShield(updated);
          FF.Utils.closeModal();
          FF.App?.renderLiveFocusPill?.();
          render();
        };
      }
    });
  }

  async function openDeviceAppPickerModal() {
    FF.Utils.openModal({
      title: 'Choose Apps to Block',
      bodyHtml: `
        <div class="stack-sm">
          <input type="text" id="dev-app-search" class="input-field" placeholder="Search installed apps..." autocomplete="off">
          <div id="dev-app-list" class="stack-sm" style="max-height:280px;overflow-y:auto;">
            <p class="tiny-note">Reading device apps...</p>
          </div>
        </div>`,
      footerHtml: '<button type="button" class="btn btn-primary" id="dev-app-done">Done</button>',
      onOpen: async (body, footer) => {
        const listEl = body.querySelector('#dev-app-list');
        const searchEl = body.querySelector('#dev-app-search');
        let rawApps = [];
        if (FF.Native?.isNativeAndroid?.()) {
          const res = await FF.Native.getInstalledApps();
          if (Array.isArray(res?.apps)) rawApps = res.apps;
        }
        if (!rawApps.length) {
          rawApps = [
            { name: 'YouTube', package: 'com.google.android.youtube' },
            { name: 'Instagram', package: 'com.instagram.android' },
            { name: 'Reddit', package: 'com.reddit.frontpage' },
            { name: 'Chrome', package: 'com.android.chrome' },
            { name: 'Twitter / X', package: 'com.twitter.android' }
          ];
        }

        const drawApps = () => {
          const q = searchEl.value.trim().toLowerCase();
          const blockedSet = new Set(
            (FF.Storage.getState().study.distraction.blockedApps || [])
              .map((b) => (b.packageName || b.package || b.name || '').toLowerCase())
          );
          const filtered = rawApps.filter((a) => !q || (a.name || '').toLowerCase().includes(q) || (a.package || '').toLowerCase().includes(q));
          listEl.innerHTML = filtered.length ? filtered.map((app) => {
            const pkg = app.package || app.packageName || app.name;
            const checked = blockedSet.has(pkg.toLowerCase()) || blockedSet.has((app.name || '').toLowerCase());
            return `
              <label class="glass-subcard flex-between" style="cursor:pointer;">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:0.88rem;">${esc(app.name)}</div>
                  <div class="tiny-note" style="word-break:break-all;">${esc(pkg)}</div>
                </div>
                <span class="switch">
                  <input type="checkbox" data-pkg="${esc(pkg)}" data-appname="${esc(app.name)}" ${checked ? 'checked' : ''}>
                  <span class="switch-slider"></span>
                </span>
              </label>`;
          }).join('') : '<p class="tiny-note">No matching apps found.</p>';

          listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
            chk.onchange = () => {
              const pkg = chk.dataset.pkg;
              const name = chk.dataset.appname;
              FF.Storage.updateState((s) => {
                if (chk.checked) {
                  if (!s.study.distraction.blockedApps.some((x) => (x.packageName || x.package) === pkg)) {
                    s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name, packageName: pkg, package: pkg });
                  }
                } else {
                  s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => (x.packageName || x.package) !== pkg && x.name !== name);
                }
              });
              FF.Utils.haptic?.(8);
            };
          });
        };

        drawApps();
        searchEl.oninput = drawApps;
        footer.querySelector('#dev-app-done').onclick = () => {
          FF.Utils.closeModal();
          syncNativeFocusShield(FF.Storage.getState());
          render();
        };
      }
    });
  }

  async function updatePermissionsUi(container) {
    if (!container || !FF.Native?.getPermissionStatuses) return;
    const p = await FF.Native.getPermissionStatuses();
    if (!p.native) {
      container.innerHTML = '<div class="glass-subcard tiny-note">Android Accessibility &amp; Overlay Shield activate inside the installed APK.</div>';
      return;
    }
    const missing = [];
    if (!p.accessibility) {
      missing.push('<div class="glass-subcard flex-between"><div><strong>1. Accessibility Service</strong><div class="tiny-note">Instant app &amp; browser URL shielding</div></div><button type="button" class="btn btn-primary btn-sm" id="perm-acc-grant">Enable</button></div>');
    }
    if (!p.overlay) {
      missing.push('<div class="glass-subcard flex-between"><div><strong>2. Display Over Apps</strong><div class="tiny-note">Draws the themed Shield warning card</div></div><button type="button" class="btn btn-ghost btn-sm" id="perm-ov-grant">Allow</button></div>');
    }
    if (missing.length) {
      container.innerHTML = `<div class="stack-sm" style="margin-bottom:0.5rem;">${missing.join('')}</div>`;
      container.querySelector('#perm-acc-grant')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
      container.querySelector('#perm-ov-grant')?.addEventListener('click', () => FF.Native.openOverlaySettings());
    } else {
      container.innerHTML = '<div class="glass-subcard flex-between" style="border-color:var(--accent-secondary);margin-bottom:0.5rem;"><strong style="color:var(--accent-tertiary);">✓ All Shield Permissions Granted</strong><span class="badge-pill badge-sage">Ready</span></div>';
    }
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;

    const st = FF.Storage.getState();
    const stats = getTodayStudyStats();
    const timer = st.study.timer;
    const today = FF.Utils.todayStr();
    const dist = st.study.distraction || {};
    const meta = T()?.getMeta?.() || {};
    const blockedCount = (dist.blockedApps || []).length;
    const studyPct = Math.min(100, Math.round((stats.totalMins / Math.max(1, stats.targetMins)) * 100));
    const savedPdfs = st.study.savedPdfs || [];

    root.innerHTML = `
      <div class="section-header">
        <div class="section-title-row">
          <h2 class="section-title">Deep Focus &amp; Study</h2>
          <div class="section-theme-stripe"></div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="study-log-manual-btn">+ Log Block</button>
      </div>

      <div class="study-bento-grid">
        <div class="study-bento-card">
          <div class="study-bento-head"><span class="study-bento-title">Daily Target</span></div>
          <div class="study-bento-val">${(stats.targetMins / 60).toFixed(1)}h</div>
          <div class="study-bento-sub">${stats.targetMins} mins planned</div>
          ${T()?.renderBar?.(studyPct) || ''}
        </div>
        <div class="study-bento-card">
          <div class="study-bento-head"><span class="study-bento-title" style="color:var(--accent-tertiary);">Studied Today</span></div>
          <div class="study-bento-val" style="color:var(--accent-tertiary);">${Math.floor(stats.totalMins / 60)}h ${stats.totalMins % 60}m</div>
          <div class="study-bento-sub">${studyPct}% of goal</div>
          ${T()?.renderBar?.(studyPct) || ''}
        </div>
        <div class="study-bento-card">
          <div class="study-bento-head"><span class="study-bento-title">Remaining</span></div>
          <div class="study-bento-val">${Math.floor(stats.remainingMins / 60)}h ${stats.remainingMins % 60}m</div>
          <div class="study-bento-sub">${stats.remainingMins > 0 ? 'To hit baseline' : 'Target reached!'}</div>
          ${T()?.renderBar?.(100 - studyPct) || ''}
        </div>
        <div class="study-bento-card">
          <div class="study-bento-head"><span class="study-bento-title">Consistency</span></div>
          <div class="study-bento-val">${stats.consistencyPct}%</div>
          <div class="study-bento-sub">${stats.sessionsCount} sessions today</div>
          ${T()?.renderBar?.(stats.consistencyPct) || ''}
        </div>
      </div>

      <div class="glass-card study-timer-card">
        ${T()?.renderCardProps?.(undefined, 'study_timer') || ''}
        <span class="study-session-pill">${timer.phase === 'study' ? esc(meta.focus || 'DEEP FOCUS') : esc(meta.rest || 'BREAK')} • ${timer.status.toUpperCase()}</span>
        <div id="study-timer-digits" class="study-timer-display tabular-nums">${formatMMSS(timer.remainingSeconds)}</div>
        <div class="study-preset-row">
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25 / 5</button>
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50 / 10</button>
          <button type="button" class="study-preset-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90 / 15</button>
        </div>
        <div class="study-action-row">
          ${timer.status === 'running'
            ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn">Pause</button>'
            : `<button type="button" class="btn btn-primary" id="timer-start-btn">${timer.status === 'paused' ? 'Resume' : esc(meta.focusBtn || 'Start Focus')}</button>`}
          ${timer.status !== 'idle' ? '<button type="button" class="btn btn-sage" id="timer-complete-btn">Finish</button>' : ''}
          <button type="button" class="btn btn-ghost" id="timer-zen-btn">Zen Mode</button>
          <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
        </div>
        ${timer.status === 'running' ? '<button type="button" class="btn btn-danger btn-sm" id="study-emergency-exit">Emergency Exit</button>' : ''}
      </div>

      <!-- Offline PDF Reader (PDF.js) -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.9rem;">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.1rem;margin:0;">Offline PDF Reader</h3>
            <div class="tiny-note">Study textbooks &amp; notes directly inside Nexora (lazy-loaded PDF.js)</div>
          </div>
          <label class="btn btn-primary btn-sm" style="cursor:pointer;" for="std-pdf-upload">+ Open PDF</label>
          <input type="file" id="std-pdf-upload" accept="application/pdf" class="hidden">
        </div>
        ${savedPdfs.length ? savedPdfs.map((pdf) => `
          <div class="glass-subcard flex-between">
            <div style="min-width:0;flex:1;">
              <strong style="font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${esc(pdf.name)}</strong>
              <div class="tiny-note">${esc(pdf.sizeLabel || 'Saved offline')}</div>
            </div>
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="btn btn-sage btn-sm" data-pdf-open="${esc(pdf.id)}">Read</button>
              <button type="button" class="icon-btn" style="min-width:30px;height:30px;" data-pdf-del="${esc(pdf.id)}">${FF.Icons.close}</button>
            </div>
          </div>`).join('') : '<div class="tiny-note">No saved PDFs yet. Small PDFs (&le;10 MB) are cached offline in NexoraDB.</div>'}
      </div>

      <!-- Target & Timer Settings -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.9rem;">
        <h3 style="font-size:1.1rem;margin:0;">Target &amp; Timer Settings</h3>
        <div class="form-row">
          <div class="form-group"><label class="form-label" for="std-target-hrs">Daily Target (Hours)</label><input type="number" step="0.5" min="0.5" max="16" id="std-target-hrs" class="input-field" value="${(st.study.dailyTargetMinutes / 60).toFixed(1)}"></div>
          <div class="form-group"><label class="form-label" for="std-study-mins">Focus Block (Mins)</label><input type="number" min="5" max="180" id="std-study-mins" class="input-field" value="${st.study.studyDurationMinutes}"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label" for="std-break-mins">Break Length (Mins)</label><input type="number" min="1" max="60" id="std-break-mins" class="input-field" value="${st.study.breakDurationMinutes}"></div>
          <div class="form-group" style="justify-content:flex-end;">
            <label class="switch-row"><span>Auto-Start Next</span><span class="switch"><input type="checkbox" id="std-auto-next" ${st.study.autoStartNext ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="std-save-prefs">Save Settings</button>
      </div>

      <!-- Nexora Shield -->
      <div class="glass-card card-pad stack-sm">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.15rem;margin:0;">${esc(meta.toast || 'NEXORA')} Shield</h3>
            <div class="tiny-note">Automated distraction app &amp; website blocker</div>
          </div>
          <span class="badge-pill">${blockedCount} apps</span>
        </div>
        <div id="study-shield-perms"></div>
        <label class="switch-row">
          <div><strong>Block Selected Apps</strong><div class="tiny-note">Boots distractions back and shows themed shield</div></div>
          <span class="switch"><input type="checkbox" id="dist-app-toggle" ${dist.appBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span>
        </label>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="dist-pick-apps-btn">Choose Apps (${blockedCount})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="dist-test-shield-btn">Verify Status</button>
        </div>
        <label class="switch-row">
          <div><strong>Website Filter (Browser URL Shield)</strong><div class="tiny-note">Monitors Chrome, Brave, Firefox &amp; Samsung Internet</div></div>
          <span class="switch"><input type="checkbox" id="dist-web-toggle" ${dist.websiteBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span>
        </label>
        <div class="form-group"><label class="form-label" for="dist-web-list">Blocked Websites (comma separated)</label><input id="dist-web-list" class="input-field" value="${esc((dist.blockedWebsites || []).join(', '))}" placeholder="instagram.com, reddit.com"></div>
        <div class="form-group"><label class="form-label" for="dist-warning-msg">Shield Overlay Message</label><input id="dist-warning-msg" class="input-field" value="${esc(dist.warningMessage || meta.shieldMsg || 'Stay aligned with your focus session.')}"></div>
        <label class="switch-row">
          <div><strong>Strict Emergency Exit</strong><div class="tiny-note">10-second wait + phrase to pause early</div></div>
          <span class="switch"><input type="checkbox" id="dist-strict-exit" ${dist.strictExit ? 'checked' : ''}><span class="switch-slider"></span></span>
        </label>
        <button type="button" class="btn btn-sage" id="dist-save-btn">Save Shield Rules</button>
      </div>`;

    updatePermissionsUi(root.querySelector('#study-shield-perms'));

    root.querySelector('#timer-start-btn')?.addEventListener('click', () => {
      if (timer.status === 'idle') {
        T()?.playLaunchSequence?.(() => startTimer());
      } else {
        startTimer();
      }
    });
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);
    root.querySelector('#timer-complete-btn')?.addEventListener('click', completeCurrentPhase);
    root.querySelector('#timer-zen-btn')?.addEventListener('click', () => FF.App?.enterZen?.());
    root.querySelector('#study-emergency-exit')?.addEventListener('click', openEmergencyExitModal);
    root.querySelector('#dist-pick-apps-btn')?.addEventListener('click', openDeviceAppPickerModal);

    root.querySelector('#dist-test-shield-btn')?.addEventListener('click', async () => {
      const p = await FF.Native.getPermissionStatuses();
      FF.Utils.showToast(p.accessibility || p.overlay ? 'Shield is armed and ready.' : 'Enable Accessibility & Overlay first.');
    });

    root.querySelectorAll('[data-preset-focus]').forEach((chip) => {
      chip.onclick = () => {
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
      };
    });

    root.querySelector('#std-pdf-upload').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      if (file.size <= 10 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = async () => {
          const id = FF.Utils.uid('pdf');
          await FF.Media.savePdf(id, reader.result);
          FF.Storage.updateState((s) => {
            s.study.savedPdfs = s.study.savedPdfs || [];
            s.study.savedPdfs.unshift({ id, name: file.name, sizeLabel: `${sizeMb} MB • Offline` });
          });
          render();
          openPdfReader(file.name, reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        const buf = await file.arrayBuffer();
        openPdfReader(file.name, buf);
      }
    };

    root.querySelectorAll('[data-pdf-open]').forEach((b) => {
      b.onclick = async () => {
        const metaPdf = savedPdfs.find((p) => p.id === b.dataset.pdfOpen);
        const data = await FF.Media.getPdf(b.dataset.pdfOpen);
        if (data) openPdfReader(metaPdf?.name || 'PDF', data);
        else FF.Utils.showToast('PDF data not found.');
      };
    });
    root.querySelectorAll('[data-pdf-del]').forEach((b) => {
      b.onclick = async () => {
        await FF.Media.deletePdf(b.dataset.pdfDel);
        FF.Storage.updateState((s) => { s.study.savedPdfs = (s.study.savedPdfs || []).filter((p) => p.id !== b.dataset.pdfDel); });
        render();
      };
    });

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
      window.dispatchEvent(new CustomEvent('nexora:data-updated'));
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
        onOpen: (body, footer) => {
          footer.querySelector('#manual-std-save').onclick = () => {
            const mins = Math.max(5, Number(body.querySelector('#manual-std-mins').value || 50));
            FF.Storage.updateState((s) => {
              s.study.sessions.unshift({
                id: FF.Utils.uid('std'),
                date: body.querySelector('#manual-std-date').value || today,
                durationMinutes: mins,
                completedAt: new Date().toISOString()
              });
            });
            FF.Storage.addXP(Math.min(180, mins * 2));
            FF.Utils.closeModal();
            window.dispatchEvent(new CustomEvent('nexora:data-updated'));
            FF.Navigation.refreshActiveView();
          };
        }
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
    completeCurrentPhase,
    openPdfReader,
    getTodayStudyStats
  };
})();
