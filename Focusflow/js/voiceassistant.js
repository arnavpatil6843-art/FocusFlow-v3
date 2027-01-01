/**
 * Focusflow/js/voiceassistant.js — Nexora V13.0 Multilingual Emotion-Adaptive AI Assistant
 * • Code-switches cleanly across Hindi, Marathi, English, Hinglish & Manglish
 * • Executes real app tools: schedule timetable blocks, start focus timer, log study, add wardrobe item
 * • Tracks phrasing emotion (fatigue / stress / excited / steady) & adapts persona to active world
 *   (Apex Pit Wall race engineer, Stark Alloy J.A.R.V.I.S., Mission Control Capcom, Abyssal Monarch System)
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const S = () => FF.Storage;
  const U = () => FF.Utils;
  const esc = (s) => (U()?.escapeHtml ? U().escapeHtml(s) : String(s ?? ''));

  const chatHistory = [];
  let fabEl = null;

  function activePersona() {
    const chosen = S()?.getState?.()?.settings?.features?.voicePersona || 'auto';
    if (chosen !== 'auto') return chosen;
    const concept = document.documentElement.getAttribute('data-concept') || 'none';
    if (concept === 'f1-pitwall' || concept === 'porsche-gt') return 'pitwall';
    if (concept === 'crimson-alloy') return 'jarvis';
    if (concept === 'mission-control' || concept === 'event-horizon') return 'capcom';
    if (concept === 'abyssal-monarch') return 'monarch';
    return 'jarvis';
  }

  function personaLabel(p) {
    if (p === 'pitwall') return 'PIT WALL ENGINEER';
    if (p === 'jarvis') return 'J.A.R.V.I.S.';
    if (p === 'capcom') return 'CAPCOM RELAY';
    if (p === 'monarch') return 'SYSTEM VOICE';
    return 'NEXORA AI';
  }

  function detectLanguage(text) {
    const low = ` ${String(text || '').toLowerCase()} `;
    const mrHits = ['ahe', 'mala', 'karaycha', 'karto', 'karu', 'ghya', 'zala', 'pan', 'udya', 'abhyas', 'thaklo', 'sanga', 'suru'].filter((w) => low.includes(` ${w} `)).length;
    const hiHits = ['aaj', 'karne', 'hai', 'kar de', 'karde', 'aur', 'bhi', 'mera', 'meri', 'nahi', 'thak', 'ghante', 'padha', 'chalu', 'kal', 'karna', 'ho gaya', 'kitna'].filter((w) => low.includes(` ${w} `) || (w.includes(' ') && low.includes(w))).length;
    if (mrHits >= 1 && mrHits >= hiHits) return 'manglish';
    if (hiHits >= 1) return 'hinglish';
    return 'en';
  }

  function detectEmotion(text) {
    const low = String(text || '').toLowerCase();
    if (/tired|exhaust|sleepy|burnout|thak|neend|demotivat|low energy|dull/.test(low)) return 'fatigue';
    if (/stress|anxious|panic|backlog|behind|tension|overwhelm|darr|dar|dar lag/.test(low)) return 'stress';
    if (/let'?s go|pumped|ready|crushed|pr\b|beast|fire|josh|maza|op\b|done|complete/.test(low)) return 'excited';
    return 'steady';
  }

  function addTaskSmart(title, category, preferredStartMins, durationMins) {
    const today = U().todayStr();
    const st = S().getState();
    const existing = (st.timetable?.tasks || []).filter((t) => (t.date || today) === today);
    let startM = preferredStartMins;
    // Find next free slot avoiding collisions
    for (let attempt = 0; attempt < 16; attempt++) {
      const endM = startM + durationMins;
      const clash = existing.some((t) => {
        const s1 = U().parseTimeToMinutes(t.startTime);
        const e1 = U().parseTimeToMinutes(t.endTime);
        return startM < e1 && endM > s1;
      });
      if (!clash) break;
      startM += 30;
    }
    if (startM >= 23 * 60) startM = 19 * 60;
    const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const task = {
      id: U().uid('task'),
      title,
      category,
      date: today,
      startTime: fmt(startM),
      endTime: fmt(Math.min(1435, startM + durationMins)),
      priority: 'High',
      fixed: false,
      completed: false,
      completedDates: {},
      createdAt: Date.now()
    };
    S().updateState((x) => {
      x.timetable.tasks = x.timetable.tasks || [];
      x.timetable.tasks.push(task);
    });
    return task;
  }

  function executeCommand(rawText) {
    const text = String(rawText || '').trim();
    const low = text.toLowerCase();
    const lang = detectLanguage(text);
    const emotion = detectEmotion(text);
    const persona = activePersona();
    const actions = [];

    // Tool 1: Schedule timetable tasks (multi-intent supported!)
    const wantsSchedule = /schedule|plan|add task|kar de|karde|banade|bana de|thev|set kar|udya|aaj/.test(low);
    const mentionsGym = /gym|workout|train|push|pull|legs|chest|cardio|vyayam/.test(low);
    const mentionsPhysics = /physics|phy/.test(low);
    const mentionsChem = /chem|chemistry/.test(low);
    const mentionsMath = /math|maths|calculus|algebra/.test(low);
    const mentionsBio = /bio|biology/.test(low);

    const nowMins = new Date().getHours() * 60 + Math.ceil(new Date().getMinutes() / 15) * 15;
    let cursor = Math.max(9 * 60, Math.min(20 * 60, nowMins + 15));

    if (wantsSchedule) {
      const chMatch = low.match(/(\d+)\s*(?:ch|chap|chapter|chapters)/);
      const chCount = chMatch ? Math.min(5, Math.max(1, Number(chMatch[1]))) : 1;

      if (mentionsPhysics) {
        const dur = chCount * 60;
        const t = addTaskSmart(`Physics — ${chCount} Chapter${chCount > 1 ? 's' : ''}`, 'Study', cursor, dur);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
        cursor += dur + 10;
      }
      if (mentionsChem) {
        const dur = chCount * 60;
        const t = addTaskSmart(`Chemistry — ${chCount} Chapter${chCount > 1 ? 's' : ''}`, 'Study', cursor, dur);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
        cursor += dur + 10;
      }
      if (mentionsMath) {
        const dur = chCount * 60;
        const t = addTaskSmart(`Mathematics — ${chCount} Chapter${chCount > 1 ? 's' : ''}`, 'Study', cursor, dur);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
        cursor += dur + 10;
      }
      if (mentionsBio) {
        const dur = chCount * 60;
        const t = addTaskSmart(`Biology — ${chCount} Chapter${chCount > 1 ? 's' : ''}`, 'Study', cursor, dur);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
        cursor += dur + 10;
      }
      if (mentionsGym) {
        const t = addTaskSmart('Gym Training Session', 'Fitness', Math.max(cursor, 17 * 60), 60);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
      }
      if (!actions.length) {
        const cleanTitle = text.replace(/schedule|kar de|karde|plan|aaj|add task|please/gi, '').trim() || 'Focused Session';
        const t = addTaskSmart(cleanTitle.slice(0, 48), 'Study', cursor, 60);
        actions.push(`Scheduled "${t.title}" (${t.startTime}–${t.endTime})`);
      }
    }

    // Tool 2: Start focus timer / Zen
    if (/(start|chalu|suru|launch|open).*(timer|focus|pomodoro|zen|sprint)/.test(low)) {
      const mMatch = low.match(/(\d+)\s*(?:m|min|mins|minute|minutes)/);
      const mins = mMatch ? Math.min(180, Math.max(5, Number(mMatch[1]))) : (S().getState().study?.studyDurationMinutes || 50);
      S().updateState((x) => {
        x.study.studyDurationMinutes = mins;
        x.study.timer.phase = 'study';
        x.study.timer.remainingSeconds = mins * 60;
      });
      FF.Navigation?.goTo?.('study');
      FF.Study?.startTimer?.();
      actions.push(`Started ${mins}m focus sprint`);
    }

    // Tool 3: Log study duration
    if (/(log|logged|padha|completed|done|abhyas zala).*(hr|hrs|hour|hours|ghante|min|mins)/.test(low)) {
      const hMatch = low.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours|ghante|taas)/);
      const mMatch = low.match(/(\d+)\s*(?:m|min|mins|minute)/);
      const mins = hMatch ? Math.round(Number(hMatch[1]) * 60) : (mMatch ? Number(mMatch[1]) : 45);
      const subj = mentionsPhysics ? 'Physics' : mentionsChem ? 'Chemistry' : mentionsMath ? 'Mathematics' : mentionsBio ? 'Biology' : 'Deep Focus';
      S().updateState((x) => {
        x.study.sessions.unshift({ id: U().uid('sess'), date: U().todayStr(), durationMinutes: mins, subject: subj, completedAt: Date.now() });
      });
      S().addXP(mins * 2);
      actions.push(`Logged ${mins}m of ${subj}`);
    }

    // Tool 4: Add wardrobe piece to Style Studio
    const addCloth = low.match(/(?:add|save)\s+(.+?)\s+(?:to|in)\s+(?:wardrobe|closet|capsule|style)/);
    if (addCloth && addCloth[1]) {
      const name = addCloth[1].trim();
      S().updateState((x) => {
        x.styleStudio.items = x.styleStudio.items || [];
        x.styleStudio.items.unshift({ id: U().uid('cloth'), name, category: 'Shirts', fit: 'Relaxed', price: 0, colorHex: '#2C313A', colorName: 'Charcoal', wears: 0, inLaundry: false, addedAt: Date.now() });
      });
      actions.push(`Added "${name}" to Style Capsule`);
    }

    // Compose emotion- & persona-adapted multilingual reply
    const prefix = {
      pitwall: 'Copy that, box telemetry locked — ',
      jarvis: 'Understood, sir — ',
      capcom: 'Houston copies — ',
      monarch: '[SYSTEM] Directive accepted — '
    }[persona] || '';

    let reply = '';
    if (actions.length) {
      if (lang === 'manglish') {
        reply = `${prefix}done! ${actions.join(' • ')}. ${emotion === 'fatigue' ? 'Thaklas tar 10m break ghe, pace steady thev.' : 'Chaan, target lock zala ahe — focus mode madhe ja!'}`;
      } else if (lang === 'hinglish') {
        reply = `${prefix}ho gaya bhai! ${actions.join(' • ')}. ${emotion === 'fatigue' ? 'Thoda hydrated rehna aur short break lena — steady pace best hai.' : emotion === 'stress' ? 'Tension mat le, ek block at a time crush karte hain.' : 'Solid plan hai — chalo full speed execute karte hain!'}`;
      } else {
        reply = `${prefix}${actions.join(' • ')}. ${emotion === 'fatigue' ? 'Energy looks low — keep blocks tight and take a 10m reset between sets.' : emotion === 'stress' ? 'Breathe. Focus only on the very next scheduled block.' : emotion === 'excited' ? 'Momentum is high — clear the board.' : 'Timetable and telemetry updated.'}`;
      }
    } else if (emotion === 'fatigue') {
      reply = lang === 'hinglish'
        ? `${prefix}lagta hai energy thodi down hai. Chaahe toh 25m light sprint ya Low-Energy MVA mode laga du?`
        : lang === 'manglish'
          ? `${prefix}thakल्यासारखं वाटतंय. 25m light focus sprint ki MVA mode suru karu ka?`
          : `${prefix}sounds like fatigue is creeping in. Want me to start a gentle 25m focus sprint or switch Habits to MVA mode?`;
    } else if (emotion === 'stress') {
      reply = lang === 'hinglish'
        ? `${prefix}calm down — sab ek saath nahi karna. Bata kaunsa subject schedule karu? (e.g., "Aaj Physics ke 2 chapters schedule kar de")`
        : `${prefix}one objective at a time. Tell me what to schedule — e.g., "Schedule 2 chapters of Physics and gym today."`;
    } else {
      reply = lang === 'hinglish'
        ? `${prefix}ready hoon! Try bolo: "Aaj Physics ke 2 chapters aur gym schedule kar de" ya "Start 45 min focus timer".`
        : lang === 'manglish'
          ? `${prefix}mi ready ahe! Try bol: "Aaj Physics abhyas ani gym schedule kar" kinva "Start 45 min focus".`
          : `${prefix}standing by. Try: "Schedule 2 chapters of Physics and gym today", "Start 45 min focus timer", or "Log 2 hours Chemistry".`;
    }

    if (actions.length) {
      window.dispatchEvent(new CustomEvent('nexora:data-updated'));
      FF.Navigation?.refreshActiveView?.();
    }

    return { reply, actions, lang, emotion, persona };
  }

  function speak(text, lang) {
    try {
      if (!('speechSynthesis' in window)) return;
      if (S()?.getState?.()?.settings?.soundProfile === 'silent') return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/\[SYSTEM\]/g, 'System'));
      u.lang = lang === 'manglish' ? 'mr-IN' : lang === 'hinglish' ? 'hi-IN' : 'en-IN';
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function openModal() {
    const persona = activePersona();
    const renderMsgs = () => chatHistory.length
      ? chatHistory.map((m) => `<div class="nx-voice-bubble ${m.role}">${m.meta ? `<div style="font-size:0.62rem;opacity:0.7;font-weight:800;margin-bottom:0.16rem;">${esc(m.meta)}</div>` : ''}${esc(m.text)}</div>`).join('')
      : `<div class="nx-voice-bubble ai">Try Hinglish, Marathi, or English:<br><em>"Aaj Physics ke 2 chapters complete karne hai aur gym bhi jana hai, schedule kar de"</em></div>`;

    U().openModal({
      title: `${personaLabel(persona)} • Voice AI`,
      bodyHtml: `
        <div class="stack-sm">
          <div class="flex-between" style="flex-wrap:wrap;gap:0.35rem;">
            <span class="badge-pill">HI • MR • EN • MIXED</span>
            <button type="button" class="btn btn-ghost btn-sm" id="va-mic-btn">🎤 Speak</button>
          </div>
          <div class="nx-voice-log" id="va-log">${renderMsgs()}</div>
          <form id="va-form" style="display:flex;gap:0.4rem;">
            <input id="va-inp" class="input-field" style="flex:1;" placeholder="Type or speak in EN / HI / MR..." autocomplete="off">
            <button type="submit" class="btn btn-primary btn-sm">Send</button>
          </form>
        </div>`,
      onOpen: (body) => {
        const log = body.querySelector('#va-log');
        const inp = body.querySelector('#va-inp');
        const send = (val) => {
          const clean = String(val || '').trim();
          if (!clean) return;
          chatHistory.push({ role: 'user', text: clean });
          const res = executeCommand(clean);
          chatHistory.push({ role: 'ai', text: res.reply, meta: `${personaLabel(res.persona)} • ${res.lang.toUpperCase()} • ${res.emotion.toUpperCase()}` });
          if (chatHistory.length > 24) chatHistory.splice(0, chatHistory.length - 24);
          log.innerHTML = renderMsgs();
          log.scrollTop = log.scrollHeight;
          speak(res.reply, res.lang);
        };

        body.querySelector('#va-form').onsubmit = (e) => {
          e.preventDefault();
          send(inp.value);
          inp.value = '';
        };

        const micBtn = body.querySelector('#va-mic-btn');
        const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Rec) {
          micBtn.textContent = 'Text Mode';
          micBtn.disabled = true;
        } else {
          micBtn.onclick = () => {
            try {
              const r = new Rec();
              r.lang = 'en-IN';
              r.interimResults = false;
              micBtn.textContent = 'Listening…';
              r.onresult = (ev) => {
                const spoken = ev.results?.[0]?.[0]?.transcript || '';
                if (spoken) send(spoken);
              };
              r.onend = () => { micBtn.textContent = '🎤 Speak'; };
              r.onerror = () => { micBtn.textContent = '🎤 Speak'; };
              r.start();
            } catch (_) { micBtn.textContent = '🎤 Speak'; }
          };
        }
        setTimeout(() => inp?.focus(), 100);
      }
    });
  }

  function syncFab() {
    const on = FF.Engines?.isEnabled ? FF.Engines.isEnabled('voiceAssistant') : true;
    if (!on) {
      fabEl?.remove();
      fabEl = null;
      return;
    }
    if (!fabEl) {
      fabEl = document.createElement('button');
      fabEl.type = 'button';
      fabEl.id = 'nx-voice-fab';
      fabEl.className = 'nx-voice-fab';
      fabEl.setAttribute('aria-label', 'Open Multilingual AI Assistant');
      fabEl.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
      fabEl.onclick = openModal;
      document.body.appendChild(fabEl);
    }
  }

  FF.VoiceAssistant = { openModal, executeCommand, detectLanguage, detectEmotion, syncFab };
})();
