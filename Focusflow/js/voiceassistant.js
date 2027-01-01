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

  let handsFree = true;
  let isSpeaking = false;

  function setVoiceVisualState(mode, statusText) {
    const orbStage = document.getElementById('nx-voice-orb-stage');
    const zenBar = document.getElementById('zen-ai-bar');
    const zenStatus = document.getElementById('zen-ai-status');
    const headerBtn = document.getElementById('header-ai-btn');
    const stateLabel = document.getElementById('nx-voice-state-label');

    [orbStage, zenBar, headerBtn].forEach((el) => {
      if (!el) return;
      el.classList.toggle('listening', mode === 'listening');
      el.classList.toggle('speaking', mode === 'speaking');
    });
    if (stateLabel && statusText) stateLabel.textContent = statusText;
    if (zenStatus && statusText) zenStatus.textContent = statusText;
  }

  function speak(text, emotion = 'steady', onDone) {
    try {
      if (!('speechSynthesis' in window)) { onDone?.(); return; }
      const st = FF.Storage?.getState?.();
      if (st?.settings?.soundProfile === 'silent') { onDone?.(); return; }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      if (emotion === 'stress' || emotion === 'fatigue') {
        utter.rate = 0.92;
        utter.pitch = 0.86;
      } else if (emotion === 'procrastination' || emotion === 'excited') {
        utter.rate = 1.10;
        utter.pitch = 1.10;
      } else {
        utter.rate = 1.02;
        utter.pitch = 0.98;
      }
      isSpeaking = true;
      setVoiceVisualState('speaking', 'Guardian Speaking...');
      utter.onend = () => {
        isSpeaking = false;
        setVoiceVisualState('idle', studyCompanionActive ? 'AI Guardian Live • Tap to Speak' : 'Tap Orb to Speak');
        onDone?.();
      };
      utter.onerror = () => {
        isSpeaking = false;
        setVoiceVisualState('idle', 'Tap Orb to Speak');
        onDone?.();
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      isSpeaking = false;
      onDone?.();
    }
  }

  function startListening({ onResult, onUnavailable } = {}) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      onUnavailable?.();
      return false;
    }
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) {}
      return false;
    }
    try { window.speechSynthesis?.cancel?.(); } catch (_) {}
    recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    isListening = true;
    setVoiceVisualState('listening', 'Listening (Hindi • Marathi • English)...');

    let finalTranscript = '';
    recognition.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const tr = ev.results[i][0]?.transcript || '';
        if (ev.results[i].isFinal) finalTranscript += tr + ' ';
        else interim += tr;
      }
      const preview = (finalTranscript + interim).trim();
      if (preview) setVoiceVisualState('listening', `"${preview}"`);
      if (finalTranscript.trim()) {
        const doneTxt = finalTranscript.trim();
        finalTranscript = '';
        try { recognition.stop(); } catch (_) {}
        onResult?.(doneTxt);
      }
    };
    recognition.onerror = () => {
      isListening = false;
      setVoiceVisualState('idle', studyCompanionActive ? 'AI Guardian Live • Tap to Speak' : 'Tap Orb to Speak');
    };
    recognition.onend = () => {
      isListening = false;
      if (!isSpeaking) {
        setVoiceVisualState('idle', studyCompanionActive ? 'AI Guardian Live • Tap to Speak' : 'Tap Orb to Speak');
      }
    };
    try {
      recognition.start();
      return true;
    } catch (_) {
      isListening = false;
      setVoiceVisualState('idle', 'Tap Orb to Speak');
      return false;
    }
  }

  let companionTimer = null;
  let studyCompanionActive = false;

  function isEnabled() {
    const f = FF.Storage?.getState?.()?.settings?.features;
    if (!f) return true;
    return f.aiAssistant !== false && f.voiceAssistant !== false;
  }

  function bindZenVoiceBar() {
    const zenBar = document.getElementById('zen-ai-bar');
    const micBtn = document.getElementById('zen-ai-mic-btn');
    const autoBtn = document.getElementById('zen-ai-handsfree-btn');
    if (!zenBar) return;
    zenBar.classList.toggle('hidden', !isEnabled() || !studyCompanionActive);
    if (autoBtn) {
      autoBtn.classList.toggle('active', handsFree);
      autoBtn.textContent = handsFree ? 'Auto: ON' : 'Auto: OFF';
      autoBtn.onclick = () => {
        handsFree = !handsFree;
        autoBtn.classList.toggle('active', handsFree);
        autoBtn.textContent = handsFree ? 'Auto: ON' : 'Auto: OFF';
      };
    }
    if (micBtn) {
      micBtn.onclick = () => {
        const triggerListen = () => startListening({
          onResult: (transcript) => {
            const res = parseIntents(transcript);
            FF.Utils?.showToast?.(`Guardian: ${res.reply}`, { duration: 4000 });
            speak(res.reply, res.emotion, () => {
              if (handsFree && studyCompanionActive) setTimeout(triggerListen, 320);
            });
          },
          onUnavailable: () => open()
        });
        triggerListen();
      };
    }
  }

  function startStudyCompanion() {
    if (!isEnabled()) return;
    stopStudyCompanion();
    studyCompanionActive = true;
    document.getElementById('header-ai-btn')?.classList.add('study-active');
    bindZenVoiceBar();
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
    document.getElementById('zen-ai-bar')?.classList.add('hidden');
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) {}
    }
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
      FF.Utils?.showToast?.('Enable AI Guardian in Settings → 04 Spatial Audio & Haptic Studio');
      return;
    }
    const p = PERSONAS[getPersonaKey('steady')];
    const bodyHtml = `
      <div class="nx-voice-sheet">
        <div class="nx-voice-header-badge">
          <span class="badge accent">${p.name}</span>
          <button type="button" id="nx-voice-handsfree-pill" class="chip-btn ${handsFree ? 'active' : ''}" style="font-size:0.68rem;">Hands-Free: ${handsFree ? 'ON' : 'OFF'}</button>
        </div>

        <div id="nx-voice-orb-stage" class="nx-voice-orb-stage">
          <button type="button" id="nx-voice-main-orb" class="nx-voice-main-orb" aria-label="Tap to Speak">
            <span class="nx-voice-halo"></span>
            <span class="nx-voice-core"></span>
            <span class="nx-voice-mic-label">MIC</span>
          </button>
          <div class="nx-voice-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span>
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div id="nx-voice-state-label" class="tiny-note" style="font-weight:700;letter-spacing:0.04em;">Tap Orb to Speak • Hindi / Marathi / English</div>
        </div>

        <div id="nx-voice-log" class="nx-voice-log">
          <div class="nx-voice-msg bot">${p.prefix} Speak freely — I'll listen, respond in voice, and execute your schedule.</div>
        </div>

        <div class="nx-voice-chips">
          <button type="button" class="chip-btn" data-voice-sample="Aaj Physics ke 2 chapters complete karne hai aur gym bhi jana hai, schedule kar de">Hinglish Schedule</button>
          <button type="button" class="chip-btn" data-voice-sample="Aaj abhyas 50 min focus suru kar">Manglish Focus</button>
          <button type="button" class="chip-btn" data-voice-sample="Log 45 mins Chemistry">Log 45m</button>
        </div>

        <div class="nx-voice-input-row">
          <input type="text" id="nx-voice-input" class="input input-field" placeholder="Or type command here..." />
          <button type="button" id="nx-voice-send-btn" class="btn btn-primary btn-sm">Run</button>
        </div>
      </div>`;

    FF.Utils?.openModal?.({
      title: 'Nexora Voice Guardian',
      bodyHtml,
      onOpen: () => {
        const logEl = document.getElementById('nx-voice-log');
        const inputEl = document.getElementById('nx-voice-input');
        const mainOrb = document.getElementById('nx-voice-main-orb');
        const sendBtn = document.getElementById('nx-voice-send-btn');
        const hfPill = document.getElementById('nx-voice-handsfree-pill');

        const runText = (txt, fromVoice = false) => {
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
          speak(res.reply, res.emotion, () => {
            if (fromVoice && handsFree && document.getElementById('nx-voice-orb-stage')) {
              setTimeout(() => triggerVoice(), 350);
            }
          });
          if (inputEl) inputEl.value = '';
        };

        const triggerVoice = () => {
          startListening({
            onResult: (transcript) => {
              if (inputEl) inputEl.value = transcript;
              runText(transcript, true);
            },
            onUnavailable: () => {
              setVoiceVisualState('idle', 'Mic unavailable on this WebView — type below');
              inputEl?.focus();
            }
          });
        };

        hfPill?.addEventListener('click', () => {
          handsFree = !handsFree;
          hfPill.classList.toggle('active', handsFree);
          hfPill.textContent = `Hands-Free: ${handsFree ? 'ON' : 'OFF'}`;
        });

        mainOrb?.addEventListener('click', triggerVoice);
        sendBtn?.addEventListener('click', () => runText(inputEl?.value, false));
        inputEl?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); runText(inputEl.value, false); }
        });
        document.querySelectorAll('[data-voice-sample]').forEach((btn) => {
          btn.addEventListener('click', () => runText(btn.getAttribute('data-voice-sample'), false));
        });

        // Auto-activate voice listening on open
        setTimeout(() => {
          if (document.getElementById('nx-voice-orb-stage')) triggerVoice();
        }, 280);
      },
      onClose: () => {
        if (isListening && recognition) {
          try { recognition.stop(); } catch (_) {}
        }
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
    else bindZenVoiceBar();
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
