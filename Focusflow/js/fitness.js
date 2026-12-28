/**
 * Nexora Pro Workout Tracker (V9.1)
 * • Sculpted Grey-Muscle + Orange-Red Target Anatomical Models inside white circles (2-frame animated)
 * • 876-exercise free-exercise-db Search + IndexedDB cache (viewable in tap-to-inspect Form Modal)
 * • Live Workout Player, Auto Rest Timer, PR Vault, 1RM Calculator, Muscle Radar & 7-Day Split
 */
const NexoraFitness = (function () {
  const CATALOG_CDN = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json";
  const IMG_CDN_BASE = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
  const CATALOG_CACHE_KEY = "nexora_exdb_catalog_v1";

  let activeHorizon = "date";
  let activeSession = null;
  let workoutElapsedInterval = null;
  let restTimerInterval = null;
  let restRemaining = 0;
  let animInterval = null;
  let animFrameToggle = 0;
  let catalogPromise = null;
  let catalogCache = null;

  const CORE_LIBRARY = [
    { name: "Barbell Bench Press - Medium Grip", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 },
    { name: "Incline Dumbbell Press", muscle: "Chest", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Cable Crossover", muscle: "Chest", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Pushups", muscle: "Chest", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "One-Arm Dumbbell Row", muscle: "Back", sets: 3, reps: 10, weight: 24, restSec: 75 },
    { name: "Bent Over Two-Dumbbell Row", muscle: "Back", sets: 3, reps: 10, weight: 18, restSec: 75 },
    { name: "Barbell Deadlift", muscle: "Back", sets: 3, reps: 5, weight: 80, restSec: 120 },
    { name: "Pullups", muscle: "Back", sets: 4, reps: 8, weight: 0, restSec: 90 },
    { name: "Wide-Grip Lat Pulldown", muscle: "Back", sets: 4, reps: 10, weight: 45, restSec: 75 },
    { name: "Dumbbell Shoulder Press", muscle: "Shoulders", sets: 4, reps: 10, weight: 16, restSec: 75 },
    { name: "Side Lateral Raise", muscle: "Shoulders", sets: 4, reps: 15, weight: 8, restSec: 60 },
    { name: "Face Pull", muscle: "Shoulders", sets: 3, reps: 15, weight: 18, restSec: 60 },
    { name: "Dumbbell Bicep Curl", muscle: "Biceps", sets: 3, reps: 10, weight: 12, restSec: 60 },
    { name: "Hammer Curls", muscle: "Biceps", sets: 3, reps: 12, weight: 12, restSec: 60 },
    { name: "Seated Palm-Up Barbell Wrist Curl", muscle: "Forearms", sets: 3, reps: 15, weight: 10, restSec: 45 },
    { name: "Triceps Pushdown - Rope Attachment", muscle: "Triceps", sets: 3, reps: 12, weight: 20, restSec: 60 },
    { name: "Barbell Squat", muscle: "Legs", sets: 4, reps: 8, weight: 60, restSec: 120 },
    { name: "Romanian Deadlift", muscle: "Legs", sets: 3, reps: 10, weight: 50, restSec: 90 },
    { name: "Leg Press", muscle: "Legs", sets: 3, reps: 12, weight: 100, restSec: 90 },
    { name: "Flat Bench Lying Leg Raise", muscle: "Abs", sets: 3, reps: 15, weight: 0, restSec: 60 },
    { name: "Plank", muscle: "Abs", sets: 3, reps: 60, weight: 0, restSec: 45 },
    { name: "Crunches", muscle: "Abs", sets: 3, reps: 20, weight: 0, restSec: 45 }
  ];

  const ALIAS_MAP = {
    "db": "dumbbell", "bb": "barbell", "ohp": "shoulder press", "rdl": "romanian deadlift",
    "tri": "triceps", "tricep": "triceps", "bi": "bicep", "biceps": "bicep",
    "ab": "abdominal", "abs": "abdominals", "pushup": "pushups", "pullup": "pullups",
    "fly": "flyes", "flies": "flyes", "curl": "curl", "curls": "curl", "row": "row"
  };

  const MUSCLE_SYNONYMS = {
    "chest": ["chest", "pectorals"], "back": ["lats", "middle back", "lower back", "traps"],
    "shoulders": ["shoulders", "deltoids"], "biceps": ["biceps"], "triceps": ["triceps"],
    "forearms": ["forearms"], "arms": ["biceps", "triceps", "forearms"],
    "legs": ["quadriceps", "hamstrings", "glutes", "calves"], "abs": ["abdominals"], "cardio": ["quadriceps", "calves"]
  };

  function S() { return window.FF?.Storage; }
  function M() { return window.FF?.Media; }
  function U() { return window.FF?.Utils; }
  function esc(v) { return U()?.escapeHtml ? U().escapeHtml(v) : String(v ?? ""); }
  function todayKeyStr(d = new Date()) { return U()?.todayStr ? U().todayStr(d) : d.toISOString().slice(0, 10); }

  function normalizeTokens(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean)
      .flatMap((tok) => (ALIAS_MAP[tok] ? ALIAS_MAP[tok].split(" ") : [tok]));
  }

  function inferMuscleFromName(name) {
    const t = String(name || "").toLowerCase();
    if (/bench|chest|pec|fly|push.?up|dip|crossover/.test(t)) return "Chest";
    if (/row|deadlift|pull.?up|lat|chin|back/.test(t)) return "Back";
    if (/shoulder|delt|overhead|ohp|lateral|raise|face.?pull|arnold/.test(t)) return "Shoulders";
    if (/wrist|forearm/.test(t)) return "Forearms";
    if (/bicep|hammer|preacher|curl/.test(t) && !/leg|ham/.test(t)) return "Biceps";
    if (/tricep|skull|pushdown|extension|kickback/.test(t)) return "Triceps";
    if (/squat|leg|lunge|calf|quad|ham|rdl|glute|hip/.test(t)) return "Legs";
    if (/ab|crunch|plank|core|sit.?up|russian|leg raise/.test(t)) return "Abs";
    if (/run|walk|cycle|cardio|hiit|jump|skip/.test(t)) return "Cardio";
    return "Chest";
  }

  // Sculpted Anatomical Model Renderer (Shaded Silver-Grey Muscle + Coral-Orange Active Fibers + Black Gym Gear)
  function buildAnatomicalModel(name, muscle, frame = 0) {
    const t = String(name || "").toLowerCase();
    const m = (muscle || inferMuscleFromName(name)).toLowerCase();
    const uid = `nxm_${Math.random().toString(36).slice(2, 6)}`;
    const defs = `
      <defs>
        <linearGradient id="${uid}b" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E5E7EB"/><stop offset="55%" stop-color="#9CA3AF"/><stop offset="100%" stop-color="#4B5563"/>
        </linearGradient>
        <linearGradient id="${uid}s" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#D1D5DB"/><stop offset="100%" stop-color="#374151"/>
        </linearGradient>
        <linearGradient id="${uid}o" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FB923C"/><stop offset="50%" stop-color="#F05232"/><stop offset="100%" stop-color="#B91C1C"/>
        </linearGradient>
      </defs>`;
    const B = `url(#${uid}b)`, S2 = `url(#${uid}s)`, O = `url(#${uid}o)`, ST = "#1F2937", EQ = "#111827";
    let scene = "";

    if (/one.?arm.*row|single.*row/.test(t)) {
      const pull = frame === 0 ? 0 : -11;
      scene = `
        <path d="M16 74 L94 74 L94 81 L16 81 Z" fill="${EQ}"/><rect x="24" y="81" width="5" height="22" fill="#374151"/><rect x="82" y="81" width="5" height="22" fill="#374151"/>
        <path d="M35 32 Q55 30 74 42 L78 58 L64 62 L35 50 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <ellipse cx="32" cy="30" rx="7" ry="8" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M39 36 C50 32 62 36 68 46 C59 50 47 48 39 42 Z" fill="${O}" stroke="#7C2D12" stroke-width="0.7"/>
        <path d="M36 42 L30 74 L36 74 L42 46 Z" fill="${S2}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M68 58 L60 74 L67 74 L74 60 Z" fill="${B}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M74 52 L92 78 L88 103 L80 103 L83 78 L70 60 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M52 44 L56 ${76 + pull} L62 ${76 + pull} L58 46 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <circle cx="52" cy="${81 + pull}" r="6" fill="${EQ}"/><circle cx="65" cy="${81 + pull}" r="6" fill="${EQ}"/><rect x="52" y="${79 + pull}" width="13" height="4" fill="#6B7280"/>`;
    } else if (/row|bent.?over/.test(t)) {
      const pull = frame === 0 ? 0 : -11;
      scene = `
        <path d="M40 30 Q62 32 76 48 L72 64 L54 58 L38 42 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <ellipse cx="29" cy="31" rx="7.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M42 33 C54 32 65 39 70 49 C60 51 48 45 42 38 Z" fill="${O}" stroke="#7C2D12" stroke-width="0.7"/>
        <path d="M66 58 L54 80 L57 104 L48 104 L46 78 L58 55 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M72 60 L66 82 L68 104 L60 104 L59 80 L66 56 Z" fill="${S2}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M46 40 L58 ${72 + pull} L64 ${70 + pull} L52 40 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <circle cx="54" cy="${76 + pull}" r="6.5" fill="${EQ}"/><circle cx="68" cy="${76 + pull}" r="6.5" fill="${EQ}"/><rect x="54" y="${74 + pull}" width="14" height="4" fill="#6B7280"/>`;
    } else if (/wrist|forearm/.test(t) || m === "forearms") {
      const curl = frame === 0 ? 0 : -8;
      scene = `
        <rect x="26" y="72" width="44" height="7" rx="2" fill="${EQ}"/><rect x="33" y="79" width="5" height="24" fill="#374151"/><rect x="58" y="79" width="5" height="24" fill="#374151"/>
        <ellipse cx="56" cy="24" rx="7" ry="8" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M46 34 C56 32 64 36 62 56 L50 72 L40 70 L42 46 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M48 68 L74 66 L76 80 L68 104 L60 104 L66 78 L46 74 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M52 42 L60 63 L77 ${65 + curl} L76 ${71 + curl} L55 68 L48 46 Z" fill="${S2}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M58 63 L77 ${65 + curl} L76 ${71 + curl} L57 68 Z" fill="${O}" stroke="#7C2D12" stroke-width="0.6"/>
        <circle cx="79" cy="${68 + curl}" r="5.5" fill="${EQ}"/>`;
    } else if (/curl|bicep|hammer/.test(t) || m === "biceps") {
      const up = frame === 0 ? 0 : -22;
      scene = `
        <ellipse cx="60" cy="20" rx="6.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M47 30 L73 30 L70 60 L50 60 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M51 35 L59 35 L58 43 L52 43 Z M61 35 L69 35 L68 43 L62 43 Z" fill="${S2}" opacity="0.55"/>
        <rect x="51" y="57" width="18" height="10" rx="2" fill="#4B5563"/>
        <path d="M51 67 L49 88 L52 106 L58 106 L58 86 L59 67 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M69 67 L71 88 L68 106 L62 106 L62 86 L61 67 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M46 31 L41 50 L40 ${69 + up} L46 ${69 + up} L48 50 L50 34 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M74 31 L79 50 L80 ${69 + up} L74 ${69 + up} L72 50 L70 34 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <circle cx="43" cy="${72 + up}" r="5.5" fill="${EQ}"/><circle cx="77" cy="${72 + up}" r="5.5" fill="${EQ}"/>`;
    } else if (/tricep|pushdown/.test(t) || m === "triceps") {
      const ext = frame === 0 ? 0 : 14;
      scene = `
        <line x1="82" y1="12" x2="82" y2="${42 + ext}" stroke="#6B7280" stroke-width="2"/><rect x="74" y="${42 + ext}" width="16" height="4" rx="2" fill="${EQ}"/>
        <ellipse cx="48" cy="22" rx="6.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M40 32 L58 34 L56 64 L42 64 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M43 64 L41 106 L48 106 L50 64 Z M51 64 L54 106 L60 106 L56 64 Z" fill="${S2}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M55 34 L63 50 L77 ${45 + ext} L77 ${51 + ext} L59 54 L52 38 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>`;
    } else if (/leg raise|crunch|sit.?up/.test(t)) {
      const lift = frame === 0 ? 0 : -16;
      scene = `
        <path d="M16 86 L98 86" stroke="#D1D5DB" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="86" cy="74" rx="7" ry="6.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M52 72 L79 73 L79 84 L50 84 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M50 72 C58 70 67 70 72 73 L71 84 L49 84 Z" fill="${O}" stroke="#7C2D12" stroke-width="0.7"/>
        <path d="M50 73 L30 ${62 + lift} L18 ${72 + lift} L22 ${78 + lift} L33 ${69 + lift} L50 82 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M74 75 L88 68 L90 73 L76 80 Z" fill="${S2}" stroke="${ST}" stroke-width="0.7"/>`;
    } else if (/plank/.test(t) || m === "abs") {
      const dip = frame === 0 ? 0 : -5;
      scene = `
        <ellipse cx="86" cy="${62 + dip}" rx="7" ry="6.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M40 ${64 + dip} L79 ${60 + dip} L78 ${72 + dip} L39 ${74 + dip} Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M46 ${65 + dip} L68 ${64 + dip} L67 ${73 + dip} L45 ${74 + dip} Z" fill="${O}" stroke="#7C2D12" stroke-width="0.7"/>
        <path d="M75 ${67 + dip} L79 82 L89 82 L89 86 L74 86 L70 ${71 + dip} Z" fill="${S2}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M40 ${66 + dip} L18 82 L20 86 L42 ${74 + dip} Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>`;
    } else if (/bench|press|pushup|fly|crossover/.test(t) && !/shoulder|leg/.test(t)) {
      const barY = frame === 0 ? 52 : 30;
      scene = `
        <rect x="20" y="72" width="76" height="7" rx="2" fill="${EQ}"/><rect x="30" y="79" width="5" height="22" fill="#374151"/><rect x="80" y="79" width="5" height="22" fill="#374151"/>
        <ellipse cx="32" cy="64" rx="7" ry="6.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M39 61 L74 62 L74 72 L39 72 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M44 60 C52 57 60 58 63 63 L62 70 L44 70 Z" fill="${O}" stroke="#7C2D12" stroke-width="0.7"/>
        <path d="M74 63 L92 67 L94 98 L87 98 L85 73 L72 71 Z" fill="${B}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M51 62 L51 ${barY} L57 ${barY} L57 62 Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <line x1="30" y1="${barY}" x2="78" y2="${barY}" stroke="#4B5563" stroke-width="3.5"/><circle cx="30" cy="${barY}" r="6.5" fill="${EQ}"/><circle cx="78" cy="${barY}" r="6.5" fill="${EQ}"/>`;
    } else if (/shoulder|lateral|raise|face/.test(t) || m === "shoulders") {
      const armY = frame === 0 ? 54 : 26, armX = frame === 0 ? 30 : 20;
      scene = `
        <ellipse cx="60" cy="20" rx="6.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M47 30 L73 30 L70 60 L50 60 Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <circle cx="47" cy="34" r="6" fill="${O}"/><circle cx="73" cy="34" r="6" fill="${O}"/>
        <path d="M51 60 L49 106 L57 106 L59 60 Z M61 60 L63 106 L71 106 L69 60 Z" fill="${S2}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M45 34 L${armX} ${armY} L${armX + 5} ${armY + 4} L48 39 Z" fill="${B}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M75 34 L${120 - armX} ${armY} L${115 - armX} ${armY + 4} L72 39 Z" fill="${B}" stroke="${ST}" stroke-width="0.8"/>
        <circle cx="${armX}" cy="${armY}" r="5.5" fill="${EQ}"/><circle cx="${120 - armX}" cy="${armY}" r="5.5" fill="${EQ}"/>`;
    } else if (/pullup|lat/.test(t)) {
      const pull = frame === 0 ? 0 : -14;
      scene = `
        <line x1="20" y1="16" x2="100" y2="16" stroke="${EQ}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="60" cy="${36 + pull}" rx="6.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <path d="M46 ${45 + pull} L74 ${45 + pull} L70 ${74 + pull} L50 ${74 + pull} Z" fill="${O}" stroke="${ST}" stroke-width="0.9"/>
        <path d="M47 ${46 + pull} L32 18 L37 18 L51 ${46 + pull} Z M73 ${46 + pull} L88 18 L83 18 L69 ${46 + pull} Z" fill="${B}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M51 ${74 + pull} L49 ${106 + pull} L57 ${106 + pull} L59 ${74 + pull} Z M61 ${74 + pull} L63 ${106 + pull} L71 ${106 + pull} L69 ${74 + pull} Z" fill="${S2}" stroke="${ST}" stroke-width="0.8"/>`;
    } else {
      // Squat / Deadlift / Leg Press / Legs
      const dip = frame === 0 ? 0 : 15;
      scene = `
        <ellipse cx="60" cy="${22 + dip}" rx="6.5" ry="7.5" fill="${S2}" stroke="${ST}" stroke-width="1"/>
        <line x1="22" y1="${34 + dip}" x2="98" y2="${34 + dip}" stroke="#4B5563" stroke-width="3.5"/>
        <circle cx="22" cy="${34 + dip}" r="7.5" fill="${EQ}"/><circle cx="98" cy="${34 + dip}" r="7.5" fill="${EQ}"/>
        <path d="M48 ${32 + dip} L72 ${32 + dip} L68 ${62 + dip} L52 ${62 + dip} Z" fill="${B}" stroke="${ST}" stroke-width="1"/>
        <path d="M50 ${62 + dip} L42 ${84 + dip / 2} L47 106 L55 106 L52 ${84 + dip / 2} L58 ${62 + dip} Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>
        <path d="M70 ${62 + dip} L78 ${84 + dip / 2} L73 106 L65 106 L68 ${84 + dip / 2} L62 ${62 + dip} Z" fill="${O}" stroke="${ST}" stroke-width="0.8"/>`;
    }

    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${defs}<circle cx="60" cy="60" r="58" fill="#FFFFFF"/>${scene}</svg>`;
  }

  async function loadCatalog() {
    if (catalogCache) return catalogCache;
    if (catalogPromise) return catalogPromise;
    catalogPromise = (async () => {
      try {
        const cached = await M()?.getImage?.(CATALOG_CACHE_KEY);
        if (cached) { const parsed = JSON.parse(cached); if (Array.isArray(parsed) && parsed.length > 100) { catalogCache = parsed; return catalogCache; } }
      } catch (_) {}
      try {
        const res = await fetch(CATALOG_CDN);
        if (!res.ok) throw new Error("CDN failed");
        const data = await res.json();
        const slim = data.filter((e) => e && e.name && Array.isArray(e.images) && e.images.length > 0)
          .map((e) => ({ id: e.id, name: e.name, pm: e.primaryMuscles || [], eq: e.equipment || "", imgs: e.images.slice(0, 2) }));
        catalogCache = slim;
        await M()?.saveImage?.(CATALOG_CACHE_KEY, JSON.stringify(slim));
        return slim;
      } catch (_) { return []; }
    })();
    return catalogPromise;
  }

  function findBestExerciseMatch(queryName, muscleHint, catalog) {
    if (!catalog || !catalog.length || !queryName) return null;
    const qClean = String(queryName).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const qTokens = Array.from(new Set(normalizeTokens(queryName)));
    if (!qTokens.length) return null;
    const eqWords = ["barbell", "dumbbell", "cable", "machine", "kettlebell", "band", "smith"];
    const qEq = qTokens.filter((t) => eqWords.includes(t));
    const expectedMuscles = MUSCLE_SYNONYMS[String(muscleHint || "").toLowerCase()] || [];
    let best = null, bestScore = 0;

    for (const item of catalog) {
      const iClean = item.name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
      if (iClean === qClean) return item;
      const iSet = new Set(normalizeTokens(item.name));
      let overlap = 0;
      for (const t of qTokens) if (iSet.has(t)) overlap++;
      if (overlap === 0) continue;
      let score = (overlap / qTokens.length) * 65 + (overlap / iSet.size) * 25;
      if (qEq.length) score += qEq.some((eq) => iSet.has(eq) || item.eq.toLowerCase().includes(eq)) ? 12 : -40;
      if (expectedMuscles.length && item.pm.length) score += item.pm.some((m) => expectedMuscles.includes(m.toLowerCase())) ? 12 : -22;
      if (score > bestScore) { bestScore = score; best = item; }
    }
    return bestScore >= 58 ? best : null;
  }

  function startFrameLoop() {
    if (animInterval) clearInterval(animInterval);
    animInterval = setInterval(() => {
      if (document.hidden) return;
      animFrameToggle = animFrameToggle === 0 ? 1 : 0;
      document.querySelectorAll(".ex-thumb-circle[data-svg-anim], #nx-modal-ex-anim").forEach((box) => {
        const f0 = box.querySelector(".ex-m-f0"), f1 = box.querySelector(".ex-m-f1");
        if (f0 && f1) { f0.style.display = animFrameToggle === 0 ? "block" : "none"; f1.style.display = animFrameToggle === 1 ? "block" : "none"; }
      });
      document.querySelectorAll("img[data-f0][data-f1]").forEach((img) => {
        const next = animFrameToggle === 0 ? img.dataset.f0 : img.dataset.f1;
        if (next && img.getAttribute("src") !== next) img.setAttribute("src", next);
      });
    }, 800);
  }

  async function hydrateExerciseMedia() {
    startFrameLoop();
    const nodes = document.querySelectorAll(".ex-thumb-circle[data-ex-name]");
    if (!nodes.length) return;

    for (const node of nodes) {
      node.onclick = (e) => { e.stopPropagation(); openFormPreviewModal(node.dataset.exName, node.dataset.exMuscle); };
      const customKey = node.dataset.exCustom;
      if (customKey) {
        const customUrl = await M()?.getImage?.(customKey);
        if (customUrl) { node.removeAttribute("data-svg-anim"); node.innerHTML = `<img src="${customUrl}" alt="${esc(node.dataset.exName)}" />`; }
      }
    }
  }

  async function openFormPreviewModal(name, muscle) {
    const m = muscle || inferMuscleFromName(name);
    const catalog = await loadCatalog();
    const match = findBestExerciseMatch(name, m, catalog);
    const realImgs = match?.imgs?.length ? match.imgs.map((x) => IMG_CDN_BASE + x) : null;
    let mode = "model";

    U()?.openModal({
      title: name,
      bodyHtml: `
        <div style="display:flex;flex-direction:column;align-items:center;gap:0.85rem;text-align:center;">
          ${realImgs ? `<div class="segmented-pill-row" style="max-width:240px;"><button type="button" class="segmented-pill-item active" data-fm="model">3D Muscle Model</button><button type="button" class="segmented-pill-item" data-fm="photo">Gym Photo</button></div>` : ''}
          <div id="nx-modal-ex-anim" style="width:200px;height:200px;border-radius:50%;background:#FFF;padding:6px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.45);">
            <div class="ex-m-f0" style="width:100%;height:100%;">${buildAnatomicalModel(name, m, 0)}</div>
            <div class="ex-m-f1" style="width:100%;height:100%;display:none;">${buildAnatomicalModel(name, m, 1)}</div>
          </div>
          <span class="workout-tag-pill">Target: ${esc(m)}</span>
          <p style="margin:0;font-size:0.82rem;color:var(--ink-soft);">Keep orange-highlighted muscles engaged through full range of motion with a 2s controlled lower.</p>
        </div>
      `,
      onOpen: (b) => {
        b.querySelectorAll("[data-fm]").forEach((btn) => btn.onclick = () => {
          mode = btn.dataset.fm;
          b.querySelectorAll("[data-fm]").forEach((x) => x.classList.toggle("active", x.dataset.fm === mode));
          const box = b.querySelector("#nx-modal-ex-anim");
          if (mode === "photo" && realImgs) {
            box.innerHTML = `<img src="${realImgs[0]}" data-f0="${realImgs[0]}" data-f1="${realImgs[1] || realImgs[0]}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`;
          } else {
            box.innerHTML = `<div class="ex-m-f0" style="width:100%;height:100%;">${buildAnatomicalModel(name, m, 0)}</div><div class="ex-m-f1" style="width:100%;height:100%;display:none;">${buildAnatomicalModel(name, m, 1)}</div>`;
          }
        });
      }
    });
  }

  function thumbHtml(ex) {
    const m = ex.muscle || inferMuscleFromName(ex.name);
    return `<div class="ex-thumb-circle" data-svg-anim="1" data-ex-name="${esc(ex.name)}" data-ex-muscle="${esc(m)}" ${ex.customImgKey ? `data-ex-custom="${esc(ex.customImgKey)}"` : ""} title="Tap for ${esc(ex.name)} form preview"><div class="ex-m-f0" style="width:100%;height:100%;">${buildAnatomicalModel(ex.name, m, 0)}</div><div class="ex-m-f1" style="width:100%;height:100%;display:none;">${buildAnatomicalModel(ex.name, m, 1)}</div></div>`;
  }

  function getFitnessState() { return S().getState().fitness; }
  function getLogs() { return getFitnessState().logs || {}; }
  function getStreak() { return getFitnessState().streak || 0; }
  function isRestDay(date = new Date()) { return (getFitnessState().restDaysPerWeek || [0]).includes(date.getDay()); }
  function calcEst1RM(w, r) { const wn = Number(w) || 0, rn = Number(r) || 0; return (wn <= 0 || rn <= 0) ? 0 : (rn === 1 ? wn : Math.round(wn * (1 + rn / 30))); }
  function calcTotalVolume(exercises) {
    return (exercises || []).reduce((sum, ex) => sum + (ex.sets || []).reduce((s2, set) => {
      if (!set.done) return s2;
      const w = Number(set.weight) || 0, r = Number(set.reps) || 0;
      return s2 + (w > 0 ? w * r : r * 10);
    }, 0), 0);
  }

  function finishWorkoutLog(planId, planName, exercises = null, type = "workout") {
    const today = todayKeyStr(); let earnedFreeze = false, prsBroken = 0;
    S().updateState((st) => {
      const f = st.fitness; f.logs = f.logs || {}; f.prRecords = f.prRecords || {};
      const already = Boolean(f.logs[today]), volume = exercises ? calcTotalVolume(exercises) : 0;
      if (exercises) exercises.forEach((ex) => (ex.sets || []).forEach((set) => {
        if (!set.done) return;
        const w = Number(set.weight) || 0, prev = Number(f.prRecords[ex.name] || 0);
        if (w > prev && w > 0) { f.prRecords[ex.name] = w; prsBroken++; }
      }));
      f.logs[today] = { planId, planName: planName || "Training Session", type, volume, exercises: exercises || [], completedAt: Date.now() };
      if (!already) { f.streak = (f.streak || 0) + 1; if (f.streak % 7 === 0) { f.freezeTokens = (f.freezeTokens || 0) + 1; earnedFreeze = true; } }
    });
    U()?.haptic?.(16); U()?.playTone?.("chime");
    U()?.showToast?.(prsBroken > 0 ? `🏆 ${prsBroken} New PR${prsBroken > 1 ? "s" : ""} locked!` : earnedFreeze ? "Workout complete! +1 Streak Freeze earned" : "Workout saved!");
    window.dispatchEvent(new CustomEvent("nexora:data-updated")); render();
  }

  function useStreakFreeze() {
    const today = todayKeyStr();
    if ((getFitnessState().freezeTokens || 0) <= 0) { U()?.showToast?.("No Freeze tokens left"); return; }
    S().updateState((st) => { st.fitness.freezeTokens = Math.max(0, (st.fitness.freezeTokens || 0) - 1); st.fitness.logs[today] = { planId: "freeze", planName: "Streak Freeze", type: "freeze", volume: 0, completedAt: Date.now() }; });
    U()?.showToast?.("Streak Freeze applied"); window.dispatchEvent(new CustomEvent("nexora:data-updated")); render();
  }

  function startPlanWorkout(planId) {
    const f = getFitnessState(), plan = (f.plans || []).find((p) => p.id === planId); if (!plan) return;
    const prs = f.prRecords || {};
    activeSession = {
      planId: plan.id, planName: plan.name, startedAt: Date.now(),
      exercises: (plan.exercises || []).map((ex) => ({
        name: ex.name, muscle: ex.muscle || inferMuscleFromName(ex.name),
        customImgKey: ex.customImgKey || "", restSec: Number(ex.restSec) || 75, prevPr: Number(prs[ex.name] || 0),
        sets: Array.from({ length: Math.max(1, Number(ex.sets) || 3) }, () => ({ weight: Number(ex.weight) || 0, reps: Number(ex.reps) || 10, done: false }))
      }))
    };
    if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
    workoutElapsedInterval = setInterval(() => {
      const el = document.getElementById("wf-live-clock"); if (!el || !activeSession) return;
      const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
      el.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    }, 1000);
    render();
  }

  function triggerRestTimer(seconds) {
    if (restTimerInterval) clearInterval(restTimerInterval);
    restRemaining = Math.max(10, Number(seconds) || 75);
    const upd = () => {
      const bar = document.getElementById("wf-rest-banner"), txt = document.getElementById("wf-rest-clock");
      if (!bar || !txt) return;
      bar.classList.toggle("hidden", restRemaining <= 0);
      txt.textContent = `${restRemaining}s`;
    };
    upd();
    restTimerInterval = setInterval(() => {
      restRemaining--; upd();
      if (restRemaining <= 0) { clearInterval(restTimerInterval); restTimerInterval = null; U()?.haptic?.(30); U()?.playTone?.("chime"); U()?.showToast?.("Rest complete!"); }
    }, 1000);
  }

  function render() {
    const container = document.getElementById("view-fitness"); if (!container) return;
    if (activeSession) { renderActivePlayer(container); return; }
    const f = getFitnessState(), plans = f.plans || [], logs = f.logs || {}, todayLog = logs[todayKeyStr()], doneToday = Boolean(todayLog), restToday = isRestDay();
    container.innerHTML = `
      <div class="home-section-header">
        <div class="section-title-row"><h2 class="home-section-title">Fitness</h2><div class="section-theme-stripe"></div></div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-fit-tools">1RM & Wt</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-workout">+ New Split</button>
        </div>
      </div>
      <div class="accountability-card glass-card">
        <div style="flex:1;min-width:190px;">
          <div class="accountability-badge">⚡ ${f.streak || 0} DAY STREAK • 🛡️ ${f.freezeTokens || 0} FREEZE</div>
          <h4 style="margin:0.15rem 0;font-family:var(--font-display);font-size:1.3rem;">${doneToday ? `${esc(todayLog.planName)} Done` : restToday ? "Protected Rest Day" : "Ready to Train"}</h4>
          <p style="margin:0;font-size:0.8rem;color:var(--ink-soft);">${doneToday ? `Volume: ${(todayLog.volume || 0).toLocaleString()} kg logged.` : "Tap any anatomical figure for large animated form & target muscle guide."}</p>
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          ${!doneToday ? `<button type="button" class="btn btn-primary btn-sm" id="btn-log-recovery">Recovery</button><button type="button" class="btn btn-ghost btn-sm" id="btn-use-freeze">Freeze</button>` : `<span class="workout-tag-pill">✓ Secured</span>`}
        </div>
      </div>
      <div class="horizon-control">
        <button type="button" class="horizon-btn ${activeHorizon === "date" ? "active" : ""}" data-horizon="date">Routines</button>
        <button type="button" class="horizon-btn ${activeHorizon === "weeks" ? "active" : ""}" data-horizon="weeks">7-Day Split</button>
        <button type="button" class="horizon-btn ${activeHorizon === "months" ? "active" : ""}" data-horizon="months">PRs & Radar</button>
      </div>
      <div id="fitness-horizon-slot">${renderHorizon(activeHorizon, plans, logs, f.prRecords || {})}</div>
    `;
    bindEvents(); hydrateExerciseMedia();
  }

  function renderActivePlayer(container) {
    const doneSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.done).length, 0);
    const totalSets = activeSession.exercises.reduce((a, ex) => a + ex.sets.length, 0);
    const volume = calcTotalVolume(activeSession.exercises);
    const secs = Math.floor((Date.now() - activeSession.startedAt) / 1000);
    const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

    container.innerHTML = `
      <div class="home-section-header">
        <div>
          <h2 class="home-section-title" style="font-size:1.45rem;">${esc(activeSession.planName)}</h2>
          <div class="header-date tabular-nums">LIVE <span id="wf-live-clock">${clock}</span> • ${doneSets}/${totalSets} SETS • ${volume.toLocaleString()} KG</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="wf-cancel-session">Discard</button>
          <button type="button" class="btn btn-primary btn-sm" id="wf-finish-session">Finish</button>
        </div>
      </div>
      <div id="wf-rest-banner" class="glass-card ${restRemaining > 0 ? "" : "hidden"}" style="padding:0.85rem 1rem;">
        <div class="flex-between">
          <div><div class="widget-label-badge">Rest Timer</div><div id="wf-rest-clock" class="tabular-nums" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--accent-primary);">${restRemaining}s</div></div>
          <div style="display:flex;gap:0.4rem;"><button type="button" class="btn btn-ghost btn-sm" id="wf-rest-plus">+15s</button><button type="button" class="btn btn-primary btn-sm" id="wf-rest-skip">Skip</button></div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        ${activeSession.exercises.map((ex, eI) => `
          <div class="glass-card" style="padding:1rem;display:flex;flex-direction:column;gap:0.55rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${thumbHtml(ex)}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:0.96rem;">${esc(ex.name)}</div>
                <div style="font-size:0.72rem;color:var(--taupe);">${esc(ex.muscle)} • Rest ${ex.restSec}s${ex.prevPr ? ` • PR ${ex.prevPr}kg` : ""}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-add-set="${eI}">+ Set</button>
            </div>
            <div style="display:grid;grid-template-columns:32px 1fr 1fr 38px;gap:0.4rem;font-size:0.64rem;color:var(--taupe);font-weight:700;padding:0 0.45rem;"><span>SET</span><span>KG</span><span>REPS</span><span>OK</span></div>
            ${ex.sets.map((s, sI) => `
              <div class="set-row ${s.done ? "done" : ""}">
                <span class="tabular-nums" style="font-weight:800;font-size:0.8rem;text-align:center;">${sI + 1}</span>
                <input type="number" class="input-field tabular-nums" style="padding:0.38rem 0.5rem;font-size:0.84rem;" data-sw="${eI},${sI}" value="${s.weight}" min="0" step="0.5"/>
                <input type="number" class="input-field tabular-nums" style="padding:0.38rem 0.5rem;font-size:0.84rem;" data-sr="${eI},${sI}" value="${s.reps}" min="1"/>
                <button type="button" class="tt-check-circle ${s.done ? "checked" : ""}" data-sd="${eI},${sI}" style="margin:auto;"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></button>
              </div>
            `).join("")}
          </div>
        `).join("")}
      </div>
    `;
    hydrateExerciseMedia();
    document.getElementById("wf-cancel-session").onclick = () => { activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0; render(); };
    document.getElementById("wf-finish-session").onclick = () => { const p = activeSession; activeSession = null; clearInterval(workoutElapsedInterval); clearInterval(restTimerInterval); restRemaining = 0; finishWorkoutLog(p.planId, p.planName, p.exercises, "workout"); };
    document.getElementById("wf-rest-plus").onclick = () => { restRemaining += 15; const t = document.getElementById("wf-rest-clock"); if (t) t.textContent = `${restRemaining}s`; };
    document.getElementById("wf-rest-skip").onclick = () => { clearInterval(restTimerInterval); restRemaining = 0; document.getElementById("wf-rest-banner")?.classList.add("hidden"); };
    document.querySelectorAll("[data-add-set]").forEach((b) => b.onclick = () => { const ex = activeSession.exercises[Number(b.dataset.addSet)]; const last = ex.sets[ex.sets.length - 1] || { weight: 20, reps: 10 }; ex.sets.push({ weight: last.weight, reps: last.reps, done: false }); render(); });
    document.querySelectorAll("[data-sw]").forEach((inp) => inp.onchange = () => { const [eI, sI] = inp.dataset.sw.split(",").map(Number); activeSession.exercises[eI].sets[sI].weight = Number(inp.value) || 0; });
    document.querySelectorAll("[data-sr]").forEach((inp) => inp.onchange = () => { const [eI, sI] = inp.dataset.sr.split(",").map(Number); activeSession.exercises[eI].sets[sI].reps = Number(inp.value) || 1; });
    document.querySelectorAll("[data-sd]").forEach((b) => b.onclick = () => {
      const [eI, sI] = b.dataset.sd.split(",").map(Number), ex = activeSession.exercises[eI], set = ex.sets[sI];
      set.done = !set.done; U()?.haptic?.(10);
      if (set.done) { if (ex.prevPr > 0 && Number(set.weight) > ex.prevPr) U()?.showToast?.(`🏆 New PR: ${ex.name} ${set.weight}kg!`); triggerRestTimer(ex.restSec); }
      render();
    });
  }

  function renderRadar(plans, logs) {
    const c = { Chest: 1, Back: 1, Shoulders: 1, Legs: 1, Arms: 1, Abs: 1 };
    const bucket = (m) => (m === "Biceps" || m === "Triceps" || m === "Forearms") ? "Arms" : c[m] !== undefined ? m : "Abs";
    plans.forEach((p) => (p.exercises || []).forEach((e) => { c[bucket(e.muscle || inferMuscleFromName(e.name))] += Number(e.sets) || 3; }));
    Object.values(logs).forEach((l) => (l.exercises || []).forEach((e) => { c[bucket(e.muscle || inferMuscleFromName(e.name))] += (e.sets || []).filter((s) => s.done).length; }));
    const keys = Object.keys(c), max = Math.max(...Object.values(c), 8);
    const pts = keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2, r = 16 + (c[k] / max) * 58; return `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    return `<svg viewBox="0 0 200 200" style="width:180px;height:180px;display:block;margin:0 auto;"><circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.12)"/><circle cx="100" cy="100" r="46" fill="none" stroke="rgba(255,255,255,0.08)"/><polygon points="${pts}" fill="rgba(var(--primary-rgb),0.26)" stroke="var(--accent-primary)" stroke-width="2"/>${keys.map((k, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return `<text x="${100 + 88 * Math.cos(a)}" y="${100 + 88 * Math.sin(a)}" text-anchor="middle" dominant-baseline="middle" fill="var(--taupe)" font-size="9" font-weight="700">${k}</text>`; }).join("")}</svg>`;
  }

  function renderHorizon(horizon, plans, logs, prs) {
    const todayKey = todayKeyStr();
    if (horizon === "date") {
      if (!plans.length) return `<div class="glass-card" style="padding:1.8rem;text-align:center;color:var(--taupe);">Tap "+ New Split" to create a routine.</div>`;
      return plans.map((p) => {
        const doneThis = logs[todayKey]?.planId === p.id;
        return `
          <div class="glass-card" style="padding:1rem;margin-bottom:0.8rem;">
            <div class="flex-between" style="margin-bottom:0.65rem;flex-wrap:wrap;">
              <div><div style="font-weight:700;font-size:1.02rem;">${esc(p.name)}</div><div style="display:flex;gap:0.4rem;margin-top:0.2rem;"><span class="workout-tag-pill">${esc(p.focus || "Strength")}</span><span style="font-size:0.72rem;color:var(--taupe);">⏱ ${esc(p.duration || "45m")}</span></div></div>
              <div style="display:flex;gap:0.35rem;"><button type="button" class="btn btn-primary btn-sm" data-start-plan="${esc(p.id)}">${doneThis ? "Again" : "Start"}</button><button type="button" class="icon-btn" data-edit-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.edit || "✎"}</button><button type="button" class="icon-btn" data-del-plan="${esc(p.id)}" style="min-width:34px;height:34px;">${window.FF?.Icons?.trash || "×"}</button></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:0.5rem;">
              ${(p.exercises || []).map((ex) => `<div style="display:flex;align-items:center;gap:0.75rem;padding:0.45rem 0.55rem;border-radius:var(--radius-sm);background:var(--surface-sub);border:1px solid var(--surface-border);">${thumbHtml(ex)}<div style="min-width:0;flex:1;"><div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ex.name)}</div><div style="font-size:0.74rem;color:var(--taupe);">${ex.sets}×${ex.reps}${ex.weight ? ` • ${ex.weight} kg` : ""} • ${esc(ex.muscle || inferMuscleFromName(ex.name))}</div></div></div>`).join("")}
            </div>
          </div>`;
      }).join("");
    }
    if (horizon === "weeks") {
      const now = new Date(); let done = 0;
      const cells = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i)), key = todayKeyStr(d), log = logs[key], rest = isRestDay(d);
        if (log) done++;
        return `<div class="fitness-day-cell" style="border-color:${log ? "var(--accent-secondary)" : "var(--surface-border)"};"><span style="font-size:0.7rem;color:var(--taupe);font-weight:700;">${d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}</span><span style="font-size:0.58rem;padding:0.16rem 0.25rem;border-radius:999px;margin-top:0.32rem;font-weight:800;background:${log ? "rgba(var(--secondary-rgb),0.25)" : "rgba(255,255,255,0.06)"};color:${log ? "var(--accent-tertiary)" : "var(--ink-muted)"};">${log ? (log.type === "freeze" ? "FRZ" : "OK") : rest ? "RST" : "—"}</span></div>`;
      }).join("");
      return `<div class="fitness-week-grid">${cells}</div><div class="glass-card" style="padding:1rem;"><strong>Weekly Adherence: ${done}/7 days</strong></div>`;
    }
    const prList = Object.entries(prs);
    return `<div class="glass-card" style="padding:1.1rem;margin-bottom:0.8rem;"><div class="widget-label-badge">Muscle Balance Radar</div>${renderRadar(plans, logs)}</div><div class="glass-card" style="padding:1.1rem;"><div class="widget-label-badge" style="margin-bottom:0.45rem;">PR Vault & 1RM</div>${prList.length ? prList.map(([n, w]) => `<div class="flex-between" style="padding:0.4rem 0;border-bottom:1px solid var(--surface-border);"><strong>${esc(n)}</strong><span class="pr-badge tabular-nums">🏆 ${w}kg (1RM ~${calcEst1RM(w, 5)}kg)</span></div>`).join("") : `<div style="font-size:0.8rem;color:var(--taupe);">Complete sets in Live Player to log PRs.</div>`}</div>`;
  }

  function openToolsModal() {
    const bw = getFitnessState().bodyWeights || [];
    U()?.openModal({
      title: "1RM Calculator & Weight",
      bodyHtml: `<div class="glass-subcard"><div class="grid-2"><input id="rw" type="number" class="input-field" value="60" placeholder="Kg"/><input id="rr" type="number" class="input-field" value="8" placeholder="Reps"/></div><div id="ro" style="font-weight:800;color:var(--accent-primary);margin-top:0.5rem;">Est. 1RM: ${calcEst1RM(60, 8)} kg</div></div><form id="bwf" class="glass-subcard" style="display:flex;gap:0.45rem;"><input id="bwi" type="number" step="0.1" class="input-field" placeholder="Body weight kg" required/><button class="btn btn-primary btn-sm">Log</button></form><div style="font-size:0.78rem;color:var(--taupe);">${bw.length ? `Latest: ${bw[0].weight} kg (${bw[0].date})` : "No logs yet"}</div>`,
      onOpen: (b) => {
        const w = b.querySelector("#rw"), r = b.querySelector("#rr"), o = b.querySelector("#ro");
        const u = () => { o.textContent = `Est. 1RM: ${calcEst1RM(w.value, r.value)} kg`; };
        w.oninput = u; r.oninput = u;
        b.querySelector("#bwf").onsubmit = (e) => { e.preventDefault(); const v = Number(b.querySelector("#bwi").value); if (v) { S().updateState((st) => { st.fitness.bodyWeights = st.fitness.bodyWeights || []; st.fitness.bodyWeights.unshift({ date: todayKeyStr(), weight: v }); }); U()?.showToast?.(`Logged ${v} kg`); openToolsModal(); } };
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll(".horizon-btn").forEach((b) => b.onclick = () => { activeHorizon = b.dataset.horizon; render(); });
    document.getElementById("btn-log-recovery")?.addEventListener("click", () => finishWorkoutLog("recovery", "Active Recovery", null, "recovery"));
    document.getElementById("btn-use-freeze")?.addEventListener("click", useStreakFreeze);
    document.getElementById("btn-fit-tools")?.addEventListener("click", openToolsModal);
    document.getElementById("btn-add-workout")?.addEventListener("click", () => openNewWorkoutModal());
    document.querySelectorAll("[data-start-plan]").forEach((b) => b.onclick = () => startPlanWorkout(b.dataset.startPlan));
    document.querySelectorAll("[data-edit-plan]").forEach((b) => b.onclick = () => openNewWorkoutModal(b.dataset.editPlan));
    document.querySelectorAll("[data-del-plan]").forEach((b) => b.onclick = () => { S().updateState((st) => { st.fitness.plans = st.fitness.plans.filter((p) => p.id !== b.dataset.delPlan); }); render(); });
  }

  async function openNewWorkoutModal(planId = null) {
    const existing = planId ? getFitnessState().plans.find((p) => p.id === planId) : null;
    let draft = existing ? existing.exercises.map((e) => ({ ...e })) : [], q = "", customImg = "";
    const catalog = await loadCatalog();
    U()?.openModal({
      title: existing ? "Edit Split" : "Create Workout Split",
      bodyHtml: `
        <form id="fpw" style="display:flex;flex-direction:column;gap:0.8rem;">
          <input id="wn" class="input-field" value="${esc(existing?.name || "")}" placeholder="Split Name *" required/>
          <div class="grid-2"><input id="wf" class="input-field" value="${esc(existing?.focus || "")}" placeholder="Focus"/><input id="wt" class="input-field" value="${esc(existing?.duration || "50m")}" placeholder="Duration"/></div>
          <div id="wdr" style="display:flex;flex-direction:column;gap:0.4rem;"></div>
          <div class="glass-subcard" style="display:flex;flex-direction:column;gap:0.5rem;">
            <div class="widget-label-badge">Search 876 Exercises or Type Any Custom</div>
            <input id="wsq" class="input-field" placeholder="Search Bench, Row, Squat, Cable Curl..."/>
            <div id="wsl" style="display:flex;flex-direction:column;gap:0.35rem;max-height:155px;overflow-y:auto;"></div>
            <div class="grid-3"><input id="cs" type="number" class="input-field" value="3" placeholder="Sets"/><input id="cr" type="number" class="input-field" value="10" placeholder="Reps"/><input id="cw" type="number" class="input-field" value="20" placeholder="Kg"/></div>
            <input id="cimg" type="file" class="input-field" accept="image/*"/>
            <button type="button" id="cadd" class="btn btn-ghost btn-sm">+ Add Typed Custom Exercise</button>
          </div>
          <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Save Split"}</button>
        </form>
      `,
      onOpen: (b) => {
        const drEl = b.querySelector("#wdr"), slEl = b.querySelector("#wsl");
        const drawDraft = () => {
          drEl.innerHTML = draft.map((e, i) => `<div class="catalog-widget-card" style="padding:0.45rem 0.65rem;"><span style="font-size:0.84rem;font-weight:700;">${esc(e.name)} <small style="color:var(--taupe);">${e.sets}×${e.reps} ${e.weight}kg</small></span><button type="button" class="btn btn-danger btn-sm" data-rm="${i}">×</button></div>`).join("");
          drEl.querySelectorAll("[data-rm]").forEach((x) => x.onclick = () => { draft.splice(Number(x.dataset.rm), 1); drawDraft(); });
        };
        const drawSearch = () => {
          const ql = q.trim().toLowerCase(), pool = catalog.length ? catalog : CORE_LIBRARY;
          const hits = pool.filter((e) => !ql || e.name.toLowerCase().includes(ql)).slice(0, 15);
          slEl.innerHTML = hits.map((e) => `<button type="button" class="ff-select-opt" data-pk="${esc(e.name)}" style="padding:0.48rem 0.7rem;font-size:0.8rem;"><span>${esc(e.name)}</span><span style="color:var(--accent-primary);">+ Add</span></button>`).join("") || `<div style="font-size:0.78rem;color:var(--taupe);">No exact match — tap "+ Add Typed Custom Exercise".</div>`;
          slEl.querySelectorAll("[data-pk]").forEach((x) => x.onclick = () => {
            const nm = x.dataset.pk;
            draft.push({ id: U().uid("ex"), name: nm, muscle: inferMuscleFromName(nm), sets: Number(b.querySelector("#cs").value) || 3, reps: Number(b.querySelector("#cr").value) || 10, weight: Number(b.querySelector("#cw").value) || 0, restSec: 75 });
            drawDraft();
          });
        };
        b.querySelector("#cimg").onchange = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { customImg = r.result; }; r.readAsDataURL(f); };
        b.querySelector("#cadd").onclick = async () => {
          const nm = b.querySelector("#wsq").value.trim(); if (!nm) return;
          const id = U().uid("ex"); let customImgKey = "";
          if (customImg) { customImgKey = `ex_${id}`; await M()?.saveImage?.(customImgKey, customImg); customImg = ""; }
          draft.push({ id, name: nm, muscle: inferMuscleFromName(nm), customImgKey, sets: Number(b.querySelector("#cs").value) || 3, reps: Number(b.querySelector("#cr").value) || 10, weight: Number(b.querySelector("#cw").value) || 0, restSec: 75 });
          b.querySelector("#wsq").value = ""; drawDraft();
        };
        b.querySelector("#wsq").oninput = (e) => { q = e.target.value; drawSearch(); };
        drawDraft(); drawSearch();
        b.querySelector("#fpw").onsubmit = (e) => {
          e.preventDefault();
          const name = b.querySelector("#wn").value.trim(), focus = b.querySelector("#wf").value.trim() || "Strength", duration = b.querySelector("#wt").value.trim() || "45m";
          if (!draft.length) draft.push({ id: U().uid("ex"), name: "Barbell Bench Press - Medium Grip", muscle: "Chest", sets: 4, reps: 8, weight: 50, restSec: 90 });
          S().updateState((st) => {
            if (existing) { const p = st.fitness.plans.find((x) => x.id === existing.id); if (p) Object.assign(p, { name, focus, duration, exercises: draft }); }
            else st.fitness.plans.unshift({ id: U().uid("plan"), name, focus, duration, exercises: draft });
          });
          U()?.closeModal?.(); U()?.showToast?.("Split saved"); render();
        };
      }
    });
  }

  return { init: render, getStreak, getLogs, todayKeyStr, openNewWorkoutModal, startPlanWorkout, finishWorkoutLog };
})();

window.NexoraFitness = NexoraFitness;
