/**
 * Focusflow/js/voiceassistant.js — Nexora V13.1 Multilingual Emotion-Adaptive AI Assistant
 * • Code-switches fluently across Hindi, Marathi, English, Hinglish & Manglish
 * • Detects user emotion (fatigue, stress, excited, steady) & adapts persona
 * • Executes real app tools: collision-free multi-intent Timetable scheduling, Focus Timer, Study log, Style Capsule
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let fabEl = null;
  let recognition = null;
  let isListening = false;

  const PERSONAS = {
    pitwall: { name: 'Pit Wall Race Engineer', prefix: 'Copy, telemetry nominal.', signoff: 'Push now, box when done.' },
    jarvis:  { name: 'J.A.R.V.I.S.', prefix: 'Systems calibrated.', signoff: 'All subsystems standing by.' },
    capcom:  { name: 'Capcom Relay', prefix: 'Flight Deck copies.', signoff: 'Trajectory locked.' },
    monarch: { name: 'System Monarch', prefix: '[ SYSTEM NOTICE ]', signoff: 'Quest parameters updated.' },
    zen:     { name: 'Kyoto Zen Master', prefix: 'Breathe steady.', signoff: 'Mind still, blade sharp.' }
  };

  function getPersonaKey(emotion) {
    const st = FF.Storage?.getState?.();
    const pref = st?.settings?.features?.voicePersona || 'auto';
    if (pref !== 'auto' && PERSONAS[pref]) return pref;
    const th = st?.settings?.conceptTheme || 'none';
    if (th === 'f1-pitwall' || th === 'porsche-gt') return 'pitwall';
    if (th === 'crimson-alloy') return 'jarvis';
    if (th === 'mission-control' || th === 'f22-stealth') return 'capcom';
    if (th === 'abyssal-monarch') return 'monarch';
    if (th === 'kyoto-bamboo') return 'zen';
    if (emotion === 'stress' || emotion === 'fatigue') return 'jarvis';
    return 'pitwall';
  }

  function detectLanguage(text) {
    const t = String(text || '').toLowerCase();
    const marathiHits = /\b(aaj|mala|karaycha|aahe|kasa|zala|abhyas|vyayam|vel|nako|hoil|chala|lavkar|udya)\b/.test(t);
    const hindiHits = /\b(aaj|mujhe|karna|hai|hain|aur|kar|de|bhi|jana|padhai|kal|thak|gaya|bahut|yaar|kya|kitna|shuru|baad|lo)\b/.test(t);
    if (marathiHits && !/\b(hai|hain|mujhe|karna)\b/.test(t)) return 'manglish';
    if (hindiHits) return 'hinglish';
    if (/[\u0900-\u097F]/.test(t)) return 'hindi';
    return 'english';
  }

  function detectEmotion(text) {
    const t = String(text || '').toLowerCase();
    if (/\b(later|baad mein|kal karunga|procrastinat|scroll|man nahi|mood nahi|bored|skip)\b/.test(t)) return 'procrastination';
    if (/\b(tired|exhausted|sleepy|thak|thakla|kantala|drained|burnout|low energy|neend)\b/.test(t)) return 'fatigue';
    if (/\b(stress|anxious|panic|overwhelmed|backlog|tension|dar|ghabra|late|deadline)\b/.test(t)) return 'stress';
    if (/\b(lets go|let's go|ready|pumped|pr|crush|beast|excited|josh|fire|mass)\b/.test(t)) return 'excited';
    return 'steady';
  }

  function parseMin(hhmm) {
    const [h, m] = String(hhmm || '09:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function fmtMin(mins) {
    const clamped = Math.max(0, Math.min(23 * 60 + 55, Math.round(mins)));
    return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
  }

  function findNextFreeSlot(dateStr, durationMins = 60, preferredStartMins = null) {
    const st = FF.Storage?.getState?.();
    const existing = (st?.timetable?.tasks || [])
      .filter((t) => (t.date || dateStr) === dateStr)
      .map((t) => ({ s: parseMin(t.startTime), e: parseMin(t.endTime) }))
      .sort((a, b) => a.s - b.s);

    const now = new Date();
    const isToday = dateStr === FF.Utils?.todayStr?.();
    const floorMin = isToday ? Math.ceil((now.getHours() * 60 + now.getMinutes() + 15) / 15) * 15 : 8 * 60;
    let cursor = Math.max(floorMin, preferredStartMins ?? floorMin);

    for (const slot of existing) {
      if (cursor + durationMins <= slot.s) break;
      if (cursor < slot.e + 10) cursor = slot.e + 10;
    }
    if (cursor + durationMins > 23 * 60 + 30) cursor = 22 * 60;
    return { start: fmtMin(cursor), end: fmtMin(cursor + durationMins) };
  }

  function parseIntents(rawText) {
    const text = String(rawText || '').trim();
    const lower = text.toLowerCase();
    const lang = detectLanguage(text);
    const emotion = detectEmotion(text);
    const personaKey = getPersonaKey(emotion);
    const persona = PERSONAS[personaKey];
    const actions = [];

    const today = FF.Utils?.todayStr?.() || new Date().toISOString().slice(0, 10);
    const targetDate = /\b(tomorrow|kal|udya)\b/.test(lower) ? (FF.Utils?.addDays?.(today, 1) || today) : today;

    // 1. Multi-intent: Study / Chapter scheduling
    const wantsSchedule = /\b(schedule|plan|add|slot|timetable|kar de|kara|rakh|set|complete|padh|abhyas|chapter|chapters|gym|workout)\b/.test(lower);
    const chapterMatch = lower.match(/(\d+)\s*(chapter|chapters|ch|topic|topics|lesson)/i);
    const subjectMatch = text.match(/\b(physics|chemistry|maths|math|biology|coding|dsa|system design|english|history|revision)\b/i);

    if (wantsSchedule) {
      if (chapterMatch || subjectMatch || /\b(study|padh|abhyas|revision|mock)\b/.test(lower)) {
        const count = chapterMatch ? Math.min(4, Math.max(1, Number(chapterMatch[1]))) : 1;
        const subj = subjectMatch ? subjectMatch[1].charAt(0).toUpperCase() + subjectMatch[1].slice(1) : 'Deep Study';
        const dur = count >= 2 ? 90 : 60;
        const slot = findNextFreeSlot(targetDate, dur);
        FF.Storage?.updateState?.((s) => {
          s.timetable = s.timetable || { tasks: [] };
          s.timetable.tasks = s.timetable.tasks || [];
          s.timetable.tasks.push({
            id: FF.Utils?.uid?.('tt') || `tt_${Date.now()}`,
            title: `${subj}${count > 1 ? ` (${count} Chapters)` : ' Session'}`,
            category: 'Study',
            date: targetDate,
            startTime: slot.start,
            endTime: slot.end,
            priority: 'high',
            type: 'fixed',
            completedDates: {}
          });
        });
        actions.push(`Scheduled ${subj} (${count} ch) at ${slot.start}–${slot.end}`);
      }

      if (/\b(gym|workout|lift|training|vyayam|exercise)\b/.test(lower)) {
        const slot = findNextFreeSlot(targetDate, 60, 17 * 60 + 30);
        FF.Storage?.updateState?.((s) => {
          s.timetable = s.timetable || { tasks: [] };
          s.timetable.tasks = s.timetable.tasks || [];
          s.timetable.tasks.push({
            id: FF.Utils?.uid?.('tt') || `tt_${Date.now()}_g`,
            title: 'Gym & Strength Session',
            category: 'Fitness',
            date: targetDate,
            startTime: slot.start,
            endTime: slot.end,
            priority: 'medium',
            type: 'fixed',
            completedDates: {}
          });
        });
        actions.push(`Scheduled Gym at ${slot.start}–${slot.end}`);
      }
    }

    // 2. Start Focus Timer
    if (/\b(start focus|start timer|pomodoro|zen mode|focus shuru|timer chalu|abhyas suru)\b/.test(lower)) {
      const minsMatch = lower.match(/(\d+)\s*(min|mins|minute|minutes)/);
      const mins = minsMatch ? Math.min(180, Math.max(5, Number(minsMatch[1]))) : 50;
      FF.Navigation?.goTo?.('study');
      setTimeout(() => {
        if (FF.Study?.startQuickFocus) FF.Study.startQuickFocus(mins);
        else document.getElementById('study-start-btn')?.click();
      }, 220);
      actions.push(`Started ${mins}m Focus Timer`);
    }

    // 3. Log Study Minutes
    const logMatch = lower.match(/log\s+(\d+)\s*(min|mins|minute|minutes|hr|hour|hours)/i);
    if (logMatch) {
      const rawN = Number(logMatch[1]);
      const mins = /hr|hour/.test(logMatch[2]) ? rawN * 60 : rawN;
      FF.Storage?.updateState?.((s) => {
        s.study = s.study || { sessions: [] };
        s.study.sessions = s.study.sessions || [];
        s.study.sessions.push({ id: FF.Utils?.uid?.('sl'), date: today, durationMinutes: mins, subject: subjectMatch?.[1] || 'General', startedAt: Date.now() });
        s.gamification = s.gamification || { xp: 0 };
        s.gamification.xp = (s.gamification.xp || 0) + Math.round(mins * 0.5);
      });
      actions.push(`Logged ${mins}m study (+${Math.round(mins * 0.5)} XP)`);
    }

    // 4. Add Style Capsule Piece
    const styleMatch = text.match(/\b(add|save)\s+(?:a\s+)?(.+?)\s+(?:to\s+)?(?:wardrobe|capsule|closet|style)\b/i);
    if (styleMatch) {
      const pieceName = styleMatch[2].trim();
      FF.Storage?.updateState?.((s) => {
        s.styleStudio = s.styleStudio || { items: [] };
        s.styleStudio.items = s.styleStudio.items || [];
        s.styleStudio.items.push({
          id: FF.Utils?.uid?.('w'),
          name: pieceName,
          category: /pant|jean|trouser|cargo/i.test(pieceName) ? 'Pants' : (/shoe|sneaker|boot/i.test(pieceName) ? 'Footwear' : 'Shirts'),
          colorName: 'Obsidian',
          fit: 'Relaxed',
          wears: 0,
          price: 0,
          createdAt: Date.now()
        });
      });
      actions.push(`Added "${pieceName}" to Style Capsule`);
    }

    // Build Emotion + Language-Adaptive Reply
    let reply = '';
    if (emotion === 'procrastination') {
      reply = `${persona.prefix} Focus loose mat karo, yeh topic important hai! Bas 15 minute shuru karo, momentum apne aap banega.`;
    } else if (emotion === 'fatigue') {
      if (lang === 'hinglish') reply = `${persona.prefix} Bohat padh liya, 10 min ka stretch break lo — phir 25 min ka light sprint rakhte hain.`;
      else if (lang === 'manglish') reply = `${persona.prefix} Thakva janavto aahe — 10 min break ghe ani mag 25 min focus kar.`;
      else reply = `${persona.prefix} Detecting fatigue. Take a 10m stretch break, then run a 25m sprint.`;
    } else if (emotion === 'stress') {
      if (lang === 'hinglish') reply = `${persona.prefix} Tension mat lo — main yahin hoon. Ek-ek slot clear karenge, sab set hai.`;
      else if (lang === 'manglish') reply = `${persona.prefix} Kalji nako — ek ek slot purna karu ya. Schedule clear kela aahe.`;
      else reply = `${persona.prefix} Steady breathing. I'm right here — one clean block at a time.`;
    } else if (emotion === 'excited') {
      if (lang === 'hinglish') reply = `${persona.prefix} High energy! Full throttle lock kar diya hai.`;
      else if (lang === 'manglish') reply = `${persona.prefix} Josh bhari aahe! Full speed ne suru karu ya.`;
      else reply = `${persona.prefix} Momentum peaked. Locking in high-output execution.`;
    } else {
      if (lang === 'hinglish') reply = `${persona.prefix} Command execute ho gaya hai.`;
      else if (lang === 'manglish') reply = `${persona.prefix} Command purna zala aahe.`;
      else reply = `${persona.prefix} Command executed.`;
    }

    if (actions.length) {
      reply += ` ${actions.join(' • ')}.`;
      try { window.dispatchEvent(new CustomEvent('nexora:data-updated')); } catch (_) {}
      FF.Navigation?.refreshActiveView?.();
    } else {
      reply += ` Try: "Aaj Physics ke 2 chapters complete karne hai aur gym bhi jana hai, schedule kar de" or "Start 50 min focus".`;
    }

    return { reply, actions, lang, emotion, persona: persona.name };
  }

  function speak(text, emotion = 'steady') {
    try {
      if (!('speechSynthesis' in window)) return;
      const st = FF.Storage?.getState?.();
      if (st?.settings?.soundProfile === 'silent') return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      if (emotion === 'stress' || emotion === 'fatigue') {
        utter.rate = 0.92;
        utter.pitch = 0.86;
      } else if (emotion === 'procrastination' || emotion === 'excited') {
        utter.rate = 1.12;
        utter.pitch = 1.12;
      } else {
        utter.rate = 1.02;
        utter.pitch = 0.98;
      }
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  let companionTimer = null;
  let studyCompanionActive = false;

  function isEnabled() {
    const f = FF.Storage?.getState?.()?.settings?.features;
    if (!f) return true;
    return f.aiAssistant !== false && f.voiceAssistant !== false;
  }

  function startStudyCompanion() {
    if (!isEnabled()) return;
    stopStudyCompanion();
    studyCompanionActive = true;
    document.getElementById('header-ai-btn')?.classList.add('study-active');
    checkInStudyStart();
    companionTimer = setInterval(() => {
      if (!studyCompanionActive || !isEnabled()) { stopStudyCompanion(); return; }
      const st = FF.Storage?.getState?.();
      const phase = st?.study?.timer?.phase || 'study';
      if (phase === 'break') {
        checkInBreak();
      } else {
        const msg = 'Focus solid hai — keep going! Main yahin hoon.';
        FF.Utils?.showToast?.(`Guardian: ${msg}`, { duration: 3500 });
        speak(msg, 'steady');
      }
    }, 25 * 60 * 1000);
  }

  function stopStudyCompanion() {
    studyCompanionActive = false;
    if (companionTimer) { clearInterval(companionTimer); companionTimer = null; }
    document.getElementById('header-ai-btn')?.classList.remove('study-active');
  }

  function checkInStudyStart() {
    if (!isEnabled() || !studyCompanionActive) return;
    const msg = 'Kaise ho? Aaj ka plan kya hai?';
    FF.Utils?.showToast?.(`Guardian: ${msg}`, { duration: 3600 });
    speak(msg, 'steady');
  }

  function checkInBreak() {
    if (!isEnabled() || !studyCompanionActive) return;
    const msg = 'Bohat padh liya, 10 min ka stretch break lo.';
    FF.Utils?.showToast?.(`Guardian: ${msg}`, { duration: 4000 });
    speak(msg, 'fatigue');
  }

  function warnDistraction() {
    if (!isEnabled() || !studyCompanionActive) return;
    const msg = 'Focus loose mat karo, yeh topic important hai!';
    FF.Utils?.showToast?.(`Guardian: ${msg}`, { duration: 4000 });
    speak(msg, 'procrastination');
  }

  function open() {
    if (!isEnabled()) {
      FF.Utils?.showToast?.('Enable AI Guardian in Settings → 04 Audio & AI Guardian');
      return;
    }
    const emo = 'steady';
    const p = PERSONAS[getPersonaKey(emo)];
    const bodyHtml = `
      <div class="nx-voice-sheet">
        <div class="nx-voice-header-badge">
          <span class="badge accent">${p.name}</span>
          <span class="tiny-note">Hindi • Marathi • English • Hinglish • Manglish</span>
        </div>
        <div id="nx-voice-log" class="nx-voice-log">
          <div class="nx-voice-msg bot">${p.prefix} Speak or type any multi-intent command.</div>
        </div>
        <div class="nx-voice-chips">
          <button type="button" class="chip-btn" data-voice-sample="Aaj Physics ke 2 chapters complete karne hai aur gym bhi jana hai, schedule kar de">Hinglish Schedule</button>
          <button type="button" class="chip-btn" data-voice-sample="Aaj abhyas 50 min focus suru kar">Manglish Focus</button>
          <button type="button" class="chip-btn" data-voice-sample="Log 45 mins Chemistry">Log 45m</button>
        </div>
        <div class="nx-voice-input-row">
          <input type="text" id="nx-voice-input" class="input input-field" placeholder="Ask Nexora AI (e.g. schedule Physics + Gym)..." />
          <button type="button" id="nx-voice-mic-btn" class="btn btn-ghost btn-sm" aria-label="Voice Input">Mic</button>
          <button type="button" id="nx-voice-send-btn" class="btn btn-primary btn-sm">Run</button>
        </div>
      </div>`;

    FF.Utils?.openModal?.({
      title: 'Nexora AI Assistant',
      bodyHtml,
      onOpen: () => {
        const logEl = document.getElementById('nx-voice-log');
        const inputEl = document.getElementById('nx-voice-input');
        const micBtn = document.getElementById('nx-voice-mic-btn');
        const sendBtn = document.getElementById('nx-voice-send-btn');

        const runText = (txt) => {
          const clean = String(txt || '').trim();
          if (!clean) return;
          if (logEl) {
            logEl.insertAdjacentHTML('beforeend', `<div class="nx-voice-msg user">${FF.Utils?.escapeHtml?.(clean) || clean}</div>`);
          }
          const res = parseIntents(clean);
          if (logEl) {
            logEl.insertAdjacentHTML('beforeend', `<div class="nx-voice-msg bot"><strong>${res.persona} (${res.lang}/${res.emotion}):</strong> ${FF.Utils?.escapeHtml?.(res.reply) || res.reply}</div>`);
            logEl.scrollTop = logEl.scrollHeight;
          }
          speak(res.reply, res.emotion);
          if (inputEl) inputEl.value = '';
        };

        sendBtn?.addEventListener('click', () => runText(inputEl?.value));
        inputEl?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); runText(inputEl.value); }
        });
        document.querySelectorAll('[data-voice-sample]').forEach((btn) => {
          btn.addEventListener('click', () => runText(btn.getAttribute('data-voice-sample')));
        });

        micBtn?.addEventListener('click', () => {
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) {
            FF.Utils?.showToast?.('Voice mic unavailable — type command below');
            inputEl?.focus();
            return;
          }
          if (isListening && recognition) {
            recognition.stop();
            return;
          }
          recognition = new SR();
          recognition.lang = 'en-IN';
          recognition.interimResults = false;
          recognition.maxAlternatives = 1;
          isListening = true;
          micBtn.textContent = 'Listening...';
          recognition.onresult = (ev) => {
            const transcript = ev.results?.[0]?.[0]?.transcript || '';
            if (inputEl) inputEl.value = transcript;
            runText(transcript);
          };
          recognition.onerror = () => { isListening = false; micBtn.textContent = 'Mic'; };
          recognition.onend = () => { isListening = false; micBtn.textContent = 'Mic'; };
          try { recognition.start(); } catch (_) { isListening = false; micBtn.textContent = 'Mic'; }
        });
      }
    });
  }

  function syncVisibility() {
    const enabled = isEnabled();
    const btn = document.getElementById('header-ai-btn');
    if (btn) {
      btn.classList.toggle('hidden', !enabled);
      btn.classList.toggle('study-active', enabled && studyCompanionActive);
    }
    if (!enabled) stopStudyCompanion();
    // Clean up any legacy floating FAB if present
    document.getElementById('nx-voice-fab')?.remove();
  }

  function init() {
    syncVisibility();
  }

  FF.VoiceAssistant = {
    init,
    open,
    processCommand: parseIntents,
    syncVisibility,
    startStudyCompanion,
    stopStudyCompanion,
    checkInStudyStart,
    checkInBreak,
    warnDistraction
  };
})();
