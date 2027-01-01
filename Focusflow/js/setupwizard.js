/**
 * Focusflow/js/setupwizard.js — Nexora V13.1 5-Step Visual Setup Wizard
 * • Auto-launches when !st.setupCompleted (or from Settings → 01 Command & Identity)
 * • Top progress bar, GSAP transitions, Skip to Dashboard
 * • 1. Call-Sign & Identity  2. Primary Mission  3. World Calibration  4. Daily Energy  5. Style Baseline
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});

  const MISSIONS = [
    { id: 'jee', name: 'JEE', goal: 'JEE 2028', days: 365, focusMins: 480, chapters: ['Rotational Mechanics', 'Electrostatics', 'Chemical Bonding', 'Calculus — Integration'] },
    { id: 'neet', name: 'NEET', goal: 'NEET UG', days: 300, focusMins: 480, chapters: ['Human Physiology', 'Genetics & Evolution', 'Organic Chemistry', 'Optics'] },
    { id: 'gate', name: 'GATE / Academics', goal: 'GATE CS', days: 240, focusMins: 360, chapters: ['Algorithms & Complexity', 'Operating Systems', 'Computer Networks', 'Linear Algebra'] },
    { id: 'career', name: 'Career / Coding', goal: 'Staff / FAANG Prep', days: 120, focusMins: 240, chapters: ['Dynamic Programming', 'Distributed Systems', 'Concurrency', 'API Architecture'] },
    { id: 'glowup', name: 'Glow-Up & Style', goal: 'Peak Aesthetics & Fitness', days: 90, focusMins: 240, chapters: ['Capsule Wardrobe Audit', 'Hypertrophy Block', 'Sleep Optimization'] }
  ];

  const SKIN_DEPTHS = [
    { id: 'Fair', hex: '#F3D4C0' },
    { id: 'Light-Medium', hex: '#DFB695' },
    { id: 'Wheatish', hex: '#C6926B' },
    { id: 'Olive-Tan', hex: '#A97652' },
    { id: 'Deep', hex: '#6E4632' }
  ];

  let currentStep = 1;
  let draft = {};

  function calcSleepHours(bed, wake) {
    const [bh, bm] = String(bed || '23:00').split(':').map(Number);
    const [wh, wm] = String(wake || '07:00').split(':').map(Number);
    let diff = (wh * 60 + wm) - (bh * 60 + bm);
    if (diff <= 0) diff += 24 * 60;
    return Number((diff / 60).toFixed(1));
  }

  function renderStep() {
    const container = document.getElementById('nx-wizard-body');
    const prog = document.getElementById('nx-wizard-progress');
    if (!container) return;
    if (prog) prog.style.width = `${(currentStep / 5) * 100}%`;

    const themes = window.NexoraThemes?.getCatalog?.() || [{ id: 'none', name: 'Palette Pure', dot: '#C8B48E', bg: '#08090C' }];
    let html = '';

    if (currentStep === 1) {
      const initial = (draft.name || 'N').trim().charAt(0).toUpperCase() || 'N';
      html = `
        <div class="nx-wiz-step">
          <div class="nx-wiz-preview glass-card">
            <span class="avatar-circle" id="wiz-prev-avatar">${FF.Utils.escapeHtml(initial)}</span>
            <div>
              <div class="tiny-note" id="wiz-prev-alias">${FF.Utils.escapeHtml(draft.appAlias || 'NEXORA')}</div>
              <strong id="wiz-prev-name">Command ready, ${FF.Utils.escapeHtml(draft.name || 'Friend')}</strong>
            </div>
          </div>
          <label class="field-label">Call-Sign / Name
            <input type="text" id="wiz-name" class="input-field" value="${FF.Utils.escapeHtml(draft.name)}" placeholder="e.g. Arnav" />
          </label>
          <label class="field-label">App Wordmark
            <input type="text" id="wiz-alias" class="input-field" value="${FF.Utils.escapeHtml(draft.appAlias)}" placeholder="NEXORA" />
          </label>
        </div>`;
    } else if (currentStep === 2) {
      html = `
        <div class="nx-wiz-step">
          <p class="tiny-note">Select your Primary Mission — auto-calibrates target date, focus quota, and starter syllabus.</p>
          <div class="nx-wiz-grid">
            ${MISSIONS.map((m) => `
              <button type="button" class="nx-wiz-card glass-card ${draft.missionId === m.id ? 'active' : ''}" data-wiz-mission="${m.id}">
                <strong>${m.name}</strong>
                <span class="tiny-note">${m.goal} • ${(m.focusMins / 60).toFixed(0)}h/day</span>
              </button>
            `).join('')}
          </div>
        </div>`;
    } else if (currentStep === 3) {
      html = `
        <div class="nx-wiz-step">
          <p class="tiny-note">Calibrate your World & Glass Clarity.</p>
          <div class="nx-wiz-carousel">
            ${themes.map((t) => `
              <button type="button" class="nx-wiz-world ${draft.conceptTheme === t.id ? 'active' : ''}" data-wiz-world="${t.id}" style="border-color:${draft.conceptTheme === t.id ? t.dot : 'var(--glass-border)'};background:${t.bg};">
                <span class="nx-world-dot" style="background:${t.dot};"></span>
                <span class="nx-world-title">${FF.Utils.escapeHtml(t.name)}</span>
              </button>
            `).join('')}
          </div>
          <label class="field-label" style="margin-top:0.8rem;">Glass & Video Clarity (<span id="wiz-clarity-val">${Math.round((draft.videoOpacity ?? 0.9) * 100)}%</span>)
            <input type="range" id="wiz-clarity" min="25" max="100" value="${Math.round((draft.videoOpacity ?? 0.9) * 100)}" />
          </label>
        </div>`;
    } else if (currentStep === 4) {
      const sleepHrs = calcSleepHours(draft.bedtime, draft.wakeTime);
      html = `
        <div class="nx-wiz-step">
          <div class="field-label">Daily Focus Target</div>
          <div class="chip-row">
            ${[4, 6, 8, 10].map((h) => `<button type="button" class="chip ${draft.focusHours === h ? 'active' : ''}" data-wiz-focus="${h}">${h}h</button>`).join('')}
          </div>
          <div class="field-label" style="margin-top:0.75rem;">Workout Split</div>
          <div class="chip-row">
            ${['Push / Pull / Legs', 'Upper / Lower', 'Full Body'].map((sp) => `<button type="button" class="chip ${draft.workoutSplit === sp ? 'active' : ''}" data-wiz-split="${sp}">${sp}</button>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;margin-top:0.75rem;">
            <label class="field-label">Bedtime
              <input type="time" id="wiz-bed" class="input-field" value="${draft.bedtime}" />
            </label>
            <label class="field-label">Wake Time
              <input type="time" id="wiz-wake" class="input-field" value="${draft.wakeTime}" />
            </label>
          </div>
          <div class="tiny-note" id="wiz-sleep-auto" style="margin-top:0.4rem;">Auto Sleep Target: <strong>${sleepHrs}h</strong></div>
        </div>`;
    } else if (currentStep === 5) {
      html = `
        <div class="nx-wiz-step">
          <div class="field-label">Skin Depth</div>
          <div class="chip-row">
            ${SKIN_DEPTHS.map((d) => `
              <button type="button" class="chip ${draft.depth === d.id ? 'active' : ''}" data-wiz-depth="${d.id}">
                <span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${d.hex};margin-right:5px;vertical-align:middle;"></span>${d.id}
              </button>
            `).join('')}
          </div>
          <div class="field-label" style="margin-top:0.75rem;">Undertone</div>
          <div class="chip-row">
            ${['Warm', 'Cool', 'Neutral', 'Olive'].map((u) => `<button type="button" class="chip ${draft.undertone === u ? 'active' : ''}" data-wiz-undertone="${u}">${u}</button>`).join('')}
          </div>
          <div class="field-label" style="margin-top:0.75rem;">Build Silhouette</div>
          <div class="chip-row">
            ${['Lean', 'Athletic', 'Broad', 'Structured'].map((b) => `<button type="button" class="chip ${draft.build === b ? 'active' : ''}" data-wiz-build="${b}">${b}</button>`).join('')}
          </div>
        </div>`;
    }

    container.innerHTML = html;
    if (window.gsap) {
      try { window.gsap.fromTo(container.firstElementChild, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.28, ease: 'power2.out' }); } catch (_) {}
    }
    bindStepEvents();
  }

  function bindStepEvents() {
    document.getElementById('wiz-name')?.addEventListener('input', (e) => {
      draft.name = e.target.value;
      const av = document.getElementById('wiz-prev-avatar');
      const nm = document.getElementById('wiz-prev-name');
      if (av) av.textContent = (draft.name || 'N').trim().charAt(0).toUpperCase() || 'N';
      if (nm) nm.textContent = `Command ready, ${draft.name || 'Friend'}`;
    });
    document.getElementById('wiz-alias')?.addEventListener('input', (e) => {
      draft.appAlias = e.target.value.toUpperCase();
      const al = document.getElementById('wiz-prev-alias');
      if (al) al.textContent = draft.appAlias || 'NEXORA';
    });

    document.querySelectorAll('[data-wiz-mission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.missionId = btn.getAttribute('data-wiz-mission');
        const m = MISSIONS.find((x) => x.id === draft.missionId);
        if (m) draft.focusHours = Math.round(m.focusMins / 60);
        renderStep();
      });
    });

    document.querySelectorAll('[data-wiz-world]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.conceptTheme = btn.getAttribute('data-wiz-world');
        window.NexoraThemes?.applyConcept?.(draft.conceptTheme);
        renderStep();
      });
    });

    document.getElementById('wiz-clarity')?.addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      draft.videoOpacity = val;
      document.documentElement.style.setProperty('--video-opacity', val.toFixed(2));
      const lbl = document.getElementById('wiz-clarity-val');
      if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
    });

    document.querySelectorAll('[data-wiz-focus]').forEach((btn) => {
      btn.addEventListener('click', () => { draft.focusHours = Number(btn.getAttribute('data-wiz-focus')); renderStep(); });
    });
    document.querySelectorAll('[data-wiz-split]').forEach((btn) => {
      btn.addEventListener('click', () => { draft.workoutSplit = btn.getAttribute('data-wiz-split'); renderStep(); });
    });
    const syncSleep = () => {
      draft.bedtime = document.getElementById('wiz-bed')?.value || draft.bedtime;
      draft.wakeTime = document.getElementById('wiz-wake')?.value || draft.wakeTime;
      const el = document.getElementById('wiz-sleep-auto');
      if (el) el.innerHTML = `Auto Sleep Target: <strong>${calcSleepHours(draft.bedtime, draft.wakeTime)}h</strong>`;
    };
    document.getElementById('wiz-bed')?.addEventListener('change', syncSleep);
    document.getElementById('wiz-wake')?.addEventListener('change', syncSleep);

    document.querySelectorAll('[data-wiz-depth]').forEach((btn) => {
      btn.addEventListener('click', () => { draft.depth = btn.getAttribute('data-wiz-depth'); renderStep(); });
    });
    document.querySelectorAll('[data-wiz-undertone]').forEach((btn) => {
      btn.addEventListener('click', () => { draft.undertone = btn.getAttribute('data-wiz-undertone'); renderStep(); });
    });
    document.querySelectorAll('[data-wiz-build]').forEach((btn) => {
      btn.addEventListener('click', () => { draft.build = btn.getAttribute('data-wiz-build'); renderStep(); });
    });
  }

  function finishWizard(skipped = false) {
    const mission = MISSIONS.find((m) => m.id === draft.missionId);
    FF.Storage?.updateState?.((s) => {
      s.setupCompleted = true;
      if (!skipped) {
        s.profile.name = (draft.name || 'Friend').trim() || 'Friend';
        s.profile.appAlias = (draft.appAlias || 'NEXORA').trim() || 'NEXORA';
        s.settings.conceptTheme = draft.conceptTheme || 'none';
        s.settings.videoOpacity = draft.videoOpacity ?? 0.90;
        s.study.dailyTargetMinutes = (draft.focusHours || 6) * 60;
        s.sleep.bedtime = draft.bedtime || '23:00';
        s.sleep.wakeTime = draft.wakeTime || '07:00';
        s.sleep.targetHours = calcSleepHours(s.sleep.bedtime, s.sleep.wakeTime);
        s.styleStudio.profile.depth = draft.depth || 'Wheatish';
        s.styleStudio.profile.undertone = draft.undertone || 'Warm';
        s.styleStudio.profile.build = draft.build || 'Athletic';
        if (mission) {
          s.profile.primaryFocus = mission.name;
          s.profile.examGoal.name = mission.goal;
          s.profile.examGoal.targetDate = FF.Utils?.addDays?.(FF.Utils.todayStr(), mission.days) || s.profile.examGoal.targetDate;
          s.studyTracker = s.studyTracker || { chapters: [], tests: [] };
          if (!s.studyTracker.chapters?.length) {
            s.studyTracker.chapters = mission.chapters.map((title, i) => ({
              id: `ch_init_${i}`,
              subject: mission.name,
              title,
              status: 'pending',
              pyqsSolved: 0,
              pyqsTarget: 40,
              strengthDays: 4,
              lastRevisedAt: new Date().toISOString()
            }));
          }
        }
      }
    });
    FF.Utils?.closeModal?.();
    FF.App?.applyAllAppearance?.();
    FF.App?.renderHeader?.();
    FF.App?.renderHome?.();
    FF.Utils?.showToast?.(skipped ? 'Setup skipped — customize anytime in Settings' : 'Nexora calibrated to your mission');
  }

  function open() {
    const st = FF.Storage?.getState?.() || {};
    currentStep = 1;
    draft = {
      name: st.profile?.name || 'Friend',
      appAlias: st.profile?.appAlias || 'NEXORA',
      missionId: 'jee',
      conceptTheme: st.settings?.conceptTheme || 'none',
      videoOpacity: st.settings?.videoOpacity ?? 0.90,
      focusHours: Math.round((st.study?.dailyTargetMinutes || 360) / 60),
      workoutSplit: 'Push / Pull / Legs',
      bedtime: st.sleep?.bedtime || '23:00',
      wakeTime: st.sleep?.wakeTime || '07:00',
      depth: st.styleStudio?.profile?.depth || 'Wheatish',
      undertone: st.styleStudio?.profile?.undertone || 'Warm',
      build: st.styleStudio?.profile?.build || 'Athletic'
    };

    const html = `
      <div class="nx-wizard-shell">
        <div class="nx-wiz-progress-track"><div id="nx-wizard-progress" class="nx-wiz-progress-bar" style="width:20%;"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin:0.55rem 0 0.75rem;">
          <span class="badge accent" id="nx-wiz-step-badge">STEP 1 OF 5</span>
          <button type="button" id="nx-wiz-skip-btn" class="btn btn-ghost btn-sm">Skip to Dashboard</button>
        </div>
        <div id="nx-wizard-body"></div>
        <div style="display:flex;justify-content:space-between;gap:0.6rem;margin-top:1rem;">
          <button type="button" id="nx-wiz-prev-btn" class="btn btn-ghost btn-sm" disabled>Back</button>
          <button type="button" id="nx-wiz-next-btn" class="btn btn-primary btn-sm">Continue</button>
        </div>
      </div>`;

    FF.Utils?.openModal?.({
      title: 'Nexora Setup Wizard',
      bodyHtml: html,
      onOpen: () => {
        renderStep();

        const prevBtn = document.getElementById('nx-wiz-prev-btn');
        const nextBtn = document.getElementById('nx-wiz-next-btn');
        const badge = document.getElementById('nx-wiz-step-badge');
        const syncNav = () => {
          if (badge) badge.textContent = `STEP ${currentStep} OF 5`;
          if (prevBtn) prevBtn.disabled = currentStep <= 1;
          if (nextBtn) nextBtn.textContent = currentStep >= 5 ? 'Launch Nexora' : 'Continue';
        };

        document.getElementById('nx-wiz-skip-btn')?.addEventListener('click', () => finishWizard(true));
        prevBtn?.addEventListener('click', () => {
          if (currentStep > 1) { currentStep--; renderStep(); syncNav(); }
        });
        nextBtn?.addEventListener('click', () => {
          if (currentStep < 5) { currentStep++; renderStep(); syncNav(); }
          else finishWizard(false);
        });
      }
    });
  }

  FF.SetupWizard = { open };
})();
