/**
 * Focusflow/js/icons.js — Nexora V10.16 Self-Contained 3D Hardware & Micro SVG Icons
 * • Zero external PNG files to upload
 * • Mounts one shared <defs> SVG in document.body so gradients never break in Android WebView
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});

  function ensureSharedDefs() {
    if (document.getElementById('nx-hw-shared-defs')) return;
    const mount = () => {
      if (document.getElementById('nx-hw-shared-defs') || !document.body) return;
      const wrap = document.createElement('div');
      wrap.id = 'nx-hw-shared-defs';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
      wrap.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" viewBox="0 0 48 48">
          <defs>
            <linearGradient id="nxg-rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#D8D2C6" stop-opacity="0.88"/>
              <stop offset="35%" stop-color="#6B6862" stop-opacity="0.72"/>
              <stop offset="72%" stop-color="#22252D" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#8A857C" stop-opacity="0.62"/>
            </linearGradient>
            <linearGradient id="nxg-plate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#232630"/>
              <stop offset="48%" stop-color="#13151B"/>
              <stop offset="100%" stop-color="#090A0E"/>
            </linearGradient>
            <linearGradient id="nxg-sheen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="nxg-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F7EBD2"/>
              <stop offset="44%" stop-color="#C8AD7A"/>
              <stop offset="100%" stop-color="#6E562E"/>
            </linearGradient>
            <linearGradient id="nxg-gold-v" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F5E5C4"/>
              <stop offset="50%" stop-color="#BFA16B"/>
              <stop offset="100%" stop-color="#5C4725"/>
            </linearGradient>
            <linearGradient id="nxg-steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F1F5F9"/>
              <stop offset="42%" stop-color="#94A3B8"/>
              <stop offset="100%" stop-color="#334155"/>
            </linearGradient>
            <linearGradient id="nxg-darkmetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="50%" stop-color="#1E2430"/>
              <stop offset="100%" stop-color="#0D1017"/>
            </linearGradient>
            <linearGradient id="nxg-emerald" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#B7F4D8"/>
              <stop offset="45%" stop-color="#4D9E81"/>
              <stop offset="100%" stop-color="#1B4D3E"/>
            </linearGradient>
            <linearGradient id="nxg-crimson" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FCA5A5"/>
              <stop offset="45%" stop-color="#DC2626"/>
              <stop offset="100%" stop-color="#6E1111"/>
            </linearGradient>
            <linearGradient id="nxg-cyan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#E0F2FE"/>
              <stop offset="48%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#0369A1"/>
            </linearGradient>
            <linearGradient id="nxg-violet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#DDD6FE"/>
              <stop offset="48%" stop-color="#9368D9"/>
              <stop offset="100%" stop-color="#4C1D95"/>
            </linearGradient>
            <linearGradient id="nxg-amber" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FEF3C7"/>
              <stop offset="48%" stop-color="#E59B38"/>
              <stop offset="100%" stop-color="#78350F"/>
            </linearGradient>
            <radialGradient id="nxg-orb-steel" cx="34%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#F1F5F9"/>
              <stop offset="46%" stop-color="#64748B"/>
              <stop offset="100%" stop-color="#0F172A"/>
            </radialGradient>
            <radialGradient id="nxg-drop" cx="34%" cy="36%" r="66%">
              <stop offset="0%" stop-color="#CBD5E1"/>
              <stop offset="34%" stop-color="#334155"/>
              <stop offset="82%" stop-color="#06080C"/>
              <stop offset="100%" stop-color="#94A3B8"/>
            </radialGradient>
            <radialGradient id="nxg-lens" cx="38%" cy="35%" r="64%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.52"/>
              <stop offset="52%" stop-color="#1E1B4B" stop-opacity="0.82"/>
              <stop offset="100%" stop-color="#050608"/>
            </radialGradient>
            <pattern id="nxg-carbon" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#111318"/>
              <path d="M0 0h2v2H0zM2 2h2v2H2z" fill="#1F232C"/>
              <path d="M2 0h2v2H2z" fill="#161921"/>
            </pattern>
          </defs>
        </svg>`;
      document.body.appendChild(wrap);
    };
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  ensureSharedDefs();

  const CHASSIS = `
    <rect x="1.2" y="1.2" width="45.6" height="45.6" rx="12" fill="url(#nxg-rim)"/>
    <rect x="3" y="3" width="42" height="42" rx="10.4" fill="url(#nxg-plate)"/>
    <path d="M5 13A8 8 0 0 1 13 5h22a8 8 0 0 1 8 8v5c-9 3.6-29 3.6-38 0z" fill="url(#nxg-sheen)"/>`;

  const hw = (art) =>
    `<svg class="nx-hw-svg" viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">${CHASSIS}${art}</svg>`;

  const micro = (body, sz = 16) =>
    `<svg class="nx-micro-svg" viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  FF.Icons = {
    ensureSharedDefs,

    /* Core Navigation & Dashboards — 3D Obsidian & Brushed Gold/Titanium Tiles */
    home: hw(`
      <path d="M10.5 23.5L24 12l13.5 11.5" fill="none" stroke="url(#nxg-gold)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14 22.5v13a1.5 1.5 0 0 0 1.5 1.5h17a1.5 1.5 0 0 0 1.5-1.5v-13L24 14.2z" fill="url(#nxg-gold-v)" stroke="#F5E6C8" stroke-width="0.7"/>
      <rect x="20.5" y="26.5" width="7" height="10.5" rx="1.2" fill="#0D0F14" stroke="#6E562E" stroke-width="0.9"/>
      <rect x="22" y="28.2" width="4" height="7.5" rx="0.6" fill="url(#nxg-amber)" fill-opacity="0.55"/>
    `),

    timetable: hw(`
      <rect x="10.5" y="13.5" width="27" height="23.5" rx="4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.3"/>
      <path d="M10.5 20.5h27" stroke="url(#nxg-gold)" stroke-width="1.4"/>
      <rect x="16" y="9.5" width="3.2" height="7" rx="1.6" fill="url(#nxg-gold)"/>
      <rect x="28.8" y="9.5" width="3.2" height="7" rx="1.6" fill="url(#nxg-gold)"/>
      <rect x="15" y="24" width="4.2" height="3.2" rx="0.9" fill="url(#nxg-gold)"/>
      <rect x="21.9" y="24" width="4.2" height="3.2" rx="0.9" fill="#94A3B8" fill-opacity="0.6"/>
      <rect x="28.8" y="24" width="4.2" height="3.2" rx="0.9" fill="#94A3B8" fill-opacity="0.6"/>
      <rect x="15" y="30" width="4.2" height="3.2" rx="0.9" fill="#94A3B8" fill-opacity="0.6"/>
      <rect x="21.9" y="30" width="11.1" height="3.2" rx="0.9" fill="url(#nxg-emerald)"/>
    `),

    study: hw(`
      <path d="M10 14.5h10.5a3.5 3.5 0 0 1 3.5 3.5v16.5a3 3 0 0 0-3-2.2H10z" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.7"/>
      <path d="M38 14.5H27.5a3.5 3.5 0 0 0-3.5 3.5v16.5a3 3 0 0 1 3-2.2H38z" fill="url(#nxg-gold-v)" stroke="#F7EBD2" stroke-width="0.7"/>
      <path d="M24 18v16.5" stroke="#3E2F17" stroke-width="1.4"/>
      <path d="M13.5 20h6M13.5 24h5.5M28.5 20h6M28.5 24h5.5" stroke="#4A381C" stroke-width="1.2" stroke-linecap="round"/>
    `),

    studyTracker: hw(`
      <rect x="10" y="12.5" width="28" height="23" rx="3.8" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.3"/>
      <rect x="14" y="17.5" width="12" height="2.6" rx="1.3" fill="url(#nxg-gold)"/>
      <rect x="14" y="23" width="9" height="2.6" rx="1.3" fill="url(#nxg-gold)" fill-opacity="0.75"/>
      <rect x="14" y="28.5" width="11" height="2.6" rx="1.3" fill="url(#nxg-gold)" fill-opacity="0.55"/>
      <circle cx="32.5" cy="24" r="5.8" fill="url(#nxg-emerald)" stroke="#D8F9E8" stroke-width="0.9"/>
      <path d="M29.8 24.1l1.9 1.9 3.6-3.8" fill="none" stroke="#081A13" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    fitness: hw(`
      <rect x="17" y="21.8" width="14" height="4.4" rx="1.2" fill="url(#nxg-steel)"/>
      <path d="M20.5 22v4M24 22v4M27.5 22v4" stroke="#334155" stroke-width="0.9"/>
      <rect x="11.5" y="15" width="5.6" height="18" rx="2" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.2"/>
      <rect x="8.5" y="18.2" width="3.2" height="11.6" rx="1.2" fill="url(#nxg-gold)"/>
      <rect x="30.9" y="15" width="5.6" height="18" rx="2" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.2"/>
      <rect x="36.3" y="18.2" width="3.2" height="11.6" rx="1.2" fill="url(#nxg-gold)"/>
    `),

    habits: hw(`
      <circle cx="24" cy="24" r="14" fill="#101319" stroke="url(#nxg-gold)" stroke-width="2.6"/>
      <circle cx="24" cy="24" r="10.6" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="0.9"/>
      <path d="M17.5 24.4l4.5 4.5 8.8-9.2" fill="none" stroke="url(#nxg-emerald)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M17.5 24.4l4.5 4.5 8.8-9.2" fill="none" stroke="#D1FAE5" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    styleStudio: hw(`
      <path d="M24 14.5a3.2 3.2 0 1 0-3.2-3.2" fill="none" stroke="url(#nxg-gold)" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M24 14.5v3.2L10.2 29.2a2.2 2.2 0 0 0 1.4 3.8h24.8a2.2 2.2 0 0 0 1.4-3.8L24 17.7z" fill="url(#nxg-gold)" fill-opacity="0.22" stroke="url(#nxg-gold)" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M14 30.2h20" stroke="#F7EBD2" stroke-opacity="0.55" stroke-width="1"/>
    `),

    hanger: hw(`
      <path d="M24 14.5a3.2 3.2 0 1 0-3.2-3.2" fill="none" stroke="url(#nxg-gold)" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M24 14.5v3.2L10.2 29.2a2.2 2.2 0 0 0 1.4 3.8h24.8a2.2 2.2 0 0 0 1.4-3.8L24 17.7z" fill="url(#nxg-gold)" fill-opacity="0.22" stroke="url(#nxg-gold)" stroke-width="2.3" stroke-linejoin="round"/>
    `),

    analytics: hw(`
      <rect x="10" y="34.2" width="28" height="2.8" rx="1.4" fill="url(#nxg-steel)"/>
      <rect x="12.2" y="23.5" width="6.2" height="10.2" rx="1.5" fill="url(#nxg-emerald)" stroke="url(#nxg-gold)" stroke-width="1.2"/>
      <rect x="20.9" y="17.5" width="6.2" height="16.2" rx="1.5" fill="url(#nxg-emerald)" stroke="url(#nxg-gold)" stroke-width="1.2"/>
      <rect x="29.6" y="11.5" width="6.2" height="22.2" rx="1.5" fill="url(#nxg-emerald)" stroke="url(#nxg-gold)" stroke-width="1.2"/>
    `),

    settings: hw(`
      <circle cx="24" cy="24" r="11.8" fill="none" stroke="url(#nxg-gold)" stroke-width="3.6" stroke-dasharray="3.2 3"/>
      <circle cx="24" cy="24" r="9.4" fill="#13161E" stroke="url(#nxg-steel)" stroke-width="2"/>
      <circle cx="24" cy="24" r="4.2" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.9"/>
      <circle cx="24" cy="24" r="1.6" fill="#0B0D12"/>
    `),

    more: hw(`
      <rect x="10.5" y="27" width="27" height="4.5" rx="2.2" fill="#090A0E"/>
      <circle cx="15" cy="24" r="3.8" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.6"/>
      <circle cx="24" cy="24" r="3.8" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.6"/>
      <circle cx="33" cy="24" r="3.8" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.6"/>
    `),

    /* Header & Utility Tiles */
    search: hw(`
      <path d="M26.8 26.8l8.8 8.8" stroke="url(#nxg-gold)" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="21.2" cy="21.2" r="9.5" fill="url(#nxg-lens)" stroke="url(#nxg-steel)" stroke-width="2.4"/>
      <path d="M16.8 18.2a5.5 5.5 0 0 1 6.2-1.8" fill="none" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="1.3" stroke-linecap="round"/>
    `),

    edit: hw(`
      <path d="M15 15l5.5-5.5 17 17-3.5 9-9-3.5z" fill="url(#nxg-gold)" stroke="#F7EBD2" stroke-width="0.8" stroke-linejoin="round"/>
      <path d="M19 19l8 8" stroke="#4A381C" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="27.5" cy="27.5" r="1.5" fill="#181510"/>
      <path d="M28.5 28.5l5.5 5.5" stroke="#181510" stroke-width="1.1"/>
    `),

    profile: hw(`
      <circle cx="24" cy="24" r="14.2" fill="none" stroke="url(#nxg-steel)" stroke-width="1.6"/>
      <circle cx="24" cy="18.2" r="5" fill="url(#nxg-gold)"/>
      <path d="M14.5 34.2c1.6-5.2 5.4-7.6 9.5-7.6s7.9 2.4 9.5 7.6" fill="url(#nxg-gold-v)" stroke="#F7EBD2" stroke-width="0.7"/>
    `),

    sparkle: hw(`
      <polygon points="24,8.5 27.6,20.4 39.5,24 27.6,27.6 24,39.5 20.4,27.6 8.5,24 20.4,20.4" fill="url(#nxg-gold)" stroke="#FFFBEB" stroke-width="0.8" stroke-linejoin="round"/>
      <polygon points="24,16 26,22 32,24 26,26 24,32 22,26 16,24 22,22" fill="#FFFBEB" fill-opacity="0.5"/>
    `),

    palette: hw(`
      <path d="M24 10.5c7.8 0 13.8 5.6 13.8 12.6 0 4.2-2.6 6.6-6.2 6.6h-2.2c-1.8 0-3 1.2-3 2.8 0 2.4-1.6 4.2-4.6 4.2-7.2 0-12.6-5.8-12.6-13.2 0-7.4 6.5-13 14.8-13z" fill="url(#nxg-steel)" stroke="#F8FAFC" stroke-width="0.8"/>
      <circle cx="17.5" cy="19.5" r="2.3" fill="url(#nxg-gold)"/>
      <circle cx="23.5" cy="15.5" r="2.3" fill="url(#nxg-emerald)"/>
      <circle cx="30" cy="18.5" r="2.3" fill="url(#nxg-cyan)"/>
      <circle cx="31.5" cy="24.5" r="2.3" fill="url(#nxg-crimson)"/>
      <circle cx="19" cy="28.5" r="2.6" fill="#0D0F14"/>
    `),

    layers: hw(`
      <polygon points="24,25.5 37,31.5 24,37.5 11,31.5" fill="url(#nxg-gold-v)" stroke="#F5E6C8" stroke-width="0.8"/>
      <polygon points="24,18.5 37,24.5 24,30.5 11,24.5" fill="#1E293B" fill-opacity="0.85" stroke="url(#nxg-steel)" stroke-width="1"/>
      <polygon points="24,11 37,17 24,23 11,17" fill="url(#nxg-gold)" fill-opacity="0.32" stroke="url(#nxg-gold)" stroke-width="1.4"/>
    `),

    font: hw(`
      <path d="M24 10.5v4.5M14.5 37.5L24 13.5l9.5 24" fill="none" stroke="url(#nxg-gold)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.5 27.5h15" stroke="url(#nxg-steel)" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="24" cy="15" r="2.6" fill="#0D0F14" stroke="url(#nxg-steel)" stroke-width="1.5"/>
    `),

    zap: hw(`
      <polygon points="26.5,9 13.5,26.2 22.8,26.2 20.5,39 34.5,21.2 25.2,21.2" fill="url(#nxg-gold)" stroke="#FFFBEB" stroke-width="0.9" stroke-linejoin="round"/>
    `),

    bell: hw(`
      <path d="M24 10.5v2.8" stroke="url(#nxg-gold)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M15.5 28.5V21a8.5 8.5 0 1 1 17 0v7.5l3.2 4H12.3z" fill="url(#nxg-gold-v)" stroke="#F7EBD2" stroke-width="0.8" stroke-linejoin="round"/>
      <circle cx="24" cy="35.2" r="2.6" fill="url(#nxg-gold)"/>
    `),

    shield: hw(`
      <path d="M24 9.5l13 4.8v9.8c0 7.6-5.3 12.6-13 15.2-7.7-2.6-13-7.6-13-15.2v-9.8z" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M24 13.2l9.5 3.6v7.1c0 5.5-3.8 9.2-9.5 11.2-5.7-2-9.5-5.7-9.5-11.2v-7.1z" fill="none" stroke="url(#nxg-gold)" stroke-width="1.4"/>
    `),

    lock: hw(`
      <path d="M17.5 22.5v-5a6.5 6.5 0 0 1 13 0v5" fill="none" stroke="url(#nxg-steel)" stroke-width="3" stroke-linecap="round"/>
      <rect x="13" y="21.5" width="22" height="15.5" rx="3.4" fill="url(#nxg-gold-v)" stroke="#F7EBD2" stroke-width="0.9"/>
      <circle cx="24" cy="28" r="2.2" fill="#181510"/>
      <path d="M24 29.5v3.5" stroke="#181510" stroke-width="2" stroke-linecap="round"/>
    `),

    database: hw(`
      <ellipse cx="24" cy="32.5" rx="12" ry="4.4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-gold)" stroke-width="1.1"/>
      <ellipse cx="24" cy="24.5" rx="12" ry="4.4" fill="url(#nxg-darkmetal)" stroke="url(#nxg-gold)" stroke-width="1.1"/>
      <ellipse cx="24" cy="16.5" rx="12" ry="4.4" fill="url(#nxg-steel)" stroke="#F8FAFC" stroke-width="1"/>
      <ellipse cx="24" cy="16.5" rx="5.5" ry="1.8" fill="#0F172A"/>
    `),

    book: hw(`
      <rect x="13" y="10.5" width="22" height="27" rx="3" fill="url(#nxg-darkmetal)" stroke="url(#nxg-gold)" stroke-width="1.5"/>
      <rect x="13" y="10.5" width="5.8" height="27" rx="1.8" fill="url(#nxg-gold)"/>
      <path d="M16 37.5v3.5l2-1.4 2 1.4v-3.5" fill="url(#nxg-amber)"/>
    `),

    camera: hw(`
      <rect x="10" y="16" width="28" height="19.5" rx="3.6" fill="url(#nxg-darkmetal)" stroke="url(#nxg-steel)" stroke-width="1.4"/>
      <path d="M17 16l2-3.2h10l2 3.2" fill="url(#nxg-steel)"/>
      <circle cx="24" cy="25.8" r="6.8" fill="url(#nxg-lens)" stroke="url(#nxg-steel)" stroke-width="1.8"/>
      <circle cx="24" cy="25.8" r="2.6" fill="#05070A"/>
      <circle cx="33.5" cy="19.5" r="1.4" fill="url(#nxg-crimson)"/>
    `),

    /* Crisp Micro-Control Glyphs (Always Pure Stroke SVG) */
    close: micro('<path d="M18 6L6 18M6 6l12 12"/>', 15),
    check: micro('<path d="M5 12.5l4.2 4.2L19 7"/>', 14),
    chevronLeft: micro('<path d="M15 18l-6-6 6-6"/>', 17),
    chevronRight: micro('<path d="M9 18l6-6-6-6"/>', 16),
    chevronDown: micro('<path d="M6 9l6 6 6-6"/>', 15),
    clock: micro('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 15),
    calendar: micro('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/>', 15),
    trash: micro('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 16),
    flame: micro('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>', 16),
    trophy: micro('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>', 16),
    sleep: micro('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 16)
  };
})();
