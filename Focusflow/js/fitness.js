/**
 * Focusflow/js/fitness.js — Nexora V10.5 Workout Cockpit & Guided 1-Exercise Player
 * • Full-screen cockpit mode (toggles body.workout-cockpit-active to hide outer chrome)
 * • Media priority: Custom IDB photo → Custom 3D PNG pack → Offline 876-DB → CDN → Badge
 * • Balanced title, vignette-blended media frame, set-dot overlay & inline −/+ steppers
 * • Themed Rest Screen (-15s / +15s / Skip Rest) + PNG Proof Card + Radar + PRs + Steps
 */
const NexoraFitness = (function () {
  'use strict';

  const LOCAL_CATALOG = 'assets/exercises/db/exercises.json';
  const LOCAL_IMG_BASE = 'assets/exercises/db/exercises/';
  const CATALOG_CDN = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json';
  const IMG_CDN_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';
  const CATALOG_CACHE_KEY = 'nexora_exdb_catalog_v2';

  let activeHorizon = 'date';
  let activeSession = null;
  let summaryData = null;
  let elapsedIv = null;
  let restIv = null;
  let holdIv = null;
  let animIv = null;
  let frameIdx = 0;
  let catalogPromise = null;
  let catalogCache = null;
  let lastStepSyncMs = 0;

  const CORE_LIBRARY = [
    { name: 'Barbell Bench Press - Medium Grip', muscle: 'Chest', mode: 'reps', sets: 4, reps: 8, weight: 50, durationSec: 45, restSec: 90 },
    { name: 'Incline Dumbbell Press', muscle: 'Chest', mode: 'reps', sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
    { name: 'Cable Crossover', muscle: 'Chest', mode: 'reps', sets: 3, reps: 12, weight: 12, durationSec: 45, restSec: 60 },
    { name: 'Pushups', muscle: 'Chest', mode: 'reps', sets: 3, reps: 15, weight: 0, durationSec: 45, restSec: 60 },
    { name: 'One-Arm Dumbbell Row', muscle: 'Back', mode: 'reps', sets: 3, reps: 10, weight: 24, durationSec: 45, restSec: 75 },
    { name: 'Bent Over Two-Dumbbell Row', muscle: 'Back', mode: 'reps', sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
    { name: 'Barbell Deadlift', muscle: 'Back', mode: 'reps', sets: 3, reps: 5, weight: 80, durationSec: 45, restSec: 120 },
    { name: 'Pullups', muscle: 'Back', mode: 'reps', sets: 4, reps: 8, weight: 0, durationSec: 45, restSec: 90 },
    { name: 'Wide-Grip Lat Pulldown', muscle: 'Back', mode: 'reps', sets: 4, reps: 10, weight: 45, durationSec: 45, restSec: 75 },
    { name: 'Dumbbell Shoulder Press', muscle: 'Shoulders', mode: 'reps', sets: 4, reps: 10, weight: 16, durationSec: 45, restSec: 75 },
    { name: 'Side Lateral Raise', muscle: 'Shoulders', mode: 'reps', sets: 4, reps: 15, weight: 8, durationSec: 45, restSec: 60 },
    { name: 'Dumbbell Bicep Curl', muscle: 'Biceps', mode: 'reps', sets: 3, reps: 10, weight: 12, durationSec: 45, restSec: 60 },
    { name: 'Hammer Curls', muscle: 'Biceps', mode: 'reps', sets: 3, reps: 12, weight: 12, durationSec: 45, restSec: 60 },
    { name: 'Seated Palm-Up Barbell Wrist Curl', muscle: 'Forearms', mode: 'reps', sets: 3, reps: 15, weight: 10, durationSec: 45, restSec: 45 },
    { name: 'Seated Palm-Down Barbell Wrist Curl', muscle: 'Forearms', mode: 'reps', sets: 3, reps: 15, weight: 5, durationSec: 45, restSec: 45 },
    { name: 'Triceps Pushdown - Rope Attachment', muscle: 'Triceps', mode: 'reps', sets: 3, reps: 12, weight: 20, durationSec: 45, restSec: 60 },
    { name: 'Barbell Squat', muscle: 'Legs', mode: 'reps', sets: 4, reps: 8, weight: 60, durationSec: 45, restSec: 120 },
    { name: 'Romanian Deadlift', muscle: 'Legs', mode: 'reps', sets: 3, reps: 10, weight: 50, durationSec: 45, restSec: 90 },
    { name: 'Leg Press', muscle: 'Legs', mode: 'reps', sets: 3, reps: 12, weight: 100, durationSec: 45, restSec: 90 },
    { name: 'Flat Bench Lying Leg Raise', muscle: 'Abs', mode: 'reps', sets: 3, reps: 15, weight: 0, durationSec: 45, restSec: 60 },
    { name: 'Plank', muscle: 'Abs', mode: 'timer', sets: 1, reps: 1, weight: 0, durationSec: 60, restSec: 45 },
    { name: 'Crunches', muscle: 'Abs', mode: 'reps', sets: 3, reps: 20, weight: 0, durationSec: 45, restSec: 45 }
  ];

  const ALIAS = {
    db: 'dumbbell', bb: 'barbell', ohp: 'shoulder press', rdl: 'romanian deadlift',
    tri: 'triceps', tricep: 'triceps', bi: 'bicep', biceps: 'bicep',
    ab: 'abdominal', abs: 'abdominals', pushup: 'pushups', pullup: 'pullups',
    fly: 'flyes', flies: 'flyes', curl: 'curl', curls: 'curl', row: 'row'
  };

  const MUSCLE_SYN = {
    chest: ['chest', 'pectorals'], back: ['lats', 'middle back', 'lower back', 'traps'],
    shoulders: ['shoulders', 'deltoids'], biceps: ['biceps'], triceps: ['triceps'],
    forearms: ['forearms'], arms: ['biceps', 'triceps', 'forearms'],
    legs: ['quadriceps', 'hamstrings', 'glutes', 'calves'], abs: ['abdominals'],
    cardio: ['quadriceps', 'calves']
  };

  const S = () => window.FF?.Storage;
  const M = () => window.FF?.Media;
  const U = () => window.FF?.Utils;
  const T = () => window.NexoraThemes;
  const esc = (v) => (U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ''));
  const todayKeyStr = (d = new Date()) => (U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10));
  const tokens = (s) =>
    String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
      .flatMap((w) => (ALIAS[w] ? ALIAS[w].split(' ') : [w]));

  function syncCockpitChrome() {
    document.body.classList.toggle('workout-cockpit-active', Boolean(activeSession));
  }

  function inferMuscle(name) {
    const t = String(name || '').toLowerCase();
    if (/bench|chest|pec|fly|push.?up|dip|crossover/.test(t)) return 'Chest';
    if (/row|deadlift|pull.?up|lat|chin|back/.test(t)) return 'Back';
    if (/shoulder|delt|overhead|ohp|lateral|raise|face.?pull/.test(t)) return 'Shoulders';
    if (/wrist|forearm|grip/.test(t)) return 'Forearms';
    if (/bicep|hammer|preacher|curl/.test(t) && !/leg|ham/.test(t)) return 'Biceps';
    if (/tricep|skull|pushdown|extension|kickback/.test(t)) return 'Triceps';
    if (/squat|leg|lunge|calf|quad|ham|rdl|glute/.test(t)) return 'Legs';
    if (/ab|crunch|plank|core|sit.?up|leg raise/.test(t)) return 'Abs';
    if (/run|walk|cycle|cardio|hiit|jump/.test(t)) return 'Cardio';
    if (/neck/.test(t)) return 'Neck';
    return 'Chest';
  }

  async function loadCatalog() {
    if (catalogCache) return catalogCache;
    if (catalogPromise) return catalogPromise;
    catalogPromise = (async () => {
      for (const url of [LOCAL_CATALOG, CATALOG_CDN]) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          if (!Array.isArray(data)) continue;
          const slim = data
            .filter((e) => e?.name && Array.isArray(e.images) && e.images.length)
            .map((e) => ({
              id: e.id, name: e.name, pm: e.primaryMuscles || [], eq: e.equipment || '',
              imgs: e.images.slice(0, 2), local: url === LOCAL_CATALOG
            }));
          if (slim.length) {
            catalogCache = slim;
            try { await M()?.saveImage?.(CATALOG_CACHE_KEY, JSON.stringify(slim)); } catch (_) {}
            return slim;
          }
        } catch (_) {}
      }
      try {
        const cached = await M()?.getImage?.(CATALOG_CACHE_KEY);
        if (cached) { catalogCache = JSON.parse(cached); return catalogCache; }
      } catch (_) {}
      return [];
    })();
    return catalogPromise;
  }

  function findMatch(query, muscle, catalog) {
    if (!catalog?.length || !query) return null;
    const qc = String(query).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const qt = Array.from(new Set(tokens(query)));
    if (!qt.length) return null;
    const eqW = ['barbell', 'dumbbell', 'cable', 'machine', 'kettlebell', 'band', 'smith'];
    const qEq = qt.filter((t) => eqW.includes(t));
    const expM = MUSCLE_SYN[String(muscle || '').toLowerCase()] || [];

    let best = null; let bestS = 0;
    for (const it of catalog) {
      const nc = it.name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      if (nc === qc) return it;
      const iset = new Set(tokens(it.name));
      let ov = 0;
      for (const t of qt) if (iset.has(t)) ov++;
      if (!ov) continue;
      let sc = (ov / qt.length) * 65 + (ov / iset.size) * 25;
      if (qEq.length) sc += qEq.some((q) => iset.has(q) || it.eq.toLowerCase().includes(q)) ? 12 : -40;
      if (expM.length && it.pm.length) sc += it.pm.some((m) => expM.includes(m.toLowerCase())) ? 12 : -22;
      if (sc > bestS) { bestS = sc; best = it; }
    }
    return bestS >= 56 ? best : null;
  }

  function startFrameLoop() {
    if (animIv) clearInterval(animIv);
    animIv = setInterval(() => {
      if (document.hidden) return;
      frameIdx = frameIdx === 0 ? 1 : 0;
      document.querySelectorAll('img[data-f0][data-f1]').forEach((img) => {
        const next = frameIdx === 0 ? img.dataset.f0 : img.dataset.f1;
        if (next && img.getAttribute('src') !== next) img.setAttribute('src', next);
      });
    }, 900);
  }

  async function resolveVisualForElement(el, name, muscle, customKey, withVignette = false) {
    if (!el) return;
    const badge = esc((muscle || inferMuscle(name)).slice(0, 2).toUpperCase());
    const vig = withVignette ? '<div class="wf-media-vignette"></div>' : '';

    if (customKey) {
      try {
        const u = await M()?.getImage?.(customKey);
        if (u) { el.innerHTML = `<img src="${u}" alt="${esc(name)}"/>${vig}`; return; }
      } catch (_) {}
    }

    const slug = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const c0 = `assets/exercises/${slug}-0.png`;
    const c1 = `assets/exercises/${slug}-1.png`;

    const tryCatalog = async () => {
      const cat = await loadCatalog();
      const match = findMatch(name, muscle || inferMuscle(name), cat);
      if (match?.imgs?.length) {
        const base = match.local ? LOCAL_IMG_BASE : IMG_CDN_BASE;
        const f0 = base + match.imgs[0];
        const f1 = match.imgs[1] ? base + match.imgs[1] : f0;
        const probe = new Image();
        probe.onload = () => { el.innerHTML = `<img src="${f0}" data-f0="${f0}" data-f1="${f1}" alt="${esc(name)}"/>${vig}`; };
        probe.onerror = () => {
          if (match.local) {
            const cf0 = IMG_CDN_BASE + match.imgs[0];
            const cf1 = match.imgs[1] ? IMG_CDN_BASE + match.imgs[1] : cf0;
            const p2 = new Image();
            p2.onload = () => { el.innerHTML = `<img src="${cf0}" data-f0="${cf0}" data-f1="${cf1}" alt="${esc(name)}"/>${vig}`; };
            p2.onerror = () => { el.textContent = badge; };
            p2.src = cf0;
          } else { el.textContent = badge; }
        };
        probe.src = f0;
      } else { el.textContent = badge; }
    };

    const probe3d = new Image();
    probe3d.onload = () => {
      const p1 = new Image();
      p1.onload = () => { el.innerHTML = `<img src="${c0}" data-f0="${c0}" data-f1="${c1}" alt="${esc(name)}"/>${vig}`; };
      p1.onerror = () => { el.innerHTML = `<img src="${c0}" alt="${esc(name)}"/>${vig}`; };
      p1.src = c1;
    };
    probe3d.onerror = tryCatalog;
    probe3d.src = c0;
  }

  function hydrateThumbnails() {
    startFrameLoop();
    document.querySelectorAll('.ex-thumb-circle[data-ex-name]').forEach((node) => {
      node.onclick = (e) => { e.stopPropagation(); openExerciseDetailModal(node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom); };
      resolveVisualForElement(node, node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom, false);
    });
  }

  function openExerciseDetailModal(name, muscle, customKey) {
    const m = muscle || inferMuscle(name);
    U()?.openModal?.({
      title: name,
      bodyHtml: `<div style="display:flex;flex-direction:column;align-items:center;gap:0.8rem;text-align:center;"><div id="nx-ex-big" class="wf-media-frame" style="max-width:230px;">${esc(m.slice(0, 2).toUpperCase())}</div><span class="workout-tag-pill">Target: ${esc(m)}</span><p class="muted-text" style="font-size:0.82rem;">Controlled lowering phase, full range, steady breathing.</p></div>`,
      onOpen: (b) => resolveVisualForElement(b.querySelector('#nx-ex-big'), name, m, customKey, true)
    });
  }

  function thumbHtml(ex) {
    const m = ex.muscle || inferMuscle(ex.name);
    return `<div class="ex-thumb-circle" data-ex-name="${esc(ex.name)}" data-ex-muscle="${esc(m)}" ${ex.customImgKey ? `data-ex-custom="${esc(ex.customImgKey)}"` : ''}>${esc(m.slice(0, 2).toUpperCase())}</div>`;
  }

  async function syncHardwareSteps() {
    const now = Date.now();
    if (now - lastStepSyncMs < 30000) return;
    lastStepSyncMs = now;
    if (!window.FF?.Native?.isNativeAndroid?.()) return;
    try {
      const r = await window.FF.Native.getDailySteps();
      if (typeof r?.steps === 'number' && r.steps >= 0) {
        S().updateState((st) => { st.analytics.stepsByDate[todayKeyStr()] = r.steps; }, true);
        const el = document.getElementById('fit-step-readout');
        if (el) el.textContent = `${r.steps.toLocaleString()}/${(S().getState().analytics?.stepGoal || 8000).toLocaleString()}`;
      }
    } catch (_) {}
  }

  async function openAiRepCounter() {
    let stream = null; let running = true; let reps = 0; let down = false;
    const cleanup = () => {
      if (!running) return;
      running = false;
      try { stream?.getTracks?.().forEach((t) => t.stop()); } catch (_) {}
      stream = null;
    };
    U()?.openModal?.({
      title: 'AI Rep Counter',
      bodyHtml: `<div style="display:flex;flex-direction:column;align-items:center;gap:0.7rem;"><video id="mp-vid" autoplay playsinline muted style="width:100%;max-height:230px;border-radius:14px;background:#000;object-fit:cover;"></video><div id="mp-reps" class="tabular-nums" style="font-family:var(--font-mono);font-size:2.2rem;font-weight:800;color:var(--accent-primary);">0 REPS</div><div id="mp-st" class="tiny-note">Loading offline MediaPipe Pose...</div><button type="button" class="btn btn-ghost btn-sm" id="mp-stop">Close</button></div>`,
      onOpen: async (b) => {
        const stEl = b.querySelector('#mp-st'); const repEl = b.querySelector('#mp-reps'); const vid = b.querySelector('#mp-vid');
        b.querySelector('#mp-stop').onclick = () => { cleanup(); U()?.closeModal?.(); };
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          vid.srcObject = stream;
          const mod = await import(/* @vite-ignore */ new URL('./assets/mediapipe/vision_bundle.mjs', window.location.href).href);
          const fileset = await mod.FilesetResolver.forVisionTasks(new URL('./assets/mediapipe/wasm', window.location.href).href);
          const landmarker = await mod.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: new URL('./assets/mediapipe/pose_landmarker_heavy.task', window.location.href).href, delegate: 'GPU' },
            runningMode: 'VIDEO', numPoses: 1
          });
          stEl.textContent = 'Tracking live — perform reps cleanly.';
          const loop = () => {
            if (!running || document.getElementById('modal-backdrop')?.classList.contains('hidden')) { cleanup(); return; }
            if (vid.readyState >= 2) {
              const res = landmarker.detectForVideo(vid, performance.now());
              const lm = res?.landmarks?.[0];
              if (lm && lm[11] && lm[13]) {
                if (!down && lm[11].y > lm[13].y - 0.03) down = true;
                else if (down && lm[11].y < lm[13].y - 0.08) { down = false; reps++; repEl.textContent = `${reps} REPS`; T()?.playThemeSfx?.('check'); }
              }
            }
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);
        } catch (err) {
          stEl.textContent = `Camera AI runs inside the full APK build (${err?.message || 'unavailable'}).`;
        }
      }
    });
  }

  function clearTimers() {
    clearInterval(elapsedIv); clearInterval(restIv); clearInterval(holdIv);
    elapsedIv = restIv = holdIv = null;
  }

  function startPlanWorkout(planId) {
    const f = S().getState().fitness;
    const plan = (f.plans || []).find((p) => p.id === planId);
    if (!plan || !plan.exercises?.length) { U()?.showToast?.('Add exercises to this split first.'); return; }
    const prs = f.prRecords || {};
    summaryData = null;

    activeSession = {
      planId: plan.id, planName: plan.name, startedAt: Date.now(), exIdx: 0, setIdx: 0,
      phase: 'exercise', restRem: 0, restTotal: 60, holdRem: 0, holdRunning: false,
      exercises: plan.exercises.map((ex) => {
        const mode = ex.mode === 'timer' || (!ex.mode && /plank|hold|wall sit/i.test(ex.name)) ? 'timer' : 'reps';
        const setCount = mode === 'timer' ? Math.max(1, Number(ex.sets) || 1) : Math.max(1, Number(ex.sets) || 3);
        return {
          name: ex.name, muscle: ex.muscle || inferMuscle(ex.name), mode, customImgKey: ex.customImgKey || '',
          durationSec: Math.max(10, Number(ex.durationSec) || 60), restSec: Math.max(10, Number(ex.restSec) || 75),
          prevPr: Number(prs[ex.name] || 0),
          sets: Array.from({ length: setCount }, () => ({ weight: Number(ex.weight) || 0, reps: Math.max(1, Number(ex.reps) || 10), durationSec: Math.max(10, Number(ex.durationSec) || 60), done: false }))
        };
      })
    };
    activeSession.holdRem = activeSession.exercises[0].durationSec;
    syncCockpitChrome();

    clearTimers();
    elapsedIv = setInterval(() => {
      const el = document.getElementById('wf-live-clock');
      if (!el || !activeSession) return;
      const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
      el.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    }, 1000);

    T()?.playThemeSfx?.('tap');
    U()?.haptic?.(10);
    render();
  }

  function advanceAfterSet() {
    if (!activeSession) return;
    const ex = activeSession.exercises[activeSession.exIdx];
    const isLastSet = activeSession.setIdx >= ex.sets.length - 1;
    const isLastEx = activeSession.exIdx >= activeSession.exercises.length - 1;
    if (isLastSet && isLastEx) {
      finishWorkoutLog(activeSession.planId, activeSession.planName, activeSession.exercises, 'workout');
      return;
    }

    activeSession.phase = 'rest';
    activeSession.restTotal = Math.max(10, ex.restSec || 60);
    activeSession.restRem = activeSession.restTotal;
    clearInterval(holdIv); holdIv = null; activeSession.holdRunning = false;

    clearInterval(restIv);
    restIv = setInterval(() => {
      if (!activeSession || activeSession.phase !== 'rest') return;
      activeSession.restRem--;
      const dial = document.getElementById('wf-rest-dial-slot');
      if (dial && T()?.renderGauge) {
        dial.innerHTML = T().renderGauge(Math.max(0, (activeSession.restRem / activeSession.restTotal) * 100), { size: 196, centerText: `${Math.max(0, activeSession.restRem)}s`, subText: 'REST' });
      }
      if (activeSession.restRem <= 0) skipRestAndAdvance();
    }, 1000);
    render();
  }

  function skipRestAndAdvance() {
    clearInterval(restIv); restIv = null;
    if (!activeSession) return;
    const curEx = activeSession.exercises[activeSession.exIdx];
    if (activeSession.setIdx < curEx.sets.length - 1) activeSession.setIdx++;
    else if (activeSession.exIdx < activeSession.exercises.length - 1) { activeSession.exIdx++; activeSession.setIdx = 0; }
    const nextEx = activeSession.exercises[activeSession.exIdx];
    activeSession.phase = 'exercise'; activeSession.holdRunning = false; activeSession.holdRem = nextEx.durationSec || 60;
    T()?.playThemeSfx?.('tap');
    render();
  }

  function renderGuidedPlayer(container) {
    syncCockpitChrome();
    const ex = activeSession.exercises[activeSession.exIdx];
    const set = ex.sets[activeSession.setIdx];
    const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
    const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    const totalPct = ((activeSession.exIdx + activeSession.setIdx / Math.max(1, ex.sets.length)) / Math.max(1, activeSession.exercises.length)) * 100;
    const meta = T()?.getMeta?.() || {};

    if (activeSession.phase === 'rest') {
      const nextEx = activeSession.setIdx < ex.sets.length - 1 ? ex : activeSession.exercises[activeSession.exIdx + 1];
      const upNextLabel = activeSession.setIdx < ex.sets.length - 1
        ? `${ex.name} • Set ${activeSession.setIdx + 2}/${ex.sets.length}`
        : (nextEx ? nextEx.name : 'Finish');

      container.innerHTML = `
        <div class="wf-cockpit-shell">
          <div class="wf-topbar">
            <button type="button" class="btn btn-danger btn-sm" id="wf-leave">Leave</button>
            <span class="badge-pill tabular-nums">${esc(meta.rest || 'REST')} • <span id="wf-live-clock">${clock}</span></span>
            <button type="button" class="btn btn-primary btn-sm" id="wf-r-skip">Skip →</button>
          </div>
          <div class="glass-card nx-rest-screen" style="flex:1;justify-content:center;">
            ${T()?.renderCardProps?.(undefined, 'rest_stage') || ''}
            <div id="wf-rest-dial-slot">${T()?.renderGauge?.((activeSession.restRem / activeSession.restTotal) * 100, { size: 196, centerText: `${activeSession.restRem}s`, subText: 'REST' }) || ''}</div>
            <div class="glass-subcard" style="width:100%;">
              <div class="tiny-note">UP NEXT</div>
              <strong style="font-size:1rem;">${esc(upNextLabel)}</strong>
            </div>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="btn btn-ghost btn-sm" id="wf-r-m">-15s</button>
              <button type="button" class="btn btn-ghost btn-sm" id="wf-r-p">+15s</button>
            </div>
          </div>
        </div>`;
      document.getElementById('wf-leave').onclick = confirmLeaveWorkout;
      document.getElementById('wf-r-skip').onclick = skipRestAndAdvance;
      document.getElementById('wf-r-m').onclick = () => { activeSession.restRem = Math.max(3, activeSession.restRem - 15); render(); };
      document.getElementById('wf-r-p').onclick = () => { activeSession.restRem += 15; activeSession.restTotal = Math.max(activeSession.restTotal, activeSession.restRem); render(); };
      return;
    }

    const dotsHtml = ex.sets.map((s, i) => `<span class="wf-set-dot ${s.done ? 'done' : i === activeSession.setIdx ? 'cur' : ''}"></span>`).join('');

    container.innerHTML = `
      <div class="wf-cockpit-shell">
        <div class="wf-topbar">
          <button type="button" class="btn btn-danger btn-sm" id="wf-leave">Leave</button>
          <span class="badge-pill tabular-nums">EX ${activeSession.exIdx + 1}/${activeSession.exercises.length} • <span id="wf-live-clock">${clock}</span></span>
          <button type="button" class="btn btn-ghost btn-sm" id="wf-ai-cam">AI Reps</button>
        </div>
        ${T()?.renderBar?.(totalPct) || ''}

        <div class="glass-card wf-stage-card">
          ${T()?.renderCardProps?.(undefined, `wf_${activeSession.exIdx}`) || ''}
          <div>
            <span class="workout-tag-pill">${esc(ex.muscle)}${ex.prevPr ? ` • PR ${ex.prevPr} kg` : ''}</span>
            <h3 class="wf-ex-title">${esc(ex.name)}</h3>
          </div>

          <div id="nx-guide-visual" class="wf-media-frame">
            ${esc(ex.muscle.slice(0, 2).toUpperCase())}
            <div class="wf-media-vignette"></div>
          </div>

          <div class="wf-set-overlay">
            <span>SET ${activeSession.setIdx + 1} / ${ex.sets.length}</span>
            <span class="wf-set-dots">${dotsHtml}</span>
          </div>

          ${ex.mode === 'timer' ? `
            <div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:0.65rem;">
              <div id="wf-hold-gauge">${T()?.renderGauge?.(Math.max(0, (activeSession.holdRem / Math.max(1, ex.durationSec)) * 100), { size: 148, centerText: `${String(Math.floor(activeSession.holdRem / 60)).padStart(2, '0')}:${String(activeSession.holdRem % 60).padStart(2, '0')}`, subText: 'HOLD' }) || ''}</div>
              <div style="display:flex;gap:0.55rem;width:100%;">
                <button type="button" class="btn btn-ghost" style="flex:1;" id="wf-hold-toggle">${activeSession.holdRunning ? 'Pause' : 'Start'}</button>
                <button type="button" class="btn btn-primary" style="flex:1.4;" id="wf-hold-done">Complete ✓</button>
              </div>
            </div>` : `
            <div class="wf-stepper-row">
              <div class="wf-stepper">
                <span class="form-label">Weight (kg)</span>
                <div class="wf-stepper-ctrl">
                  <button type="button" class="wf-step-btn" id="wf-w-dec">−</button>
                  <input type="number" id="wf-w-inp" class="wf-step-val tabular-nums" value="${set.weight}" min="0" step="0.5"/>
                  <button type="button" class="wf-step-btn" id="wf-w-inc">+</button>
                </div>
              </div>
              <div class="wf-stepper">
                <span class="form-label">Reps</span>
                <div class="wf-stepper-ctrl">
                  <button type="button" class="wf-step-btn" id="wf-r-dec">−</button>
                  <input type="number" id="wf-r-inp" class="wf-step-val tabular-nums" value="${set.reps}" min="1"/>
                  <button type="button" class="wf-step-btn" id="wf-r-inc">+</button>
                </div>
              </div>
            </div>
            <div class="wf-cta-bar">
              <button type="button" class="btn btn-primary" id="wf-set-done" style="width:100%;min-height:48px;">Complete Set ${activeSession.setIdx + 1} →</button>
            </div>`}
        </div>
      </div>`;

    startFrameLoop();
    resolveVisualForElement(document.getElementById('nx-guide-visual'), ex.name, ex.muscle, ex.customImgKey, true);
    document.getElementById('wf-leave').onclick = confirmLeaveWorkout;
    document.getElementById('wf-ai-cam').onclick = openAiRepCounter;

    if (ex.mode === 'timer') {
      document.getElementById('wf-hold-toggle').onclick = () => {
        activeSession.holdRunning = !activeSession.holdRunning;
        if (activeSession.holdRunning) {
          clearInterval(holdIv);
          holdIv = setInterval(() => {
            if (!activeSession || !activeSession.holdRunning) return;
            activeSession.holdRem = Math.max(0, activeSession.holdRem - 1);
            const gEl = document.getElementById('wf-hold-gauge');
            if (gEl && T()?.renderGauge) {
              const f = `${String(Math.floor(activeSession.holdRem / 60)).padStart(2, '0')}:${String(activeSession.holdRem % 60).padStart(2, '0')}`;
              gEl.innerHTML = T().renderGauge(Math.max(0, (activeSession.holdRem / Math.max(1, ex.durationSec)) * 100), { size: 148, centerText: f, subText: 'HOLD' });
            }
            if (activeSession.holdRem <= 0) { set.done = true; T()?.playThemeSfx?.('check'); advanceAfterSet(); }
          }, 1000);
        } else { clearInterval(holdIv); holdIv = null; }
        render();
      };
      document.getElementById('wf-hold-done').onclick = () => { set.done = true; T()?.playThemeSfx?.('check'); advanceAfterSet(); };
    } else {
      const wInp = document.getElementById('wf-w-inp');
      const rInp = document.getElementById('wf-r-inp');
      document.getElementById('wf-w-dec').onclick = () => { set.weight = Math.max(0, (Number(wInp.value) || 0) - 2.5); wInp.value = set.weight; T()?.playThemeSfx?.('tap'); };
      document.getElementById('wf-w-inc').onclick = () => { set.weight = (Number(wInp.value) || 0) + 2.5; wInp.value = set.weight; T()?.playThemeSfx?.('tap'); };
      document.getElementById('wf-r-dec').onclick = () => { set.reps = Math.max(1, (Number(rInp.value) || 1) - 1); rInp.value = set.reps; T()?.playThemeSfx?.('tap'); };
      document.getElementById('wf-r-inc').onclick = () => { set.reps = (Number(rInp.value) || 1) + 1; rInp.value = set.reps; T()?.playThemeSfx?.('tap'); };
      wInp.onchange = () => { set.weight = Math.max(0, Number(wInp.value) || 0); };
      rInp.onchange = () => { set.reps = Math.max(1, Number(rInp.value) || 1); };
      document.getElementById('wf-set-done').onclick = () => {
        set.weight = Math.max(0, Number(wInp.value) || 0);
        set.reps = Math.max(1, Number(rInp.value) || 1);
        set.done = true;
        if (ex.prevPr > 0 && set.weight > ex.prevPr) U()?.showToast?.(`New PR: ${ex.name} ${set.weight} kg`);
        T()?.playThemeSfx?.('check');
        U()?.haptic?.(12);
        advanceAfterSet();
      };
    }
  }

  function confirmLeaveWorkout() {
    U()?.openModal?.({
      title: 'Leave Workout?',
      bodyHtml: `<p class="muted-text">Save completed sets or discard this session?</p><div class="grid-2" style="margin-top:0.5rem;"><button type="button" class="btn btn-primary" id="lw-sv">Save</button><button type="button" class="btn btn-danger" id="lw-ds">Discard</button></div>`,
      onOpen: (b) => {
        b.querySelector('#lw-sv').onclick = () => { U()?.closeModal?.(); finishWorkoutLog(activeSession.planId, activeSession.planName, activeSession.exercises, 'workout'); };
        b.querySelector('#lw-ds').onclick = () => { U()?.closeModal?.(); activeSession = null; syncCockpitChrome(); clearTimers(); render(); };
      }
    });
  }

  function calcTotalVolume(exercises) {
    return (exercises || []).reduce((s, ex) => s + (ex.sets || []).reduce((a, st) => (!st.done ? a : a + ((Number(st.weight) || 0) > 0 ? st.weight * st.reps : st.reps * 10)), 0), 0);
  }

  function finishWorkoutLog(planId, planName, exercises = null, type = 'workout') {
    const today = todayKeyStr();
    const elapsedMins = activeSession ? Math.max(1, Math.round((Date.now() - activeSession.startedAt) / 60000)) : 20;
    let prsBroken = 0;
    const volume = exercises ? calcTotalVolume(exercises) : 0;
    const setsDone = (exercises || []).reduce((a, ex) => a + (ex.sets || []).filter((s) => s.done).length, 0);

    S().updateState((st) => {
      const f = st.fitness; f.logs = f.logs || {}; f.prRecords = f.prRecords || {};
      const already = Boolean(f.logs[today]);
      if (exercises) exercises.forEach((ex) => (ex.sets || []).forEach((set) => {
        if (set.done && (Number(set.weight) || 0) > Number(f.prRecords[ex.name] || 0)) { f.prRecords[ex.name] = Number(set.weight); prsBroken++; }
      }));
      f.logs[today] = { planId, planName: planName || 'Session', type, volume, setsDone, durationMins: elapsedMins, exercises: exercises || [], completedAt: Date.now() };
      if (!already) { f.streak = (f.streak || 0) + 1; if (f.streak % 7 === 0) f.freezeTokens = (f.freezeTokens || 0) + 1; }
    });
    S().addXP(120 + prsBroken * 80);
    activeSession = null; syncCockpitChrome(); clearTimers();
    summaryData = { planName: planName || 'Session', volume, setsDone, elapsedMins, prsBroken, calories: Math.round(elapsedMins * 6.8 + volume * 0.015) };
    U()?.haptic?.(16); T()?.playThemeSfx?.('check');
    window.dispatchEvent(new CustomEvent('nexora:data-updated'));
    render();
  }

  function exportProofCardPng(data) {
    const c = document.createElement('canvas'); c.width = 900; c.height = 1120;
    const ctx = c.getContext('2d'); const th = T()?.getTheme?.() || {}; const meta = T()?.getMeta?.() || {};
    const acc = th.dot || '#C8B48E'; const sec = th.sec || '#4D9E81';
    ctx.fillStyle = th.bg || '#08090C'; ctx.fillRect(0, 0, 900, 1120);
    ctx.strokeStyle = acc; ctx.lineWidth = 4; ctx.strokeRect(30, 30, 840, 1060);
    ctx.fillStyle = acc; ctx.font = 'bold 26px monospace'; ctx.fillText(meta.toast || 'NEXORA', 72, 110);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 50px sans-serif'; ctx.fillText(meta.trophyTitle || 'SESSION COMPLETE', 72, 190);
    ctx.fillStyle = '#A1A1AA'; ctx.font = 'bold 28px sans-serif'; ctx.fillText(data.planName, 72, 248);
    [['VOLUME', `${data.volume.toLocaleString()} KG`], ['DURATION', `${data.elapsedMins} MIN`], ['SETS', `${data.setsDone}`], ['CALORIES', `${data.calories} KCAL`], ['NEW PRs', `${data.prsBroken}`]].forEach(([k, v], i) => {
      const y = 370 + i * 120;
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(72, y - 54, 756, 90);
      ctx.fillStyle = sec; ctx.font = 'bold 20px monospace'; ctx.fillText(k, 102, y - 16);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 38px sans-serif'; ctx.fillText(v, 102, y + 24);
    });
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `nexora-proof-${todayKeyStr()}.png`; a.click();
  }

  function renderRadar(plans, logs) {
    const c = { Chest: 1, Back: 1, Shoulders: 1, Legs: 1, Arms: 1, Abs: 1 };
    const bkt = (m) => (m === 'Biceps' || m === 'Triceps' || m === 'Forearms') ? 'Arms' : (c[m] !== undefined ? m : 'Abs');
    plans.forEach((p) => (p.exercises || []).forEach((e) => { c[bkt(e.muscle || inferMuscle(e.name))] += Number(e.sets) || 3; }));
    Object.values(logs).forEach((l) => (l.exercises || []).forEach((e) => { c[bkt(e.muscle || inferMuscle(e.name))] += (e.sets || []).filter((s) => s.done).length; }));
    const keys = Object.keys(c); const max = Math.max(...Object.values(c), 8);
    const pts = keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; const r = 16 + (c[k] / max) * 58; return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
    return `<svg viewBox="0 0 200 200" style="width:186px;height:186px;display:block;margin:0 auto;"><circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.12)"/><polygon points="${pts}" fill="rgba(var(--primary-rgb),0.25)" stroke="var(--accent-primary)" stroke-width="1.8"/>${keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return `<text x="${(100 + 88 * Math.cos(a)).toFixed(1)}" y="${(100 + 88 * Math.sin(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="var(--taupe)" font-size="9" font-weight="700">${k}</text>`; }).join('')}</svg>`;
  }

  function renderHorizon(horizon, plans, logs, prs) {
    const tk = todayKeyStr();
    if (horizon === 'date') {
      return plans.map((p) => `
        <div class="glass-card" style="padding:0.95rem;margin-bottom:0.76rem;">
          ${T()?.renderCardProps?.(undefined, p.id) || ''}
          <div class="flex-between" style="margin-bottom:0.6rem;flex-wrap:wrap;">
            <div><div style="font-weight:700;font-size:1rem;">${esc(p.name)}</div><div style="display:flex;gap:0.38rem;margin-top:0.18rem;align-items:center;"><span class="workout-tag-pill">${esc(p.focus || 'Strength')}</span><span class="tiny-note">${esc(p.duration || '45m')}</span></div></div>
            <div style="display:flex;gap:0.32rem;"><button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${logs[tk]?.planId === p.id ? 'Again' : 'Start'}</button><button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:32px;height:32px;">${window.FF?.Icons?.edit || '✎'}</button><button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:32px;height:32px;">${window.FF?.Icons?.trash || '×'}</button></div>
          </div>
          <div class="stack-sm">${(p.exercises || []).map((ex) => `<div style="display:flex;align-items:center;gap:0.68rem;padding:0.42rem 0.52rem;border-radius:var(--radius-sm);background:var(--surface-sub);border:1px solid var(--surface-border);">${thumbHtml(ex)}<div style="min-width:0;flex:1;"><div style="font-weight:700;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div><div class="tiny-note">${ex.mode === 'timer' ? `${ex.durationSec || 60}s` : `${ex.sets}×${ex.reps}${ex.weight ? ` • ${ex.weight} kg` : ''}`} • ${esc(ex.muscle || inferMuscle(ex.name))}</div></div></div>`).join('')}</div>
        </div>`).join('') || '<div class="glass-card card-pad" style="text-align:center;color:var(--taupe);">Tap "+ Split" to build a workout.</div>';
    }
    if (horizon === 'weeks') {
      const now = new Date(); let done = 0;
      const cells = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i)); const log = logs[todayKeyStr(d)]; if (log) done++;
        return `<div class="fitness-day-cell" style="border-color:${log ? 'var(--accent-secondary)' : 'var(--surface-border)'};"><span class="tiny-note">${d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2)}</span><span style="font-size:0.58rem;padding:0.14rem 0.26rem;border-radius:999px;margin-top:0.28rem;font-weight:800;background:${log ? 'rgba(var(--secondary-rgb),0.22)' : 'rgba(255,255,255,0.06)'};color:${log ? 'var(--accent-tertiary)' : 'var(--ink-muted)'};">${log ? 'OK' : '—'}</span></div>`;
      }).join('');
      return `<div class="fitness-week-grid">${cells}</div><div class="glass-card card-pad stack-sm"><strong>Adherence: ${done}/7 days</strong>${T()?.renderBar?.(Math.round((done / 7) * 100)) || ''}</div>`;
    }
    const prList = Object.entries(prs);
    return `<div class="glass-card card-pad stack-sm" style="margin-bottom:0.75rem;"><div class="widget-label-badge">Muscle Radar</div>${renderRadar(plans, logs)}</div><div class="glass-card card-pad stack-sm"><div class="widget-label-badge">PR Vault</div>${prList.length ? prList.map(([n, w]) => `<div class="flex-between" style="padding:0.38rem 0;border-bottom:1px solid var(--surface-border);"><strong>${esc(n)}</strong><span class="pr-badge tabular-nums">${w}kg (1RM ~${Math.round(w * (1 + 5 / 30))}kg)</span></div>`).join('') : '<div class="tiny-note">Complete sets to log PRs.</div>'}</div>`;
  }

  function render() {
    const container = document.getElementById('view-fitness'); if (!container) return;
    if (activeSession) { renderGuidedPlayer(container); return; }
    syncCockpitChrome();

    if (summaryData) {
      const meta = T()?.getMeta?.() || {};
      container.innerHTML = `<div class="glass-card nx-trophy-card"><div class="widget-label-badge">${esc(meta.toast)}</div><h2 style="margin:0;font-family:var(--font-display);font-size:1.85rem;">${esc(meta.trophyTitle)}</h2><div class="tiny-note">${esc(summaryData.planName)}</div><div class="grid-2" style="width:100%;"><div class="glass-subcard"><div class="form-label">Volume</div><strong>${summaryData.volume.toLocaleString()} kg</strong></div><div class="glass-subcard"><div class="form-label">Duration</div><strong>${summaryData.elapsedMins} min</strong></div><div class="glass-subcard"><div class="form-label">Sets</div><strong>${summaryData.setsDone}</strong></div><div class="glass-subcard"><div class="form-label">PRs</div><strong>${summaryData.prsBroken}</strong></div></div><div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;"><button type="button" class="btn btn-primary" id="wf-proof">Save Proof PNG</button><button type="button" class="btn btn-ghost" id="wf-done-sum">Done</button></div></div>`;
      document.getElementById('wf-proof').onclick = () => exportProofCardPng(summaryData);
      document.getElementById('wf-done-sum').onclick = () => { summaryData = null; render(); };
      return;
    }

    syncHardwareSteps();
    const st = S().getState(); const f = st.fitness || {}; const plans = f.plans || []; const logs = f.logs || {}; const tk = todayKeyStr();
    const todayLog = logs[tk]; const steps = Number(st.analytics?.stepsByDate?.[tk] || 0); const stepGoal = Number(st.analytics?.stepGoal || 8000);

    container.innerHTML = `
      <div class="home-section-header">
        <div class="section-title-row"><h2 class="home-section-title">Fitness</h2><div class="section-theme-stripe"></div></div>
        <div style="display:flex;gap:0.4rem;"><button type="button" class="btn btn-ghost btn-sm" id="btn-fit-tools">1RM &amp; Wt</button><button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ Split</button></div>
      </div>
      <div class="accountability-card glass-card">
        <div style="flex:1;min-width:180px;">
          <div class="accountability-badge">${f.streak || 0}d STREAK • ${f.freezeTokens || 0} FREEZE • <span id="fit-step-readout">${steps.toLocaleString()}/${stepGoal.toLocaleString()}</span></div>
          <h4 style="margin:0.12rem 0;font-family:var(--font-display);font-size:1.25rem;">${todayLog ? `${esc(todayLog.planName)} Done` : 'Ready to Train'}</h4>
        </div>
        <div style="display:flex;gap:0.38rem;">${!todayLog ? '<button type="button" class="btn btn-primary btn-sm" id="btn-log-rec">Recovery</button><button type="button" class="btn btn-ghost btn-sm" id="btn-use-frz">Freeze</button>' : '<span class="workout-tag-pill">Secured</span>'}</div>
      </div>
      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === 'date' ? 'active' : ''}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === 'weeks' ? 'active' : ''}" data-horizon="weeks">7-Day</button>
        <button type="button" class="horizon-btn ${activeHorizon === 'months' ? 'active' : ''}" data-horizon="months">PRs &amp; Radar</button>
      </div>
      <div id="fitness-horizon-slot">${renderHorizon(activeHorizon, plans, logs, f.prRecords || {})}</div>`;

    document.querySelectorAll('.horizon-btn').forEach((b) => { b.onclick = () => { activeHorizon = b.dataset.horizon; render(); }; });
    document.getElementById('btn-log-rec')?.addEventListener('click', () => finishWorkoutLog('recovery', 'Active Recovery', null, 'recovery'));
    document.getElementById('btn-use-frz')?.addEventListener('click', () => {
      if ((f.freezeTokens || 0) <= 0) { U()?.showToast?.('No Freeze tokens left'); return; }
      S().updateState((x) => { x.fitness.freezeTokens--; x.fitness.logs[tk] = { planId: 'freeze', planName: 'Freeze', type: 'freeze', volume: 0, durationMins: 0 }; });
      render();
    });
    document.getElementById('btn-fit-tools')?.addEventListener('click', openToolsModal);
    document.getElementById('btn-add-workout')?.addEventListener('click', () => openNewWorkoutModal());
    document.querySelectorAll('[data-start-plan]').forEach((b) => { b.onclick = () => startPlanWorkout(b.dataset.startPlan); });
    document.querySelectorAll('[data-edit-plan]').forEach((b) => { b.onclick = () => openNewWorkoutModal(b.dataset.editPlan); });
    document.querySelectorAll('[data-del-plan]').forEach((b) => { b.onclick = () => { S().updateState((x) => { x.fitness.plans = x.fitness.plans.filter((p) => p.id !== b.dataset.delPlan); }); render(); }; });
    hydrateThumbnails();
  }

  function openToolsModal() {
    const bw = S().getState().fitness.bodyWeights || [];
    U()?.openModal?.({
      title: '1RM & Body Weight',
      bodyHtml: `<div class="glass-subcard stack-sm"><div class="grid-2"><input id="rw" type="number" class="input-field" value="60"/><input id="rr" type="number" class="input-field" value="8"/></div><div id="ro" style="font-weight:700;color:var(--accent-primary);">Est. 1RM: 76 kg</div></div><form id="bwf" class="glass-subcard" style="display:flex;gap:0.45rem;"><input id="bwi" type="number" step="0.1" class="input-field" placeholder="Weight kg" required/><button class="btn btn-primary btn-sm">Log</button></form><div class="tiny-note">${bw.length ? `Latest: ${bw[0].weight} kg (${bw[0].date})` : 'No entries.'}</div>`,
      onOpen: (b) => {
        const w = b.querySelector('#rw'); const r = b.querySelector('#rr'); const o = b.querySelector('#ro');
        const upd = () => { const wn = Number(w.value) || 0; const rn = Number(r.value) || 0; o.textContent = `Est. 1RM: ${rn <= 1 ? wn : Math.round(wn * (1 + rn / 30))} kg`; };
        w.oninput = upd; r.oninput = upd;
        b.querySelector('#bwf').onsubmit = (e) => { e.preventDefault(); const v = Number(b.querySelector('#bwi').value); if (v > 0) { S().updateState((st) => { st.fitness.bodyWeights.unshift({ date: todayKeyStr(), weight: v }); }); openToolsModal(); } };
      }
    });
  }

  async function openNewWorkoutModal(planId = null) {
    const existing = planId ? S().getState().fitness.plans.find((p) => p.id === planId) : null;
    let draft = existing ? existing.exercises.map((e) => ({ ...e })) : [];
    let q = ''; let customImg = ''; let exMode = 'reps';
    const catalog = await loadCatalog();

    U()?.openModal?.({
      title: existing ? 'Edit Split' : 'Create Split',
      bodyHtml: `<form id="fpw" class="stack-sm"><input id="wn" class="input-field" value="${esc(existing?.name || '')}" placeholder="Split Name *" required/><div class="grid-2"><input id="wf" class="input-field" value="${esc(existing?.focus || '')}" placeholder="Focus"/><input id="wt" class="input-field" value="${esc(existing?.duration || '45m')}" placeholder="Duration"/></div><div id="wdr" class="stack-sm"></div><div class="glass-subcard stack-sm"><div class="segmented-pill-row" style="margin:0;"><button type="button" class="segmented-pill-item active" data-em="reps">Reps</button><button type="button" class="segmented-pill-item" data-em="timer">Timer</button></div><input id="wsq" class="input-field" placeholder="Search 876 exercises..."/><div id="wsl" class="stack-sm" style="max-height:125px;overflow-y:auto;"></div><div id="w-reps-box" class="grid-3"><input id="cs" type="number" class="input-field" value="3" min="1"/><input id="cr" type="number" class="input-field" value="10" min="1"/><input id="cw" type="number" class="input-field" value="2.5" step="0.5" min="0"/></div><div id="w-time-box" class="hidden"><input id="cd" type="number" class="input-field" value="60" min="10"/></div><input id="crest" type="number" class="input-field" value="75" min="10"/><input id="cimg" type="file" class="input-field" accept="image/*"/><button type="button" id="cadd" class="btn btn-ghost btn-sm">+ Add Custom</button></div><button type="submit" class="btn btn-primary">Save Split</button></form>`,
      onOpen: (b) => {
        const drEl = b.querySelector('#wdr'); const slEl = b.querySelector('#wsl');
        b.querySelectorAll('[data-em]').forEach((mBtn) => { mBtn.onclick = () => { exMode = mBtn.dataset.em; b.querySelectorAll('[data-em]').forEach((x) => x.classList.toggle('active', x.dataset.em === exMode)); b.querySelector('#w-reps-box').classList.toggle('hidden', exMode !== 'reps'); b.querySelector('#w-time-box').classList.toggle('hidden', exMode !== 'timer'); }; });
        const mkEx = (nm, key = '') => ({ id: U().uid('ex'), name: nm, muscle: inferMuscle(nm), mode: exMode, customImgKey: key, sets: Math.max(1, Number(b.querySelector('#cs').value) || 3), reps: Math.max(1, Number(b.querySelector('#cr').value) || 10), weight: Math.max(0, Number(b.querySelector('#cw').value) || 0), durationSec: Math.max(10, Number(b.querySelector('#cd').value) || 60), restSec: Math.max(10, Number(b.querySelector('#crest').value) || 75) });
        const drawDraft = () => { drEl.innerHTML = draft.map((e, i) => `<div class="glass-subcard flex-between" style="padding:0.42rem 0.6rem;"><span style="font-size:0.8rem;font-weight:700;">${esc(e.name)}</span><button type="button" class="btn btn-danger btn-sm" data-rm="${i}">×</button></div>`).join(''); drEl.querySelectorAll('[data-rm]').forEach((x) => { x.onclick = () => { draft.splice(Number(x.dataset.rm), 1); drawDraft(); }; }); };
        const drawSearch = () => { const ql = q.trim().toLowerCase(); const pool = catalog.length ? catalog : CORE_LIBRARY; slEl.innerHTML = pool.filter((e) => !ql || e.name.toLowerCase().includes(ql)).slice(0, 12).map((e) => `<button type="button" class="ff-select-opt" data-pk="${esc(e.name)}" style="padding:0.42rem 0.65rem;font-size:0.78rem;"><span>${esc(e.name)}</span><span style="color:var(--accent-primary);">+</span></button>`).join(''); slEl.querySelectorAll('[data-pk]').forEach((x) => { x.onclick = () => { draft.push(mkEx(x.dataset.pk)); drawDraft(); }; }); };
        b.querySelector('#cimg').onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { customImg = r.result; }; r.readAsDataURL(f); };
        b.querySelector('#cadd').onclick = async () => { const nm = b.querySelector('#wsq').value.trim(); if (!nm) return; let key = ''; if (customImg) { key = `ex_${U().uid('i')}`; await M()?.saveImage?.(key, customImg); customImg = ''; } draft.push(mkEx(nm, key)); b.querySelector('#wsq').value = ''; drawDraft(); };
        b.querySelector('#wsq').oninput = (e) => { q = e.target.value; drawSearch(); };
        drawDraft(); drawSearch();
        b.querySelector('#fpw').onsubmit = (e) => {
          e.preventDefault(); const name = b.querySelector('#wn').value.trim(); const focus = b.querySelector('#wf').value.trim() || 'Strength'; const duration = b.querySelector('#wt').value.trim() || '45m';
          if (!draft.length) draft.push(mkEx('Barbell Bench Press - Medium Grip'));
          S().updateState((st) => {
            if (existing) { const p = st.fitness.plans.find((x) => x.id === existing.id); if (p) Object.assign(p, { name, focus, duration, exercises: draft }); }
            else st.fitness.plans.unshift({ id: U().uid('plan'), name, focus, duration, exercises: draft });
          });
          U()?.closeModal?.(); render();
        };
      }
    });
  }

  return { init: render, render, getStreak: () => S().getState().fitness.streak || 0, getLogs: () => S().getState().fitness.logs || {}, todayKeyStr, openNewWorkoutModal, openLogModal: () => render(), startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
window.FF = window.FF || {};
window.FF.Fitness = NexoraFitness;
