/**
 * Nexora Pro Workout Suite & Guided Player (V10.3)
 * • Loads 876 Offline Exercises (assets/exercises/db/) + Custom 3D PNGs (assets/exercises/)
 * • 1-Exercise-Per-Page Guided Player (Leave Workout • Huge Visual • Strictly Reps OR Timer)
 * • Dedicated Rest Screen auto-advancing to next set/exercise • Theme Trophy & PNG Proof Card
 * • Optional Offline MediaPipe Pose AI Rep Counter + Hardware Step Tracker
 */
const NexoraFitness = (function () {
  const LOCAL_CATALOG = "assets/exercises/db/exercises.json";
  const LOCAL_IMG_BASE = "assets/exercises/db/exercises/";
  const CATALOG_CDN = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json";
  const IMG_CDN_BASE = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
  const CATALOG_CACHE_KEY = "nexora_exdb_catalog_v2";

  let activeHorizon = "date", activeSession = null, summaryData = null;
  let elapsedIv = null, restIv = null, holdIv = null, animIv = null, frameIdx = 0;
  let catalogPromise = null, catalogCache = null;

  const CORE_LIBRARY = [
    { name: "Barbell Bench Press - Medium Grip", muscle: "Chest", mode: "reps", sets: 4, reps: 8, weight: 50, durationSec: 45, restSec: 90 },
    { name: "Incline Dumbbell Press", muscle: "Chest", mode: "reps", sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
    { name: "Cable Crossover", muscle: "Chest", mode: "reps", sets: 3, reps: 12, weight: 12, durationSec: 45, restSec: 60 },
    { name: "Pushups", muscle: "Chest", mode: "reps", sets: 3, reps: 15, weight: 0, durationSec: 45, restSec: 60 },
    { name: "One-Arm Dumbbell Row", muscle: "Back", mode: "reps", sets: 3, reps: 10, weight: 24, durationSec: 45, restSec: 75 },
    { name: "Bent Over Two-Dumbbell Row", muscle: "Back", mode: "reps", sets: 3, reps: 10, weight: 18, durationSec: 45, restSec: 75 },
    { name: "Barbell Deadlift", muscle: "Back", mode: "reps", sets: 3, reps: 5, weight: 80, durationSec: 45, restSec: 120 },
    { name: "Pullups", muscle: "Back", mode: "reps", sets: 4, reps: 8, weight: 0, durationSec: 45, restSec: 90 },
    { name: "Wide-Grip Lat Pulldown", muscle: "Back", mode: "reps", sets: 4, reps: 10, weight: 45, durationSec: 45, restSec: 75 },
    { name: "Dumbbell Shoulder Press", muscle: "Shoulders", mode: "reps", sets: 4, reps: 10, weight: 16, durationSec: 45, restSec: 75 },
    { name: "Side Lateral Raise", muscle: "Shoulders", mode: "reps", sets: 4, reps: 15, weight: 8, durationSec: 45, restSec: 60 },
    { name: "Dumbbell Bicep Curl", muscle: "Biceps", mode: "reps", sets: 3, reps: 10, weight: 12, durationSec: 45, restSec: 60 },
    { name: "Hammer Curls", muscle: "Biceps", mode: "reps", sets: 3, reps: 12, weight: 12, durationSec: 45, restSec: 60 },
    { name: "Seated Palm-Up Barbell Wrist Curl", muscle: "Forearms", mode: "reps", sets: 3, reps: 15, weight: 10, durationSec: 45, restSec: 45 },
    { name: "Triceps Pushdown - Rope Attachment", muscle: "Triceps", mode: "reps", sets: 3, reps: 12, weight: 20, durationSec: 45, restSec: 60 },
    { name: "Barbell Squat", muscle: "Legs", mode: "reps", sets: 4, reps: 8, weight: 60, durationSec: 45, restSec: 120 },
    { name: "Romanian Deadlift", muscle: "Legs", mode: "reps", sets: 3, reps: 10, weight: 50, durationSec: 45, restSec: 90 },
    { name: "Leg Press", muscle: "Legs", mode: "reps", sets: 3, reps: 12, weight: 100, durationSec: 45, restSec: 90 },
    { name: "Flat Bench Lying Leg Raise", muscle: "Abs", mode: "reps", sets: 3, reps: 15, weight: 0, durationSec: 45, restSec: 60 },
    { name: "Plank", muscle: "Abs", mode: "timer", sets: 1, reps: 1, weight: 0, durationSec: 60, restSec: 45 },
    { name: "Crunches", muscle: "Abs", mode: "reps", sets: 3, reps: 20, weight: 0, durationSec: 45, restSec: 45 }
  ];

  const ALIAS = { db: "dumbbell", bb: "barbell", ohp: "shoulder press", rdl: "romanian deadlift", tri: "triceps", tricep: "triceps", bi: "bicep", biceps: "bicep", ab: "abdominal", abs: "abdominals", pushup: "pushups", pullup: "pullups", fly: "flyes", flies: "flyes", curl: "curl", curls: "curl", row: "row" };
  const MUSCLE_SYN = { chest: ["chest", "pectorals"], back: ["lats", "middle back", "lower back", "traps"], shoulders: ["shoulders", "deltoids"], biceps: ["biceps"], triceps: ["triceps"], forearms: ["forearms"], arms: ["biceps", "triceps", "forearms"], legs: ["quadriceps", "hamstrings", "glutes", "calves"], abs: ["abdominals"], cardio: ["quadriceps", "calves"] };

  const S = () => window.FF?.Storage;
  const M = () => window.FF?.Media;
  const U = () => window.FF?.Utils;
  const T = () => window.NexoraThemes;
  const esc = (v) => U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? "");
  const todayKeyStr = (d = new Date()) => U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10);
  const tokens = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean).flatMap((w) => (ALIAS[w] ? ALIAS[w].split(" ") : [w]));

  function inferMuscle(name) {
    const t = String(name || "").toLowerCase();
    if (/bench|chest|pec|fly|push.?up|dip|crossover/.test(t)) return "Chest";
    if (/row|deadlift|pull.?up|lat|chin|back/.test(t)) return "Back";
    if (/shoulder|delt|overhead|ohp|lateral|raise|face.?pull/.test(t)) return "Shoulders";
    if (/wrist|forearm/.test(t)) return "Forearms";
    if (/bicep|hammer|preacher|curl/.test(t) && !/leg|ham/.test(t)) return "Biceps";
    if (/tricep|skull|pushdown|extension|kickback/.test(t)) return "Triceps";
    if (/squat|leg|lunge|calf|quad|ham|rdl|glute/.test(t)) return "Legs";
    if (/ab|crunch|plank|core|sit.?up|leg raise/.test(t)) return "Abs";
    if (/run|walk|cycle|cardio|hiit|jump/.test(t)) return "Cardio";
    return "Chest";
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
          const slim = data.filter((e) => e?.name && e.images?.length).map((e) => ({ id: e.id, name: e.name, pm: e.primaryMuscles || [], eq: e.equipment || "", imgs: e.images.slice(0, 2), local: url === LOCAL_CATALOG }));
          if (slim.length) { catalogCache = slim; return slim; }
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
    const qc = String(query).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const qt = Array.from(new Set(tokens(query)));
    if (!qt.length) return null;
    const eqW = ["barbell", "dumbbell", "cable", "machine", "kettlebell", "band", "smith"], qEq = qt.filter((t) => eqW.includes(t));
    const expM = MUSCLE_SYN[String(muscle || "").toLowerCase()] || [];
    let best = null, bestS = 0;
    for (const it of catalog) {
      if (it.name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() === qc) return it;
      const iset = new Set(tokens(it.name)); let ov = 0; for (const t of qt) if (iset.has(t)) ov++;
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
      document.querySelectorAll("img[data-f0][data-f1]").forEach((img) => {
        const next = frameIdx === 0 ? img.dataset.f0 : img.dataset.f1;
        if (next && img.getAttribute("src") !== next) img.setAttribute("src", next);
      });
    }, 850);
  }

  async function resolveVisualForElement(el, name, muscle, customKey) {
    if (!el) return;
    if (customKey) {
      const u = await M()?.getImage?.(customKey);
      if (u) { el.innerHTML = `<img src="${u}" alt="${esc(name)}"/>`; return; }
    }
    // Check optional custom 3D anatomical PNG pack (assets/exercises/<slug>-0.png)
    const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const c0 = `assets/exercises/${slug}-0.png`, c1 = `assets/exercises/${slug}-1.png`;
    const probe = new Image();
    probe.onload = () => { el.innerHTML = `<img src="${c0}" data-f0="${c0}" data-f1="${c1}" alt="${esc(name)}"/>`; };
    probe.onerror = async () => {
      const cat = await loadCatalog(), m = findMatch(name, muscle || inferMuscle(name), cat);
      if (m?.imgs?.length) {
        const base = m.local ? LOCAL_IMG_BASE : IMG_CDN_BASE;
        const f0 = base + m.imgs[0], f1 = m.imgs[1] ? (base + m.imgs[1]) : f0;
        el.innerHTML = `<img src="${f0}" data-f0="${f0}" data-f1="${f1}" alt="${esc(name)}"/>`;
      }
    };
    probe.src = c0;
  }

  function hydrateThumbnails() {
    startFrameLoop();
    document.querySelectorAll(".ex-thumb-circle[data-ex-name]").forEach((node) => {
      node.onclick = (e) => { e.stopPropagation(); openExerciseDetailModal(node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom); };
      resolveVisualForElement(node, node.dataset.exName, node.dataset.exMuscle, node.dataset.exCustom);
    });
  }

  function openExerciseDetailModal(name, muscle, customKey) {
    U()?.openModal({
      title: name,
      bodyHtml: `<div style="display:flex;flex-direction:column;align-items:center;gap:0.85rem;text-align:center;"><div id="nx-ex-big" class="nx-player-media" style="width:220px;height:220px;">${esc(muscle.slice(0, 2).toUpperCase())}</div><span class="workout-tag-pill">Target: ${esc(muscle)}</span><p style="margin:0;font-size:0.82rem;color:var(--ink-soft);">Control the lowering phase smoothly for 2 seconds and keep steady posture.</p></div>`,
      onOpen: (b) => resolveVisualForElement(b.querySelector("#nx-ex-big"), name, muscle, customKey)
    });
  }

  function thumbHtml(ex) {
    const m = ex.muscle || inferMuscle(ex.name);
    return `<div class="ex-thumb-circle" data-ex-name="${esc(ex.name)}" data-ex-muscle="${esc(m)}" ${ex.customImgKey ? `data-ex-custom="${esc(ex.customImgKey)}"` : ""}>${esc(m.slice(0, 2).toUpperCase())}</div>`;
  }

  // --- STEP COUNTER SYNC + OPTIONAL MEDIAPIPE AI REP COUNTER ---
  async function syncHardwareSteps() {
    const n = window.Capacitor?.Plugins?.NexoraNative; if (!n?.getDailySteps) return;
    try { const r = await n.getDailySteps(); if (r?.steps >= 0) S().updateState((st) => { st.analytics.stepsByDate[todayKeyStr()] = r.steps; }); } catch (_) {}
  }

  async function openAiRepCounter() {
    let stream = null, running = true, reps = 0, down = false;
    U()?.openModal({
      title: "AI Camera Rep Counter (Offline)",
      bodyHtml: `<div style="display:flex;flex-direction:column;align-items:center;gap:0.75rem;"><video id="mp-vid" autoplay playsinline muted style="width:100%;max-height:240px;border-radius:14px;background:#000;object-fit:cover;"></video><div style="font-family:var(--font-mono);font-size:2.4rem;font-weight:800;color:var(--accent-primary);" id="mp-reps">0 REPS</div><div id="mp-st" style="font-size:0.78rem;color:var(--taupe);">Loading offline MediaPipe Pose model...</div><button type="button" class="btn btn-ghost btn-sm" id="mp-stop">Close Camera</button></div>`,
      onOpen: async (b) => {
        const stEl = b.querySelector("#mp-st"), repEl = b.querySelector("#mp-reps"), vid = b.querySelector("#mp-vid");
        const cleanup = () => { running = false; stream?.getTracks().forEach((t) => t.stop()); };
        b.querySelector("#mp-stop").onclick = () => { cleanup(); U()?.closeModal?.(); };
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
          vid.srcObject = stream;
          const mod = await import("./assets/mediapipe/vision_bundle.mjs");
          const fileset = await mod.FilesetResolver.forVisionTasks("./assets/mediapipe/wasm");
          const landmarker = await mod.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: "./assets/mediapipe/pose_landmarker_heavy.task", delegate: "GPU" },
            runningMode: "VIDEO", numPoses: 1
          });
          stEl.textContent = "Tracking joints live — do squats or push-ups!";
          const loop = () => {
            if (!running) return;
            if (vid.readyState >= 2) {
              const res = landmarker.detectForVideo(vid, performance.now());
              const lm = res?.landmarks?.[0];
              if (lm && lm[11] && lm[13] && lm[15]) {
                const elbowY = lm[13].y, shY = lm[11].y;
                if (!down && shY > elbowY - 0.03) down = true;
                else if (down && shY < elbowY - 0.08) { down = false; reps++; repEl.textContent = `${reps} REPS`; U()?.haptic?.(14); T()?.playThemeSfx?.("check"); }
              }
            }
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);
        } catch (err) {
          stEl.textContent = "Camera/Pose model available inside full APK build with Camera permission.";
        }
      }
    });
  }

  // --- GUIDED 1-EXERCISE-AT-A-TIME PLAYER ---
  function startPlanWorkout(planId) {
    const f = S().getState().fitness, plan = (f.plans || []).find((p) => p.id === planId); if (!plan || !plan.exercises?.length) return;
    const prs = f.prRecords || {};
    summaryData = null;
    activeSession = {
      planId: plan.id, planName: plan.name, startedAt: Date.now(), exIdx: 0, setIdx: 0,
      phase: "exercise", // 'exercise' | 'rest'
      restRem: 0, restTotal: 60, holdRem: 0, holdRunning: false,
      exercises: plan.exercises.map((ex) => ({
        name: ex.name, muscle: ex.muscle || inferMuscle(ex.name), mode: ex.mode || (/plank|hold|wall sit/i.test(ex.name) ? "timer" : "reps"),
        customImgKey: ex.customImgKey || "", durationSec: Number(ex.durationSec) || 60, restSec: Number(ex.restSec) || 75, prevPr: Number(prs[ex.name] || 0),
        sets: Array.from({ length: Math.max(1, ex.mode === "timer" ? 1 : Number(ex.sets) || 3) }, () => ({ weight: Number(ex.weight) || 0, reps: Number(ex.reps) || 10, durationSec: Number(ex.durationSec) || 60, done: false }))
      }))
    };
    const firstEx = activeSession.exercises[0];
    if (firstEx.mode === "timer") activeSession.holdRem = firstEx.durationSec;
    clearTimers();
    elapsedIv = setInterval(() => {
      const el = document.getElementById("wf-live-clock"); if (!el || !activeSession) return;
      const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
      el.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    }, 1000);
    render();
  }

  function clearTimers() {
    clearInterval(elapsedIv); clearInterval(restIv); clearInterval(holdIv);
    elapsedIv = restIv = holdIv = null;
  }

  function advanceAfterSet() {
    const ex = activeSession.exercises[activeSession.exIdx];
    const isLastSetOfEx = activeSession.setIdx >= ex.sets.length - 1;
    const isLastEx = activeSession.exIdx >= activeSession.exercises.length - 1;

    if (isLastSetOfEx && isLastEx) {
      finishWorkoutLog(activeSession.planId, activeSession.planName, activeSession.exercises, "workout");
      return;
    }

    // Enter dedicated Rest Screen
    activeSession.phase = "rest";
    activeSession.restTotal = Math.max(10, ex.restSec || 60);
    activeSession.restRem = activeSession.restTotal;
    clearInterval(holdIv); activeSession.holdRunning = false;

    clearInterval(restIv);
    restIv = setInterval(() => {
      if (!activeSession || activeSession.phase !== "rest") return;
      activeSession.restRem--;
      const clk = document.getElementById("wf-rest-dial-slot");
      if (clk && T()?.renderGauge) clk.innerHTML = T().renderGauge((activeSession.restRem / activeSession.restTotal) * 100, { size: 170, centerText: `${activeSession.restRem}s`, subText: "REST" });
      if (activeSession.restRem <= 0) skipRestAndAdvance();
    }, 1000);
    render();
  }

  function skipRestAndAdvance() {
    clearInterval(restIv); restIv = null;
    if (!activeSession) return;
    const curEx = activeSession.exercises[activeSession.exIdx];
    if (activeSession.setIdx < curEx.sets.length - 1) {
      activeSession.setIdx++;
    } else if (activeSession.exIdx < activeSession.exercises.length - 1) {
      activeSession.exIdx++;
      activeSession.setIdx = 0;
    }
    const nextEx = activeSession.exercises[activeSession.exIdx];
    activeSession.phase = "exercise";
    activeSession.holdRunning = false;
    activeSession.holdRem = nextEx.durationSec || 60;
    U()?.haptic?.(16); T()?.playThemeSfx?.("tap");
    render();
  }

  function renderGuidedPlayer(container) {
    const ex = activeSession.exercises[activeSession.exIdx];
    const set = ex.sets[activeSession.setIdx];
    const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
    const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

    if (activeSession.phase === "rest") {
      const hasNextSet = activeSession.setIdx < ex.sets.length - 1;
      const upNextLabel = hasNextSet ? `${ex.name} • Set ${activeSession.setIdx + 2}` : (activeSession.exercises[activeSession.exIdx + 1]?.name || "Finish");
      container.innerHTML = `
        <div class="home-section-header">
          <button type="button" class="btn btn-danger btn-sm" id="wf-leave">Leave Workout</button>
          <span class="header-date tabular-nums">ELAPSED <span id="wf-live-clock">${clock}</span></span>
        </div>
        <div class="glass-card nx-rest-screen">
          <div class="widget-label-badge">RECOVERY REST</div>
          <div id="wf-rest-dial-slot">${T().renderGauge((activeSession.restRem / activeSession.restTotal) * 100, { size: 170, centerText: `${activeSession.restRem}s`, subText: "REST" })}</div>
          <div class="glass-subcard" style="width:100%;">
            <div style="font-size:0.7rem;color:var(--taupe);text-transform:uppercase;">Up Next</div>
            <strong style="font-size:1.05rem;">${esc(upNextLabel)}</strong>
          </div>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="wf-r-m">-15s</button>
            <button type="button" class="btn btn-ghost btn-sm" id="wf-r-p">+15s</button>
            <button type="button" class="btn btn-primary" id="wf-r-skip">Skip Rest →</button>
          </div>
        </div>
      `;
      document.getElementById("wf-leave").onclick = confirmLeaveWorkout;
      document.getElementById("wf-r-m").onclick = () => { activeSession.restRem = Math.max(3, activeSession.restRem - 15); render(); };
      document.getElementById("wf-r-p").onclick = () => { activeSession.restRem += 15; activeSession.restTotal = Math.max(activeSession.restTotal, activeSession.restRem); render(); };
      document.getElementById("wf-r-skip").onclick = skipRestAndAdvance;
      return;
    }

    container.innerHTML = `
      <div class="home-section-header">
        <button type="button" class="btn btn-danger btn-sm" id="wf-leave">Leave Workout</button>
        <div class="header-date tabular-nums">EX ${activeSession.exIdx + 1}/${activeSession.exercises.length} • <span id="wf-live-clock">${clock}</span></div>
        <button type="button" class="btn btn-ghost btn-sm" id="wf-ai-cam">AI Reps</button>
      </div>
      ${T().renderBar(((activeSession.exIdx + (activeSession.setIdx / ex.sets.length)) / activeSession.exercises.length) * 100)}
      <div class="glass-card nx-player-stage">
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.25rem;">
          <span class="workout-tag-pill">${esc(ex.muscle)}${ex.prevPr ? ` • PR ${ex.prevPr}kg` : ""}</span>
          <h3 style="margin:0.2rem 0 0;font-family:var(--font-display);font-size:1.55rem;">${esc(ex.name)}</h3>
        </div>

        <div id="nx-guide-visual" class="nx-player-media">${esc(ex.muscle.slice(0, 2).toUpperCase())}</div>

        ${ex.mode === "timer" ? `
          <div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:0.75rem;">
            <div class="widget-label-badge">TIMED HOLD • SET ${activeSession.setIdx + 1} / ${ex.sets.length}</div>
            <div id="wf-hold-clock" class="nx-timer-big tabular-nums">${String(Math.floor(activeSession.holdRem / 60)).padStart(2, "0")}:${String(activeSession.holdRem % 60).padStart(2, "0")}</div>
            <div style="display:flex;gap:0.55rem;">
              <button type="button" class="btn btn-primary" id="wf-hold-toggle">${activeSession.holdRunning ? "Pause Timer" : "Start Timer"}</button>
              <button type="button" class="btn btn-ghost" id="wf-hold-done">Complete ✓</button>
            </div>
          </div>
        ` : `
          <div style="width:100%;display:flex;flex-direction:column;gap:0.75rem;">
            <div class="widget-label-badge">SET ${activeSession.setIdx + 1} OF ${ex.sets.length}</div>
            <div class="grid-2">
              <div class="glass-subcard"><div class="form-label">Weight (kg)</div><input type="number" id="wf-w-inp" class="input-field tabular-nums" style="text-align:center;font-size:1.15rem;font-weight:800;" value="${set.weight}" min="0" step="2.5"/></div>
              <div class="glass-subcard"><div class="form-label">Reps</div><input type="number" id="wf-r-inp" class="input-field tabular-nums" style="text-align:center;font-size:1.15rem;font-weight:800;" value="${set.reps}" min="1"/></div>
            </div>
            <button type="button" class="btn btn-primary" id="wf-set-done" style="width:100%;min-height:48px;font-size:0.95rem;">Complete Set ${activeSession.setIdx + 1} →</button>
          </div>
        `}
      </div>
    `;

    startFrameLoop();
    resolveVisualForElement(document.getElementById("nx-guide-visual"), ex.name, ex.muscle, ex.customImgKey);
    document.getElementById("wf-leave").onclick = confirmLeaveWorkout;
    document.getElementById("wf-ai-cam").onclick = openAiRepCounter;

    if (ex.mode === "timer") {
      document.getElementById("wf-hold-toggle").onclick = () => {
        activeSession.holdRunning = !activeSession.holdRunning;
        if (activeSession.holdRunning) {
          clearInterval(holdIv);
          holdIv = setInterval(() => {
            if (!activeSession || !activeSession.holdRunning) return;
            activeSession.holdRem = Math.max(0, activeSession.holdRem - 1);
            const hc = document.getElementById("wf-hold-clock");
            if (hc) hc.textContent = `${String(Math.floor(activeSession.holdRem / 60)).padStart(2, "0")}:${String(activeSession.holdRem % 60).padStart(2, "0")}`;
            if (activeSession.holdRem <= 0) { set.done = true; T()?.playThemeSfx?.("check"); U()?.haptic?.(20); advanceAfterSet(); }
          }, 1000);
        } else clearInterval(holdIv);
        render();
      };
      document.getElementById("wf-hold-done").onclick = () => { set.done = true; T()?.playThemeSfx?.("check"); U()?.haptic?.(16); advanceAfterSet(); };
    } else {
      document.getElementById("wf-w-inp").onchange = (e) => { set.weight = Number(e.target.value) || 0; };
      document.getElementById("wf-r-inp").onchange = (e) => { set.reps = Number(e.target.value) || 1; };
      document.getElementById("wf-set-done").onclick = () => {
        set.weight = Number(document.getElementById("wf-w-inp").value) || 0;
        set.reps = Number(document.getElementById("wf-r-inp").value) || 1;
        set.done = true;
        if (ex.prevPr > 0 && set.weight > ex.prevPr) U()?.showToast?.(`🏆 New PR: ${ex.name} ${set.weight}kg!`);
        T()?.playThemeSfx?.("check"); U()?.haptic?.(14);
        advanceAfterSet();
      };
    }
  }

  function confirmLeaveWorkout() {
    U()?.openModal({
      title: "Leave Workout?",
      bodyHtml: `<p style="margin:0;color:var(--ink-soft);">Save sets completed so far or discard this session?</p><div class="grid-2"><button type="button" class="btn btn-primary" id="lw-sv">Save Progress</button><button type="button" class="btn btn-danger" id="lw-ds">Discard</button></div>`,
      onOpen: (b) => {
        b.querySelector("#lw-sv").onclick = () => { U()?.closeModal?.(); finishWorkoutLog(activeSession.planId, activeSession.planName, activeSession.exercises, "workout"); };
        b.querySelector("#lw-ds").onclick = () => { U()?.closeModal?.(); activeSession = null; clearTimers(); render(); };
      }
    });
  }

  function calcTotalVolume(exercises) {
    return (exercises || []).reduce((s, ex) => s + (ex.sets || []).reduce((a, st) => (!st.done ? a : a + ((Number(st.weight) || 0) > 0 ? st.weight * st.reps : st.reps * 10)), 0), 0);
  }

  function finishWorkoutLog(planId, planName, exercises = null, type = "workout") {
    const today = todayKeyStr(), elapsedMins = activeSession ? Math.max(1, Math.round((Date.now() - activeSession.startedAt) / 60000)) : 20;
    let earnedFreeze = false, prsBroken = 0;
    const volume = exercises ? calcTotalVolume(exercises) : 0;
    const setsDone = (exercises || []).reduce((a, ex) => a + ex.sets.filter((s) => s.done).length, 0);

    S().updateState((st) => {
      const f = st.fitness; f.logs = f.logs || {}; f.prRecords = f.prRecords || {};
      const already = Boolean(f.logs[today]);
      if (exercises) exercises.forEach((ex) => (ex.sets || []).forEach((set) => {
        if (!set.done) return; const w = Number(set.weight) || 0;
        if (w > Number(f.prRecords[ex.name] || 0) && w > 0) { f.prRecords[ex.name] = w; prsBroken++; }
      }));
      f.logs[today] = { planId, planName: planName || "Session", type, volume, setsDone, durationMins: elapsedMins, exercises: exercises || [], completedAt: Date.now() };
      if (!already) { f.streak = (f.streak || 0) + 1; if (f.streak % 7 === 0) { f.freezeTokens = (f.freezeTokens || 0) + 1; earnedFreeze = true; } }
    });
    S().addXP(120 + prsBroken * 80);
    activeSession = null; clearTimers();
    summaryData = { planName, volume, setsDone, elapsedMins, prsBroken, earnedFreeze, calories: Math.round(elapsedMins * 6.8 + volume * 0.015) };
    U()?.haptic?.(22); U()?.playTone?.("chime");
    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function exportProofCardPng(data) {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1120;
    const ctx = c.getContext("2d"), th = T()?.getTheme?.() || {}, meta = T()?.getMeta?.() || {};
    const acc = th.dot || "#D4C4A8", sec = th.sec || "#55A88B";
    ctx.fillStyle = th.bg || "#090A0E"; ctx.fillRect(0, 0, 900, 1120);
    ctx.strokeStyle = acc; ctx.lineWidth = 6; ctx.strokeRect(28, 28, 844, 1064);
    ctx.fillStyle = acc; ctx.font = "bold 28px monospace"; ctx.fillText(meta.toast || "NEXORA", 72, 110);
    ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 56px sans-serif"; ctx.fillText(meta.trophyTitle || "WORKOUT COMPLETE", 72, 195);
    ctx.fillStyle = "#A1A1AA"; ctx.font = "bold 30px sans-serif"; ctx.fillText(data.planName, 72, 255);
    const stats = [["TOTAL VOLUME", `${data.volume.toLocaleString()} KG`], ["DURATION", `${data.elapsedMins} MIN`], ["SETS COMPLETED", `${data.setsDone}`], ["EST. CALORIES", `${data.calories} KCAL`], ["NEW PRs", `${data.prsBroken}`]];
    stats.forEach(([k, v], i) => {
      const y = 370 + i * 120;
      ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(72, y - 56, 756, 92);
      ctx.fillStyle = sec; ctx.font = "bold 22px monospace"; ctx.fillText(k, 102, y - 16);
      ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 40px sans-serif"; ctx.fillText(v, 102, y + 24);
    });
    ctx.fillStyle = acc; ctx.font = "bold 24px monospace"; ctx.fillText(`NEXORA OS • ${todayKeyStr()}`, 72, 1030);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `nexora-proof-${todayKeyStr()}.png`; a.click();
    U()?.showToast?.("Proof card PNG saved!");
  }

  function render() {
    const container = document.getElementById("view-fitness"); if (!container) return;
    if (activeSession) { renderGuidedPlayer(container); return; }
    if (summaryData) {
      const meta = T()?.getMeta?.() || {};
      container.innerHTML = `<div class="glass-card nx-trophy-card"><div style="color:var(--accent-primary);">${window.FF?.Icons?.trophy || "🏆"}</div><div class="widget-label-badge">${esc(meta.toast)}</div><h2 style="margin:0;font-family:var(--font-display);font-size:1.9rem;">${esc(meta.trophyTitle)}</h2><div style="color:var(--taupe);">${esc(summaryData.planName)}</div><div class="grid-2" style="width:100%;"><div class="glass-subcard"><div class="form-label">Volume</div><strong>${summaryData.volume.toLocaleString()} kg</strong></div><div class="glass-subcard"><div class="form-label">Duration</div><strong>${summaryData.elapsedMins} min</strong></div><div class="glass-subcard"><div class="form-label">Sets</div><strong>${summaryData.setsDone}</strong></div><div class="glass-subcard"><div class="form-label">Calories • PRs</div><strong>${summaryData.calories} • 🏆 ${summaryData.prsBroken}</strong></div></div><div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;"><button type="button" class="btn btn-primary" id="wf-proof">Save Proof Card PNG</button><button type="button" class="btn btn-ghost" id="wf-done-sum">Back to Fitness</button></div></div>`;
      document.getElementById("wf-proof").onclick = () => exportProofCardPng(summaryData);
      document.getElementById("wf-done-sum").onclick = () => { summaryData = null; render(); };
      return;
    }

    syncHardwareSteps();
    const st = S().getState(), f = st.fitness, plans = f.plans || [], logs = f.logs || {}, todayLog = logs[todayKeyStr()], doneToday = Boolean(todayLog);
    const steps = st.analytics?.stepsByDate?.[todayKeyStr()] || 0, stepGoal = st.analytics?.stepGoal || 8000;

    container.innerHTML = `
      <div class="home-section-header">
        <div class="section-title-row"><h2 class="home-section-title">Fitness</h2><div class="section-theme-stripe"></div></div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-fit-tools">1RM & Wt</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ Split</button>
        </div>
      </div>
      <div class="accountability-card glass-card">
        <div style="flex:1;min-width:190px;">
          <div class="accountability-badge">⚡ ${f.streak || 0} DAY STREAK • 🛡️ ${f.freezeTokens || 0} FREEZE • 👟 ${steps.toLocaleString()}/${stepGoal.toLocaleString()}</div>
          <h4 style="margin:0.15rem 0;font-family:var(--font-display);font-size:1.3rem;">${doneToday ? `${esc(todayLog.planName)} Done` : "Ready to Train"}</h4>
          <p style="margin:0;font-size:0.8rem;color:var(--ink-soft);">${doneToday ? `Volume: ${(todayLog.volume || 0).toLocaleString()} kg logged.` : "Guided 1-exercise player • 876 offline exercise photos."}</p>
        </div>
        <div style="display:flex;gap:0.4rem;">
          ${!doneToday ? `<button type="button" class="btn btn-primary btn-sm" id="btn-log-rec">Recovery</button><button type="button" class="btn btn-ghost btn-sm" id="btn-use-frz">Freeze</button>` : `<span class="workout-tag-pill">✓ Secured</span>`}
        </div>
      </div>
      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">7-Day Split</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">PRs & Radar</button>
      </div>
      <div id="fitness-horizon-slot">${renderHorizon(activeHorizon, plans, logs, f.prRecords || {})}</div>
    `;

    document.querySelectorAll(".horizon-btn").forEach((b) => b.onclick = () => { activeHorizon = b.dataset.horizon; render(); });
    document.getElementById("btn-log-rec")?.addEventListener("click", () => finishWorkoutLog("recovery", "Active Recovery", null, "recovery"));
    document.getElementById("btn-use-frz")?.addEventListener("click", () => { if ((f.freezeTokens || 0) <= 0) return U()?.showToast?.("No Freeze tokens left"); S().updateState((x) => { x.fitness.freezeTokens--; x.fitness.logs[todayKeyStr()] = { planId: "freeze", planName: "Streak Freeze", type: "freeze", volume: 0 }; }); render(); });
    document.getElementById("btn-fit-tools")?.addEventListener("click", openToolsModal);
    document.getElementById("btn-add-workout")?.addEventListener("click", () => openNewWorkoutModal());
    document.querySelectorAll("[data-start-plan]").forEach((b) => b.onclick = () => startPlanWorkout(b.dataset.startPlan));
    document.querySelectorAll("[data-edit-plan]").forEach((b) => b.onclick = () => openNewWorkoutModal(b.dataset.editPlan));
    document.querySelectorAll("[data-del-plan]").forEach((b) => b.onclick = () => { S().updateState((x) => { x.fitness.plans = x.fitness.plans.filter((p) => p.id !== b.dataset.delPlan); }); render(); });
    hydrateThumbnails();
  }

  function renderRadar(plans, logs) {
    const c = { Chest: 1, Back: 1, Shoulders: 1, Legs: 1, Arms: 1, Abs: 1 };
    const bkt = (m) => (m === "Biceps" || m === "Triceps" || m === "Forearms") ? "Arms" : c[m] !== undefined ? m : "Abs";
    plans.forEach((p) => (p.exercises || []).forEach((e) => { c[bkt(e.muscle || inferMuscle(e.name))] += Number(e.sets) || 3; }));
    Object.values(logs).forEach((l) => (l.exercises || []).forEach((e) => { c[bkt(e.muscle || inferMuscle(e.name))] += (e.sets || []).filter((s) => s.done).length; }));
    const keys = Object.keys(c), max = Math.max(...Object.values(c), 8);
    const pts = keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2, r = 16 + (c[k] / max) * 58; return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    return `<svg viewBox="0 0 200 200" style="width:180px;height:180px;display:block;margin:0 auto;"><circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.14)"/><polygon points="${pts}" fill="rgba(var(--primary-rgb),0.28)" stroke="var(--accent-primary)" stroke-width="2"/>${keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return `<text x="${100 + 88 * Math.cos(a)}" y="${100 + 88 * Math.sin(a)}" text-anchor="middle" dominant-baseline="middle" fill="var(--taupe)" font-size="9" font-weight="700">${k}</text>`; }).join("")}</svg>`;
  }

  function renderHorizon(horizon, plans, logs, prs) {
    const tk = todayKeyStr();
    if (horizon === "date") {
      return plans.map((p) => `
        <div class="glass-card" style="padding:1rem;margin-bottom:0.8rem;">
          <div class="flex-between" style="margin-bottom:0.65rem;flex-wrap:wrap;">
            <div><div style="font-weight:700;font-size:1.02rem;">${esc(p.name)}</div><div style="display:flex;gap:0.4rem;margin-top:0.2rem;"><span class="workout-tag-pill">${esc(p.focus || "Strength")}</span><span style="font-size:0.72rem;color:var(--taupe);">⏱ ${esc(p.duration || "45m")}</span></div></div>
            <div style="display:flex;gap:0.35rem;"><button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${logs[tk]?.planId === p.id ? "Again" : "Start"}</button><button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.edit || "✎"}</button><button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.trash || "×"}</button></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${(p.exercises || []).map((ex) => `<div style="display:flex;align-items:center;gap:0.75rem;padding:0.45rem 0.55rem;border-radius:var(--radius-sm);background:var(--surface-sub);border:1px solid var(--surface-border);">${thumbHtml(ex)}<div style="min-width:0;flex:1;"><div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div><div style="font-size:0.74rem;color:var(--taupe);">${ex.mode === "timer" ? `${ex.durationSec || 60}s Timer` : `${ex.sets}×${ex.reps}${ex.weight ? ` • ${ex.weight} kg` : ""}`} • ${esc(ex.muscle || inferMuscle(ex.name))}</div></div></div>`).join("")}
          </div>
        </div>`).join("") || `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">Tap "+ Split" to build a workout.</div>`;
    }
    if (horizon === "weeks") {
      const now = new Date(); let done = 0;
      const cells = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i)), log = logs[todayKeyStr(d)]; if (log) done++;
        return `<div class="fitness-day-cell" style="border-color:${log ? "var(--accent-secondary)" : "var(--surface-border)"};"><span style="font-size:0.7rem;color:var(--taupe);font-weight:700;">${d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}</span><span style="font-size:0.58rem;padding:0.16rem 0.25rem;border-radius:999px;margin-top:0.32rem;font-weight:800;background:${log ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${log ? "var(--accent-tertiary)" : "var(--ink-muted)"};">${log ? "OK" : "—"}</span></div>`;
      }).join("");
      return `<div class="fitness-week-grid">${cells}</div><div class="glass-card" style="padding:1rem;"><strong>Weekly Adherence: ${done}/7 days</strong></div>`;
    }
    const prList = Object.entries(prs);
    return `<div class="glass-card" style="padding:1.1rem;margin-bottom:0.8rem;"><div class="widget-label-badge">Muscle Balance Radar</div>${renderRadar(plans, logs)}</div><div class="glass-card" style="padding:1.1rem;"><div class="widget-label-badge" style="margin-bottom:0.45rem;">PR Vault & 1RM</div>${prList.length ? prList.map(([n, w]) => `<div class="flex-between" style="padding:0.4rem 0;border-bottom:1px solid var(--surface-border);"><strong>${esc(n)}</strong><span class="pr-badge tabular-nums">🏆 ${w}kg (1RM ~${Math.round(w * (1 + 5 / 30))}kg)</span></div>`).join("") : `<div style="font-size:0.8rem;color:var(--taupe);">Complete sets in Guided Player to log PRs.</div>`}</div>`;
  }

  function openToolsModal() {
    const bw = S().getState().fitness.bodyWeights || [];
    U()?.openModal({
      title: "1RM Calculator & Weight",
      bodyHtml: `<div class="glass-subcard"><div class="grid-2"><input id="rw" type="number" class="input-field" value="60"/><input id="rr" type="number" class="input-field" value="8"/></div><div id="ro" style="font-weight:800;color:var(--accent-primary);margin-top:0.5rem;">Est. 1RM: 76 kg</div></div><form id="bwf" class="glass-subcard" style="display:flex;gap:0.45rem;"><input id="bwi" type="number" step="0.1" class="input-field" placeholder="Body weight kg" required/><button class="btn btn-primary btn-sm">Log</button></form><div style="font-size:0.78rem;color:var(--taupe);">${bw.length ? `Latest: ${bw[0].weight} kg (${bw[0].date})` : "No logs yet"}</div>`,
      onOpen: (b) => {
        const w = b.querySelector("#rw"), r = b.querySelector("#rr"), o = b.querySelector("#ro");
        const u = () => { const wn = Number(w.value) || 0, rn = Number(r.value) || 0; o.textContent = `Est. 1RM: ${rn === 1 ? wn : Math.round(wn * (1 + rn / 30))} kg`; };
        w.oninput = u; r.oninput = u;
        b.querySelector("#bwf").onsubmit = (e) => { e.preventDefault(); const v = Number(b.querySelector("#bwi").value); if (v) { S().updateState((st) => { st.fitness.bodyWeights = st.fitness.bodyWeights || []; st.fitness.bodyWeights.unshift({ date: todayKeyStr(), weight: v }); }); U()?.showToast?.(`Logged ${v} kg`); openToolsModal(); } };
      }
    });
  }

  async function openNewWorkoutModal(planId = null) {
    const existing = planId ? S().getState().fitness.plans.find((p) => p.id === planId) : null;
    let draft = existing ? existing.exercises.map((e) => ({ ...e })) : [], q = "", customImg = "", exMode = "reps";
    const catalog = await loadCatalog();
    U()?.openModal({
      title: existing ? "Edit Split" : "Create Workout Split",
      bodyHtml: `
        <form id="fpw" style="display:flex;flex-direction:column;gap:0.8rem;">
          <input id="wn" class="input-field" value="${esc(existing?.name || "")}" placeholder="Split Name *" required/>
          <div class="grid-2"><input id="wf" class="input-field" value="${esc(existing?.focus || "")}" placeholder="Focus"/><input id="wt" class="input-field" value="${esc(existing?.duration || "50m")}" placeholder="Duration"/></div>
          <div id="wdr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>
          <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.5rem;">
            <div class="widget-label-badge">Exercise Mode (Strictly Separated)</div>
            <div class="segmented-pill-row"><button type="button" class="segmented-pill-item active" data-em="reps">Reps & Weight</button><button type="button" class="segmented-pill-item" data-em="timer">Countdown Timer</button></div>
            <input id="wsq" class="input-field" placeholder="Search 876 exercises or type custom..."/>
            <div id="wsl" style="display:flex;flex-direction:column;gap:0.35rem;max-height:135px;overflow-y:auto;"></div>
            <div id="w-reps-box" class="grid-3"><input id="cs" type="number" class="input-field" value="3" placeholder="Sets"/><input id="cr" type="number" class="input-field" value="10" placeholder="Reps"/><input id="cw" type="number" class="input-field" value="20" placeholder="Kg"/></div>
            <div id="w-time-box" class="hidden"><input id="cd" type="number" class="input-field" value="60" placeholder="Countdown seconds"/></div>
            <input id="cimg" type="file" class="input-field" accept="image/*"/>
            <button type="button" id="cadd" class="btn btn-ghost btn-sm">+ Add Typed Custom Exercise</button>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Save Split"}</button>
        </form>
      `,
      onOpen: (b) => {
        const drEl = b.querySelector("#wdr"), slEl = b.querySelector("#wsl");
        b.querySelectorAll("[data-em]").forEach((mBtn) => mBtn.onclick = () => {
          exMode = mBtn.dataset.em;
          b.querySelectorAll("[data-em]").forEach((x) => x.classList.toggle("active", x.dataset.em === exMode));
          b.querySelector("#w-reps-box").classList.toggle("hidden", exMode !== "reps");
          b.querySelector("#w-time-box").classList.toggle("hidden", exMode !== "timer");
        });
        const drawDraft = () => {
          drEl.innerHTML = draft.map((e, i) => `<div class="catalog-widget-card" style="padding:0.45rem 0.65rem;"><span style="font-size:0.84rem;font-weight:700;">${esc(e.name)} <small style="color:var(--taupe);">${e.mode === "timer" ? `${e.durationSec}s` : `${e.sets}×${e.reps} ${e.weight}kg`}</small></span><button type="button" class="btn btn-danger btn-sm" data-rm="${i}">×</button></div>`).join("");
          drEl.querySelectorAll("[data-rm]").forEach((x) => x.onclick = () => { draft.splice(Number(x.dataset.rm), 1); drawDraft(); });
        };
        const mkEx = (nm, key = "") => ({ id: U().uid("ex"), name: nm, muscle: inferMuscle(nm), mode: exMode, customImgKey: key, sets: Number(b.querySelector("#cs").value) || 3, reps: Number(b.querySelector("#cr").value) || 10, weight: Number(b.querySelector("#cw").value) || 0, durationSec: Number(b.querySelector("#cd").value) || 60, restSec: 75 });
        const drawSearch = () => {
          const ql = q.trim().toLowerCase(), pool = catalog.length ? catalog : CORE_LIBRARY;
          const hits = pool.filter((e) => !ql || e.name.toLowerCase().includes(ql)).slice(0, 14);
          slEl.innerHTML = hits.map((e) => `<button type="button" class="ff-select-opt" data-pk="${esc(e.name)}" style="padding:0.48rem 0.7rem;font-size:0.8rem;"><span>${esc(e.name)}</span><span style="color:var(--accent-primary);">+ Add</span></button>`).join("");
          slEl.querySelectorAll("[data-pk]").forEach((x) => x.onclick = () => { draft.push(mkEx(x.dataset.pk)); drawDraft(); });
        };
        b.querySelector("#cimg").onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { customImg = r.result; }; r.readAsDataURL(f); };
        b.querySelector("#cadd").onclick = async () => {
          const nm = b.querySelector("#wsq").value.trim(); if (!nm) return;
          let key = ""; if (customImg) { key = `ex_${U().uid("i")}`; await M()?.saveImage?.(key, customImg); customImg = ""; }
          draft.push(mkEx(nm, key)); b.querySelector("#wsq").value = ""; drawDraft();
        };
        b.querySelector("#wsq").oninput = (e) => { q = e.target.value; drawSearch(); };
        drawDraft(); drawSearch();
        b.querySelector("#fpw").onsubmit = (e) => {
          e.preventDefault();
          const name = b.querySelector("#wn").value.trim(), focus = b.querySelector("#wf").value.trim() || "Strength", duration = b.querySelector("#wt").value.trim() || "45m";
          if (!draft.length) draft.push(mkEx("Barbell Bench Press - Medium Grip"));
          S().updateState((st) => {
            if (existing) { const p = st.fitness.plans.find((x) => x.id === existing.id); if (p) Object.assign(p, { name, focus, duration, exercises: draft }); }
            else st.fitness.plans.unshift({ id: U().uid("plan"), name, focus, duration, exercises: draft });
          });
          U()?.closeModal?.(); U()?.showToast?.("Split saved"); render();
        };
      }
    });
  }

  return { init: render, getStreak: () => S().getState().fitness.streak || 0, getLogs: () => S().getState().fitness.logs || {}, todayKeyStr, openNewWorkoutModal, startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
