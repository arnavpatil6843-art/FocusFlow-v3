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

    // 5. Habit Planner: Add or Complete Habit
    const addHabitMatch = text.match(/\b(?:add|create|naya)\s+habit\s+(.+)/i);
    if (addHabitMatch) {
      const hName = addHabitMatch[1].trim();
      FF.Storage?.updateState?.((s) => {
        s.habits = s.habits || { items: [] };
        s.habits.items = s.habits.items || [];
        s.habits.items.push({ id: FF.Utils?.uid?.('hab') || `hab_${Date.now()}`, name: hName, streak: 0, freezes: 0, mvaMinutes: 10, completedDates: {} });
      });
      actions.push(`Added habit "${hName}"`);
    } else if (/\b(habit done|complete habit|mark habit|habit complete|habit ho gaya|habit zala)\b/i.test(lower)) {
      const st = FF.Storage?.getState?.();
      const pending = (st?.habits?.items || []).find((h) => !h.completedDates?.[today]);
      if (pending) {
        FF.Habits?.toggleHabit?.(pending.id, today);
        actions.push(`Marked habit "${pending.name}" complete`);
      }
    }

    // 6. Workout Logger
    if (/\b(log workout|workout done|gym done|log gym|workout log|gym log)\b/i.test(lower)) {
      const minsMatch = lower.match(/(\d+)\s*(min|mins|minute|minutes)/);
      const mins = minsMatch ? Number(minsMatch[1]) : 45;
      FF.Storage?.updateState?.((s) => {
        s.fitness = s.fitness || { logs: {} };
        s.fitness.logs = s.fitness.logs || {};
        s.fitness.logs[today] = { date: today, durationMinutes: mins, type: 'Strength', notes: 'Logged via AI Buddy' };
      });
      actions.push(`Logged ${mins}m workout`);
    }

    // 7. Personal Teacher: Chapter-by-Chapter Study Tracker & PYQ Logging
    const compChapMatch = text.match(/\b(?:complete|finish|done|revise|revised)\s+chapter\s+(.+)/i);
    if (compChapMatch) {
      const q = compChapMatch[1].trim().toLowerCase();
      let matchedTitle = '';
      FF.Storage?.updateState?.((s) => {
        const list = s.studyTracker?.chapters || [];
        const ch = list.find((c) => c.title.toLowerCase().includes(q));
        if (ch) {
          ch.status = 'completed';
          ch.lastRevisedAt = new Date().toISOString();
          ch.strengthDays = Math.min(30, (Number(ch.strengthDays) || 4) * 2);
          matchedTitle = ch.title;
        } else {
          s.studyTracker = s.studyTracker || { chapters: [], tests: [] };
          s.studyTracker.chapters.push({
            id: FF.Utils?.uid?.('ch') || `ch_${Date.now()}`,
            subject: subjectMatch?.[1] || 'General',
            title: compChapMatch[1].trim(),
            status: 'completed',
            pyqsSolved: 20,
            pyqsTarget: 40,
            strengthDays: 7,
            lastRevisedAt: new Date().toISOString()
          });
          matchedTitle = compChapMatch[1].trim();
        }
      });
      actions.push(`Marked chapter "${matchedTitle}" mastered & boosted retention`);
    }

    const pyqMatch = lower.match(/(\d+)\s*pyq/i);
    if (pyqMatch) {
      const nPyq = Number(pyqMatch[1]) || 10;
      let targetChap = '';
      FF.Storage?.updateState?.((s) => {
        const list = s.studyTracker?.chapters || [];
        const ch = (subjectMatch && list.find((c) => c.subject.toLowerCase().includes(subjectMatch[1].toLowerCase()))) || list[0];
        if (ch) {
          ch.pyqsSolved = (Number(ch.pyqsSolved) || 0) + nPyq;
          ch.lastRevisedAt = new Date().toISOString();
          targetChap = ch.title;
        }
      });
      if (targetChap) actions.push(`Logged ${nPyq} PYQs in "${targetChap}"`);
    }

    // 8. Personal Teacher: Doubt Solver & Concept Breakdown + Exam Journey Mentor
    const TEACHER_KB = [
      { keys: /rotational|torque|moment of inertia|angular momentum/i, ans: 'Rotational Mechanics key: Torque tau = r x F = I*alpha. Angular momentum L = I*omega stays conserved when net external torque is zero. Use Parallel Axis Theorem I = I_cm + Md^2 for shifted axes, and roll without slipping means v_cm = omega*R!' },
      { keys: /electrostatic|gauss|electric field|coulomb|potential/i, ans: 'Electrostatics key: Gauss Law states flux Phi = q_enclosed / epsilon_0. Inside any conductor, E = 0 and potential V is constant. For point charge, E = kq/r^2 and V = kq/r. Always draw a symmetric Gaussian surface first!' },
      { keys: /integration|calculus|derivative|integral|differential/i, ans: 'Calculus key: Always check substitution u = g(x) first, then Integration by Parts (ILATE rule: Inverse, Log, Algebraic, Trig, Exponential). For definite integrals, King Property: integral(a to b) f(x)dx = integral(a to b) f(a+b-x)dx solves 40% of exam problems!' },
      { keys: /chemical bonding|hybridization|vsepr|molecular orbital/i, ans: 'Chemical Bonding key: Steric number = (valence e- + monovalent atoms - charge)/2. 2=sp (linear), 3=sp2 (trigonal planar), 4=sp3 (tetrahedral). Bond order = (Nb - Na)/2; higher bond order means shorter, stronger bond!' },
      { keys: /thermodynamics|entropy|enthalpy|gibbs|carnot/i, ans: 'Thermodynamics key: First Law dU = dQ - dW (Physics) or dQ + dW (Chem sign convention). Spontaneity needs Delta G = Delta H - T*Delta S < 0. Carnot efficiency eta = 1 - T_cold/T_hot (Kelvin only!).' },
      { keys: /optics|snell|lens|mirror|diffraction|interference/i, ans: 'Optics key: Mirror formula 1/v + 1/u = 1/f, Lens formula 1/v - 1/u = 1/f (New Cartesian sign convention: light travels left-to-right). In YDSE, fringe width beta = lambda*D/d.' },
      { keys: /dynamic programming|dp|memoization|knapsack|recursion/i, ans: 'Dynamic Programming key: 1) Define state dp[i] clearly, 2) Write recurrence transition, 3) Set base cases. If overlapping subproblems + optimal substructure exist, memoize top-down or tabulate bottom-up!' },
      { keys: /genetics|dna|mendel|transcription|replication/i, ans: 'Genetics key: DNA replication is semiconservative (5-prime to 3-prime via DNA Pol III). Transcription: DNA -> mRNA (RNA Pol). Translation: mRNA -> Protein on ribosomes. Check Punnett square ratios carefully!' }
    ];

    const isDoubt = /\b(explain|doubt|what is|how does|formula|samjhao|samjha|bata|concept|teach|solve|help me with|meaning of)\b/i.test(lower);
    const kbHit = TEACHER_KB.find((k) => k.keys.test(lower));
    const wantsNextChap = /\b(which chapter|next chapter|weak chapter|revision due|chapter status|kya padhu|kaunsa chapter)\b/i.test(lower);
    const wantsExamMentor = /\b(exam|jee|neet|gate|strategy|rank|mock|score improve|days left|kaise crack)\b/i.test(lower);

    // 9. Daily Briefing / Buddy Status Check
    const wantsBriefing = /\b(how is my day|hows my day|how's my day|my plan|aaj ka plan|pending|status|kya baki|kya baaki|kaise chal)\b/i.test(lower);
    const stNow = FF.Storage?.getState?.() || {};
    const userName = (stNow.profile?.name || 'Buddy').split(' ')[0];
    const studyToday = (stNow.study?.sessions || []).filter((x) => x.date === today).reduce((a, b) => a + (Number(b.durationMinutes) || 0), 0);
    const tasksLeft = (stNow.timetable?.tasks || []).filter((t) => (t.date || today) === today && !t.completedDates?.[today]).length;
    const habitsLeft = (stNow.habits?.items || []).filter((h) => !h.completedDates?.[today]).length;
    const chapters = stNow.studyTracker?.chapters || [];
    const doneChapters = chapters.filter((c) => c.status === 'completed').length;
    const goal = stNow.profile?.examGoal || { name: 'Exam', targetDate: today };
    const daysLeft = Math.max(0, Math.ceil((new Date(`${goal.targetDate}T09:00:00`) - Date.now()) / 86400000));

    // Buddy Mood Engine (real-life emotional state that colors how he talks)
    let buddyMood = 'Locked In';
    if (emotion === 'stress' || emotion === 'fatigue') buddyMood = 'Caring';
    else if (emotion === 'procrastination') buddyMood = 'Playful';
    else if (emotion === 'excited' || studyToday >= 120) buddyMood = 'Hyped';
    else if (studyToday >= 45 || (stNow.fitness?.streak || 0) >= 3) buddyMood = 'Proud';

    // Build Natural Human Buddy & Personal Teacher Reply
    let reply = '';
    if (kbHit || isDoubt) {
      if (kbHit) {
        reply = `Listen carefully ${userName} — ${kbHit.ans} Want me to schedule a 45m practice slot for this?`;
      } else {
        reply = `Good question ${userName}! Break that doubt into 3 steps: 1) Write down the given quantities & constraints, 2) Identify the governing principle/conservation law, 3) Test boundary cases. Tell me the exact chapter (e.g. "Explain Rotational Mechanics" or "Explain DP") and I'll break down the core formulas!`;
      }
    } else if (wantsNextChap) {
      const pendingChap = chapters.find((c) => c.status !== 'completed') || chapters[0];
      if (pendingChap) {
        const pyqGap = Math.max(0, (pendingChap.pyqsTarget || 40) - (pendingChap.pyqsSolved || 0));
        reply = `${userName}, based on your chapter tracker (${doneChapters}/${chapters.length} mastered), tackle "${pendingChap.title}" (${pendingChap.subject}) next — ${pyqGap} PYQs left to lock it in!`;
      } else {
        reply = `${userName}, add your chapters in Study Tracker and I'll track your Ebbinghaus retention & PYQ mastery!`;
      }
    } else if (wantsExamMentor) {
      reply = `${userName}, you have ${daysLeft} days left for ${goal.name} (${doneChapters}/${Math.max(1, chapters.length)} tracked chapters mastered). Golden rule: 60% active PYQ solving + 25% mistake-notebook revision + 15% new theory. Let's nail today's target!`;
    } else if (wantsBriefing && !actions.length) {
      if (lang === 'hinglish') {
        reply = `Arre ${userName}, sun — aaj abhi tak ${(studyToday / 60).toFixed(1)}h padhai ho chuki hai. ${tasksLeft} tasks aur ${habitsLeft} habits baaki hain (${doneChapters}/${chapters.length} chapters done). Chal ek saath milke uda dete hain!`;
      } else if (lang === 'manglish') {
        reply = `Are ${userName}, aaj ${(studyToday / 60).toFixed(1)}h abhyas zala aahe. ${tasksLeft} tasks ani ${habitsLeft} habits baki aahet. Chala lavkar purna karu ya!`;
      } else {
        reply = `Hey ${userName}, you've locked in ${(studyToday / 60).toFixed(1)}h of study today, with ${tasksLeft} tasks and ${habitsLeft} habits left (${doneChapters}/${chapters.length} chapters done). Let's knock out the next one together.`;
      }
    } else if (emotion === 'procrastination') {
      reply = `Arre ${userName}, sun yaar — sabka aisa din aata hai jab bilkul mood nahi hota. Force mat kar khud ko, bas 15 min ka ek easy sprint saath mein shuru karte hain. Main hoon na!`;
    } else if (emotion === 'fatigue') {
      if (lang === 'hinglish') reply = `Yaar ${userName}, tu kaafi thak gaya hai aaj. 10 min paani pi ke stretch kar le — phir agar energy ho toh sirf 25 min light revision, warna rest kar!`;
      else if (lang === 'manglish') reply = `${userName}, thakva janavto aahe re. 10 min aaram ghe ani mag 25 min halka abhyas kar, mi aahe sobat.`;
      else reply = `Hey ${userName}, I can hear you're drained. Grab water, take a 10-minute breather, and we'll keep the next block super light.`;
    } else if (emotion === 'stress') {
      if (lang === 'hinglish') reply = `Hey ${userName}, deep breath le yaar. Tension mat le — backlog dekh ke ghabra mat, ek-ek slot clear karenge. Tu akela nahi hai, main saath hoon.`;
      else if (lang === 'manglish') reply = `${userName}, kalji nako karu yaar. Mi sobat aahe — ek ek slot purna karu ya, sagla set hoil.`;
      else reply = `Take a slow breath, ${userName}. Don't look at the whole mountain — we'll clear one block at a time together.`;
    } else if (emotion === 'excited') {
      if (lang === 'hinglish') reply = `Bhaiii ${userName}! Kya josh hai aaj! Full throttle lock kar diya maine — chalo record todte hain!`;
      else if (lang === 'manglish') reply = `Ekdam bhari ${userName}! Full speed ne suru karu ya aaj!`;
      else reply = `Let's go ${userName}! Love this energy — locking everything in at full throttle!`;
    } else {
      if (lang === 'hinglish') reply = `Done yaar ${userName}! Sab set kar diya maine.`;
      else if (lang === 'manglish') reply = `Ho ${userName}, sagla set kela aahe!`;
      else reply = `Got you, ${userName} — all set.`;
    }

    if (actions.length) {
      reply += ` ${actions.join(' • ')}.`;
      try { window.dispatchEvent(new CustomEvent('nexora:data-updated')); } catch (_) {}
      FF.Navigation?.refreshActiveView?.();
    } else if (!wantsBriefing && !kbHit && !isDoubt && !wantsNextChap && !wantsExamMentor) {
      reply += ` Ask any doubt (e.g. "Explain Rotational Mechanics"), say "Which chapter next?", or "Aaj ka plan batao".`;
    }

    return { reply, actions, lang, emotion, buddyMood, persona: persona.name };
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

  let studyStartedAt = 0;

  function startStudyCompanion() {
    if (!isEnabled()) return;
    stopStudyCompanion();
    studyCompanionActive = true;
    studyStartedAt = Date.now();
    document.getElementById('header-ai-btn')?.classList.add('study-active');
    bindZenVoiceBar();
    checkInStudyStart();

    let lastCheckInMin = 0;
    companionTimer = setInterval(() => {
      if (!studyCompanionActive || !isEnabled()) { stopStudyCompanion(); return; }
      const st = FF.Storage?.getState?.();
      const phase = st?.study?.timer?.phase || 'study';
      const uName = (st?.profile?.name || 'Buddy').split(' ')[0];
      const elapsedMins = Math.max(1, Math.floor((Date.now() - studyStartedAt) / 60000));

      const zenStatus = document.getElementById('zen-ai-status');
      if (zenStatus && !isListening && !isSpeaking) {
        zenStatus.textContent = `Buddy Watching • ${elapsedMins}m locked in • Tap to Talk`;
      }

      if (phase === 'break' && elapsedMins !== lastCheckInMin) {
        lastCheckInMin = elapsedMins;
        checkInBreak();
      } else if (elapsedMins >= 10 && elapsedMins % 10 === 0 && elapsedMins !== lastCheckInMin) {
        lastCheckInMin = elapsedMins;
        const msg = elapsedMins === 10
          ? `10 mins ho gaye ${uName}, mast pace hai! Koi doubt ho toh bolna.`
          : (elapsedMins === 20
            ? `20 mins solid focus ${uName}! Paani ka ek sip le le, main yahin hoon.`
            : `${elapsedMins} mins locked in ${uName}! Main yahin baitha hoon, keep crushing it!`);
        FF.Utils?.showToast?.(`Buddy: ${msg}`, { duration: 3800 });
        speak(msg, 'steady');
      }
    }, 30 * 1000);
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
    const st = FF.Storage?.getState?.();
    const uName = (st?.profile?.name || 'Buddy').split(' ')[0];
    const msg = `Main yahin baitha hoon ${uName} — shuru kar, koi bhi doubt ho toh bas bol dena!`;
    FF.Utils?.showToast?.(`Buddy: ${msg}`, { duration: 3600 });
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
    const st = FF.Storage?.getState?.() || {};
    const uName = (st.profile?.name || 'Buddy').split(' ')[0];
    const hr = new Date().getHours();
    const tod = hr < 12 ? 'Good morning' : (hr < 17 ? 'Hey' : 'Evening');
    const bodyHtml = `
      <div class="nx-voice-sheet">
        <div class="nx-voice-header-badge">
          <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
            <span class="badge accent">${p.name}</span>
            <span class="badge-pill" id="nx-voice-mood-badge">Mood: Locked In</span>
          </div>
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
          <div class="nx-voice-msg bot">${tod} ${FF.Utils?.escapeHtml?.(uName) || uName}! Main yahin hoon — bol kya plan hai aaj? Studies, habits, workout, ya bas baat karni hai?</div>
        </div>

        <div class="nx-voice-chips">
          <button type="button" class="chip-btn" data-voice-sample="Aaj ka plan batao">Aaj ka plan?</button>
          <button type="button" class="chip-btn" data-voice-sample="Which chapter should I study next?">Next Chapter?</button>
          <button type="button" class="chip-btn" data-voice-sample="Explain Rotational Mechanics">Solve Doubt</button>
          <button type="button" class="chip-btn" data-voice-sample="Exam strategy batao">Exam Mentor</button>
          <button type="button" class="chip-btn" data-voice-sample="Aaj Physics ke 2 chapters complete karne hai aur gym bhi jana hai, schedule kar de">Plan + Gym</button>
          <button type="button" class="chip-btn" data-voice-sample="Yaar aaj bilkul mood nahi hai padhne ka">Mood nahi hai</button>
        </div>

        <div class="nx-voice-input-row">
          <input type="text" id="nx-voice-input" class="input input-field" placeholder="Ask a doubt, plan your day, or talk..." />
          <button type="button" id="nx-voice-send-btn" class="btn btn-primary btn-sm">Run</button>
        </div>
      </div>`;

    FF.Utils?.openModal?.({
      title: 'Nexora Voice Companion',
      bodyHtml,
      onOpen: () => {
        const logEl = document.getElementById('nx-voice-log');
        const inputEl = document.getElementById('nx-voice-input');
        const mainOrb = document.getElementById('nx-voice-main-orb');
        const sendBtn = document.getElementById('nx-voice-send-btn');
        const hfPill = document.getElementById('nx-voice-handsfree-pill');
        const moodBadge = document.getElementById('nx-voice-mood-badge');

        const runText = (txt, fromVoice = false) => {
          const clean = String(txt || '').trim();
          if (!clean) return;
          if (logEl) {
            logEl.insertAdjacentHTML('beforeend', `<div class="nx-voice-msg user">${FF.Utils?.escapeHtml?.(clean) || clean}</div>`);
          }
          const res = parseIntents(clean);
          if (moodBadge && res.buddyMood) moodBadge.textContent = `Mood: ${res.buddyMood}`;
          if (logEl) {
            logEl.insertAdjacentHTML('beforeend', `<div class="nx-voice-msg bot"><strong>${res.persona} • ${res.buddyMood}:</strong> ${FF.Utils?.escapeHtml?.(res.reply) || res.reply}</div>`);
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
