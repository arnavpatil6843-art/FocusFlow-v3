/**
 * Focusflow/js/icons.js — Nexora V10.12 Aesthetic Duotone-Depth Vector Icons
 * Subtle inner translucent fills + precision 1.7px rounded strokes
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const ico = (body, sz = 19) =>
    `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  FF.Icons = {
    home: ico('<path d="M4.5 10.5L12 4l7.5 6.5V19a1.8 1.8 0 0 1-1.8 1.8H6.3A1.8 1.8 0 0 1 4.5 19v-8.5z" fill="currentColor" fill-opacity="0.14"/><path d="M9.5 20.8v-5.6a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v5.6"/>'),
    timetable: ico('<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="currentColor" fill-opacity="0.12"/><path d="M3.5 9.8h17M8 3v3.5M16 3v3.5"/><path d="M8 14h3.5M8 17.2h6.5"/>'),
    study: ico('<path d="M2.5 5.2h6.8a3.2 3.2 0 0 1 2.7 1.5v12.8a2.6 2.6 0 0 0-2.4-1.5H2.5z" fill="currentColor" fill-opacity="0.15"/><path d="M21.5 5.2h-6.8a3.2 3.2 0 0 0-2.7 1.5v12.8a2.6 2.6 0 0 1 2.4-1.5h7.1z" fill="currentColor" fill-opacity="0.08"/>'),
    fitness: ico('<rect x="4.5" y="7" width="3" height="10" rx="1.2" fill="currentColor" fill-opacity="0.22"/><rect x="16.5" y="7" width="3" height="10" rx="1.2" fill="currentColor" fill-opacity="0.22"/><path d="M2.5 9.5v5M21.5 9.5v5M7.5 12h9"/>'),
    habits: ico('<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="M8.4 12.2l2.4 2.4 5-5.2"/>'),
    styleStudio: ico('<path d="M12 6.5a2 2 0 1 0-2-2"/><path d="M12 6.5v2.1L4 14a1.6 1.6 0 0 0 .9 2.9h14.2a1.6 1.6 0 0 0 .9-2.9L12 8.6z" fill="currentColor" fill-opacity="0.14"/>'),
    analytics: ico('<path d="M4 19.5h16"/><rect x="5.2" y="12.2" width="3.2" height="7.3" rx="1.1" fill="currentColor" fill-opacity="0.16"/><rect x="10.4" y="8.2" width="3.2" height="11.3" rx="1.1" fill="currentColor" fill-opacity="0.24"/><rect x="15.6" y="4.5" width="3.2" height="15" rx="1.1" fill="currentColor" fill-opacity="0.34"/>'),
    settings: ico('<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.22"/><path d="M12 3.2v2.1M12 18.7v2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M3.2 12h2.1M18.7 12h2.1M5.8 18.2l1.5-1.5M16.7 7.3l1.5-1.5"/>'),
    more: ico('<circle cx="6" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18" cy="12" r="1.5" fill="currentColor"/>'),
    search: ico('<circle cx="11" cy="11" r="6.6" fill="currentColor" fill-opacity="0.10"/><path d="M19.8 19.8l-4-4"/>', 17),
    edit: ico('<path d="M12 20h8.5"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.2 18.8l-3.8 1 1-3.8z" fill="currentColor" fill-opacity="0.14"/>', 17),
    close: ico('<path d="M18 6L6 18M6 6l12 12"/>', 15),
    check: ico('<path d="M5 12.5l4.2 4.2L19 7"/>', 14),
    chevronLeft: ico('<path d="M15 18l-6-6 6-6"/>', 17),
    chevronRight: ico('<path d="M9 18l6-6-6-6"/>', 16),
    sparkle: ico('<path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2z" fill="currentColor" fill-opacity="0.20"/>', 18),
    palette: ico('<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><circle cx="9.2" cy="9.5" r="1.1" fill="currentColor"/><circle cx="14.5" cy="9" r="1.1" fill="currentColor"/><circle cx="9" cy="14.2" r="1.1" fill="currentColor"/><path d="M14.5 14.5a2 2 0 1 1 2 2"/>', 18),
    layers: ico('<path d="M12 3.2l8.5 4.3L12 11.8 3.5 7.5z" fill="currentColor" fill-opacity="0.18"/><path d="M3.5 12l8.5 4.3 8.5-4.3"/><path d="M3.5 16.5L12 20.8l8.5-4.3"/>', 18),
    font: ico('<path d="M5 19L10.5 5h3L19 19"/><path d="M7.4 14h9.2"/>', 18),
    zap: ico('<path d="M13 2.8L4.8 13h6.4L10.2 21.2 19.2 11h-6.4z" fill="currentColor" fill-opacity="0.22"/>', 18),
    bell: ico('<path d="M18 15.5H6l1.5-2.5V9.5a4.5 4.5 0 0 1 9 0V13z" fill="currentColor" fill-opacity="0.16"/><path d="M10 18.5a2 2 0 0 0 4 0"/>', 18),
    shield: ico('<path d="M12 3.2l7.2 2.9v5.4c0 4.5-3 7.8-7.2 9.3-4.2-1.5-7.2-4.8-7.2-9.3V6.1z" fill="currentColor" fill-opacity="0.16"/>', 18),
    lock: ico('<rect x="5" y="10.5" width="14" height="9.8" rx="2.6" fill="currentColor" fill-opacity="0.16"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/>', 18),
    database: ico('<ellipse cx="12" cy="5.6" rx="7.2" ry="2.6" fill="currentColor" fill-opacity="0.20"/><path d="M4.8 5.6v12.8c0 1.4 3.2 2.6 7.2 2.6s7.2-1.2 7.2-2.6V5.6"/><path d="M4.8 12c0 1.4 3.2 2.6 7.2 2.6s7.2-1.2 7.2-2.6"/>', 18),
    book: ico('<path d="M4.2 19.4A2.4 2.4 0 0 1 6.6 17H19.8V3.2H6.6a2.4 2.4 0 0 0-2.4 2.4z" fill="currentColor" fill-opacity="0.14"/><path d="M4.2 19.4V20.8H19.8"/>', 18),
    camera: ico('<path d="M4 8.5A2.4 2.4 0 0 1 6.4 6.1H8l1.5-2h5l1.5 2h1.6A2.4 2.4 0 0 1 20 8.5v8.8a2.4 2.4 0 0 1-2.4 2.4H6.4A2.4 2.4 0 0 1 4 17.3z" fill="currentColor" fill-opacity="0.14"/><circle cx="12" cy="13" r="3.1"/>', 17),
    hanger: ico('<path d="M12 6.5a2 2 0 1 0-2-2"/><path d="M12 6.5v2.1L4 14a1.6 1.6 0 0 0 .9 2.9h14.2a1.6 1.6 0 0 0 .9-2.9L12 8.6z" fill="currentColor" fill-opacity="0.14"/>', 18)
  };
})();
