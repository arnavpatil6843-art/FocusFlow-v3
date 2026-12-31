/**
 * Focusflow/js/fitness.js — Nexora V10.4 Pro Workout Suite & Guided 1-Exercise Player
 * • Media priority: Custom IDB photo → Custom 3D PNG pack → Offline 876-exercise DB → CDN → 2-letter badge
 * • Strict 1-Exercise-Per-Page Guided Player (Leave Workout • Huge Visual • Reps OR Timer ONLY)
 * • Dedicated Rest Screen (-15s / +15s / Skip Rest) auto-advancing at 0
 * • Trophy Summary + PNG Proof Card • Muscle Radar • PR Vault • 1RM • Weight • Freeze • Steps
 * • Lazy-loaded Offline MediaPipe Pose Camera Rep Counter (safe document-relative URLs)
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
    chest: ['chest', 'pectorals'],
    back: ['lats', 'middle back', 'lower back', 'traps'],
    shoulders: ['shoulders', 'deltoids'],
    biceps: ['biceps'],
    triceps: ['triceps'],
    forearms: ['forearms'],
    arms: ['biceps', 'triceps', 'forearms'],
    legs: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
    abs: ['abdominals'],
    cardio: ['quadriceps', 'calves']
  };

  const S = () => window.FF?.Storage;
  const M = () => window.FF?.Media;
  const U = () => window.FF?.Utils;
  const T = () => window.NexoraThemes;
  const esc = (v) => (U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ''));
  const todayKeyStr = (d = new Date()) => (U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10));
  const tokens = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .flatMap((w) => (ALIAS[w] ? ALIAS[w].split(' ') : [w]));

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
              id: e.id,
              name: e.name,
              pm: e.primaryMuscles || [],
              eq: e.equipment || '',
              imgs: e.images.slice(0, 2),
              local: url === LOCAL_CATALOG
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
        if (cached) {
          catalogCache = JSON.parse(cached);
          return catalogCache;
        }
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

    let best = null;
    let bestS = 0;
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
      if (sc > bestS) {
        bestS = sc;
        best = it;
      }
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
    }, 850);
  }

  async function resolveVisualForElement(el, name, muscle, customKey) {
    if (!el) return;
    const badge = esc((muscle || inferMuscle(name)).slice(0, 2).toUpperCase());

    // Priority 1: User custom uploaded photo in IndexedDB
    if (customKey) {
      try {
        const u = await M()?.getImage?.(customKey);
        if (u) {
          el.innerHTML = `<img src="${u}" alt="${esc(name)}"/>`;
          return;
        }
      } catch (_) {}
    }

    // Priority 2: Optional custom 3D anatomical PNG pack (assets/exercises/<slug>-0.png & -1.png)
    const slug = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const c0 = `assets/exercises/${slug}-0.png`;
    const c1 = `assets/exercises/${slug}-1.png`;

    const tryCatalogFallback = async () => {
      // Priority 3: Offline 876-exercise DB -> Priority 4: CDN
      const cat = await loadCatalog();
      const match = findMatch(name, muscle || inferMuscle(name), cat);
      if (match?.imgs?.length) {
        const primaryBase = match.local ? LOCAL_IMG_BASE : IMG_CDN_BASE;
        const f0 = primaryBase + match.imgs[0];
        const f1 = match.imgs[1] ? primaryBase + match.imgs[1] : f0;
        const probeDb = new Image();
        probeDb.onload = () => {
          el.innerHTML = `<img src="${f0}" data-f0="${f0}" data-f1="${f1}" alt="${esc(name)}"/>`;
        };
        probeDb.onerror = () => {
          if (match.local) {
            const cf0 = IMG_CDN_BASE + match.imgs[0];
            const cf1 = match.imgs[1] ? IMG_CDN_BASE + match.imgs[1] : cf0;
            const probeCdn = new Image();
            probeCdn.onload = () => {
              el.innerHTML = `<img src="${cf0}" data-f0="${cf0}" data-f1="${cf1}" alt="${esc(name)}"/>`;
            };
            probeCdn.onerror = () => {
              el.textContent = badge;
            };
            probeCdn.src = cf0;
          } else {
            el.textContent = badge;
          }
        };
        probeDb.src = f0;
      } else {
        el.textContent = badge;
      }
    };

    const probe3d = new Image();
    probe3d.onload = () => {
      const p1 = new Image();
      p1.onload = () => {
        el.innerHTML = `<img src="${c0}" data-f0="${c0}" data-f1="${c1}" alt="${esc(name)}"/>`;
      };
      p1.onerror = () => {
        el.innerHTML = `<img src="${c0}" alt="${esc(name)}"/>`;
      };
      p1.src = c1;
    };
    probe3d.onerror = () => {
      tryCatalogFallback();
    };
    probe3d.src = c0;
  }

  function hydrateThumbnails() {
    startFrameLoop();
    document.querySelectorAll('.ex-thumb-circle[data-ex-name]').forEach((node) => {
      node.onclick = (e) => {
        e.stopPropagation();
        openExerciseDetailModal(node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom);
      };
      resolveVisualForElement(node, node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom);
    });
  }

  function openExerciseDetailModal(name, muscle, customKey) {
    const m = muscle || inferMuscle(name);
    U()?.openModal?.({
      title: name,
      bodyHtml: `
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.85rem;text-align:center;">
          <div id="nx-ex-big" class="nx-player-media" style="width:230px;height:230px;">${esc(m.slice(0, 2).toUpperCase())}</div>
          <span class="workout-tag-pill">Target: ${esc(m)}</span>
          <p class="muted-text" style="font-size:0.82rem;">Control the lowering phase smoothly for 2 seconds, keep tension through full range, and breathe steadily.</p>
        </div>`,
      onOpen: (b) => resolveVisualForElement(b.querySelector('#nx-ex-big'), name, m, customKey)
    });
  }

  function thumbHtml(ex) {
    const m = ex.muscle || inferMuscle(ex.name);
    return `<div class="ex-thumb-circle" data-ex-name="${esc(ex.name)}" data-ex-muscle="${esc(m)}" ${ex.customImgKey ? `data-ex-custom="${esc(ex.customImgKey)}"` : ''}>${esc(m.slice(0, 2).toUpperCase())}</div>`;
  }

  /* -------------------- Hardware Steps Sync -------------------- */
  async function syncHardwareSteps() {
    const now = Date.now();
    if (now - lastStepSyncMs < 30000) return;
    lastStepSyncMs = now;
    if (!window.FF?.Native?.isNativeAndroid?.()) return;
    try {
      const r = await window.FF.Native.getDailySteps();
      if (typeof r?.steps === 'number' && r.steps >= 0) {
        S().updateState((st) => {
          st.analytics = st.analytics || { stepsByDate: {} };
          st.analytics.stepsByDate = st.analytics.stepsByDate || {};
          st.analytics.stepsByDate[todayKeyStr()] = r.steps;
        }, true);
        const stepEl = document.getElementById('fit-step-readout');
        if (stepEl) {
          const goal = S().getState().analytics?.stepGoal || 8000;
          stepEl.textContent = `${r.steps.toLocaleString()}/${goal.toLocaleString()}`;
        }
      }
    } catch (_) {}
  }

  /* -------------------- Offline MediaPipe Pose AI Rep Counter -------------------- */
  async function openAiRepCounter() {
    let stream = null;
    let running = true;
    let reps = 0;
    let down = false;

    const cleanup = () => {
      if (!running) return;
      running = false;
      try {
        stream?.getTracks?.().forEach((t) => t.stop());
      } catch (_) {}
      stream = null;
    };

    U()?.openModal?.({
      title: 'AI Camera Rep Counter (Offline)',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.75rem;">
          <video id="mp-vid" autoplay playsinline muted style="width:100%;max-height:240px;border-radius:14px;background:#000;object-fit:cover;"></video>
          <div id="mp-reps" class="tabular-nums" style="font-family:var(--font-mono);font-size:2.4rem;font-weight:800;color:var(--accent-primary);">0 REPS</div>
          <div id="mp-st" class="tiny-note" style="text-align:center;">Loading offline MediaPipe Pose model...</div>
          <button type="button" class="btn btn-ghost btn-sm" id="mp-stop">Close Camera</button>
        </div>`,
      onOpen: async (b) => {
        const stEl = b.querySelector('#mp-st');
        const repEl = b.querySelector('#mp-reps');
        const vid = b.querySelector('#mp-vid');
        b.querySelector('#mp-stop').onclick = () => {
          cleanup();
          U()?.closeModal?.();
        };

        try {
          if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error('Camera unavailable in this browser context.');
          }
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          vid.srcObject = stream;

          const moduleUrl = new URL('./assets/mediapipe/vision_bundle.mjs', window.location.href).href;
          const wasmUrl = new URL('./assets/mediapipe/wasm', window.location.href).href;
          const modelUrl = new URL('./assets/mediapipe/pose_landmarker_heavy.task', window.location.href).href;

          const mod = await import(/* @vite-ignore */ moduleUrl);
          const fileset = await mod.FilesetResolver.forVisionTasks(wasmUrl);
          const landmarker = await mod.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numPoses: 1
          });

          stEl.textContent = 'Tracking joints live — step back so shoulders & elbows are visible.';
          const loop = () => {
            if (!running) return;
            if (document.getElementById('modal-backdrop')?.classList.contains('hidden')) {
              cleanup();
              return;
            }
            if (vid.readyState >= 2) {
              try {
                const res = landmarker.detectForVideo(vid, performance.now());
                const lm = res?.landmarks?.[0];
                if (lm && lm[11] && lm[13] && lm[15]) {
                  const elbowY = lm[13].y;
                  const shY = lm[11].y;
                  if (!down && shY > elbowY - 0.03) {
                    down = true;
                  } else if (down && shY < elbowY - 0.08) {
                    down = false;
                    reps++;
                    repEl.textContent = `${reps} REPS`;
                    U()?.haptic?.(14);
                    T()?.playThemeSfx?.('check');
                  }
                }
              } catch (_) {}
            }
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);
        } catch (err) {
          stEl.textContent = `Camera/Pose model runs inside the full APK build with Camera permission. (${err?.message || 'Model unavailable'})`;
        }
      }
    });
  }

  /* -------------------- Guided 1-Exercise-Per-Page Player -------------------- */
  function clearTimers() {
    clearInterval(elapsedIv);
    clearInterval(restIv);
    clearInterval(holdIv);
    elapsedIv = null;
    restIv = null;
    holdIv = null;
  }

  function startPlanWorkout(planId) {
    const f = S().getState().fitness;
    const plan = (f.plans || []).find((p) => p.id === planId);
    if (!plan || !plan.exercises?.length) {
      U()?.showToast?.('This split has no exercises yet.');
      return;
    }
    const prs = f.prRecords || {};
    summaryData = null;

    activeSession = {
      planId: plan.id,
      planName: plan.name,
      startedAt: Date.now(),
      exIdx: 0,
      setIdx: 0,
      phase: 'exercise',
      restRem: 0,
      restTotal: 60,
      holdRem: 0,
      holdRunning: false,
      exercises: plan.exercises.map((ex) => {
        const mode = ex.mode === 'timer' || (!ex.mode && /plank|hold|wall sit/i.test(ex.name)) ? 'timer' : 'reps';
        const setCount = mode === 'timer' ? Math.max(1, Number(ex.sets) || 1) : Math.max(1, Number(ex.sets) || 3);
        return {
          name: ex.name,
          muscle: ex.muscle || inferMuscle(ex.name),
          mode,
          customImgKey: ex.customImgKey || '',
          durationSec: Math.max(10, Number(ex.durationSec) || 60),
          restSec: Math.max(10, Number(ex.restSec) || 75),
          prevPr: Number(prs[ex.name] || 0),
          sets: Array.from({ length: setCount }, () => ({
            weight: Number(ex.weight) || 0,
            reps: Math.max(1, Number(ex.reps) || 10),
            durationSec: Math.max(10, Number(ex.durationSec) || 60),
            done: false
          }))
        };
      })
    };

    const firstEx = activeSession.exercises[0];
    if (firstEx.mode === 'timer') activeSession.holdRem = firstEx.durationSec;

    clearTimers();
    elapsedIv = setInterval(() => {
      const
