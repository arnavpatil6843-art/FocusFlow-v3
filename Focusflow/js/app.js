/**
 * Focusflow/js/app.js — Nexora V10.4 Flagship Application Orchestrator
 * • Defensive try-catch boot boundary + visible recovery fallback (#nx-boot-error)
 * • Home Bento Deck (4 compositions, edit/reorder/resize, briefing photo + texture)
 * • Dual Stealth (3B): 5 horizontal swipes to unlock / 1 swipe + 2 taps panic-hide + #vault
 * • External Gallery File-Picker Guard (isPickingExternalFile prevents auto-relock)
 * • Sleep & Readiness • Boss Battles • Theme Ranks & XP • Quick Brain-Dump Hub
 * • Offline/AI Exam Estimator • Zen Focus Curtain • Mini-Timer • PIN Lock • Widget Sync
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const S = () => window.FF?.Storage;
  const M = () => window.FF?.Media;
  const U = () => window.FF?.Utils;
  const T = () => window.NexoraThemes;
  const esc = (s) => (U()?.escapeHtml ? U().escapeHtml(s) : String(s ?? ''));
  const todayStr = () => (U()?.todayStr ? U().todayStr() : new Date().toISOString().slice(0, 10));

  /* -------------------- Runtime Flags -------------------- */
  let editHomeMode = false;
  let stealthUnlocked = false;
  let isPickingExternalFile = false;
  let filePickerResetTimer = null;
  let miniTimerIv = null;
  let bootComplete = false;

  // PIN Overlay State
  let pinBuffer = '';
  let pinMode = null; // 'applock' | 'stealth_unlock' | 'stealth_setup' | 'stealth_confirm'
  let pinDraftHash = '';
  let pinOnSuccess = null;
  let pinOnCancel = null;

  /* -------------------- Defensive Error Boundary -------------------- */
  function showBootError(err) {
    try {
      const box = document.getElementById('nx-boot-error');
      const msg = document.getElementById('nx-boot-error-msg');
      const retry = document.getElementById('nx-boot-retry-btn');
      if (msg) msg.textContent = String(err?.message || err || 'Startup error detected.');
      if (box) box.classList.remove('hidden');
      if (retry && !retry.dataset.bound) {
        retry.dataset.bound = '1';
        retry.onclick = () => {
          try {
            localStorage.setItem('nexora_concept', 'none');
            localStorage.setItem('nexora_motion', 'calm');
            S()?.updateState?.((st) => {
              st.settings.conceptTheme = 'none';
              st.settings.motionSpeed = 'calm';
            }, true);
          } catch (_) {}
          location.reload();
        };
      }
    } catch (_) {}
  }

  window.addEventListener('error', (e) => {
    S()?.logError?.('window.error', e?.error || e?.message);
    if (!bootComplete) showBootError(e?.error || e?.message);
  });

  window.addEventListener('unhandledrejection', (e) => {
    S()?.logError?.('unhandledrejection', e?.reason);
  });

  /* -------------------- Force Overlays Hidden on Boot -------------------- */
  function hideAllBlockingOverlays() {
    [
      'nx-launch-stage',
      'nx-fx-transition',
      'zen-curtain',
      'pin-lock-overlay',
      'modal-backdrop',
      'more-sheet-backdrop',
      'ff-glass-picker-backdrop'
    ].forEach((id) => {
      document.getElementById(id)?.classList.add('hidden');
    });
  }

  /* -------------------- External File-Picker Guard -------------------- */
  function markPickingExternalFile(durationMs = 15000) {
    isPickingExternalFile = true;
    clearTimeout(filePickerResetTimer);
    filePickerResetTimer = setTimeout(() => {
      isPickingExternalFile = false;
    }, durationMs);
  }

  function setupExternalFilePickerGuard() {
    document.addEventListener('click', (e) => {
      const fileInp = e.target?.closest?.('input[type="file"]');
      if (fileInp) {
        markPickingExternalFile(30000);
        return;
      }
      const lbl = e.target?.closest?.('label');
      if (lbl) {
        const linked = lbl.htmlFor ? document.getElementById(lbl.htmlFor) : lbl.querySelector('input[type="file"]');
        if (linked && linked.type === 'file') {
          markPickingExternalFile(30000);
        }
      }
    }, true);

    document.addEventListener('change', (e) => {
      if (e.target && e.target.matches && e.target.matches('input[type="file"]')) {
        clearTimeout(filePickerResetTimer);
        setTimeout(() => {
          isPickingExternalFile = false;
        }, 700);
      }
    }, true);

    window.addEventListener('focus', () => {
      if (isPickingExternalFile) {
        clearTimeout(filePickerResetTimer);
        setTimeout(() => {
          isPickingExternalFile = false;
        }, 900);
      }
    });

    document.addEventListener('visibilitychange', () => {
      const st = S()?.getState?.();
      if (document.hidden && !isPickingExternalFile) {
        if (stealthUnlocked && st?.stealth?.autoRelock !== false) {
          stealthUnlocked = false;
          if (FF.Navigation?.getCurrentView?.() === 'styleStudio') {
            FF.StyleStudio?.render?.();
          }
        }
      }
    });
  }

  /* -------------------- Appearance & Theme Application -------------------- */
  async function applyAllAppearance() {
    const st = S().getState();
    const s = st.settings || {};
    const root = document.documentElement;

    root.setAttribute('data-ui', s.palettePreset || 'obsidian-champagne');
    root.setAttribute('data-concept', s.conceptTheme || 'none');
    root.setAttribute('data-layout', s.layoutPreset || 'nebula-bento');
    root.setAttribute('data-home-comp', s.homeComposition || 'bento-deck');
    root.setAttribute('data-glass', s.glassStyle || 'crystal');
    root.setAttribute('data-corners', s.cornerStyle || 'editorial');
    root.setAttribute('data-font', s.fontPreset || 'editorial');
    root.setAttribute('data-density', s.uiDensity || 'balanced');
    root.setAttribute('data-motion', s.motionSpeed || 'cinema');
    root.setAttribute('data-ambient', s.ambientStyle || 'orbs');
    root.setAttribute('data-voice', s.themeVoice || 'immersive');

    const vOp = Number.isFinite(Number(s.videoOpacity)) ? Number(s.videoOpacity) : 0.90;
    root.style.setProperty('--video-opacity', String(Math.max(0.30, Math.min(1.0, vOp))));

    try {
      FF.Settings?.applyPalettePreset?.();
      FF.Settings?.applyGlassAndCornerStyle?.();
      FF.Settings?.applyFontPreset?.();
    } catch (_) {}

    // Optional Custom Wallpaper from NexoraDB
    const cw = document.getElementById('ambient-custom-wallpaper');
    if (cw) {
      if (s.hasCustomWallpaper) {
        const data = await M()?.getWallpaper?.();
        if (data) {
          cw.style.backgroundImage = `url("${data}")`;
          cw.classList.add('active');
        } else {
          cw.style.backgroundImage = '';
          cw.classList.remove('active');
        }
      } else {
        cw.style.backgroundImage = '';
        cw.classList.remove('active');
      }
    }

    // Status Bar tint on Android
    const th = T()?.getTheme?.(s.conceptTheme || 'none');
    const bgHex = th?.bg || getComputedStyle(root).getPropertyValue('--cream').trim() || '#08090C';
    const metaTheme = document.getElementById('nx-meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', bgHex);
    FF.Native?.setStatusBarTheme?.(bgHex, !document.body.classList.contains('theme-light'));

    T()?.mountEffects?.(s.conceptTheme || 'none');
    syncHeaderPersona();
  }

  /* -------------------- Scoring, Readiness & Gamification -------------------- */
  function computeDailyScore(dateStr = todayStr()) {
    const st = S().getState();
    const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || todayStr()) === dateStr);
    const tasksTotal = tasks.length;
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const studyMins = (st.study?.sessions || [])
      .filter((x) => x.date === dateStr)
      .reduce((acc, x) => acc + Number(x.durationMinutes || 0), 0);
    const studyTarget = Math.max(30, Number(st.study?.dailyTargetMinutes || 360));
    const studyPct = Math.min(100, Math.round((studyMins / studyTarget) * 100));

    const habits = st.habits?.items || [];
    const habDone = habits.filter((h) => h.completedDates?.[dateStr]).length;
    const habitPct = habits.length ? Math.round((habDone / habits.length) * 100) : 0;

    const fitActive = Boolean(st.fitness?.logs?.[dateStr]);
    const taskPct = tasksTotal ? (tasksDone / tasksTotal) * 100 : (studyMins >= 25 ? 60 : 0);

    const total = Math.max(
      0,
      Math.min(100, Math.round(taskPct * 0.30 + studyPct * 0.35 + habitPct * 0.20 + (fitActive ? 15 : 0)))
    );

    return {
      total,
      tasksDone,
      tasksTotal,
      studyMins,
      studyTarget,
      studyPct,
      habDone,
      habitsTotal: habits.length,
      habitPct,
      fitActive
    };
  }

  function computeReadiness(dateStr = todayStr()) {
    const st = S().getState();
    const sleepLog = st.sleep?.logs?.[dateStr];
    const targetHrs = Math.max(4, Number(st.sleep?.targetHours || 8));
    const sleptHrs = sleepLog ? Number(sleepLog.hours || 0) : 0;
    const score = computeDailyScore(dateStr);

    if (!sleepLog) {
      return {
        label: 'Log Sleep',
        badge: 'STEADY',
        color: 'var(--accent-primary)',
        note: `Target ${targetHrs}h • tap to log last night`,
        pct: 62
      };
    }

    const sleepRatio = sleptHrs / targetHrs;
    if (sleepRatio >= 0.90 && score.studyMins <= score.studyTarget * 1.15) {
      return {
        label: 'Peak Readiness',
        badge: 'PEAK',
        color: '#4ADE80',
        note: `${sleptHrs.toFixed(1)}h logged • primed for deep work & PRs`,
        pct: Math.min(100, Math.round(sleepRatio * 96))
      };
    }
    if (sleepRatio >= 0.72) {
      return {
        label: 'Steady',
        badge: 'STEADY',
        color: 'var(--accent-primary)',
        note: `${sleptHrs.toFixed(1)}h logged • pace focus blocks evenly`,
        pct: Math.round(sleepRatio * 88)
      };
    }
    return {
      label: 'Recovery Day',
      badge: 'RECOVERY',
      color: '#FB923C',
      note: `${sleptHrs.toFixed(1)}h logged • lighter load & early sleep`,
      pct: Math.max(25, Math.round(sleepRatio * 80))
    };
  }

  function getBossProgress() {
    const st = S().getState();
    const boss = st.gamification?.boss;
    if (!boss || !boss.active) return null;
    const start = boss.startDate || todayStr();
    const end = boss.endsOn || U().addDays(start, 2);
    const doneMins = (st.study?.sessions || [])
      .filter((s) => s.date >= start && s.date <= end)
      .reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const target = Math.max(60, Number(boss.targetStudyMins || 480));
    const pct = Math.min(100, Math.round((doneMins / target) * 100));
    return {
      title: boss.title || 'Boss Sprint',
      doneMins,
      target,
      pct,
      endsOn: end,
      defeated: doneMins >= target
    };
  }

  /* -------------------- Exam Countdown (Offline + Optional AI) -------------------- */
  function nextFutureDate(month1Based, day) {
    const now = new Date();
    const y = now.getFullYear();
    let cand = new Date(y, month1Based - 1, day, 9, 0, 0);
    if (cand.getTime() - now.getTime() < 7 * 86400000) {
      cand = new Date(y + 1, month1Based - 1, day, 9, 0, 0);
    }
    return U().todayStr(cand);
  }

  function offlineExamEstimate(examName) {
    const q = String(examName || '').toLowerCase();
    if (/jee\s*adv/.test(q)) {
      return { name: examName || 'JEE Advanced', targetDate: nextFutureDate(5, 24), source: 'Offline cycle estimate (late May)' };
    }
    if (/jee/.test(q)) {
      const jan = nextFutureDate(1, 22);
      const apr = nextFutureDate(4, 2);
      const dJan = (new Date(jan) - Date.now()) / 86400000;
      const pick = dJan >= 20 ? jan : apr;
      return { name: examName || 'JEE Main', targetDate: pick, source: 'Offline cycle estimate (Jan / Apr session)' };
    }
    if (/neet/.test(q)) {
      return { name: examName || 'NEET UG', targetDate: nextFutureDate(5, 3), source: 'Offline cycle estimate (first Sunday of May)' };
    }
    if (/gate/.test(q)) {
      return { name: examName || 'GATE', targetDate: nextFutureDate(2, 7), source: 'Offline cycle estimate (early Feb)' };
    }
    if (/sat/.test(q)) {
      return { name: examName || 'SAT', targetDate: nextFutureDate(5, 2), source: 'Offline cycle estimate (May cycle)' };
    }
    if (/board|cbse|hsc|icse|class\s*12/.test(q)) {
      return { name: examName || 'Board Exams', targetDate: nextFutureDate(2, 20), source: 'Offline cycle estimate (late Feb)' };
    }
    return { name: examName || 'Target Exam', targetDate: U().addDays(todayStr(), 180), source: 'Default 6-month estimate' };
  }

  async function lookupExamDateAI(examName) {
    const est = offlineExamEstimate(examName);
    const key = S().getState().styleStudio?.geminiApiKey?.trim();
    if (!key || !navigator.onLine) return est;
    try {
      const prompt = `Return ONLY strict JSON {"targetDate":"YYYY-MM-DD","note":"short note"} for the next expected official exam date of "${examName}" after ${todayStr()}.`;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (!res.ok) return est;
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return est;
      const parsed = JSON.parse(match[0]);
      if (/^\d{4}-\d{2}-\d{2}$/.test(parsed.targetDate || '')) {
        return { name: examName, targetDate: parsed.targetDate, source: `AI lookup: ${parsed.note || 'verified cycle'}` };
      }
      return est;
    } catch (_) {
      return est;
    }
  }

  /* -------------------- Header & Live Telemetry -------------------- */
  function syncHeaderPersona() {
    const st = S().getState();
    const meta = T()?.getMeta?.() || {};
    const rank = T()?.getRankInfo?.(st.gamification?.xp || 0) || { level: 1, title: 'Starter', nextPct: 0 };
    const name = st.profile?.name || 'Friend';
    const alias = (st.profile?.appAlias || 'NEXORA').toUpperCase();
    const hr = new Date().getHours();
    const greetWord = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

    const av = document.getElementById('header-avatar');
    const bav = document.getElementById('brand-avatar-badge');
    const bw = document.getElementById('brand-wordmark');
    const dt = document.getElementById('header-date');
    const rk = document.getElementById('header-rank-pill');
    const gr = document.getElementById('header-greeting');
    const sub = document.getElementById('header-persona-sub');
    const navTel = document.getElementById('nav-live-telemetry');

    if (av) av.textContent = (name.trim()[0] || 'N').toUpperCase();
    if (bav) bav.textContent = (alias[0] || 'N').toUpperCase();
    if (bw) bw.textContent = alias;
    if (dt) {
      const dateTxt = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
      dt.textContent = `${dateTxt} • ${meta.sub || 'DAILY COMMAND'}`;
    }
    if (rk) rk.textContent = `LVL ${rank.level} • ${rank.title.toUpperCase()}`;
    if (gr) {
      gr.textContent = (st.profile?.headerPersona === 'mantra' && st.profile?.headerMantra)
        ? st.profile.headerMantra
        : `${greetWord}, ${name}`;
    }
    if (sub) {
      const score = computeDailyScore(todayStr());
      sub.textContent = `Score ${score.total}/100 • ${(score.studyMins / 60).toFixed(1)}h focused • ${rank.xpToNext || 0} XP to next rank`;
      sub.classList.remove('hidden');
    }
    if (navTel) {
      const score = computeDailyScore(todayStr());
      navTel.innerHTML = `
        <div class="glass-subcard" style="padding:0.55rem 0.7rem;">
          <div class="flex-between" style="font-size:0.66rem;font-weight:800;color:var(--accent-primary);">
            <span>${esc(rank.title)}</span><span>LVL ${rank.level}</span>
          </div>
          <div class="progress-track" style="height:4px;margin-top:0.35rem;"><div class="progress-fill" style="width:${rank.nextPct}%;"></div></div>
          <div class="tiny-note" style="margin-top:0.3rem;">Today: ${score.total}/100 • ${(score.studyMins / 60).toFixed(1)}h</div>
        </div>`;
    }
  }

  function renderHeader() {
    syncHeaderPersona();
    const prof = document.getElementById('header-profile-btn');
    const search = document.getElementById('header-search-btn');
    const hub = document.getElementById('header-hub-btn');

    if (prof) {
      prof.onclick = () => {
        const st = S().getState();
        const rank = T()?.getRankInfo?.(st.gamification?.xp || 0) || { level: 1, title: 'Starter', xp: 0, nextPct: 0 };
        U().openModal({
          title: `${st.profile?.name || 'Friend'} • Profile`,
          bodyHtml: `
            <div class="glass-subcard stack-sm">
              <div class="flex-between">
                <span class="badge-pill">LVL ${rank.level} • ${esc(rank.title)}</span>
                <span class="tiny-note tabular-nums">${rank.xp} XP</span>
              </div>
              ${T()?.renderBar?.(rank.nextPct) || ''}
              <div class="tiny-note">${rank.xpToNext || 0} XP to next level</div>
            </div>
            <div class="grid-2">
              <button type="button" class="btn btn-ghost btn-sm" id="hp-edit">Edit Profile</button>
              <button type="button" class="btn btn-primary btn-sm" id="hp-guide">Quick Guide</button>
            </div>`,
          onOpen: (body) => {
            body.querySelector('#hp-edit').onclick = () => {
              U().closeModal();
              FF.Navigation.goTo('settings');
              setTimeout(() => FF.Settings?.openSubPage?.('profile'), 40);
            };
            body.querySelector('#hp-guide').onclick = () => {
              U().closeModal();
              FF.Navigation.goTo('settings');
              setTimeout(() => FF.Settings?.openSubPage?.('guide'), 40);
            };
          }
        });
      };
    }

    if (search) search.onclick = () => FF.Navigation?.openGlobalSearch?.();
    if (hub) hub.onclick = openBrainDumpModal;
  }

  /* -------------------- Quick Brain-Dump Hub (#10) -------------------- */
  function openBrainDumpModal() {
    const draw = () => {
      const notes = S().getState().brainDump || [];
      U().openModal({
        title: 'Quick Brain-Dump Hub',
        bodyHtml: `
          <form id="bd-form" class="stack-sm">
            <textarea id="bd-inp" class="input-field" placeholder="Dump an idea, formula reminder, or task..." required></textarea>
            <div class="grid-2">
              <button type="submit" class="btn btn-primary btn-sm">+ Save Note</button>
              <button type="button" class="btn btn-sage btn-sm" id="bd-pin-chk">Save &amp; Pin to Home</button>
            </div>
          </form>
          <div class="stack-sm" style="margin-top:0.5rem;">
            ${notes.length ? notes.map((n) => `
              <div class="glass-subcard stack-sm">
                <div class="flex-between" style="align-items:flex-start;">
                  <div style="font-size:0.86rem;flex:1;min-width:0;">${n.pinned ? '📌 ' : ''}${esc(n.text)}</div>
                  <button type="button" class="icon-btn" style="min-width:28px;height:28px;" data-bd-del="${esc(n.id)}">${FF.Icons.close}</button>
                </div>
                <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                  <button type="button" class="btn btn-ghost btn-sm" data-bd-pin="${esc(n.id)}">${n.pinned ? 'Unpin' : 'Pin Home'}</button>
                  <button type="button" class="btn btn-sage btn-sm" data-bd-task="${esc(n.id)}">→ Convert to Task</button>
                </div>
              </div>`).join('') : '<p class="tiny-note">No brain-dump notes yet.</p>'}
          </div>`,
        onOpen: (body) => {
          const saveNote = (pin) => {
            const txt = body.querySelector('#bd-inp').value.trim();
            if (!txt) return;
            S().updateState((st) => {
              st.brainDump = st.brainDump || [];
              st.brainDump.unshift({ id: U().uid('note'), text: txt, pinned: Boolean(pin), createdAt: Date.now() });
            });
            S().addXP(10);
            T()?.playThemeSfx?.('tap');
            draw();
            renderHome();
          };
          body.querySelector('#bd-form').onsubmit = (e) => { e.preventDefault(); saveNote(false); };
          body.querySelector('#bd-pin-chk').onclick = () => saveNote(true);
          body.querySelectorAll('[data-bd-del]').forEach((b) => {
            b.onclick = () => {
              S().updateState((st) => { st.brainDump = (st.brainDump || []).filter((x) => x.id !== b.dataset.bdDel); });
              draw();
              renderHome();
            };
          });
          body.querySelectorAll('[data-bd-pin]').forEach((b) => {
            b.onclick = () => {
              S().updateState((st) => {
                const hit = (st.brainDump || []).find((x) => x.id === b.dataset.bdPin);
                if (hit) hit.pinned = !hit.pinned;
              });
              draw();
              renderHome();
            };
          });
          body.querySelectorAll('[data-bd-task]').forEach((b) => {
            b.onclick = () => {
              const hit = (S().getState().brainDump || []).find((x) => x.id === b.dataset.bdTask);
              if (!hit) return;
              S().updateState((st) => {
                st.timetable.tasks.unshift({
                  id: U().uid('task'),
                  title: hit.text.slice(0, 80),
                  startTime: '18:00',
                  endTime: '19:00',
                  category: 'Personal',
                  priority: 'medium',
                  type: 'fixed',
                  date: todayStr(),
                  completedDates: {}
                });
                st.brainDump = (st.brainDump || []).filter((x) => x.id !== hit.id);
              });
              U().showToast('Converted to Timetable Task!');
              draw();
              renderHome();
            };
          });
        }
      });
    };
    draw();
  }

  /* -------------------- Sleep, Exam & Boss Modals -------------------- */
  function openSleepModal() {
    const st = S().getState();
    const today = todayStr();
    const sl = st.sleep || { targetHours: 8, bedtime: '23:00', wakeTime: '07:00', logs: {} };
    const curHrs = sl.logs?.[today]?.hours ?? 7.5;

    U().openModal({
      title: 'Sleep & Readiness Tracker',
      bodyHtml: `
        <form id="slp-form" class="stack-sm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="slp-hrs">Slept Last Night (hrs)</label>
              <input id="slp-hrs" type="number" step="0.5" min="1" max="14" class="input-field" value="${curHrs}">
            </div>
            <div class="form-group">
              <label class="form-label" for="slp-tgt">Target Hours</label>
              <input id="slp-tgt" type="number" step="0.5" min="4" max="12" class="input-field" value="${sl.targetHours || 8}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="slp-bed">Bedtime</label>
              <input id="slp-bed" type="time" class="input-field" value="${sl.bedtime || '23:00'}">
            </div>
            <div class="form-group">
              <label class="form-label" for="slp-wake">Wake Time</label>
              <input id="slp-wake" type="time" class="input-field" value="${sl.wakeTime || '07:00'}">
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Save Sleep Log</button>
        </form>`,
      onOpen: (body) => {
        body.querySelector('#slp-form').onsubmit = (e) => {
          e.preventDefault();
          const hrs = Math.max(1, Math.min(14, Number(body.querySelector('#slp-hrs').value) || 7.5));
          const tgt = Math.max(4, Math.min(12, Number(body.querySelector('#slp-tgt').value) || 8));
          const bed = body.querySelector('#slp-bed').value || '23:00';
          const wake = body.querySelector('#slp-wake').value || '07:00';
          S().updateState((s) => {
            s.sleep = s.sleep || { logs: {} };
            s.sleep.targetHours = tgt;
            s.sleep.bedtime = bed;
            s.sleep.wakeTime = wake;
            s.sleep.logs = s.sleep.logs || {};
            s.sleep.logs[today] = { hours: hrs, bedtime: bed, wakeTime: wake, loggedAt: Date.now() };
          });
          S().addXP(20);
          U().closeModal();
          U().showToast(`Logged ${hrs}h sleep`);
          renderHome();
        };
      }
    });
  }

  function openExamGoalModal() {
    const goal = S().getState().profile?.examGoal || { name: 'JEE 2028', targetDate: U().addDays(todayStr(), 365), totalChapters: 90, completedChapters: 0 };
    U().openModal({
      title: 'Exam Goal & Syllabus',
      bodyHtml: `
        <form id="exg-form" class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="exg-name">Exam Name</label>
            <input id="exg-name" class="input-field" value="${esc(goal.name)}" placeholder="e.g., JEE Main, NEET, Boards">
          </div>
          <div class="grid-2">
            <button type="button" class="btn btn-ghost btn-sm" id="exg-est-off">Offline Estimate</button>
            <button type="button" class="btn btn-sage btn-sm" id="exg-est-ai">AI Date Lookup</button>
          </div>
          <div id="exg-src-note" class="tiny-note"></div>
          <div class="form-group">
            <label class="form-label" for="exg-date">Target Date</label>
            <input id="exg-date" type="date" class="input-field" value="${esc(goal.targetDate || todayStr())}">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="exg-done">Chapters Done</label>
              <input id="exg-done" type="number" min="0" class="input-field" value="${goal.completedChapters || 0}">
            </div>
            <div class="form-group">
              <label class="form-label" for="exg-tot">Total Chapters</label>
              <input id="exg-tot" type="number" min="1" class="input-field" value="${goal.totalChapters || 90}">
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Save Exam Goal</button>
        </form>`,
      onOpen: (body) => {
        const noteEl = body.querySelector('#exg-src-note');
        const dateEl = body.querySelector('#exg-date');
        const nameEl = body.querySelector('#exg-name');
        body.querySelector('#exg-est-off').onclick = () => {
          const est = offlineExamEstimate(nameEl.value.trim());
          dateEl.value = est.targetDate;
          dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          noteEl.textContent = est.source;
        };
        body.querySelector('#exg-est-ai').onclick = async () => {
          noteEl.textContent = 'Checking date...';
          const est = await lookupExamDateAI(nameEl.value.trim());
          dateEl.value = est.targetDate;
          dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          noteEl.textContent = est.source;
        };
        body.querySelector('#exg-form').onsubmit = (e) => {
          e.preventDefault();
          S().updateState((s) => {
            s.profile.examGoal = {
              name: nameEl.value.trim() || 'Exam Goal',
              targetDate: dateEl.value || U().addDays(todayStr(), 180),
              completedChapters: Math.max(0, Number(body.querySelector('#exg-done').value) || 0),
              totalChapters: Math.max(1, Number(body.querySelector('#exg-tot').value) || 90)
            };
          });
          U().closeModal();
          U().showToast('Exam goal updated');
          renderHome();
        };
      }
    });
  }

  function openBossBattleModal() {
    const boss = S().getState().gamification?.boss || { active: false, title: 'Weekend Boss Sprint', targetStudyMins: 480, startDate: todayStr(), endsOn: U().addDays(todayStr(), 2) };
    U().openModal({
      title: 'Boss Battle Sprint',
      bodyHtml: `
        <form id="boss-form" class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="bs-title">Sprint Title</label>
            <input id="bs-title" class="input-field" value="${esc(boss.title)}" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="bs-hrs">Target Hours</label>
              <input id="bs-hrs" type="number" step="1" min="2" max="40" class="input-field" value="${Math.round((boss.targetStudyMins || 480) / 60)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="bs-days">Days</label>
              <input id="bs-days" type="number" min="1" max="14" class="input-field" value="3">
            </div>
          </div>
          <div class="grid-2">
            <button type="submit" class="btn btn-primary">${boss.active ? 'Update Sprint' : 'Launch Boss'}</button>
            ${boss.active ? '<button type="button" class="btn btn-danger" id="bs-end">End Sprint</button>' : ''}
          </div>
        </form>`,
      onOpen: (body) => {
        body.querySelector('#bs-end')?.addEventListener('click', () => {
          S().updateState((s) => { s.gamification.boss.active = false; });
          U().closeModal();
          renderHome();
        });
        body.querySelector('#boss-form').onsubmit = (e) => {
          e.preventDefault();
          const hrs = Math.max(2, Number(body.querySelector('#bs-hrs').value) || 8);
          const days = Math.max(1, Number(body.querySelector('#bs-days').value) || 3);
          const today = todayStr();
          S().updateState((s) => {
            s.gamification.boss = {
              active: true,
              title: body.querySelector('#bs-title').value.trim() || 'Boss Sprint',
              targetStudyMins: Math.round(hrs * 60),
              startDate: today,
              endsOn: U().addDays(today, days - 1)
            };
          });
          U().closeModal();
          T()?.playThemeSfx?.('check');
          U().showToast('Boss Battle launched! +300 XP reward.');
          renderHome();
        };
      }
    });
  }

  /* -------------------- Home Bento Deck (All 10 Widgets + Edit Mode) -------------------- */
  function renderWidgetHtml(w, ctx) {
    const { st, today, score, meta, theme, ready, boss, steps, rank } = ctx;
    const spanCls = w.size === 'full' ? 'bento-full' : 'bento-small';
    const props = T()?.renderCardProps?.(undefined, w.id) || '';
    const bp = w.type === 'daily_score' ? (T()?.renderBlueprint?.() || '') : '';
    const editControls = editHomeMode ? `
      <div class="widget-edit-controls">
        <button type="button" class="btn btn-ghost btn-sm" data-w-up="${esc(w.id)}" title="Move Up">↑</button>
        <button type="button" class="btn btn-ghost btn-sm" data-w-sz="${esc(w.id)}" title="Resize">${w.size === 'full' ? '½' : 'Full'}</button>
        <button type="button" class="btn btn-danger btn-sm" data-w-hide="${esc(w.id)}" title="Hide">×</button>
      </div>` : '';

    if (w.type === 'briefing') {
      const briefBg = theme.briefing ? `<div class="home-briefing-bg" style="background-image:url('${theme.briefing}');"></div>` : '';
      const texBg = theme.texture ? `<div class="home-briefing-tex" style="background-image:url('${theme.texture}');"></div>` : '';
      const timerRunning = st.study?.timer?.status === 'running';
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">
          ${briefBg}${texBg}${props}${editControls}
          <div class="stack-sm">
            <div class="flex-between" style="flex-wrap:wrap;">
              <span class="badge-pill">${esc(meta.toast)}</span>
              <span class="tiny-note tabular-nums">LVL ${rank.level} • ${esc(rank.title)}</span>
            </div>
            <h2 style="margin:0;font-family:var(--font-display);font-size:1.75rem;line-height:1.1;">${timerRunning ? esc(meta.focus) : esc(meta.sub)}</h2>
            <p class="muted-text" style="max-width:74%;">
              ${score.tasksTotal - score.tasksDone > 0
                ? `${score.tasksTotal - score.tasksDone} scheduled task(s) left • ${(score.studyMins / 60).toFixed(1)}h focused today.`
                : `${esc(meta.emptyTitle)} ${(score.studyMins / 60).toFixed(1)}h logged today.`}
            </p>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.2rem;">
              <button type="button" class="btn btn-primary" id="home-launch-focus">${timerRunning ? 'Open Zen Focus' : esc(meta.focusBtn)}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="home-quick-task">+ Task</button>
            </div>
          </div>
        </article>`;
    }

    if (w.type === 'daily_score') {
      return `
        <article class="bento-card home-score-card ${spanCls}" data-w-id="${esc(w.id)}">
          ${bp}${props}${editControls}
          <div class="flex-between" style="gap:0.9rem;flex-wrap:wrap;">
            <div style="flex:1;min-width:165px;" class="stack-sm">
              <span class="badge-pill">${esc(meta.toast)} • INDEX</span>
              <div style="font-family:var(--font-display);font-size:2.1rem;font-weight:700;line-height:1;">
                ${score.total} <span style="font-size:0.95rem;color:var(--taupe);">/ 100</span>
              </div>
              ${T()?.renderBar?.(score.total) || ''}
              <div class="tiny-note">Tasks ${score.tasksDone}/${score.tasksTotal} • Study ${score.studyPct}% • Habits ${score.habitPct}%</div>
            </div>
            <div>${T()?.renderGauge?.(score.total, { size: 112 }) || ''}</div>
          </div>
        </article>`;
    }

    if (w.type === 'focus_hub') {
      const pinned = (st.brainDump || []).filter((n) => n.pinned).slice(0, 2);
      return `
        <article class="bento-card ${boss ? 'boss-card' : ''} ${spanCls}" data-w-id="${esc(w.id)}">
          ${props}${editControls}
          <div class="stack-sm">
            <div class="flex-between">
              <span class="widget-label-badge">DAILY FOCUS HUB</span>
              <button type="button" class="btn btn-ghost btn-sm" id="home-boss-btn">${boss ? 'Edit Boss' : '⚔ Boss Sprint'}</button>
            </div>
            ${boss ? `
              <div class="glass-subcard stack-sm">
                <div class="flex-between">
                  <strong>⚔ ${esc(boss.title)}</strong>
                  <span class="badge-pill">${(boss.doneMins / 60).toFixed(1)}h / ${(boss.target / 60).toFixed(1)}h</span>
                </div>
                ${T()?.renderBar?.(boss.pct) || ''}
              </div>` : ''}
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-sage btn-sm" data-hq-go="study">Study</button>
              <button type="button" class="btn btn-ghost btn-sm" data-hq-go="fitness">Train</button>
              <button type="button" class="btn btn-ghost btn-sm" data-hq-go="habits">Habits</button>
              <button type="button" class="btn btn-ghost btn-sm" data-hq-go="styleStudio">Style</button>
              <button type="button" class="btn btn-ghost btn-sm" id="home-brain-dump-btn">✦ Dump</button>
            </div>
            ${pinned.length ? pinned.map((n) => `<div class="glass-subcard" style="font-size:0.8rem;">📌 ${esc(n.text)}</div>`).join('') : ''}
          </div>
        </article>`;
    }

    if (w.type === 'sleep') {
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-home-sleep="1" style="cursor:pointer;">
          ${props}${editControls}
          <div class="stack-sm">
            <span class="badge-pill">${esc(meta.sleepTag || 'READINESS')}</span>
            <strong style="font-size:1.15rem;color:${ready.color};">${esc(ready.label)}</strong>
            ${T()?.renderBar?.(ready.pct) || ''}
            <div class="tiny-note">${esc(ready.note)}</div>
          </div>
        </article>`;
    }

    if (w.type === 'exam_goal') {
      const g = st.profile?.examGoal || { name: 'JEE 2028', targetDate: U().addDays(today, 365), totalChapters: 90, completedChapters: 0 };
      const daysLeft = Math.max(0, Math.ceil((new Date(`${g.targetDate}T09:00:00`) - Date.now()) / 86400000));
      const chPct = Math.min(100, Math.round(((g.completedChapters || 0) / Math.max(1, g.totalChapters || 1)) * 100));
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-home-exam="1" style="cursor:pointer;">
          ${props}${editControls}
          <div class="stack-sm">
            <span class="badge-pill">${esc(g.name)}</span>
            <div style="font-family:var(--font-mono);font-size:1.65rem;font-weight:800;">${daysLeft}d</div>
            ${T()?.renderBar?.(chPct) || ''}
            <div class="tiny-note">${g.completedChapters || 0}/${g.totalChapters || 90} chapters (${chPct}%)</div>
          </div>
        </article>`;
    }

    if (w.type === 'study') {
      const hrs = (score.studyMins / 60).toFixed(1);
      const tgt = (score.studyTarget / 60).toFixed(1);
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-hq-go="study" style="cursor:pointer;">
          ${props}${editControls}
          <div class="stack-sm" style="align-items:center;text-align:center;">
            <span class="badge-pill">STUDY DIAL</span>
            ${T()?.renderGauge?.(score.studyPct, { size: 96, centerText: `${hrs}h`, subText: `/ ${tgt}h` }) || ''}
            <div class="tiny-note">${score.studyPct}% of daily goal</div>
          </div>
        </article>`;
    }

    if (w.type === 'timetable') {
      const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || today) === today).slice(0, 4);
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">
          ${props}${editControls}
          <div class="stack-sm">
            <div class="flex-between">
              <span class="widget-label-badge">TODAY'S SCHEDULE</span>
              <button type="button" class="btn btn-ghost btn-sm" data-hq-go="timetable">View All</button>
            </div>
            ${tasks.length ? tasks.map((t) => {
              const done = Boolean(t.completedDates?.[today]);
              return `
                <div class="glass-subcard flex-between" style="padding:0.55rem 0.72rem;">
                  <div class="flex-center" style="min-width:0;flex:1;">
                    <button type="button" class="tt-check-circle ${done ? 'checked' : ''}" data-ht-chk="${esc(t.id)}" aria-label="Complete task">${done ? FF.Icons.check : ''}</button>
                    <div style="min-width:0;">
                      <div style="font-weight:700;font-size:0.86rem;${done ? 'text-decoration:line-through;opacity:0.55;' : ''}white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.title)}</div>
                      <div class="tiny-note tabular-nums">${esc(t.startTime || '')} – ${esc(t.endTime || '')}</div>
                    </div>
                  </div>
                </div>`;
            }).join('') : `<div class="tiny-note">${esc(meta.emptyTitle)} Tap "+ Task" to schedule.</div>`}
          </div>
        </article>`;
    }

    if (w.type === 'fitness') {
      const streak = st.fitness?.streak || 0;
      const done = Boolean(st.fitness?.logs?.[today]);
      const goal = st.analytics?.stepGoal || 8000;
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-hq-go="fitness" style="cursor:pointer;">
          ${props}${editControls}
          <div class="stack-sm">
            <span class="badge-pill">FITNESS</span>
            <strong style="font-size:1.1rem;">${done ? '✓ Logged' : `⚡ ${streak}d Streak`}</strong>
            <div class="tiny-note tabular-nums">👟 ${steps.toLocaleString()} / ${goal.toLocaleString()} steps</div>
            ${T()?.renderBar?.(Math.min(100, Math.round((steps / Math.max(1, goal)) * 100))) || ''}
          </div>
        </article>`;
    }

    if (w.type === 'habits') {
      const habs = (st.habits?.items || []).slice(0, 3);
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">
          ${props}${editControls}
          <div class="stack-sm">
            <div class="flex-between">
              <span class="badge-pill">HABITS</span>
              <span class="tiny-note tabular-nums">${score.habDone}/${score.habitsTotal}</span>
            </div>
            ${T()?.renderBar?.(score.habitPct) || ''}
            ${habs.map((h) => {
              const ok = Boolean(h.completedDates?.[today]);
              return `<button type="button" class="glass-subcard flex-between" style="padding:0.4rem 0.55rem;cursor:pointer;font-size:0.74rem;text-align:left;" data-hh-chk="${esc(h.id)}">
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${ok ? 'text-decoration:line-through;opacity:0.6;' : ''}">${esc(h.name)}</span>
                <span style="color:var(--accent-primary);font-weight:800;">${ok ? '✓' : '○'}</span>
              </button>`;
            }).join('')}
          </div>
        </article>`;
    }

    if (w.type === 'screentime') {
      const scrMins = Number(st.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0);
      const shieldOn = Boolean(st.study?.distraction?.appBlockingEnabled || st.study?.distraction?.websiteBlockingEnabled);
      const budgets = Object.entries(st.analytics?.appBudgets || {});
      return `
        <article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">
          ${props}${editControls}
          <div class="stack-sm">
            <div class="flex-between">
              <span class="widget-label-badge">SCREEN TIME &amp; SHIELD</span>
              <span class="badge-pill ${shieldOn ? 'badge-sage' : ''}">${shieldOn ? 'SHIELD ARMED' : 'STANDBY'}</span>
            </div>
            <div class="flex-between">
              <strong style="font-family:var(--font-mono);font-size:1.35rem;">${Math.floor(scrMins / 60)}h ${scrMins % 60}m</strong>
              <span class="tiny-note">${budgets.length} daily app budgets tracked</span>
            </div>
            ${T()?.renderBar?.(Math.min(100, Math.round((scrMins / 240) * 100))) || ''}
            <button type="button" class="btn btn-ghost btn-sm" data-hq-go="study">Configure Shield</button>
          </div>
        </article>`;
    }

    return '';
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;

    const st = S().getState();
    const today = todayStr();
    const score = computeDailyScore(today);
    const meta = T()?.getMeta?.() || {};
    const theme = T()?.getTheme?.() || {};
    const ready = computeReadiness(today);
    const boss = getBossProgress();
    const steps = Number(st.analytics?.stepsByDate?.[today] || 0);
    const rank = T()?.getRankInfo?.(st.gamification?.xp || 0) || { level: 1, title: 'Starter', nextPct: 0 };

    const widgets = st.homeLayout?.widgets || [];
    const visibleWidgets = widgets.filter((w) => w.visible !== false);
    const hiddenWidgets = widgets.filter((w) => w.visible === false);

    const ctx = { st, today, score, meta, theme, ready, boss, steps, rank };

    root.innerHTML = `
      <div class="home-edit-bar">
        <span class="tiny-note">${esc(meta.sub || 'DAILY COMMAND')}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="home-edit-toggle">${editHomeMode ? 'Done Editing' : 'Customize Home'}</button>
      </div>
      ${editHomeMode && hiddenWidgets.length ? `
        <div class="glass-card card-pad stack-sm" style="margin-bottom:0.8rem;">
          <div class="form-label">Restore Hidden Widgets</div>
          <div class="chip-group">
            ${hiddenWidgets.map((hw) => `<button type="button" class="chip-btn" data-w-show="${esc(hw.id)}">+ ${esc(hw.title)}</button>`).join('')}
          </div>
        </div>` : ''}
      <div class="home-bento-grid">
        ${visibleWidgets.map((w) => renderWidgetHtml(w, ctx)).join('')}
      </div>`;

    root.querySelector('#home-edit-toggle').onclick = () => {
      editHomeMode = !editHomeMode;
      renderHome();
    };
    root.querySelector('#home-launch-focus')?.addEventListener('click', () => {
      if (st.study?.timer?.status === 'running') {
        enterZen();
      } else {
        T()?.playLaunchSequence?.(() => {
          FF.Study?.startTimer?.();
          enterZen();
        });
      }
    });
    root.querySelector('#home-quick-task')?.addEventListener('click', () => FF.Timetable?.openTaskModal?.(null, today));
    root.querySelector('#home-boss-btn')?.addEventListener('click', openBossBattleModal);
    root.querySelector('#home-brain-dump-btn')?.addEventListener('click', openBrainDumpModal);
    root.querySelector('[data-home-sleep]')?.addEventListener('click', (e) => {
      if (!editHomeMode && !e.target.closest('button')) openSleepModal();
    });
    root.querySelector('[data-home-exam]')?.addEventListener('click', (e) => {
      if (!editHomeMode && !e.target.closest('button')) openExamGoalModal();
    });

    root.querySelectorAll('[data-hq-go]').forEach((el) => {
      el.onclick = (e) => {
        if (editHomeMode) return;
        e.stopPropagation();
        FF.Navigation.goTo(el.dataset.hqGo);
      };
    });

    root.querySelectorAll('[data-ht-chk]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        FF.Timetable?.toggleTaskComplete?.(btn.dataset.htChk, today);
        S().addXP(20);
        T()?.playThemeSfx?.('check');
        U().haptic?.(10);
        U().showToast(meta.doneToast || 'Task completed');
        syncHeaderPersona();
        syncNativeWidgets();
        renderHome();
      };
    });

    root.querySelectorAll('[data-hh-chk]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        FF.Habits?.toggleHabit?.(btn.dataset.hhChk, today);
        S().addXP(15);
        T()?.playThemeSfx?.('check');
        U().haptic?.(8);
        syncHeaderPersona();
        syncNativeWidgets();
        renderHome();
      };
    });

    // Edit Mode Actions
    root.querySelectorAll('[data-w-up]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        S().updateState((s) => {
          const arr = s.homeLayout.widgets;
          const idx = arr.findIndex((x) => x.id === b.dataset.wUp);
          if (idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        });
        renderHome();
      };
    });
    root.querySelectorAll('[data-w-sz]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        S().updateState((s) => {
          const hit = s.homeLayout.widgets.find((x) => x.id === b.dataset.wSz);
          if (hit) hit.size = hit.size === 'full' ? 'small' : 'full';
        });
        renderHome();
      };
    });
    root.querySelectorAll('[data-w-hide]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        S().updateState((s) => {
          const hit = s.homeLayout.widgets.find((x) => x.id === b.dataset.wHide);
          if (hit) hit.visible = false;
        });
        renderHome();
      };
    });
    root.querySelectorAll('[data-w-show]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        S().updateState((s) => {
          const hit = s.homeLayout.widgets.find((x) => x.id === b.dataset.wShow);
          if (hit) hit.visible = true;
        });
        renderHome();
      };
    });

    syncHeaderPersona();
  }

  /* -------------------- Floating Mini-Timer & Zen Focus Curtain -------------------- */
  function fmtMMSS(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderLiveFocusPill() {
    const pill = document.getElementById('floating-mini-timer');
    const clk = document.getElementById('mini-timer-clock');
    const lbl = document.getElementById('mini-timer-label');
    const tog = document.getElementById('mini-timer-toggle');
    const zenBtn = document.getElementById('mini-timer-zen');
    if (!pill) return;

    const t = S().getState().study?.timer;
    const meta = T()?.getMeta?.() || {};
    if (!t || t.status === 'idle') {
      pill.classList.add('hidden');
      clearInterval(miniTimerIv);
      miniTimerIv = null;
      return;
    }

    pill.classList.remove('hidden');
    if (clk) clk.textContent = fmtMMSS(t.remainingSeconds);
    if (lbl) lbl.textContent = t.phase === 'study' ? (meta.focus || 'DEEP FOCUS') : (meta.rest || 'BREAK');
    if (tog) {
      tog.textContent = t.status === 'running' ? 'Pause' : 'Resume';
      tog.onclick = () => {
        if (S().getState().study.timer.status === 'running') FF.Study?.pauseTimer?.();
        else FF.Study?.startTimer?.();
      };
    }
    if (zenBtn) zenBtn.onclick = enterZen;

    if (!miniTimerIv) {
      miniTimerIv = setInterval(() => {
        const cur = S().getState().study?.timer;
        if (!cur || cur.status === 'idle') {
          pill.classList.add('hidden');
          clearInterval(miniTimerIv);
          miniTimerIv = null;
          return;
        }
        const rem = cur.status === 'running' && cur.endTimestamp
          ? Math.max(0, Math.ceil((cur.endTimestamp - Date.now()) / 1000))
          : cur.remainingSeconds;
        const f = fmtMMSS(rem);
        const c1 = document.getElementById('mini-timer-clock');
        const c2 = document.getElementById('zen-time-display');
        if (c1) c1.textContent = f;
        if (c2) c2.textContent = f;
        const zSlot = document.getElementById('zen-gauge-slot');
        const zenEl = document.getElementById('zen-curtain');
        if (zSlot && zenEl && !zenEl.classList.contains('hidden')) {
          const total = Math.max(60, (cur.phase === 'break' ? S().getState().study.breakDurationMinutes : S().getState().study.studyDurationMinutes) * 60);
          zSlot.innerHTML = (T()?.renderGauge?.(Math.min(100, ((total - rem) / total) * 100), {
            size: 230,
            centerText: f,
            subText: cur.phase === 'study' ? (meta.focus || 'FOCUS') : (meta.rest || 'REST')
          })) || `<div id="zen-time-display" class="zen-time-display tabular-nums">${f}</div>`;
        }
      }, 1000);
    }
  }

  function enterZen() {
    const zen = document.getElementById('zen-curtain');
    if (!zen) return;
    const st = S().getState();
    const meta = T()?.getMeta?.() || {};
    const th = T()?.getTheme?.() || {};
    const bg = document.getElementById('zen-bg-photo');
    if (bg) bg.style.backgroundImage = (th.zen || th.wallpaper) ? `url("${th.zen || th.wallpaper}")` : '';
    const badge = document.getElementById('zen-theme-badge');
    if (badge) badge.textContent = `${meta.toast || 'NEXORA'} • ZEN`;
    const tog = document.getElementById('zen-toggle-btn');
    if (tog) {
      tog.textContent = st.study.timer.status === 'running' ? 'Pause' : 'Start';
      tog.onclick = () => {
        if (S().getState().study.timer.status === 'running') FF.Study?.pauseTimer?.();
        else FF.Study?.startTimer?.();
        tog.textContent = S().getState().study.timer.status === 'running' ? 'Pause' : 'Start';
      };
    }
    const fin = document.getElementById('zen-finish-btn');
    if (fin) {
      fin.onclick = () => {
        exitZen();
        FF.Study?.pauseTimer?.();
        FF.Study?.resetTimer?.();
        U().showToast('Zen session completed');
      };
    }
    const exitBtn = document.getElementById('zen-exit-btn');
    if (exitBtn) exitBtn.onclick = exitZen;

    zen.classList.remove('hidden');
    renderLiveFocusPill();
  }

  function exitZen() {
    document.getElementById('zen-curtain')?.classList.add('hidden');
  }

  /* -------------------- PIN Lock & Dual Stealth (3B) -------------------- */
  function updatePinDots() {
    document.querySelectorAll('#pin-dots span').forEach((dot, i) => {
      dot.classList.toggle('filled', i < pinBuffer.length);
    });
  }

  function openPinOverlay({ mode, badge = 'NEXORA LOCK', title = 'Enter Passcode', sub = 'Enter your 4-digit PIN', onSuccess = null, onCancel = null }) {
    const ov = document.getElementById('pin-lock-overlay');
    if (!ov) return;
    pinMode = mode;
    pinBuffer = '';
    pinOnSuccess = onSuccess;
    pinOnCancel = onCancel;
    document.getElementById('pin-lock-badge').textContent = badge;
    document.getElementById('pin-lock-title').textContent = title;
    document.getElementById('pin-lock-sub').textContent = sub;
    updatePinDots();
    ov.classList.remove('hidden');
  }

  function cancelPinOverlay() {
    if (pinMode === 'applock') return; // App lock cannot be bypassed with cancel
    document.getElementById('pin-lock-overlay')?.classList.add('hidden');
    pinBuffer = '';
    pinMode = null;
    if (typeof pinOnCancel === 'function') pinOnCancel();
  }

  function handlePinSubmit() {
    const h = U().hashPin(pinBuffer);
    const st = S().getState();
    const ov = document.getElementById('pin-lock-overlay');

    if (pinMode === 'applock') {
      if (h === st.settings.appLockHash) {
        ov.classList.add('hidden');
        pinBuffer = '';
        pinMode = null;
        if (typeof pinOnSuccess === 'function') pinOnSuccess();
      } else {
        pinBuffer = '';
        updatePinDots();
        U().haptic?.(35);
        document.getElementById('pin-lock-sub').textContent = 'Incorrect PIN — try again';
      }
      return;
    }

    if (pinMode === 'stealth_setup') {
      pinDraftHash = h;
      pinMode = 'stealth_confirm';
      pinBuffer = '';
      updatePinDots();
      document.getElementById('pin-lock-title').textContent = 'Confirm Vault PIN';
      document.getElementById('pin-lock-sub').textContent = 'Re-enter the same 4 digits';
      return;
    }

    if (pinMode === 'stealth_confirm') {
      if (h === pinDraftHash) {
        S().updateState((s) => {
          s.stealth = s.stealth || {};
          s.stealth.pinHash = h;
        }, true);
        ov.classList.add('hidden');
        pinBuffer = '';
        pinMode = null;
        stealthUnlocked = true;
        if (typeof pinOnSuccess === 'function') pinOnSuccess();
      } else {
        pinBuffer = '';
        pinMode = 'stealth_setup';
        updatePinDots();
        document.getElementById('pin-lock-title').textContent = 'Create Vault PIN';
        document.getElementById('pin-lock-sub').textContent = 'PINs did not match — start again';
      }
      return;
    }

    if (pinMode === 'stealth_unlock') {
      if (h === st.stealth?.pinHash) {
        ov.classList.add('hidden');
        pinBuffer = '';
        pinMode = null;
        stealthUnlocked = true;
        if (typeof pinOnSuccess === 'function') pinOnSuccess();
      } else {
        pinBuffer = '';
        updatePinDots();
        U().haptic?.(35);
        document.getElementById('pin-lock-sub').textContent = 'Incorrect passcode';
      }
    }
  }

  function setupPinKeypad() {
    document.querySelectorAll('[data-pin-key]').forEach((btn) => {
      btn.onclick = () => {
        if (pinBuffer.length >= 4) return;
        pinBuffer += btn.dataset.pinKey;
        U().haptic?.(8);
        updatePinDots();
        if (pinBuffer.length === 4) setTimeout(handlePinSubmit, 90);
      };
    });
    document.getElementById('pin-back-btn')?.addEventListener('click', () => {
      pinBuffer = pinBuffer.slice(0, -1);
      updatePinDots();
    });
    document.getElementById('pin-cancel-btn')?.addEventListener('click', cancelPinOverlay);
  }

  async function openPrivateVaultModal() {
    const draw = async () => {
      const st = S().getState();
      const notes = st.stealth?.vaultNotes || [];
      const keys = await M()?.listStealthKeys?.() || [];
      const photos = [];
      for (const k of keys) {
        const data = await M().getStealthImage(k);
        if (data) photos.push({ key: k, data });
      }

      U().openModal({
        title: 'Private Vault',
        bodyHtml: `
          <div class="flex-between">
            <span class="badge-pill badge-sage">Unlocked Session</span>
            <button type="button" class="btn btn-danger btn-sm" id="pv-lock-now">Lock Now</button>
          </div>
          <form id="pv-note-form" class="stack-sm">
            <textarea id="pv-note-inp" class="input-field" placeholder="Store private note..." required></textarea>
            <button type="submit" class="btn btn-primary btn-sm">+ Save Private Note</button>
          </form>
          <div class="stack-sm">
            ${notes.map((n) => `
              <div class="glass-subcard flex-between">
                <span style="font-size:0.84rem;">${esc(n.text)}</span>
                <button type="button" class="icon-btn" style="min-width:28px;height:28px;" data-pv-ndel="${esc(n.id)}">${FF.Icons.close}</button>
              </div>`).join('')}
          </div>
          <div class="glass-subcard stack-sm">
            <div class="flex-between">
              <strong style="font-size:0.84rem;">Private Photos (${photos.length})</strong>
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;" for="pv-photo-inp">+ Add Photo</label>
              <input type="file" id="pv-photo-inp" accept="image/*" class="hidden">
            </div>
            <div class="grid-2">
              ${photos.map((p) => `
                <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--surface-border);">
                  <img src="${p.data}" alt="" style="width:100%;height:120px;object-fit:cover;display:block;">
                  <button type="button" class="btn btn-danger btn-sm" style="position:absolute;top:4px;right:4px;padding:0.15rem 0.4rem;min-height:24px;" data-pv-pdel="${esc(p.key)}">×</button>
                </div>`).join('')}
            </div>
          </div>`,
        onOpen: (body) => {
          body.querySelector('#pv-lock-now').onclick = () => {
            stealthUnlocked = false;
            U().closeModal();
            if (FF.Navigation?.getCurrentView?.() === 'styleStudio') FF.StyleStudio?.render?.();
          };
          body.querySelector('#pv-note-form').onsubmit = (e) => {
            e.preventDefault();
            const txt = body.querySelector('#pv-note-inp').value.trim();
            if (!txt) return;
            S().updateState((s) => {
              s.stealth = s.stealth || {};
              s.stealth.vaultNotes = s.stealth.vaultNotes || [];
              s.stealth.vaultNotes.unshift({ id: U().uid('vn'), text: txt, createdAt: Date.now() });
            }, true);
            draw();
          };
          body.querySelectorAll('[data-pv-ndel]').forEach((b) => {
            b.onclick = () => {
              S().updateState((s) => {
                s.stealth.vaultNotes = (s.stealth.vaultNotes || []).filter((x) => x.id !== b.dataset.pvNdel);
              }, true);
              draw();
            };
          });
          body.querySelector('#pv-photo-inp').onchange = (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async () => {
              await M()?.saveStealthImage?.(U().uid('sp'), reader.result);
              draw();
            };
            reader.readAsDataURL(file);
          };
          body.querySelectorAll('[data-pv-pdel]').forEach((b) => {
            b.onclick = async () => {
              await M()?.deleteStealthImage?.(b.dataset.pvPdel);
              draw();
            };
          });
        }
      });
    };
    draw();
  }

  function openStealthVaultFlow() {
    if (stealthUnlocked) {
      openPrivateVaultModal();
      return;
    }
    const hasPin = Boolean(S().getState().stealth?.pinHash);
    if (!hasPin) {
      openPinOverlay({
        mode: 'stealth_setup',
        badge: 'PRIVATE VAULT',
        title: 'Create Vault PIN',
        sub: 'Set a 4-digit passcode',
        onSuccess: () => {
          openPrivateVaultModal();
          if (FF.Navigation?.getCurrentView?.() === 'styleStudio') FF.StyleStudio?.render?.();
        }
      });
    } else {
      openPinOverlay({
        mode: 'stealth_unlock',
        badge: 'PRIVATE VAULT',
        title: 'Enter Vault PIN',
        sub: 'Verify 4-digit passcode',
        onSuccess: () => {
          openPrivateVaultModal();
          if (FF.Navigation?.getCurrentView?.() === 'styleStudio') FF.StyleStudio?.render?.();
        }
      });
    }
  }

  // Dual Stealth (3B) via native touchstart / touchend on #app-header
  function setupStealthGestures() {
    const header = document.getElementById('app-header');
    if (!header) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let swipeTimes = [];
    let lastPanicSwipe = 0;
    let panicTaps = [];

    const ignored = (el) => Boolean(el && el.closest('button, input, textarea, select, a, #header-profile-btn'));

    header.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || ignored(e.target)) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      startTime = Date.now();
    }, { passive: true });

    header.addEventListener('touchend', (e) => {
      if (!startTime || ignored(e.target)) return;
      const t = e.changedTouches[0];
      const now = Date.now();
      const dt = now - startTime;
      const dx = Math.abs(t.clientX - startX);
      const dy = Math.abs(t.clientY - startY);
      startTime = 0;

      // Horizontal swipe: >= 32px, < 1200ms
      if (dx >= 32 && dx > dy * 1.15 && dt < 1200) {
        swipeTimes = swipeTimes.filter((ts) => now - ts <= 8000);
        swipeTimes.push(now);
        lastPanicSwipe = now;
        panicTaps = [];

        if (swipeTimes.length >= 5) {
          swipeTimes = [];
          lastPanicSwipe = 0;
          U().haptic?.(16);
          openStealthVaultFlow();
        }
        return;
      }

      // Panic-hide: 1 horizontal swipe followed by 2 taps (< 450ms, >= 90ms apart) within 4s
      if (dx < 16 && dy < 16 && dt < 450 && lastPanicSwipe && now - lastPanicSwipe <= 4000) {
        const prev = panicTaps[panicTaps.length - 1] || 0;
        if (!prev || now - prev >= 90) panicTaps.push(now);
        if (panicTaps.length >= 2) {
          lastPanicSwipe = 0;
          panicTaps = [];
          swipeTimes = [];
          stealthUnlocked = false;
          U().closeModal();
          if (FF.Navigation?.getCurrentView?.() === 'styleStudio') FF.StyleStudio?.render?.();
          U().haptic?.(22);
        }
      }
    }, { passive: true });
  }

  /* -------------------- Native Android Widget Sync -------------------- */
  function syncNativeWidgets() {
    if (!FF.Native?.isNativeAndroid?.()) return;
    try {
      const st = S().getState();
      const today = todayStr();
      const score = computeDailyScore(today);
      const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || today) === today && !t.completedDates?.[today]);
      const next = tasks[0];
      const topTasks = tasks.slice(0, 3).map((t) => ({ title: t.title || '', time: t.startTime || '' }));

      const weekHabitDots = [];
      const weekStudyPct = [];
      let fitMins7d = 0;
      for (let i = 6; i >= 0; i--) {
        const d = U().addDays(today, -i);
        const hItems = st.habits?.items || [];
        const hOk = hItems.filter((h) => h.completedDates?.[d]).length;
        weekHabitDots.push(hItems.length ? Math.round((hOk / hItems.length) * 100) : 0);

        const sm = (st.study?.sessions || []).filter((s) => s.date === d).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
        weekStudyPct.push(Math.min(100, Math.round((sm / Math.max(1, score.studyTarget)) * 100)));

        fitMins7d += Number(st.fitness?.logs?.[d]?.durationMins || 0);
      }

      const concept = st.settings?.conceptTheme || 'none';
      const th = T()?.getTheme?.(concept) || {};
      const accent = th.dot || getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#D4C4A8';
      const sec = th.sec || getComputedStyle(document.documentElement).getPropertyValue('--accent-secondary').trim() || '#55A88B';
      const bg = th.bg || '#101218';

      FF.Native.updateWidgetStats({
        score: String(score.total),
        studyLabel: `${(score.studyMins / 60).toFixed(1)}h / ${(score.studyTarget / 60).toFixed(1)}h`,
        studyMins: score.studyMins,
        studyTargetMins: score.studyTarget,
        nextTaskTitle: next ? next.title : 'All tasks complete',
        nextTaskTime: next ? (next.startTime || '') : '',
        topTasksJson: JSON.stringify(topTasks),
        habitPct: score.habitPct,
        habitLabel: `${score.habDone}/${score.habitsTotal}`,
        weekHabitDotsJson: JSON.stringify(weekHabitDots),
        weekStudyPctJson: JSON.stringify(weekStudyPct),
        screenMins: Number(st.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0),
        fitnessLabel: score.fitActive ? 'Workout Done' : `Streak ${st.fitness?.streak || 0}d`,
        fitnessMins7d: fitMins7d,
        themeWidgets: st.settings?.themeWidgets !== false,
        glassAlpha: Number.isFinite(Number(st.settings?.widgetGlassAlpha)) ? Number(st.settings.widgetGlassAlpha) : 12,
        themeAccent: accent,
        themeSecondary: sec,
        themeBg: bg,
        themeConcept: concept
      });
    } catch (_) {}
  }

  /* -------------------- Modal Wiring & Boot Sequence -------------------- */
  function wireGlobalModals() {
    document.getElementById('modal-close-btn')?.addEventListener('click', () => U().closeModal());
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') U().closeModal();
    });
  }

  async function bootApp() {
    try {
      hideAllBlockingOverlays();
      setupExternalFilePickerGuard();
      setupPinKeypad();
      wireGlobalModals();

      const st = S().getState();
      await applyAllAppearance();
      renderHeader();
      FF.Navigation?.renderNavigation?.();
      setupStealthGestures();

      renderHome();
      FF.Study?.syncTimerOnLoad?.();
      renderLiveFocusPill();
      FF.Notifications?.start?.();
      FF.Sync?.init?.();

      // Hardware Steps sync on Android
      if (FF.Native?.isNativeAndroid?.()) {
        FF.Native.getDailySteps?.().then((res) => {
          if (res?.steps >= 0) {
            S().updateState((s) => {
              s.analytics.stepsByDate[todayStr()] = res.steps;
            }, true);
            syncNativeWidgets();
          }
        });
        FF.Native.consumePendingLaunchAction?.().then((launch) => {
          if (launch?.taskId) {
            FF.Timetable?.toggleTaskComplete?.(launch.taskId, todayStr());
          }
          if (launch?.action) {
            FF.Native.handleNativeAction(launch.action);
          }
        });
      }

      syncNativeWidgets();

      // Enforce User-Enabled App Lock if active
      if (st.settings?.appLockEnabled && st.settings?.userManuallyEnabledLock && st.settings?.appLockHash) {
        openPinOverlay({
          mode: 'applock',
          badge: 'NEXORA LOCK',
          title: 'App Locked',
          sub: 'Enter your 4-digit passcode'
        });
      }

      bootComplete = true;
    } catch (err) {
      S()?.logError?.('bootApp', err);
      showBootError(err);
    }
  }

  window.addEventListener('nexora:data-updated', () => {
    syncHeaderPersona();
    syncNativeWidgets();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      try { bootApp(); } catch (err) { showBootError(err); }
    });
  } else {
    try { bootApp(); } catch (err) { showBootError(err); }
  }

  FF.App = {
    renderHome,
    renderHeader,
    syncHeaderPersona,
    applyAllAppearance,
    computeDailyScore,
    computeReadiness,
    getBossProgress,
    offlineExamEstimate,
    lookupExamDateAI,
    openBrainDumpModal,
    openSleepModal,
    openExamGoalModal,
    openBossBattleModal,
    renderLiveFocusPill,
    enterZen,
    exitZen,
    openPinOverlay,
    cancelPinOverlay,
    openStealthVaultFlow,
    isStealthUnlocked: () => stealthUnlocked,
    isPickingExternalFile: () => isPickingExternalFile,
    markPickingExternalFile,
    syncNativeWidgets
  };
})();
