(function () {
  const FF = (window.FF = window.FF || {});

  function getFitnessOverview() {
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), logs = st.fitness?.logs || [];
    const todayLog = logs.find((l) => l.date === today);
    const dayOfWeek = new Date().getDay();
    const isRestDay = (st.fitness?.restDaysPerWeek || []).includes(dayOfWeek);

    let totalMins7d = 0, activeDays7d = 0;
    for (let i = 0; i < 7; i++) {
      const d = FF.Utils.addDays(today, -i);
      const l = logs.find((x) => x.date === d);
      if (l) {
        totalMins7d += Number(l.durationMinutes || 0);
        activeDays7d++;
      }
    }

    return {
      loggedToday: Boolean(todayLog),
      todayMins: todayLog ? todayLog.durationMinutes : 0,
      todayWorkoutName: todayLog ? todayLog.workoutName : '',
      isRestDay,
      totalMins7d,
      activeDays7d
    };
  }

  function openLogModal(defaultPlan = null) {
    const today = FF.Utils.todayStr();
    FF.Utils.openModal({
      title: 'Log Workout Session',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="fit-log-name">Workout Name</label>
            <input id="fit-log-name" class="input-field" value="${FF.Utils.escapeHtml(defaultPlan?.name || 'Strength & Foundation')}" placeholder="e.g., Upper Body, 5km Run">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="fit-log-mins">Duration (Minutes)</label>
              <input type="number" id="fit-log-mins" class="input-field" value="45" min="5" max="360">
            </div>
            <div class="form-group">
              <label class="form-label" for="fit-log-date">Date</label>
              <input type="date" id="fit-log-date" class="input-field" value="${today}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="fit-log-notes">Session Notes</label>
            <input id="fit-log-notes" class="input-field" placeholder="Felt strong, good tempo">
          </div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="fit-save-log-btn">Record Workout</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#fit-save-log-btn')?.addEventListener('click', () => {
          const name = body.querySelector('#fit-log-name').value.trim() || 'Workout Session';
          const mins = Math.max(5, Number(body.querySelector('#fit-log-mins').value || 30));
          const date = body.querySelector('#fit-log-date').value || today;
          const notes = body.querySelector('#fit-log-notes').value.trim();

          FF.Storage.updateState((s) => {
            s.fitness.logs.unshift({
              id: FF.Utils.uid('fit'),
              date,
              workoutName: name,
              durationMinutes: mins,
              notes,
              completedAt: new Date().toISOString()
            });
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          FF.Utils.showToast('Workout recorded.');
          render();
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-fitness');
    if (!root) return;
    const st = FF.Storage.getState(), ov = getFitnessOverview(), restDays = st.fitness?.restDaysPerWeek || [0, 3];
    const days = [
      { name: 'Sun', idx: 0 },
      { name: 'Mon', idx: 1 },
      { name: 'Tue', idx: 2 },
      { name: 'Wed', idx: 3 },
      { name: 'Thu', idx: 4 },
      { name: 'Fri', idx: 5 },
      { name: 'Sat', idx: 6 }
    ];

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Fitness &amp; Recovery</h2>
        <button type="button" class="btn btn-sage btn-sm" id="fit-open-log-btn">+ Log Workout</button>
      </div>

      <!-- Recovery & Training Status Hero Card -->
      <div class="fitness-status-hero glass-card">
        <div class="fitness-status-info">
          <div class="flex-center" style="margin-bottom:0.35rem;gap:0.6rem;">
            <span class="badge-pill ${ov.isRestDay ? '' : 'badge-sage'}">${ov.isRestDay ? 'Scheduled Recovery' : 'Active Training Day'}</span>
            <span class="tiny-note tabular">${ov.activeDays7d}/7 days moved</span>
          </div>
          <div class="fitness-status-title">
            ${ov.loggedToday ? `Completed: ${FF.Utils.escapeHtml(ov.todayWorkoutName)} (${ov.todayMins}m)` : (ov.isRestDay ? 'Rest & Muscular Recovery' : 'Ready for Movement Today')}
          </div>
          <div class="fitness-status-desc">
            ${ov.isRestDay ? 'Deep rest is where strength adapts. Prioritize hydration and mobility.' : 'Stay aligned with your weekly foundation. 7-day movement: ' + ov.totalMins7d + ' minutes.'}
          </div>
        </div>
        <div>
          <button type="button" class="btn ${ov.loggedToday ? 'btn-ghost' : 'btn-primary'} btn-sm" id="fit-quick-log-btn">
            ${ov.loggedToday ? 'Log Another' : 'Check Off Today'}
          </button>
        </div>
      </div>

      <!-- 7-Day Workout & Rest Schedule Grid -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:1.1rem;">
        <div class="flex-between">
          <div>
            <h3 style="font-size:1.15rem;margin:0;">Weekly Rhythm</h3>
            <div class="tiny-note">Tap any day to toggle between Workout and Rest</div>
          </div>
          <span class="badge-pill">${restDays.length} Rest Days</span>
        </div>

        <div class="fitness-schedule-row">
          ${days.map((d) => {
            const isRest = restDays.includes(d.idx);
            return `
              <div class="fitness-day-card ${isRest ? 'rest-day' : 'workout-day'}" data-toggle-day="${d.idx}">
                <span class="fitness-day-label">${d.name}</span>
                <span class="fitness-day-badge">${isRest ? 'Rest' : 'Train'}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Workout Plans Grid -->
      <div class="grid-2" style="margin-bottom:1.1rem;">
        ${(st.fitness?.plans || []).map((plan) => `
          <div class="glass-card card-pad stack-sm">
            <div class="flex-between">
              <div>
                <strong style="font-size:1.1rem;color:var(--ink);">${FF.Utils.escapeHtml(plan.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(plan.focus)}</div>
              </div>
              <button type="button" class="btn btn-sage btn-sm" data-start-plan="${plan.id}">Log This</button>
            </div>
            <div class="stack-sm" style="margin-top:0.4rem;">
              ${(plan.exercises || []).map((ex) => `
                <div class="glass-subcard flex-between" style="padding:0.6rem 0.85rem;">
                  <div>
                    <div style="font-weight:700;font-size:0.9rem;color:var(--ink);">${FF.Utils.escapeHtml(ex.name)}</div>
                    <div class="tiny-note">${ex.sets} sets × ${ex.reps} reps ${ex.weight ? `• ${ex.weight}kg` : ''}</div>
                  </div>
                  <span class="badge-pill">${FF.Utils.escapeHtml(ex.difficulty)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Recent Sessions -->
      <div class="glass-card card-pad stack-sm">
        <h3 style="font-size:1.15rem;margin:0 0 0.4rem 0;">Recent Movement Logs</h3>
        <div class="stack-sm">
          ${(st.fitness?.logs || []).slice(0, 5).map((l) => `
            <div class="glass-subcard flex-between">
              <div>
                <strong style="color:var(--ink);">${FF.Utils.escapeHtml(l.workoutName)}</strong>
                <div class="tiny-note">${FF.Utils.formatDateDisplay(l.date)} ${l.notes ? `• ${FF.Utils.escapeHtml(l.notes)}` : ''}</div>
              </div>
              <span class="badge-pill badge-sage tabular">${l.durationMinutes} mins</span>
            </div>
          `).join('') || '<p class="tiny-note">No workouts logged yet. Tap "+ Log Workout" to begin.</p>'}
        </div>
      </div>
    `;

    root.querySelector('#fit-open-log-btn')?.addEventListener('click', () => openLogModal());
    root.querySelector('#fit-quick-log-btn')?.addEventListener('click', () => openLogModal());

    root.querySelectorAll('[data-toggle-day]').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.toggleDay);
        FF.Storage.updateState((s) => {
          const list = s.fitness.restDaysPerWeek || [];
          s.fitness.restDaysPerWeek = list.includes(idx) ? list.filter((x) => x !== idx) : [...list, idx].sort();
        });
        FF.Utils.haptic?.(8);
        render();
      });
    });

    root.querySelectorAll('[data-start-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const plan = (st.fitness?.plans || []).find((p) => p.id === btn.dataset.startPlan);
        openLogModal(plan);
      });
    });
  }

  FF.Fitness = {
    render,
    openLogModal,
    getFitnessOverview
  };
})();
