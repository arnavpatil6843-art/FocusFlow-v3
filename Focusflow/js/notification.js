
(function () {
  const FF = (window.FF = window.FF || {});
  const firedSessionKeys = new Set();
  let activeAlerts = [];
  let intervalId = null;

  function canNotify(category) {
    const st = FF.Storage.getState();
    if (!st.settings.notificationsMaster) return false;
    return st.settings.dashboardNotifications?.[category] !== false;
  }

  function sendBrowserNotification(title, body, taskId = '', category = 'system') {
    const st = FF.Storage.getState();
    if (!st.settings.notificationsMaster) return;

    if (FF.Native?.isNativeAndroid()) {
      FF.Native.scheduleNativeNotification({
        id: Math.floor(Math.random() * 900000) + 1000,
        title,
        body,
        triggerAtMs: Date.now() + 200,
        taskId,
        category
      });
      return;
    }

    if (!st.settings.browserNotificationsEnabled) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      new Notification(title, {
        body,
        icon: './assets/icons/icon-192.svg'
      });
    } catch (_) {}
  }

  function pushInAppReminder({ key, category, title, message, taskId = '', actionLabel, onAction }) {
    if (firedSessionKeys.has(key)) return;
    if (!canNotify(category)) return;
    firedSessionKeys.add(key);

    activeAlerts.unshift({
      id: FF.Utils.uid('rem'),
      category,
      title,
      message,
      actionLabel,
      onAction
    });
    activeAlerts = activeAlerts.slice(0, 3);
    renderReminderSlot();
    sendBrowserNotification(title, message, taskId, category);
  }

  function dismissAlert(alertId) {
    activeAlerts = activeAlerts.filter((a) => a.id !== alertId);
    renderReminderSlot();
  }

  function renderReminderSlot() {
    const slot = document.getElementById('smart-reminder-slot');
    if (!slot) return;
    if (activeAlerts.length === 0) {
      slot.innerHTML = '';
      return;
    }

    slot.innerHTML = activeAlerts.map((a) => `
      <div class="reminder-banner glass-card" data-alert-id="${FF.Utils.escapeHtml(a.id)}">
        <div>
          <span class="badge-pill">${FF.Utils.escapeHtml(a.category)}</span>
          <strong style="margin-left:0.4rem;">${FF.Utils.escapeHtml(a.title)}</strong>
          <span class="muted-text" style="margin-left:0.35rem;">${FF.Utils.escapeHtml(a.message)}</span>
        </div>
        <div class="flex-center">
          ${a.actionLabel ? `<button type="button" class="btn btn-primary btn-sm" data-alert-act="${FF.Utils.escapeHtml(a.id)}">${FF.Utils.escapeHtml(a.actionLabel)}</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm" data-alert-dismiss="${FF.Utils.escapeHtml(a.id)}">Dismiss</button>
        </div>
      </div>
    `).join('');

    slot.querySelectorAll('[data-alert-dismiss]').forEach((btn) => {
      btn.addEventListener('click', () => dismissAlert(btn.dataset.alertDismiss));
    });
    slot.querySelectorAll('[data-alert-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const alert = activeAlerts.find((x) => x.id === btn.dataset.alertAct);
        if (alert && typeof alert.onAction === 'function') alert.onAction();
        dismissAlert(btn.dataset.alertAct);
      });
    });
  }

  function checkScheduledReminders() {
    const st = FF.Storage.getState();
    if (!st.setupCompleted || st.deactivated || !st.settings.notificationsMaster) return;

    const now = new Date();
    const today = FF.Utils.todayStr(now);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    if (FF.Timetable && typeof FF.Timetable.getTasksForDate === 'function') {
      const tasks = FF.Timetable.getTasksForDate(today);
      tasks.forEach((task) => {
        if (task.type !== 'fixed') return;
        const done = Boolean(task.completedDates?.[today]);
        if (done) return;

        const startM = FF.Utils.parseTimeToMins(task.startTime);
        const endM = FF.Utils.parseTimeToMins(task.endTime);
        const lead = Number(task.reminderMinutes || 0);

        if (lead > 0 && nowMins >= startM - lead && nowMins < startM) {
          pushInAppReminder({
            key: `tt_up_${task.id}_${today}`,
            category: 'timetable',
            title: `Upcoming: ${task.title}`,
            message: `Starts at ${task.startTime}`,
            taskId: task.id,
            actionLabel: 'Mark Done',
            onAction: () => {
              FF.Timetable.toggleTaskComplete(task.id, today);
              FF.Navigation.refreshActiveView();
            }
          });
        }

        if (st.settings.immediateMissedAlerts && nowMins > endM && !task.missedDates?.[today]) {
          FF.Storage.updateState((s) => {
            const target = s.timetable.tasks.find((t) => t.id === task.id);
            if (target) {
              target.missedDates = target.missedDates || {};
              target.missedDates[today] = true;
            }
          });
          pushInAppReminder({
            key: `tt_missed_${task.id}_${today}`,
            category: 'timetable',
            title: `Missed task: ${task.title}`,
            message: `Scheduled ${task.startTime}–${task.endTime}. Historical record preserved.`,
            taskId: task.id,
            actionLabel: 'Open Timetable',
            onAction: () => FF.Navigation.goTo('timetable')
          });
        }
      });
    }

    if (canNotify('habits')) {
      st.habits.items.forEach((h) => {
        if (!h.reminderEnabled || !h.reminderTime) return;
        if (h.completedDates?.[today]) return;
        const rMins = FF.Utils.parseTimeToMins(h.reminderTime);
        if (Math.abs(nowMins - rMins) <= 1) {
          pushInAppReminder({
            key: `hab_${h.id}_${today}`,
            category: 'habits',
            title: `Habit Reminder: ${h.name}`,
            message: `Group: ${h.group}`,
            actionLabel: 'Complete',
            onAction: () => {
              FF.Habits.toggleHabit(h.id, today);
              FF.Navigation.refreshActiveView();
            }
          });
        }
      });
    }

    if (canNotify('fitness') && st.fitness.reminderEnabled && st.fitness.reminderTime) {
      const fMins = FF.Utils.parseTimeToMins(st.fitness.reminderTime);
      const isRestDay = (st.fitness.restDaysPerWeek || []).includes(now.getDay());
      const loggedToday = st.fitness.logs.some((l) => l.date === today);
      if (Math.abs(nowMins - fMins) <= 1 && !loggedToday) {
        pushInAppReminder({
          key: `fit_${today}`,
          category: 'fitness',
          title: isRestDay ? 'Recovery & Mobility Check' : 'Fitness Session Time',
          message: isRestDay
            ? 'Today is a planned rest day — gentle stretching or hydration helps recovery.'
            : 'Ready for your sustainable movement session?',
          actionLabel: 'Open Fitness',
          onAction: () => FF.Navigation.goTo('fitness')
        });
      }
    }
  }

  async function requestBrowserPermission() {
    if (!('Notification' in window)) {
      FF.Utils.showToast('Browser notifications are not supported on this browser.');
      return false;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      FF.Storage.updateState((s) => { s.settings.browserNotificationsEnabled = true; });
      FF.Utils.showToast('Browser notifications enabled.');
      return true;
    }
    FF.Utils.showToast('Browser notification permission was not granted.');
    return false;
  }

  function start() {
    if (intervalId) clearInterval(intervalId);
    checkScheduledReminders();
    intervalId = setInterval(checkScheduledReminders, 20000);
  }

  FF.Notifications = {
    start,
    checkScheduledReminders,
    pushInAppReminder,
    sendBrowserNotification,
    requestBrowserPermission
  };
})();
