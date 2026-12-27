/**
 * Nexora Pro Workout Tracker (V8.0)
 * - Auto-matches ANY exercise to the 876-exercise free-exercise-db catalog (jsDelivr CDN + IndexedDB offline cache)
 * - Strict token + equipment + muscle confidence scoring (never shows wrong exercise for low-confidence names)
 * - Smooth 2-frame animated demonstration loop (Start 0.jpg <-> Finish 1.jpg) inside crisp white circles
 * - Live Workout Player, Auto Rest Timer, Set Checkboxes, PR Vault, 1RM Calculator, Muscle Radar & Body Weight Log
 * - Overflow-safe 7-Day Split grid
 */

const NexoraFitness = (function () {
  const CATALOG_CDN = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json";
  const IMG_CDN_BASE = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
  const CATALOG_CACHE_KEY = "nexora_exdb_catalog_v1";

  let activeHorizon = "date"; // 'date' | 'weeks' | 'months'
  let activeSession = null;
  let workoutElapsedInterval = null;
  let restTimerInterval = null;
  let restRemaining = 0;
  let animInterval = null;
  let animFrameToggle = 0;
  let catalogPromise = null;
  let catalogCache = null;

  const MUSCLE_GROUPS = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Forearms", "Legs", "Abs", "Cardio"];

  const CORE_LIBRARY = [
    { name: "Barbell Bench Press - Medium Grip", label: "Bench Press", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 },
    { name: "Incline Dumbbell Press", label: "Incline DB Press", muscle: "Chest", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Cable Crossover", label: "Cable Flies", muscle: "Chest", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Pushups", label: "Push-Ups", muscle: "Chest", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "One-Arm Dumbbell Row", label: "One-Arm DB Row", muscle: "Back", sets: 3, reps: 10, weight: 24, restSec: 75 },
    { name: "Bent Over Two-Dumbbell Row", label: "Bent-Over DB Row", muscle: "Back", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Barbell Deadlift", label: "Deadlift", muscle: "Back", sets: 3, reps: 5, weight: 80, restSec: 120 },
    { name: "Pullups", label: "Pull-Ups", muscle: "Back", sets: 4, reps: 8, weight: 0, restSec: 90 },
    { name: "Wide-Grip Lat Pulldown", label: "Lat Pulldown", muscle: "Back", sets: 4, reps: 10, weight: 45, restSec: 75 },
    { name: "Dumbbell Shoulder Press", label: "Shoulder Press", muscle: "Shoulders", sets: 4, reps: 10, weight: 16, restSec: 75 },
    { name: "Side Lateral Raise", label: "Lateral Raises", muscle: "Shoulders", sets: 4, reps: 15, weight: 8, restSec: 60 },
    { name: "Face Pull", label: "Face Pulls", muscle: "Shoulders", sets: 3, reps: 15, weight: 18, restSec: 60 },
    { name: "Dumbbell Bicep Curl", label: "Dumbbell Curl", muscle: "Biceps", sets: 3, reps: 10, weight: 12, restSec: 60 },
    { name: "Hammer Curls", label: "Hammer Curl", muscle: "Biceps", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Seated Palm-Up Barbell Wrist Curl", label: "Wrist Curl", muscle: "Forearms", sets: 3, reps: 15, weight: 10, restSec: 45 },
    { name: "Triceps Pushdown - Rope Attachment", label: "Tricep Pushdown", muscle: "Triceps", sets: 3, reps: 12, weight: 20, restSec: 60 },
    { name: "Barbell Squat", label: "Barbell Squat", muscle: "Legs", sets: 4, reps: 8, weight: 60, restSec: 120 },
    { name: "Romanian Deadlift", label: "Romanian Deadlift", muscle: "Legs", sets: 3, reps: 10, weight: 50, restSec: 90 },
    { name: "Leg Press", label: "Leg Press", muscle: "Legs", sets: 3, reps: 12, weight: 100, restSec: 90 },
    { name: "Flat Bench Lying Leg Raise", label: "Leg Raise", muscle: "Abs", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "Plank", label: "Plank Hold", muscle: "Abs", sets: 3, reps: 60, weight: 0, restSec: 45 },
    { name: "Crunches", label: "Crunches", muscle: "Abs", sets: 3, reps: 20, weight: 0, restSec: 45 }
  ];

  const ALIAS_MAP = {
    "db": "dumbbell", "bb": "barbell", "kb": "kettlebell", "ohp": "shoulder press",
    "rdl": "romanian deadlift", "lat": "lat", "tri": "triceps", "tricep": "triceps",
    "bi": "bicep", "biceps": "bicep", "ab": "abdominal", "abs": "abdominals",
    "pushup": "pushups", "pushups": "pushups", "pullup": "pullups", "pullups": "pullups",
    "fly": "flyes", "flies": "flyes", "curl": "curl", "curls": "curl",
    "row": "row", "rows": "row", "bench": "bench press", "squat": "squat"
  };

  const MUSCLE_SYNONYMS = {
    "chest": ["chest", "pectorals"],
    "back": ["lats", "middle back", "lower back", "traps"],
    "shoulders": ["shoulders", "deltoids"],
    "biceps": ["biceps"],
    "triceps": ["triceps"],
    "forearms": ["forearms"],
    "arms": ["biceps", "triceps", "forearms"],
    "legs": ["quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"],
    "abs": ["abdominals"],
    "core": ["abdominals", "lower back"],
    "cardio": ["quadriceps", "calves", "hamstrings"]
  };

  function S() { return window.FF?.Storage; }
  function M() { return window.FF?.Media; }
  function U() { return window.FF?.Utils; }
  function T() { return window.NexoraThemes; }
  function esc(v) { return U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ""); }
  function todayKeyStr(d = new Date()) { return U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10); }

  function normalizeTokens(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .flatMap((tok) => (ALIAS_MAP[tok] ? ALIAS_MAP[tok].split(" ") : [tok]));
  }

  function inferMuscleFromName(name) {
    const t = String(name || "").toLowerCase();
    if (/bench|chest|pec|fly|push.?up|dip|crossover/.test(t)) return "Chest";
    if (/row|deadlift|pull.?up|lat|chin|back/.test(t)) return "Back";
    if (/shoulder|delt|overhead|ohp|lateral|raise|face.?pull|arnold/.test(t)) return "Shoulders";
    if (/wrist|forearm/.test(t)) return "Forearms";
    if (/bicep|hammer|preacher|curl/.test(t) && !/leg|ham/.test(t)) return "Biceps";
    if (/tricep|skull|pushdown|extension|kickback/.test(t)) return "Triceps";
    if (/squat|leg|lunge|calf|quad|ham|rdl|glute|hip/.test(t)) return "Legs";
    if (/ab|crunch|plank|core|sit.?up|russian|leg raise/.test(t)) return "Abs";
    if (/run|walk|cycle|cardio|hiit|jump|skip/.test(t)) return "Cardio";
    return "Chest";
  }

  async function loadCatalog() {
    if (catalogCache) return catalogCache;
    if (catalogPromise) return catalogPromise;

    catalogPromise = (async () => {
      try {
        const cached = await M()?.getImage?.(CATALOG_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 100) {
            catalogCache = parsed;
            return catalogCache;
          }
        }
      } catch (_) {}

      try {
        const res = await fetch(CATALOG_CDN);
        if (!res.ok) throw new Error("CDN fetch failed");
        const data = await res.json();
        const slim = data
          .filter((e) => e && e.name && Array.isArray(e.images) && e.images.length > 0)
          .map((e) => ({
            id: e.id,
            name: e.name,
            pm: e.primaryMuscles || [],
            eq: e.equipment || "",
            imgs: e.images.slice(0, 2)
          }));
        catalogCache = slim;
        await M()?.saveImage?.(CATALOG_CACHE_KEY, JSON.stringify(slim));
        return slim;
      } catch (_) {
        return [];
      }
    })();

    return catalogPromise;
  }

  // Strict matcher so wrong GIFs/images NEVER appear for unrelated exercises
  function findBestExerciseMatch(queryName, muscleHint, catalog) {
    if (!catalog || !catalog.length || !queryName) return null;
    const qClean = String(queryName).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const qTokens = Array.from(new Set(normalizeTokens(queryName)));
    if (!qTokens.length) return null;

    const eqWords = ["barbell", "dumbbell", "cable", "machine", "kettlebell", "band", "smith"];
    const qEq = qTokens.filter((t) => eqWords.includes(t));
    const expectedMuscles = MUSCLE_SYNONYMS[String(muscleHint || "").toLowerCase()] || [];

    let best = null;
    let bestScore = 0;

    for (const item of catalog) {
      const iClean = item.name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
      if (iClean === qClean) return item; // Exact match

      const iTokens = normalizeTokens(item.name);
      const iSet = new Set(iTokens);

      let overlap = 0;
      for (const t of qTokens) if (iSet.has(t)) overlap++;
      if (overlap === 0) continue;

      let score = (overlap / qTokens.length) * 65 + (overlap / iSet.size) * 25;

      // Require equipment alignment if specified
      if (qEq.length) {
        const eqMatch = qEq.some((eq) => iSet.has(eq) || item.eq.toLowerCase().includes(eq));
        score += eqMatch ? 12 : -40;
      }

      // Bonus/penalty for primary muscle agreement
      if (expectedMuscles.length && item.pm.length) {
        const musMatch = item.pm.some((m) => expectedMuscles.includes(m.toLowerCase()));
        score += musMatch ? 12 : -22;
      }

      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    // Strict confidence gate: never display a misleading unrelated photo
    return bestScore >= 58 ? best : null;
  }

  function startFrameLoop() {
    if (animInterval) clearInterval(animInterval);
    animInterval = setInterval(() => {
      if (document.hidden) return;
      animFrameToggle = animFrameToggle === 0 ? 1 : 0;
      document.querySelectorAll("img[data-f0][data-f1]").forEach((img) => {
        const next = animFrameToggle === 0 ? img.dataset.f0 : img.dataset.f1;
        if (next && img.getAttribute("src") !== next) img.setAttribute("src", next);
      });
    }, 950);
  }

  async function hydrateExerciseMedia() {
    startFrameLoop();
    const nodes = document.querySelectorAll(".ex-thumb-circle[data-ex-name]");
    if (!nodes.length) return;

    const catalog = await loadCatalog();
    for (const node of nodes) {
      const customKey = node.dataset.exCustom;
      if (customKey) {
        const customUrl = await M()?.getImage?.(customKey);
        if (customUrl) { node.innerHTML = `<img src="${customUrl}" alt="${esc(node.dataset.exName)}" />`; continue; }
      }

      const name = node.dataset.exName || "";
      const muscle = node.dataset.exMuscle || inferMuscleFromName(name);
      const match = findBestExerciseMatch(name, muscle, catalog);
      if (match && match.imgs?.length) {
        const f0 = IMG_CDN_BASE + match.imgs[0];
        const f1 = match.imgs[1] ? (IMG_CDN_BASE + match.imgs[1]) : f0;
        node.innerHTML = `<img src="${f0}" data-f0="${f0}" data-f1="${f1}" alt="${esc(name)}" loading="lazy" />`;
      }
    }
  }

  function thumbHtml(ex) {
    const m = ex.muscle || inferMuscleFromName(ex.name);
    const abbr = m.slice(0, 2).toUpperCase();
    return `<div class="ex-thumb-circle" data-ex-name="${esc(ex.name)}" data-ex-muscle="${esc(m)}" ${ex.customImgKey ? `data-ex-custom="${esc(ex.customImgKey)}"` : ""} title="${esc(ex.name)}">${abbr}</div>`;
  }

  function getFitnessState() { return S().getState().fitness; }
  function getLogs() { return getFitnessState().logs || {}; }
  function getStreak() { return getFitnessState().streak || 0; }
  function isRestDay(date = new Date()) { return (getFitnessState().restDaysPerWeek || [0]).includes(date.getDay()); }

  function calcEst1RM(w, r) {
    const wn = Number(w) || 0, rn = Number(r) || 0;
    return (wn <= 0 || rn <= 0) ? 0 : (rn === 1 ? wn : Math.round(wn * (1 + rn / 30)));
  }

  function calcTotalVolume(exercises) {
    return (exercises || []).reduce((sum, ex) => sum + (ex.sets || []).reduce((s2, set) => {
      if (!set.done) return s2;
      const w = Number(set.weight) || 0, r = Number(set.reps) || 0;
      return s2 + (w > 0 ? w * r : r * 10);
    }, 0), 0);
  }

  function finishWorkoutLog(planId, planName, exercises = null, type = "workout") {
    const today = todayKeyStr();
    let earnedFreeze = false, prsBroken = 0;

    S().updateState((st) => {
      const f = st.fitness;
      f.logs = f.logs || {}; f.prRecords = f.prRecords || {};
      const already = Boolean(f.logs[today]);
      const volume = exercises ? calcTotalVolume(exercises) : 0;

      if (exercises) {
        exercises.forEach((ex) => (ex.sets || []).forEach((set) => {
          if (!set.done) return;
          const w = Number(set.weight) || 0, prev = Number(f.prRecords[ex.name] || 0);
          if (w > prev && w > 0) { f.prRecords[ex.name] = w; prsBroken++; }
        }));
      }
      f.logs[today] = { planId, planName: planName || "Training Session", type, volume, exercises: exercises || [], completedAt: Date.now() };
      if (!already) {
        f.streak = (f.streak || 0) + 1;
        if (f.streak % 7 === 0) { f.freezeTokens = (f.freezeTokens || 0) + 1; earnedFreeze = true; }
      }
    });

    U()?.haptic?.(16); U()?.playTone?.("chime");
    if (prsBroken > 0) U()?.showToast?.(`🏆 ${prsBroken} New PR${prsBroken > 1 ? "s" : ""} locked!`);
    else if (earnedFreeze) U()?.showToast?.("Workout complete! +1 Streak Freeze earned");
    else U()?.showToast?.(type === "recovery" ? "Active Recovery logged!" : "Workout saved!");

    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function useStreakFreeze() {
    const today = todayKeyStr();
    if ((getFitnessState().freezeTokens || 0) <= 0) { U()?.showToast?.("No Freeze tokens left"); return; }
    S().updateState((st) => {
      st.fitness.freezeTokens = Math.max(0, (st.fitness.freezeTokens || 0) - 1);
      st.fitness.logs[today] = { planId: "freeze", planName: "Streak Freeze", type: "freeze", volume: 0, completedAt: Date.now() };
    });
    U()?.showToast?.("Streak Freeze applied");
    window.dispatchEvent(new CustomEvent("nexora:data-updated")); render();
  }

  function startPlanWorkout(planId) {
    const f = getFitnessState();
    const plan = (f.plans || []).find((p) => p.id === planId);
    if (!plan) return;
    const prs = f.prRecords || {};
    activeSession = {
      planId: plan.id, planName: plan.name, startedAt: Date.now(),
      exercises: (plan.exercises || []).map((ex) => ({
        name: ex.name, muscle: ex.muscle || inferMuscleFromName(ex.name),
        customImgKey: ex.customImgKey || "", restSec: Number(ex.restSec) || 75,
        prevPr: Number(prs[ex.name] || 0),
        sets: Array.from({ length: Math.max(1, Number(ex.sets) || 3) }, () => ({ weight: Number(ex.weight) || 0, reps: Number(ex.reps) || 10, done: false }))
      }))
    };
    if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
    workoutElapsedInterval = setInterval(() => {
      const el = document.getElementById("wf-live-clock");
      if (!el || !activeSession) return;
      const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
      el.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    }, 1000);
    render();
  }

  function triggerRestTimer(seconds) {
    if (restTimerInterval) clearInterval(restTimerInterval);
    restRemaining = Math.max(10, Number(seconds) || 75);
    const upd = () => {
      const bar = document.getElementById("wf-rest-banner"), txt = document.getElementById("wf-rest-clock");
      if (!bar || !txt) return;
      bar.classList.toggle("hidden", restRemaining <= 0);
      txt.textContent = `${restRemaining}s`;
    };
    upd();
    restTimerInterval = setInterval(() => {
      restRemaining--; upd();
      if (restRemaining <= 0) {
        clearInterval(restTimerInterval); restTimerInterval = null;
        U()?.haptic?.(30); U()?.playTone?.("chime"); U()?.showToast?.("Rest complete!");
      }
    }, 1000);
  }

  function render() {
    const container = document.getElementById("view-fitness");
    if (!container) return;
    if (activeSession) { renderActivePlayer(container); return; }

    const f = getFitnessState(), plans = f.plans || [], logs = f.logs || {};
    const todayLog = logs[todayKeyStr()], doneToday = Boolean(todayLog), restToday = isRestDay();

    container.innerHTML = `
      <div class="home-section-header">
        <div class="section-title-row"><h2 class="home-section-title">Fitness</h2><div class="section-theme-stripe"></div></div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-fit-tools">1RM & Wt</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ New Split</button>
        </div>
      </div>

      <div class="accountability-card glass-card">
        <div style="flex:1;min-width:190px;">
          <div class="accountability-badge">⚡ ${f.streak || 0} DAY STREAK • 🛡️ ${f.freezeTokens || 0} FREEZE</div>
          <h4 style="margin:0.15rem 0;font-family:var(--font-display);font-size:1.3rem;">${doneToday ? `${esc(todayLog.planName)} Done` : restToday ? "Protected Rest Day" : "Ready to Train"}</h4>
          <p style="margin:0;font-size:0.8rem;color:var(--ink-soft);">${doneToday ? `Volume: ${(todayLog.volume || 0).toLocaleString()} kg logged.` : restToday ? "Rest day keeps your streak alive." : "Animated form previews auto-load from free-exercise-db."}</p>
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          ${!doneToday ? `<button type="button" class="btn btn-primary btn-sm" id="btn-log-recovery">Recovery</button><button type="button" class="btn btn-ghost btn-sm" id="btn-use-freeze">Freeze</button>` : `<span class="workout-tag-pill">✓ Secured</span>`}
        </div>
      </div>

      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">7-Day Split</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">PRs & Radar</button>
      </div>

      <div id="fitness-horizon-slot">${renderHorizon(activeHorizon, plans, logs, f.prRecords || {})}</div>
    `;

    bindEvents();
    hydrateExerciseMedia();
  }

  function renderActivePlayer(container) {
    const doneSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.done).length, 0);
    const totalSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.length, 0);
    const volume = calcTotalVolume(activeSession.exercises);
    const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
    const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title" style="font-size:1.45rem;">${esc(activeSession.planName)}</h2>
          <div class="header-date tabular-nums">LIVE <span id="wf-live-clock">${clock}</span> • ${doneSets}/${totalSets} SETS • ${volume.toLocaleString()} KG</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="wf-cancel-session">Discard</button>
          <button type="button" class="btn btn-primary btn-sm" id="wf-finish-session">Finish</button>
        </div>
      </div>

      <div id="wf-rest-banner" class="glass-card ${restRemaining > 0 ? "" : "hidden"}" style="padding:0.85rem 1rem;">
        <div class="flex-between">
          <div><div class="widget-label-badge">Rest Timer</div><div id="wf-rest-clock" class="tabular-nums" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--accent-primary);">${restRemaining}s</div></div>
          <div style="display:flex;gap:0.4rem;"><button type="button" class="btn btn-ghost btn-sm" id="wf-rest-plus">+15s</button><button type="button" class="btn btn-primary btn-sm" id="wf-rest-skip">Skip</button></div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        ${activeSession.exercises.map((ex, eI) => `
          <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.55rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${thumbHtml(ex)}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:0.96rem;">${esc(ex.name)}</div>
                <div style="font-size:0.72rem;color:var(--taupe);">${esc(ex.muscle)} • Rest ${ex.restSec}s${ex.prevPr ? ` • PR ${ex.prevPr}kg` : ""}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-add-set="${eI}">+ Set</button>
            </div>
            <div style="display:grid;grid-template-columns:32px 1fr 1fr 38px;gap:0.4rem;font-size:0.64rem;color:var(--taupe);font-weight:700;padding:0 0.45rem;"><span>SET</span><span>KG</span><span>REPS</span><span>OK</span></div>
            ${ex.sets.map((s, sI) => `
              <div class="set-row ${s.done ? "done" : ""}">
                <span class="tabular-nums" style="font-weight:800;font-size:0.8rem;text-align:center;">${sI + 1}</span>
                <input type="number" class="input-field tabular-nums" style="padding:0.38rem 0.5rem;font-size:0.84rem;" data-sw="${eI},${sI}" value="${s.weight}" min="0" step="0.5"/>
                <input type="number" class="input-field tabular-nums" style="padding:0.38rem 0.5rem;font-size:0.84rem;" data-sr="${eI},${sI}" value="${s.reps}" min="1"/>
                <button type="button" class="tt-check-circle ${s.done ? "checked" : ""}" data-sd="${eI},${sI}" style="margin:auto;"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button>
              </div>
            `).join("")}
          </div>
        `).join("")}
      </div>
    `;

    hydrateExerciseMedia();
    document.getElementById("wf-cancel-session").onclick = () => { activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0; render(); };
    document.getElementById("wf-finish-session").onclick = () => { const p = activeSession; activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0; finishWorkoutLog(p.planId, p.planName, p.exercises, "workout"); };
    document.getElementById("wf-rest-plus").onclick = () => { restRemaining += 15; const t = document.getElementById("wf-rest-clock"); if (t) t.textContent = `${restRemaining}s`; };
    document.getElementById("wf-rest-skip").onclick = () => { clearInterval(restTimerInterval); restRemaining = 0; document.getElementById("wf-rest-banner")?.classList.add("hidden"); };
    document.querySelectorAll("[data-add-set]").forEach((b) => b.onclick = () => { const ex = activeSession.exercises[Number(b.dataset.addSet)]; const last = ex.sets[ex.sets.length - 1] || { weight: 20, reps: 10 }; ex.sets.push({ weight: last.weight, reps: last.reps, done: false }); render(); });
    document.querySelectorAll("[data-sw]").forEach((inp) => inp.onchange = () => { const [eI, sI] = inp.dataset.sw.split(",").map(Number); activeSession.exercises[eI].sets[sI].weight = Number(inp.value) || 0; });
    document.querySelectorAll("[data-sr]").forEach((inp) => inp.onchange = () => { const [eI, sI] = inp.dataset.sr.split(",").map(Number); activeSession.exercises[eI].sets[sI].reps = Number(inp.value) || 1; });
    document.querySelectorAll("[data-sd]").forEach((b) => b.onclick = () => {
      const [eI, sI] = b.dataset.sd.split(",").map(Number);
      const ex = activeSession.exercises[eI], set = ex.sets[sI];
      set.done = !set.done; U()?.haptic?.(10);
      if (set.done) { if (ex.prevPr > 0 && Number(set.weight) > ex.prevPr) U()?.showToast?.(`🏆 New PR: ${ex.name} ${set.weight}kg!`); triggerRestTimer(ex.restSec); }
      render();
    });
  }

  function renderRadar(plans, logs) {
    const c = { Chest: 1, Back: 1, Shoulders: 1, Legs: 1, Arms: 1, Abs: 1 };
    const bucket = (m) => (m === "Biceps" || m === "Triceps" || m === "Forearms") ? "Arms" : c[m] !== undefined ? m : "Abs";
    plans.forEach((p) => (p.exercises || []).forEach((e) => { c[bucket(e.muscle || inferMuscleFromName(e.name))] += Number(e.sets) || 3; }));
    Object.values(logs).forEach((l) => (l.exercises || []).forEach((e) => { c[bucket(e.muscle || inferMuscleFromName(e.name))] += (e.sets || []).filter((s) => s.done).length; }));
    const keys = Object.keys(c), max = Math.max(...Object.values(c), 8);
    const pts = keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2, r = 16 + (c[k] / max) * 58; return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    return `<svg viewBox="0 0 200 200" style="width:180px;height:180px;display:block;margin:0 auto;"><circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.12)"/><circle cx="100" cy="100" r="46" fill="none" stroke="rgba(255,255,255,0.08)"/><polygon points="${pts}" fill="rgba(var(--primary-rgb),0.26)" stroke="var(--accent-primary)" stroke-width="2"/>${keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return `<text x="${100 + 88 * Math.cos(a)}" y="${100 + 88 * Math.sin(a)}" text-anchor="middle" dominant-baseline="middle" fill="var(--taupe)" font-size="9" font-weight="700">${k}</text>`; }).join("")}</svg>`;
  }

  function renderHorizon(horizon, plans, logs, prs) {
    const todayKey = todayKeyStr();
    if (horizon === "date") {
      if (!plans.length) return `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">Tap "+ New Split" to add exercises with auto-matched form animations.</div>`;
      return plans.map((p) => {
        const doneThis = logs[todayKey]?.planId === p.id;
        return `
          <div class="glass-card" style="padding:1rem;margin-bottom:0.8rem;">
            <div class="flex-between" style="margin-bottom:0.65rem;flex-wrap:wrap;">
              <div>
                <div style="font-weight:700;font-size:1.02rem;">${esc(p.name)}</div>
                <div style="display:flex;gap:0.4rem;margin-top:0.2rem;flex-wrap:wrap;"><span class="workout-tag-pill">${esc(p.focus || "Strength")}</span><span style="font-size:0.72rem;color:var(--taupe);">⏱ ${esc(p.duration || "45m")}</span></div>
              </div>
              <div style="display:flex;gap:0.35rem;">
                <button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${doneThis ? "Again" : "Start"}</button>
                <button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.edit || "✎"}</button>
                <button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.trash || "×"}</button>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:0.5rem;">
              ${(p.exercises || []).map((ex) => `
                <div style="display:flex;align-items:center;gap:0.75rem;padding:0.45rem 0.55rem;border-radius:var(--radius-sm);background:var(--surface-sub);border:1px solid var(--surface-border);">
                  ${thumbHtml(ex)}
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div>
                    <div style="font-size:0.74rem;color:var(--taupe);">${ex.sets}×${ex.reps}${ex.weight ? ` • ${ex.weight} kg` : ""} • ${esc(ex.muscle || inferMuscleFromName(ex.name))}</div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }).join("");
    }

    if (horizon === "weeks") {
      const now = new Date(); let done = 0;
      const cells = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
        const key = todayKeyStr(d), log = logs[key], rest = isRestDay(d);
        if (log) done++;
        return `<div class="fitness-day-cell" style="border-color:${log ? "var(--accent-secondary)" : "var(--surface-border)"};"><span style="font-size:0.7rem;color:var(--taupe);font-weight:700;">${d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}</span><span style="font-size:0.58rem;padding:0.16rem 0.25rem;border-radius:999px;margin-top:0.32rem;font-weight:800;background:${log ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${log ? "var(--accent-tertiary)" : "var(--ink-muted)"};">${log ? (log.type === "freeze" ? "FRZ" : "OK") : rest ? "RST" : "—"}</span></div>`;
      }).join("");
      return `<div class="fitness-week-grid">${cells}</div><div class="glass-card" style="padding:1rem;"><strong>Weekly Adherence: ${done}/7 days</strong></div>`;
    }

    const prList = Object.entries(prs);
    return `
      <div class="glass-card" style="padding:1.1rem;margin-bottom:0.8rem;"><div class="widget-label-badge">Muscle Balance Radar</div>${renderRadar(plans, logs)}</div>
      <div class="glass-card" style="padding:1.1rem;"><div class="widget-label-badge" style="margin-bottom:0.45rem;">PR Vault & 1RM</div>${prList.length ? prList.map(([n, w]) => `<div class="flex-between" style="padding:0.4rem 0;border-bottom:1px solid var(--surface-border);"><strong>${esc(n)}</strong><span class="pr-badge tabular-nums">🏆 ${w}kg (1RM ~${calcEst1RM(w, 5)}kg)</span></div>`).join("") : `<div style="font-size:0.8rem;color:var(--taupe);">Complete sets in Live Player to log PRs.</div>`}</div>
    `;
  }

  function openToolsModal() {
    const bw = getFitnessState().bodyWeights || [];
    U()?.openModal({
      title: "1RM Calculator & Weight",
      bodyHtml: `<div class="glass-subcard"><div class="grid-2"><input id="rw" type="number" class="input-field" value="60" placeholder="Kg"/><input id="rr" type="number" class="input-field" value="8" placeholder="Reps"/></div><div id="ro" style="font-weight:800;color:var(--accent-primary);margin-top:0.5rem;">Est. 1RM: ${calcEst1RM(60, 8)} kg</div></div><form id="bwf" class="glass-subcard" style="display:flex;gap:0.45rem;"><input id="bwi" type="number" step="0.1" class="input-field" placeholder="Body weight kg" required/><button class="btn btn-primary btn-sm">Log</button></form><div style="font-size:0.78rem;color:var(--taupe);">${bw.length ? `Latest: ${bw[0].weight} kg (${bw[0].date})` : "No logs yet"}</div>`,
      onOpen: (b) => {
        const w = b.querySelector("#rw"), r = b.querySelector("#rr"), o = b.querySelector("#ro");
        const u = () => { o.textContent = `Est. 1RM: ${calcEst1RM(w.value, r.value)} kg`; };
        w.oninput = u; r.oninput = u;
        b.querySelector("#bwf").onsubmit = (e) => { e.preventDefault(); const v = Number(b.querySelector("#bwi").value); if (v) { S().updateState((st) => { st.fitness.bodyWeights = st.fitness.bodyWeights || []; st.fitness.bodyWeights.unshift({ date: todayKeyStr(), weight: v }); }); U()?.showToast?.(`Logged ${v} kg`); openToolsModal(); } };
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll(".horizon-btn").forEach((b) => b.onclick = () => { activeHorizon = b.dataset.horizon; render(); });
    document.getElementById("btn-log-recovery")?.addEventListener("click", () => finishWorkoutLog("recovery", "Active Recovery", null, "recovery"));
    document.getElementById("btn-use-freeze")?.addEventListener("click", useStreakFreeze);
    document.getElementById("btn-fit-tools")?.addEventListener("click", openToolsModal);
    document.getElementById("btn-add-workout")?.addEventListener("click", () => openNewWorkoutModal());
    document.querySelectorAll("[data-start-plan]").forEach((b) => b.onclick = () => startPlanWorkout(b.dataset.startPlan));
    document.querySelectorAll("[data-edit-plan]").forEach((b) => b.onclick = () => openNewWorkoutModal(b.dataset.editPlan));
    document.querySelectorAll("[data-del-plan]").forEach((b) => b.onclick = () => { S().updateState((st) => { st.fitness.plans = st.fitness.plans.filter((p) => p.id !== b.dataset.delPlan); }); render(); });
  }

  async function openNewWorkoutModal(planId = null) {
    const existing = planId ? getFitnessState().plans.find((p) => p.id === planId) : null;
    let draft = existing ? existing.exercises.map((e) => ({ ...e })) : [];
    let q = "", customImg = "";
    const catalog = await loadCatalog();

    U()?.openModal({
      title: existing ? "Edit Split" : "Create Workout Split",
      bodyHtml: `
        <form id="fpw" style="display:flex;flex-direction:column;gap:0.8rem;">
          <input id="wn" class="input-field" value="${esc(existing?.name || "")}" placeholder="Split Name *" required/>
          <div class="grid-2"><input id="wf" class="input-field" value="${esc(existing?.focus || "")}" placeholder="Focus"/><input id="wt" class="input-field" value="${esc(existing?.duration || "50m")}" placeholder="Duration"/></div>
          <div id="wdr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>
          <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.5rem;">
            <div class="widget-label-badge">Search 876 Exercises or Type Any Custom</div>
            <input id="wsq" class="input-field" placeholder="Search Bench, Row, Squat, Cable Curl..."/>
            <div id="wsl" style="display:flex;flex-direction:column;gap:0.35rem;max-height:155px;overflow-y:auto;"></div>
            <div class="grid-3"><input id="cs" type="number" class="input-field" value="3" placeholder="Sets"/><input id="cr" type="number" class="input-field" value="10" placeholder="Reps"/><input id="cw" type="number" class="input-field" value="20" placeholder="Kg"/></div>
            <input id="cimg" type="file" class="input-field" accept="image/*" title="Optional custom photo"/>
            <button type="button" id="cadd" class="btn btn-ghost btn-sm">+ Add Typed Custom Exercise</button>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Save Split"}</button>
        </form>
      `,
      onOpen: (b) => {
        const drEl = b.querySelector("#wdr"), slEl = b.querySelector("#wsl");
        const drawDraft = () => {
          drEl.innerHTML = draft.map((e, i) => `<div class="catalog-widget-card" style="padding:0.45rem 0.65rem;"><span style="font-size:0.84rem;font-weight:700;">${esc(e.name)} <small style="color:var(--taupe);">${e.sets}×${e.reps} ${e.weight}kg</small></span><button type="button" class="btn btn-danger btn-sm" data-rm="${i}">×</button></div>`).join("");
          drEl.querySelectorAll("[data-rm]").forEach((x) => x.onclick = () => { draft.splice(Number(x.dataset.rm), 1); drawDraft(); });
        };
        const drawSearch = () => {
          const ql = q.trim().toLowerCase();
          const pool = catalog.length ? catalog : CORE_LIBRARY;
          const hits = pool.filter((e) => !ql || e.name.toLowerCase().includes(ql)).slice(0, 15);
          slEl.innerHTML = hits.map((e) => `<button type="button" class="ff-select-opt" data-pk="${esc(e.name)}" style="padding:0.48rem 0.7rem;font-size:0.8rem;"><span>${esc(e.name)}</span><span style="color:var(--accent-primary);">+ Add</span></button>`).join("") || `<div style="font-size:0.78rem;color:var(--taupe);">No exact match — tap "+ Add Typed Custom Exercise".</div>`;
          slEl.querySelectorAll("[data-pk]").forEach((x) => x.onclick = () => {
            const nm = x.dataset.pk;
            draft.push({ id: U().uid("ex"), name: nm, muscle: inferMuscleFromName(nm), sets: Number(b.querySelector("#cs").value) || 3, reps: Number(b.querySelector("#cr").value) || 10, weight: Number(b.querySelector("#cw").value) || 0, restSec: 75 });
            drawDraft();
          });
        };
        b.querySelector("#cimg").onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { customImg = r.result; }; r.readAsDataURL(f); };
        b.querySelector("#cadd").onclick = async () => {
          const nm = b.querySelector("#wsq").value.trim(); if (!nm) return;
          const id = U().uid("ex"); let customImgKey = "";
          if (customImg) { customImgKey = `ex_${id}`; await M()?.saveImage?.(customImgKey, customImg); customImg = ""; }
          draft.push({ id, name: nm, muscle: inferMuscleFromName(nm), customImgKey, sets: Number(b.querySelector("#cs").value) || 3, reps: Number(b.querySelector("#cr").value) || 10, weight: Number(b.querySelector("#cw").value) || 0, restSec: 75 });
          b.querySelector("#wsq").value = ""; drawDraft();
        };
        b.querySelector("#wsq").oninput = (e) => { q = e.target.value; drawSearch(); };
        drawDraft(); drawSearch();

        b.querySelector("#fpw").onsubmit = (e) => {
          e.preventDefault();
          const name = b.querySelector("#wn").value.trim(), focus = b.querySelector("#wf").value.trim() || "Strength", duration = b.querySelector("#wt").value.trim() || "45m";
          if (!draft.length) draft.push({ id: U().uid("ex"), name: "Barbell Bench Press - Medium Grip", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 });
          S().updateState((st) => {
            if (existing) { const p = st.fitness.plans.find((x) => x.id === existing.id); if (p) Object.assign(p, { name, focus, duration, exercises: draft }); }
            else st.fitness.plans.unshift({ id: U().uid("plan"), name, focus, duration, exercises: draft });
          });
          U()?.closeModal?.(); U()?.showToast?.("Split saved"); render();
        };
      }
    });
  }

  return { init: render, getStreak, getLogs, todayKeyStr, openNewWorkoutModal, startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
