/**
 * Nexora Bespoke Craft & Animation Engine (V9.0)
 * • All 20 Flagship Worlds wired to your exact local photos/ and Video/*.mp4 paths
 * • 20 Multi-layer SVG Precision Gauges + 20 Linear Bars + 20 Card Blueprints + 3D Corner Props
 * • Theme-Exclusive 120Hz Canvas Atmospheric FX (F1 Red Smoke, Swaying Webs, Forge Embers, Sonar, Rain, Ripples)
 */
(function () {
  'use strict';

  const THEMES = {
    'none': {
      name: 'Palette Pure', sub: 'Uses selected color palette', dot: '', sec: '', bg: '',
      animStyle: 'editorial', fx: 'none',
      meta: { toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'RECOVERY', hi: 'PEAK', mid: 'STEADY', lo: 'BUILD', emptyTitle: 'All clear for today.' }
    },
    'f1-pitwall': {
      name: 'Apex F1 Pitwall', sub: 'Wet kerb fade, carbon weave & red pit-flare smoke',
      dot: '#EF4444', sec: '#FACC15', bg: '#0F1014', animStyle: 'racing', fx: 'f1-smoke',
      briefing: 'assets/themes/f1-pitwall/photos/f1-pitwall-briefing.png',
      texture: 'assets/themes/f1-pitwall/photos/f1-pitwall-texture.png',
      wallpaper: 'assets/themes/f1-pitwall/photos/f1-pitwall-wallpaper.png',
      video: 'assets/themes/f1-pitwall/Video/526631198_1798430050859474.mp4',
      meta: { toast: 'RACE CONTROL', focus: 'STINT LIVE', rest: 'BOX BOX', hi: 'DRS OPEN', mid: 'PUSH LAP', lo: 'WARMUP', emptyTitle: 'Pitlane clear — no tasks pending.' }
    },
    'porsche-gt': {
      name: 'Porsche GT Track', sub: 'Alpine mist, perforated Alcantara & 270° Sport-Chrono',
      dot: '#A3E635', sec: '#EF4444', bg: '#0C0F12', animStyle: 'track', fx: 'alpine-mist',
      briefing: 'assets/themes/porsche-gt/photos/porsche-gt-briefing.png',
      texture: 'assets/themes/porsche-gt/photos/porsche-gt-texture.png',
      wallpaper: 'assets/themes/porsche-gt/photos/porsche-gt-wallpaper.png',
      video: 'assets/themes/porsche-gt/Video/359960753_1798430062308460.mp4',
      meta: { toast: 'DRIVE MODE', focus: 'TRACK PACE', rest: 'COOL LAP', hi: 'SPORT+', mid: 'SPORT', lo: 'NORMAL', emptyTitle: 'Circuit clear — open road ahead.' }
    },
    'f22-stealth': {
      name: 'F-22 Stealth Cockpit', sub: 'Radar-absorbent chamfer, sweep scope & target locks',
      dot: '#34D399', sec: '#FBBF24', bg: '#060B09', animStyle: 'tactical', fx: 'radar-blips',
      briefing: 'assets/themes/f22-stealth/photos/f22-stealth-briefing.png',
      texture: 'assets/themes/f22-stealth/photos/f22-stealth-texture.png',
      wallpaper: 'assets/themes/f22-stealth/photos/f22-stealth-wallpaper.png',
      video: 'assets/themes/f22-stealth/Video/509425501_1798430070019691.mp4',
      meta: { toast: 'TAC-ALERT', focus: 'ENGAGED', rest: 'STANDBY', hi: 'LOCKED', mid: 'TRACKING', lo: 'ARMING', emptyTitle: 'Airspace clear — zero targets.' }
    },
    'mission-control': {
      name: 'Mission Control', sub: 'Orbital limb fade, zero-G stars & docking telemetry',
      dot: '#38BDF8', sec: '#E2E8F0', bg: '#050C18', animStyle: 'orbital', fx: 'starfield',
      briefing: 'assets/themes/mission-control/photos/mission-control-briefing.png',
      texture: 'assets/themes/mission-control/photos/mission-control-texture.png',
      wallpaper: 'assets/themes/mission-control/photos/mission-control-wallpaper.png',
      video: 'assets/themes/mission-control/Video/486016363_1798430071833706.mp4',
      meta: { toast: 'FLIGHT DECK', focus: 'ORBIT BURN', rest: 'COAST', hi: 'ORBIT LOCK', mid: 'NOMINAL', lo: 'IGNITION', emptyTitle: 'All flight checks nominal.' }
    },
    'spider-man': {
      name: 'Spider-Man Stealth Web', sub: '3D hanging corner webs, ballistic weave & Spider-Sense',
      dot: '#EF4444', sec: '#38BDF8', bg: '#0B0B10', animStyle: 'web-snap', fx: 'web-rain',
      briefing: 'assets/themes/spider-man/photos/spider-man-briefing.png',
      texture: 'assets/themes/spider-man/photos/spider-man-texture.png',
      wallpaper: 'assets/themes/spider-man/photos/spider-man-wallpaper.png',
      video: 'assets/themes/spider-man/Video/538703893_1798430086724566.mp4',
      meta: { toast: 'SPIDER-SENSE', focus: 'WEB LOCK', rest: 'ROOFTOP', hi: 'CHARGED', mid: 'PATROL', lo: 'READY', emptyTitle: 'City quiet — no alerts.' }
    },
    'crimson-alloy': {
      name: 'Iron Man Stark Alloy', sub: 'Machined crimson-gold plates, Arc Reactor & HUD scan',
      dot: '#FBBF24', sec: '#38BDF8', bg: '#13090B', animStyle: 'hud-lock', fx: 'stark-motes',
      briefing: 'assets/themes/crimson-alloy/photos/crimson-alloy-briefing.png',
      texture: 'assets/themes/crimson-alloy/photos/crimson-alloy-texture.png',
      wallpaper: 'assets/themes/crimson-alloy/photos/crimson-alloy-wallpaper.png',
      video: 'assets/themes/crimson-alloy/Video/323803937_1798430090422131.mp4',
      meta: { toast: 'J.A.R.V.I.S.', focus: 'MARK 85', rest: 'RECHARGE', hi: '100% CORE', mid: 'ONLINE', lo: 'BOOTING', emptyTitle: 'All diagnostics green, sir.' }
    },
    'crimson-tactical': {
      name: 'Deadpool Merc Tactical', sub: 'Katana-sliced bevels, scuffed carbon & spark bursts',
      dot: '#DC2626', sec: '#E4E4E7', bg: '#11090B', animStyle: 'katana-slash', fx: 'katana-sparks',
      briefing: 'assets/themes/crimson-tactical/photos/crimson-tactical-briefing.png',
      texture: 'assets/themes/crimson-tactical/photos/crimson-tactical-texture.png',
      wallpaper: 'assets/themes/crimson-tactical/photos/crimson-tactical-wallpaper.png',
      video: 'assets/themes/crimson-tactical/Video/486070518_1798430112970818.mp4',
      meta: { toast: 'MAX EFFORT', focus: 'LOCKED IN', rest: 'CHIMICHANGA', hi: 'GODLIKE', mid: 'DOING OK', lo: 'WAKE UP', emptyTitle: 'Zero bounties left today.' }
    },
    'noir-kevlar': {
      name: 'WayneTech Batcave', sub: 'Bolted Kevlar armor, waterfall mist & sonar pulse',
      dot: '#CBD5E1', sec: '#D97706', bg: '#08090C', animStyle: 'sonar-heavy', fx: 'cavern-mist',
      briefing: 'assets/themes/noir-kevlar/photos/noir-kevlar-briefing.png',
      texture: 'assets/themes/noir-kevlar/photos/noir-kevlar-texture.png',
      wallpaper: 'assets/themes/noir-kevlar/photos/noir-kevlar-wallpaper.png',
      video: 'assets/themes/noir-kevlar/Video/786119825_1798430120716334.mp4',
      meta: { toast: 'WAYNETECH', focus: 'SONAR ACTIVE', rest: 'STANDBY', hi: 'SECURED', mid: 'SCANNING', lo: 'DARK', emptyTitle: 'Gotham sectors clear.' }
    },
    'velvet-coin': {
      name: 'Continental Noir', sub: 'Nero Marquina marble, 24k gold coins & crimson wax seals',
      dot: '#C9A86A', sec: '#9F1239', bg: '#0D0B0E', animStyle: 'noir-glide', fx: 'window-rain',
      briefing: 'assets/themes/velvet-coin/photos/velvet-coin-briefing.png',
      texture: 'assets/themes/velvet-coin/photos/velvet-coin-texture.png',
      wallpaper: 'assets/themes/velvet-coin/photos/velvet-coin-wallpaper.png',
      video: 'assets/themes/velvet-coin/Video/29552852_1798430120778544.mp4',
      meta: { toast: 'CONTINENTAL', focus: 'IN SERVICE', rest: 'RECESS', hi: 'EXEMPLARY', mid: 'ALIGNED', lo: 'PENDING', emptyTitle: 'No open contracts today.' }
    },
    'liquid-obsidian': {
      name: 'Venom Symbiote', sub: 'Liquid ferrofluid tendrils & stark silver-white sheen',
      dot: '#F4F4F5', sec: '#94A3B8', bg: '#030304', animStyle: 'symbiote-morph', fx: 'ferrofluid',
      briefing: 'assets/themes/liquid-obsidian/photos/liquid-obsidian-briefing.png',
      texture: 'assets/themes/liquid-obsidian/photos/liquid-obsidian-texture.png',
      wallpaper: 'assets/themes/liquid-obsidian/photos/liquid-obsidian-wallpaper.png',
      video: 'assets/themes/liquid-obsidian/Video/919623761_1798430126104008.mp4',
      meta: { toast: 'SYMBIOTE', focus: 'BONDED', rest: 'DORMANT', hi: 'LETHAL', mid: 'ACTIVE', lo: 'HUNGRY', emptyTitle: 'Nothing left in our path.' }
    },
    'swiss-horology': {
      name: 'Swiss Horology', sub: 'Côtes de Genève, skeleton gears & ticking escapement',
      dot: '#E2B887', sec: '#A1A1AA', bg: '#121014', animStyle: 'horology-tick', fx: 'gold-dust',
      briefing: 'assets/themes/swiss-horology/photos/swiss-horology-briefing.png',
      texture: 'assets/themes/swiss-horology/photos/swiss-horology-texture.png',
      wallpaper: 'assets/themes/swiss-horology/photos/swiss-horology-wallpaper.png',
      video: 'assets/themes/swiss-horology/Video/823639325_1798430147751238.mp4',
      meta: { toast: 'CHRONO', focus: 'ESCAPEMENT', rest: 'REST WIND', hi: 'FULL WIND', mid: 'CALIBRATED', lo: 'WINDING', emptyTitle: 'Movement calibrated & clear.' }
    },
    'rangefinder-brass': {
      name: 'Leica Optical Rangefinder', sub: 'Vulcanite leatherette, knurled brass & 9-blade iris',
      dot: '#E4E4E7', sec: '#DC2626', bg: '#0A0A0B', animStyle: 'shutter-snap', fx: 'optical-bokeh',
      briefing: 'assets/themes/rangefinder-brass/photos/rangefinder-brass-briefing.png',
      texture: 'assets/themes/rangefinder-brass/photos/rangefinder-brass-texture.png',
      wallpaper: 'assets/themes/rangefinder-brass/photos/rangefinder-brass-wallpaper.png',
      video: 'assets/themes/rangefinder-brass/Video/223685114_1798430149294206.mp4',
      meta: { toast: 'OPTICS', focus: 'IN FOCUS', rest: 'DARKROOM', hi: 'F/1.4 SHARP', mid: 'EXPOSED', lo: 'METER', emptyTitle: 'Frame clear — ready to shoot.' }
    },
    'nixie-lab': {
      name: 'Nixie Vacuum-Tube Lab', sub: 'Oiled bakelite, chrome flip-switches & warm filaments',
      dot: '#E07A22', sec: '#FBBF24', bg: '#0D0A08', animStyle: 'tube-flicker', fx: 'tube-warmth',
      briefing: 'assets/themes/nixie-lab/photos/nixie-lab-briefing.png',
      texture: 'assets/themes/nixie-lab/photos/nixie-lab-texture.png',
      wallpaper: 'assets/themes/nixie-lab/photos/nixie-lab-wallpaper.png',
      video: 'assets/themes/nixie-lab/Video/498502220_1798430154962063.mp4',
      meta: { toast: 'LAB BENCH', focus: 'CATHODE ON', rest: 'COOL DOWN', hi: 'PEAK VOLT', mid: 'WARM', lo: 'PREHEAT', emptyTitle: 'Bench circuits idle.' }
    },
    'titanium-studio': {
      name: 'Titanium Studio Pro', sub: 'Anodized Grade-5 brushed metal & magnetic detents',
      dot: '#F4F4F5', sec: '#3B82F6', bg: '#111216', animStyle: 'magnetic-silk', fx: 'silver-sheen',
      briefing: 'assets/themes/titanium-studio/photos/titanium-studio-briefing.png',
      texture: 'assets/themes/titanium-studio/photos/titanium-studio-texture.png',
      wallpaper: 'assets/themes/titanium-studio/photos/titanium-studio-wallpaper.png',
      video: 'assets/themes/titanium-studio/Video/836804920_1798430168831264.mp4',
      meta: { toast: 'STUDIO PRO', focus: 'DEEP WORK', rest: 'BREAK', hi: 'OPTIMAL', mid: 'ON TRACK', lo: 'READY', emptyTitle: 'Workspace clear.' }
    },
    'event-horizon': {
      name: 'Gargantua Event Horizon', sub: 'Relativistic accretion glow & Endurance airlock UI',
      dot: '#E8A349', sec: '#94A3B8', bg: '#040406', animStyle: 'gravity-drift', fx: 'accretion-dust',
      briefing: 'assets/themes/event-horizon/photos/event-horizon-briefing.png',
      texture: 'assets/themes/event-horizon/photos/event-horizon-texture.png',
      wallpaper: 'assets/themes/event-horizon/photos/event-horizon-wallpaper.png',
      video: 'assets/themes/event-horizon/Video/91468674_1798430174738044.mp4',
      meta: { toast: 'ENDURANCE', focus: 'TIME DILATION', rest: 'CRYO', hi: 'HORIZON', mid: 'DRIFTING', lo: 'ORBIT', emptyTitle: 'Void clear — stay anchored.' }
    },
    'damascus-forge': {
      name: 'Mandalorian Beskar Forge', sub: 'Damascus steel ripples, T-visor bars & forge embers',
      dot: '#EA580C', sec: '#A1A1AA', bg: '#0E0C0B', animStyle: 'anvil-impact', fx: 'forge-embers',
      briefing: 'assets/themes/damascus-forge/photos/damascus-forge-briefing.png',
      texture: 'assets/themes/damascus-forge/photos/damascus-forge-texture.png',
      wallpaper: 'assets/themes/damascus-forge/photos/damascus-forge-wallpaper.png',
      video: 'assets/themes/damascus-forge/Video/935073932_1798430183862693.mp4',
      meta: { toast: 'THE FORGE', focus: 'TEMPERING', rest: 'QUENCH', hi: 'PURE BESKAR', mid: 'FORGING', lo: 'HEATING', emptyTitle: 'This is the Way — zero tasks left.' }
    },
    'obsidian-iron': {
      name: 'Volcanic Obsidian & Iron', sub: 'Cracked basalt stone, magma veins & frost steel',
      dot: '#DC2626', sec: '#93C5FD', bg: '#09090B', animStyle: 'seismic-heavy', fx: 'magma-ash',
      briefing: 'assets/themes/obsidian-iron/photos/obsidian-iron-briefing.png',
      texture: 'assets/themes/obsidian-iron/photos/obsidian-iron-texture.png',
      wallpaper: 'assets/themes/obsidian-iron/photos/obsidian-iron-wallpaper.png',
      video: 'assets/themes/obsidian-iron/Video/889366442_1798430194760178.mp4',
      meta: { toast: 'OBSIDIAN', focus: 'UNBROKEN', rest: 'EMBER REST', hi: 'MOLTEN', mid: 'FORGED', lo: 'COLD', emptyTitle: 'Stone quiet — realm clear.' }
    },
    'amber-dune': {
      name: 'Dune Arrakis', sub: 'Amber ridge dunes, blowing sand & spice dust motes',
      dot: '#F59E0B', sec: '#D97706', bg: '#140E08', animStyle: 'sand-drift', fx: 'desert-spice',
      briefing: 'assets/themes/amber-dune/photos/amber-dune-briefing.png',
      texture: 'assets/themes/amber-dune/photos/amber-dune-texture.png',
      wallpaper: 'assets/themes/amber-dune/photos/amber-dune-wallpaper.png',
      video: 'assets/themes/amber-dune/Video/943101150_1798430199738531.mp4',
      meta: { toast: 'MERIDIAN', focus: 'HIGH SUN', rest: 'SHADE', hi: 'ZENITH', mid: 'RISING', lo: 'DAWN', emptyTitle: 'Dunes calm — horizon clear.' }
    },
    'kyoto-bamboo': {
      name: 'Zen Kyoto Bamboo', sub: 'Washi paper, swaying bamboo shadows & water ripples',
      dot: '#86EFAC', sec: '#D4C4A8', bg: '#080C09', animStyle: 'zen-ripple', fx: 'bamboo-leaves',
      briefing: 'assets/themes/kyoto-bamboo/photos/kyoto-bamboo-briefing.png',
      texture: 'assets/themes/kyoto-bamboo/photos/kyoto-bamboo-texture.png',
      wallpaper: 'assets/themes/kyoto-bamboo/photos/kyoto-bamboo-wallpaper.png',
      video: 'assets/themes/kyoto-bamboo/Video/817078262_1798430209336654.mp4',
      meta: { toast: 'SANCTUARY', focus: 'MINDFUL', rest: 'BREATHE', hi: 'SERENE', mid: 'BALANCED', lo: 'BEGIN', emptyTitle: 'Garden peaceful — nothing pending.' }
    },
    'abyssal-monarch': {
      name: 'Shadow Monarch SYSTEM', sub: 'Obsidian crystal, shadow smoke & [ SYSTEM ] scanlines',
      dot: '#A855F7', sec: '#22D3EE', bg: '#07050D', animStyle: 'system-arise', fx: 'shadow-smoke',
      briefing: 'assets/themes/abyssal-monarch/photos/abyssal-monarch-briefing.png',
      texture: 'assets/themes/abyssal-monarch/photos/abyssal-monarch-texture.png',
      wallpaper: 'assets/themes/abyssal-monarch/photos/abyssal-monarch-wallpaper.png',
      video: 'assets/themes/abyssal-monarch/Video/698174980_1798430219390502.mp4',
      meta: { toast: '[ SYSTEM ]', focus: 'ARISE', rest: 'RECOVERY', hi: 'S-RANK', mid: 'LEVELING', lo: 'QUEST', emptyTitle: '[ SYSTEM ] Daily quests completed.' }
    }
  };

  const getConcept = () => document.documentElement.getAttribute('data-concept') || 'none';
  const getTheme = (c) => THEMES[c || getConcept()] || THEMES.none;
  const getMeta = (c) => getTheme(c).meta || THEMES.none.meta;
  const getCatalog = () => Object.entries(THEMES).map(([id, v]) => ({ id, ...v }));

  const clamp = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rid = () => `ng${Math.random().toString(36).slice(2, 7)}`;

  function polar(cx, cy, r, deg) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function arc(cx, cy, r, a0, a1) {
    if (Math.abs(a1 - a0) < 0.4) return '';
    const end = Math.abs(a1 - a0) >= 360 ? a0 + 359.98 : a1;
    const s = polar(cx, cy, r, end), e = polar(cx, cy, r, a0);
    return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${Math.abs(end - a0) > 180 ? 1 : 0} 0 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  }

  // --- 20 BESPOKE MULTI-LAYER SVG GAUGES ---
  function renderGauge(pctRaw, opts = {}) {
    const pct = clamp(pctRaw);
    const concept = opts.concept || getConcept();
    const size = opts.size || 108;
    const meta = getMeta(concept);
    const txt = esc(opts.centerText !== undefined ? opts.centerText : `${Math.round(pct)}%`);
    const sub = esc(opts.subText !== undefined ? opts.subText : (pct >= 80 ? meta.hi : pct >= 40 ? meta.mid : meta.lo));
    const id = rid();

    if (concept === 'f1-pitwall') {
      const lit = Math.round((pct / 100) * 24);
      let leds = '';
      for (let i = 0; i < 24; i++) {
        const a0 = -132 + i * 11, col = i >= 19 ? '#EF4444' : i >= 14 ? '#FACC15' : '#22C55E', on = i < lit;
        leds += `<path d="${arc(60, 60, 44, a0, a0 + 7.2)}" fill="none" stroke="${on ? col : 'rgba(255,255,255,0.10)'}" stroke-width="${on ? 8.5 : 7}"/>`;
      }
      const dArc = arc(60, 60, 32, -125, -125 + 2.5 * pct);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0D0E12" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        <path d="${arc(60, 60, 32, -125, 125)}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2.6"/>
        ${dArc ? `<path d="${dArc}" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>` : ''}
        ${leds}
        <text x="60" y="58" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-style="italic" font-weight="800" font-size="20">${txt}</text>
        <rect x="31" y="68" width="58" height="14" rx="2.5" fill="${pct >= 80 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}" stroke="${pct >= 80 ? '#22C55E' : '#EF4444'}" stroke-width="0.9"/>
        <text x="60" y="78" text-anchor="middle" fill="${pct >= 80 ? '#4ADE80' : '#FCA5A5'}" font-family="var(--font-mono)" font-weight="700" font-size="7" letter-spacing="0.8">${sub}</text>
      </svg>`;
    }

    if (concept === 'porsche-gt') {
      const ang = -135 + (pct / 100) * 270, tip = polar(60, 60, 37, ang), back = polar(60, 60, 9, ang + 180);
      let ticks = '';
      for (let i = 0; i <= 18; i++) {
        const a = -135 + i * 15, maj = i % 3 === 0, p1 = polar(60, 60, maj ? 41 : 45, a), p2 = polar(60, 60, 50, a);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${i >= 15 ? '#EF4444' : maj ? '#F4F4F5' : 'rgba(255,255,255,0.28)'}" stroke-width="${maj ? 1.8 : 0.9}"/>`;
      }
      const pwr = arc(60, 60, 44, -135, -135 + (pct / 100) * 270);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0C0F12" stroke="rgba(163,230,53,0.34)" stroke-width="1.2"/>
        <path d="${arc(60, 60, 44, 75, 135)}" fill="none" stroke="rgba(239,68,68,0.45)" stroke-width="5"/>
        ${pwr ? `<path d="${pwr}" fill="none" stroke="${pct >= 85 ? '#EF4444' : '#A3E635'}" stroke-width="4" stroke-linecap="round"/>` : ''}
        ${ticks}
        <line x1="${back.x.toFixed(1)}" y1="${back.y.toFixed(1)}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="5" fill="#1A1F24" stroke="#A3E635" stroke-width="1.4"/>
        <text x="60" y="88" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="800" font-size="14">${txt}</text>
        <text x="60" y="99" text-anchor="middle" fill="#A3E635" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'f22-stealth') {
      const va = arc(60, 60, 43, 0, Math.max(2, pct * 3.6)), bl = polar(60, 60, 29, pct * 3.1 + 30);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs><linearGradient id="${id}g" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#34D399" stop-opacity="0.38"/><stop offset="100%" stop-color="#34D399" stop-opacity="0"/></linearGradient></defs>
        <polygon points="18,6 102,6 114,18 114,102 102,114 18,114 6,102 6,18" fill="rgba(5,12,9,0.94)" stroke="rgba(52,211,153,0.34)" stroke-width="1"/>
        <circle cx="60" cy="60" r="43" fill="none" stroke="rgba(52,211,153,0.2)"/>
        <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(52,211,153,0.18)" stroke-dasharray="3 4"/>
        <line x1="17" y1="60" x2="103" y2="60" stroke="rgba(52,211,153,0.16)" stroke-width="0.9"/>
        <line x1="60" y1="17" x2="60" y2="103" stroke="rgba(52,211,153,0.16)" stroke-width="0.9"/>
        <g class="nx-radar-sweep"><path d="M60 60 L60 17 A43 43 0 0 1 98 42 Z" fill="url(#${id}g)"/></g>
        ${va ? `<path d="${va}" fill="none" stroke="#34D399" stroke-width="3.2"/>` : ''}
        <circle cx="${bl.x.toFixed(1)}" cy="${bl.y.toFixed(1)}" r="2.8" fill="#FBBF24"/>
        <text x="60" y="60" text-anchor="middle" fill="#D1FAE5" font-family="var(--font-mono)" font-weight="700" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#FBBF24" font-family="var(--font-mono)" font-size="6.8" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'mission-control') {
      let ticks = '';
      for (let i = 0; i < 36; i++) {
        const deg = i * 10, maj = i % 9 === 0, p1 = polar(60, 60, maj ? 45 : 49, deg), p2 = polar(60, 60, 53, deg);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${maj ? '#38BDF8' : 'rgba(226,232,240,0.28)'}" stroke-width="${maj ? 1.6 : 0.8}"/>`;
      }
      const cap = polar(60, 60, 39, pct * 3.6), va = arc(60, 60, 39, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs><clipPath id="${id}c"><circle cx="60" cy="60" r="33"/></clipPath></defs>
        <circle cx="60" cy="60" r="54" fill="rgba(5,12,24,0.9)" stroke="rgba(56,189,248,0.25)"/>
        <g class="nx-orbit-spin">${ticks}</g>
        <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(56,189,248,0.18)" stroke-width="1.8" stroke-dasharray="3 4"/>
        <ellipse cx="60" cy="87" rx="44" ry="21" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.45)" clip-path="url(#${id}c)"/>
        ${va ? `<path d="${va}" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>` : ''}
        <polygon points="${cap.x},${cap.y - 4.2} ${cap.x + 4.2},${cap.y} ${cap.x},${cap.y + 4.2} ${cap.x - 4.2},${cap.y}" fill="#FFF" stroke="#38BDF8" stroke-width="1.2"/>
        <text x="60" y="59" text-anchor="middle" fill="#EDF6FF" font-family="var(--font-mono)" font-weight="700" font-size="19">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#7DD3FC" font-family="var(--font-mono)" font-size="6.8" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'spider-man') {
      let spokes = '';
      for (let i = 0; i < 8; i++) {
        const p = polar(60, 60, 50, i * 45);
        spokes += `<line x1="60" y1="60" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="rgba(255,255,255,0.14)" stroke-width="0.9"/>`;
      }
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6)), va2 = arc(60, 60, 34, 180, 180 + Math.max(2, pct * 3.0));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="53" fill="#0B0B10" stroke="rgba(239,68,68,0.4)" stroke-width="1.2"/>
        ${spokes}
        <polygon points="60,22 87,33 98,60 87,87 60,98 33,87 22,60 33,33" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="0.9"/>
        <polygon points="60,34 78,42 86,60 78,78 60,86 42,78 34,60 42,42" fill="none" stroke="rgba(56,189,248,0.16)" stroke-width="0.9"/>
        ${va ? `<path d="${va}" fill="none" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>` : ''}
        ${va2 ? `<path d="${va2}" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>` : ''}
        <circle cx="60" cy="60" r="24" fill="rgba(11,11,16,0.9)" stroke="rgba(239,68,68,0.35)"/>
        <text x="60" y="59" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="71" text-anchor="middle" fill="#38BDF8" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'crimson-alloy') {
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
      let segs = '';
      for (let i = 0; i < 10; i++) {
        const a0 = i * 36 + 4;
        segs += `<path d="${arc(60, 60, 34, a0, a0 + 24)}" fill="none" stroke="rgba(56,189,248,0.55)" stroke-width="4.2"/>`;
      }
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#13090B" stroke="#FBBF24" stroke-width="1.3" stroke-opacity="0.55"/>
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(251,191,36,0.16)" stroke-width="4.5"/>
        ${va ? `<path d="${va}" fill="none" stroke="#FBBF24" stroke-width="4.5" stroke-linecap="round"/>` : ''}
        <g class="nx-orbit-spin">${segs}</g>
        <polygon points="60,29 88,77 32,77" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="1.2"/>
        <circle cx="60" cy="60" r="24" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" stroke-width="1.5"/>
        <text x="60" y="61" text-anchor="middle" fill="#EFF6FF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#FBBF24" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'crimson-tactical') {
      const va = arc(60, 60, 42, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="52" fill="#11090B" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="18 6"/>
        <line x1="22" y1="22" x2="98" y2="98" stroke="rgba(255,255,255,0.12)" stroke-width="3" stroke-linecap="round"/>
        <line x1="98" y1="22" x2="22" y2="98" stroke="rgba(255,255,255,0.12)" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="12" x2="60" y2="28" stroke="#DC2626" stroke-width="2"/><line x1="60" y1="92" x2="60" y2="108" stroke="#DC2626" stroke-width="2"/>
        <line x1="12" y1="60" x2="28" y2="60" stroke="#DC2626" stroke-width="2"/><line x1="92" y1="60" x2="108" y2="60" stroke="#DC2626" stroke-width="2"/>
        ${va ? `<path d="${va}" fill="none" stroke="#DC2626" stroke-width="5"/>` : ''}
        <circle cx="60" cy="60" r="27" fill="rgba(17,9,11,0.92)" stroke="rgba(255,255,255,0.18)"/>
        <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#FCA5A5" font-family="var(--font-mono)" font-size="6.4">${sub}</text>
      </svg>`;
    }

    if (concept === 'noir-kevlar') {
      const va = arc(60, 60, 42, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <polygon points="20,8 100,8 112,24 112,96 100,112 20,112 8,96 8,24" fill="#08090C" stroke="rgba(203,213,225,0.28)" stroke-width="1.2"/>
        <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(203,213,225,0.12)" stroke-width="5"/>
        <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(217,119,6,0.28)" stroke-width="1" stroke-dasharray="4 6"/>
        ${va ? `<path d="${va}" fill="none" stroke="#CBD5E1" stroke-width="4.5"/>` : ''}
        <path d="M38 60 L50 54 L60 62 L70 54 L82 60 L69 66 L60 72 L51 66 Z" fill="rgba(203,213,225,0.11)"/>
        <text x="60" y="59" text-anchor="middle" fill="#F8FAFC" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#D97706" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'velvet-coin') {
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0D0B0E" stroke="#C9A86A" stroke-width="1.6"/>
        <circle cx="60" cy="60" r="49" fill="none" stroke="rgba(201,168,106,0.35)" stroke-width="0.9" stroke-dasharray="2 3"/>
        <circle cx="60" cy="60" r="36" fill="rgba(159,18,57,0.14)" stroke="rgba(201,168,106,0.3)" stroke-width="0.8"/>
        ${va ? `<path d="${va}" fill="none" stroke="#C9A86A" stroke-width="4.2" stroke-linecap="round"/>` : ''}
        <text x="60" y="59" text-anchor="middle" fill="#FEF3C7" font-family="var(--font-serif)" font-weight="700" font-size="22">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#C9A86A" font-size="6.4" letter-spacing="1.6">${sub}</text>
      </svg>`;
    }

    if (concept === 'liquid-obsidian') {
      const va = arc(60, 60, 42, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <path d="M60 8 C84 12 108 26 110 56 C112 88 86 112 58 110 C28 108 10 86 12 56 C14 28 36 10 60 8 Z" fill="#030304" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
        <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6"/>
        ${va ? `<path d="${va}" fill="none" stroke="#F4F4F5" stroke-width="5.5" stroke-linecap="round"/>` : ''}
        <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-sans)" font-weight="800" font-size="21">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#94A3B8" font-size="6.6" letter-spacing="1.4">${sub}</text>
      </svg>`;
    }

    if (concept === 'swiss-horology') {
      let ticks = '';
      for (let i = 0; i < 60; i++) {
        const maj = i % 5 === 0, p1 = polar(60, 60, maj ? 44 : 48, i * 6), p2 = polar(60, 60, 52, i * 6);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${maj ? '#E2B887' : 'rgba(226,184,135,0.34)'}" stroke-width="${maj ? 1.8 : 0.7}"/>`;
      }
      const handAng = pct * 3.6, tip = polar(60, 60, 41, handAng), back = polar(60, 60, 10, handAng + 180);
      const va = arc(60, 60, 38, 0, Math.max(2, handAng));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="55" fill="#121014" stroke="#E2B887" stroke-width="1.5" stroke-opacity="0.7"/>
        ${ticks}
        ${va ? `<path d="${va}" fill="none" stroke="rgba(226,184,135,0.6)" stroke-width="2.5"/>` : ''}
        <line x1="${back.x.toFixed(1)}" y1="${back.y.toFixed(1)}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#E2B887" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="3.4" fill="#60A5FA" stroke="#E2B887" stroke-width="1"/>
        <rect x="33" y="67" width="54" height="17" rx="3" fill="rgba(0,0,0,0.6)" stroke="rgba(226,184,135,0.35)" stroke-width="0.7"/>
        <text x="60" y="79" text-anchor="middle" fill="#F8E7CE" font-family="var(--font-serif)" font-weight="700" font-size="14">${txt}</text>
      </svg>`;
    }

    if (concept === 'rangefinder-brass') {
      // 9-blade camera aperture iris opening/closing based on completion %
      let blades = '';
      const openR = 16 + (pct / 100) * 20;
      for (let i = 0; i < 9; i++) {
        const p1 = polar(60, 60, 48, i * 40), p2 = polar(60, 60, openR, i * 40 + 42);
        blades += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="rgba(228,228,231,0.38)" stroke-width="1.3"/>`;
      }
      const va = arc(60, 60, 48, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="55" fill="#0A0A0B" stroke="#D4A359" stroke-width="1.3" stroke-opacity="0.65"/>
        <circle cx="60" cy="60" r="48" fill="#121316" stroke="rgba(255,255,255,0.14)"/>
        ${blades}
        ${va ? `<path d="${va}" fill="none" stroke="#E4E4E7" stroke-width="3.6" stroke-linecap="round"/>` : ''}
        <circle cx="60" cy="12" r="2.6" fill="#DC2626"/>
        <circle cx="60" cy="60" r="24" fill="rgba(10,10,11,0.88)" stroke="rgba(255,255,255,0.16)"/>
        <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="700" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#DC2626" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'nixie-lab') {
      const va = arc(60, 60, 42, -135, -135 + (pct / 100) * 270);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0D0A08" stroke="#92400E" stroke-width="1.8"/>
        <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(224,122,34,0.18)" stroke-dasharray="2 3"/>
        <path d="${arc(60, 60, 42, -135, 135)}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" stroke-linecap="round"/>
        ${va ? `<path d="${va}" fill="none" stroke="#E07A22" stroke-width="6" stroke-linecap="round"/>` : ''}
        <text x="60" y="61" text-anchor="middle" fill="#FDE68A" font-family="var(--font-mono)" font-weight="700" font-size="21">${txt}</text>
        <text x="60" y="75" text-anchor="middle" fill="#E07A22" font-family="var(--font-mono)" font-size="6.6" letter-spacing="1.2">${sub}</text>
      </svg>`;
    }

    if (concept === 'event-horizon') {
      const va = arc(60, 60, 43, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#020203" stroke="rgba(232,163,73,0.35)" stroke-width="1"/>
        <ellipse cx="60" cy="60" rx="52" ry="15" transform="rotate(-14 60 60)" fill="none" stroke="#E8A349" stroke-width="2.4" stroke-opacity="0.72"/>
        <circle cx="60" cy="60" r="36" fill="#000" stroke="rgba(255,255,255,0.16)"/>
        ${va ? `<path d="${va}" fill="none" stroke="#E8A349" stroke-width="3.6" stroke-linecap="round"/>` : ''}
        <text x="60" y="60" text-anchor="middle" fill="#FEF3C7" font-family="var(--font-mono)" font-weight="700" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#E8A349" font-family="var(--font-mono)" font-size="6.2" letter-spacing="1.2">${sub}</text>
      </svg>`;
    }

    if (concept === 'damascus-forge') {
      const va = arc(60, 60, 43, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <polygon points="24,10 96,10 110,48 92,108 28,108 10,48" fill="#0E0C0B" stroke="#A1A1AA" stroke-width="1.4" stroke-opacity="0.5"/>
        <circle cx="60" cy="60" r="43" fill="none" stroke="rgba(234,88,12,0.18)" stroke-width="5"/>
        ${va ? `<path d="${va}" fill="none" stroke="#EA580C" stroke-width="5" stroke-linecap="round"/>` : ''}
        <path d="M34 42 L86 42 L80 50 L64 50 L64 88 L56 88 L56 50 L40 50 Z" fill="rgba(234,88,12,0.15)"/>
        <text x="60" y="61" text-anchor="middle" fill="#FFF7ED" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="74" text-anchor="middle" fill="#FB923C" font-size="6.4" letter-spacing="1.2">${sub}</text>
      </svg>`;
    }

    if (concept === 'obsidian-iron') {
      const a1 = arc(60, 60, 44, -140, -140 + (pct / 100) * 140), a2 = arc(60, 60, 44, 140 - (pct / 100) * 140, 140);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <polygon points="60,6 106,26 112,78 76,112 44,112 8,78 14,26" fill="#09090B" stroke="rgba(147,197,253,0.3)" stroke-width="1.3"/>
        ${a1 ? `<path d="${a1}" fill="none" stroke="#DC2626" stroke-width="5" stroke-linecap="round"/>` : ''}
        ${a2 ? `<path d="${a2}" fill="none" stroke="#93C5FD" stroke-width="5" stroke-linecap="round"/>` : ''}
        <text x="60" y="60" text-anchor="middle" fill="#FFF" font-family="var(--font-serif)" font-weight="700" font-size="21">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#93C5FD" font-size="6.6" letter-spacing="1.4">${sub}</text>
      </svg>`;
    }

    if (concept === 'amber-dune') {
      const va = arc(60, 60, 42, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="51" fill="rgba(20,14,8,0.9)" stroke="rgba(245,158,11,0.34)"/>
        <circle cx="60" cy="60" r="34" fill="rgba(245,158,11,0.06)" stroke="rgba(217,119,6,0.28)"/>
        ${va ? `<path d="${va}" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>` : ''}
        <circle cx="60" cy="18" r="2.2" fill="#FCD34D"/><circle cx="102" cy="60" r="2.2" fill="#FCD34D"/>
        <circle cx="60" cy="102" r="2.2" fill="#FCD34D"/><circle cx="18" cy="60" r="2.2" fill="#FCD34D"/>
        <text x="60" y="60" text-anchor="middle" fill="#FEF3C7" font-family="var(--font-serif)" font-weight="700" font-size="22">${txt}</text>
        <text x="60" y="73" text-anchor="middle" fill="#F59E0B" font-size="6.6" letter-spacing="1.8">${sub}</text>
      </svg>`;
    }

    if (concept === 'kyoto-bamboo') {
      const len = 276, off = Math.round(len * (1 - pct / 100));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <path d="M60 14 C89 15 107 34 106 62 C105 90 84 108 57 106 C30 104 12 85 14 58 C16 32 35 16 54 15" fill="none" stroke="rgba(134,239,172,0.16)" stroke-width="8" stroke-linecap="round"/>
        <path d="M60 14 C89 15 107 34 106 62 C105 90 84 108 57 106 C30 104 12 85 14 58 C16 32 35 16 54 15" fill="none" stroke="#86EFAC" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${off}"/>
        <rect x="56" y="84" width="8" height="8" rx="1.2" fill="#DC2626" opacity="0.88"/>
        <text x="60" y="59" text-anchor="middle" fill="#ECFDF5" font-family="var(--font-serif)" font-weight="700" font-size="22">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#D4C4A8" font-size="6.6" letter-spacing="1.6">${sub}</text>
      </svg>`;
    }

    if (concept === 'abyssal-monarch') {
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6)), va2 = arc(60, 60, 35, 90, 90 + Math.max(2, pct * 2.8));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <polygon points="60,4 114,60 60,116 6,60" fill="#07050D" stroke="rgba(168,85,247,0.45)" stroke-width="1.2"/>
        ${va ? `<path d="${va}" fill="none" stroke="#A855F7" stroke-width="4.2" stroke-linecap="round"/>` : ''}
        ${va2 ? `<path d="${va2}" fill="none" stroke="#22D3EE" stroke-width="2.4" stroke-linecap="round"/>` : ''}
        <text x="60" y="59" text-anchor="middle" fill="#F3E8FF" font-family="var(--font-mono)" font-weight="800" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#22D3EE" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1.2">${sub}</text>
      </svg>`;
    }

    // Default / Titanium Studio Pro
    const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
    return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="8"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="rgba(var(--primary-rgb),0.18)" stroke-width="1.2" stroke-dasharray="2 5"/>
      ${va ? `<path d="${va}" fill="none" stroke="var(--accent-primary)" stroke-width="8" stroke-linecap="round"/>` : ''}
      <text x="60" y="60" text-anchor="middle" fill="var(--ink)" font-family="var(--font-display)" font-weight="700" font-size="22">${txt}</text>
      <text x="60" y="73" text-anchor="middle" fill="var(--taupe)" font-size="6.8" font-weight="700" letter-spacing="1.2">${sub}</text>
    </svg>`;
  }

  // --- 20 UNIQUE LINEAR PROGRESS BARS ---
  function renderBar(pctRaw, conceptOverride) {
    const pct = clamp(pctRaw);
    const concept = conceptOverride || getConcept();

    if (concept === 'f1-pitwall' || concept === 'porsche-gt') {
      const cells = 16, lit = Math.round((pct / 100) * cells);
      let html = '<div class="nx-bar-f1">';
      for (let i = 0; i < cells; i++) {
        const cls = i < lit ? (i >= 13 ? 'lit red' : i >= 9 ? 'lit amb' : 'lit') : '';
        html += `<span class="nx-f1-cell ${cls}"></span>`;
      }
      return html + '</div>';
    }
    if (concept === 'swiss-horology' || concept === 'rangefinder-brass') {
      return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${pct}%;"></div><div class="nx-bar-horo-ticks"><span>E</span><span>½</span><span>F</span></div></div>`;
    }
    if (concept === 'mission-control' || concept === 'f22-stealth' || concept === 'crimson-alloy') {
      return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${pct}%;"></div><span class="nx-bar-caret" style="left:${pct}%;"></span></div>`;
    }
    if (concept === 'amber-dune' || concept === 'event-horizon' || concept === 'damascus-forge') {
      return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${pct}%;"></div><span class="nx-bar-sun" style="left:${pct}%;"></span></div>`;
    }
    if (concept === 'spider-man') {
      return `<div class="nx-bar-web"><div class="nx-bar-web-fill" style="width:${pct}%;"></div><span class="nx-bar-web-node" style="left:${pct}%;"></span></div>`;
    }
    if (concept === 'crimson-tactical' || concept === 'abyssal-monarch' || concept === 'noir-kevlar') {
      const cells = 12, lit = Math.round((pct / 100) * cells);
      return `<div class="nx-bar-ammo">${Array.from({ length: cells }, (_, i) => `<span class="nx-ammo-cell ${i < lit ? 'lit' : ''}"></span>`).join('')}</div>`;
    }
    if (concept === 'nixie-lab' || concept === 'obsidian-iron') {
      return `<div class="nx-bar-tube"><div class="nx-bar-tube-fill" style="width:${pct}%;"></div></div>`;
    }
    return `<div class="score-bar-track"><div class="score-bar-fill" style="width:${pct}%;"></div></div>`;
  }

  // --- CARD 3 BLUEPRINT WATERMARKS (Pure SVG line-art like the F1 circuit map) ---
  function renderBlueprint(conceptOverride) {
    const c = conceptOverride || getConcept();
    if (c === 'none') return '';
    const svgs = {
      'f1-pitwall': `<svg viewBox="0 0 240 160" fill="none"><path d="M40 120 C20 60 80 20 140 35 C195 48 220 20 215 75 C210 125 155 95 135 125 C115 150 60 148 40 120 Z" stroke="currentColor" stroke-width="4" opacity="0.16"/><path d="M40 120 C20 60 80 20 140 35" stroke="#EF4444" stroke-width="2" stroke-dasharray="6 6" opacity="0.35"/></svg>`,
      'spider-man': `<svg viewBox="0 0 240 160" fill="none"><g stroke="currentColor" stroke-width="1.2" opacity="0.2"><line x1="180" y1="0" x2="180" y2="160"/><line x1="90" y1="10" x2="240" y2="130"/><line x1="240" y1="10" x2="90" y2="140"/><circle cx="180" cy="70" r="24"/><circle cx="180" cy="70" r="46"/><circle cx="180" cy="70" r="72"/></g></svg>`,
      'crimson-alloy': `<svg viewBox="0 0 240 160" fill="none"><circle cx="175" cy="80" r="56" stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.22"/><circle cx="175" cy="80" r="36" stroke="#FBBF24" stroke-width="1.2" opacity="0.22"/><polygon points="175,38 211,100 139,100" stroke="#38BDF8" stroke-width="1" opacity="0.22"/></svg>`,
      'crimson-tactical': `<svg viewBox="0 0 240 160" fill="none"><line x1="120" y1="15" x2="225" y2="145" stroke="#DC2626" stroke-width="3" opacity="0.22"/><line x1="225" y1="15" x2="120" y2="145" stroke="currentColor" stroke-width="3" opacity="0.16"/><circle cx="172" cy="80" r="34" stroke="#DC2626" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.22"/></svg>`,
      'swiss-horology': `<svg viewBox="0 0 240 160" fill="none"><circle cx="175" cy="85" r="52" stroke="#E2B887" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.22"/><circle cx="135" cy="52" r="28" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3" opacity="0.18"/></svg>`,
      'porsche-gt': `<svg viewBox="0 0 240 160" fill="none"><path d="M55 125 Q100 30 165 65 T225 40" stroke="#A3E635" stroke-width="3" opacity="0.2"/><path d="M40 138 Q105 42 170 76 T235 50" stroke="currentColor" stroke-width="1.5" opacity="0.12"/></svg>`
    };
    const defaultSvg = `<svg viewBox="0 0 240 160" fill="none"><circle cx="178" cy="82" r="58" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.16"/><path d="M100 130 Q170 40 230 30" stroke="currentColor" stroke-width="2" opacity="0.14"/></svg>`;
    return `<div class="nx-blueprint-layer">${svgs[c] || defaultSvg}</div>`;
  }

  // --- 3D CORNER PROPS (Hanging Webs, Checkered Flags, Katana Slashes, Bolts, Wax Seals) ---
  function renderCardProps(conceptOverride) {
    const c = conceptOverride || getConcept();
    if (c === 'spider-man') {
      return `<div class="nx-prop-corner tl"><svg viewBox="0 0 72 72" fill="none"><path d="M0 0 L72 0 M0 0 L0 72 M0 0 L52 52 M0 0 L68 24 M0 0 L24 68" stroke="rgba(255,255,255,0.45)" stroke-width="1.1"/><path d="M0 24 Q14 20 20 0 M0 42 Q26 34 36 0 M0 60 Q40 48 54 0" stroke="rgba(255,255,255,0.34)" stroke-width="1" fill="none"/></svg></div>
      <div class="nx-prop-hang"><svg viewBox="0 0 20 46" fill="none"><line x1="10" y1="0" x2="10" y2="38" stroke="rgba(255,255,255,0.42)" stroke-width="1"/><circle cx="10" cy="40" r="3" fill="#EF4444"/></svg></div>`;
    }
    if (c === 'f1-pitwall') {
      return `<div class="nx-prop-flag"></div>`;
    }
    if (c === 'crimson-tactical') {
      return `<div class="nx-prop-slash"></div>`;
    }
    if (c === 'velvet-coin') {
      return `<div class="nx-prop-wax"></div>`;
    }
    if (c === 'crimson-alloy' || c === 'noir-kevlar' || c === 'f22-stealth') {
      return `<div class="nx-prop-brackets"></div>`;
    }
    return '';
  }

  // --- THEME-EXCLUSIVE 120HZ CANVAS FX ENGINE (F1 RED SMOKE, WEBS, EMBERS, RAIN, RADAR, LEAVES) ---
  let fxRaf = null;
  let fxTapPulse = [];
  function mountEffects(conceptOverride) {
    const canvas = document.getElementById('ambient-fx-canvas');
    if (!canvas) return;
    if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = null; }

    const motionMode = document.documentElement.getAttribute('data-motion') || 'silky';
    const animOff = document.documentElement.getAttribute('data-anim-ambientOrbs') === 'off';
    const concept = conceptOverride || getConcept();
    const theme = getTheme(concept);

    // Sync background wallpaper & video
    const wpEl = document.getElementById('ambient-theme-wallpaper');
    const vidEl = document.getElementById('ambient-theme-video');
    if (wpEl) {
      wpEl.style.backgroundImage = theme.wallpaper ? `url("${theme.wallpaper}")` : '';
      wpEl.classList.toggle('active', Boolean(theme.wallpaper));
    }
    if (vidEl) {
      const targetSrc = theme.video && motionMode !== 'zero' ? theme.video : '';
      if (!targetSrc) {
        vidEl.pause();
        vidEl.removeAttribute('src');
        vidEl.classList.remove('active');
      } else if (vidEl.getAttribute('data-src') !== targetSrc) {
        vidEl.setAttribute('data-src', targetSrc);
        vidEl.src = targetSrc;
        vidEl.classList.add('active');
        vidEl.play().catch(() => {});
      } else {
        vidEl.classList.add('active');
        vidEl.play().catch(() => {});
      }
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (motionMode === 'zero' || animOff || theme.fx === 'none') {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      return;
    }

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const particles = [];
    const fxType = theme.fx;

    const count = fxType === 'f1-smoke' || fxType === 'cavern-mist' || fxType === 'shadow-smoke' ? 18
      : fxType === 'web-rain' || fxType === 'window-rain' ? 38
      : 26;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W(),
        y: Math.random() * H(),
        r: 1.5 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.5,
        vy: fxType === 'forge-embers' || fxType === 'magma-ash' || fxType === 'shadow-smoke' ? -(0.4 + Math.random() * 0.9)
          : fxType === 'web-rain' || fxType === 'window-rain' || fxType === 'bamboo-leaves' ? (0.8 + Math.random() * 2.2)
          : (Math.random() - 0.5) * 0.35,
        a: 0.12 + Math.random() * 0.45,
        sz: 40 + Math.random() * 90,
        ph: Math.random() * Math.PI * 2
      });
    }

    let lastT = 0;
    const loop = (ts) => {
      fxRaf = requestAnimationFrame(loop);
      if (document.hidden || ts - lastT < 32) return; // Smooth ~30fps atmospheric FX layer = zero battery drain
      lastT = ts;
      const w = W(), h = H();
      ctx.clearRect(0, 0, w, h);

      if (fxType === 'f1-smoke') {
        // Volumetric red pit-flare smoke drifting near top-right & lower dock
        particles.forEach((p, idx) => {
          p.x -= 0.45 + (idx % 3) * 0.15;
          p.y += Math.sin(ts * 0.001 + p.ph) * 0.25;
          if (p.x < -p.sz) p.x = w + p.sz;
          const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.sz * 1.4);
          g.addColorStop(0, `rgba(239, 68, 68, ${p.a * 0.22})`);
          g.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * 1.4, 0, Math.PI * 2); ctx.fill();
        });
      } else if (fxType === 'web-rain' || fxType === 'window-rain') {
        ctx.strokeStyle = fxType === 'web-rain' ? 'rgba(186, 230, 253, 0.26)' : 'rgba(201, 168, 106, 0.24)';
        ctx.lineWidth = 1;
        particles.forEach((p) => {
          p.y += p.vy * 3.4; p.x -= 0.35;
          if (p.y > h) { p.y = -20; p.x = Math.random() * w; }
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 16); ctx.stroke();
        });
      } else if (fxType === 'forge-embers' || fxType === 'magma-ash') {
        particles.forEach((p) => {
          p.y += p.vy * 1.4; p.x += Math.sin(ts * 0.002 + p.ph) * 0.5;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          ctx.fillStyle = fxType === 'forge-embers' ? `rgba(251, 146, 60, ${p.a + 0.25})` : `rgba(220, 38, 38, ${p.a + 0.2})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2); ctx.fill();
        });
      } else if (fxType === 'shadow-smoke' || fxType === 'cavern-mist' || fxType === 'alpine-mist') {
        const col = fxType === 'shadow-smoke' ? '168, 85, 247' : fxType === 'alpine-mist' ? '163, 230, 53' : '148, 163, 184';
        particles.forEach((p) => {
          p.y += fxType === 'shadow-smoke' ? p.vy : 0.15;
          p.x += Math.cos(ts * 0.0008 + p.ph) * 0.35;
          if (p.y < -p.sz) p.y = h + p.sz;
          if (p.y > h + p.sz) p.y = -p.sz;
          const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.sz);
          g.addColorStop(0, `rgba(${col}, ${p.a * 0.2})`);
          g.addColorStop(1, `rgba(${col}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill();
        });
      } else if (fxType === 'bamboo-leaves') {
        particles.forEach((p) => {
          p.y += p.vy * 0.7; p.x += Math.sin(ts * 0.0015 + p.ph) * 0.7;
          if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ts * 0.001 + p.ph);
          ctx.fillStyle = `rgba(134, 239, 172, ${p.a * 0.65})`;
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      } else {
        // Subtle floating optical / dust / star motes tinted to active theme
        const col = theme.dot || '#D4C4A8';
        particles.forEach((p) => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          ctx.globalAlpha = p.a * 0.55;
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // Interactive tap wave / spark burst per theme
      fxTapPulse = fxTapPulse.filter((t) => ts - t.t0 < 650);
      fxTapPulse.forEach((tp) => {
        const pr = (ts - tp.t0) / 650;
        const rad = 10 + pr * 68;
        ctx.strokeStyle = theme.dot || '#8CE0C1';
        ctx.globalAlpha = (1 - pr) * 0.45;
        ctx.lineWidth = 2 * (1 - pr);
        ctx.beginPath(); ctx.arc(tp.x, tp.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      });
    };

    window.removeEventListener('resize', resize);
    window.addEventListener('resize', resize, { passive: true });
    fxRaf = requestAnimationFrame(loop);
  }

  document.addEventListener('pointerdown', (e) => {
    if (document.documentElement.getAttribute('data-motion') === 'zero') return;
    fxTapPulse.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    const vidEl = document.getElementById('ambient-theme-video');
    if (!vidEl) return;
    if (document.hidden) vidEl.pause();
    else if (vidEl.classList.contains('active')) vidEl.play().catch(() => {});
  });

  window.NexoraThemes = {
    THEMES,
    getConcept,
    getTheme,
    getMeta,
    getCatalog,
    renderGauge,
    renderBar,
    renderBlueprint,
    renderCardProps,
    mountEffects
  };
})();
