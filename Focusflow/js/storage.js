/**
 * Focusflow/js/storage.js — Nexora V10.4 Persistence, NexoraDB & Full Backup Engine
 * • IndexedDB stores: wardrobeMedia, stealthMedia, wallpaperMedia, pdfMedia
 * • Open Study Book icon on FF.Icons.study + complete icon set (no missing icons)
 * • Sleep Tracker • Style Profile • Screen-Time Budgets • Steps • XP Ranks & Boss Battles
 * • Full .nexora ZIP Backup/Restore (State + Wardrobe + Stealth Vault + Wallpaper + PDFs)
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const STATE_KEY = 'nexora_v1_state';
  const OLD_STATE_KEY = 'focusflow_v1_state';
  const BACKUPS_KEY = 'nexora_v1_backups';
  const DB_NAME = 'NexoraDB';
  const DB_VERSION = 3;
  const MEDIA_STORE = 'wardrobeMedia';
  const STEALTH_STORE = 'stealthMedia';
  const WALLPAPER_STORE = 'wallpaperMedia';
  const PDF_STORE = 'pdfMedia';

  const ANIMATION_META = [
    { key: 'viewCrossfade', label: 'Theme View Transitions', desc: 'Theme-exclusive tab switching (F1 snap, Web drop, Katana slice, System arise)' },
    { key: 'navPillGlide', label: 'Nav Active Highlight', desc: 'Gliding glow behind active navigation buttons' },
    { key: 'navIconPop', label: 'Nav Icon Micro-Pop', desc: 'Spring pop when tapping Center Study Orb & nav tabs' },
    { key: 'sheetSpring', label: 'Bottom Sheet Spring', desc: 'Momentum slide-up for Explore, Time & Style sheets' },
    { key: 'modalIris', label: 'Modal Iris Bloom', desc: 'Smooth center zoom for dialogs and pickers' },
    { key: 'cardCascade', label: 'Staggered Card Reveal', desc: 'Cards cascade smoothly on dashboard open' },
    { key: 'tactilePress', label: 'Tactile Press Recoil', desc: 'Crisp scale-down feedback on cards & buttons' },
    { key: 'editFloat', label: 'Edit Mode Float', desc: 'Visual highlight while rearranging Home widgets' },
    { key: 'bentoReflow', label: 'Bento Resize Pop', desc: 'Clean settle when resizing or reordering widgets' },
    { key: 'rimShimmer', label: 'Gyro & Touch Specular Light', desc: 'Real-time metallic light tracking finger/tilt across glass' },
    { key: 'ringSweep', label: 'Gauge Perimeter Sweep', desc: 'Arc Reactor coils, Diamond perimeter & 24-LED RPM motion' },
    { key: 'numberRollup', label: 'Telemetry Updates', desc: 'Live numerical readout updates' },
    { key: 'zenPulse', label: 'Zen Launch Sequences', desc: 'F1 5-Light car race, rocket ignition, shoji doors & ARISE' },
    { key: 'miniTimerDot', label: 'Mini-Timer Live Pulse', desc: 'Heartbeat dot on floating mini-timer' },
    { key: 'barWave', label: 'Themed Bar Motion', desc: 'Ammo-clip tracer glow & LED progress bars' },
    { key: 'checkDraw', label: 'Checkmark Stroke Draw', desc: 'Checkmark draw + theme SFX on task completion' },
    { key: 'swipeFollow', label: 'Gesture Tracking', desc: 'Responsive swipe tracking across headers & rows' },
    { key: 'prGlow', label: 'PR & Rank Gold Shimmer', desc: 'Celebration highlight on new PRs & theme ranks' },
    { key: 'setSweep', label: 'Guided Player Transitions', desc: 'Smooth transition into Rest & Next Exercise' },
    { key: 'toggleSpring', label: 'Theme Toggle Physics', desc: 'Custom slider physics per theme (DRS, Web, Reactor, Coin)' },
    { key: 'wheelSnap', label: 'Time Wheel Snap', desc: 'Center highlight scaling in Glass Time Picker' },
    { key: 'outfitStagger', label: 'Style Studio Reveals', desc: 'Lookbook & Discover recommendation stagger' },
    { key: 'toastSlide', label: 'Theme Alerts & Toasts', desc: 'Themed floating alerts slide cleanly' },
    { key: 'orbDrift', label: '120Hz Canvas Particle FX', desc: 'F1 pit smoke, swaying webs, forge embers & shadow smoke' }
  ];

  const DEFAULT_ANIMATIONS = ANIMATION_META.reduce((acc, m) => {
    acc[m.key] = true;
    return acc;
  }, {});

  const svgWrap = (inner, size = 18) =>
    `<svg viewBox="
