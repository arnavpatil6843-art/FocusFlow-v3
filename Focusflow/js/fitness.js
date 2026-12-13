(function () {
  const FF = (window.FF = window.FF || {});
  let restSecondsLeft = 0;
  let restInterval = null;

  function stopRestTimer() {
    if (restInterval) clearInterval(restInterval);
    restInterval = null;
    restSecondsLeft = 0;
  }

  function startRestTimer(seconds) {
    stopRestTimer();
    restSecondsLeft = Math.max(5, Number(seconds) || 60);
    FF.Utils.haptic?.(10);
    const updateEl = () => {
      const el = document.getElementById('fit-rest-readout');
      if (el) {
        const m = Math.floor(restSecondsLeft / 60);
        const s = restSecondsLeft % 60;
        el.textContent = restSecondsLeft > 0 ? `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : 'Ready';
      }
    };
    updateEl();
    restInterval = setInterval(() => {
      restSecondsLeft--;
      if (restSecondsLeft <= 0) {
        stopRestTimer();
        FF.Utils.haptic?.(20);
        FF.Utils.playChime();
        FF.Utils.showToast('Rest timer complete — ready for next set.');
        if (FF.Navigation?.getCurrentView() === 'fitness') render();
      } else {
        updateEl();
      }
    }, 1000);
    if (FF.Navigation?.getCurrentView() === 'fitness') render();
  }

  function findLastLogForExercise(exerciseName) {
    const clean = (exerciseName || '').trim().toLowerCase();
    if (!clean) return null;
    const logs = FF.Storage.getState().fitness.logs || [];
    return logs.find((l) => (l.exerciseName || '').trim().toLowerCase() === clean) || null;
  }

  function quickLogExercise(plan, ex) {
    const today = FF.Utils.todayStr();
    const prev = findLastLogForExercise(ex.name);
    FF.Storage.updateState((s) => {
      s.fitness.logs.unshift({
        id: FF.Utils.uid('wlog'),
        date: today,
        planName: plan.name,
        exerciseName: ex.name,
        sets: prev ? prev.sets : (ex.sets || 3),
        reps: prev ? prev.reps : (ex.reps || 10),
        weight: prev ? prev.weight : (ex.weight || 0),
        durationMins: ex.durationMins || 8,
        difficulty: prev ? prev.difficulty : (ex.difficulty || 'Moderate'),
        notes: prev?.notes || ''
      });
    });
    FF.Utils.haptic?.(12);
    FF.Utils.showToast(`Logged ${ex.name}.`);
    FF.Navigation.refreshActiveView();
  }

  function openAddExerciseToPlanModal(defaultPlanId = null) {
    const st = FF.Storage.getState();
    const plans = st.fitness.plans || [];
    if (plans.length === 0) { openPlanModal(null); return; }
    const selId = defaultPlanId || plans[0].id;

    FF.Utils.openModal({
      title: 'Add Exercise to Plan',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="ae-plan">Workout Plan</label>
            <select id="ae-plan" class="input-field">
              ${plans.map((p) => `<option value="${p.id}" ${p.id === selId ? 'selected' : ''}>${FF.Utils.escapeHtml(p.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ae-name">Exercise Name *</label>
            <input id="ae-name" class="input-field" placeholder="e.g., Bicep Curl, Pull-Up, Lunge">
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="ae-sets">Sets</label><input type="number" min="1" id="ae-sets" class="input-field" value="3"></div>
            <div class="form-group"><label class="form-label" for="ae-reps">Reps</label><input type="number" min="1" id="ae-reps" class="input-field" value="10"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="ae-weight">Weight (kg)</label><input type="number" min="0" step="0.5" id="ae-weight" class="input-field" value="0"></div>
            <div class="form-group">
              <label class="form-label" for="ae-diff">Difficulty</label>
              <select id="ae-diff" class="input-field"><option value="Easy">Easy</option><option value="Moderate" selected>Moderate</option><option value="Challenging">Challenging</option></select>
            </div>
          </div>
          <div class="form-group"><label class="form-label" for="ae-inst">Form Notes</label><input id="ae-inst" class="input-field" placeholder="Control each repetition with steady breathing"></div>
          <div class="form-group"><label class="form-label" for="ae-video">Reference Video URL (Optional)</label><input id="ae-video" class="input-field" placeholder="https://..."></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="ae-cancel">Cancel</button><button type="button" class="btn btn-primary" id="ae-save">Add Exercise</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#ae-cancel').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#ae-save').addEventListener('click', () => {
          const name = body.querySelector('#ae-name').value.trim();
          if (!name) { FF.Utils.showToast('Please enter an exercise name.'); return; }
          const planId = body.querySelector('#ae-plan').value;
          FF.Storage.updateState((s) => {
            const target = s.fitness.plans.find((p) => p.id === planId);
            if (target) {
              target.exercises.push({
                id: FF.Utils.uid('ex'), name,
                sets: Math.max(1, Number(body.querySelector('#ae-sets').value || 3)),
                reps: Math.max(1, Number(body.querySelector('#ae-reps').value || 10)),
                weight: Math.max(0, Number(body.querySelector('#ae-weight').value || 0)),
                durationMins: 6, difficulty: body.querySelector('#ae-diff').value, notes: '',
                instruction: body.querySelector('#ae-inst').value.trim() || 'Move with smooth, controlled form.',
                videoUrl: body.querySelector('#ae-video').value.trim()
              });
            }
          });
          FF.Utils.closeModal();
          FF.Utils.showToast(`Added "${name}".`);
          render();
        });
      }
    });
  }

  function openPlanModal(existingPlan = null) {
    const plan = existingPlan || { id: null, name: '', focus: 'Balanced Strength', suggested: false, exercises: [] };
    const draftExercises = JSON.parse(JSON.stringify(plan.exercises || []));

    FF.Utils.openModal({
      title: existingPlan ? 'Customise Workout Plan' : 'Create Workout Plan',
      bodyHtml: `
        <div class="stack-md">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="fp-name">Plan Name *</label><input id="fp-name" class="input-field" value="${FF.Utils.escapeHtml(plan.name)}" placeholder="e.g., Morning Strength"></div>
            <div class="form-group"><label class="form-label" for="fp-focus">Focus</label><input id="fp-focus" class="input-field" value="${FF.Utils.escapeHtml(plan.focus)}" placeholder="Strength / Mobility"></div>
          </div>
          <div class="flex-between"><strong id="fp-ex-count">Exercises (${draftExercises.length})</strong><button type="button" class="btn btn-primary btn-sm" id="fp-add-ex">+ Add Exercise</button></div>
          <div id="fp-ex-list" class="stack-sm"></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="fp-cancel">Cancel</button><button type="button" class="btn btn-primary" id="fp-save">Save Plan</button>',
      onOpen: (body, footer) => {
        const listEl = body.querySelector('#fp-ex-list');
        const countEl = body.querySelector('#fp-ex-count');

        function drawList(scrollLast = false) {
          countEl.textContent = `Exercises (${draftExercises.length})`;
          listEl.innerHTML = draftExercises.map((ex, i) => `
            <div class="glass-subcard stack-sm">
              <div class="flex-between">
                <strong>#${i + 1} ${FF.Utils.escapeHtml(ex.name || 'Exercise')}</strong>
                <div class="flex-center">
                  <button type="button" class="btn btn-ghost btn-sm" data-move-up="${i}">&uarr;</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-move-dn="${i}">&darr;</button>
                  <button type="button" class="btn btn-danger btn-sm" data-rm-ex="${i}">&times;</button>
                </div>
              </div>
              <input class="input-field" data-ex-field="name" data-idx="${i}" value="${FF.Utils.escapeHtml(ex.name)}" placeholder="Exercise name">
              <div class="form-row">
                <input type="number" class="input-field" data-ex-field="sets" data-idx="${i}" value="${ex.sets}" placeholder="Sets">
                <input type="number" class="input-field" data-ex-field="reps" data-idx="${i}" value="${ex.reps}" placeholder="Reps">
              </div>
              <input class="input-field" data-ex-field="instruction" data-idx="${i}" value="${FF.Utils.escapeHtml(ex.instruction || '')}" placeholder="Form notes">
            </div>
          `).join('') || '<p class="tiny-note">No exercises added yet.</p>';

          listEl.querySelectorAll('[data-ex-field]').forEach((inp) => inp.addEventListener('input', () => {
            const idx = Number(inp.dataset.idx);
            draftExercises[idx][inp.dataset.exField] = inp.type === 'number' ? Number(inp.value) : inp.value;
          }));
          listEl.querySelectorAll('[data-move-up]').forEach((b) => b.addEventListener('click', () => {
            const i = Number(b.dataset.moveUp);
            if (i > 0) { [draftExercises[i - 1], draftExercises[i]] = [draftExercises[i], draftExercises[i - 1]]; drawList(); }
          }));
          listEl.querySelectorAll('[data-move-dn]').forEach((b) => b.addEventListener('click', () => {
            const i = Number(b.dataset.moveDn);
            if (i < draftExercises.length - 1) { [draftExercises[i + 1], draftExercises[i]] = [draftExercises[i], draftExercises[i + 1]]; drawList(); }
          }));
          listEl.querySelectorAll('[data-rm-ex]').forEach((b) => b.addEventListener('click', () => { draftExercises.splice(Number(b.dataset.rmEx), 1); drawList(); }));
          if (scrollLast && listEl.lastElementChild) listEl.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        drawList();
        body.querySelector('#fp-add-ex').addEventListener('click', () => {
          draftExercises.push({ id: FF.Utils.uid('ex'), name: '', sets: 3, reps: 10, weight: 0, durationMins: 6, difficulty: 'Moderate', notes: '', instruction: 'Move slowly with steady breathing.', videoUrl: '' });
          drawList(true);
        });
        footer.querySelector('#fp-cancel').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#fp-save').addEventListener('click', () => {
          const name = body.querySelector('#fp-name').value.trim();
          if (!name) { FF.Utils.showToast('Please enter a plan name.'); return; }
          const newPlan = {
            id: existingPlan ? existingPlan.id : FF.Utils.uid('plan'),
            name, focus: body.querySelector('#fp-focus').value.trim() || 'Balanced Activity',
            suggested: false, exercises: draftExercises.filter((ex) => (ex.name || '').trim()).map((ex) => ({ ...ex, name: ex.name.trim() }))
          };
          FF.Storage.updateState((s) => {
            const idx = s.fitness.plans.findIndex((p) => p.id === newPlan.id);
            if (idx >= 0) s.fitness.plans[idx] = newPlan; else s.fitness.plans.push(newPlan);
          });
          FF.Utils.closeModal();
          FF.Utils.showToast('Workout plan saved.');
          render();
        });
      }
    });
  }

  function openLogModal(prefill = null) {
    const today = FF.Utils.todayStr();
    const lastMatch = prefill?.exerciseName ? findLastLogForExercise(prefill.exerciseName) : null;
    const ex = {
      exerciseName: prefill?.exerciseName || prefill?.name || '',
      sets: lastMatch?.sets ?? prefill?.sets ?? 3,
      reps: lastMatch?.reps ?? prefill?.reps ?? 10,
      weight: lastMatch?.weight ?? prefill?.weight ?? 0,
      durationMins: prefill?.durationMins ?? 15,
      difficulty: lastMatch?.difficulty ?? prefill?.difficulty ?? 'Moderate',
      notes: lastMatch?.notes ?? prefill?.notes ?? '',
      planName: prefill?.planName || 'Custom Session'
    };

    FF.Utils.openModal({
      title: 'Log Exercise',
      bodyHtml: `
        <div class="stack-sm">
          ${lastMatch ? `<div class="badge-pill badge-sage">Auto-filled from your last ${FF.Utils.escapeHtml(ex.exerciseName)} log</div>` : ''}
          <div class="form-group"><label class="form-label" for="fl-name">Exercise Name *</label><input id="fl-name" class="input-field" value="${FF.Utils.escapeHtml(ex.exerciseName)}" placeholder="e.g., Goblet Squat"></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="fl-sets">Sets</label><input type="number" min="1" id="fl-sets" class="input-field" value="${ex.sets}"></div>
            <div class="form-group"><label class="form-label" for="fl-reps">Reps</label><input type="number" min="1" id="fl-reps" class="input-field" value="${ex.reps}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="fl-weight">Weight (kg)</label><input type="number" min="0" step="0.5" id="fl-weight" class="input-field" value="${ex.weight}"></div>
            <div class="form-group"><label class="form-label" for="fl-dur">Duration (Mins)</label><input type="number" min="1" id="fl-dur" class="input-field" value="${ex.durationMins}"></div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="fl-diff">Effort</label>
              <select id="fl-diff" class="input-field">
                <option value="Easy" ${ex.difficulty === 'Easy' ? 'selected' : ''}>Easy / Recovery</option>
                <option value="Moderate" ${ex.difficulty === 'Moderate' ? 'selected' : ''}>Moderate</option>
                <option value="Challenging" ${ex.difficulty === 'Challenging' ? 'selected' : ''}>Challenging</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label" for="fl-date">Date</label><input type="date" id="fl-date" class="input-field" value="${today}"></div>
          </div>
          <div class="form-group"><label class="form-label" for="fl-notes">Notes</label><textarea id="fl-notes" class="input-field" placeholder="How did energy and form feel?">${FF.Utils.escapeHtml(ex.notes)}</textarea></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="fl-cancel">Cancel</button><button type="button" class="btn btn-primary" id="fl-save">Save Log</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#fl-cancel').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#fl-save').addEventListener('click', () => {
          const exerciseName = body.querySelector('#fl-name').value.trim();
          if (!exerciseName) { FF.Utils.showToast('Please enter an exercise name.'); return; }
          FF.Storage.updateState((s) => {
            s.fitness.logs.unshift({
              id: FF.Utils.uid('wlog'),
              date: body.querySelector('#fl-date').value || today,
              planName: ex.planName,
              exerciseName,
              sets: Number(body.querySelector('#fl-sets').value || 1),
              reps: Number(body.querySelector('#fl-reps').value || 1),
              weight: Number(body.querySelector('#fl-weight').value || 0),
              durationMins: Number(body.querySelector('#fl-dur').value || 10),
              difficulty: body.querySelector('#fl-diff').value,
              notes: body.querySelector('#fl-notes').value.trim()
            });
          });
          FF.Utils.closeModal();
          FF.Utils.haptic?.(12);
          FF.Utils.showToast('Workout logged.');
          FF.Navigation.refreshActiveView();
        });
      }
    });
  }

  function getFitnessOverview() {
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const dayOfWeek = new Date().getDay();
    const isRestDay = (st.fitness.restDaysPerWeek || []).includes(dayOfWeek);
    let activeDays7d = 0, totalMins7d = 0;

    for (let i = 0; i < 7; i++) {
      const d = FF.Utils.addDays(today, -i);
      const dayLogs = st.fitness.logs.filter((l) => l.date === d);
      if (dayLogs.length > 0) activeDays7d++;
      totalMins7d += dayLogs.reduce((a, b) => a + Number(b.durationMins || 0), 0);
    }

    let consecutiveDays = 0;
    for (let i = 0; i < 14; i++) {
      const d = FF.Utils.addDays(today, -i);
      if (st.fitness.logs.some((l) => l.date === d)) consecutiveDays++;
      else break;
    }

    return { isRestDay, activeDays7d, totalMins7d, consecutiveDays, loggedToday: st.fitness.logs.some((l) => l.date === today) };
  }

  function render() {
    const root = document.getElementById('view-fitness');
    if (!root) return;
    const st = FF.Storage.getState();
    const today = FF.Utils.todayStr();
    const ov = getFitnessOverview();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const todayDoneSet = new Set((st.fitness.logs || []).filter((l) => l.date === today).map((l) => (l.exerciseName || '').toLowerCase()));

    const activityDots = Array.from({ length: 7 }, (_, i) => {
      const d = FF.Utils.addDays(today, i - 6);
      const dow = new Date(d + 'T12:00:00').getDay();
      const hasLog = (st.fitness.logs || []).some((l) => l.date === d);
      const isRest = (st.fitness.restDaysPerWeek || []).includes(dow);
      return `<div class="week-dot-pill ${hasLog ? 'done' : isRest ? 'gold' : ''}" title="${d}">${dayLetters[dow]}</div>`;
    }).join('');

    const restLabel = restSecondsLeft > 0
      ? `${String(Math.floor(restSecondsLeft / 60)).padStart(2, '0')}:${String(restSecondsLeft % 60).padStart(2, '0')}`
      : 'Ready';

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Fitness & Recovery</h2>
        <div class="flex-center" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-sage btn-sm" id="fit-add-ex-top">+ Add Exercise</button>
          <button type="button" class="btn btn-ghost btn-sm" id="fit-new-plan-btn">+ Plan</button>
          <button type="button" class="btn btn-primary" id="fit-log-btn">+ Log Workout</button>
        </div>
      </div>

      ${ov.consecutiveDays >= 6 ? `
        <div class="glass-subcard" style="margin-bottom:0.85rem;border-left:4px solid var(--sage);">
          <strong>Recovery Check-In:</strong> ${ov.consecutiveDays} consecutive active days — consider a planned rest day today.
        </div>
      ` : ''}

      <div class="grid-3" style="margin-bottom:0.85rem;">
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <div><div class="tiny-note" style="margin:0;">Status</div><strong style="font-size:1.15rem;">${ov.isRestDay ? 'Rest Day' : ov.loggedToday ? 'Session Logged' : 'Active Day'}</strong></div>
            <span class="badge-pill badge-sage tabular">${ov.activeDays7d}d • ${ov.totalMins7d}m</span>
          </div>
          <div class="week-dots-row">${activityDots}</div>
        </div>

        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <strong>Set Rest Timer</strong>
            <strong id="fit-rest-readout" class="tabular" style="font-size:1.15rem;color:var(--gold);">${restLabel}</strong>
          </div>
          <div class="flex-center" style="flex-wrap:wrap;">
            <button type="button" class="chip-btn" data-rest-sec="30">30s</button>
            <button type="button" class="chip-btn" data-rest-sec="60">60s</button>
            <button type="button" class="chip-btn" data-rest-sec="90">90s</button>
            ${restSecondsLeft > 0 ? '<button type="button" class="btn btn-ghost btn-sm" id="fit-rest-stop">Stop</button>' : ''}
          </div>
        </div>

        <div class="glass-card card-pad">
          <span class="form-label">Weekly Rest Days</span>
          <div class="chip-group" style="margin-top:0.4rem;">
            ${days.map((d, idx) => `<button type="button" class="chip-btn ${(st.fitness.restDaysPerWeek || []).includes(idx) ? 'active' : ''}" data-rest-day="${idx}">${d}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="stack-md" style="margin-bottom:0.85rem;">
        ${st.fitness.plans.map((plan) => `
          <div class="glass-card card-pad">
            <div class="flex-between" style="margin-bottom:0.75rem;">
              <div>
                <h3>${FF.Utils.escapeHtml(plan.name)}</h3>
                <span class="badge-pill badge-sage">${FF.Utils.escapeHtml(plan.focus)}</span>
              </div>
              <div class="flex-center">
                <button type="button" class="btn btn-sage btn-sm" data-add-ex-plan="${plan.id}">+ Exercise</button>
                <button type="button" class="btn btn-ghost btn-sm" data-edit-plan="${plan.id}">Edit</button>
              </div>
            </div>
            <div class="grid-2">
              ${plan.exercises.map((ex) => {
                const doneToday = todayDoneSet.has((ex.name || '').toLowerCase());
                return `
                  <div class="glass-subcard flex-between" style="align-items:flex-start;">
                    <div>
                      <strong>${doneToday ? '&#10003; ' : ''}${FF.Utils.escapeHtml(ex.name)}</strong>
                      <div class="tiny-note tabular">${ex.sets}&times;${ex.reps}${ex.weight ? ` • ${ex.weight}kg` : ''} • ${ex.difficulty}</div>
                      <p class="tiny-note" style="margin-top:0.2rem;">${FF.Utils.escapeHtml(ex.instruction || ex.notes)}</p>
                      ${ex.videoUrl ? `<a class="tiny-note" href="${FF.Utils.escapeHtml(ex.videoUrl)}" target="_blank" rel="noopener noreferrer">Video &rarr;</a>` : ''}
                    </div>
                    <div class="flex-center">
                      <button type="button" class="btn ${doneToday ? 'btn-ghost' : 'btn-primary'} btn-sm" data-quick-ex="${plan.id}:${ex.id}">&#10003; Done</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-log-ex="${plan.id}:${ex.id}">Log</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="grid-2">
        <div class="glass-card card-pad stack-sm">
          <h3>Workout History</h3>
          ${st.fitness.logs.slice(0, 8).map((l) => `
            <div class="glass-subcard flex-between">
              <div>
                <strong>${FF.Utils.escapeHtml(l.exerciseName)}</strong>
                <div class="tiny-note tabular">${FF.Utils.formatDateDisplay(l.date)} • ${l.sets}&times;${l.reps}${l.weight ? ` @ ${l.weight}kg` : ''} • ${l.durationMins}m</div>
                ${l.notes ? `<div class="tiny-note">${FF.Utils.escapeHtml(l.notes)}</div>` : ''}
              </div>
              <button type="button" class="btn btn-danger btn-sm" data-del-wlog="${l.id}">&times;</button>
            </div>
          `).join('') || '<div class="glass-subcard"><p class="muted-text" style="margin:0;">No workouts logged yet. Tap "&#10003; Done" on any exercise above.</p></div>'}
        </div>

        <div class="glass-card card-pad stack-sm">
          <h3>Recovery & Reminder Preferences</h3>
          <label class="switch-row">
            <span>Fitness & Recovery Reminders</span>
            <span class="switch"><input type="checkbox" id="fit-rem-toggle" ${st.fitness.reminderEnabled ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <div class="flex-between">
            <span class="form-label">Reminder Time</span>
            <button type="button" class="btn btn-ghost btn-sm tabular" id="fit-rem-time-btn">${FF.Utils.escapeHtml(st.fitness.reminderTime || '17:30')}</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#fit-add-ex-top')?.addEventListener('click', () => openAddExerciseToPlanModal(null));
    root.querySelector('#fit-new-plan-btn')?.addEventListener('click', () => openPlanModal(null));
    root.querySelector('#fit-log-btn')?.addEventListener('click', () => openLogModal(null));
    root.querySelectorAll('[data-rest-sec]').forEach((b) => b.addEventListener('click', () => startRestTimer(Number(b.dataset.restSec))));
    root.querySelector('#fit-rest-stop')?.addEventListener('click', () => { stopRestTimer(); render(); });

    root.querySelectorAll('[data-add-ex-plan]').forEach((b) => b.addEventListener('click', () => openAddExerciseToPlanModal(b.dataset.addExPlan)));
    root.querySelectorAll('[data-edit-plan]').forEach((b) => b.addEventListener('click', () => {
      const p = st.fitness.plans.find((x) => x.id === b.dataset.editPlan);
      if (p) openPlanModal(p);
    }));
    root.querySelectorAll('[data-quick-ex]').forEach((b) => b.addEventListener('click', () => {
      const [pid, eid] = b.dataset.quickEx.split(':');
      const p = st.fitness.plans.find((x) => x.id === pid);
      const ex = p?.exercises.find((x) => x.id === eid);
      if (p && ex) quickLogExercise(p, ex);
    }));
    root.querySelectorAll('[data-log-ex]').forEach((b) => b.addEventListener('click', () => {
      const [pid, eid] = b.dataset.logEx.split(':');
      const p = st.fitness.plans.find((x) => x.id === pid);
      const ex = p?.exercises.find((x) => x.id === eid);
      if (ex) openLogModal({ ...ex, exerciseName: ex.name, planName: p.name });
    }));
    root.querySelectorAll('[data-rest-day]').forEach((chip) => chip.addEventListener('click', () => {
      const idx = Number(chip.dataset.restDay);
      FF.Storage.updateState((s) => {
        const arr = s.fitness.restDaysPerWeek || [];
        s.fitness.restDaysPerWeek = arr.includes(idx) ? arr.filter((x) => x !== idx) : [...arr, idx];
      });
      FF.Utils.haptic?.(8);
      render();
    }));
    root.querySelectorAll('[data-del-wlog]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.delWlog;
      const idx = st.fitness.logs.findIndex((x) => x.id === id);
      if (idx < 0) return;
      const backup = JSON.parse(JSON.stringify(st.fitness.logs[idx]));
      FF.Storage.updateState((s) => { s.fitness.logs = s.fitness.logs.filter((x) => x.id !== id); });
      render();
      FF.Utils.showUndoToast(`Removed "${backup.exerciseName}"`, () => {
        FF.Storage.updateState((s) => { s.fitness.logs.splice(Math.min(idx, s.fitness.logs.length), 0, backup); });
        render();
      });
    }));
    root.querySelector('#fit-rem-toggle')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.fitness.reminderEnabled = e.target.checked; }));
    root.querySelector('#fit-rem-time-btn')?.addEventListener('click', () => {
      FF.TimePicker.open(st.fitness.reminderTime || '17:30', (val) => {
        FF.Storage.updateState((s) => { s.fitness.reminderTime = val; });
        render();
      });
    });
  }

  FF.Fitness = { render, openLogModal, openAddExerciseToPlanModal, getFitnessOverview };
})();
