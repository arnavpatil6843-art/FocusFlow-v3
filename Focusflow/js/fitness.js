/**
 * Nexora Pro Workout Tracker & Anti-Miss Accountability Engine
 * - Unified with FF.Storage (nexora_v1_state) for full Backup & Analytics sync
 * - Structured Exercise Templates (Muscle, Sets, Reps, Weight, Rest Seconds)
 * - Live Active Workout Player (Stopwatch, Auto Rest Timer, Set Checkboxes, PR Detection, Volume)
 * - Built-in Searchable Exercise Library
 * - Streak Freeze Tokens, Scheduled Rest Day Protection & 7-Day / 30-Day Adherence Matrices
 */

const NexoraFitness = (function () {
  let activeHorizon = "date"; // 'date' | 'weeks' | 'months'
  let activeSession = null; // { planId, planName, startedAt, exercises: [{ name, muscle, restSec, sets: [{ weight, reps, done, isPr }] }] }
  let workoutElapsedInterval = null;
  let restTimerInterval = null;
  let restRemaining = 0;
  let restTotal = 0;

  const EXERCISE_LIBRARY = [
    { name: "Bench Press", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 },
    { name: "Incline DB Press", muscle: "Chest", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Cable Flies", muscle: "Chest", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Deadlift", muscle: "Back", sets: 3, reps: 5, weight: 80, restSec: 120 },
    { name: "Pull-Ups", muscle: "Back", sets: 4, reps: 8, weight: 0, restSec: 90 },
    { name: "Lat Pulldown", muscle: "Back", sets: 4, reps: 10, weight: 45, restSec: 75 },
    { name: "Barbell Row", muscle: "Back", sets: 3, reps: 10, weight: 40, restSec: 75 },
    { name: "Overhead Press", muscle: "Shoulders", sets: 4, reps: 8, weight: 30, restSec: 90 },
    { name: "Lateral Raises", muscle: "Shoulders", sets: 4, reps: 15, weight: 8, restSec: 60 },
    { name: "Barbell Squat", muscle: "Legs", sets: 4, reps: 8, weight: 60, restSec: 120 },
    { name: "Romanian Deadlift", muscle: "Legs", sets: 3, reps: 10, weight: 50, restSec: 90 },
    { name: "Bulgarian Split Squat", muscle: "Legs", sets: 3, reps: 10, weight: 14, restSec: 75 },
    { name: "Leg Press", muscle: "Legs", sets: 3, reps: 12, weight: 100, restSec: 90 },
    { name: "Barbell Curl", muscle: "Arms", sets: 3, reps: 10, weight: 20, restSec: 60 },
    { name: "Hammer Curls", muscle: "Arms", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Tricep Rope Pushdown", muscle: "Arms", sets: 3, reps: 12, weight: 20, restSec: 60 },
    { name: "Hanging Leg Raises", muscle: "Core", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "Cable Crunch", muscle: "Core", sets: 3, reps: 15, weight: 25, restSec: 60 }
  ];

  function S() { return window.FF?.Storage; }
  function U() { return window.FF?.Utils; }
  function esc(v) { return U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ""); }
  function todayKeyStr(d = new Date()) { return U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10); }

  function migrateLegacyIfNeeded() {
    const st = S()?.getState();
    if (!st) return;
    if (!st.fitness.migratedLegacy) {
      try {
        const oldLogs = JSON.parse(localStorage.getItem("nexora_fitness_logs") || "{}");
        const oldStreak = parseInt(localStorage.getItem("nexora_fitness_streak") || "0", 10);
        if (Object.keys(oldLogs).length && !Object.keys(st.fitness.logs || {}).length) {
          st.fitness.logs = oldLogs;
        }
        if (oldStreak > (st.fitness.streak || 0)) st.fitness.streak = oldStreak;
        st.fitness.migratedLegacy = true;
        S().saveState(st);
      } catch (_) {}
    }
  }

  function getFitnessState() {
    migrateLegacyIfNeeded();
    return S().getState().fitness;
  }

  function getLogs() {
    return getFitnessState().logs || {};
  }

  function getStreak() {
    return getFitnessState().streak || 0;
  }

  function isRestDay(date = new Date()) {
    const restDays = getFitnessState().restDaysPerWeek || [0];
    return restDays.includes(date.getDay());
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
        planId,
        planName: planName || "Training Session",
        type,
        volume,
        exercises: exercises || [],
        completedAt: Date.now()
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
    else U()?.showToast?.(type === "recovery" ? "Active Recovery logged — Streak protected!" : "Workout session saved!");

    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function useStreakFreeze() {
    const today = todayKeyStr();
    const f = getFitnessState();
    if ((f.freezeTokens || 0) <= 0) {
      U()?.showToast?.("No Streak Freeze tokens left — earn 1 every 7 streak days");
      return;
    }
    S().updateState((st) => {
      st.fitness.freezeTokens = Math.max(0, (st.fitness.freezeTokens || 0) - 1);
      st.fitness.logs = st.fitness.logs || {};
      st.fitness.logs[today] = { planId: "freeze", planName: "Streak Shield Freeze", type: "freeze", volume: 0, completedAt: Date.now() };
    });
    U()?.showToast?.("🛡️ Streak Freeze applied for today");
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
          muscle: ex.muscle || "General",
          restSec: Number(ex.restSec) || 75,
          prevPr,
          sets: Array.from({ length: count }, () => ({
            weight: Number(ex.weight) || 0,
            reps: Number(ex.reps) || 10,
            done: false,
            isPr: false
          }))
        };
      })
    };

    startWorkoutStopwatch();
    render();
  }

  function startWorkoutStopwatch() {
    if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
    workoutElapsedInterval = setInterval(() => {
      const el = document.getElementById("wf-live-clock");
      if (!el || !activeSession) return;
      const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }, 1000);
  }

  function triggerRestTimer(seconds) {
    if (restTimerInterval) clearInterval(restTimerInterval);
    restTotal = Math.max(10, Number(seconds) || 75);
    restRemaining = restTotal;
    updateRestBar();
    restTimerInterval = setInterval(() => {
      restRemaining--;
      updateRestBar();
      if (restRemaining <= 0) {
        clearInterval(restTimerInterval);
        restTimerInterval = null;
        U()?.haptic?.(35);
        U()?.playTone?.("chime");
        U()?.showToast?.("Rest complete — hit your next set!");
        updateRestBar();
      }
    }, 1000);
  }

  function updateRestBar() {
    const bar = document.getElementById("wf-rest-banner");
    const txt = document.getElementById("wf-rest-clock");
    if (!bar || !txt) return;
    if (restRemaining <= 0) {
      bar.classList.add("hidden");
    } else {
      bar.classList.remove("hidden");
      txt.textContent = `${restRemaining}s`;
    }
  }

  function render() {
    const container = document.getElementById("view-fitness");
    if (!container) return;

    const f = getFitnessState();
    const plans = f.plans || [];
    const logs = f.logs || {};
    const streak = f.streak || 0;
    const freezeTokens = f.freezeTokens || 0;
    const todayKey = todayKeyStr();
    const todayLog = logs[todayKey];
    const isCompletedToday = Boolean(todayLog);
    const restDayToday = isRestDay();

    if (activeSession) {
      renderActiveWorkoutPlayer(container);
      return;
    }

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Fitness Suite</h2>
          <div class="header-date">Pro Strength & Recovery Tracker</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ New Routine</button>
      </div>

      <!-- Accountability & Streak Shield -->
      <div class="accountability-card">
        <div style="flex:1;min-width:220px;">
          <div class="accountability-badge">
            ⚡ ${streak} DAY STREAK • 🛡️ ${freezeTokens} FREEZE TOKEN${freezeTokens === 1 ? "" : "S"}
          </div>
          <h4>${isCompletedToday ? `${esc(todayLog.planName)} Completed!` : restDayToday ? "Scheduled Recovery Day" : "Ready to Train Today"}</h4>
          <p>${isCompletedToday
            ? `Logged ${todayLog.volume ? `${todayLog.volume.toLocaleString()} kg volume • ` : ""}Recovery mode active.`
            : restDayToday
              ? "Rest day protects your streak automatically, or log light mobility."
              : "Never miss twice — start a structured split or log active recovery."}</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${!isCompletedToday ? `
            <button type="button" class="btn btn-primary btn-sm" id="btn-log-recovery">Active Recovery</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-use-freeze">Use Freeze</button>
          ` : `
            <span class="workout-tag-pill" style="padding:0.5rem 0.9rem;">✓ Today Secured</span>
          `}
        </div>
      </div>

      <!-- Horizon Filter -->
      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">7-Day Split</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">PRs & Matrix</button>
      </div>

      <div id="fitness-horizon-slot">
        ${renderHorizonContent(activeHorizon, plans, logs, f.prRecords || {})}
      </div>
    `;

    bindEvents();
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
          <h2 class="home-section-title">${esc(activeSession.planName)}</h2>
          <div class="header-date tabular-nums">LIVE • <span id="wf-live-clock">${clockStr}</span> • ${doneSets}/${totalSets} SETS • ${volume.toLocaleString()} KG</div>
        </div>
        <div style="display:flex;gap:0.45rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="wf-cancel-session">Discard</button>
          <button type="button" class="btn btn-primary btn-sm" id="wf-finish-session">Finish</button>
        </div>
      </div>

      <div id="wf-rest-banner" class="glass-card ${restRemaining > 0 ? "" : "hidden"}" style="padding:0.85rem 1rem;border-color:var(--accent-primary);">
        <div class="flex-between">
          <div>
            <div class="widget-label-badge">Rest Countdown</div>
            <div id="wf-rest-clock" class="tabular-nums" style="font-family:var(--font-mono);font-size:1.4rem;font-weight:700;color:var(--accent-primary);">${restRemaining}s</div>
          </div>
          <div style="display:flex;gap:0.4rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="wf-rest-plus">+15s</button>
            <button type="button" class="btn btn-primary btn-sm" id="wf-rest-skip">Skip Rest</button>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:0.85rem;">
        ${activeSession.exercises.map((ex, exIdx) => `
          <div class="glass-card" style="padding:1.1rem;display:flex;flex-direction:column;gap:0.65rem;">
            <div class="flex-between">
              <div>
                <div style="font-weight:700;font-size:1rem;">${esc(ex.name)}</div>
                <div style="font-size:0.75rem;color:var(--taupe);">${esc(ex.muscle)} • Rest ${ex.restSec}s ${ex.prevPr ? `• Best: ${ex.prevPr} kg` : ""}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-add-set="${exIdx}">+ Set</button>
            </div>
            <div style="display:grid;grid-template-columns:36px 1fr 1fr 40px;gap:0.45rem;font-size:0.68rem;color:var(--taupe);font-weight:700;padding:0 0.55rem;">
              <span>SET</span><span>KG</span><span>REPS</span><span>DONE</span>
            </div>
            ${ex.sets.map((set, sIdx) => `
              <div class="set-row ${set.done ? "done" : ""}">
                <span class="tabular-nums" style="font-weight:800;font-size:0.82rem;text-align:center;">${sIdx + 1}</span>
                <input type="number" class="input-field tabular-nums" style="padding:0.42rem 0.6rem;font-size:0.86rem;" data-set-w="${exIdx},${sIdx}" value="${set.weight}" min="0" step="0.5" />
                <input type="number" class="input-field tabular-nums" style="padding:0.42rem 0.6rem;font-size:0.86rem;" data-set-r="${exIdx},${sIdx}" value="${set.reps}" min="1" />
                <button type="button" class="tt-check-circle ${set.done ? "checked" : ""}" data-set-done="${exIdx},${sIdx}" style="margin:auto;" aria-label="Complete set">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
              </div>
            `).join("")}
          </div>
        `).join("")}
      </div>
    `;

    document.getElementById("wf-cancel-session")?.addEventListener("click", () => {
      activeSession = null;
      if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
      if (restTimerInterval) clearInterval(restTimerInterval);
      restRemaining = 0;
      render();
    });
    document.getElementById("wf-finish-session")?.addEventListener("click", () => {
      const donePlan = activeSession;
      activeSession = null;
      if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
      if (restTimerInterval) clearInterval(restTimerInterval);
      restRemaining = 0;
      finishWorkoutLog(donePlan.planId, donePlan.planName, donePlan.exercises, "workout");
    });
    document.getElementById("wf-rest-plus")?.addEventListener("click", () => { restRemaining += 15; updateRestBar(); });
    document.getElementById("wf-rest-skip")?.addEventListener("click", () => {
      if (restTimerInterval) clearInterval(restTimerInterval);
      restRemaining = 0;
      updateRestBar();
    });
    document.querySelectorAll("[data-add-set]").forEach((b) => {
      b.addEventListener("click", () => {
        const ex = activeSession.exercises[Number(b.dataset.addSet)];
        const last = ex.sets[ex.sets.length - 1] || { weight: 20, reps: 10 };
        ex.sets.push({ weight: last.weight, reps: last.reps, done: false, isPr: false });
        render();
      });
    });
    document.querySelectorAll("[data-set-w]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const [eI, sI] = inp.dataset.setW.split(",").map(Number);
        activeSession.exercises[eI].sets[sI].weight = Number(inp.value) || 0;
      });
    });
    document.querySelectorAll("[data-set-r]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const [eI, sI] = inp.dataset.setR.split(",").map(Number);
        activeSession.exercises[eI].sets[sI].reps = Number(inp.value) || 1;
      });
    });
    document.querySelectorAll("[data-set-done]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [eI, sI] = btn.dataset.setDone.split(",").map(Number);
        const ex = activeSession.exercises[eI];
        const set = ex.sets[sI];
        set.done = !set.done;
        U()?.haptic?.(10);
        if (set.done) {
          if (ex.prevPr > 0 && Number(set.weight) > ex.prevPr) {
            U()?.showToast?.(`🏆 New ${ex.name} PR: ${set.weight} kg!`);
          }
          triggerRestTimer(ex.restSec);
        }
        render();
      });
    });
  }

  function renderHorizonContent(horizon, plans, logs, prRecords) {
    const todayKey = todayKeyStr();

    if (horizon === "date") {
      if (!plans.length) {
        return `<div class="glass-card" style="padding:2rem;text-align:center;color:var(--taupe);">No workout splits yet. Tap "+ New Routine" to build one from the exercise library.</div>`;
      }
      return `
        <div class="workout-list">
          ${plans.map((p) => {
            const doneThis = logs[todayKey]?.planId === p.id;
            const exSummary = (p.exercises || []).map((e) => `${e.name} ${e.sets}×${e.reps}`).join(" • ");
            return `
              <div class="workout-item ${doneThis ? "is-done" : ""}">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:1.05rem;color:var(--ink);">${esc(p.name)}</div>
                  <div style="display:flex;align-items:center;gap:0.5rem;margin:0.25rem 0;flex-wrap:wrap;">
                    <span class="workout-tag-pill">${esc(p.focus || "Strength")}</span>
                    <span style="font-size:0.78rem;color:var(--taupe);">⏱ ${esc(p.duration || "45m")} • ${(p.exercises || []).length} exercises</span>
                  </div>
                  <div style="font-size:0.8rem;color:var(--ink-muted);margin-top:0.25rem;">${esc(exSummary)}</div>
                </div>
                <div style="display:flex;align-items:center;gap:0.4rem;flex-shrink:0;">
                  <button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${doneThis ? "Again" : "Start"}</button>
                  <button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:34px;height:34px;" aria-label="Edit">${window.FF?.Icons?.edit || "✎"}</button>
                  <button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:34px;height:34px;" aria-label="Delete">${window.FF?.Icons?.trash || "×"}</button>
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
        const label = d.toLocaleDateString(undefined, { weekday: "short" });
        const log = logs[key];
        const rest = isRestDay(d);
        if (log) doneCount++;
        dayCards.push(`
          <div style="display:flex;flex-direction:column;align-items:center;padding:0.8rem 0.25rem;background:var(--surface-sub);border:1px solid ${log ? "var(--accent-secondary)" : "var(--surface-border)"};border-radius:var(--radius-sm);text-align:center;">
            <span style="font-size:0.74rem;color:var(--taupe);font-weight:700;">${label}</span>
            <span style="font-size:0.66rem;padding:0.2rem 0.45rem;border-radius:999px;margin-top:0.4rem;font-weight:800;background:${log ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${log ? "var(--accent-tertiary)" : "var(--ink-muted)"};">
              ${log ? (log.type === "freeze" ? "Freeze" : log.type === "recovery" ? "Recov" : "Done") : rest ? "Rest" : "Open"}
            </span>
          </div>
        `);
      }
      return `
        <div style="display:grid;grid-template-columns:repeat(7, 1fr);gap:0.4rem;margin-bottom:0.85rem;">
          ${dayCards.join("")}
        </div>
        <div class="glass-subcard">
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
      cells.push(`
        <div title="${key}" style="width:30px;height:30px;border-radius:8px;background:${logged ? "var(--accent-secondary)" : "rgba(255,255,255,0.08)"};display:flex;align-items:center;justify-content:center;font-size:0.74rem;font-weight:800;color:${logged ? "#0A0A0C" : "var(--ink-muted)"};">
          ${d.getDate()}
        </div>
      `);
    }
    const prEntries = Object.entries(prRecords);

    return `
      <div class="glass-subcard" style="text-align:center;padding:1.25rem;margin-bottom:0.85rem;">
        <h4 style="font-family:var(--font-display);font-size:1.5rem;margin:0 0 0.3rem 0;">30-Day Training Matrix</h4>
        <p style="font-size:0.82rem;color:var(--taupe);margin-bottom:0.95rem;">${monthDone} sessions completed in the last 30 days.</p>
        <div style="display:flex;justify-content:center;gap:0.4rem;flex-wrap:wrap;max-width:440px;margin:0 auto;">${cells.join("")}</div>
      </div>
      <div class="glass-card" style="padding:1.15rem;">
        <div class="widget-label-badge" style="margin-bottom:0.6rem;">Personal Records (PR Vault)</div>
        ${prEntries.length ? prEntries.map(([name, w]) => `
          <div class="flex-between" style="padding:0.45rem 0;border-bottom:1px solid var(--surface-border);">
            <span style="font-weight:600;">${esc(name)}</span>
            <span class="pr-badge tabular-nums">🏆 ${w} kg</span>
          </div>
        `).join("") : `<div style="font-size:0.84rem;color:var(--taupe);">Complete sets in the Live Workout Player to record PRs.</div>`}
      </div>
    `;
  }

  function bindEvents() {
    document.querySelectorAll(".horizon-btn").forEach((btn) => {
      btn.addEventListener("click", () => { activeHorizon = btn.getAttribute("data-horizon"); render(); });
    });
    document.getElementById("btn-log-recovery")?.addEventListener("click", () => finishWorkoutLog("recovery", "Active Recovery & Mobility", null, "recovery"));
    document.getElementById("btn-use-freeze")?.addEventListener("click", useStreakFreeze);
    document.getElementById("btn-add-workout")?.addEventListener("click", () => openNewWorkoutModal());

    document.querySelectorAll("[data-start-plan]").forEach((btn) => {
      btn.addEventListener("click", () => startPlanWorkout(btn.getAttribute("data-start-plan")));
    });
    document.querySelectorAll("[data-edit-plan]").forEach((btn) => {
      btn.addEventListener("click", () => openNewWorkoutModal(btn.getAttribute("data-edit-plan")));
    });
    document.querySelectorAll("[data-del-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-plan");
        S().updateState((st) => { st.fitness.plans = st.fitness.plans.filter((p) => p.id !== id); });
        U()?.showToast?.("Routine removed");
        render();
      });
    });
  }

  function openNewWorkoutModal(planId = null) {
    const existing = planId ? getFitnessState().plans.find((p) => p.id === planId) : null;
    let draftExercises = existing ? existing.exercises.map((e) => ({ ...e })) : [];
    let libSearch = "";

    U()?.openModal({
      title: existing ? "Edit Workout Split" : "Create Workout Split",
      bodyHtml: `
        <form id="form-pro-workout" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="form-group">
            <label class="form-label">Split Title *</label>
            <input type="text" id="w-name" class="input-field" value="${esc(existing?.name || "")}" placeholder="e.g. Upper Body Power" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Target Focus</label>
              <input type="text" id="w-muscle" class="input-field" value="${esc(existing?.focus || "")}" placeholder="Chest • Back" />
            </div>
            <div class="form-group">
              <label class="form-label">Est. Duration</label>
              <input type="text" id="w-time" class="input-field" value="${esc(existing?.duration || "50m")}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Selected Exercises (<span id="wf-draft-count">${draftExercises.length}</span>)</label>
            <div id="wf-draft-list" style="display:flex;flex-direction:column;gap:0.4rem;"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Add From Exercise Library</label>
            <input type="text" id="wf-lib-search" class="input-field" placeholder="Search Bench, Squat, Pull-Ups..." />
            <div id="wf-lib-results" style="display:flex;flex-direction:column;gap:0.35rem;max-height:155px;overflow-y:auto;"></div>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Save Routine"}</button>
        </form>
      `,
      onOpen: (bodyEl) => {
        const draftEl = bodyEl.querySelector("#wf-draft-list");
        const countEl = bodyEl.querySelector("#wf-draft-count");
        const libEl = bodyEl.querySelector("#wf-lib-results");

        function drawDrafts() {
          countEl.textContent = String(draftExercises.length);
          draftEl.innerHTML = draftExercises.length ? draftExercises.map((ex, i) => `
            <div class="catalog-widget-card" style="padding:0.55rem 0.75rem;">
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:0.86rem;">${esc(ex.name)}</div>
                <div style="font-size:0.72rem;color:var(--taupe);">${ex.sets} sets × ${ex.reps} reps • ${ex.weight} kg</div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" data-rm-draft="${i}">×</button>
            </div>
          `).join("") : `<div style="font-size:0.8rem;color:var(--taupe);">Tap exercises below to build your routine.</div>`;

          draftEl.querySelectorAll("[data-rm-draft]").forEach((b) => {
            b.addEventListener("click", () => {
              draftExercises.splice(Number(b.dataset.rmDraft), 1);
              drawDrafts();
            });
          });
        }

        function drawLib() {
          const q = libSearch.trim().toLowerCase();
          const list = EXERCISE_LIBRARY.filter((e) => !q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q));
          libEl.innerHTML = list.map((e, idx) => `
            <button type="button" class="ff-select-opt" data-add-lib="${esc(e.name)}" style="padding:0.55rem 0.75rem;font-size:0.82rem;">
              <span>${esc(e.name)} <small style="color:var(--taupe);">(${esc(e.muscle)})</small></span>
              <span style="color:var(--accent-primary);">+ Add</span>
            </button>
          `).join("");
          libEl.querySelectorAll("[data-add-lib]").forEach((b) => {
            b.addEventListener("click", () => {
              const found = EXERCISE_LIBRARY.find((x) => x.name === b.dataset.addLib);
              if (found) {
                draftExercises.push({ ...found, id: U().uid("ex") });
                drawDrafts();
              }
            });
          });
        }

        bodyEl.querySelector("#wf-lib-search").addEventListener("input", (e) => {
          libSearch = e.target.value;
          drawLib();
        });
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
          U()?.showToast?.(existing ? "Workout split updated" : "Workout split created");
          render();
        });
      }
    });
  }

  return { init: render, getStreak, getLogs, todayKeyStr, openNewWorkoutModal, startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
