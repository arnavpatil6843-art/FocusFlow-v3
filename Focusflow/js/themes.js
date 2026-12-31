/**
 * Focusflow/js/themes.js — Nexora 20-World Theme, Launch Choreography & FX Engine (V10.4)
 * • Exact 20 themes under Focusflow/assets/themes/<id>/photos/ and /Video/ (capital V!)
 * • Permanent Open Study Book emblem on #nx-center-orb-icon (never reverts to clock/crest)
 * • Complete META voice strings (emptyTitle always defined — zero "undefined" text)
 * • Randomized procedural Spider-Man webs (unique seed per card/corner/edge, dew drops)
 * • Ultra-detailed Mark 85 Arc Reactor • True 4-sided diamond Shadow Monarch gauge
 * • Machined Deadpool Ammo-Clip progress bar • F1 telemetry dot + 5-lights car race launch
 * • 120Hz canvas FX • Pointer + Gyroscope specular light • Web Audio micro-SFX
 */
(function () {
  'use strict';

  const STUDY_BOOK_SVG =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M2 4h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/>' +
    '<path d="M22 4h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/>' +
    '</svg>';

  const SPRITES = {
    'f1-pitwall': 'assets/sprites/1798454437485.png',
    'porsche-gt': 'assets/sprites/1798454441714.png',
    'f22-stealth': 'assets/sprites/1798454449770.png',
    'mission-control': 'assets/sprites/1798458734422.png'
  };

  const STD_META = {
    toast: 'NEXORA',
    sub: 'DAILY COMMAND',
    focusBtn: 'Start Focus',
    focus: 'DEEP FOCUS',
    rest: 'BREAK',
    hi: 'PEAK',
    mid: 'STEADY',
    lo: 'BUILD',
    emptyTitle: 'All clear for today.',
    sleepTag: 'SLEEP RECOVERY',
    trophyTitle: 'WORKOUT COMPLETE',
    shieldMsg: 'Stay aligned with your focus session.',
    doneToast: 'Task completed',
    ranks: ['Starter', 'Focused', 'Consistent', 'Elite', 'Master']
  };

  const mk = (id, name, sub, dot, sec, bg, fx, sfx, vid, meta) => ({
    name,
    sub,
    dot,
    sec,
    bg,
    fx,
    sfx,
    meta: { ...STD_META, ...(meta || {}) },
    sprite: SPRITES[id] || '',
    briefing: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-briefing.png`,
    texture: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-texture.png`,
    wallpaper: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-wallpaper.png`,
    zen: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-zen.png`,
    video: id === 'none' ? '' : `assets/themes/${id}/Video/${vid}.mp4`
  });

  const THEMES = {
    'none': mk('none', 'Palette Pure', 'Minimal obsidian & chosen palette', '#D4C4A8', '#55A88B', '#08090C', 'none', 'chime', '', {}),
    'f1-pitwall': mk('f1-pitwall', 'Apex F1 Pitwall', 'Live track • red smoke • 24-LED RPM • 5-light car launch', '#EF4444', '#FACC15', '#09090B', 'f1-smoke', 'pit', '526631198_1798430050859474', {
      toast: 'RACE CONTROL', sub: 'PITWALL TELEMETRY', focusBtn: 'LIGHTS OUT', focus: 'STINT LIVE', rest: 'BOX BOX',
      hi: 'DRS OPEN', mid: 'PUSH LAP', lo: 'WARMUP', emptyTitle: 'Pitlane clear.', sleepTag: 'DRIVER RECOVERY',
      trophyTitle: 'PODIUM FINISH', shieldMsg: 'Pitlane closed during live stint.', doneToast: 'Fastest sector!',
      ranks: ['Rookie', 'Reserve', 'Points', 'Podium', 'World Champion']
    }),
    'porsche-gt': mk('porsche-gt', 'Porsche GT Track', 'Alpine mist • Alcantara • 270° Sport-Chrono launch', '#A3E635', '#EF4444', '#0A0C0E', 'alpine-mist', 'pit', '359960753_1798430062308460', {
      toast: 'DRIVE MODE', sub: 'TRACK TELEMETRY', focusBtn: 'LAUNCH CONTROL', focus: 'TRACK PACE', rest: 'COOL LAP',
      hi: 'SPORT+', mid: 'SPORT', lo: 'NORMAL', emptyTitle: 'Circuit clear.', sleepTag: 'GARAGE RESET',
      trophyTitle: 'FASTEST LAP', shieldMsg: 'Track mode active — stay locked.', doneToast: 'Clean apex!',
      ranks: ['Touring', 'Carrera', 'GT3', 'GT3 RS', 'Track Legend']
    }),
    'f22-stealth': mk('f22-stealth', 'F-22 Stealth Cockpit', 'Radar sweep • Mach-cone jet launch • target lock', '#34D399', '#FBBF24', '#050908', 'radar-blips', 'radar', '509425501_1798430070019691', {
      toast: 'TAC-ALERT', sub: 'STEALTH OPS', focusBtn: 'ENGAGE SORTIE', focus: 'ENGAGED', rest: 'STANDBY',
      hi: 'LOCKED', mid: 'TRACKING', lo: 'ARMING', emptyTitle: 'Airspace clear.', sleepTag: 'PILOT REST',
      trophyTitle: 'SORTIE COMPLETE', shieldMsg: 'Airspace restricted during sortie.', doneToast: 'Target neutralized.',
      ranks: ['Cadet', 'Wingman', 'Interceptor', 'Raptor', 'Ace']
    }),
    'mission-control': mk('mission-control', 'Mission Control', 'Orbital compass • rocket liftoff • zero-G stars', '#38BDF8', '#E2E8F0', '#040812', 'starfield', 'radar', '486016363_1798430071833706', {
      toast: 'FLIGHT DECK', sub: 'ORBITAL OPS', focusBtn: 'IGNITION', focus: 'ORBIT BURN', rest: 'COAST',
      hi: 'ORBIT LOCK', mid: 'NOMINAL', lo: 'IGNITION', emptyTitle: 'Checks nominal.', sleepTag: 'CRYO CYCLE',
      trophyTitle: 'ORBIT ACHIEVED', shieldMsg: 'Flight deck locked for burn.', doneToast: 'Stage complete.',
      ranks: ['Cadet', 'Flight Eng', 'Payload', 'Commander', 'Orbital']
    }),
    'spider-man': mk('spider-man', 'Spider-Man Stealth Web', 'Randomized 3D webs everywhere • Spider-Sense', '#EF4444', '#38BDF8', '#08090E', 'web-rain', 'web', '538703893_1798430086724566', {
      toast: 'SPIDER-SENSE', sub: 'ROOFTOP PATROL', focusBtn: 'WEB UP', focus: 'WEB LOCK', rest: 'PERCH REST',
      hi: 'CHARGED', mid: 'PATROL', lo: 'READY', emptyTitle: 'City quiet.', sleepTag: 'NIGHT RECHARGE',
      trophyTitle: 'PEAK AGILITY', shieldMsg: 'Focus web active — stay sharp.', doneToast: 'Target webbed!',
      ranks: ['Neighborhood', 'Vigilante', 'Web-Slinger', 'Stealth', 'Superior']
    }),
    'crimson-alloy': mk('crimson-alloy', 'Iron Man Stark Alloy', 'Mark 85 Arc Reactor • visor boot • plasma pulse', '#FBBF24', '#38BDF8', '#0E0708', 'stark-motes', 'hud', '323803937_1798430090422131', {
      toast: 'J.A.R.V.I.S.', sub: 'MARK 85 ONLINE', focusBtn: 'INITIATE SUIT', focus: 'MARK 85', rest: 'RECHARGE',
      hi: '100% CORE', mid: 'ONLINE', lo: 'BOOTING', emptyTitle: 'Diagnostics green, sir.', sleepTag: 'STANDBY CYCLE',
      trophyTitle: 'MAX OUTPUT', shieldMsg: 'Distraction locked out, sir.', doneToast: 'Objective clear, sir.',
      ranks: ['Mark I', 'Mark VII', 'Mark XLII', 'Mark LXXXV', 'Omega']
    }),
    'crimson-tactical': mk('crimson-tactical', 'Deadpool Merc Tactical', 'Machined ammo-clip bars • katana X-slash', '#DC2626', '#E4E4E7', '#0D0709', 'katana-sparks', 'blade', '486070518_1798430112970818', {
      toast: 'MAX EFFORT', sub: 'FOURTH WALL OFF', focusBtn: 'MAX EFFORT', focus: 'LOCKED IN', rest: 'TACO BREAK',
      hi: 'GODLIKE', mid: 'SOLID', lo: 'WAKE UP', emptyTitle: 'Zero bounties left.', sleepTag: 'BEAUTY SLEEP',
      trophyTitle: 'GODLIKE GAINZ', shieldMsg: 'Nice try. Go back and focus.', doneToast: 'Boom. Done.',
      ranks: ['Merc', 'Brawler', 'Katana Pro', 'Unkillable', 'Max Effort']
    }),
    'noir-kevlar': mk('noir-kevlar', 'WayneTech Batcave', 'Kevlar blast doors • waterfall mist • sonar wave', '#CBD5E1', '#D97706', '#07080B', 'cavern-mist', 'relay', '786119825_1798430120716334', {
      toast: 'WAYNETECH', sub: 'BATCOMPUTER', focusBtn: 'ENTER CAVE', focus: 'SONAR ON', rest: 'STANDBY',
      hi: 'SECURED', mid: 'SCANNING', lo: 'DARK', emptyTitle: 'Gotham clear.', sleepTag: 'ALFRED REST',
      trophyTitle: 'CASE CLOSED', shieldMsg: 'Batcomputer firewall active.', doneToast: 'Sector secured.',
      ranks: ['Detective', 'Shadow', 'Vengeance', 'Knight', 'Dark Knight']
    }),
    'velvet-coin': mk('velvet-coin', 'Continental Noir', 'Nero marble • 24k gold coin • crimson wax seal', '#C9A86A', '#9F1239', '#0A080B', 'window-rain', 'tick', '29552852_1798430120778544', {
      toast: 'CONTINENTAL', sub: 'HIGH TABLE', focusBtn: 'OPEN CONTRACT', focus: 'IN SERVICE', rest: 'RECESS',
      hi: 'EXEMPLARY', mid: 'ALIGNED', lo: 'PENDING', emptyTitle: 'No open contracts.', sleepTag: 'SANCTUARY',
      trophyTitle: 'CONTRACT MET', shieldMsg: 'No business on Continental grounds.', doneToast: 'Excommunicado avoided.',
      ranks: ['Initiate', 'Associate', 'Marker', 'Adjudicator', 'High Table']
    }),
    'liquid-obsidian': mk('liquid-obsidian', 'Venom Symbiote', 'Ferrofluid tendrils • stark chrome morph', '#F4F4F5', '#94A3B8', '#030304', 'ferrofluid', 'relay', '919623761_1798430126104008', {
      toast: 'SYMBIOTE', sub: 'WE ARE FOCUS', focusBtn: 'BOND NOW', focus: 'BONDED', rest: 'DORMANT',
      hi: 'LETHAL', mid: 'ACTIVE', lo: 'HUNGRY', emptyTitle: 'Path clear.', sleepTag: 'HIBERNATE',
      trophyTitle: 'LETHAL FORM', shieldMsg: 'We will not be distracted.', doneToast: 'Consumed.',
      ranks: ['Host', 'Bonded', 'Riot', 'Carnage', 'Lethal']
    }),
    'swiss-horology': mk('swiss-horology', 'Swiss Horology', 'Côtes de Genève • spinning gears • watch hand', '#E2B887', '#A1A1AA', '#0E0C10', 'gold-dust', 'tick', '823639325_1798430147751238', {
      toast: 'CHRONO', sub: 'CALIBRE V10', focusBtn: 'WIND CALIBER', focus: 'ESCAPEMENT', rest: 'REST WIND',
      hi: 'FULL WIND', mid: 'CALIBRATED', lo: 'WINDING', emptyTitle: 'Movement clear.', sleepTag: 'POWER RESERVE',
      trophyTitle: 'COSC CERTIFIED', shieldMsg: 'Precision timing in progress.', doneToast: 'Beat locked.',
      ranks: ['Apprentice', 'Calibre', 'Chrono', 'Tourbillon', 'Grand Master']
    }),
    'rangefinder-brass': mk('rangefinder-brass', 'Leica Rangefinder', 'Vulcanite leather • 9-blade iris • shutter blink', '#E4E4E7', '#DC2626', '#09090A', 'optical-bokeh', 'shutter', '223685114_1798430149294206', {
      toast: 'OPTICS', sub: 'RANGEFINDER M', focusBtn: 'OPEN SHUTTER', focus: 'IN FOCUS', rest: 'DARKROOM',
      hi: 'F/1.4', mid: 'EXPOSED', lo: 'METER', emptyTitle: 'Frame clear.', sleepTag: 'DARKROOM',
      trophyTitle: 'SHARP FRAME', shieldMsg: 'Exposure locked — stay focused.', doneToast: 'Captured.',
      ranks: ['35mm', 'Summicron', 'Noctilux', 'Maestro', 'Monochrom']
    }),
    'nixie-lab': mk('nixie-lab', 'Nixie Vacuum Lab', 'Bakelite • flip switches • tungsten tube glow', '#E07A22', '#FBBF24', '#0C0907', 'tube-warmth', 'relay', '498502220_1798430154962063', {
      toast: 'LAB BENCH', sub: 'ANALOG TUBE', focusBtn: 'FLIP POWER', focus: 'CATHODE ON', rest: 'COOL DOWN',
      hi: 'PEAK VOLT', mid: 'WARM', lo: 'PREHEAT', emptyTitle: 'Circuits idle.', sleepTag: 'STANDBY HEAT',
      trophyTitle: 'FULL VOLTAGE', shieldMsg: 'High voltage lab locked.', doneToast: 'Circuit closed.',
      ranks: ['Filaments', 'Cathode', 'Triode', 'Oscillator', 'Tesla Lab']
    }),
    'titanium-studio': mk('titanium-studio', 'Titanium Studio Pro', 'Brushed Grade-5 titanium • CNC laser sweep', '#F4F4F5', '#3B82F6', '#0E0F13', 'silver-sheen', 'chime', '836804920_1798430168831264', {
      toast: 'STUDIO PRO', sub: 'GRADE-5 OS', focusBtn: 'BEGIN SPRINT', focus: 'DEEP WORK', rest: 'BREAK',
      hi: 'OPTIMAL', mid: 'ON TRACK', lo: 'READY', emptyTitle: 'Workspace clear.', sleepTag: 'RECOVERY',
      trophyTitle: 'PEAK OUTPUT', shieldMsg: 'Deep work studio active.', doneToast: 'Completed.',
      ranks: ['Core', 'Pro', 'Max', 'Ultra', 'Studio']
    }),
    'event-horizon': mk('event-horizon', 'Gargantua Horizon', 'Accretion disk swirl • time-dilation drift', '#E8A349', '#94A3B8', '#030305', 'accretion-dust', 'system', '91468674_1798430174738044', {
      toast: 'ENDURANCE', sub: 'RELATIVITY', focusBtn: 'ENTER ORBIT', focus: 'DILATION', rest: 'CRYO',
      hi: 'HORIZON', mid: 'DRIFTING', lo: 'ORBIT', emptyTitle: 'Void clear.', sleepTag: 'CRYO SLEEP',
      trophyTitle: 'GRAVITY BEATEN', shieldMsg: 'Time dilation active.', doneToast: 'Trajectory locked.',
      ranks: ['Ranger', 'Lander', 'Endurance', 'Horizon', 'Singularity']
    }),
    'damascus-forge': mk('damascus-forge', 'Beskar Forge', 'Damascus waves • anvil sparks • rising embers', '#EA580C', '#A1A1AA', '#0C0A09', 'forge-embers', 'blade', '935073932_1798430183862693', {
      toast: 'THE FORGE', sub: 'THIS IS THE WAY', focusBtn: 'STRIKE IRON', focus: 'TEMPERING', rest: 'QUENCH',
      hi: 'BESKAR', mid: 'FORGING', lo: 'HEATING', emptyTitle: 'This is the Way.', sleepTag: 'EMBER REST',
      trophyTitle: 'PURE BESKAR', shieldMsg: 'This is the Way. Stay focused.', doneToast: 'Tempered.',
      ranks: ['Foundling', 'Armorer', 'Hunter', 'Signet', 'Mandalore']
    }),
    'obsidian-iron': mk('obsidian-iron', 'Obsidian & Iron', 'Magma fissure glow • frost mist • stone slabs', '#DC2626', '#93C5FD', '#08080A', 'magma-ash', 'relay', '889366442_1798430194760178', {
      toast: 'OBSIDIAN', sub: 'FROST & EMBER', focusBtn: 'IGNITE FORGE', focus: 'UNBROKEN', rest: 'FROST REST',
      hi: 'MOLTEN', mid: 'FORGED', lo: 'COLD', emptyTitle: 'Realm clear.', sleepTag: 'WINTER REST',
      trophyTitle: 'UNBROKEN', shieldMsg: 'Realm gates sealed.', doneToast: 'Conquered.',
      ranks: ['Thrall', 'Warrior', 'Valkyrie', 'Jarl', 'Allfather']
    }),
    'amber-dune': mk('amber-dune', 'Dune Arrakis', 'Sandstorm sweep • sandstone • spice dust', '#F59E0B', '#D97706', '#100B06', 'desert-spice', 'chime', '943101150_1798430199738531', {
      toast: 'MERIDIAN', sub: 'DEEP DESERT', focusBtn: 'RIDE STORM', focus: 'HIGH SUN', rest: 'SHADE',
      hi: 'ZENITH', mid: 'RISING', lo: 'DAWN', emptyTitle: 'Dunes calm.', sleepTag: 'STILLSUIT',
      trophyTitle: 'DESERT POWER', shieldMsg: 'Stillsuit sealed for deep work.', doneToast: 'Path walked.',
      ranks: ['Walker', 'Fremen', 'Fedaykin', 'Naib', 'Ascendant']
    }),
    'kyoto-bamboo': mk('kyoto-bamboo', 'Zen Kyoto Bamboo', 'Shoji doors • enso ink ring • water ripples', '#86EFAC', '#D4C4A8', '#070B08', 'bamboo-leaves', 'zen', '817078262_1798430209336654', {
      toast: 'SANCTUARY', sub: 'STILL WATER', focusBtn: 'ENTER STILLNESS', focus: 'MINDFUL', rest: 'BREATHE',
      hi: 'SERENE', mid: 'BALANCED', lo: 'BEGIN', emptyTitle: 'Garden peaceful.', sleepTag: 'DEEP CALM',
      trophyTitle: 'HARMONY', shieldMsg: 'Guard your peace.', doneToast: 'Mindful step.',
      ranks: ['Seed', 'Sprout', 'Bamboo', 'Ronin', 'Zen Master']
    }),
    'abyssal-monarch': mk('abyssal-monarch', 'Shadow Monarch SYSTEM', 'True diamond gauge • shadow flame • ARISE', '#A855F7', '#22D3EE', '#06040C', 'shadow-smoke', 'system', '698174980_1798430219390502', {
      toast: '[ SYSTEM ]', sub: '[ PLAYER ACTIVE ]', focusBtn: 'ARISE', focus: 'ARISE', rest: 'RECOVERY',
      hi: 'S-RANK', mid: 'LEVELING', lo: 'QUEST', emptyTitle: '[ SYSTEM ] Cleared.', sleepTag: 'HP RESTORE',
      trophyTitle: '[ LEVEL UP ]', shieldMsg: '[ SYSTEM ] Penalty blocked. Focus.', doneToast: 'Quest cleared!',
      ranks: ['E-Rank', 'C-Rank', 'A-Rank', 'S-Rank', 'Shadow Monarch']
    })
  };

  const getConcept = () => document.documentElement.getAttribute('data-concept') || 'none';
  const getTheme = (c) => THEMES[c || getConcept()] || THEMES.none;
  const getMeta = (c) => {
    const voice = document.documentElement.getAttribute('data-voice') || 'immersive';
    return voice === 'standard' ? STD_META : (getTheme(c).meta || STD_META);
  };
  const getCatalog = () => Object.entries(THEMES).map(([id, v]) => ({ id, ...v }));

  function getRankInfo(xpRaw, cOverride) {
    const xp = Math.max(0, Number(xpRaw || 0));
    const ranks = getMeta(cOverride).ranks || STD_META.ranks;
    const level = Math.floor(xp / 250) + 1;
    const tierIdx = Math.min(ranks.length - 1, Math.floor((level - 1) / 2));
    const intoLevel = xp % 250;
    return {
      xp,
      level,
      title: ranks[tierIdx] || 'Starter',
      nextPct: Math.round((intoLevel / 250) * 100),
      xpToNext: 250 - intoLevel
    };
  }

  const clamp = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
  };
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const rid = () => `ng${Math.random().toString(36).slice(2, 7)}`;

  function seededRand(seed) {
    let s = Math.abs(Math.floor(Number(seed) || 1)) % 2147483647 || 137;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }

  const polar = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };

  const arc = (cx, cy, r, a0, a1) => {
    if (Math.abs(a1 - a0) < 0.4) return '';
    const end = Math.abs(a1 - a0) >= 360 ? a0 + 359.98 : a1;
    const s = polar(cx, cy, r, end);
    const e = polar(cx, cy, r, a0);
    return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${Math.abs(end - a0) > 180 ? 1 : 0} 0 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };

  function buildWebSvg(seed, w = 120, h = 120) {
    const rnd = seededRand(seed);
    const spokes = 6 + Math.floor(rnd() * 4);
    const rings = 3 + Math.floor(rnd() * 3);
    const maxR = Math.min(w, h) * (0.82 + rnd() * 0.22);
    const angs = [];
    for (let i = 0; i < spokes; i++) {
      angs.push(Math.max(0, Math.min(92, (i / Math.max(1, spokes - 1)) * 90 + (rnd() - 0.5) * 11)));
    }
    angs.sort((a, b) => a - b);

    let out = '';
    const rPts = Array.from({ length: rings }, (_, r) => {
      const rb = ((r + 1) / rings) * maxR * (0.80 + rnd() * 0.26);
      return angs.map((d) => {
        const rad = (d * Math.PI) / 180;
        const rr = rb * (0.86 + rnd() * 0.18);
        return { x: Math.cos(rad) * rr, y: Math.sin(rad) * rr };
      });
    });

    angs.forEach((d) => {
      const rad = (d * Math.PI) / 180;
      const len = maxR * (0.88 + rnd() * 0.16);
      out += `<line x1="0" y1="0" x2="${(Math.cos(rad) * len).toFixed(1)}" y2="${(Math.sin(rad) * len).toFixed(1)}" stroke="rgba(241,245,249,${(0.34 + rnd() * 0.28).toFixed(2)})" stroke-width="${(0.55 + rnd() * 0.5).toFixed(2)}"/>`;
    });

    rPts.forEach((pts, r) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const pull = 0.62 + rnd() * 0.24;
        out += `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${(((a.x + b.x) / 2) * pull).toFixed(1)} ${(((a.y + b.y) / 2) * pull).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="rgba(226,232,240,${(0.24 + (rings - r) * 0.06 + rnd() * 0.16).toFixed(2)})" stroke-width="${(0.5 + rnd() * 0.42).toFixed(2)}" fill="none"/>`;
      }
    });

    // Dew drops along silk strands
    for (let d = 0; d < 2; d++) {
      const rp = rPts[Math.floor(rnd() * rings)]?.[Math.floor(rnd() * spokes)];
      if (rp && rnd() > 0.3) {
        out += `<circle cx="${rp.x.toFixed(1)}" cy="${rp.y.toFixed(1)}" r="${(1.1 + rnd() * 1.2).toFixed(1)}" fill="rgba(255,255,255,0.85)"/>`;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" fill="none">${out}</svg>`;
  }

  function renderCrest(cIn, sz = 22) {
    const c = cIn || getConcept();
    const map = {
      'f1-pitwall': '<path d="M4 17l3-9h10l3 9M8 12h8" stroke="#EF4444" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="7" r="1.6" fill="#FACC15"/>',
      'porsche-gt': '<path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6l7-3z" stroke="#A3E635" stroke-width="1.8" fill="rgba(163,230,53,0.14)"/><path d="M9 12h6M12 8v8" stroke="#EF4444" stroke-width="1.5"/>',
      'f22-stealth': '<polygon points="12,2 20,16 12,13 4,16" stroke="#34D399" stroke-width="1.8" fill="rgba(52,211,153,0.18)"/><line x1="12" y1="13" x2="12" y2="21" stroke="#FBBF24" stroke-width="1.6"/>',
      'mission-control': '<circle cx="12" cy="12" r="7" stroke="#38BDF8" stroke-width="1.6" fill="none"/><ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(-24 12 12)" stroke="#E2E8F0" stroke-width="1.4" fill="none"/>',
      'spider-man': '<circle cx="12" cy="12" r="3.4" fill="#EF4444"/><path d="M12 8V3M8.5 10L4 6.5M15.5 10L20 6.5M8.5 14L4 17.5M15.5 14L20 17.5M12 16v5" stroke="#FFF" stroke-width="1.6" stroke-linecap="round"/>',
      'crimson-alloy': '<circle cx="12" cy="12" r="8.5" stroke="#FBBF24" stroke-width="1.7" fill="rgba(185,28,28,0.38)"/><polygon points="12,6.5 17,15.5 7,15.5" stroke="#38BDF8" stroke-width="1.6" fill="rgba(56,189,248,0.32)"/>',
      'crimson-tactical': '<line x1="4" y1="4" x2="20" y2="20" stroke="#E4E4E7" stroke-width="2" stroke-linecap="round"/><line x1="20" y1="4" x2="4" y2="20" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round"/>',
      'noir-kevlar': '<path d="M3 12l4-2 5 3 5-3 4 2-5 3-4 4-4-4z" stroke="#CBD5E1" stroke-width="1.6" fill="rgba(217,119,6,0.22)"/>',
      'velvet-coin': '<circle cx="12" cy="12" r="8" stroke="#C9A86A" stroke-width="2" fill="rgba(159,18,57,0.3)"/><circle cx="12" cy="12" r="4.2" stroke="#FDE68A" stroke-width="1" stroke-dasharray="2 2" fill="none"/>',
      'liquid-obsidian': '<path d="M12 3c4 2 7 6 7 10a7 7 0 0 1-14 0c0-4 3-8 7-10z" stroke="#FFF" stroke-width="1.7" fill="rgba(255,255,255,0.14)"/>',
      'swiss-horology': '<circle cx="12" cy="12" r="8" stroke="#E2B887" stroke-width="1.8" fill="none"/><path d="M12 7v5l3.5 2.5" stroke="#E2B887" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
      'rangefinder-brass': '<circle cx="12" cy="12" r="8" stroke="#E4E4E7" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="3.2" fill="#DC2626"/>',
      'nixie-lab': '<rect x="7" y="4" width="10" height="14" rx="5" stroke="#E07A22" stroke-width="1.8" fill="rgba(224,122,34,0.22)"/><line x1="10" y1="21" x2="14" y2="21" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>',
      'titanium-studio': '<rect x="5" y="5" width="14" height="14" rx="4" stroke="#F4F4F5" stroke-width="1.7" fill="rgba(59,130,246,0.2)"/>',
      'event-horizon': '<circle cx="12" cy="12" r="4.5" fill="#000" stroke="#E8A349" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-15 12 12)" stroke="#FEF3C7" stroke-width="1.4" fill="none"/>',
      'damascus-forge': '<path d="M5 5h14l-1.5 3.5H13v10h-2v-10H6.5z" stroke="#EA580C" stroke-width="1.5" fill="rgba(161,161,170,0.2)"/>',
      'obsidian-iron': '<polygon points="12,3 20,9 17,20 7,20 4,9" stroke="#93C5FD" stroke-width="1.7" fill="rgba(220,38,38,0.25)"/>',
      'amber-dune': '<circle cx="12" cy="10" r="4" fill="#F59E0B"/><path d="M3 18q5-5 9-1t9-2v4H3z" fill="rgba(245,158,11,0.45)"/>',
      'kyoto-bamboo': '<path d="M12 20V5M12 12c3-4 6-3 7-3-1 3-3 5-7 3zM12 15c-3-4-6-3-7-3 1 3 3 5 7 3z" stroke="#86EFAC" stroke-width="1.7" fill="rgba(134,239,172,0.25)" stroke-linecap="round"/>',
      'abyssal-monarch': '<polygon points="12,2 21,12 12,22 3,12" stroke="#A855F7" stroke-width="2" fill="rgba(34,211,238,0.22)"/><polygon points="12,7 16,12 12,17 8,12" fill="#22D3EE" opacity="0.75"/>'
    };
    return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true">${map[c] || '<polygon points="12,3 20,12 12,21 4,12" stroke="#D4C4A8" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="2.6" fill="#8CE0C1"/>'}</svg>`;
  }

  function renderGauge(pctRaw, opts = {}) {
    const pct = clamp(pctRaw);
    const concept = opts.concept || getConcept();
    const size = opts.size || 116;
    const meta = getMeta(concept);
    const id = rid();
    const txt = esc(opts.centerText !== undefined ? opts.centerText : `${Math.round(pct)}%`);
    const sub = esc(opts.subText !== undefined ? opts.subText : (pct >= 80 ? meta.hi : pct >= 40 ? meta.mid : meta.lo));

    // Iron Man Mark 85 Multi-Layer Arc Reactor
    if (concept === 'crimson-alloy') {
      let ticks = '';
      let coils = '';
      let inner = '';
      for (let i = 0; i < 60; i++) {
        const maj = i % 5 === 0;
        const p1 = polar(60, 60, maj ? 49 : 52.2, i * 6);
        const p2 = polar(60, 60, 56, i * 6);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${maj ? '#FBBF24' : 'rgba(125,211,252,0.38)'}" stroke-width="${maj ? 1.3 : 0.6}"/>`;
      }
      const lit = Math.ceil((pct / 100) * 10);
      for (let i = 0; i < 10; i++) {
        const a0 = i * 36 + 5;
        const b1 = polar(60, 60, 34.5, i * 36);
        const b2 = polar(60, 60, 47.5, i * 36);
        coils +=
          `<path d="${arc(60, 60, 41, a0, a0 + 25)}" fill="none" stroke="${i < lit ? `url(#${id}cy)` : 'rgba(56,189,248,0.14)'}" stroke-width="${i < lit ? 8 : 6}"/>` +
          `<line x1="${b1.x.toFixed(1)}" y1="${b1.y.toFixed(1)}" x2="${b2.x.toFixed(1)}" y2="${b2.y.toFixed(1)}" stroke="#0B0F1A" stroke-width="2.5"/>`;
      }
      for (let i = 0; i < 6; i++) {
        inner += `<path d="${arc(60, 60, 29, i * 60 + 8, i * 60 + 48)}" fill="none" stroke="rgba(251,191,36,0.68)" stroke-width="1.6"/>`;
      }
      const oa = arc(60, 60, 47.5, -140, -140 + (pct / 100) * 280);
      return `<svg class="nx-gauge-svg nx-arc-reactor" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs>
          <radialGradient id="${id}p"><stop offset="0%" stop-color="#FFF"/><stop offset="45%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0284C7" stop-opacity="0"/></radialGradient>
          <linearGradient id="${id}cy" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="50%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0369A1"/></linearGradient>
          <filter id="${id}gl"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <circle cx="60" cy="60" r="57.5" fill="#0A080C" stroke="#991B1B" stroke-width="2.2"/>
        <circle cx="60" cy="60" r="54.5" fill="none" stroke="#FBBF24" stroke-width="0.9" stroke-opacity="0.72"/>
        <g class="nx-orbit-spin">${ticks}</g>
        ${oa ? `<path d="${oa}" fill="none" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round"/>` : ''}
        <g class="nx-orbit-rev" filter="url(#${id}gl)">${coils}</g>
        <g class="nx-orbit-spin-fast">${inner}</g>
        <polygon points="60,27 90,79 30,79" fill="rgba(14,165,233,0.12)" stroke="#38BDF8" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="60,33 84,75 36,75" fill="none" stroke="rgba(251,191,36,0.65)" stroke-width="0.8"/>
        <circle cx="60" cy="60" r="22" fill="url(#${id}p)" class="nx-plasma-pulse" opacity="0.36"/>
        <circle cx="60" cy="60" r="20" fill="rgba(6,12,24,0.88)" stroke="#38BDF8" stroke-width="1.5"/>
        <text x="60" y="59" text-anchor="middle" fill="#F0F9FF" font-family="var(--font-mono)" font-weight="800" font-size="16">${txt}</text>
        <text x="60" y="70" text-anchor="middle" fill="#FBBF24" font-family="var(--font-mono)" font-weight="700" font-size="5.6" letter-spacing="0.9">${sub}</text>
      </svg>`;
    }

    // Shadow Monarch True 4-Sided Diamond Gauge (ZERO circles inside!)
    if (concept === 'abyssal-monarch') {
      return `<svg class="nx-gauge-svg nx-diamond-gauge" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs>
          <linearGradient id="${id}dm" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#A855F7"/><stop offset="55%" stop-color="#6366F1"/><stop offset="100%" stop-color="#22D3EE"/></linearGradient>
          <filter id="${id}dg"><feGaussianBlur stdDeviation="2.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <polygon points="60,4 116,60 60,116 4,60" fill="rgba(7,5,14,0.92)" stroke="rgba(168,85,247,0.45)" stroke-width="1.2"/>
        <polygon points="60,11 109,60 60,109 11,60" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="5.5"/>
        <polygon points="60,11 109,60 60,109 11,60" fill="none" stroke="url(#${id}dm)" stroke-width="5.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - pct).toFixed(2)}" filter="url(#${id}dg)"/>
        <polygon points="60,21 99,60 60,99 21,60" fill="rgba(168,85,247,0.08)" stroke="rgba(34,211,238,0.48)" stroke-width="1.1" stroke-dasharray="6 3"/>
        <polygon points="60,28 92,60 60,92 28,60" fill="rgba(7,5,14,0.92)" stroke="rgba(168,85,247,0.34)" stroke-width="0.9"/>
        <rect x="36" y="67" width="48" height="12" rx="1.5" fill="rgba(168,85,247,0.24)" stroke="rgba(34,211,238,0.7)" stroke-width="0.8"/>
        <text x="60" y="59" text-anchor="middle" fill="#F5F3FF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="75.5" text-anchor="middle" fill="#22D3EE" font-family="var(--font-mono)" font-weight="700" font-size="5.8" letter-spacing="0.8">${sub}</text>
      </svg>`;
    }

    // F1 24-LED RPM Wheel
    if (concept === 'f1-pitwall') {
      const lit = Math.round((pct / 100) * 24);
      let leds = '';
      for (let i = 0; i < 24; i++) {
        const a0 = -132 + i * 11;
        const col = i >= 19 ? '#EF4444' : i >= 14 ? '#FACC15' : '#22C55E';
        const on = i < lit;
        leds += `<path d="${arc(60, 60, 44, a0, a0 + 7.2)}" fill="none" stroke="${on ? col : 'rgba(255,255,255,0.12)'}" stroke-width="${on ? 8.8 : 7}" class="${on && i >= 19 ? 'nx-f1-redline' : ''}"/>`;
      }
      const da = arc(60, 60, 32, -125, -125 + 2.5 * pct);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="55" fill="rgba(10,11,15,0.9)" stroke="rgba(239,68,68,0.5)" stroke-width="1.4"/>
        <path d="${arc(60, 60, 32, -125, 125)}" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="2.6"/>
        ${da ? `<path d="${da}" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>` : ''}
        ${leds}
        <text x="60" y="58" text-anchor="middle" fill="#FFF" font-family="var(--font-tech)" font-style="italic" font-weight="800" font-size="22">${txt}</text>
        <rect x="28" y="68" width="64" height="14" rx="2.5" fill="${pct >= 80 ? 'rgba(34,197,94,0.24)' : 'rgba(239,68,68,0.24)'}" stroke="${pct >= 80 ? '#22C55E' : '#EF4444'}" stroke-width="0.9"/>
        <text x="60" y="78" text-anchor="middle" fill="${pct >= 80 ? '#4ADE80' : '#FCA5A5'}" font-family="var(--font-mono)" font-weight="700" font-size="6.5">${sub}</text>
      </svg>`;
    }

    // Spider-Man Spider-Sense Concentric Radar Gauge
    if (concept === 'spider-man') {
      let sp = '';
      for (let i = 0; i < 10; i++) {
        const p = polar(60, 60, 52, i * 36);
        sp += `<line x1="60" y1="60" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>`;
      }
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
      const va2 = arc(60, 60, 34, 180, 180 + Math.max(2, pct * 3));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="rgba(8,9,15,0.9)" stroke="rgba(239,68,68,0.48)" stroke-width="1.3"/>
        ${sp}
        <polygon points="60,18 90,30 102,60 90,90 60,102 30,90 18,60 30,30" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>
        <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(56,189,248,0.34)" class="nx-sense-pulse"/>
        ${va ? `<path d="${va}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>` : ''}
        ${va2 ? `<path d="${va2}" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/>` : ''}
        <circle cx="60" cy="60" r="24" fill="rgba(8,9,15,0.92)" stroke="rgba(239,68,68,0.42)"/>
        <text x="60" y="59" text-anchor="middle" fill="#FFF" font-family="var(--font-tech)" font-weight="800" font-size="19">${txt}</text>
        <text x="60" y="71" text-anchor="middle" fill="#38BDF8" font-family="var(--font-mono)" font-size="6">${sub}</text>
      </svg>`;
    }

    // F-22 Octagon Radar / WayneTech / Beskar Forge / Obsidian & Iron Polygon Gauges
    if (concept === 'f22-stealth' || concept === 'noir-kevlar' || concept === 'damascus-forge' || concept === 'obsidian-iron') {
      const poly =
        concept === 'damascus-forge' ? '24,10 96,10 110,48 92,108 28,108 10,48'
          : concept === 'obsidian-iron' ? '60,6 106,26 112,78 76,112 44,112 8,78 14,26'
            : '20,8 100,8 112,24 112,96 100,112 20,112 8,96 8,24';
      const col = getTheme(concept).dot || '#34D399';
      const secCol = getTheme(concept).sec || '#93C5FD';
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <polygon points="${poly}" fill="rgba(6,8,11,0.92)" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/>
        ${concept === 'obsidian-iron' ? `<polygon points="60,16 98,32 102,74 72,102 48,102 18,74 22,32" fill="none" stroke="${secCol}" stroke-width="2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${Math.max(0, 100 - pct * 0.85).toFixed(1)}" opacity="0.65"/>` : ''}
        <polygon points="${poly}" fill="none" stroke="${col}" stroke-width="4.2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - pct).toFixed(1)}"/>
        ${concept === 'f22-stealth' ? '<g class="nx-radar-sweep"><path d="M60 60 L60 16 A44 44 0 0 1 98 42 Z" fill="rgba(52,211,153,0.22)"/></g>' : ''}
        <text x="60" y="59" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="${col}" font-family="var(--font-mono)" font-size="6">${sub}</text>
      </svg>`;
    }

    // Leica 9-Blade Optical Aperture Iris
    if (concept === 'rangefinder-brass') {
      let bl = '';
      const or = 16 + (pct / 100) * 20;
      for (let i = 0; i < 9; i++) {
        const p1 = polar(60, 60, 48, i * 40);
        const p2 = polar(60, 60, or, i * 40 + 44);
        bl += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="rgba(228,228,231,0.44)" stroke-width="1.4"/>`;
      }
      const va = arc(60, 60, 48, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="55" fill="#0A0A0B" stroke="#D4A359" stroke-width="1.4"/>
        ${bl}
        ${va ? `<path d="${va}" fill="none" stroke="#E4E4E7" stroke-width="3.6" stroke-linecap="round"/>` : ''}
        <circle cx="60" cy="11.5" r="2.8" fill="#DC2626"/>
        <circle cx="60" cy="60" r="24" fill="rgba(10,10,11,0.9)" stroke="rgba(255,255,255,0.2)"/>
        <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="700" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#DC2626" font-family="var(--font-mono)" font-size="6">${sub}</text>
      </svg>`;
    }

    // Remaining Bespoke Gauges (Porsche Chrono, Horology, Orbital, Gargantua, Kyoto Enso, etc.)
    const th = getTheme(concept);
    const fg = th.dot || '#D4C4A8';
    const sc = th.sec || '#55A88B';
    const va = concept === 'porsche-gt'
      ? arc(60, 60, 44, -135, -135 + Math.max(2, pct * 2.7))
      : arc(60, 60, 44, 0, Math.max(2, pct * 3.6));

    let extra = '';
    if (concept === 'swiss-horology' || concept === 'velvet-coin') {
      for (let i = 0; i < 60; i += 5) {
        const p1 = polar(60, 60, 46, i * 6);
        const p2 = polar(60, 60, 52, i * 6);
        extra += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${fg}" stroke-width="1.4"/>`;
      }
    } else if (concept === 'event-horizon') {
      extra = `<g class="nx-orbit-spin"><ellipse cx="60" cy="60" rx="52" ry="15" transform="rotate(-14 60 60)" fill="none" stroke="${fg}" stroke-width="2.4" stroke-opacity="0.72"/></g>`;
    } else if (concept === 'mission-control') {
      const sat = polar(60, 60, 50, pct * 3.6);
      extra = `<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(56,189,248,0.28)" stroke-dasharray="4 6"/><circle cx="${sat.x.toFixed(1)}" cy="${sat.y.toFixed(1)}" r="3.2" fill="#E2E8F0"/>`;
    } else if (concept === 'crimson-tactical') {
      extra = '<line x1="22" y1="22" x2="98" y2="98" stroke="rgba(255,255,255,0.16)" stroke-width="2.8"/><line x1="98" y1="22" x2="22" y2="98" stroke="#DC2626" stroke-width="2.4" stroke-opacity="0.45"/>';
    } else if (concept === 'porsche-gt') {
      const tip = polar(60, 60, 38, -135 + pct * 2.7);
      extra = `<line x1="60" y1="60" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (concept === 'kyoto-bamboo') {
      extra = `<circle cx="60" cy="60" r="44" fill="none" stroke="rgba(134,239,172,0.18)" stroke-width="8" stroke-dasharray="180 28"/>`;
    }

    return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
      <circle cx="60" cy="60" r="53" fill="rgba(7,8,12,0.82)" stroke="rgba(var(--primary-rgb),0.36)" stroke-width="1.3"/>
      ${extra}
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="7"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="${sc}" stroke-opacity="0.26" stroke-width="1.2" stroke-dasharray="3 5"/>
      ${va ? `<path d="${va}" fill="none" stroke="${fg}" stroke-width="7" stroke-linecap="round"/>` : ''}
      <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-display)" font-weight="700" font-size="20">${txt}</text>
      <text x="60" y="72" text-anchor="middle" fill="${fg}" font-size="6.4" font-weight="700">${sub}</text>
    </svg>`;
  }

  function renderBar(pctRaw, cOverride) {
    const pct = clamp(pctRaw);
    const c = cOverride || getConcept();

    // Machined Tactical Ammo-Clip Magazine Progress Bar on ALL Deadpool bars
    if (c === 'crimson-tactical') {
      const n = 10;
      const lit = Math.round((pct / 100) * n);
      return `<div class="nx-mag-frame">${Array.from({ length: n }, (_, i) =>
        `<span class="nx-mag-round ${i < lit ? (i === lit - 1 ? 'loaded tracer' : 'loaded') : ''}"></span>`
      ).join('')}</div>`;
    }
    if (c === 'f1-pitwall' || c === 'porsche-gt') {
      const n = 16;
      const lit = Math.round((pct / 100) * n);
      return `<div class="nx-bar-f1">${Array.from({ length: n }, (_, i) =>
        `<span class="nx-f1-cell ${i < lit ? (i >= 13 ? 'lit red' : i >= 9 ? 'lit amb' : 'lit') : ''}"></span>`
      ).join('')}</div>`;
    }
    if (c === 'crimson-alloy') {
      const n = 12;
      const lit = Math.round((pct / 100) * n);
      return `<div class="nx-bar-stark">${Array.from({ length: n }, (_, i) =>
        `<span class="${i < lit ? 'lit' : ''}"></span>`
      ).join('')}</div>`;
    }
    if (c === 'abyssal-monarch') {
      return `<div class="nx-bar-system"><div class="nx-bar-system-fill" style="width:${pct}%;"></div></div>`;
    }
    if (c === 'spider-man') {
      return `<div class="nx-bar-web"><div class="nx-bar-web-fill" style="width:${pct}%;"></div><span class="nx-bar-web-node" style="left:${pct}%;"></span></div>`;
    }
    if (c === 'swiss-horology' || c === 'rangefinder-brass' || c === 'velvet-coin') {
      return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${pct}%;"></div><div class="nx-bar-horo-ticks"><span>E</span><span>½</span><span>F</span></div></div>`;
    }
    if (c === 'mission-control' || c === 'f22-stealth' || c === 'noir-kevlar') {
      return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${pct}%;"></div><span class="nx-bar-caret" style="left:${pct}%;"></span></div>`;
    }
    if (c === 'amber-dune' || c === 'event-horizon' || c === 'damascus-forge') {
      return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${pct}%;"></div><span class="nx-bar-sun" style="left:${pct}%;"></span></div>`;
    }
    if (c === 'nixie-lab' || c === 'obsidian-iron') {
      return `<div class="nx-bar-tube"><div class="nx-bar-tube-fill" style="width:${pct}%;"></div></div>`;
    }
    return `<div class="score-bar-track"><div class="score-bar-fill" style="width:${pct}%;"></div></div>`;
  }

  function renderBlueprint(cOverride) {
    const c = cOverride || getConcept();
    if (c === 'none') return '';
    const map = {
      'f1-pitwall': `
        <svg viewBox="0 0 240 160" fill="none">
          <path id="nx-f1-track" d="M36 122 C18 62 78 22 140 36 C198 48 222 18 214 78 C206 130 156 96 134 128 C110 152 54 148 36 122 Z" stroke="rgba(255,255,255,0.22)" stroke-width="5"/>
          <path d="M36 122 C18 62 78 22 140 36 C198 48 222 18 214 78 C206 130 156 96 134 128 C110 152 54 148 36 122 Z" stroke="#EF4444" stroke-width="2.2" stroke-dasharray="18 14" class="nx-bp-flow"/>
          <circle r="4.8" fill="#FACC15" stroke="#EF4444" stroke-width="1.6">
            <animateMotion dur="5.2s" repeatCount="indefinite" path="M36 122 C18 62 78 22 140 36 C198 48 222 18 214 78 C206 130 156 96 134 128 C110 152 54 148 36 122 Z"/>
          </circle>
        </svg>`,
      'spider-man': buildWebSvg(997, 200, 150),
      'crimson-alloy': '<svg viewBox="0 0 240 160" fill="none"><circle cx="176" cy="80" r="56" stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.32"/><circle cx="176" cy="80" r="38" stroke="#FBBF24" stroke-width="1.2" opacity="0.32"/><polygon points="176,34 214,102 138,102" stroke="#38BDF8" stroke-width="1.1" opacity="0.34"/></svg>',
      'abyssal-monarch': '<svg viewBox="0 0 240 160" fill="none"><polygon points="176,12 228,80 176,148 124,80" stroke="#A855F7" stroke-width="1.6" opacity="0.34"/><polygon points="176,32 208,80 176,128 144,80" stroke="#22D3EE" stroke-width="1.1" stroke-dasharray="5 4" opacity="0.34"/></svg>',
      'crimson-tactical': '<svg viewBox="0 0 240 160" fill="none"><line x1="120" y1="15" x2="225" y2="145" stroke="#DC2626" stroke-width="3" opacity="0.3"/><line x1="225" y1="15" x2="120" y2="145" stroke="rgba(255,255,255,0.22)" stroke-width="3"/></svg>'
    };
    return `<div class="nx-blueprint-layer">${map[c] || '<svg viewBox="0 0 240 160" fill="none"><circle cx="178" cy="82" r="58" stroke="rgba(255,255,255,0.18)" stroke-width="1.2" stroke-dasharray="5 5"/><path d="M100 130 Q170 40 230 30" stroke="var(--accent-primary)" stroke-width="1.8" opacity="0.24"/></svg>'}</div>`;
  }

  let webCounter = 1;
  function renderCardProps(cOverride, seedIn) {
    const c = cOverride || getConcept();
    const base = typeof seedIn === 'number'
      ? seedIn
      : String(seedIn || (webCounter++)).split('').reduce((a, ch) => a + ch.charCodeAt(0) * 7, 13);

    if (c === 'spider-man') {
      const rnd = seededRand(base * 19 + 5);
      const corners = ['tl', 'tr', 'bl', 'br'];
      const corner = corners[Math.floor(rnd() * 4)];
      const opp = corner === 'tl' ? 'br' : corner === 'tr' ? 'bl' : corner === 'bl' ? 'tr' : 'tl';
      const sz = 74 + Math.floor(rnd() * 46);
      const sz2 = Math.floor(sz * (0.58 + rnd() * 0.2));
      const secondary = rnd() > 0.35
        ? `<div class="nx-prop-corner ${opp}" style="width:${sz2}px;height:${sz2}px;opacity:0.78;">${buildWebSvg(base * 53 + 17, sz2, sz2)}</div>`
        : '';
      const hang = rnd() > 0.22
        ? `<div class="nx-prop-hang" style="right:${14 + Math.floor(rnd() * 72)}px;"><svg viewBox="0 0 16 56" fill="none"><line x1="8" y1="0" x2="8" y2="${32 + Math.floor(rnd() * 16)}" stroke="rgba(255,255,255,0.56)" stroke-width="0.9"/><circle cx="8" cy="${34 + Math.floor(rnd() * 16)}" r="2.4" fill="#EF4444"/></svg></div>`
        : '';
      return `<div class="nx-prop-corner ${corner}" style="width:${sz}px;height:${sz}px;">${buildWebSvg(base * 31 + 11, sz, sz)}</div>${secondary}${hang}`;
    }
    if (c === 'f1-pitwall') return '<div class="nx-prop-flag"></div><div class="nx-prop-kerb"></div>';
    if (c === 'crimson-tactical') return '<div class="nx-prop-slash"></div>';
    if (c === 'velvet-coin') return '<div class="nx-prop-wax"></div>';
    if (c === 'crimson-alloy' || c === 'noir-kevlar' || c === 'f22-stealth' || c === 'abyssal-monarch') {
      return '<div class="nx-prop-brackets"></div>';
    }
    return '';
  }

  let sfxCtx = null;
  function playThemeSfx(kind = 'tap') {
    try {
      const st = window.FF?.Storage?.getState?.();
      if (st?.settings?.soundProfile === 'silent') return;
      const th = getTheme();
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sfxCtx) sfxCtx = new Ctx();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      const t = th.sfx || 'chime';
      const p = kind === 'check' ? 1.35 : kind === 'toggle' ? 1.15 : 1;

      if (t === 'pit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(480 * p, now);
        osc.frequency.exponentialRampToValueAtTime(920 * p, now + 0.06);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      } else if (t === 'web') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980 * p, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      } else if (t === 'hud') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(760 * p, now);
        osc.frequency.exponentialRampToValueAtTime(1180 * p, now + 0.07);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      } else if (t === 'blade') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1400 * p, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.09);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      } else if (t === 'system') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520 * p, now);
        osc.frequency.setValueAtTime(780 * p, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(560 * p, now);
        gain.gain.setValueAtTime(0.038, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      }
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (_) {}
  }

  function triggerTransitionFx(cOverride) {
    const el = document.getElementById('nx-fx-transition');
    const st = window.FF?.Storage?.getState?.();
    if (!el || document.documentElement.getAttribute('data-motion') === 'zero' || st?.settings?.animations?.viewCrossfade === false) return;
    const c = cOverride || getConcept();
    el.className = `nx-fx-transition fx-${c}`;
    void el.offsetWidth;
    el.classList.add('play');
    setTimeout(() => { el.className = 'nx-fx-transition hidden'; }, 420);
  }

  function playLaunchSequence(onComplete) {
    const stage = document.getElementById('nx-launch-stage');
    const c = getConcept();
    const th = getTheme(c);
    const st = window.FF?.Storage?.getState?.();
    if (!stage || document.documentElement.getAttribute('data-motion') === 'zero' || st?.settings?.animations?.zenPulse === false || c === 'none') {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    stage.className = `nx-launch-stage launch-${c}`;
    stage.innerHTML = '';
    stage.classList.remove('hidden');

    if (c === 'f1-pitwall') {
      stage.innerHTML = `
        <div class="nx-f1-gantry"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="nx-f1-pack">
          <div class="nx-car-wrap c1"><img src="${th.sprite}" alt=""/><div class="nx-tyre-smoke"></div></div>
          <div class="nx-car-wrap c2"><img src="${th.sprite}" alt=""/><div class="nx-tyre-smoke"></div></div>
          <div class="nx-car-wrap c3"><img src="${th.sprite}" alt=""/><div class="nx-tyre-smoke"></div></div>
        </div>`;
      const lights = stage.querySelectorAll('.nx-f1-gantry span');
      lights.forEach((sp, i) => setTimeout(() => { sp.classList.add('red'); playThemeSfx('tap'); window.FF?.Utils?.haptic?.(10); }, 180 * (i + 1)));
      setTimeout(() => {
        lights.forEach((sp) => sp.classList.remove('red'));
        playThemeSfx('check');
        window.FF?.Utils?.haptic?.(24);
        stage.classList.add('go-cars');
      }, 1150);
      setTimeout(() => {
        stage.className = 'nx-launch-stage hidden';
        stage.innerHTML = '';
        if (typeof onComplete === 'function') onComplete();
      }, 2100);
      return;
    }

    if (th.sprite) {
      const label = c === 'mission-control' ? 'T-MINUS IGNITION' : c === 'f22-stealth' ? 'TARGET LOCKED' : 'LAUNCH CONTROL';
      stage.innerHTML = `<div class="nx-launch-banner">${label}</div><div class="nx-solo-craft"><img src="${th.sprite}" alt=""/><div class="nx-craft-trail"></div></div>`;
      playThemeSfx('tap');
      setTimeout(() => { stage.classList.add('go-craft'); playThemeSfx('check'); window.FF?.Utils?.haptic?.(18); }, 420);
      setTimeout(() => {
        stage.className = 'nx-launch-stage hidden';
        stage.innerHTML = '';
        if (typeof onComplete === 'function') onComplete();
      }, 1500);
      return;
    }

    const titles = {
      'spider-man': 'WEB UP • SPIDER-SENSE',
      'crimson-alloy': 'J.A.R.V.I.S. • MARK 85',
      'crimson-tactical': 'MAXIMUM EFFORT',
      'noir-kevlar': 'BATCOMPUTER ENGAGED',
      'velvet-coin': 'CONTRACT ACTIVE',
      'liquid-obsidian': 'WE ARE LOCKED IN',
      'swiss-horology': 'CALIBRE RUNNING',
      'rangefinder-brass': 'SHUTTER OPEN',
      'nixie-lab': 'CATHODE IGNITED',
      'titanium-studio': 'STUDIO PRO SPRINT',
      'event-horizon': 'ENTERING HORIZON',
      'damascus-forge': 'THIS IS THE WAY',
      'obsidian-iron': 'REALM UNBROKEN',
      'amber-dune': 'RIDE THE STORM',
      'kyoto-bamboo': 'ENTER STILLNESS',
      'abyssal-monarch': '[ SYSTEM : ARISE ]'
    };
    stage.innerHTML = `<div class="nx-launch-fx-layer"></div><div class="nx-launch-banner">${esc(titles[c] || getMeta(c).focus)}</div>`;
    playThemeSfx('check');
    window.FF?.Utils?.haptic?.(14);
    setTimeout(() => stage.classList.add('go-fx'), 40);
    setTimeout(() => {
      stage.className = 'nx-launch-stage hidden';
      stage.innerHTML = '';
      if (typeof onComplete === 'function') onComplete();
    }, 1050);
  }

  let lightBound = false;
  let lightRaf = null;
  let pendingLight = { x: 50, y: 24 };

  function bindOpticalLight() {
    if (lightBound) return;
    lightBound = true;
    const schedule = (x, y) => {
      const st = window.FF?.Storage?.getState?.();
      if (st?.settings?.animations?.rimShimmer === false) return;
      pendingLight = { x, y };
      if (lightRaf) return;
      lightRaf = requestAnimationFrame(() => {
        lightRaf = null;
        document.documentElement.style.setProperty('--mx', `${pendingLight.x.toFixed(1)}%`);
        document.documentElement.style.setProperty('--my', `${pendingLight.y.toFixed(1)}%`);
      });
    };
    document.addEventListener('pointermove', (e) => {
      schedule((e.clientX / Math.max(1, window.innerWidth)) * 100, (e.clientY / Math.max(1, window.innerHeight)) * 100);
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma != null && e.beta != null) {
        schedule(50 + Math.max(-45, Math.min(45, e.gamma)), 50 + Math.max(-45, Math.min(45, e.beta - 45)));
      }
    }, { passive: true });
  }

  let fxRaf = null;
  let fxPulse = [];

  function mountEffects(cOverride) {
    bindOpticalLight();
    const concept = cOverride || getConcept();
    const theme = getTheme(concept);
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';
    const st = window.FF?.Storage?.getState?.();

    const wpEl = document.getElementById('ambient-theme-wallpaper');
    const vidEl = document.getElementById('ambient-theme-video');
    const zenBg = document.getElementById('zen-bg-photo');

    if (wpEl) {
      wpEl.style.backgroundImage = theme.wallpaper ? `url("${theme.wallpaper}")` : '';
      wpEl.classList.toggle('active', Boolean(theme.wallpaper));
    }
    if (zenBg) {
      const zImg = theme.zen || theme.wallpaper;
      zenBg.style.backgroundImage = zImg ? `url("${zImg}")` : '';
    }
    if (vidEl) {
      const src = theme.video && motion !== 'zero' ? theme.video : '';
      vidEl.onerror = () => { vidEl.classList.remove('active'); };
      if (!src) {
        vidEl.pause();
        vidEl.removeAttribute('src');
        vidEl.removeAttribute('data-src');
        vidEl.classList.remove('active');
      } else if (vidEl.getAttribute('data-src') !== src) {
        vidEl.setAttribute('data-src', src);
        vidEl.src = src;
        vidEl.classList.add('active');
        vidEl.play().catch(() => {});
      } else {
        vidEl.classList.add('active');
        vidEl.play().catch(() => {});
      }
    }

    // PERMANENT OPEN STUDY BOOK EMBLEM on Center Navigation Orb (never revert to clock/crest!)
    const orb = document.getElementById('nx-center-orb-icon');
    if (orb) orb.innerHTML = STUDY_BOOK_SVG;

    // Header / Dock / Global Spider-Web & Theme Props
    const hp = document.getElementById('header-prop-layer');
    const dp = document.getElementById('dock-prop-layer');
    const gp = document.getElementById('ambient-global-props');
    if (hp) {
      hp.innerHTML = concept === 'spider-man'
        ? `<div class="nx-prop-corner tl" style="width:86px;height:86px;">${buildWebSvg(101, 86, 86)}</div><div class="nx-prop-corner tr" style="width:68px;height:68px;">${buildWebSvg(209, 68, 68)}</div>`
        : concept === 'f1-pitwall' ? '<div class="nx-prop-flag"></div>' : '';
    }
    if (dp) {
      dp.innerHTML = concept === 'spider-man'
        ? `<div class="nx-prop-corner bl" style="width:74px;height:74px;">${buildWebSvg(313, 74, 74)}</div><div class="nx-prop-corner tr" style="width:62px;height:62px;">${buildWebSvg(419, 62, 62)}</div>`
        : concept === 'f1-pitwall' ? '<div class="nx-dock-chk-l"></div><div class="nx-dock-chk-r"></div>' : '';
    }
    if (gp) {
      gp.innerHTML = concept === 'spider-man'
        ? `<div class="nx-global-web tr">${buildWebSvg(521, 180, 180)}</div><div class="nx-global-web bl">${buildWebSvg(631, 160, 160)}</div><div class="nx-global-web mr">${buildWebSvg(743, 130, 130)}</div>`
        : '';
    }

    const canvas = document.getElementById('ambient-fx-canvas');
    if (!canvas) return;
    if (fxRaf) {
      cancelAnimationFrame(fxRaf);
      fxRaf = null;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (motion === 'zero' || theme.fx === 'none' || st?.settings?.animations?.orbDrift === false) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      return;
    }

    const fx = theme.fx;
    const count = (fx === 'f1-smoke' || fx === 'shadow-smoke' || fx === 'cavern-mist') ? 18 : (fx === 'web-rain' || fx === 'window-rain') ? 38 : 24;
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.5 + Math.random() * 3.5,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (fx === 'forge-embers' || fx === 'magma-ash' || fx === 'shadow-smoke') ? -(0.5 + Math.random()) : (fx === 'web-rain' || fx === 'window-rain' || fx === 'bamboo-leaves') ? (1 + Math.random() * 2.1) : (Math.random() - 0.5) * 0.4,
      a: 0.16 + Math.random() * 0.46,
      sz: 55 + Math.random() * 110,
      ph: Math.random() * 6.28
    }));

    let last = 0;
    const tick = (ts) => {
      fxRaf = requestAnimationFrame(tick);
      if (document.hidden || ts - last < 28) return;
      last = ts;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (fx === 'f1-smoke') {
        pts.forEach((p, i) => {
          p.x -= 0.72 + (i % 3) * 0.25;
          p.y += Math.sin(ts * 0.0012 + p.ph) * 0.35;
          if (p.x < -p.sz) { p.x = w + p.sz; p.y = Math.random() * h; }
          const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.sz * 1.45);
          g.addColorStop(0, `rgba(239,68,68,${(p.a * 0.34).toFixed(3)})`);
          g.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.sz * 1.45, 0, 6.28);
          ctx.fill();
        });
      } else if (fx === 'web-rain' || fx === 'window-rain') {
        ctx.strokeStyle = fx === 'web-rain' ? 'rgba(186,230,253,0.34)' : 'rgba(201,168,106,0.28)';
        ctx.lineWidth = 1.1;
        pts.forEach((p) => {
          p.y += p.vy * 4;
          p.x -= 0.45;
          if (p.y > h) { p.y = -20; p.x = Math.random() * w; }
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.5, p.y + 18);
          ctx.stroke();
        });
      } else if (fx === 'forge-embers' || fx === 'magma-ash') {
        pts.forEach((p) => {
          p.y += p.vy * 1.5;
          p.x += Math.sin(ts * 0.002 + p.ph) * 0.6;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          ctx.fillStyle = fx === 'forge-embers' ? `rgba(251,146,60,${Math.min(1, p.a + 0.3).toFixed(2)})` : `rgba(220,38,38,${Math.min(1, p.a + 0.25).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.78, 0, 6.28);
          ctx.fill();
        });
      } else if (fx === 'shadow-smoke' || fx === 'cavern-mist' || fx === 'alpine-mist') {
        const col = fx === 'shadow-smoke' ? '168,85,247' : fx === 'alpine-mist' ? '163,230,53' : '148,163,184';
        pts.forEach((p) => {
          p.y += fx === 'shadow-smoke' ? p.vy : 0.18;
          p.x += Math.cos(ts * 0.0009 + p.ph) * 0.4;
          if (p.y < -p.sz) p.y = h + p.sz;
          if (p.y > h + p.sz) p.y = -p.sz;
          const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.sz);
          g.addColorStop(0, `rgba(${col},${(p.a * 0.26).toFixed(3)})`);
          g.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.sz, 0, 6.28);
          ctx.fill();
        });
      } else if (fx === 'bamboo-leaves') {
        pts.forEach((p) => {
          p.y += p.vy * 0.75;
          p.x += Math.sin(ts * 0.0015 + p.ph) * 0.75;
          if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ts * 0.001 + p.ph);
          ctx.fillStyle = `rgba(134,239,172,${(p.a * 0.7).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7.5, 2.3, 0, 0, 6.28);
          ctx.fill();
          ctx.restore();
        });
      } else {
        const col = theme.dot || '#D4C4A8';
        pts.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
          ctx.globalAlpha = p.a * 0.55;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.28);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // Tap sparks / ripples
      fxPulse = fxPulse.filter((t) => ts - t.t0 < 560);
      fxPulse.forEach((tp) => {
        const pr = (ts - tp.t0) / 560;
        if (concept === 'crimson-tactical') {
          ctx.strokeStyle = '#EF4444';
          ctx.globalAlpha = (1 - pr) * 0.85;
          ctx.lineWidth = 2.4 * (1 - pr);
          const len = 10 + pr * 28;
          ctx.beginPath();
          ctx.moveTo(tp.x - len, tp.y - len);
          ctx.lineTo(tp.x + len, tp.y + len);
          ctx.moveTo(tp.x + len, tp.y - len);
          ctx.lineTo(tp.x - len, tp.y + len);
          ctx.stroke();
        } else {
          ctx.strokeStyle = theme.dot || '#8CE0C1';
          ctx.globalAlpha = (1 - pr) * 0.55;
          ctx.lineWidth = 2 * (1 - pr);
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 10 + pr * 68, 0, 6.28);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });
    };

    window.removeEventListener('resize', resize);
    window.addEventListener('resize', resize, { passive: true });
    fxRaf = requestAnimationFrame(tick);
  }

  function applyTheme(conceptId) {
    const id = THEMES[conceptId] ? conceptId : 'none';
    document.documentElement.setAttribute('data-concept', id);
    try { localStorage.setItem('nexora_concept', id); } catch (_) {}
    mountEffects(id);
    window.FF?.App?.syncHeaderPersona?.();
    window.FF?.App?.syncNativeWidgets?.();
  }

  document.addEventListener('pointerdown', (e) => {
    if (document.documentElement.getAttribute('data-motion') !== 'zero') {
      fxPulse.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    const v = document.getElementById('ambient-theme-video');
    if (!v) return;
    if (document.hidden) v.pause();
    else if (v.classList.contains('active')) v.play().catch(() => {});
  });

  window.NexoraThemes = {
    THEMES,
    STUDY_BOOK_SVG,
    getConcept,
    getTheme,
    getMeta,
    getCatalog,
    getRankInfo,
    renderCrest,
    renderGauge,
    renderBar,
    renderBlueprint,
    renderCardProps,
    playThemeSfx,
    triggerTransitionFx,
    playLaunchSequence,
    mountEffects,
    applyTheme
  };
})();
