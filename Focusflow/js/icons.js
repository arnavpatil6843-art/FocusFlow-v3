/**
 * Focusflow/js/icons.js — Nexora V10.11 Clean Minimal Hairline Icons
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const svg = (paths, sz = 19) =>
    `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  FF.Icons = {
    home: svg('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.8V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.8"/><path d="M9.5 21v-6a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v6"/>'),
    timetable: svg('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/><path d="M8 14h3M8 17.5h6"/>'),
    study: svg('<path d="M2 4h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/>'),
    fitness: svg('<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
    habits: svg('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.3 2.3 4.8-5"/>'),
    styleStudio: svg('<path d="M12 6.5a2 2 0 1 0-2-2"/><path d="M12 6.5v2.2L3.8 14a1.6 1.6 0 0 0 .9 2.9h14.6a1.6 1.6 0 0 0 .9-2.9L12 8.7z"/>'),
    analytics: svg('<path d="M4 19.5h16"/><rect x="5.5" y="12" width="3" height="7.5" rx="1"/><rect x="10.5" y="8" width="3" height="11.5" rx="1"/><rect x="15.5" y="4.5" width="3" height="15" rx="1"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/>'),
    more: svg('<circle cx="6" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18" cy="12" r="1.4" fill="currentColor"/>'),
    search: svg('<circle cx="11" cy="11" r="6.8"/><path d="M20 20l-4.2-4.2"/>', 17),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', 17),
    close: svg('<path d="M18 6L6 18M6 6l12 12"/>', 15),
    check: svg('<path d="M5 12.5l4.2 4.2L19 7"/>', 14),
    chevronLeft: svg('<path d="M15 18l-6-6 6-6"/>', 17),
    chevronRight: svg('<path d="M9 18l6-6-6-6"/>', 16),
    sparkle: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>', 18),
    palette: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="9.2" cy="9.5" r="1" fill="currentColor"/><circle cx="14.5" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="14.2" r="1" fill="currentColor"/><path d="M14.5 14.5a2 2 0 1 1 2 2"/>', 18),
    layers: svg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>', 18),
    font: svg('<path d="M5 19L10.5 5h3L19 19"/><path d="M7.2 14h9.6"/>', 18),
    zap: svg('<path d="M13 2.5L4.5 13h6.5L10 21.5 19.5 11H13z"/>', 18),
    bell: svg('<path d="M18 15.5H6l1.5-2.5V9.5a4.5 4.5 0 0 1 9 0V13l1.5 2.5z"/><path d="M10 18.5a2 2 0 0 0 4 0"/>', 18),
    shield: svg('<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8-7.5 9.5-4.4-1.5-7.5-4.9-7.5-9.5V6L12 3z"/>', 18),
    lock: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', 18),
    database: svg('<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"/><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>', 18),
    book: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3z"/>', 18),
    camera: svg('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9z"/><circle cx="12" cy="13" r="3.2"/>', 17),
    hanger: svg('<path d="M12 6.5a2 2 0 1 0-2-2"/><path d="M12 6.5v2.2L3.8 14a1.6 1.6 0 0 0 .9 2.9h14.6a1.6 1.6 0 0 0 .9-2.9L12 8.7z"/>', 18)
  };
})();
