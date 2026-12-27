/**
 * Nexora Fitness Engine & Anti-Miss Accountability Shield
 * Features:
 * - Workout List Creator (Routines, Sets, Reps, Muscles)
 * - Time Horizon Filters: Date (Daily), Weeks (7-Day Split), Months (Cycle Adherence)
 * - "Never Miss Twice" Accountability Shield with notifications & streak protector
 */

const NexoraFitness = (function () {
  const STORAGE_KEY = "nexora_fitness_routines";
  const LOGS_KEY = "nexora_fitness_logs";
  const STREAK_KEY = "nexora_fitness_streak";

  let activeHorizon = "date"; // 'date' | 'weeks' | 'months'

  const defaultRoutines = [
    {
      id: "wf_1",
      title: "Chest & Triceps Hypertrophy",
      muscle: "Chest / Arms",
      duration: "45m",
      exercises: "Bench Press 4x8, Incline Dumbbell Press 3x10, Cable Flies 3x12, Tricep Dips 3x12"
    },
    {
      id: "wf_2",
      title: "Back & Biceps Pull",
      muscle: "Back / Pull",
      duration: "50m",
      exercises: "Deadlift 3x5, Pull-ups 4x8, Barbell Row 3x10, Hammer Curls 3x12"
    },
    {
      id: "wf_3",
      title: "Leg Day & Core Ignition",
      muscle: "Lower Body",
      duration: "55m",
      exercises: "Barbell Squats 4x8, Romanian Deadlift 3x10, Bulgarian Split Squats 3x10, Hanging Leg Raises 3x15"
    }
  ];

  function esc(v) {
    if (window.FF?.Utils?.escapeHtml) return window.FF.Utils.escapeHtml(v);
    return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function todayKeyStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getRoutines() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : defaultRoutines;
    } catch (e) {
      return defaultRoutines;
    }
  }

  function saveRoutines(routines) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(routines));
  }

  function getLogs() {
    try {
      const data = localStorage.getItem(LOGS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  }

  function getStreak() {
    return parseInt(localStorage.getItem(STREAK_KEY) || "0", 10);
  }

  function logWorkoutComplete(routineId) {
    const logs = getLogs();
    const today = todayKeyStr();
    const wasAlreadyDone = Boolean(logs[today]);

    logs[today] = { routineId, completedAt: Date.now() };
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));

    if (!wasAlreadyDone) {
      const newStreak = getStreak() + 1;
      localStorage.setItem(STREAK_KEY, newStreak.toString());
    }

    window.FF?.Utils?.haptic?.(14);
    window.FF?.Utils?.showToast?.(wasAlreadyDone ? "Workout updated for today" : "Workout locked in for today!");
    window.dispatchEvent(new CustomEvent("nexora:data-updated"));
    render();
  }

  function deleteRoutine(routineId) {
    const routines = getRoutines().filter(r => r.id !== routineId);
    saveRoutines(routines);
    window.FF?.Utils?.showToast?.("Routine removed");
    render();
  }

  function render() {
    const container = document.getElementById("view-fitness");
    if (!container) return;

    const routines = getRoutines();
    const logs = getLogs();
    const streak = getStreak();
    const todayKey = todayKeyStr();
    const isCompletedToday = Boolean(logs[todayKey]);

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title">Fitness Suite</h2>
          <div class="header-date">Kinetic Health & Routine Matrix</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>New Routine</span>
        </button>
      </div>

      <!-- Never Miss Accountability Shield -->
      <div class="accountability-card">
        <div>
          <div class="accountability-badge">
            ⚡ NEVER MISS RULE • ${streak} DAYS ACTIVE STREAK
          </div>
          <h4>${isCompletedToday ? "Session Secured for Today!" : "Scheduled Training Session Today"}</h4>
          <p>${isCompletedToday ? "Great work! Recovery and muscle protein synthesis in progress." : "Never skip twice. Complete today's session or mark your active recovery."}</p>
        </div>
        <div>
          <button type="button" class="btn ${isCompletedToday ? "btn-ghost" : "btn-primary"}" id="btn-quick-log-today">
            ${isCompletedToday ? "✓ Session Done" : "Mark Done Today"}
          </button>
        </div>
      </div>

      <!-- Horizon Filter (Date, Weeks, Months) -->
      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Date (Daily Plan)</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">Weeks (7-Day Split)</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">Months (Adherence)</button>
      </div>

      <!-- Dynamic Horizon Body -->
      <div id="fitness-horizon-slot">
        ${renderHorizonContent(activeHorizon, routines, logs)}
      </div>
    `;

    bindEvents();
  }

  function renderHorizonContent(horizon, routines, logs) {
    const todayKey = todayKeyStr();
    const isCompletedToday = Boolean(logs[todayKey]);

    if (horizon === "date") {
      if (!routines.length) {
        return `<div class="glass-subcard" style="text-align:center;color:var(--taupe);">No routines yet. Tap "+ New Routine" to create one.</div>`;
      }
      return `
        <div class="workout-list">
          ${routines.map(r => {
            const doneThis = logs[todayKey]?.routineId === r.id || isCompletedToday;
            return `
              <div class="workout-item ${doneThis ? "is-done" : ""}">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:1.05rem;color:var(--ink);">${esc(r.title)}</div>
                  <div style="display:flex;align-items:center;gap:0.6rem;margin:0.25rem 0;flex-wrap:wrap;">
                    <span class="workout-tag-pill">${esc(r.muscle)}</span>
                    <span style="font-size:0.8rem;color:var(--taupe);">⏱ ${esc(r.duration)}</span>
                  </div>
                  <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:0.3rem;">${esc(r.exercises)}</div>
                </div>
                <div style="display:flex;align-items:center;gap:0.45rem;flex-shrink:0;">
                  <button type="button" class="icon-btn" data-delete-workout="${esc(r.id)}" title="Delete Routine" aria-label="Delete Routine" style="min-width:36px;height:36px;">
                    <svg viewBox="0 0 24 24" width="15" height="15"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
                  </button>
                  <button type="button" class="workout-btn-check ${doneThis ? "completed" : ""}" data-id="${esc(r.id)}" title="Complete Workout" aria-label="Complete Workout">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
                  </button>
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
        const logged = Boolean(logs[key]);
        if (logged) doneCount++;
        dayCards.push(`
          <div style="display:flex;flex-direction:column;align-items:center;padding:0.8rem 0.2rem;background:var(--surface-sub);border:1px solid ${logged ? "var(--accent-secondary)" : "var(--surface-border)"};border-radius:var(--radius-sm);text-align:center;">
            <span style="font-size:0.75rem;color:var(--taupe);font-weight:700;">${label}</span>
            <span style="font-size:0.68rem;padding:0.2rem 0.45rem;border-radius:999px;margin-top:0.4rem;font-weight:800;background:${logged ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${logged ? "var(--accent-tertiary)" : "var(--ink-muted)"};">
              ${logged ? "Done" : (d.getDay() === 0 ? "Rest" : "Open")}
            </span>
          </div>
        `);
      }
      const pct = Math.round((doneCount / 7) * 100);
      return `
        <div style="display:grid;grid-template-columns:repeat(7, 1fr);gap:0.4rem;margin-bottom:1rem;">
          ${dayCards.join("")}
        </div>
        <div class="glass-subcard">
          <div style="font-weight:700;margin-bottom:0.3rem;">7-Day Activity: ${doneCount} / 7 days logged (${pct}%)</div>
          <p style="font-size:0.84rem;color:var(--ink-soft);margin:0;">Stay consistent with the Never Miss Twice rule.</p>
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
        <div title="${key}" style="width:30px;height:30px;border-radius:8px;background:${logged ? "var(--accent-secondary)" : "rgba(255,255,255,0.08)"};display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:800;color:${logged ? "#0A0A0C" : "var(--ink-muted)"};">
          ${d.getDate()}
        </div>
      `);
    }

    return `
      <div class="glass-subcard" style="text-align:center;padding:1.4rem;">
        <h4 style="font-family:var(--font-serif);font-size:1.6rem;margin:0 0 0.4rem 0;">30-Day Adherence Matrix</h4>
        <p style="font-size:0.85rem;color:var(--taupe);margin-bottom:1.1rem;">${monthDone} sessions completed in the last 30 days.</p>
        <div style="display:flex;justify-content:center;gap:0.45rem;flex-wrap:wrap;max-width:440px;margin:0 auto;">
          ${cells.join("")}
        </div>
      </div>
    `;
  }

  function bindEvents() {
    document.querySelectorAll(".horizon-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeHorizon = btn.getAttribute("data-horizon");
        render();
      });
    });

    const quickLog = document.getElementById("btn-quick-log-today");
    if (quickLog) {
      quickLog.addEventListener("click", () => logWorkoutComplete("quick_today"));
    }

    document.querySelectorAll(".workout-btn-check").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        logWorkoutComplete(id);
      });
    });

    document.querySelectorAll("[data-delete-workout]").forEach(btn => {
      btn.addEventListener("click", () => {
        deleteRoutine(btn.getAttribute("data-delete-workout"));
      });
    });

    const addBtn = document.getElementById("btn-add-workout");
    if (addBtn) {
      addBtn.addEventListener("click", openNewWorkoutModal);
    }
  }

  function openNewWorkoutModal() {
    const modalBackdrop = document.getElementById("modal-backdrop");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalFooter = document.getElementById("modal-footer");
    if (!modalBackdrop) return;

    modalTitle.textContent = "New Workout Routine";
    modalBody.innerHTML = `
      <form id="form-new-workout" style="display:flex;flex-direction:column;gap:1rem;">
        <div class="form-group">
          <label class="form-label">Routine Title</label>
          <input type="text" id="w-name" class="input-field" placeholder="e.g. Upper Body Power" required />
        </div>
        <div class="form-group">
          <label class="form-label">Target Focus</label>
          <input type="text" id="w-muscle" class="input-field" placeholder="e.g. Chest / Back / Core" required />
        </div>
        <div class="form-group">
          <label class="form-label">Target Duration</label>
          <input type="text" id="w-time" class="input-field" placeholder="e.g. 45m" required />
        </div>
        <div class="form-group">
          <label class="form-label">Exercises & Sets</label>
          <textarea id="w-exercises" class="input-field" rows="3" placeholder="Incline DB Press 3x10, Lateral Raises 4x15..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary" style="margin-top:0.4rem;">Save Routine</button>
      </form>
    `;

    modalFooter.classList.add("hidden");
    modalBackdrop.classList.remove("hidden");

    document.getElementById("form-new-workout").addEventListener("submit", (e) => {
      e.preventDefault();
      const routines = getRoutines();
      routines.push({
        id: "wf_" + Date.now(),
        title: document.getElementById("w-name").value.trim(),
        muscle: document.getElementById("w-muscle").value.trim(),
        duration: document.getElementById("w-time").value.trim(),
        exercises: document.getElementById("w-exercises").value.trim()
      });
      saveRoutines(routines);
      modalBackdrop.classList.add("hidden");
      window.FF?.Utils?.showToast?.("Workout routine saved");
      render();
    });
  }

  return { init: render, getStreak, getLogs, todayKeyStr, openNewWorkoutModal };
})();

window.NexoraFitness = NexoraFitness;
