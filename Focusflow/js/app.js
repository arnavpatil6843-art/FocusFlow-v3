/**
 * Focusflow/js/app.js — Nexora V10.5 Orchestrator
 * • Minimalist single-line header (avatar, short date, greeting, 2 icons)
 * • Home Bento Deck with unclipped gauges & theme detailing
 * • Dual Stealth gestures + #vault + external file-picker guard
 * • Sleep & Readiness, Boss Battles, Brain-Dump, Exam lookup, Zen & Mini-Timer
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

  let editHomeMode = false;
  let stealthUnlocked = false;
  let isPickingExternalFile = false;
  let filePickerResetTimer = null;
  let miniTimerIv = null;
  let bootComplete = false;

  let pinBuffer = '';
  let pinMode = null;
  let pinDraftHash = '';
  let pinOnSuccess = null;
  let pinOnCancel = null;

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
            S()?.updateState?.((st) => { st.settings.conceptTheme = 'none'; st.settings.motionSpeed = 'calm'; }, true);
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

  function hideAllBlockingOverlays() {
    ['nx-launch-stage', 'nx-fx-transition', 'zen-curtain', 'pin-lock-overlay', 'modal-backdrop', 'more-sheet-backdrop', 'ff-glass-picker-backdrop']
      .forEach((id) => document.getElementById(id)?.classList.add('hidden'));
  }

  function markPickingExternalFile(durationMs = 20000) {
    isPickingExternalFile = true;
    clearTimeout(filePickerResetTimer);
    filePickerResetTimer = setTimeout(() => { isPickingExternalFile = false; }, durationMs);
  }

  function setupExternalFilePickerGuard() {
    document.addEventListener('click', (e) => {
      const fileInp = e.target?.closest?.('input[type="file"]');
      if (fileInp) { markPickingExternalFile(30000); return; }
      const lbl = e.target?.closest?.('label');
      if (lbl) {
        const linked = lbl.htmlFor ? document.getElementById(lbl.htmlFor) : lbl.querySelector('input[type="file"]');
        if (linked && linked.type === 'file') markPickingExternalFile(30000);
      }
    }, true);

    document.addEventListener('change', (e) => {
      if (e.target?.matches?.('input[type="file"]')) {
        clearTimeout(filePickerResetTimer);
        setTimeout(() => { isPickingExternalFile = false; }, 700);
      }
    }, true);

    document.addEventListener('visibilitychange', () => {
      const st = S()?.getState?.();
      if (document.hidden && !isPickingExternalFile && stealthUnlocked && st?.stealth?.autoRelock !== false) {
        stealthUnlocked = false;
        if (FF.Navigation?.getCurrentView?.() === 'styleStudio') FF.StyleStudio?.render?.();
      }
    });
  }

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

    const cw = document.getElementById('ambient-custom-wallpaper');
    if (cw) {
      if (s.hasCustomWallpaper) {
        const data = await M()?.getWallpaper?.();
        if (data) { cw.style.backgroundImage = `url("${data}")`; cw.classList.add('active'); }
        else { cw.style.backgroundImage = ''; cw.classList.remove('active'); }
      } else {
        cw.style.backgroundImage = ''; cw.classList.remove('active');
      }
    }

    const th = T()?.getTheme?.(s.conceptTheme || 'none');
    const bgHex = th?.bg || getComputedStyle(root).getPropertyValue('--cream').trim() || '#08090C';
    const metaTheme = document.getElementById('nx-meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', bgHex);
    FF.Native?.setStatusBarTheme?.(bgHex, !document.body.classList.contains('theme-light'));

    T()?.mountEffects?.(s.conceptTheme || 'none');
    syncHeaderPersona();
  }

  function computeDailyScore(dateStr = todayStr()) {
    const st = S().getState();
    const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || todayStr()) === dateStr);
    const tasksTotal = tasks.length;
    const tasksDone = tasks.filter((t) => t.completedDates?.[dateStr]).length;
    const studyMins = (st.study?.sessions || []).filter((x) => x.date === dateStr).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const studyTarget = Math.max(30, Number(st.study?.dailyTargetMinutes || 360));
    const studyPct = Math.min(100, Math.round((studyMins / studyTarget) * 100));
    const habits = st.habits?.items || [];
    const habDone = habits.filter((h) => h.completedDates?.[dateStr]).length;
    const habitPct = habits.length ? Math.round((habDone / habits.length) * 100) : 0;
    const fitActive = Boolean(st.fitness?.logs?.[dateStr]);
    const taskPct = tasksTotal ? (tasksDone / tasksTotal) * 100 : (studyMins >= 25 ? 60 : 0);
    const total = Math.max(0, Math.min(100, Math.round(taskPct * 0.30 + studyPct * 0.35 + habitPct * 0.20 + (fitActive ? 15 : 0))));
    return { total, tasksDone, tasksTotal, studyMins, studyTarget, studyPct, habDone, habitsTotal: habits.length, habitPct, fitActive };
  }

  function computeReadiness(dateStr = todayStr()) {
    const st = S().getState();
    const sleepLog = st.sleep?.logs?.[dateStr];
    const targetHrs = Math.max(4, Number(st.sleep?.targetHours || 8));
    if (!sleepLog) return { label: 'Log Sleep', badge: 'STEADY', color: 'var(--accent-primary)', note: `Target ${targetHrs}h • tap to log`, pct: 62 };
    const hrs = Number(sleepLog.hours || 0);
    const ratio = hrs / targetHrs;
    if (ratio >= 0.90) return { label: 'Peak Readiness', badge: 'PEAK', color: '#4ADE80', note: `${hrs.toFixed(1)}h logged • primed`, pct: Math.min(100, Math.round(ratio * 96)) };
    if (ratio >= 0.72) return { label: 'Steady', badge: 'STEADY', color: 'var(--accent-primary)', note: `${hrs.toFixed(1)}h logged • pace blocks`, pct: Math.round(ratio * 88) };
    return { label: 'Recovery Day', badge: 'RECOVERY', color: '#E59B52', note: `${hrs.toFixed(1)}h logged • lighter load`, pct: Math.max(25, Math.round(ratio * 80)) };
  }

  function getBossProgress() {
    const st = S().getState();
    const boss = st.gamification?.boss;
    if (!boss || !boss.active) return null;
    const start = boss.startDate || todayStr();
    const end = boss.endsOn || U().addDays(start, 2);
    const doneMins = (st.study?.sessions || []).filter((s) => s.date >= start && s.date <= end).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const target = Math.max(60, Number(boss.targetStudyMins || 480));
    return { title: boss.title || 'Boss Sprint', doneMins, target, pct: Math.min(100, Math.round((doneMins / target) * 100)), endsOn: end, defeated: doneMins >= target };
  }

  function nextFutureDate(month1Based, day) {
    const now = new Date();
    const y = now.getFullYear();
    const cand = new Date(y, month1Based - 1, day, 9, 0, 0);
    if (cand.getTime() - now.getTime() < 7 * 86400000) cand.setFullYear(y + 1);
    return U().todayStr(cand);
  }

  function offlineExamEstimate(examName) {
    const q = String(examName || '').toLowerCase();
    if (/jee\s*adv/.test(q)) return { name: examName || 'JEE Advanced', targetDate: nextFutureDate(5, 24), source: 'Offline cycle estimate (May)' };
    if (/jee/.test(q)) {
      const jan = nextFutureDate(1, 22);
      const apr = nextFutureDate(4, 2);
      return { name: examName || 'JEE Main', targetDate: (new Date(jan) - Date.now()) / 86400000 >= 20 ? jan : apr, source: 'Offline cycle estimate (Jan/Apr)' };
    }
    if (/neet/.test(q)) return { name: examName || 'NEET UG', targetDate: nextFutureDate(5, 3), source: 'Offline cycle estimate (May)' };
    if (/gate/.test(q)) return { name: examName || 'GATE', targetDate: nextFutureDate(2, 7), source: 'Offline cycle estimate (Feb)' };
    return { name: examName || 'Target Exam', targetDate: U().addDays(todayStr(), 180), source: 'Default 6-month estimate' };
  }

  async function lookupExamDateAI(examName) {
    const est = offlineExamEstimate(examName);
    const key = S().getState().styleStudio?.geminiApiKey?.trim();
    if (!key || !navigator.onLine) return est;
    try {
      const prompt = `Return ONLY strict JSON {"targetDate":"YYYY-MM-DD","note":"short note"} for the next official exam date of "${examName}" after ${todayStr()}.`;
      const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
      for (const model of models) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        if (!res.ok) continue;
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) continue;
        const parsed = JSON.parse(match[0]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(parsed.targetDate || '')) {
          return { name: examName, targetDate: parsed.targetDate, source: `AI (${model}): ${parsed.note || 'verified'}` };
        }
      }
      return est;
    } catch (_) {
      return est;
    }
  }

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
    const gr = document.getElementById('header-greeting');
    const navTel = document.getElementById('nav-live-telemetry');

    if (av) av.textContent = (name.trim()[0] || 'N').toUpperCase();
    if (bav) bav.textContent = (alias[0] || 'N').toUpperCase();
    if (bw) bw.textContent = alias;
    if (dt) {
      const shortDate = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
      dt.textContent = `${shortDate} • ${meta.sub || 'COMMAND'}`;
    }
    if (gr) {
      gr.textContent = (st.profile?.headerPersona === 'mantra' && st.profile?.headerMantra)
        ? st.profile.headerMantra
        : `${greetWord}, ${name}`;
    }
    if (navTel) {
      const score = computeDailyScore(todayStr());
      navTel.innerHTML = `
        <div class="glass-subcard" style="padding:0.5rem 0.65rem;">
          <div class="flex-between" style="font-size:0.64rem;font-weight:700;color:var(--accent-primary);">
            <span>${esc(rank.title)}</span><span>LVL ${rank.level}</span>
          </div>
          <div class="progress-track" style="height:3.5px;margin-top:0.3rem;"><div class="progress-fill" style="width:${rank.nextPct}%;"></div></div>
          <div class="tiny-note" style="margin-top:0.25rem;">${score.total}/100 • ${(score.studyMins / 60).toFixed(1)}h</div>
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
        const rank = T()?.getRankInfo?.(st.gamification?.xp || 0) || { level: 1, title: 'Starter', xp: 0, nextPct: 0, xpToNext: 250 };
        U().openModal({
          title: `${st.profile?.name || 'Friend'}`,
          bodyHtml: `
            <div class="glass-subcard stack-sm">
              <div class="flex-between">
                <span class="badge-pill">LVL ${rank.level} • ${esc(rank.title)}</span>
                <span class="tiny-note tabular-nums">${rank.xp} XP</span>
              </div>
              ${T()?.renderBar?.(rank.nextPct) || ''}
              <div class="tiny-note">${rank.xpToNext} XP to next rank</div>
            </div>
            <div class="grid-2">
              <button type="button" class="btn btn-ghost btn-sm" id="hp-edit">Edit Profile</button>
              <button type="button" class="btn btn-primary btn-sm" id="hp-guide">Quick Guide</button>
            </div>`,
          onOpen: (body) => {
            body.querySelector('#hp-edit').onclick = () => { U().closeModal(); FF.Navigation.goTo('settings'); setTimeout(() => FF.Settings?.openSubPage?.('profile'), 40); };
            body.querySelector('#hp-guide').onclick = () => { U().closeModal(); FF.Navigation.goTo('settings'); setTimeout(() => FF.Settings?.openSubPage?.('guide'), 40); };
          }
        });
      };
    }
    if (search) search.onclick = () => FF.Navigation?.openGlobalSearch?.();
    if (hub) hub.onclick = openBrainDumpModal;
  }

  function openBrainDumpModal() {
    const draw = () => {
      const notes = S().getState().brainDump || [];
      U().openModal({
        title: 'Quick Notes',
        bodyHtml: `
          <form id="bd-form" class="stack-sm">
            <textarea id="bd-inp" class="input-field" placeholder="Capture a formula, idea, or reminder..." required></textarea>
            <div class="grid-2">
              <button type="submit" class="btn btn-primary btn-sm">+ Save</button>
              <button type="button" class="btn btn-sage btn-sm" id="bd-pin-chk">Pin to Home</button>
            </div>
          </form>
          <div class="stack-sm">
            ${notes.map((n) => `
              <div class="glass-subcard stack-sm">
                <div class="flex-between">
                  <div style="font-size:0.84rem;flex:1;">${n.pinned ? '📌 ' : ''}${esc(n.text)}</div>
                  <button type="button" class="icon-btn" style="min-width:26px;height:26px;" data-bd-del="${esc(n.id)}">${FF.Icons.close}</button>
                </div>
                <div style="display:flex;gap:0.35rem;">
                  <button type="button" class="btn btn-ghost btn-sm" data-bd-pin="${esc(n.id)}">${n.pinned ? 'Unpin' : 'Pin'}</button>
                  <button type="button" class="btn btn-sage btn-sm" data-bd-task="${esc(n.id)}">→ Task</button>
                </div>
              </div>`).join('') || '<p class="tiny-note">No notes yet.</p>'}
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
          body.querySelectorAll('[data-bd-del]').forEach((b) => { b.onclick = () => { S().updateState((st) => { st.brainDump = st.brainDump.filter((x) => x.id !== b.dataset.bdDel); }); draw(); renderHome(); }; });
          body.querySelectorAll('[data-bd-pin]').forEach((b) => { b.onclick = () => { S().updateState((st) => { const h = st.brainDump.find((x) => x.id === b.dataset.bdPin); if (h) h.pinned = !h.pinned; }); draw(); renderHome(); }; });
          body.querySelectorAll('[data-bd-task]').forEach((b) => {
            b.onclick = () => {
              const h = (S().getState().brainDump || []).find((x) => x.id === b.dataset.bdTask);
              if (!h) return;
              S().updateState((st) => {
                st.timetable.tasks.unshift({ id: U().uid('task'), title: h.text.slice(0, 80), startTime: '18:00', endTime: '19:00', category: 'Personal', priority: 'medium', type: 'fixed', date: todayStr(), completedDates: {} });
                st.brainDump = st.brainDump.filter((x) => x.id !== h.id);
              });
              U().showToast('Converted to task');
              draw(); renderHome();
            };
          });
        }
      });
    };
    draw();
  }

  function openSleepModal() {
    const st = S().getState(); const today = todayStr();
    const sl = st.sleep || { targetHours: 8, bedtime: '23:00', wakeTime: '07:00', logs: {} };
    U().openModal({
      title: 'Sleep & Readiness',
      bodyHtml: `
        <form id="slp-form" class="stack-sm">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="slp-hrs">Hours Slept</label><input id="slp-hrs" type="number" step="0.5" min="1" max="14" class="input-field" value="${sl.logs?.[today]?.hours ?? 7.5}"></div>
            <div class="form-group"><label class="form-label" for="slp-tgt">Target Hours</label><input id="slp-tgt" type="number" step="0.5" min="4" max="12" class="input-field" value="${sl.targetHours || 8}"></div>
          </div>
          <button type="submit" class="btn btn-primary">Save Log</button>
        </form>`,
      onOpen: (body) => {
        body.querySelector('#slp-form').onsubmit = (e) => {
          e.preventDefault();
          const hrs = Math.max(1, Math.min(14, Number(body.querySelector('#slp-hrs').value) || 7.5));
          S().updateState((s) => { s.sleep.targetHours = Math.max(4, Number(body.querySelector('#slp-tgt').value) || 8); s.sleep.logs[today] = { hours: hrs, loggedAt: Date.now() }; });
          S().addXP(20); U().closeModal(); renderHome();
        };
      }
    });
  }

  function openExamGoalModal() {
    const goal = S().getState().profile?.examGoal || { name: 'JEE 2028', targetDate: U().addDays(todayStr(), 365), totalChapters: 90, completedChapters: 0 };
    U().openModal({
      title: 'Exam Goal',
      bodyHtml: `
        <form id="exg-form" class="stack-sm">
          <div class="form-group"><label class="form-label" for="exg-name">Exam</label><input id="exg-name" class="input-field" value="${esc(goal.name)}"></div>
          <div class="grid-2"><button type="button" class="btn btn-ghost btn-sm" id="exg-off">Offline Estimate</button><button type="button" class="btn btn-sage btn-sm" id="exg-ai">AI Date Check</button></div>
          <div id="exg-src-note" class="tiny-note"></div>
          <div class="form-group"><label class="form-label" for="exg-date">Target Date</label><input id="exg-date" type="date" class="input-field" value="${esc(goal.targetDate || todayStr())}"></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="exg-done">Done</label><input id="exg-done" type="number" min="0" class="input-field" value="${goal.completedChapters || 0}"></div>
            <div class="form-group"><label class="form-label" for="exg-tot">Total</label><input id="exg-tot" type="number" min="1" class="input-field" value="${goal.totalChapters || 90}"></div>
          </div>
          <button type="submit" class="btn btn-primary">Save</button>
        </form>`,
      onOpen: (body) => {
        const note = body.querySelector('#exg-src-note'); const dateEl = body.querySelector('#exg-date'); const nameEl = body.querySelector('#exg-name');
        body.querySelector('#exg-off').onclick = () => { const est = offlineExamEstimate(nameEl.value.trim()); dateEl.value = est.targetDate; dateEl.dispatchEvent(new Event('change', { bubbles: true })); note.textContent = est.source; };
        body.querySelector('#exg-ai').onclick = async () => { note.textContent = 'Checking...'; const est = await lookupExamDateAI(nameEl.value.trim()); dateEl.value = est.targetDate; dateEl.dispatchEvent(new Event('change', { bubbles: true })); note.textContent = est.source; };
        body.querySelector('#exg-form').onsubmit = (e) => {
          e.preventDefault();
          S().updateState((s) => { s.profile.examGoal = { name: nameEl.value.trim() || 'Exam Goal', targetDate: dateEl.value || U().addDays(todayStr(), 180), completedChapters: Math.max(0, Number(body.querySelector('#exg-done').value) || 0), totalChapters: Math.max(1, Number(body.querySelector('#exg-tot').value) || 90) }; });
          U().closeModal(); renderHome();
        };
      }
    });
  }

  function openBossBattleModal() {
    const boss = S().getState().gamification?.boss || { active: false, title: 'Weekend Sprint', targetStudyMins: 480 };
    U().openModal({
      title: 'Boss Sprint',
      bodyHtml: `
        <form id="boss-form" class="stack-sm">
          <div class="form-group"><label class="form-label" for="bs-title">Title</label><input id="bs-title" class="input-field" value="${esc(boss.title)}" required></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="bs-hrs">Hours</label><input id="bs-hrs" type="number" min="2" max="40" class="input-field" value="${Math.round((boss.targetStudyMins || 480) / 60)}"></div>
            <div class="form-group"><label class="form-label" for="bs-days">Days</label><input id="bs-days" type="number" min="1" max="14" class="input-field" value="3"></div>
          </div>
          <div class="grid-2"><button type="submit" class="btn btn-primary">${boss.active ? 'Update' : 'Start'}</button>${boss.active ? '<button type="button" class="btn btn-danger" id="bs-end">End</button>' : ''}</div>
        </form>`,
      onOpen: (body) => {
        body.querySelector('#bs-end')?.addEventListener('click', () => { S().updateState((s) => { s.gamification.boss.active = false; }); U().closeModal(); renderHome(); });
        body.querySelector('#boss-form').onsubmit = (e) => {
          e.preventDefault(); const today = todayStr();
          S().updateState((s) => { s.gamification.boss = { active: true, title: body.querySelector('#bs-title').value.trim() || 'Boss Sprint', targetStudyMins: Math.max(120, (Number(body.querySelector('#bs-hrs').value) || 8) * 60), startDate: today, endsOn: U().addDays(today, Math.max(1, Number(body.querySelector('#bs-days').value) || 3) - 1) }; });
          U().closeModal(); renderHome();
        };
      }
    });
  }

  function renderWidgetHtml(w, ctx) {
    const { st, today, score, meta, theme, ready, boss, steps, rank } = ctx;
    const spanCls = w.size === 'full' ? 'bento-full' : 'bento-small';
    const props = T()?.renderCardProps?.(undefined, w.id) || '';
    const bp = w.type === 'daily_score' ? (T()?.renderBlueprint?.() || '') : '';
    const editControls = editHomeMode ? `<div class="widget-edit-controls"><button type="button" class="btn btn-ghost btn-sm" data-w-up="${esc(w.id)}">↑</button><button type="button" class="btn btn-ghost btn-sm" data-w-sz="${esc(w.id)}">${w.size === 'full' ? '½' : 'Full'}</button><button type="button" class="btn btn-danger btn-sm" data-w-hide="${esc(w.id)}">×</button></div>` : '';

    if (w.type === 'briefing') {
      const briefBg = theme.briefing ? `<div class="home-briefing-bg" style="background-image:url('${theme.briefing}');"></div>` : '';
      const texBg = theme.texture ? `<div class="home-briefing-tex" style="background-image:url('${theme.texture}');"></div>` : '';
      const running = st.study?.timer?.status === 'running';
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">${briefBg}${texBg}${props}${editControls}<div class="stack-sm"><div class="flex-between"><span class="badge-pill">${esc(meta.toast)}</span><span class="tiny-note tabular-nums">LVL ${rank.level} • ${esc(rank.title)}</span></div><h2 style="margin:0;font-family:var(--font-display);font-size:1.68rem;line-height:1.1;">${running ? esc(meta.focus) : esc(meta.sub)}</h2><p class="muted-text" style="max-width:74%;">${score.tasksTotal - score.tasksDone > 0 ? `${score.tasksTotal - score.tasksDone} left • ${(score.studyMins / 60).toFixed(1)}h focused.` : `${esc(meta.emptyTitle)} ${(score.studyMins / 60).toFixed(1)}h today.`}</p><div style="display:flex;gap:0.45rem;flex-wrap:wrap;"><button type="button" class="btn btn-primary" id="home-launch-focus">${running ? 'Zen Focus' : esc(meta.focusBtn)}</button><button type="button" class="btn btn-ghost btn-sm" id="home-quick-task">+ Task</button></div></div></article>`;
    }
    if (w.type === 'daily_score') {
      return `<article class="bento-card home-score-card ${spanCls}" data-w-id="${esc(w.id)}">${bp}${props}${editControls}<div class="flex-between" style="gap:0.75rem;flex-wrap:wrap;"><div style="flex:1;min-width:155px;" class="stack-sm"><span class="badge-pill">${esc(meta.toast)} • INDEX</span><div style="font-family:var(--font-display);font-size:2rem;font-weight:700;line-height:1;">${score.total} <span style="font-size:0.92rem;color:var(--taupe);">/ 100</span></div>${T()?.renderBar?.(score.total) || ''}<div class="tiny-note tabular-nums">Tasks ${score.tasksDone}/${score.tasksTotal} • Study ${score.studyPct}% • Habits ${score.habitPct}%</div></div><div>${T()?.renderGauge?.(score.total, { size: 106 }) || ''}</div></div></article>`;
    }
    if (w.type === 'focus_hub') {
      const pinned = (st.brainDump || []).filter((n) => n.pinned).slice(0, 2);
      return `<article class="bento-card ${boss ? 'boss-card' : ''} ${spanCls}" data-w-id="${esc(w.id)}">${props}${editControls}<div class="stack-sm"><div class="flex-between"><span class="widget-label-badge">FOCUS HUB</span><button type="button" class="btn btn-ghost btn-sm" id="home-boss-btn">${boss ? 'Boss' : '+ Boss'}</button></div>${boss ? `<div class="glass-subcard stack-sm"><div class="flex-between"><strong>${esc(boss.title)}</strong><span class="badge-pill tabular-nums">${(boss.doneMins / 60).toFixed(1)}h/${(boss.target / 60).toFixed(1)}h</span></div>${T()?.renderBar?.(boss.pct) || ''}</div>` : ''}<div style="display:flex;gap:0.4rem;flex-wrap:wrap;"><button type="button" class="btn btn-sage btn-sm" data-hq-go="study">Study</button><button type="button" class="btn btn-ghost btn-sm" data-hq-go="fitness">Train</button><button type="button" class="btn btn-ghost btn-sm" data-hq-go="habits">Habits</button><button type="button" class="btn btn-ghost btn-sm" data-hq-go="styleStudio">Style</button><button type="button" class="btn btn-ghost btn-sm" id="home-brain-dump-btn">Notes</button></div>${pinned.map((n) => `<div class="glass-subcard" style="font-size:0.78rem;">📌 ${esc(n.text)}</div>`).join('')}</div></article>`;
    }
    if (w.type === 'sleep') {
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-home-sleep="1" style="cursor:pointer;">${props}${editControls}<div class="stack-sm"><span class="badge-pill">${esc(meta.sleepTag)}</span><strong style="font-size:1.08rem;color:${ready.color};">${esc(ready.label)}</strong>${T()?.renderBar?.(ready.pct) || ''}<div class="tiny-note">${esc(ready.note)}</div></div></article>`;
    }
    if (w.type === 'exam_goal') {
      const g = st.profile?.examGoal || { name: 'JEE 2028', targetDate: U().addDays(today, 365), totalChapters: 90, completedChapters: 0 };
      const daysLeft = Math.max(0, Math.ceil((new Date(`${g.targetDate}T09:00:00`) - Date.now()) / 86400000));
      const chPct = Math.min(100, Math.round(((g.completedChapters || 0) / Math.max(1, g.totalChapters || 1)) * 100));
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-home-exam="1" style="cursor:pointer;">${props}${editControls}<div class="stack-sm"><span class="badge-pill">${esc(g.name)}</span><div style="font-family:var(--font-mono);font-size:1.55rem;font-weight:800;">${daysLeft}d</div>${T()?.renderBar?.(chPct) || ''}<div class="tiny-note tabular-nums">${g.completedChapters || 0}/${g.totalChapters || 90} (${chPct}%)</div></div></article>`;
    }
    if (w.type === 'study') {
      const hrs = (score.studyMins / 60).toFixed(1);
      const tgt = (score.studyTarget / 60).toFixed(1);
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-hq-go="study" style="cursor:pointer;">${props}${editControls}<div class="stack-sm" style="align-items:center;text-align:center;"><span class="badge-pill">STUDY DIAL</span>${T()?.renderGauge?.(score.studyPct, { size: 96, centerText: `${hrs}h`, subText: `/ ${tgt}h` }) || ''}<div class="tiny-note tabular-nums">${score.studyPct}% of goal</div></div></article>`;
    }
    if (w.type === 'timetable') {
      const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || today) === today).slice(0, 4);
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">${props}${editControls}<div class="stack-sm"><div class="flex-between"><span class="widget-label-badge">SCHEDULE</span><button type="button" class="btn btn-ghost btn-sm" data-hq-go="timetable">All</button></div>${tasks.length ? tasks.map((t) => { const done = Boolean(t.completedDates?.[today]); return `<div class="glass-subcard flex-between" style="padding:0.5rem 0.68rem;"><div class="flex-center" style="min-width:0;flex:1;"><button type="button" class="tt-check-circle ${done ? 'checked' : ''}" data-ht-chk="${esc(t.id)}">${done ? FF.Icons.check : ''}</button><div style="min-width:0;"><div style="font-weight:700;font-size:0.84rem;${done ? 'text-decoration:line-through;opacity:0.55;' : ''}white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.title)}</div><div class="tiny-note tabular-nums">${esc(t.startTime || '')} – ${esc(t.endTime || '')}</div></div></div></div>`; }).join('') : `<div class="tiny-note">${esc(meta.emptyTitle)}</div>`}</div></article>`;
    }
    if (w.type === 'fitness') {
      const streak = st.fitness?.streak || 0; const done = Boolean(st.fitness?.logs?.[today]); const goal = st.analytics?.stepGoal || 8000;
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}" data-hq-go="fitness" style="cursor:pointer;">${props}${editControls}<div class="stack-sm"><span class="badge-pill">FITNESS</span><strong style="font-size:1.05rem;">${done ? 'Logged' : `${streak}d Streak`}</strong><div class="tiny-note tabular-nums">${steps.toLocaleString()}/${goal.toLocaleString()} steps</div>${T()?.renderBar?.(Math.min(100, Math.round((steps / Math.max(1, goal)) * 100))) || ''}</div></article>`;
    }
    if (w.type === 'habits') {
      const habs = (st.habits?.items || []).slice(0, 3);
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">${props}${editControls}<div class="stack-sm"><div class="flex-between"><span class="badge-pill">HABITS</span><span class="tiny-note tabular-nums">${score.habDone}/${score.habitsTotal}</span></div>${T()?.renderBar?.(score.habitPct) || ''}${habs.map((h) => { const ok = Boolean(h.completedDates?.[today]); return `<button type="button" class="glass-subcard flex-between" style="padding:0.38rem 0.52rem;cursor:pointer;font-size:0.74rem;text-align:left;" data-hh-chk="${esc(h.id)}"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${ok ? 'text-decoration:line-through;opacity:0.6;' : ''}">${esc(h.name)}</span><span style="color:var(--accent-primary);font-weight:800;">${ok ? '✓' : '○'}</span></button>`; }).join('')}</div></article>`;
    }
    if (w.type === 'screentime') {
      const scrMins = Number(st.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0);
      const shieldOn = Boolean(st.study?.distraction?.appBlockingEnabled || st.study?.distraction?.websiteBlockingEnabled);
      return `<article class="bento-card ${spanCls}" data-w-id="${esc(w.id)}">${props}${editControls}<div class="stack-sm"><div class="flex-between"><span class="widget-label-badge">SHIELD</span><span class="badge-pill ${shieldOn ? 'badge-sage' : ''}">${shieldOn ? 'ARMED' : 'STANDBY'}</span></div><div class="flex-between"><strong style="font-family:var(--font-mono);font-size:1.25rem;">${Math.floor(scrMins / 60)}h ${scrMins % 60}m</strong><button type="button" class="btn btn-ghost btn-sm" data-hq-go="study">Rules</button></div>${T()?.renderBar?.(Math.min(100, Math.round((scrMins / 240) * 100))) || ''}</div></article>`;
    }
    return '';
  }

  function renderHome() {
    const root = document.getElementById('view-home');
    if (!root) return;
    const st = S().getState(); const today = todayStr(); const score = computeDailyScore(today);
    const meta = T()?.getMeta?.() || {}; const theme = T()?.getTheme?.() || {};
    const ready = computeReadiness(today); const boss = getBossProgress();
    const steps = Number(st.analytics?.stepsByDate?.[today] || 0);
    const rank = T()?.getRankInfo?.(st.gamification?.xp || 0) || { level: 1, title: 'Starter' };
    const widgets = st.homeLayout?.widgets || [];
    const visibleWidgets = widgets.filter((w) => w.visible !== false);
    const hiddenWidgets = widgets.filter((w) => w.visible === false);

    root.innerHTML = `
      <div class="home-edit-bar">
        <span class="tiny-note">${esc(meta.sub || 'COMMAND')}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="home-edit-toggle">${editHomeMode ? 'Done' : 'Customize'}</button>
      </div>
      ${editHomeMode && hiddenWidgets.length ? `<div class="glass-card card-pad stack-sm" style="margin-bottom:0.75rem;"><div class="form-label">Hidden Widgets</div><div class="chip-group">${hiddenWidgets.map((hw) => `<button type="button" class="chip-btn" data-w-show="${esc(hw.id)}">+ ${esc(hw.title)}</button>`).join('')}</div></div>` : ''}
      <div class="home-bento-grid">${visibleWidgets.map((w) => renderWidgetHtml(w, { st, today, score, meta, theme, ready, boss, steps, rank })).join('')}</div>`;

    root.querySelector('#home-edit-toggle').onclick = () => { editHomeMode = !editHomeMode; renderHome(); };
    root.querySelector('#home-launch-focus')?.addEventListener('click', () => {
      if (st.study?.timer?.status === 'running') enterZen();
      else T()?.playLaunchSequence?.(() => { FF.Study?.startTimer?.(); enterZen(); });
    });
    root.querySelector('#home-quick-task')?.addEventListener('click', () => FF.Timetable?.openTaskModal?.(null, today));
    root.querySelector('#home-boss-btn')?.addEventListener('click', openBossBattleModal);
    root.querySelector('#home-brain-dump-btn')?.addEventListener('click', openBrainDumpModal);
    root.querySelector('[data-home-sleep]')?.addEventListener('click', (e) => { if (!editHomeMode && !e.target.closest('button')) openSleepModal(); });
    root.querySelector('[data-home-exam]')?.addEventListener('click', (e) => { if (!editHomeMode && !e.target.closest('button')) openExamGoalModal(); });

    root.querySelectorAll('[data-hq-go]').forEach((el) => { el.onclick = (e) => { if (!editHomeMode) { e.stopPropagation(); FF.Navigation.goTo(el.dataset.hqGo); } }; });
    root.querySelectorAll('[data-ht-chk]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); FF.Timetable?.toggleTaskComplete?.(b.dataset.htChk, today); syncNativeWidgets(); renderHome(); }; });
    root.querySelectorAll('[data-hh-chk]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); FF.Habits?.toggleHabit?.(b.dataset.hhChk, today); syncNativeWidgets(); renderHome(); }; });

    root.querySelectorAll('[data-w-up]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); S().updateState((s) => { const a = s.homeLayout.widgets; const i = a.findIndex((x) => x.id === b.dataset.wUp); if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; }); renderHome(); }; });
    root.querySelectorAll('[data-w-sz]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); S().updateState((s) => { const h = s.homeLayout.widgets.find((x) => x.id === b.dataset.wSz); if (h) h.size = h.size === 'full' ? 'small' : 'full'; }); renderHome(); }; });
    root.querySelectorAll('[data-w-hide]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); S().updateState((s) => { const h = s.homeLayout.widgets.find((x) => x.id === b.dataset.wHide); if (h) h.visible = false; }); renderHome(); }; });
    root.querySelectorAll('[data-w-show]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); S().updateState((s) => { const h = s.homeLayout.widgets.find((x) => x.id === b.dataset.wShow); if (h) h.visible = true; }); renderHome(); }; });
    syncHeaderPersona();
  }

  function fmtMMSS(sec) { const s = Math.max(0, Math.floor(sec || 0)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

  function renderLiveFocusPill() {
    const pill = document.getElementById('floating-mini-timer');
    if (!pill) return;
    const t = S().getState().study?.timer;
    const meta = T()?.getMeta?.() || {};
    if (!t || t.status === 'idle') { pill.classList.add('hidden'); clearInterval(miniTimerIv); miniTimerIv = null; return; }
    pill.classList.remove('hidden');
    document.getElementById('mini-timer-clock').textContent = fmtMMSS(t.remainingSeconds);
    document.getElementById('mini-timer-label').textContent = t.phase === 'study' ? (meta.focus || 'FOCUS') : (meta.rest || 'BREAK');
    const tog = document.getElementById('mini-timer-toggle');
    tog.textContent = t.status === 'running' ? 'Pause' : 'Resume';
    tog.onclick = () => (S().getState().study.timer.status === 'running' ? FF.Study?.pauseTimer?.() : FF.Study?.startTimer?.());
    document.getElementById('mini-timer-zen').onclick = enterZen;

    if (!miniTimerIv) {
      miniTimerIv = setInterval(() => {
        const cur = S().getState().study?.timer;
        if (!cur || cur.status === 'idle') { pill.classList.add('hidden'); clearInterval(miniTimerIv); miniTimerIv = null; return; }
        const rem = cur.status === 'running' && cur.endTimestamp ? Math.max(0, Math.ceil((cur.endTimestamp - Date.now()) / 1000)) : cur.remainingSeconds;
        const f = fmtMMSS(rem);
        const c1 = document.getElementById('mini-timer-clock'); if (c1) c1.textContent = f;
        const zSlot = document.getElementById('zen-gauge-slot');
        const zenEl = document.getElementById('zen-curtain');
        if (zSlot && zenEl && !zenEl.classList.contains('hidden')) {
          const total = Math.max(60, (cur.phase === 'break' ? S().getState().study.breakDurationMinutes : S().getState().study.studyDurationMinutes) * 60);
          zSlot.innerHTML = T()?.renderGauge?.(Math.min(100, ((total - rem) / total) * 100), { size: 220, centerText: f, subText: cur.phase === 'study' ? meta.focus : meta.rest }) || `<div class="zen-time-display tabular-nums">${f}</div>`;
        }
      }, 1000);
    }
  }

  function enterZen() {
    const zen = document.getElementById('zen-curtain'); if (!zen) return;
    const st = S().getState(); const meta = T()?.getMeta?.() || {}; const th = T()?.getTheme?.() || {};
    const bg = document.getElementById('zen-bg-photo'); if (bg) bg.style.backgroundImage = (th.zen || th.wallpaper) ? `url("${th.zen || th.wallpaper}")` : '';
    document.getElementById('zen-theme-badge').textContent = `${meta.toast || 'NEXORA'} • ZEN`;
    const tog = document.getElementById('zen-toggle-btn');
    tog.textContent = st.study.timer.status === 'running' ? 'Pause' : 'Start';
    tog.onclick = () => { if (S().getState().study.timer.status === 'running') FF.Study?.pauseTimer?.(); else FF.Study?.startTimer?.(); tog.textContent = S().getState().study.timer.status === 'running' ? 'Pause' : 'Start'; };
    document.getElementById('zen-finish-btn').onclick = () => { exitZen(); FF.Study?.resetTimer?.(); U().showToast('Session finished'); };
    document.getElementById('zen-exit-btn').onclick = exitZen;
    zen.classList.remove('hidden'); renderLiveFocusPill();
  }

  function exitZen() { document.getElementById('zen-curtain')?.classList.add('hidden'); }

  function updatePinDots() { document.querySelectorAll('#pin-dots span').forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length)); }

  function openPinOverlay({ mode, badge = 'NEXORA LOCK', title = 'Enter Passcode', sub = 'Enter 4 digits', onSuccess = null, onCancel = null }) {
    const ov = document.getElementById('pin-lock-overlay'); if (!ov) return;
    pinMode = mode; pinBuffer = ''; pinOnSuccess = onSuccess; pinOnCancel = onCancel;
    document.getElementById('pin-lock-badge').textContent = badge;
    document.getElementById('pin-lock-title').textContent = title;
    document.getElementById('pin-lock-sub').textContent = sub;
    updatePinDots(); ov.classList.remove('hidden');
  }

  function cancelPinOverlay() {
    if (pinMode === 'applock') return;
    document.getElementById('pin-lock-overlay')?.classList.add('hidden');
    pinBuffer = ''; pinMode = null;
    if (typeof pinOnCancel === 'function') pinOnCancel();
  }

  function handlePinSubmit() {
    const h = U().hashPin(pinBuffer); const st = S().getState(); const ov = document.getElementById('pin-lock-overlay');
    if (pinMode === 'applock') {
      if (h === st.settings.appLockHash) { ov.classList.add('hidden'); pinBuffer = ''; pinMode = null; pinOnSuccess?.(); }
      else { pinBuffer = ''; updatePinDots(); U().haptic?.(30); document.getElementById('pin-lock-sub').textContent = 'Incorrect PIN'; }
      return;
    }
    if (pinMode === 'stealth_setup') { pinDraftHash = h; pinMode = 'stealth_confirm'; pinBuffer = ''; updatePinDots(); document.getElementById('pin-lock-title').textContent = 'Confirm PIN'; return; }
    if (pinMode === 'stealth_confirm') {
      if (h === pinDraftHash) { S().updateState((s) => { s.stealth.pinHash = h; }, true); ov.classList.add('hidden'); pinBuffer = ''; pinMode = null; stealthUnlocked = true; pinOnSuccess?.(); }
      else { pinBuffer = ''; pinMode = 'stealth_setup'; updatePinDots(); document.getElementById('pin-lock-sub').textContent = 'Mismatch — try again'; }
      return;
    }
    if (pinMode === 'stealth_unlock') {
      if (h === st.stealth?.pinHash) { ov.classList.add('hidden'); pinBuffer = ''; pinMode = null; stealthUnlocked = true; pinOnSuccess?.(); }
      else { pinBuffer = ''; updatePinDots(); U().haptic?.(30); document.getElementById('pin-lock-sub').textContent = 'Incorrect PIN'; }
    }
  }

  function setupPinKeypad() {
    document.querySelectorAll('[data-pin-key]').forEach((b) => { b.onclick = () => { if (pinBuffer.length >= 4) return; pinBuffer += b.dataset.pinKey; updatePinDots(); if (pinBuffer.length === 4) setTimeout(handlePinSubmit, 80); }; });
    document.getElementById('pin-back-btn')?.addEventListener('click', () => { pinBuffer = pinBuffer.slice(0, -1); updatePinDots(); });
    document.getElementById('pin-cancel-btn')?.addEventListener('click', cancelPinOverlay);
  }

  async function openPrivateVaultModal() {
    const draw = async () => {
      const st = S().getState(); const notes = st.stealth?.vaultNotes || []; const keys = await M()?.listStealthKeys?.() || [];
      const photos = []; for (const k of keys) { const d = await M().getStealthImage(k); if (d) photos.push({ key: k, data: d }); }
      U().openModal({
        title: 'Private Vault',
        bodyHtml: `
          <div class="flex-between"><span class="badge-pill badge-sage">Unlocked</span><button type="button" class="btn btn-danger btn-sm" id="pv-lock">Lock</button></div>
          <form id="pv-note-form" class="stack-sm"><textarea id="pv-note-inp" class="input-field" placeholder="Private note..." required></textarea><button type="submit" class="btn btn-primary btn-sm">+ Save Note</button></form>
          <div class="stack-sm">${notes.map((n) => `<div class="glass-subcard flex-between"><span style="font-size:0.84rem;">${esc(n.text)}</span><button type="button" class="icon-btn" style="min-width:26px;height:26px;" data-pv-ndel="${esc(n.id)}">${FF.Icons.close}</button></div>`).join('')}</div>
          <div class="glass-subcard stack-sm"><div class="flex-between"><strong style="font-size:0.84rem;">Photos (${photos.length})</strong><label class="btn btn-ghost btn-sm" style="cursor:pointer;" for="pv-photo-inp">+ Photo</label><input type="file" id="pv-photo-inp" accept="image/*" class="hidden"></div><div class="grid-2">${photos.map((p) => `<div style="position:relative;border-radius:10px;overflow:hidden;"><img src="${p.data}" alt="" style="width:100%;height:110px;object-fit:cover;display:block;"><button type="button" class="btn btn-danger btn-sm" style="position:absolute;top:4px;right:4px;padding:0.1rem 0.38rem;min-height:22px;" data-pv-pdel="${esc(p.key)}">×</button></div>`).join('')}</div></div>`,
        onOpen: (body) => {
          body.querySelector('#pv-lock').onclick = () => { stealthUnlocked = false; U().closeModal(); if (FF.Navigation.getCurrentView() === 'styleStudio') FF.StyleStudio?.render?.(); };
          body.querySelector('#pv-note-form').onsubmit = (e) => { e.preventDefault(); const t = body.querySelector('#pv-note-inp').value.trim(); if (!t) return; S().updateState((s) => { s.stealth.vaultNotes.unshift({ id: U().uid('vn'), text: t, createdAt: Date.now() }); }, true); draw(); };
          body.querySelectorAll('[data-pv-ndel]').forEach((b) => { b.onclick = () => { S().updateState((s) => { s.stealth.vaultNotes = s.stealth.vaultNotes.filter((x) => x.id !== b.dataset.pvNdel); }, true); draw(); }; });
          body.querySelector('#pv-photo-inp').onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { await M().saveStealthImage(U().uid('sp'), r.result); draw(); }; r.readAsDataURL(f); };
          body.querySelectorAll('[data-pv-pdel]').forEach((b) => { b.onclick = async () => { await M().deleteStealthImage(b.dataset.pvPdel); draw(); }; });
        }
      });
    };
    draw();
  }

  function openStealthVaultFlow() {
    if (stealthUnlocked) { openPrivateVaultModal(); return; }
    const hasPin = Boolean(S().getState().stealth?.pinHash);
    openPinOverlay({
      mode: hasPin ? 'stealth_unlock' : 'stealth_setup',
      badge: 'VAULT', title: hasPin ? 'Enter PIN' : 'Create PIN', sub: '4-digit passcode',
      onSuccess: () => { openPrivateVaultModal(); if (FF.Navigation.getCurrentView() === 'styleStudio') FF.StyleStudio?.render?.(); }
    });
  }

  function setupStealthGestures() {
    const header = document.getElementById('app-header'); if (!header) return;
    let sx = 0, sy = 0, st = 0, swipes = [], lastSwipe = 0, taps = [];
    const ignored = (el) => Boolean(el?.closest?.('button, input, textarea, select, a, #header-profile-btn'));
    header.addEventListener('touchstart', (e) => { if (e.touches.length !== 1 || ignored(e.target)) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
    header.addEventListener('touchend', (e) => {
      if (!st || ignored(e.target)) return;
      const t = e.changedTouches[0]; const now = Date.now(); const dt = now - st; const dx = Math.abs(t.clientX - sx); const dy = Math.abs(t.clientY - sy); st = 0;
      if (dx >= 32 && dx > dy * 1.15 && dt < 1200) {
        swipes = swipes.filter((ts) => now - ts <= 8000); swipes.push(now); lastSwipe = now; taps = [];
        if (swipes.length >= 5) { swipes = []; lastSwipe = 0; U().haptic?.(14); openStealthVaultFlow(); }
        return;
      }
      if (dx < 16 && dy < 16 && dt < 450 && lastSwipe && now - lastSwipe <= 4000) {
        const prev = taps[taps.length - 1] || 0; if (!prev || now - prev >= 90) taps.push(now);
        if (taps.length >= 2) { lastSwipe = 0; taps = []; swipes = []; stealthUnlocked = false; U().closeModal(); if (FF.Navigation.getCurrentView() === 'styleStudio') FF.StyleStudio?.render?.(); }
      }
    }, { passive: true });
  }

  function syncNativeWidgets() {
    if (!FF.Native?.isNativeAndroid?.()) return;
    try {
      const st = S().getState(); const today = todayStr(); const score = computeDailyScore(today);
      const tasks = (st.timetable?.tasks || []).filter((t) => (t.date || today) === today && !t.completedDates?.[today]);
      const next = tasks[0];
      const weekHabitDots = []; const weekStudyPct = []; let fitMins7d = 0;
      for (let i = 6; i >= 0; i--) {
        const d = U().addDays(today, -i);
        const hItems = st.habits?.items || []; const hOk = hItems.filter((h) => h.completedDates?.[d]).length;
        weekHabitDots.push(hItems.length ? Math.round((hOk / hItems.length) * 100) : 0);
        const sm = (st.study?.sessions || []).filter((s) => s.date === d).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
        weekStudyPct.push(Math.min(100, Math.round((sm / Math.max(1, score.studyTarget)) * 100)));
        fitMins7d += Number(st.fitness?.logs?.[d]?.durationMins || 0);
      }
      const concept = st.settings?.conceptTheme || 'none'; const th = T()?.getTheme?.(concept) || {};
      FF.Native.updateWidgetStats({
        score: String(score.total),
        studyLabel: `${(score.studyMins / 60).toFixed(1)}h / ${(score.studyTarget / 60).toFixed(1)}h`,
        studyMins: score.studyMins, studyTargetMins: score.studyTarget,
        nextTaskTitle: next ? next.title : 'All tasks complete', nextTaskTime: next ? (next.startTime || '') : '',
        topTasksJson: JSON.stringify(tasks.slice(0, 3).map((t) => ({ title: t.title || '', time: t.startTime || '' }))),
        habitPct: score.habitPct, habitLabel: `${score.habDone}/${score.habitsTotal}`,
        weekHabitDotsJson: JSON.stringify(weekHabitDots), weekStudyPctJson: JSON.stringify(weekStudyPct),
        screenMins: Number(st.analytics?.screenTime?.sessionMinutesByDate?.[today] || 0),
        fitnessLabel: score.fitActive ? 'Done' : `${st.fitness?.streak || 0}d`, fitnessMins7d,
        themeWidgets: st.settings?.themeWidgets !== false,
        glassAlpha: Number.isFinite(Number(st.settings?.widgetGlassAlpha)) ? Number(st.settings.widgetGlassAlpha) : 12,
        themeAccent: th.dot || '#C8B48E', themeSecondary: th.sec || '#4D9E81', themeBg: th.bg || '#08090C', themeConcept: concept
      });
    } catch (_) {}
  }

  async function bootApp() {
    try {
      hideAllBlockingOverlays();
      setupExternalFilePickerGuard();
      setupPinKeypad();
      document.getElementById('modal-close-btn')?.addEventListener('click', () => U().closeModal());
      document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') U().closeModal(); });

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

      if (FF.Native?.isNativeAndroid?.()) {
        FF.Native.getDailySteps?.().then((res) => { if (res?.steps >= 0) { S().updateState((s) => { s.analytics.stepsByDate[todayStr()] = res.steps; }, true); syncNativeWidgets(); } });
        FF.Native.consumePendingLaunchAction?.().then((launch) => {
          if (launch?.taskId) FF.Timetable?.toggleTaskComplete?.(launch.taskId, todayStr());
          if (launch?.action) FF.Native.handleNativeAction(launch.action);
        });
      }
      syncNativeWidgets();

      if (st.settings?.appLockEnabled && st.settings?.userManuallyEnabledLock && st.settings?.appLockHash) {
        openPinOverlay({ mode: 'applock', badge: 'LOCK', title: 'App Locked', sub: 'Enter 4-digit PIN' });
      }
      bootComplete = true;
    } catch (err) {
      S()?.logError?.('bootApp', err);
      showBootError(err);
    }
  }

  window.addEventListener('nexora:data-updated', () => { syncHeaderPersona(); syncNativeWidgets(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootApp);
  else bootApp();

  FF.App = {
    renderHome, renderHeader, syncHeaderPersona, applyAllAppearance, computeDailyScore,
    computeReadiness, getBossProgress, offlineExamEstimate, lookupExamDateAI,
    openBrainDumpModal, openSleepModal, openExamGoalModal, openBossBattleModal,
    renderLiveFocusPill, enterZen, exitZen, openPinOverlay, cancelPinOverlay,
    openStealthVaultFlow, isStealthUnlocked: () => stealthUnlocked,
    isPickingExternalFile: () => isPickingExternalFile, markPickingExternalFile, syncNativeWidgets
  };
})();
