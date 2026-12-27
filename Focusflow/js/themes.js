/**
 * Nexora Bespoke Theme Craft Engine (V8.0)
 * 10 distinct multi-layer SVG precision instruments + 10 unique linear bar styles.
 */
(function () {
  'use strict';

  const META = {
    'none': { toast: 'NEXORA', focus: 'DEEP FOCUS', rest: 'RECOVERY', hi: 'PEAK', mid: 'STEADY', lo: 'BUILD' },
    'f1-pitwall': { toast: 'RACE CONTROL', focus: 'STINT LIVE', rest: 'BOX BOX', hi: 'DRS OPEN', mid: 'PUSH LAP', lo: 'WARMUP' },
    'mission-control': { toast: 'FLIGHT DECK', focus: 'ORBIT BURN', rest: 'COAST', hi: 'ORBIT LOCK', mid: 'NOMINAL', lo: 'IGNITION' },
    'f22-stealth': { toast: 'TAC-ALERT', focus: 'ENGAGED', rest: 'STANDBY', hi: 'LOCKED', mid: 'TRACKING', lo: 'ARMING' },
    'swiss-horology': { toast: 'CHRONO', focus: 'ESCAPEMENT', rest: 'REST WIND', hi: 'FULL WIND', mid: 'CALIBRATED', lo: 'WINDING' },
    'neo-tokyo': { toast: 'SYS://FEED', focus: 'OVERDRIVE', rest: 'COOL DOWN', hi: 'MAX SYNC', mid: 'ONLINE', lo: 'LINKING' },
    'porsche-gt': { toast: 'DRIVE MODE', focus: 'TRACK PACE', rest: 'COOL LAP', hi: 'SPORT+', mid: 'SPORT', lo: 'NORMAL' },
    'dune-arrakis': { toast: 'MERIDIAN', focus: 'HIGH SUN', rest: 'SHADE', hi: 'ZENITH', mid: 'RISING', lo: 'DAWN' },
    'kyoto-bamboo': { toast: 'SANCTUARY', focus: 'MINDFUL', rest: 'BREATHE', hi: 'SERENE', mid: 'BALANCED', lo: 'BEGIN' },
    'tron-grid': { toast: 'GRID EVENT', focus: 'CYCLE ON', rest: 'RECHARGE', hi: 'MAX CORE', mid: 'ACTIVE', lo: 'BOOT' },
    'titanium-studio': { toast: 'NEXORA', focus: 'FOCUS', rest: 'BREAK', hi: 'OPTIMAL', mid: 'ON TRACK', lo: 'READY' }
  };

  const getConcept = () => document.documentElement.getAttribute('data-concept') || 'none';
  const getMeta = (c) => META[c || getConcept()] || META.none;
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
        const a0 = -132 + i * 11;
        const col = i >= 19 ? '#EF4444' : i >= 14 ? '#FACC15' : '#22C55E';
        const on = i < lit;
        leds += `<path d="${arc(60, 60, 44, a0, a0 + 7.2)}" fill="none" stroke="${on ? col : 'rgba(255,255,255,0.10)'}" stroke-width="${on ? 8.5 : 7}"/>`;
      }
      const dArc = arc(60, 60, 32, -125, -125 + 2.5 * pct);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0D0E12" stroke="rgba(255,255,255,0.11)" stroke-width="1"/>
        <path d="${arc(60, 60, 32, -125, 125)}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2.5"/>
        ${dArc ? `<path d="${dArc}" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round"/>` : ''}
        ${leds}
        <text x="60" y="58" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-style="italic" font-weight="800" font-size="20">${txt}</text>
        <rect x="31" y="68" width="58" height="14" rx="2.5" fill="${pct >= 80 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}" stroke="${pct >= 80 ? '#22C55E' : '#EF4444'}" stroke-width="0.9"/>
        <text x="60" y="78" text-anchor="middle" fill="${pct >= 80 ? '#4ADE80' : '#FCA5A5'}" font-family="var(--font-mono)" font-weight="700" font-size="7" letter-spacing="0.8">${sub}</text>
        <polygon points="60,97 63,99 63,102 60,104 57,102 57,99" fill="rgba(255,255,255,0.28)"/>
      </svg>`;
    }

    if (concept === 'mission-control') {
      let ticks = '';
      for (let i = 0; i < 36; i++) {
        const deg = i * 10, maj = i % 9 === 0;
        const p1 = polar(60, 60, maj ? 45 : 49, deg), p2 = polar(60, 60, 53, deg);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${maj ? '#38BDF8' : 'rgba(226,232,240,0.28)'}" stroke-width="${maj ? 1.6 : 0.8}"/>`;
      }
      const cap = polar(60, 60, 39, pct * 3.6);
      const va = arc(60, 60, 39, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs><clipPath id="${id}c"><circle cx="60" cy="60" r="33"/></clipPath></defs>
        <circle cx="60" cy="60" r="54" fill="rgba(5,12,24,0.9)" stroke="rgba(56,189,248,0.25)" stroke-width="1"/>
        <g class="nx-orbit-spin">${ticks}</g>
        <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(56,189,248,0.18)" stroke-width="1.8" stroke-dasharray="3 4"/>
        <ellipse cx="60" cy="87" rx="44" ry="21" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.45)" stroke-width="1" clip-path="url(#${id}c)"/>
        ${va ? `<path d="${va}" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/>` : ''}
        <polygon points="${cap.x},${cap.y - 4.2} ${cap.x + 4.2},${cap.y} ${cap.x},${cap.y + 4.2} ${cap.x - 4.2},${cap.y}" fill="#FFF" stroke="#38BDF8" stroke-width="1.2"/>
        <text x="60" y="59" text-anchor="middle" fill="#EDF6FF" font-family="var(--font-mono)" font-weight="700" font-size="19">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#7DD3FC" font-family="var(--font-mono)" font-size="6.8" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'f22-stealth') {
      const va = arc(60, 60, 43, 0, Math.max(2, pct * 3.6));
      const bl = polar(60, 60, 29, pct * 3.1 + 30);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <defs><linearGradient id="${id}g" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#34D399" stop-opacity="0.38"/><stop offset="100%" stop-color="#34D399" stop-opacity="0"/></linearGradient></defs>
        <polygon points="18,6 102,6 114,18 114,102 102,114 18,114 6,102 6,18" fill="rgba(5,12,9,0.94)" stroke="rgba(52,211,153,0.34)" stroke-width="1"/>
        <circle cx="60" cy="60" r="43" fill="none" stroke="rgba(52,211,153,0.2)"/>
        <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(52,211,153,0.18)" stroke-dasharray="3 4"/>
        <circle cx="60" cy="60" r="17" fill="none" stroke="rgba(52,211,153,0.14)"/>
        <line x1="17" y1="60" x2="103" y2="60" stroke="rgba(52,211,153,0.16)" stroke-width="0.9"/>
        <line x1="60" y1="17" x2="60" y2="103" stroke="rgba(52,211,153,0.16)" stroke-width="0.9"/>
        <g class="nx-radar-sweep"><path d="M60 60 L60 17 A43 43 0 0 1 98 42 Z" fill="url(#${id}g)"/></g>
        ${va ? `<path d="${va}" fill="none" stroke="#34D399" stroke-width="3.2"/>` : ''}
        <circle cx="${bl.x.toFixed(1)}" cy="${bl.y.toFixed(1)}" r="2.8" fill="#FBBF24"/>
        <text x="60" y="60" text-anchor="middle" fill="#D1FAE5" font-family="var(--font-mono)" font-weight="700" font-size="18">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#FBBF24" font-family="var(--font-mono)" font-size="6.8" letter-spacing="1">${sub}</text>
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
        <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(226,184,135,0.2)" stroke-width="0.8"/>
        ${ticks}
        ${va ? `<path d="${va}" fill="none" stroke="rgba(226,184,135,0.6)" stroke-width="2.5"/>` : ''}
        <line x1="${back.x.toFixed(1)}" y1="${back.y.toFixed(1)}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#E2B887" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="3.4" fill="#60A5FA" stroke="#E2B887" stroke-width="1"/>
        <rect x="33" y="67" width="54" height="17" rx="3" fill="rgba(0,0,0,0.6)" stroke="rgba(226,184,135,0.35)" stroke-width="0.7"/>
        <text x="60" y="79" text-anchor="middle" fill="#F8E7CE" font-family="var(--font-serif)" font-weight="700" font-size="14">${txt}</text>
      </svg>`;
    }

    if (concept === 'neo-tokyo') {
      const a1 = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
      const a2 = arc(60, 60, 35, 180, 180 + Math.max(2, pct * 3.0));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="52" fill="rgba(12,5,24,0.88)" stroke="rgba(244,63,94,0.28)" stroke-width="1"/>
        <g class="nx-orbit-spin"><circle cx="60" cy="60" r="49" fill="none" stroke="rgba(0,242,255,0.28)" stroke-width="1" stroke-dasharray="14 10 4 10"/></g>
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4.5"/>
        ${a1 ? `<path d="${a1}" fill="none" stroke="#00F2FF" stroke-width="4.5" stroke-linecap="round"/>` : ''}
        ${a2 ? `<path d="${a2}" fill="none" stroke="#F43F5E" stroke-width="3" stroke-linecap="round"/>` : ''}
        <text x="60" y="59" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="700" font-size="19">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#F43F5E" font-family="var(--font-mono)" font-size="6.8" letter-spacing="1.2">${sub}</text>
      </svg>`;
    }

    if (concept === 'porsche-gt') {
      const ang = -135 + (pct / 100) * 270;
      const tip = polar(60, 60, 37, ang), back = polar(60, 60, 9, ang + 180);
      let ticks = '';
      for (let i = 0; i <= 18; i++) {
        const a = -135 + i * 15, maj = i % 3 === 0;
        const p1 = polar(60, 60, maj ? 41 : 45, a), p2 = polar(60, 60, 50, a);
        ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${i >= 15 ? '#EF4444' : maj ? '#F4F4F5' : 'rgba(255,255,255,0.28)'}" stroke-width="${maj ? 1.8 : 0.9}"/>`;
      }
      const pwr = arc(60, 60, 44, -135, -135 + (pct / 100) * 270);
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="54" fill="#0C0F12" stroke="rgba(163,230,53,0.3)" stroke-width="1.2"/>
        <path d="${arc(60, 60, 44, 75, 135)}" fill="none" stroke="rgba(239,68,68,0.45)" stroke-width="5"/>
        ${pwr ? `<path d="${pwr}" fill="none" stroke="${pct >= 85 ? '#EF4444' : '#A3E635'}" stroke-width="4" stroke-linecap="round"/>` : ''}
        ${ticks}
        <line x1="${back.x.toFixed(1)}" y1="${back.y.toFixed(1)}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="5" fill="#1A1F24" stroke="#A3E635" stroke-width="1.4"/>
        <text x="60" y="88" text-anchor="middle" fill="#FFF" font-family="var(--font-mono)" font-weight="800" font-size="14">${txt}</text>
        <text x="60" y="99" text-anchor="middle" fill="#A3E635" font-family="var(--font-mono)" font-size="6.4" letter-spacing="1">${sub}</text>
      </svg>`;
    }

    if (concept === 'dune-arrakis') {
      const va = arc(60, 60, 42, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="51" fill="rgba(20,14,8,0.9)" stroke="rgba(245,158,11,0.34)" stroke-width="1"/>
        <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(245,158,11,0.16)" stroke-dasharray="2 8"/>
        <circle cx="60" cy="60" r="34" fill="rgba(245,158,11,0.06)" stroke="rgba(217,119,6,0.28)" stroke-width="0.9"/>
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

    if (concept === 'tron-grid') {
      const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
      return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
        <circle cx="60" cy="60" r="53" fill="#000" stroke="#00E5FF" stroke-width="1.4" stroke-opacity="0.7"/>
        <g class="nx-orbit-spin"><circle cx="60" cy="60" r="37" fill="none" stroke="rgba(0,229,255,0.45)" stroke-width="3" stroke-dasharray="28 14"/></g>
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(0,229,255,0.16)" stroke-width="5"/>
        ${va ? `<path d="${va}" fill="none" stroke="${pct >= 90 ? '#FF6B00' : '#00E5FF'}" stroke-width="5"/>` : ''}
        <text x="60" y="59" text-anchor="middle" fill="#E0FCFF" font-family="var(--font-mono)" font-weight="700" font-size="19">${txt}</text>
        <text x="60" y="72" text-anchor="middle" fill="#00E5FF" font-family="var(--font-mono)" font-size="6.6" letter-spacing="1.4">${sub}</text>
      </svg>`;
    }

    // Default / Titanium Studio Pro — Machined Recessed Ring
    const va = arc(60, 60, 44, 0, Math.max(2, pct * 3.6));
    return `<svg class="nx-gauge-svg" viewBox="0 0 120 120" width="${size}" height="${size}">
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="8"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="rgba(var(--primary-rgb),0.18)" stroke-width="1.2" stroke-dasharray="2 5"/>
      ${va ? `<path d="${va}" fill="none" stroke="var(--accent-primary)" stroke-width="8" stroke-linecap="round"/>` : ''}
      <text x="60" y="60" text-anchor="middle" fill="var(--ink)" font-family="var(--font-display)" font-weight="700" font-size="22">${txt}</text>
      <text x="60" y="73" text-anchor="middle" fill="var(--taupe)" font-size="6.8" font-weight="700" letter-spacing="1.2">${sub}</text>
    </svg>`;
  }

  function renderBar(pctRaw, conceptOverride) {
    const pct = clamp(pctRaw);
    const concept = conceptOverride || getConcept();

    if (concept === 'f1-pitwall') {
      const cells = 16, lit = Math.round((pct / 100) * cells);
      let html = '<div class="nx-bar-f1">';
      for (let i = 0; i < cells; i++) {
        const cls = i < lit ? (i >= 13 ? 'lit red' : i >= 9 ? 'lit amb' : 'lit') : '';
        html += `<span class="nx-f1-cell ${cls}"></span>`;
      }
      return html + '</div>';
    }
    if (concept === 'swiss-horology') {
      return `<div class="nx-bar-horo"><div class="nx-bar-horo-fill" style="width:${pct}%;"></div><div class="nx-bar-horo-ticks"><span>E</span><span>½</span><span>F</span></div></div>`;
    }
    if (concept === 'mission-control') {
      return `<div class="nx-bar-space"><div class="nx-bar-space-fill" style="width:${pct}%;"></div><span class="nx-bar-caret" style="left:${pct}%;"></span></div>`;
    }
    if (concept === 'dune-arrakis') {
      return `<div class="nx-bar-dune"><div class="nx-bar-dune-fill" style="width:${pct}%;"></div><span class="nx-bar-sun" style="left:${pct}%;"></span></div>`;
    }
    if (concept === 'tron-grid') {
      return `<div class="nx-bar-tron"><div class="nx-bar-tron-fill" style="width:${pct}%;"></div></div>`;
    }
    return `<div class="score-bar-track"><div class="score-bar-fill" style="width:${pct}%;"></div></div>`;
  }

  window.NexoraThemes = { getConcept, getMeta, renderGauge, renderBar };
})();
