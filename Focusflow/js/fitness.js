/**
 * Nexora Pro Workout Tracker (V7.2)
 * - White-Circle Anatomical Muscle Illustrations for ANY exercise (library OR custom typed) + optional photo upload
 * - Fixed 7-Day Split viewport grid (zero horizontal overflow)
 * - Live Workout Stopwatch, Auto Rest Timer, Set Checkboxes, Exercise Swap, PR Detection, 1RM Calculator, Muscle Radar & Body Weight Log
 */

const NexoraFitness = (function () {
  let activeHorizon = "date"; // 'date' | 'weeks' | 'months'
  let activeSession = null;
  let workoutElapsedInterval = null;
  let restTimerInterval = null;
  let restRemaining = 0;

  const MUSCLE_GROUPS = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Arms", "Legs", "Abs", "Cardio"];

  const EXERCISE_LIBRARY = [
    { name: "Bench Press", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 },
    { name: "Incline DB Press", muscle: "Chest", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Cable Flies", muscle: "Chest", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Push-Ups", muscle: "Chest", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "One-Arm DB Row", muscle: "Back", sets: 3, reps: 10, weight: 24, restSec: 75 },
    { name: "Bent-Over DB Row", muscle: "Back", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Deadlift", muscle: "Back", sets: 3, reps: 5, weight: 80, restSec: 120 },
    { name: "Pull-Ups", muscle: "Back", sets: 4, reps: 8, weight: 0, restSec: 90 },
    { name: "Lat Pulldown", muscle: "Back", sets: 4, reps: 10, weight: 45, restSec: 75 },
    { name: "Overhead Press", muscle: "Shoulders", sets: 4, reps: 8, weight: 30, restSec: 90 },
    { name: "Lateral Raises", muscle: "Shoulders", sets: 4, reps: 15, weight: 8, restSec: 60 },
    { name: "Face Pulls", muscle: "Shoulders", sets: 3, reps: 15, weight: 18, restSec: 60 },
    { name: "Barbell Curl", muscle: "Biceps", sets: 3, reps: 10, weight: 20, restSec: 60 },
    { name: "Hammer Curl", muscle: "Biceps", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Seated Wrist Curl", muscle: "Arms", sets: 3, reps: 15, weight: 10, restSec: 45 },
    { name: "Tricep Rope Pushdown", muscle: "Triceps", sets: 3, reps: 12, weight: 20, restSec: 60 },
    { name: "Skullcrushers", muscle: "Triceps", sets: 3, reps: 10, weight: 20, restSec: 60 },
    { name: "Barbell Squat", muscle: "Legs", sets: 4, reps: 8, weight: 60, restSec: 120 },
    { name: "Romanian Deadlift", muscle: "Legs", sets: 3, reps: 10, weight: 50, restSec: 90 },
    { name: "Bulgarian Split Squat", muscle: "Legs", sets: 3, reps: 10, weight: 14, restSec: 75 },
    { name: "Leg Press", muscle: "Legs", sets: 3, reps: 12, weight: 100, restSec: 90 },
    { name: "Leg Raise", muscle: "Abs", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "Plank Hold", muscle: "Abs", sets: 3, reps: 60, weight: 0, restSec: 45 },
    { name: "Cable Crunch", muscle: "Abs", sets: 3, reps: 15, weight: 25, restSec: 60 },
    { name: "Incline Walk / Run", muscle: "Cardio", sets: 1, reps: 20, weight: 0, restSec: 60 }
  ];

  function S() { return window.FF?.Storage; }
  function M() { return window.FF?.Media; }
  function U() { return window.FF?.Utils; }
  function esc(v) { return U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ""); }
  function todayKeyStr(d = new Date()) { return U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10); }

  function inferMuscleFromName(name) {
    const t = String(name || "").toLowerCase();
    if (/bench|chest|pec|fly|push.?up|dip/.test(t)) return "Chest";
    if (/row|deadlift|pull.?up|lat|chin|back/.test(t)) return "Back";
    if (/shoulder|delt|overhead|ohp|lateral|raise|face.?pull|arnold/.test(t)) return "Shoulders";
    if (/bicep|hammer|preacher|curl/.test(t) && !/wrist|leg|ham/.test(t)) return "Biceps";
    if (/tricep|skull|pushdown|extension|kickback/.test(t)) return "Triceps";
    if (/wrist|forearm|arm/.test(t)) return "Arms";
    if (/squat|leg|lunge|calf|quad|ham|rdl|glute|hip/.test(t)) return "Legs";
    if (/ab|crunch|plank|core|sit.?up|russian|leg raise/.test(t)) return "Abs";
    if (/run|walk|cycle|cardio|hiit|jump|skip/.test(t)) return "Cardio";
    return "Chest";
  }

  // White-Circle Anatomical Muscle SVG Generator (Matches Screenshot 1 Look for ANY Exercise)
  function getAnatomicalSvg(muscle = "Chest") {
    const m = String(muscle || "Chest");
    const hi = "#EA580C";
    const body = "#CBD5E1";
    const dark = "#64748B";

    let highlight = "";
    if (m === "Chest") {
      highlight = `<path d="M36 33 Q44 31 49 36 L49 44 Q42 46 35 42 Z" fill="${hi}"/><path d="M64 33 Q56 31 51 36 L51 44 Q58 46 65 42 Z" fill="${hi}"/>`;
    } else if (m === "Back") {
      highlight = `<path d="M35 33 L48 35 L46 53 L37 47 Z" fill="${hi}"/><path d="M65 33 L52 35 L54 53 L63 47 Z" fill="${hi}"/>`;
    } else if (m === "Shoulders") {
      highlight = `<ellipse cx="32" cy="36" rx="6" ry="5" fill="${hi}"/><ellipse cx="68" cy="36" rx="6" ry="5" fill="${hi}"/>`;
    } else if (m === "Biceps") {
      highlight = `<ellipse cx="29" cy="44" rx="4.5" ry="7" fill="${hi}"/><ellipse cx="71" cy="44" rx="4.5" ry="7" fill="${hi}"/>`;
    } else if (m === "Triceps") {
      highlight = `<path d="M25 38 L32 39 L30 51 L24 49 Z" fill="${hi}"/><path d="M75 38 L68 39 L70 51 L76 49 Z" fill="${hi}"/>`;
    } else if (m === "Arms") {
      highlight = `<ellipse cx="27" cy="51" rx="4" ry="8" fill="${hi}"/><ellipse cx="73" cy="51" rx="4" ry="8" fill="${hi}"/>`;
    } else if (m === "Legs") {
      highlight = `<path d="M38 60 L48 60 L46 84 L39 84 Z" fill="${hi}"/><path d="M52 60 L62 60 L61 84 L54 84 Z" fill="${hi}"/>`;
    } else if (m === "Abs") {
      highlight = `<rect x="43" y="43" width="6" height="5" rx="1.5" fill="${hi}"/><rect x="51" y="43" width="6" height="5" rx="1.5" fill="${hi}"/><rect x="43" y="50" width="6" height="5" rx="1.5" fill="${hi}"/><rect x="51" y="50" width="6" height="5" rx="1.5" fill="${hi}"/><rect x="44" y="57" width="12" height="4" rx="1.5" fill="${hi}"/>`;
    } else {
      highlight = `<circle cx="50" cy="44" r="9" fill="${hi}"/>`;
    }

    return `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="18" r="8.5" fill="${dark}"/>
        <path d="M33 32 Q50 28 67 32 L64 60 L36 60 Z" fill="${body}" stroke="${dark}" stroke-width="1.5"/>
        <path d="M33 33 L24 58 L30 60 L36 42 Z" fill="${body}" stroke="${dark}" stroke-width="1.2"/>
        <path d="M67 33 L76 58 L70 60 L64 42 Z" fill="${body}" stroke="${dark}" stroke-width="1.2"/>
        <path d="M37 60 L48 60 L47 90 L38 90 Z" fill="${body}" stroke="${dark}" stroke-width="1.3"/>
        <path d="M52 60 L63 60 L62 90 L53 90 Z" fill="${body}" stroke="${dark}" stroke-width="1.3"/>
        ${highlight}
      </svg>
    `;
  }

  function renderExerciseThumb(ex, idxId = "") {
    const m = ex.muscle || inferMuscleFromName(ex.name);
    const customId = ex.customImgKey ? `data-ex-img="${esc(ex.customImgKey)}"` : "";
    return `<div class="ex-thumb-circle" ${customId} id="ex-thumb-${esc(idxId)}">${getAnatomicalSvg(m)}</div>`;
  }

  async function hydrateCustomExerciseThumbs() {
    const nodes = document.querySelectorAll("[data-ex-img]");
    for (const n of nodes) {
      const url = await M()?.getImage?.(n.dataset.exImg);
      if (url) n.innerHTML = `<img src="${url}" alt="Exercise" />`;
    }
  }

  function getFitnessState() { return S().getState().fitness; }
  function getLogs() { return getFitnessState().logs || {}; }
  function getStreak() { return getFitnessState().streak || 0; }
  function isRestDay(date = new Date()) { return (getFitnessState().restDaysPerWeek || [0]).includes(date.getDay()); }

  function calcEst1RM(weight, reps) {
    const w = Number(weight) || 0;
    const r = Number(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    return r === 1 ? w : Math.round(w * (1 + r / 30));
  }

  function calcTotalVolume(exercises) {
    return (exercises || []).reduce((sum, ex) => {
      return sum + (ex.sets || []).reduce((s2, set) => {
        if (!set.done) return s2;
        const w = Number(set.weight) || 0;
        const r = Number(set.reps) || 0;
        return s2 + (w > 0 ? w * r : r * 10);
      }, 0);
    }, 0);
  }

  function finishWorkoutLog(planId, planName, exercises = null, type = "workout") {
    const today = todayKeyStr();
    let earnedFreeze = false;
    let prsBroken = 0;

    S().updateState((st) => {
      const f = st.fitness;
      f.logs = f.logs || {};
      f.prRecords = f.prRecords || {};
      const alreadyDone = Boolean(f.logs[today]);
      const volume = exercises ? calcTotalVolume(exercises) : 0;

      if (exercises) {
        exercises.forEach((ex) => {
          (ex.sets || []).forEach((set) => {
            if (!set.done) return;
            const w = Number(set.weight) || 0;
            const prev = Number(f.prRecords[ex.name] || 0);
            if (w > prev && w > 0) {
              f.prRecords[ex.name] = w;
              prsBroken++;
            }
          });
        });
      }

      f.logs[today] = {
        planId, planName: planName || "Training Session", type, volume,
        exercises: exercises || [], completedAt: Date.now()
      };

      if (!alreadyDone) {
        f.streak = (f.streak || 0) + 1;
        if (f.streak > 0 && f.streak % 7 === 0) {
          f.freezeTokens = (f.freezeTokens || 0) + 1;
          earnedFreeze = true;
        }
      }
    });

    U()?.haptic?.(16);
    U()?.playTone?.("chime");
    if (prsBroken > 0) U()?.showToast?.(`🏆 ${prsBroken} New PR${prsBroken > 1 ? "s" : ""} locked in!`);
    else if (earnedFreeze) U()?.showToast?.("Workout complete! +1 Streak Freeze Token earned");
    else U()?.showToast?.(type === "recovery" ? "Active Recovery logged!" : "Workout saved!");

    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function useStreakFreeze() {
    const today = todayKeyStr();
    const f = getFitnessState();
    if ((f.freezeTokens || 0) <= 0) {
      U()?.showToast?.("No Freeze tokens left — earn 1 every 7 streak days");
      return;
    }
    S().updateState((st) => {
      st.fitness.freezeTokens = Math.max(0, (st.fitness.freezeTokens || 0) - 1);
      st.fitness.logs = st.fitness.logs || {};
      st.fitness.logs[today] = { planId: "freeze", planName: "Streak Shield Freeze", type: "freeze", volume: 0, completedAt: Date.now() };
    });
    U()?.showToast?.("🛡️ Streak Freeze applied");
    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function startPlanWorkout(planId) {
    const f = getFitnessState();
    const plan = (f.plans || []).find((p) => p.id === planId);
    if (!plan) return;
    const prs = f.prRecords || {};

    activeSession = {
      planId: plan.id,
      planName: plan.name,
      startedAt: Date.now(),
      exercises: (plan.exercises || []).map((ex) => {
        const count = Math.max(1, Number(ex.sets) || 3);
        const prevPr = Number(prs[ex.name] || 0);
        return {
          name: ex.name,
          muscle: ex.muscle || inferMuscleFromName(ex.name),
          customImgKey: ex.customImgKey || "",
          restSec: Number(ex.restSec) || 75,
          prevPr,
          sets: Array.from({ length: count }, () => ({
            weight: Number(ex.weight) || 0, reps: Number(ex.reps) || 10, done: false
          }))
        };
      })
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
    updateRestBar();
    restTimerInterval = setInterval(() => {
      restRemaining--;
      updateRestBar();
      if (restRemaining <= 0) {
        clearInterval(restTimerInterval);
        restTimerInterval = null;
        U()?.haptic?.(35);
        U()?.playTone?.("chime");
        U()?.showToast?.("Rest complete — next set!");
        updateRestBar();
      }
    }, 1000);
  }

  function updateRestBar() {
    const bar = document.getElementById("wf-rest-banner");
    const txt = document.getElementById("wf-rest-clock");
    if (!bar || !txt) return;
    if (restRemaining <= 0) bar.classList.add("hidden");
    else { bar.classList.remove("hidden"); txt.textContent = `${restRemaining}s`; }
  }

  function render() {
    const container = document.getElementById("view-fitness");
    if (!container) return;

    if (activeSession) {
      renderActiveWorkoutPlayer(container);
      return;
    }

    const f = getFitnessState();
    const plans = f.plans || [];
    const logs = f.logs || {};
    const streak = f.streak || 0;
    const freezeTokens = f.freezeTokens || 0;
    const todayKey = todayKeyStr();
    const todayLog = logs[todayKey];
    const isCompletedToday = Boolean(todayLog);
    const restDayToday = isRestDay();

    container.innerHTML = `
      <div class="home-section-header">
        <div class="section-title-row">
          <h2 class="home-section-title">Fitness</h2>
          <div class="section-theme-stripe"></div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-fit-tools">1RM & Wt</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ New Split</button>
        </div>
      </div>

      <div class="accountability-card glass-card">
        <div style="flex:1;min-width:200px;">
          <div class="accountability-badge">⚡ ${streak} DAY STREAK • 🛡️ ${freezeTokens} FREEZE</div>
          <h4 style="margin:0.2rem 0;font-family:var(--font-display);font-size:1.35rem;">${isCompletedToday ? `${esc(todayLog.planName)} Done!` : restDayToday ? "Protected Recovery Day" : "Ready to Train"}</h4>
          <p style="margin:0;font-size:0.82rem;color:var(--ink-soft);">${isCompletedToday
            ? `Volume: ${(todayLog.volume || 0).toLocaleString()} kg logged today.`
            : restDayToday
              ? "Rest day protects your streak automatically."
              : "Start a split below or log active recovery."}</p>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          ${!isCompletedToday ? `
            <button type="button" class="btn btn-primary btn-sm" id="btn-log-recovery">Recovery</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-use-freeze">Freeze</button>
          ` : `<span class="workout-tag-pill" style="padding:0.45rem 0.85rem;">✓ Secured</span>`}
        </div>
      </div>

      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">7-Day Split</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">PRs & Radar</button>
      </div>

      <div id="fitness-horizon-slot">
        ${renderHorizonContent(activeHorizon, plans, logs, f.prRecords || {})}
      </div>
    `;

    bindEvents();
    hydrateCustomExerciseThumbs();
  }

  function renderActiveWorkoutPlayer(container) {
    const doneSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.done).length, 0);
    const totalSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.length, 0);
    const volume = calcTotalVolume(activeSession.exercises);
    const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
    const clockStr = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title" style="font-size:1.5rem;">${esc(activeSession.planName)}</h2>
          <div class="header-date tabular-nums">LIVE <span id="wf-live-clock">${clockStr}</span> • ${doneSets}/${totalSets} SETS • ${volume.toLocaleString()} KG</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="wf-cancel-session">Discard</button>
          <button type="button" class="btn btn-primary btn-sm" id="wf-finish-session">Finish</button>
        </div>
      </div>

      <div id="wf-rest-banner" class="glass-card ${restRemaining > 0 ? "" : "hidden"}" style="padding:0.85rem 1rem;border-color:var(--accent-primary);">
        <div class="flex-between">
          <div>
            <div class="widget-label-badge">Rest Countdown</div>
            <div id="wf-rest-clock" class="tabular-nums" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--accent-primary);">${restRemaining}s</div>
          </div>
          <div style="display:flex;gap:0.4rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="wf-rest-plus">+15s</button>
            <button type="button" class="btn btn-primary btn-sm" id="wf-rest-skip">Skip</button>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:0.8rem;">
        ${activeSession.exercises.map((ex, exIdx) => `
          <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.6rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${renderExerciseThumb(ex, `live_${exIdx}`)}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:0.98rem;">${esc(ex.name)}</div>
                <div style="font-size:0.74rem;color:var(--taupe);">${esc(ex.muscle)} • Rest ${ex.restSec}s ${ex.prevPr ? `• PR ${ex.prevPr} kg` : ""}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-add-set="${exIdx}">+ Set</button>
            </div>
            <div style="display:grid;grid-template-columns:32px 1fr 1fr 38px;gap:0.4rem;font-size:0.66rem;color:var(--taupe);font-weight:700;padding:0 0.5rem;">
              <span>SET</span><span>KG</span><span>REPS</span><span>OK</span>
            </div>
            ${ex.sets.map((set, sIdx) => `
              <div class="set-row ${set.done ? "done" : ""}">
                <span class="tabular-nums" style="font-weight:800;font-size:0.8rem;text-align:center;">${sIdx + 1}</span>
                <input type="number" class="input-field tabular-nums" style="padding:0.4rem 0.55rem;font-size:0.84rem;" data-set-w="${exIdx},${sIdx}" value="${set.weight}" min="0" step="0.5" />
                <input type="number" class="input-field tabular-nums" style="padding:0.4rem 0.55rem;font-size:0.84rem;" data-set-r="${exIdx},${sIdx}" value="${set.reps}" min="1" />
                <button type="button" class="tt-check-circle ${set.done ? "checked" : ""}" data-set-done="${exIdx},${sIdx}" style="margin:auto;">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
              </div>
            `).join("")}
          </div>
        `).join("")}
      </div>
    `;

    hydrateCustomExerciseThumbs();
    document.getElementById("wf-cancel-session")?.addEventListener("click", () => {
      activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0; render();
    });
    document.getElementById("wf-finish-session")?.addEventListener("click", () => {
      const donePlan = activeSession;
      activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0;
      finishWorkoutLog(donePlan.planId, donePlan.planName, donePlan.exercises, "workout");
    });
    document.getElementById("wf-rest-plus")?.addEventListener("click", () => { restRemaining += 15; updateRestBar(); });
    document.getElementById("wf-rest-skip")?.addEventListener("click", () => { clearInterval(restTimerInterval); restRemaining = 0; updateRestBar(); });
    document.querySelectorAll("[data-add-set]").forEach((b) => b.addEventListener("click", () => {
      const ex = activeSession.exercises[Number(b.dataset.addSet)];
      const last = ex.sets[ex.sets.length - 1] || { weight: 20, reps: 10 };
      ex.sets.push({ weight: last.weight, reps: last.reps, done: false });
      render();
    }));
    document.querySelectorAll("[data-set-w]").forEach((inp) => inp.addEventListener("change", () => {
      const [eI, sI] = inp.dataset.setW.split(",").map(Number);
      activeSession.exercises[eI].sets[sI].weight = Number(inp.value) || 0;
    }));
    document.querySelectorAll("[data-set-r]").forEach((inp) => inp.addEventListener("change", () => {
      const [eI, sI] = inp.dataset.setR.split(",").map(Number);
      activeSession.exercises[eI].sets[sI].reps = Number(inp.value) || 1;
    }));
    document.querySelectorAll("[data-set-done]").forEach((btn) => btn.addEventListener("click", () => {
      const [eI, sI] = btn.dataset.setDone.split(",").map(Number);
      const ex = activeSession.exercises[eI];
      const set = ex.sets[sI];
      set.done = !set.done;
      U()?.haptic?.(10);
      if (set.done) {
        if (ex.prevPr > 0 && Number(set.weight) > ex.prevPr) U()?.showToast?.(`🏆 New ${ex.name} PR: ${set.weight} kg!`);
        triggerRestTimer(ex.restSec);
      }
      render();
    }));
  }

  function renderMuscleBalanceRadar(plans, logs) {
    const counts = { Chest: 1, Back: 1, Shoulders: 1, Legs: 1, Arms: 1, Abs: 1 };
    plans.forEach((p) => (p.exercises || []).forEach((e) => {
      const m = e.muscle || inferMuscleFromName(e.name);
      const key = (m === "Biceps" || m === "Triceps") ? "Arms" : counts[m] !== undefined ? m : "Abs";
      counts[key] += Number(e.sets) || 3;
    }));
    Object.values(logs).forEach((l) => (l.exercises || []).forEach((e) => {
      const m = e.muscle || inferMuscleFromName(e.name);
      const key = (m === "Biceps" || m === "Triceps") ? "Arms" : counts[m] !== undefined ? m : "Abs";
      counts[key] += (e.sets || []).filter((s) => s.done).length;
    }));
    const keys = Object.keys(counts);
    const maxV = Math.max(...Object.values(counts), 8);
    const pts = keys.map((k, i) => {
      const ang = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
      const r = 16 + (counts[k] / maxV) * 58;
      return `${(100 + r * Math.cos(ang)).toFixed(1)},${(100 + r * Math.sin(ang)).toFixed(1)}`;
    }).join(" ");

    return `
      <svg viewBox="0 0 200 200" style="width:185px;height:185px;display:block;margin:0 auto;">
        <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.12)" />
        <circle cx="100" cy="100" r="46" fill="none" stroke="rgba(255,255,255,0.08)" />
        <polygon points="${pts}" fill="rgba(var(--primary-rgb),0.26)" stroke="var(--accent-primary)" stroke-width="2" />
        ${keys.map((k, i) => {
          const ang = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
          const lx = 100 + 88 * Math.cos(ang);
          const ly = 100 + 88 * Math.sin(ang);
          return `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="var(--taupe)" font-size="9" font-weight="700">${k}</text>`;
        }).join("")}
      </svg>
    `;
  }

  function renderHorizonContent(horizon, plans, logs, prRecords) {
    const todayKey = todayKeyStr();

    if (horizon === "date") {
      if (!plans.length) return `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">No workout splits yet. Tap "+ New Split" to create any custom workout.</div>`;
      return `
        <div class="workout-list">
          ${plans.map((p, pIdx) => {
            const doneThis = logs[todayKey]?.planId === p.id;
            const exs = p.exercises || [];
            return `
              <div class="glass-card" style="padding:1rem;margin-bottom:0.8rem;">
                <div class="flex-between" style="margin-bottom:0.65rem;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:1.05rem;color:var(--ink);">${esc(p.name)}</div>
                    <div style="display:flex;align-items:center;gap:0.45rem;margin-top:0.2rem;flex-wrap:wrap;">
                      <span class="workout-tag-pill">${esc(p.focus || "Strength")}</span>
                      <span style="font-size:0.74rem;color:var(--taupe);">⏱ ${esc(p.duration || "45m")} • ${exs.length} exercises</span>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:0.35rem;">
                    <button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${doneThis ? "Again" : "Start"}</button>
                    <button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.edit || "✎"}</button>
                    <button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.trash || "×"}</button>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:0.5rem;">
                  ${exs.map((ex, eIdx) => `
                    <div style="display:flex;align-items:center;gap:0.75rem;padding:0.45rem;border-radius:var(--radius-sm);background:var(--surface-sub);border:1px solid var(--surface-border);">
                      ${renderExerciseThumb(ex, `${pIdx}_${eIdx}`)}
                      <div style="min-width:0;flex:1;">
                        <div style="font-weight:700;font-size:0.92rem;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div>
                        <div style="font-size:0.76rem;color:var(--taupe);">${ex.sets} sets × ${ex.reps} reps${ex.weight ? ` • ${ex.weight} kg` : ""} • ${esc(ex.muscle || inferMuscleFromName(ex.name))}</div>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    if (horizon === "weeks") {
      const now = new Date();
      const dayCards = [];
      let doneCount = 0;
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = todayKeyStr(d);
        const label = d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
        const log = logs[key];
        const rest = isRestDay(d);
        if (log) doneCount++;
        dayCards.push(`
          <div class="fitness-day-cell" style="border-color:${log ? "var(--accent-secondary)" : "var(--surface-border)"};">
            <span style="font-size:0.72rem;color:var(--taupe);font-weight:700;">${label}</span>
            <span style="font-size:0.6rem;padding:0.18rem 0.25rem;border-radius:999px;margin-top:0.35rem;font-weight:800;background:${log ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${log ? "var(--accent-tertiary)" : "var(--ink-muted)"};">
              ${log ? (log.type === "freeze" ? "FRZ" : log.type === "recovery" ? "REC" : "OK") : rest ? "RST" : "—"}
            </span>
          </div>
        `);
      }
      return `
        <div class="fitness-week-grid">${dayCards.join("")}</div>
        <div class="glass-card" style="padding:1rem;">
          <div style="font-weight:700;margin-bottom:0.25rem;">Weekly Split Adherence: ${doneCount} / 7 days active</div>
          <p style="font-size:0.82rem;color:var(--ink-soft);margin:0;">Scheduled rest days never break your streak.</p>
        </div>
      `;
    }

    const now = new Date();
    const cells = [];
    let monthDone = 0;
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = todayKeyStr(d);
      const logged = Boolean(logs[key]);
      if (logged) monthDone++;
      cells.push(`<div title="${key}" style="width:28px;height:28px;border-radius:8px;background:${logged ? "var(--accent-secondary)" : "rgba(255,255,255,0.08)"};display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:800;color:${logged ? "#0A0A0C" : "var(--ink-muted)"};">${d.getDate()}</div>`);
    }
    const prEntries = Object.entries(prRecords);

    return `
      <div class="glass-card" style="padding:1.15rem;margin-bottom:0.8rem;">
        <div class="widget-label-badge" style="margin-bottom:0.4rem;">Muscle Balance Radar</div>
        ${renderMuscleBalanceRadar(plans, logs)}
      </div>
      <div class="glass-card" style="text-align:center;padding:1.15rem;margin-bottom:0.8rem;">
        <div class="widget-label-badge">30-Day Adherence (${monthDone}/30)</div>
        <div style="display:flex;justify-content:center;gap:0.35rem;flex-wrap:wrap;max-width:420px;margin:0.75rem auto 0;">${cells.join("")}</div>
      </div>
      <div class="glass-card" style="padding:1.1rem;">
        <div class="widget-label-badge" style="margin-bottom:0.5rem;">PR Vault & Est. 1RM</div>
        ${prEntries.length ? prEntries.map(([name, w]) => `
          <div class="flex-between" style="padding:0.42rem 0;border-bottom:1px solid var(--surface-border);">
            <span style="font-weight:600;">${esc(name)}</span>
            <span class="pr-badge tabular-nums">🏆 ${w} kg (1RM ~${calcEst1RM(w, 5)}kg)</span>
          </div>
        `).join("") : `<div style="font-size:0.82rem;color:var(--taupe);">Complete sets in Live Workout to record PRs.</div>`}
      </div>
    `;
  }

  function openToolsModal() {
    const bw = getFitnessState().bodyWeights || [];
    U()?.openModal({
      title: "1RM Calculator & Body Weight",
      bodyHtml: `
        <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.6rem;">
          <div class="widget-label-badge">Estimated 1-Rep Max</div>
          <div class="grid-2">
            <input type="number" id="rm-w" class="input-field" placeholder="Weight (kg)" value="60" />
            <input type="number" id="rm-r" class="input-field" placeholder="Reps" value="8" />
          </div>
          <div id="rm-out" style="font-weight:800;color:var(--accent-primary);">Est. 1RM: ${calcEst1RM(60, 8)} kg</div>
        </div>
        <form id="bw-form" class="glass-subcard" style="display:flex;flex-direction:column;gap:0.55rem;">
          <div class="widget-label-badge">Log Body Weight (kg)</div>
          <div style="display:flex;gap:0.5rem;">
            <input type="number" step="0.1" id="bw-inp" class="input-field" placeholder="e.g. 72.5" required />
            <button type="submit" class="btn btn-primary btn-sm">Log</button>
          </div>
          <div style="font-size:0.78rem;color:var(--taupe);">${bw.length ? `Latest: ${bw[0].weight} kg (${bw[0].date})` : "No entries yet"}</div>
        </form>
      `,
      onOpen: (b) => {
        const wEl = b.querySelector("#rm-w"), rEl = b.querySelector("#rm-r"), out = b.querySelector("#rm-out");
        const upd = () => { out.textContent = `Est. 1RM: ${calcEst1RM(wEl.value, rEl.value)} kg`; };
        wEl.addEventListener("input", upd); rEl.addEventListener("input", upd);
        b.querySelector("#bw-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const val = Number(b.querySelector("#bw-inp").value);
          if (!val) return;
          S().updateState((st) => {
            st.fitness.bodyWeights = st.fitness.bodyWeights || [];
            st.fitness.bodyWeights.unshift({ date: todayKeyStr(), weight: val });
          });
          U()?.showToast?.(`Logged ${val} kg`);
          openToolsModal();
        });
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll(".horizon-btn").forEach((btn) => btn.addEventListener("click", () => { activeHorizon = btn.dataset.horizon; render(); }));
    document.getElementById("btn-log-recovery")?.addEventListener("click", () => finishWorkoutLog("recovery", "Active Recovery & Mobility", null, "recovery"));
    document.getElementById("btn-use-freeze")?.addEventListener("click", useStreakFreeze);
    document.getElementById("btn-fit-tools")?.addEventListener("click", openToolsModal);
    document.getElementById("btn-add-workout")?.addEventListener("click", () => openNewWorkoutModal());
    document.querySelectorAll("[data-start-plan]").forEach((b) => b.addEventListener("click", () => startPlanWorkout(b.dataset.startPlan)));
    document.querySelectorAll("[data-edit-plan]").forEach((b) => b.addEventListener("click", () => openNewWorkoutModal(b.dataset.editPlan)));
    document.querySelectorAll("[data-del-plan]").forEach((b) => b.addEventListener("click", () => {
      S().updateState((st) => { st.fitness.plans = st.fitness.plans.filter((p) => p.id !== b.dataset.delPlan); });
      U()?.showToast?.("Split deleted"); render();
    }));
  }

  function openNewWorkoutModal(planId = null) {
    const existing = planId ? getFitnessState().plans.find((p) => p.id === planId) : null;
    let draftExercises = existing ? existing.exercises.map((e) => ({ ...e })) : [];
    let libSearch = "";
    let customImgData = "";

    U()?.openModal({
      title: existing ? "Edit Workout Split" : "Create Workout Split",
      bodyHtml: `
        <form id="form-pro-workout" style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="form-group"><label class="form-label">Split Name *</label><input type="text" id="w-name" class="input-field" value="${esc(existing?.name || "")}" placeholder="e.g. Back & Biceps Power" required /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Target Focus</label><input type="text" id="w-muscle" class="input-field" value="${esc(existing?.focus || "")}" placeholder="Back • Arms" /></div>
            <div class="form-group"><label class="form-label">Duration</label><input type="text" id="w-time" class="input-field" value="${esc(existing?.duration || "50m")}" /></div>
          </div>

          <div class="form-group">
            <label class="form-label">Exercises in Split (<span id="wf-draft-count">${draftExercises.length}</span>)</label>
            <div id="wf-draft-list" style="display:flex;flex-direction:column;gap:0.4rem;"></div>
          </div>

          <!-- ADD ANY CUSTOM EXERCISE -->
          <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.55rem;">
            <div class="widget-label-badge">Add Any Custom Exercise</div>
            <input type="text" id="ce-name" class="input-field" placeholder="Type ANY exercise name (e.g. Cable Crossover)" />
            <div class="grid-2">
              <select id="ce-muscle">${MUSCLE_GROUPS.map((m) => `<option value="${m}">${m}</option>`).join("")}</select>
              <input type="file" id="ce-img" class="input-field" accept="image/*" title="Optional custom photo" />
            </div>
            <div class="grid-3">
              <input type="number" id="ce-sets" class="input-field" value="3" min="1" placeholder="Sets" />
              <input type="number" id="ce-reps" class="input-field" value="10" min="1" placeholder="Reps" />
              <input type="number" id="ce-wt" class="input-field" value="20" min="0" placeholder="Kg" />
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="ce-add-btn">+ Add Custom Exercise</button>
          </div>

          <div class="form-group">
            <label class="form-label">Or Quick-Add From Library</label>
            <input type="text" id="wf-lib-search" class="input-field" placeholder="Search Bench, Row, Squat, Plank..." />
            <div id="wf-lib-results" style="display:flex;flex-direction:column;gap:0.35rem;max-height:145px;overflow-y:auto;"></div>
          </div>

          <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Save Split"}</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        const draftEl = bodyEl.querySelector("#wf-draft-list");
        const countEl = bodyEl.querySelector("#wf-draft-count");
        const libEl = bodyEl.querySelector("#wf-lib-results");
        const ceName = bodyEl.querySelector("#ce-name");
        const ceMuscle = bodyEl.querySelector("#ce-muscle");

        ceName.addEventListener("input", () => {
          const guessed = inferMuscleFromName(ceName.value);
          ceMuscle.value = guessed;
          ceMuscle.dispatchEvent(new Event("change"));
        });

        bodyEl.querySelector("#ce-img").addEventListener("change", (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => { customImgData = r.result; };
          r.readAsDataURL(f);
        });

        bodyEl.querySelector("#ce-add-btn").addEventListener("click", async () => {
          const nm = ceName.value.trim();
          if (!nm) { U()?.showToast?.("Enter exercise name"); return; }
          const exId = U().uid("ex");
          let customImgKey = "";
          if (customImgData) {
            customImgKey = `ex_${exId}`;
            await M()?.saveImage?.(customImgKey, customImgData);
            customImgData = "";
          }
          draftExercises.push({
            id: exId,
            name: nm,
            muscle: ceMuscle.value || inferMuscleFromName(nm),
            customImgKey,
            sets: Number(bodyEl.querySelector("#ce-sets").value) || 3,
            reps: Number(bodyEl.querySelector("#ce-reps").value) || 10,
            weight: Number(bodyEl.querySelector("#ce-wt").value) || 0,
            restSec: 75
          });
          ceName.value = "";
          bodyEl.querySelector("#ce-img").value = "";
          drawDrafts();
        });

        function drawDrafts() {
          countEl.textContent = String(draftExercises.length);
          draftEl.innerHTML = draftExercises.length ? draftExercises.map((ex, i) => `
            <div class="catalog-widget-card" style="padding:0.45rem 0.65rem;">
              <div style="display:flex;align-items:center;gap:0.6rem;min-width:0;flex:1;">
                <div class="ex-thumb-circle" style="width:38px;height:38px;">${getAnatomicalSvg(ex.muscle || inferMuscleFromName(ex.name))}</div>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div>
                  <div style="font-size:0.7rem;color:var(--taupe);">${ex.sets}×${ex.reps} • ${ex.weight}kg • ${esc(ex.muscle)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" data-rm-draft="${i}">×</button>
            </div>
          `).join("") : `<div style="font-size:0.8rem;color:var(--taupe);">Add custom exercises or pick from library below.</div>`;

          draftEl.querySelectorAll("[data-rm-draft]").forEach((b) => b.addEventListener("click", () => {
            draftExercises.splice(Number(b.dataset.rmDraft), 1);
            drawDrafts();
          }));
        }

        function drawLib() {
          const q = libSearch.trim().toLowerCase();
          const list = EXERCISE_LIBRARY.filter((e) => !q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q));
          libEl.innerHTML = list.map((e) => `
            <button type="button" class="ff-select-opt" data-add-lib="${esc(e.name)}" style="padding:0.48rem 0.7rem;font-size:0.82rem;">
              <span>${esc(e.name)} <small style="color:var(--taupe);">(${esc(e.muscle)})</small></span>
              <span style="color:var(--accent-primary);">+ Add</span>
            </button>
          `).join("");
          libEl.querySelectorAll("[data-add-lib]").forEach((b) => b.addEventListener("click", () => {
            const found = EXERCISE_LIBRARY.find((x) => x.name === b.dataset.addLib);
            if (found) { draftExercises.push({ ...found, id: U().uid("ex") }); drawDrafts(); }
          }));
        }

        bodyEl.querySelector("#wf-lib-search").addEventListener("input", (e) => { libSearch = e.target.value; drawLib(); });
        drawDrafts();
        drawLib();

        bodyEl.querySelector("#form-pro-workout").addEventListener("submit", (e) => {
          e.preventDefault();
          const name = bodyEl.querySelector("#w-name").value.trim();
          const focus = bodyEl.querySelector("#w-muscle").value.trim() || "Strength";
          const duration = bodyEl.querySelector("#w-time").value.trim() || "45m";
          if (!draftExercises.length) draftExercises.push({ ...EXERCISE_LIBRARY[0], id: U().uid("ex") });

          S().updateState((st) => {
            if (existing) {
              const p = st.fitness.plans.find((x) => x.id === existing.id);
              if (p) Object.assign(p, { name, focus, duration, exercises: draftExercises });
            } else {
              st.fitness.plans.unshift({ id: U().uid("plan"), name, focus, duration, exercises: draftExercises });
            }
          });
          U()?.closeModal?.();
          U()?.showToast?.(existing ? "Workout updated" : "Workout saved");
          render();
        });
      }
    });
  }

  return { init: render, getStreak, getLogs, todayKeyStr, openNewWorkoutModal, startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
