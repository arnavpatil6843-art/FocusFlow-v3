/**
 * Focusflow/js/themes.js — Nexora V10.8 Expressive 20-World Engine
 * • Edge-masked Spider-Man corner webs (framed, never drowning text)
 * • Seamless <video> crossfade (reveals only on loadeddata/canplay, zero icon flash)
 * • Short tactile 35–90ms Web Audio micro-SFX
 * • Per-theme renderSymbol() emblems (including all 20 Fitness symbols)
 * • Multi-stage launch sequences across ALL 20 themes
 */
(function () {
  'use strict';

  const STUDY_BOOK_SVG =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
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
    toast: 'NEXORA', sub: 'DAILY COMMAND', focusBtn: 'Start Focus', focus: 'DEEP FOCUS', rest: 'BREAK',
    hi: 'PEAK', mid: 'STEADY', lo: 'BUILD', emptyTitle: 'All clear for today.', sleepTag: 'READINESS',
    trophyTitle: 'SESSION COMPLETE', shieldMsg: 'Stay aligned with your focus session.', doneToast: 'Done',
    ranks: ['Starter', 'Focused', 'Consistent', 'Elite', 'Master']
  };

  const mk = (id, name, sub, dot, sec, bg, fx, sfx, vid, meta) => ({
    name, sub, dot, sec, bg, fx, sfx,
    meta: { ...STD_META, ...(meta || {}) },
    sprite: SPRITES[id] || '',
    briefing: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-briefing.png`,
    texture: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-texture.png`,
    wallpaper: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-wallpaper.png`,
    zen: id === 'none' ? '' : `assets/themes/${id}/photos/${id}-zen.png`,
    video: id === 'none' ? '' : `assets/themes/${id}/Video/${vid}.mp4`
  });

  const THEMES = {
    'none': mk('none', 'Palette Pure', 'Obsidian & champagne glass', '#C8B48E', '#4D9E81', '#08090C', 'none', 'tick', '', {}),
    'f1-pitwall': mk('f1-pitwall', 'Apex F1 Pitwall', 'Carbon twill • 24-LED RPM • 5-light car launch', '#D93838', '#D4B44C', '#09090B', 'f1-smoke', 'pit', '526631198_1798430050859474', {
      toast: 'RACE CONTROL', sub: 'PITWALL', focusBtn: 'LIGHTS OUT', focus: 'STINT LIVE', rest: 'BOX BOX',
      hi: 'DRS OPEN', mid: 'PUSH LAP', lo: 'WARMUP', emptyTitle: 'Pitlane clear.', sleepTag: 'RECOVERY',
      trophyTitle: 'PODIUM FINISH', shieldMsg: 'Pitlane closed during live stint.', doneToast: 'Sector clear',
      ranks: ['Rookie', 'Reserve', 'Points', 'Podium', 'Champion']
    }),
    'porsche-gt': mk('porsche-gt', 'Porsche GT Track', 'Alcantara slate • 270° Sport-Chrono', '#93C442', '#C84040', '#0A0C0E', 'alpine-mist', 'pit', '359960753_1798430062308460', {
      toast: 'DRIVE MODE', sub: 'TRACK PACE', focusBtn: 'LAUNCH', focus: 'SPORT+', rest: 'COOL LAP',
      hi: 'SPORT+', mid: 'SPORT', lo: 'NORMAL', emptyTitle: 'Circuit clear.', sleepTag: 'RESET',
      trophyTitle: 'FASTEST LAP', shieldMsg: 'Track mode active.', doneToast: 'Clean apex',
      ranks: ['Touring', 'Carrera', 'GT3', 'GT3 RS', 'Legend']
    }),
    'f22-stealth': mk('f22-stealth', 'F-22 Stealth', 'Hex grid • radar lock • Mach launch', '#39AD85', '#D4A13B', '#050908', 'radar-blips', 'radar', '509425501_1798430070019691', {
      toast: 'TAC-OPS', sub: 'STEALTH', focusBtn: 'ENGAGE', focus: 'LOCKED', rest: 'STANDBY',
      hi: 'LOCKED', mid: 'TRACKING', lo: 'ARMING', emptyTitle: 'Airspace clear.', sleepTag: 'PILOT REST',
      trophyTitle: 'SORTIE COMPLETE', shieldMsg: 'Airspace restricted.', doneToast: 'Confirmed',
      ranks: ['Cadet', 'Wingman', 'Interceptor', 'Raptor', 'Ace']
    }),
    'mission-control': mk('mission-control', 'Mission Control', 'Orbital compass • rocket liftoff', '#5BA9E6', '#CBD5E1', '#040812', 'starfield', 'radar', '486016363_1798430071833706', {
      toast: 'FLIGHT DECK', sub: 'ORBITAL', focusBtn: 'IGNITION', focus: 'ORBIT BURN', rest: 'COAST',
      hi: 'ORBIT LOCK', mid: 'NOMINAL', lo: 'T-MINUS', emptyTitle: 'Checks nominal.', sleepTag: 'CRYO CYCLE',
      trophyTitle: 'ORBIT ACHIEVED', shieldMsg: 'Flight deck locked.', doneToast: 'Stage clear',
      ranks: ['Cadet', 'Flight Eng', 'Payload', 'Commander', 'Orbital']
    }),
    'spider-man': mk('spider-man', 'Spider-Man Stealth', 'Masked corner silk • Spider-Sense radar', '#C43B3B', '#5B8DB8', '#08090E', 'web-rain', 'web', '538703893_1798430086724566', {
      toast: 'SPIDER-SENSE', sub: 'PATROL', focusBtn: 'WEB UP', focus: 'LOCKED IN', rest: 'PERCH',
      hi: 'CHARGED', mid: 'PATROL', lo: 'READY', emptyTitle: 'City quiet.', sleepTag: 'RECHARGE',
      trophyTitle: 'PEAK AGILITY', shieldMsg: 'Focus web active.', doneToast: 'Webbed',
      ranks: ['Vigilante', 'Web-Slinger', 'Stealth', 'Iron Spider', 'Superior']
    }),
    'crimson-alloy': mk('crimson-alloy', 'Stark Alloy', 'Mark 85 Arc Reactor • titanium bevels', '#D4A64A', '#5BA9E6', '#0E0708', 'stark-motes', 'hud', '323803937_1798430090422131', {
      toast: 'J.A.R.V.I.S.', sub: 'MARK 85', focusBtn: 'INITIATE', focus: 'MARK 85', rest: 'RECHARGE',
      hi: '100% CORE', mid: 'ONLINE', lo: 'BOOTING', emptyTitle: 'Diagnostics green.', sleepTag: 'STANDBY',
      trophyTitle: 'MAX OUTPUT', shieldMsg: 'Distraction locked out.', doneToast: 'Clear, sir',
      ranks: ['Mark I', 'Mark VII', 'Mark XLII', 'Mark LXXXV', 'Omega']
    }),
    'crimson-tactical': mk('crimson-tactical', 'Merc Tactical', 'Ammo-clip magazine • katana slash', '#B83232', '#C7C7CC', '#0D0709', 'katana-sparks', 'blade', '486070518_1798430112970818', {
      toast: 'MAX EFFORT', sub: 'TACTICAL', focusBtn: 'MAX EFFORT', focus: 'LOCKED IN', rest: 'BREAK',
      hi: 'PEAK', mid: 'SOLID', lo: 'READY', emptyTitle: 'Zero bounties.', sleepTag: 'RECOVERY',
      trophyTitle: 'JOB DONE', shieldMsg: 'Stay focused.', doneToast: 'Boom',
      ranks: ['Merc', 'Brawler', 'Katana', 'Veteran', 'Max Effort']
    }),
    'noir-kevlar': mk('noir-kevlar', 'WayneTech', 'Kevlar gunmetal • sonar sweep', '#B8C0CA', '#C48231', '#07080B', 'cavern-mist', 'relay', '786119825_1798430120716334', {
      toast: 'WAYNETECH', sub: 'BATCOMPUTER', focusBtn: 'ENGAGE', focus: 'SONAR ON', rest: 'STANDBY',
      hi: 'SECURED', mid: 'SCANNING', lo: 'DARK', emptyTitle: 'Sector clear.', sleepTag: 'REST',
      trophyTitle: 'CASE CLOSED', shieldMsg: 'Firewall active.', doneToast: 'Secured',
      ranks: ['Detective', 'Shadow', 'Vengeance', 'Knight', 'Dark Knight']
    }),
    'velvet-coin': mk('velvet-coin', 'Continental Noir', 'Nero marble • champagne double bezel', '#C8B48E', '#8F223B', '#0A080B', 'window-rain', 'tick', '29552852_1798430120778544', {
      toast: 'CONTINENTAL', sub: 'HIGH TABLE', focusBtn: 'BEGIN', focus: 'IN SERVICE', rest: 'RECESS',
      hi: 'EXEMPLARY', mid: 'ALIGNED', lo: 'PENDING', emptyTitle: 'No open contracts.', sleepTag: 'SANCTUARY',
      trophyTitle: 'CONTRACT MET', shieldMsg: 'Sanctuary active.', doneToast: 'Settled',
      ranks: ['Initiate', 'Associate', 'Marker', 'Adjudicator', 'High Table']
    }),
    'liquid-obsidian': mk('liquid-obsidian', 'Symbiote', 'Obsidian gloss • monochrome contour', '#E4E4E7', '#8A94A3', '#030304', 'none', 'relay', '919623761_1798430126104008', {
      toast: 'SYMBIOTE', sub: 'MONOLITH', focusBtn: 'BOND', focus: 'BONDED', rest: 'DORMANT',
      hi: 'LETHAL', mid: 'ACTIVE', lo: 'READY', emptyTitle: 'Path clear.', sleepTag: 'HIBERNATE',
      trophyTitle: 'COMPLETE', shieldMsg: 'Focus locked.', doneToast: 'Done',
      ranks: ['Host', 'Bonded', 'Riot', 'Apex', 'Lethal']
    }),
    'swiss-horology': mk('swiss-horology', 'Swiss Horology', 'Côtes de Genève • 60-tick dial', '#D4B48C', '#9898A0', '#0E0C10', 'none', 'tick', '823639325_1798430147751238', {
      toast: 'CHRONO', sub: 'CALIBRE V10', focusBtn: 'WIND', focus: 'RUNNING', rest: 'RESERVE',
      hi: 'FULL WIND', mid: 'STEADY', lo: 'WINDING', emptyTitle: 'Movement clear.', sleepTag: 'RESERVE',
      trophyTitle: 'COSC CERTIFIED', shieldMsg: 'Precision timing active.', doneToast: 'Locked',
      ranks: ['Apprentice', 'Calibre', 'Chrono', 'Tourbillon', 'Master']
    }),
    'rangefinder-brass': mk('rangefinder-brass', 'Rangefinder M', 'Vulcanite grain • 9-blade iris', '#DCDCE0', '#C43232', '#09090A', 'none', 'shutter', '223685114_1798430149294206', {
      toast: 'OPTICS', sub: 'RANGEFINDER', focusBtn: 'SHUTTER', focus: 'IN FOCUS', rest: 'DARKROOM',
      hi: 'F/1.4', mid: 'EXPOSED', lo: 'METER', emptyTitle: 'Frame clear.', sleepTag: 'DARKROOM',
      trophyTitle: 'SHARP FRAME', shieldMsg: 'Exposure locked.', doneToast: 'Captured',
      ranks: ['35mm', 'Summicron', 'Noctilux', 'Maestro', 'Monochrom']
    }),
    'nixie-lab': mk('nixie-lab', 'Nixie Lab', 'Dark bakelite • warm cathode tube bar', '#CC7226', '#D4A13B', '#0C0907', 'none', 'relay', '498502220_1798430154962063', {
      toast: 'LAB BENCH', sub: 'VACUUM TUBE', focusBtn: 'POWER ON', focus: 'CATHODE', rest: 'COOL DOWN',
      hi: 'PEAK VOLT', mid: 'WARM', lo: 'PREHEAT', emptyTitle: 'Circuits idle.', sleepTag: 'STANDBY',
      trophyTitle: 'FULL VOLTAGE', shieldMsg: 'Lab locked.', doneToast: 'Closed',
      ranks: ['Filament', 'Cathode', 'Triode', 'Oscillator', 'Lab Master']
    }),
    'titanium-studio': mk('titanium-studio', 'Titanium Studio', 'Brushed titanium • precision hairline', '#E8E8EC', '#4C84D4', '#0E0F13', 'none', 'tick', '836804920_1798430168831264', {
      toast: 'STUDIO PRO', sub: 'GRADE-5 OS', focusBtn: 'BEGIN', focus: 'DEEP WORK', rest: 'BREAK',
      hi: 'OPTIMAL', mid: 'ON TRACK', lo: 'READY', emptyTitle: 'Workspace clear.', sleepTag: 'RECOVERY',
      trophyTitle: 'COMPLETE', shieldMsg: 'Studio active.', doneToast: 'Done',
      ranks: ['Core', 'Pro', 'Max', 'Ultra', 'Studio']
    }),
    'event-horizon': mk('event-horizon', 'Event Horizon', 'Void obsidian • accretion orbit', '#D49547', '#8A94A3', '#030305', 'starfield', 'tick', '91468674_1798430174738044', {
      toast: 'ENDURANCE', sub: 'RELATIVITY', focusBtn: 'ENTER ORBIT', focus: 'DILATION', rest: 'CRYO',
      hi: 'HORIZON', mid: 'ORBITING', lo: 'DRIFT', emptyTitle: 'Void clear.', sleepTag: 'CRYO SLEEP',
      trophyTitle: 'TRAJECTORY SET', shieldMsg: 'Dilation active.', doneToast: 'Locked',
      ranks: ['Ranger', 'Lander', 'Endurance', 'Horizon', 'Singularity']
    }),
    'damascus-forge': mk('damascus-forge', 'Beskar Forge', 'Damascus waves • forge ember edge', '#C85B26', '#9898A0', '#0C0A09', 'forge-embers', 'blade', '935073932_1798430183862693', {
      toast: 'THE FORGE', sub: 'BESKAR', focusBtn: 'STRIKE', focus: 'TEMPERING', rest: 'QUENCH',
      hi: 'BESKAR', mid: 'FORGING', lo: 'HEATING', emptyTitle: 'Anvil ready.', sleepTag: 'REST',
      trophyTitle: 'PURE BESKAR', shieldMsg: 'Forge locked.', doneToast: 'Tempered',
      ranks: ['Foundling', 'Armorer', 'Hunter', 'Signet', 'Mandalore']
    }),
    'obsidian-iron': mk('obsidian-iron', 'Obsidian & Iron', 'Basalt slate • ember & frost polygon', '#B83232', '#7FAAD4', '#08080A', 'forge-embers', 'relay', '889366442_1798430194760178', {
      toast: 'OBSIDIAN', sub: 'BASALT', focusBtn: 'IGNITE', focus: 'UNBROKEN', rest: 'FROST REST',
      hi: 'MOLTEN', mid: 'FORGED', lo: 'COLD', emptyTitle: 'Realm clear.', sleepTag: 'REST',
      trophyTitle: 'UNBROKEN', shieldMsg: 'Gates sealed.', doneToast: 'Done',
      ranks: ['Thrall', 'Warrior', 'Valkyrie', 'Jarl', 'Legend']
    }),
    'amber-dune': mk('amber-dune', 'Dune Arrakis', 'Sandstone • rising sun bar', '#D49428', '#B46A20', '#100B06', 'none', 'tick', '943101150_1798430199738531', {
      toast: 'MERIDIAN', sub: 'DESERT', focusBtn: 'BEGIN', focus: 'HIGH SUN', rest: 'SHADE',
      hi: 'ZENITH', mid: 'RISING', lo: 'DAWN', emptyTitle: 'Dunes calm.', sleepTag: 'REST',
      trophyTitle: 'COMPLETE', shieldMsg: 'Deep work active.', doneToast: 'Done',
      ranks: ['Walker', 'Fremen', 'Fedaykin', 'Naib', 'Ascendant']
    }),
    'kyoto-bamboo': mk('kyoto-bamboo', 'Kyoto Bamboo', 'Muted sage • enso ink ring', '#7CB896', '#C8B48E', '#070B08', 'bamboo-leaves', 'tick', '817078262_1798430209336654', {
      toast: 'SANCTUARY', sub: 'STILLNESS', focusBtn: 'BEGIN', focus: 'MINDFUL', rest: 'BREATHE',
      hi: 'SERENE', mid: 'BALANCED', lo: 'READY', emptyTitle: 'Garden calm.', sleepTag: 'DEEP CALM',
      trophyTitle: 'HARMONY', shieldMsg: 'Guard your peace.', doneToast: 'Noted',
      ranks: ['Seed', 'Sprout', 'Bamboo', 'Ronin', 'Master']
    }),
    'abyssal-monarch': mk('abyssal-monarch', 'Shadow Monarch', 'Sharp obsidian • 4-sided diamond gauge', '#9368D9', '#3BAAC2', '#06040C', 'shadow-smoke', 'system', '698174980_1798430219390502', {
      toast: '[ SYSTEM ]', sub: 'PLAYER ACTIVE', focusBtn: 'ARISE', focus: 'ARISE', rest: 'RECOVERY',
      hi: 'S-RANK', mid: 'LEVELING', lo: 'QUEST', emptyTitle: 'Cleared.', sleepTag: 'HP RESTORE',
      trophyTitle: '[ LEVEL UP ]', shieldMsg: 'Penalty blocked.', doneToast: 'Quest clear',
      ranks: ['E-Rank', 'C-Rank', 'A-Rank', 'S-Rank', 'Monarch']
    })
  };

  const getConcept = () => document.documentElement.getAttribute('data-concept') || 'none';
  const getTheme = (c) => THEMES[c || getConcept()] || THEMES.none;
  const getMeta = (c) => (document.documentElement.getAttribute('data-voice') === 'standard' ? STD_META : (getTheme(c).meta || STD_META));
  const getCatalog = () => Object.entries(THEMES).map(([id, v]) => ({ id, ...v }));

  function getRankInfo(xpRaw, cOverride) {
    const xp = Math.max(0, Number(xpRaw || 0));
    const ranks = getMeta(cOverride).ranks || STD_META.ranks;
    const level = Math.floor(xp / 250) + 1;
    const tierIdx = Math.min(ranks.length - 1, Math.floor((level - 1) / 2));
    return { xp, level, title: ranks[tierIdx] || 'Starter', nextPct: Math.round(((xp % 250) / 250) * 100), xpToNext: 250 - (xp % 250) };
  }

  const clamp = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rid = () => `ng${Math.random().toString(36).slice(2, 7)}`;
  const seededRand = (seed) => { let s = Math.abs(Math.floor(Number(seed) || 1)) % 2147483647 || 137; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
  const polar = (cx, cy, r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }; };
  const arc = (cx, cy, r, a0, a1) => {
    if (Math.abs(a1 - a0) < 0.4) return '';
    const end = Math.abs(a1 - a0) >= 360 ? a0 + 359.98 : a1;
    const s = polar(cx, cy, r, end); const e = polar(cx, cy, r, a0);
    return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${Math.abs(end - a0) > 180 ? 1 : 0} 0 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };

  function buildWebSvg(seed, w = 148, h = 148) {
    const rnd = seededRand(seed);
    const spokes = 6 + Math.floor(rnd() * 3);
    const rings = 4 + Math.floor(rnd() * 2);
    const maxR = Math.min(w, h) * 0.96;
    const angs = Array.from({ length: spokes }, (_, i) => Math.max(0, Math.min(90, (i / Math.max(1, spokes - 1)) * 90 + (rnd() - 0.5) * 7))).sort((a, b) => a - b);
    let out = '';
    const rPts = Array.from({ length: rings }, (_, r) => {
      const rb = ((r + 1) / rings) * maxR * (0.86 + rnd() * 0.14);
      return angs.map((d) => { const rad = (d * Math.PI) / 180; return { x: Math.cos(rad) * rb, y: Math.sin(rad) * rb }; });
    });
    angs.forEach((d) => {
      const rad = (d * Math.PI) / 180;
      out += `<line x1="0" y1="0" x2="${(Math.cos(rad) * maxR).toFixed(1)}" y2="${(Math.sin(rad) * maxR).toFixed(1)}" stroke="rgba(226,232,240,0.42)" stroke-width="0.75"/>`;
    });
    rPts.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]; const b = pts[i + 1];
        out += `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${((a.x + b.x) * 0.36).toFixed(1)} ${((a.y + b.y) * 0.36).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="rgba(226,232,240,0.34)" stroke-width="0.68" fill="none"/>`;
      }
    });
    return `<svg viewBox="0 0 ${w} ${h}" fill="none">${out}</svg>`;
  }

  function renderCrest(cIn, sz = 22) {
    const c = cIn || getConcept();
    const map = {
      'f1-pitwall': '<path d="M3 16l3.5-8h11L21 16" stroke="#D93838" stroke-width="1.7" fill="none" stroke-linecap="round"/><line x1="7" y1="12" x2="17" y2="12" stroke="#D4B44C" stroke-width="1.5"/>',
      'porsche-gt': '<path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6l7-3z" stroke="#93C442" stroke-width="1.5" fill="rgba(147,196,66,0.12)"/><line x1="12" y1="8" x2="12" y2="16" stroke="#C84040" stroke-width="1.4"/>',
      'f22-stealth': '<polygon points="12,3 19.5,16 12,13 4.5,16" stroke="#39AD85" stroke-width="1.6" fill="rgba(57,173,133,0.12)"/>',
      'mission-control': '<circle cx="12" cy="12" r="6" stroke="#5BA9E6" stroke-width="1.4" fill="none"/><ellipse cx="12" cy="12" rx="9.5" ry="3.4" transform="rotate(-22 12 12)" stroke="#CBD5E1" stroke-width="1.2" fill="none"/>',
      'spider-man': '<circle cx="12" cy="12" r="2.8" stroke="#C43B3B" stroke-width="1.5" fill="none"/><path d="M12 9V4M9.5 10.5L5.5 7M14.5 10.5L18.5 7M9.5 13.5L5.5 17M14.5 13.5L18.5 17M12 15v5" stroke="#E2E8F0" stroke-width="1.2" stroke-linecap="round"/>',
      'crimson-alloy': '<circle cx="12" cy="12" r="8" stroke="#D4A64A" stroke-width="1.5" fill="none"/><polygon points="12,7 16.5,15 7.5,15" stroke="#5BA9E6" stroke-width="1.4" fill="rgba(91,169,230,0.18)"/>',
      'crimson-tactical': '<line x1="5" y1="5" x2="19" y2="19" stroke="#C7C7CC" stroke-width="1.6" stroke-linecap="round"/><line x1="19" y1="5" x2="5" y2="19" stroke="#B83232" stroke-width="1.8" stroke-linecap="round"/>',
      'noir-kevlar': '<path d="M3.5 12l4-2 4.5 2.5 4.5-2.5 4 2-4.5 3-4 3.5-4-3.5z" stroke="#B8C0CA" stroke-width="1.4" fill="rgba(196,130,49,0.14)"/>',
      'velvet-coin': '<circle cx="12" cy="12" r="7.5" stroke="#C8B48E" stroke-width="1.5" fill="none"/><circle cx="12" cy="12" r="3.5" stroke="#8F223B" stroke-width="1.2" fill="none"/>',
      'swiss-horology': '<circle cx="12" cy="12" r="7.5" stroke="#D4B48C" stroke-width="1.5" fill="none"/><path d="M12 7.5v4.5l3 2" stroke="#D4B48C" stroke-width="1.5" stroke-linecap="round" fill="none"/>',
      'rangefinder-brass': '<circle cx="12" cy="12" r="7.5" stroke="#DCDCE0" stroke-width="1.4" fill="none"/><circle cx="12" cy="12" r="2.6" fill="#C43232"/>',
      'abyssal-monarch': '<polygon points="12,3 21,12 12,21 3,12" stroke="#9368D9" stroke-width="1.6" fill="rgba(59,170,194,0.14)"/><polygon points="12,8 16,12 12,16 8,12" stroke="#3BAAC2" stroke-width="1.1" fill="none"/>'
    };
    return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true">${map[c] || '<polygon points="12,3.5 20.5,12 12,20.5 3.5,12" stroke="#C8B48E" stroke-width="1.5" fill="none"/><circle cx="12" cy="12" r="2" fill="#4D9E81"/>'}</svg>`;
  }

  function renderSymbol(kind, conceptOverride, size = 20) {
    const c = conceptOverride || getConcept();
    const th = getTheme(c);
    const p = th.dot || '#C8B48E';
    const s = th.sec || '#4D9E81';

    const fitnessByTheme = {
      'f1-pitwall': `<path d="M3 15h3l2-5h8l2 5h3" stroke="${p}" stroke-width="1.8" stroke-linecap="round"/><circle cx="7.5" cy="16.5" r="2.2" stroke="#F4F5F7" stroke-width="1.4"/><circle cx="16.5" cy="16.5" r="2.2" stroke="#F4F5F7" stroke-width="1.4"/><path d="M10 7h4" stroke="${s}" stroke-width="1.8" stroke-linecap="round"/>`,
      'porsche-gt': `<path d="M12 3l7 3v6c0 4.8-3 7.8-7 9-4-1.2-7-4.2-7-9V6l7-3z" stroke="${p}" stroke-width="1.6" fill="rgba(147,196,66,0.12)"/><path d="M12 7.5v9M8.5 11.5h7" stroke="${s}" stroke-width="1.5" stroke-linecap="round"/>`,
      'f22-stealth': `<polygon points="12,3 20,13 15,14 12,21 9,14 4,13" stroke="${p}" stroke-width="1.6" fill="rgba(57,173,133,0.14)"/><circle cx="12" cy="12" r="1.8" fill="${s}"/>`,
      'mission-control': `<path d="M12 3c3.5 3.2 4.5 7.5 3.2 12.5l-3.2 2.5-3.2-2.5C7.5 10.5 8.5 6.2 12 3z" stroke="${p}" stroke-width="1.6" fill="rgba(91,169,230,0.14)"/><path d="M9.5 18.5L8 21M14.5 18.5L16 21" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>`,
      'spider-man': `<circle cx="12" cy="12" r="3" stroke="${p}" stroke-width="1.6"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2" stroke="#E2E8F0" stroke-width="1.25" stroke-linecap="round"/>`,
      'crimson-alloy': `<circle cx="12" cy="12" r="8.2" stroke="${p}" stroke-width="1.6"/><circle cx="12" cy="12" r="4.2" stroke="${s}" stroke-width="1.5"/><circle cx="12" cy="12" r="1.6" fill="${s}"/>`,
      'crimson-tactical': `<path d="M4 10h3v4H4zM17 10h3v4h-3zM7 11.2h10v1.6H7z" fill="#C7C7CC"/><path d="M19 4L5 20" stroke="${p}" stroke-width="1.8" stroke-linecap="round"/>`,
      'noir-kevlar': `<path d="M3 12l4.5-2.6L12 12.2l4.5-2.8L21 12l-4.8 3.2L12 20l-4.2-4.8L3 12z" stroke="${p}" stroke-width="1.5" fill="rgba(196,130,49,0.14)"/>`,
      'velvet-coin': `<circle cx="12" cy="12" r="8" stroke="${p}" stroke-width="1.6"/><circle cx="12" cy="12" r="4.6" stroke="${s}" stroke-width="1.3"/><path d="M12 8v8" stroke="${p}" stroke-width="1.4"/>`,
      'swiss-horology': `<circle cx="12" cy="12" r="8" stroke="${p}" stroke-width="1.6"/><path d="M12 7v5l3.5 2.2" stroke="${p}" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.5" fill="${s}"/>`,
      'rangefinder-brass': `<circle cx="12" cy="12" r="7.8" stroke="${p}" stroke-width="1.6"/><path d="M12 4.2v3.2M12 16.6v3.2M4.2 12h3.2M16.6 12h3.2" stroke="#E4E4E7" stroke-width="1.3"/><circle cx="12" cy="12" r="2.6" fill="${s}"/>`,
      'nixie-lab': `<rect x="7.5" y="4" width="9" height="15" rx="4.5" stroke="${p}" stroke-width="1.6"/><path d="M10 15V9.5M14 15V9.5M9 19h6" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>`,
      'titanium-studio': `<rect x="3.5" y="9.5" width="3" height="5" rx="1" fill="${p}"/><rect x="17.5" y="9.5" width="3" height="5" rx="1" fill="${p}"/><line x1="6.5" y1="12" x2="17.5" y2="12" stroke="${s}" stroke-width="2.2"/>`,
      'event-horizon': `<circle cx="12" cy="12" r="5" fill="#050608" stroke="${p}" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-18 12 12)" stroke="${s}" stroke-width="1.3"/>`,
      'damascus-forge': `<path d="M5 18L19 6" stroke="${p}" stroke-width="2.2" stroke-linecap="round"/><path d="M14 5l5 5" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/><circle cx="7.5" cy="16.5" r="2" fill="${s}"/>`,
      'obsidian-iron': `<polygon points="12,3 19.5,7.5 19.5,16.5 12,21 4.5,16.5 4.5,7.5" stroke="${p}" stroke-width="1.6" fill="rgba(184,50,50,0.12)"/><path d="M8.5 12h7" stroke="${s}" stroke-width="1.8"/>`,
      'amber-dune': `<path d="M3 16.5h18" stroke="${p}" stroke-width="1.6"/><path d="M6.5 16.5a5.5 5.5 0 0 1 11 0" stroke="${s}" stroke-width="1.8"/><path d="M12 4v3.2" stroke="${p}" stroke-width="1.6" stroke-linecap="round"/>`,
      'kyoto-bamboo': `<circle cx="12" cy="12" r="7.8" stroke="${p}" stroke-width="2.1" stroke-dasharray="40 9" stroke-linecap="round"/><path d="M9.5 14.5l5-5" stroke="${s}" stroke-width="1.5" stroke-linecap="round"/>`,
      'abyssal-monarch': `<polygon points="12,2.5 21.5,12 12,21.5 2.5,12" stroke="${p}" stroke-width="1.7" fill="rgba(147,104,217,0.14)"/><polygon points="12,7.5 16.5,12 12,16.5 7.5,12" stroke="${s}" stroke-width="1.3"/>`
    };
    const body = kind === 'fitness'
      ? (fitnessByTheme[c] || `<rect x="3.5" y="9.5" width="3" height="5" rx="1" fill="${p}"/><rect x="17.5" y="9.5" width="3" height="5" rx="1" fill="${p}"/><line x1="6.5" y1="12" x2="17.5" y2="12" stroke="${s}" stroke-width="2.2"/>`)
      : kind === 'check'
        ? `<path d="M5 12.5l4.5 4.5L19 7" stroke="${p}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<circle cx="12" cy="12" r="7.5" stroke="${p}" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5" fill="${s}"/>`;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true">${body}</svg>`;
  }

  function renderGauge(pctRaw, opts = {}) {
    const pct = clamp(pctRaw);
    const concept = opts.concept || getConcept();
    const size = opts.size || 108;
    const meta = getMeta(concept);
    const id = rid();
    const txt = esc(opts.centerText !== undefined ? opts.centerText : `${Math.round(pct)}%`);
    const sub = esc(opts.subText !== undefined ? opts.subText : (pct >= 80 ? meta.hi : pct >= 40 ? meta.mid : meta.lo));

    if (concept === 'crimson-alloy') {
      let ticks = ''; let coils = '';
      for (let i = 0; i < 60; i += 2) {
        const maj = i % 10 === 0;
        const p1 = polar(60, 60, maj ? 48 : 51.5, i * 6);
        const p2 = polar(60, 60, 55, i * 6);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${maj ? '#D4A64A' : 'rgba(91,169,230,0.34)'}" stroke-width="${maj ? 1.2 : 0.7}"/>`;
      }
      const lit = Math.ceil((pct / 100) * 10);
      for (let i = 0; i < 10; i++) {
        coils += `<path d="${arc(60, 60, 40, i * 36 + 5, i * 36 + 30)}" fill="none" stroke="${i < lit ? '#5BA9E6' : 'rgba(91,169,230,0.16)'}" stroke-width="6.5"/>`;
      }
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="56.5" fill="#0B0C10" stroke="#7F1D1D" stroke-width="1.8"/>
        ${ticks}${coils}
        <polygon points="60,29 87,76 33,76" fill="rgba(91,169,230,0.08)" stroke="#5BA9E6" stroke-width="1.2"/>
        <circle cx="60" cy="60" r="19" fill="#0B0C10" stroke="#D4A64A" stroke-width="1.2"/>
        <text x="60" y="59" text-anchor="middle" fill="#F4F5F7" font-family="var(--font-mono)" font-weight="700" font-size="14">${txt}</text>
        <text x="60" y="70" text-anchor="middle" fill="#D4A64A" font-family="var(--font-mono)" font-weight="700" font-size="5.6" letter-spacing="0.8">${sub}</text>
      </svg>`;
    }

    if (concept === 'abyssal-monarch') {
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs><linearGradient id="${id}dm" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#9368D9"/><stop offset="100%" stop-color="#3BAAC2"/></linearGradient></defs>
        <polygon points="60,6 114,60 60,114 6,60" fill="rgba(7,5,14,0.92)" stroke="rgba(147,104,217,0.38)" stroke-width="1.2"/>
        <polygon points="60,13 107,60 60,107 13,60" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="5"/>
        <polygon points="60,13 107,60 60,107 13,60" fill="none" stroke="url(#${id}dm)" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - pct).toFixed(2)}"/>
        <polygon points="60,24 96,60 60,96 24,60" fill="none" stroke="rgba(59,170,194,0.38)" stroke-width="0.9" stroke-dasharray="5 3"/>
        <text x="60" y="59" text-anchor="middle" fill="#F4F5F7" font-family="var(--font-mono)" font-weight="800" font-size="16">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#3BAAC2" font-family="var(--font-mono)" font-weight="700" font-size="5.6">${sub}</text>
      </svg>`;
    }

    if (concept === 'f1-pitwall') {
      const lit = Math.round((pct / 100) * 24);
      let leds = '';
      for (let i = 0; i < 24; i++) {
        const col = i >= 19 ? '#DC2626' : i >= 14 ? '#EAB308' : '#22C55E';
        leds += `<path d="${arc(60, 60, 44, -132 + i * 11, -132 + i * 11 + 7)}" fill="none" stroke="${i < lit ? col : 'rgba(255,255,255,0.10)'}" stroke-width="7.5"/>`;
      }
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0A0B0F" stroke="rgba(217,56,56,0.42)" stroke-width="1.2"/>
        ${leds}
        <text x="60" y="58" text-anchor="middle" fill="#FFF" font-family="var(--font-tech)" font-style="italic" font-weight="800" font-size="20">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#D93838" font-family="var(--font-mono)" font-weight="700" font-size="6.4">${sub}</text>
      </svg>`;
    }

    const th = getTheme(concept);
    const fg = th.dot || '#C8B48E';
    const sc = th.sec || '#4D9E81';
    const va = arc(60, 60, 43, concept === 'porsche-gt' ? -135 : 0, (concept === 'porsche-gt' ? -135 : 0) + Math.max(2, pct * (concept === 'porsche-gt' ? 2.7 : 3.6)));
    return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
      <circle cx="60" cy="60" r="53" fill="rgba(8,9,13,0.86)" stroke="rgba(var(--primary-rgb),0.32)" stroke-width="1.2"/>
      <circle cx="60" cy="60" r="43" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="6.5"/>
      <circle cx="60" cy="60" r="34" fill="none" stroke="${sc}" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 5"/>
      ${va ? `<path d="${va}" fill="none" stroke="${fg}" stroke-width="6.5" stroke-linecap="round"/>` : ''}
      <text x="60" y="59" text-anchor="middle" fill="#F4F5F7" font-family="var(--font-display)" font-weight="700" font-size="18">${txt}</text>
      <text x="60" y="72" text-anchor="middle" fill="${fg}" font-family="var(--font-mono)" font-size="6" font-weight="700">${sub}</text>
    </svg>`;
  }

  function renderBar(pctRaw, cOverride) {
    const pct = clamp(pctRaw);
    const c = cOverride || getConcept();
    if (c === 'crimson-tactical') {
      const lit = Math.round((pct / 100) * 10);
      return `<div class="nx-mag-frame">${Array.from({ length: 10 }, (_, i) => `<span class="nx-mag-round ${i < lit ? (i === lit - 1 ? 'loaded tracer' : 'loaded') : ''}"></span>`).join('')}</div>`;
    }
    if (c === 'f1-pitwall' || c === 'porsche-gt') {
      const lit = Math.round((pct / 100) * 16);
      return `<div class="nx-bar-f1">${Array.from({ length: 16 }, (_, i) => `<span class="nx-f1-cell ${i < lit ? (i >= 13 ? 'lit red' : i >= 9 ? 'lit amb' : 'lit') : ''}"></span>`).join('')}</div>`;
    }
    if (c === 'crimson-alloy') {
      const lit = Math.round((pct / 100) * 12);
      return `<div class="nx-bar-stark">${Array.from({ length: 12 }, (_, i) => `<span class="${i < lit ? 'lit' : ''}"></span>`).join('')}</div>`;
    }
    if (c === 'abyssal-monarch') return `<div class="nx-bar-system"><div class="nx-bar-system-fill" style="width:${pct}%;"></div></div>`;
    if (c === 'spider-man') return `<div class="nx-bar-web"><div class="nx-bar-web-fill" style="width:${pct}%;"></div><span class="nx-bar-web-node" style="left:${pct}%;"></span></div>`;
    if (c === 'swiss-horology' || c === 'rangefinder-brass' || c === 'velvet-coin') return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${pct}%;"></div><div class="nx-bar-horo-ticks"><span>E</span><span>½</span><span>F</span></div></div>`;
    if (c === 'mission-control' || c === 'f22-stealth' || c === 'noir-kevlar') return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${pct}%;"></div><span class="nx-bar-caret" style="left:${pct}%;"></span></div>`;
    if (c === 'amber-dune' || c === 'event-horizon' || c === 'damascus-forge') return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${pct}%;"></div><span class="nx-bar-sun" style="left:${pct}%;"></span></div>`;
    if (c === 'nixie-lab' || c === 'obsidian-iron') return `<div class="nx-bar-tube"><div class="nx-bar-tube-fill" style="width:${pct}%;"></div></div>`;
    return `<div class="score-bar-track"><div class="score-bar-fill" style="width:${pct}%;"></div></div>`;
  }

  function renderBlueprint(cOverride) {
    const c = cOverride || getConcept();
    if (c === 'f1-pitwall') {
      return '<div class="nx-blueprint-layer"><svg viewBox="0 0 240 160" fill="none"><path d="M36 122 C18 62 78 22 140 36 C198 48 222 18 214 78 C206 130 156 96 134 128 C110 152 54 148 36 122 Z" stroke="rgba(255,255,255,0.16)" stroke-width="4"/><path d="M36 122 C18 62 78 22 140 36 C198 48 222 18 214 78 C206 130 156 96 134 128 C110 152 54 148 36 122 Z" stroke="#D93838" stroke-width="2" stroke-dasharray="16 14" class="nx-bp-flow"/></svg></div>';
    }
    return '';
  }

  function renderCardProps(cOverride, seedIn = 1) {
    const c = cOverride || getConcept();
    const s = typeof seedIn === 'number' ? seedIn : String(seedIn).split('').reduce((a, ch) => a + ch.charCodeAt(0) * 5, 11);
    if (c === 'spider-man') {
      const corner = ['tl', 'tr', 'bl', 'br'][s % 4];
      return `<div class="nx-prop-layer"><div class="nx-prop-corner ${corner}" style="width:74px;height:74px;">${buildWebSvg(s * 17, 74, 74)}</div></div>`;
    }
    if (c === 'crimson-tactical') return '<div class="nx-prop-layer"><div class="nx-prop-slash"></div></div>';
    if (c === 'velvet-coin') return '<div class="nx-prop-layer"><div class="nx-prop-wax"></div></div>';
    if (c === 'crimson-alloy' || c === 'noir-kevlar' || c === 'f22-stealth' || c === 'abyssal-monarch') return '<div class="nx-prop-layer"><div class="nx-prop-brackets"></div></div>';
    return '';
  }

  let sfxCtx = null;
  function playThemeSfx(kind = 'tap') {
    try {
      if (window.FF?.Storage?.getState?.()?.settings?.soundProfile === 'silent') return;
      const th = getTheme();
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sfxCtx) sfxCtx = new Ctx();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.connect(gain); gain.connect(sfxCtx.destination);
      const t = th.sfx || 'tick';
      const base = kind === 'check' ? 680 : kind === 'toggle' ? 520 : 410;
      osc.type = (t === 'pit' || t === 'blade') ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(t === 'shutter' ? 140 : base * 0.72, now + 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.start(now); osc.stop(now + 0.07);
    } catch (_) {}
  }

  function triggerTransitionFx(cOverride) {
    const el = document.getElementById('nx-fx-transition');
    if (!el || document.documentElement.getAttribute('data-motion') === 'zero') return;
    el.className = `nx-fx-transition fx-${cOverride || getConcept()}`;
    void el.offsetWidth;
    el.classList.add('play');
    setTimeout(() => { el.className = 'nx-fx-transition hidden'; }, 340);
  }

  function playLaunchSequence(onComplete) {
    const stage = document.getElementById('nx-launch-stage');
    const c = getConcept();
    const th = getTheme(c);
    if (!stage || document.documentElement.getAttribute('data-motion') === 'zero' || c === 'none') {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    stage.className = `nx-launch-stage launch-${c}`;
    stage.classList.remove('hidden');

    if (c === 'f1-pitwall') {
      stage.innerHTML = `
        <div class="nx-f1-gantry"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="nx-f1-track-lanes">
          <div class="nx-f1-car c1"><img src="${th.sprite}" alt=""/><div class="nx-f1-plume"></div></div>
          <div class="nx-f1-car c2"><img src="${th.sprite}" alt=""/><div class="nx-f1-plume"></div></div>
          <div class="nx-f1-car c3"><img src="${th.sprite}" alt=""/><div class="nx-f1-plume"></div></div>
        </div>
        <div class="nx-launch-timer-echo">STINT LIVE</div>`;
      const lights = stage.querySelectorAll('.nx-f1-gantry span');
      lights.forEach((sp, i) => setTimeout(() => { sp.classList.add('red'); playThemeSfx('tap'); window.FF?.Utils?.haptic?.(8); }, 160 * (i + 1)));
      setTimeout(() => { lights.forEach((sp) => sp.classList.remove('red')); playThemeSfx('check'); window.FF?.Utils?.haptic?.(18); stage.classList.add('go-cars'); }, 1050);
      setTimeout(() => { stage.classList.add('show-timer'); }, 1380);
      setTimeout(() => { stage.className = 'nx-launch-stage hidden'; stage.innerHTML = ''; if (typeof onComplete === 'function') onComplete(); }, 1880);
      return;
    }

    if (th.sprite) {
      const label = c === 'mission-control' ? 'ORBIT BURN' : c === 'f22-stealth' ? 'ENGAGED' : 'LAUNCH';
      stage.innerHTML = `<div class="nx-launch-banner">${label}</div><div class="nx-solo-craft"><img src="${th.sprite}" alt=""/><div class="nx-craft-trail"></div></div>`;
      playThemeSfx('tap');
      setTimeout(() => { stage.classList.add('go-craft'); playThemeSfx('check'); }, 320);
      setTimeout(() => { stage.className = 'nx-launch-stage hidden'; stage.innerHTML = ''; if (typeof onComplete === 'function') onComplete(); }, 1180);
      return;
    }

    stage.innerHTML = `<div class="nx-launch-ring">${renderCrest(c, 42)}<div class="nx-launch-banner" style="border:none;background:none;padding:0;font-size:0.88rem;">${esc(getMeta(c).focus)}</div></div>`;
    playThemeSfx('check');
    setTimeout(() => { stage.className = 'nx-launch-stage hidden'; stage.innerHTML = ''; if (typeof onComplete === 'function') onComplete(); }, 820);
  }

  let lightBound = false;
  function bindOpticalLight() {
    if (lightBound) return;
    lightBound = true;
    document.addEventListener('pointermove', (e) => {
      document.documentElement.style.setProperty('--mx', `${((e.clientX / Math.max(1, window.innerWidth)) * 100).toFixed(1)}%`);
      document.documentElement.style.setProperty('--my', `${((e.clientY / Math.max(1, window.innerHeight)) * 100).toFixed(1)}%`);
    }, { passive: true });
  }

  let fxRaf = null;
  function mountEffects(cOverride) {
    bindOpticalLight();
    const concept = cOverride || getConcept();
    const theme = getTheme(concept);
    const motion = document.documentElement.getAttribute('data-motion') || 'cinema';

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
      if (!src) {
        vidEl.classList.remove('video-ready'); vidEl.pause(); vidEl.removeAttribute('src'); vidEl.removeAttribute('data-src');
      } else if (vidEl.getAttribute('data-src') !== src) {
        vidEl.classList.remove('video-ready');
        vidEl.setAttribute('data-src', src);
        vidEl.onloadeddata = () => vidEl.play().then(() => vidEl.classList.add('video-ready')).catch(() => {});
        vidEl.onerror = () => vidEl.classList.remove('video-ready');
        vidEl.src = src; vidEl.load();
      } else {
        vidEl.play().then(() => vidEl.classList.add('video-ready')).catch(() => {});
      }
    }

    const orb = document.getElementById('nx-center-orb-icon');
    if (orb) orb.innerHTML = STUDY_BOOK_SVG;

    const gp = document.getElementById('ambient-global-props');
    if (gp) {
      gp.innerHTML = concept === 'spider-man'
        ? `<div class="nx-global-web tr">${buildWebSvg(521, 156, 156)}</div><div class="nx-global-web bl">${buildWebSvg(631, 148, 148)}</div>`
        : '';
    }

    const canvas = document.getElementById('ambient-fx-canvas');
    if (!canvas) return;
    if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = null; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (motion === 'zero' || theme.fx === 'none') { ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); return; }

    const fx = theme.fx;
    const pts = Array.from({ length: fx === 'web-rain' ? 24 : 14 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      vy: fx === 'forge-embers' || fx === 'shadow-smoke' ? -(0.4 + Math.random() * 0.8) : 1 + Math.random() * 1.4,
      sz: 50 + Math.random() * 90, ph: Math.random() * 6.28
    }));

    let last = 0;
    const tick = (ts) => {
      fxRaf = requestAnimationFrame(tick);
      if (document.hidden || ts - last < 40) return;
      last = ts;
      const w = window.innerWidth; const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (fx === 'f1-smoke' || fx === 'shadow-smoke' || fx === 'cavern-mist' || fx === 'alpine-mist') {
        const col = fx === 'f1-smoke' ? '217,56,56' : fx === 'shadow-smoke' ? '147,104,217' : fx === 'alpine-mist' ? '147,196,66' : '148,163,184';
        pts.forEach((p) => {
          p.x -= fx === 'f1-smoke' ? 0.65 : 0.15;
          p.y += fx === 'shadow-smoke' ? p.vy : Math.sin(ts * 0.0008 + p.ph) * 0.25;
          if (p.x < -p.sz) p.x = w + p.sz;
          if (p.y < -p.sz) p.y = h + p.sz;
          const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.sz);
          g.addColorStop(0, `rgba(${col},0.10)`); g.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, 6.28); ctx.fill();
        });
      } else if (fx === 'web-rain' || fx === 'window-rain') {
        ctx.strokeStyle = 'rgba(200,210,225,0.20)'; ctx.lineWidth = 1;
        pts.forEach((p) => { p.y += p.vy * 4; if (p.y > h) { p.y = -18; p.x = Math.random() * w; } ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 1.5, p.y + 14); ctx.stroke(); });
      } else if (fx === 'forge-embers') {
        pts.forEach((p) => { p.y += p.vy * 1.4; if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; } ctx.fillStyle = 'rgba(217,119,6,0.45)'; ctx.fillRect(p.x, p.y, 2, 2); });
      } else if (fx === 'bamboo-leaves') {
        pts.forEach((p) => { p.y += p.vy * 0.7; p.x += Math.sin(ts * 0.001 + p.ph) * 0.4; if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; } ctx.fillStyle = 'rgba(124,184,150,0.42)'; ctx.fillRect(p.x, p.y, 6, 2); });
      }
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

  document.addEventListener('visibilitychange', () => {
    const v = document.getElementById('ambient-theme-video');
    if (!v) return;
    if (document.hidden) v.pause();
    else if (v.classList.contains('video-ready')) v.play().catch(() => {});
  });

  window.NexoraThemes = {
    THEMES, STUDY_BOOK_SVG, getConcept, getTheme, getMeta, getCatalog, getRankInfo,
    renderCrest, renderSymbol, renderGauge, renderBar, renderBlueprint, renderCardProps,
    playThemeSfx, triggerTransitionFx, playLaunchSequence, mountEffects, applyTheme
  };
})();
