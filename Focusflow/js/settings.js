/**
 * Focusflow/js/settings.js — Nexora V10.16 5-Tier Settings, Explicit Dock, Widget-Themed 20 Worlds & Field Manual
 * • Displays 3D hardware tiles across all Settings rows and 44×44 emblems + widget backdrops in 20 Worlds
 * • Stealth Mode completely excluded from Settings (only accessible via Smart Typer search PIN / first-time "stealth mode")
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const T = () => window.NexoraThemes;
  const esc = (s) => FF.Utils.escapeHtml(s);

  let activeSubPage = null;
  let activeThemeCategory = 'all';
  let activeGuideTab = 'all';
  let guideQuery = '';

  const SIDE_TABS = [
    { id: 'home', label: 'Home' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'studyTracker', label: 'Study Tracker' },
    { id: 'fitness', label: 'Fitness' },
    { id: 'habits', label: 'Habits' },
    { id: 'styleStudio', label: 'Style Studio' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' }
  ];

  const UI_THEMES = [
    { id: 'obsidian-champagne', category: 'dark', mode: 'dark', name: '1. Obsidian Glass', desc: 'Frosted glass & champagne silk', primary: '#C8B48E', secondary: '#4D9E81', tertiary: '#7CCFB2', cream: '#08090C' },
    { id: 'cyber-matrix', category: 'dark', mode: 'dark', name: '2. Cyber Matrix', desc: 'Carbon grid & slate-cyan glow', primary: '#38BDF8', secondary: '#34D399', tertiary: '#7DD3FC', cream: '#05090E' },
    { id: 'crimson-noir', category: 'dark', mode: 'dark', name: '3. Crimson Noir', desc: 'Muted ruby velvet & noir wine', primary: '#E16B7D', secondary: '#B84254', tertiary: '#F3A2AE', cream: '#0F0709' },
    { id: 'sapphire-abyss', category: 'dark', mode: 'dark', name: '4. Sapphire Abyss', desc: 'Midnight ocean & cobalt accent', primary: '#60A5FA', secondary: '#3B82F6', tertiary: '#93C5FD', cream: '#080D16' },
    { id: 'amethyst-twilight', category: 'dark', mode: 'dark', name: '5. Amethyst Twilight', desc: 'Restrained royal violet', primary: '#A78BFA', secondary: '#6366F1', tertiary: '#C4B5FD', cream: '#0B0812' },
    { id: 'pearl-ivory', category: 'light', mode: 'light', name: '6. Vogue Pearl Ivory', desc: 'Editorial cream & gold', primary: '#8C6D3B', secondary: '#586F51', tertiary: '#C5A46D', cream: '#F5EFE6' },
    { id: 'matcha-zen', category: 'light', mode: 'light', name: '7. Matcha Zen', desc: 'Tea green & parchment', primary: '#5A7D4E', secondary: '#7FA06E', tertiary: '#A6C495', cream: '#F2F5EB' },
    { id: 'nordic-porcelain', category: 'light', mode: 'light', name: '8. Nordic Porcelain', desc: 'Clean white & glacial blue', primary: '#2563EB', secondary: '#0EA5E9', tertiary: '#60A5FA', cream: '#F5F7FA' },
    { id: 'rose-silk', category: 'light', mode: 'light', name: '9. Rose Quartz Silk', desc: 'Cashmere blush & wine', primary: '#BE185D', secondary: '#DB2777', tertiary: '#F472B6', cream: '#FAF0F2' },
    { id: 'coastal-glass', category: 'light', mode: 'light', name: '10. Coastal Lagoon', desc: 'Aqua & seafoam mint', primary: '#0F766E', secondary: '#0D9488', tertiary: '#2DD4BF', cream: '#EDF7F6' },
    { id: 'bauhaus-graphite', category: 'minimal', mode: 'dark', name: '11. Bauhaus Graphite', desc: 'Graphite & vermilion', primary: '#E05A34', secondary: '#D4D4D8', tertiary: '#A1A1AA', cream: '#111215' },
    { id: 'swiss-monolith', category: 'minimal', mode: 'dark', name: '12. Swiss Monolith', desc: 'High-contrast B&W', primary: '#F4F4F5', secondary: '#9CA3AF', tertiary: '#D4D4D8', cream: '#060607' },
    { id: 'retro-terminal', category: 'minimal', mode: 'dark', name: '13. Amber Phosphor CRT', desc: 'Command terminal amber', primary: '#D99B38', secondary: '#A16207', tertiary: '#FDE68A', cream: '#0C0B09' },
    { id: 'solarized-slate', category: 'minimal', mode: 'dark', name: '14. Solarized Slate', desc: 'Slate & deep cyan', primary: '#2AA198', secondary: '#3B82F6', tertiary: '#84CC16', cream: '#052028' },
    { id: 'blueprint-studio', category: 'minimal', mode: 'dark', name: '15. Blueprint Studio', desc: 'Architectural cyan', primary: '#7DB4F5', secondary: '#93C5FD', tertiary: '#E2E8F0', cream: '#0C1A30' },
    { id: 'neo-brutalism', category: 'trendy', mode: 'light', name: '16. Neo-Brutalist Pop', desc: 'Muted pop contrast', primary: '#C43B5A', secondary: '#1A7F8B', tertiary: '#C98E1D', cream: '#F7EBE8' },
    { id: 'liquid-aurora', category: 'trendy', mode: 'dark', name: '17. Liquid Aurora', desc: 'Iridescent glass', primary: '#E06C9F', secondary: '#38B2AC', tertiary: '#9F7AEA', cream: '#080710' },
    { id: 'y2k-cyber', category: 'trendy', mode: 'dark', name: '18. Y2K Cyber Chrome', desc: 'Chrome & muted lime', primary: '#9AC95B', secondary: '#C084FC', tertiary: '#60A5FA', cream: '#090B10' },
    { id: 'sunset-mirage', category: 'trendy', mode: 'dark', name: '19. Sunset Mirage', desc: 'Espresso & coral glow', primary: '#E58C52', secondary: '#C95B6B', tertiary: '#F4C078', cream: '#120909' },
    { id: 'bioluminescent-forest', category: 'trendy', mode: 'dark', name: '20. Bioluminescent Forest', desc: 'Dark moss & emerald', primary: '#34A87F', secondary: '#22A3B8', tertiary: '#96E2C5', cream: '#050E0A' }
  ];

  const HOME_COMPOSITIONS = [
    { id: 'bento-deck', name: 'Crystal Bento Deck', desc: 'Balanced 12-col refractive cards' },
    { id: 'cockpit-split', name: 'Telemetry Split Cockpit', desc: 'Compact instrument grid' },
    { id: 'hero-dial', name: 'Hero-Dial Centerpiece', desc: 'Centered Daily Score gauge' },
    { id: 'diagonal-action', name: 'Diagonal-Cut Action', desc: 'Chamfered tactical framing' }
  ];

  const SHELL_LAYOUTS = [
    { id: 'nebula-bento', name: 'Nebula Bento' }, { id: 'pill-nano', name: 'Nano Pill Dock' },
    { id: 'dock-minimal', name: 'Icon-Only Dock' }, { id: 'zen-edge', name: 'Edge-to-Edge Bar' },
    { id: 'top-bar', name: 'Top Command Bar' }, { id: 'monolith-stack', name: 'Monolith Flat' },
    { id: 'orbit-float', name: 'Orbit Float Dock' }, { id: 'studio-grid', name: 'Studio Crisp Grid' },
    { id: 'obsidian-rail', name: 'Obsidian Rail' }, { id: 'horizon-deck', name: 'Horizon Deck' }
  ];

  const GLASS_STYLES = [
    { id: 'crystal', name: 'Crystal Clear', desc: 'Refractive glass over video' },
    { id: 'frosted', name: 'Frosted Glass', desc: 'Balanced mid-density blur' },
    { id: 'velvet', name: 'Velvet Matte', desc: 'Deeper privacy sheen' }
  ];

  const CORNER_STYLES = [
    { id: 'editorial', name: 'Editorial Rounded', desc: 'Balanced organic curves' },
    { id: 'pill', name: 'Soft Pill', desc: 'Flowing rounded radii' },
    { id: 'studio', name: 'Crisp Studio', desc: 'Architectural tight corners' }
  ];

  const FONT_PRESETS = {
    editorial: { name: 'Editorial Pearl', serif: "'Cormorant Garamond', Georgia, serif" },
    minimal: { name: 'Modern Minimal', serif: "'Plus Jakarta Sans', sans-serif" },
    literary: { name: 'Warm Literary', serif: "'Cinzel', Georgia, serif" },
    mono: { name: 'Monospace Discipline', serif: "'JetBrains Mono', monospace" }
  };

  const SIGNATURE_ANIMATIONS = [
    { id: 'cinema', name: 'Cinema', desc: 'Theme motion & launches' },
    { id: 'calm', name: 'Calm', desc: 'Subtle fades & ticks' },
    { id: 'zero', name: 'Zero', desc: 'Static, maximum battery' }
  ];

  const FIELD_MANUAL = [
    { id: 'home', title: 'Home Command Deck', tag: 'Overview', summary: 'Daily briefing, score index, readiness, exam countdown, and customizable bento tiles.', controls: 'Long-press any tile to enter edit mode: drag by the handle, tap ‹/› to nudge, tap size pill to cycle 2×1–4×2, or tap × to hide.' },
    { id: 'timetable', title: 'Timetable', tag: 'Schedule', summary: 'Date-navigable blocks with frosted glass date, time, and category pickers.', controls: 'Tap + Task to schedule fixed or flexible blocks.' },
    { id: 'study', title: 'Study Timer & Zen', tag: 'Center Orb', summary: 'Focus presets, Zen curtain, floating mini-timer, and offline PDF reader.', controls: 'Launch directly from the raised center Study orb.' },
    { id: 'studyTracker', title: 'Study Tracker', tag: 'JEE Prep', summary: 'Chapter-wise syllabus, PYQ counter, zero-backlog queue, date-wise test scores, and 28d/90d heatmap with weekly recovery day.', controls: 'Open from More → Study Tracker.' },
    { id: 'fitness', title: 'Fitness Cockpit', tag: 'Training', summary: 'Full-screen guided player, inline steppers, and 7-day logs.', controls: 'Switch Routines, 7-Day, and PRs.' },
    { id: 'habits', title: 'Habit Rhythm', tag: 'Consistency', summary: 'Grouped daily rituals with streaks and freeze tokens.', controls: 'Tap to check off and earn XP.' },
    { id: 'styleStudio', title: 'Style Studio', tag: 'Stylist', summary: 'Stylist Chat (links on request), Lookbook Canvas, and My Capsule.', controls: 'Use Fit Focus to crop & score garments.' },
    { id: 'analytics', title: 'Analytics & Budgets', tag: 'Telemetry', summary: 'Daily score breakdown, sleep readiness, and study momentum.', controls: 'Log sleep to calibrate readiness.' },
    { id: 'settings', title: 'Settings & 20 Worlds', tag: 'System', summary: 'Explicit 5-slot dock, 20 worlds, palettes, widgets, and .nexora backups.', controls: 'Customize your workspace, themes, and backup files.' }
  ];

  function applyPalettePreset() {
    const st = FF.Storage.getState();
    const id = st.settings.palettePreset || 'obsidian-champagne';
    const pal = UI_THEMES.find((p) => p.id === id) || UI_THEMES[0];
    document.documentElement.setAttribute('data-ui', pal.id);
    document.body.className = `theme-${pal.id} ${pal.mode === 'dark' ? 'theme-dark' : 'theme-light'}`;
  }

  function applyGlassAndCornerStyle() {
    const st = FF.Storage.getState();
    document.documentElement.setAttribute('data-glass', st.settings.glassStyle || 'crystal');
    document.documentElement.setAttribute('data-glass-finish', st.settings.glassFinish || 'shiny');
    document.documentElement.setAttribute('data-corners', st.settings.cornerStyle || 'editorial');
  }

  function applyFontPreset() {
    const st = FF.Storage.getState();
    document.documentElement.setAttribute('data-font', st.settings.fontPreset || 'editorial');
  }

  function renderMainMenu(root, st) {
    const s = st.settings || {};
    const f = s.features || {};
    const concept = s.conceptTheme || 'none';
    const themeObj = T()?.getTheme?.(concept) || { name: 'Palette Pure' };
    const pal = UI_THEMES.find((p) => p.id === (s.palettePreset || 'obsidian-champagne')) || UI_THEMES[0];
    const font = FONT_PRESETS[s.fontPreset || 'editorial'] || FONT_PRESETS.editorial;
    const isNative = FF.Native?.isNativeAndroid?.();
    const slots = FF.Navigation?.getExplicitSlots?.() || { slot1: 'home', slot2: 'timetable', slot4: 'fitness' };
    const perf = FF.Engines?.getPerfProfile?.() || { dpr: 1.5, fbmOctaves: 5, lowPower: false };

    const row = (id, icon, title, sub) => `
      <button type="button" class="settings-row-btn" data-open-sub="${id}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${icon}</span>
          <span><div class="settings-row-title">${esc(title)}</div><div class="settings-row-sub">${esc(sub)}</div></span>
        </span>
        <span class="settings-chevron">${FF.Icons.chevronRight}</span>
      </button>`;

    const actionRow = (act, icon, title, sub) => `
      <button type="button" class="settings-row-btn" data-set-act="${act}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${icon}</span>
          <span><div class="settings-row-title">${esc(title)}</div><div class="settings-row-sub">${esc(sub)}</div></span>
        </span>
        <span class="settings-chevron">${FF.Icons.chevronRight}</span>
      </button>`;

    const featSwitch = (key, title, sub, def = true) => `
      <label class="switch-row" style="padding:0.65rem 0.9rem;border-top:1px solid var(--surface-border);">
        <div><div class="settings-row-title" style="font-size:0.86rem;">${esc(title)}</div><div class="settings-row-sub">${esc(sub)}</div></div>
        <span class="switch"><input type="checkbox" data-feat-key="${key}" ${(f[key] ?? def) ? 'checked' : ''}><span class="switch-slider"></span></span>
      </label>`;

    root.innerHTML = `
      <div class="section-header"><div class="section-title-row"><h2 class="section-title">Settings</h2><div class="section-theme-stripe"></div></div></div>
      <div class="stack-md">
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">01 Profile &amp; Identity</div>
          <div class="glass-card settings-group-card">
            ${row('profile', FF.Icons.profile || FF.Icons.home, 'Profile, Call-Wordmark & Goals', `${st.profile.name} • ${st.profile.examGoal?.name || 'Exam Goal'}`)}
            ${actionRow('wizard', FF.Icons.sparkle, 'Streamlined Setup Wizard', 'Calibrate call-sign, primary mission & spotlight tour')}
            ${row('nav_dock', FF.Icons.more, 'Explicit 5-Slot Navigation Dock', `${slots.slot1} • ${slots.slot2} • [Study Orb] • ${slots.slot4} • More`)}
          </div>
        </div>

        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">02 Themes &amp; Aesthetics</div>
          <div class="glass-card settings-group-card">
            ${row('worlds', FF.Icons.sparkle, '21 Flagship Theme Worlds', `${themeObj.name} • ${Math.round((s.videoOpacity ?? 0.9) * 100)}% clarity`)}
            ${featSwitch('videoAutoPlay', 'Background Video Auto-Play', 'Loop ambient world video behind glass', true)}
            ${row('palettes', FF.Icons.palette, '20 Whole-App Palettes', `${pal.name} (${pal.category.toUpperCase()})`)}
            ${featSwitch('oklchEngine', 'Culori OKLCH True-Color Engine', 'Perceptual gradient & glow calibration', true)}
            <div style="padding:0.55rem 0.9rem;border-top:1px solid var(--surface-border);">
              <div class="settings-row-title" style="font-size:0.86rem;">Optics: Glass Surface Finish</div>
              <div class="settings-row-sub" style="margin-bottom:0.35rem;">Matte (Velvet Diffusion) vs. Shiny (Crystalline Specular Highlight)</div>
              <div class="chip-group">
                ${[{ id: 'matte', label: 'Matte (Velvet)' }, { id: 'shiny', label: 'Shiny (Crystalline)' }].map((gf) => `<button type="button" class="chip-btn ${(s.glassFinish || 'shiny') === gf.id ? 'active' : ''}" data-glass-finish="${gf.id}">${gf.label}</button>`).join('')}
              </div>
            </div>
            ${row('glass', FF.Icons.font, 'Optics, Corners, Fonts & Wallpaper', `${s.glassStyle || 'crystal'} • ${s.glassFinish || 'shiny'} • ${font.name}`)}
            ${row('layouts', FF.Icons.layers, 'Compositions & Shell Layouts', `${s.homeComposition || 'bento-deck'} • ${s.layoutPreset || 'nebula-bento'}`)}
            ${row('widgets', FF.Icons.layers, 'Android Home Widgets', `${s.themeWidgets !== false ? 'Themed artwork' : `Glass ${s.widgetGlassAlpha ?? 12}%`}`)}
          </div>
        </div>

        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">03 Motion &amp; Cinema VFX</div>
          <div class="glass-card settings-group-card">
            ${featSwitch('cinemaLaunch', 'Cinema Launch Sequences', '3D PBR & shader intros on theme switch', true)}
            <div style="padding:0.55rem 0.9rem;border-top:1px solid var(--surface-border);">
              <div class="tiny-note" style="margin-bottom:0.35rem;">Launch &amp; Motion Speed</div>
              <div class="chip-group">
                ${['cinema', 'calm', 'zero'].map((m) => `<button type="button" class="chip-btn ${(s.motionSpeed || 'cinema') === m ? 'active' : ''}" data-inline-motion="${m}">${m.toUpperCase()}</button>`).join('')}
              </div>
            </div>
            ${featSwitch('virtualCockpit', 'Interactive Virtual Cockpit (Zen)', 'Gyro F1 RPM, Kyoto rain & Stark wireframe', true)}
            ${featSwitch('physicsEngine', 'Interactive Physics Engine', 'Matter.js coin tumble & Lookbook gravity', true)}
            ${featSwitch('confettiFx', 'Celebration Fireworks & Sparks', 'Theme-tinted bursts on PRs & Boss wins', true)}
            ${featSwitch('smoothScroll', 'Smooth Inertia Scrolling', 'Lenis synced to GSAP ticker', true)}
            ${featSwitch('batterySaver', 'Galaxy F23 Auto Battery Saver', `DPR ≤ 1.5 • ${perf.fbmOctaves} octaves • ${perf.lowPower ? '30FPS SAVER' : '60FPS LOCKED'}`, true)}
            ${row('animations', FF.Icons.zap, '24 Animation Channels', `Live Galaxy F23 5G Profiler & channel toggles`)}
          </div>
        </div>

        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">04 Audio &amp; Guardian AI</div>
          <div class="glass-card settings-group-card">
            ${row('notifications', FF.Icons.bell, 'Master Sound & Alerts', `${s.notificationsMaster !== false ? 'Active' : 'Muted'} • ${s.notifLeadMinutes || 10}m lead`)}
            ${featSwitch('voiceAssistant', 'Multilingual AI Teacher & Guardian', 'Hindi, Marathi, English, Hinglish & Manglish', true)}
            <div style="padding:0.55rem 0.9rem;border-top:1px solid var(--surface-border);">
              <div class="tiny-note" style="margin-bottom:0.35rem;">Guardian Persona Filter</div>
              <div class="chip-group">
                ${['auto', 'pitwall', 'jarvis', 'capcom', 'monarch', 'zen'].map((p) => `<button type="button" class="chip-btn ${(f.voicePersona || 'auto') === p ? 'active' : ''}" data-voice-persona="${p}">${p.toUpperCase()}</button>`).join('')}
              </div>
            </div>
            ${featSwitch('spatialAudio', '3D Positional Audio', 'StereoPannerNode touch panning', true)}
            ${featSwitch('focusSoundscapes', 'Focus Soundscapes (Zen)', 'Rain, Station, Vinyl, Wind, Ocean, Sanctuary', true)}
            <div style="padding:0.55rem 0.9rem;border-top:1px solid var(--surface-border);">
              <div class="tiny-note" style="margin-bottom:0.35rem;">Haptic Strength</div>
              <div class="chip-group">
                ${['off', 'light', 'medium', 'crisp'].map((h) => `<button type="button" class="chip-btn ${(f.hapticTier || s.hapticTier || 'medium') === h ? 'active' : ''}" data-haptic-tier="${h}">${h.charAt(0).toUpperCase() + h.slice(1)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">05 AI &amp; Biometrics</div>
          <div class="glass-card settings-group-card">
            ${featSwitch('semanticSearch', 'Smart Semantic Search', 'Offline cosine synonym search in Smart Typer', true)}
            ${featSwitch('eyeTracker', 'Distraction Eye-Tracker (1-Min Alert)', 'MediaPipe 4Hz Zen gaze monitor (camera)', false)}
            ${featSwitch('autoGarmentTag', 'Auto Garment Tagger', 'On-device color, warmth & fabric estimator', true)}
          </div>
        </div>

        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">06 Telemetry &amp; System</div>
          <div class="glass-card settings-group-card">
            ${featSwitch('ebbinghausDecay', 'Study & Spaced Repetition', 'Ebbinghaus retention decay & PYQ velocity', true)}
            ${featSwitch('collisionGuard', 'Schedule Collision Guard', 'Overlap alerts, +10m buffers & midnight triage', true)}
            ${featSwitch('overloadMath', 'Fitness & Overload Math', 'Epley E1RM PRs & 48h muscle recovery radar', true)}
            ${featSwitch('habitFreeze', 'Habit Discipline Rules', 'Never Miss Twice & Streak Freeze economy', true)}
            ${actionRow('recap', FF.Icons.sparkle, 'Blockbuster 15s Daily Recap', 'Compile 9:16 vertical reel with Time Conversion')}
            ${row('permissions', FF.Icons.shield, 'Android Permissions & Shield', isNative ? 'Accessibility, Overlay, Usage & Steps' : 'APK native hooks')}
            ${row('backup', FF.Icons.database, 'Full Backup & Vault (.nexora)', 'State, media, wallpaper & PDFs')}
            ${row('guide', FF.Icons.book, 'Interactive Field Guide & Tour', 'Gestures, 12 modules & Driver.js spotlight')}
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-open-sub]').forEach((b) => { b.onclick = () => { FF.Utils.haptic?.(6); openSubPage(b.dataset.openSub); }; });
    root.querySelectorAll('[data-glass-finish]').forEach((b) => {
      b.onclick = () => {
        const gf = b.dataset.glassFinish;
        FF.Storage.updateState((x) => { x.settings.glassFinish = gf; });
        applyGlassAndCornerStyle();
        renderMainMenu(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-set-act]').forEach((b) => {
      b.onclick = () => {
        const act = b.dataset.setAct;
        if (act === 'wizard') FF.SetupWizard?.open?.();
        else if (act === 'recap') FF.CinemaTrailer?.open?.();
      };
    });
    root.querySelectorAll('[data-feat-key]').forEach((chk) => {
      chk.onchange = () => {
        const k = chk.dataset.featKey;
        FF.Storage.updateState((x) => {
          x.settings.features = x.settings.features || {};
          x.settings.features[k] = chk.checked;
        });
        if (k === 'oklchEngine') FF.Engines?.applyOklchPalette?.();
        if (k === 'smoothScroll') FF.Motion?.syncLenis?.();
        if (k === 'voiceAssistant') FF.VoiceAssistant?.syncVisibility?.();
        if (k === 'batterySaver') renderMainMenu(root, FF.Storage.getState());
        if (k === 'videoAutoPlay') FF.App?.applyAllAppearance?.();
      };
    });
    root.querySelectorAll('[data-inline-motion]').forEach((b) => {
      b.onclick = () => {
        const m = b.dataset.inlineMotion;
        FF.Storage.updateState((x) => { x.settings.motionSpeed = m; });
        document.documentElement.setAttribute('data-motion', m);
        T()?.mountEffects?.();
        renderMainMenu(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-voice-persona]').forEach((b) => {
      b.onclick = () => {
        const p = b.dataset.voicePersona;
        FF.Storage.updateState((x) => {
          x.settings.features = x.settings.features || {};
          x.settings.features.voicePersona = p;
        });
        renderMainMenu(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-haptic-tier]').forEach((b) => {
      b.onclick = () => {
        const h = b.dataset.hapticTier;
        FF.Storage.updateState((x) => {
          x.settings.hapticTier = h;
          x.settings.hapticsEnabled = h !== 'off';
          x.settings.features = x.settings.features || {};
          x.settings.features.hapticTier = h;
        });
        FF.Utils.haptic?.(10);
        renderMainMenu(root, FF.Storage.getState());
      };
    });
  }

  function renderGuideSection() {
    if (FF.Guide?.renderHtml) return FF.Guide.renderHtml();
    return '';
  }

  function renderSubPage(root, st) {
    const s = st.settings || {};
    const curConcept = s.conceptTheme || 'none';
    const curPalette = s.palettePreset || 'obsidian-champagne';
    let bodyHtml = '';

    if (activeSubPage === 'nav_dock') {
      const slots = FF.Navigation?.getExplicitSlots?.() || { slot1: 'home', slot2: 'timetable', slot4: 'fitness' };
      const mkSelect = (slotKey, label, curVal) => `
        <div class="form-group">
          <label class="form-label" for="dock-${slotKey}">${label}</label>
          <select id="dock-${slotKey}" class="input-field" data-dock-slot="${slotKey}">
            ${SIDE_TABS.map((t) => `<option value="${t.id}" ${curVal === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
          </select>
        </div>`;
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="tiny-note">Slot 3 is locked to the raised <strong>Study</strong> orb. Slot 5 is <strong>More</strong>. Changing one slot never shuffles others.</div>
          ${mkSelect('slot1', 'Slot 1 (Left)', slots.slot1)}
          ${mkSelect('slot2', 'Slot 2 (Inner-Left)', slots.slot2)}
          ${mkSelect('slot4', 'Slot 4 (Inner-Right)', slots.slot4)}
        </div>`;
    } else if (activeSubPage === 'worlds') {
      const catalog = T()?.getCatalog?.() || [];
      const brightPct = Math.round((s.videoOpacity ?? 0.90) * 100);
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="stack-sm">
            <div class="flex-between">
              <strong>Video Clarity</strong>
              <span id="vb-readout" class="badge-pill tabular-nums">${brightPct}%</span>
            </div>
            <input type="range" id="vb-slider" min="30" max="100" step="2" value="${brightPct}" style="width:100%;accent-color:var(--accent-primary);">
          </div>
          <div class="nx-theme-showcase-grid">
            ${catalog.map((th) => `
              <button type="button" class="nx-theme-showcase ${curConcept === th.id ? 'active' : ''}" data-concept-pick="${esc(th.id)}" style="--wt-bg:${esc(th.bg)};--wt-dot:${esc(th.dot)};--wt-sec:${esc(th.sec)};">
                ${T()?.renderWorldWidgetBg?.(th.id) || ''}
                <span class="nx-theme-crest">${T()?.renderCrest?.(th.id, 44) || ''}</span>
                <div class="nx-theme-info">
                  <div class="nx-theme-name">${esc(th.name)}</div>
                  <div class="nx-theme-sub">${esc(th.sub)}</div>
                </div>
              </button>`).join('')}
          </div>
        </div>`;
    } else if (activeSubPage === 'palettes') {
      const list = activeThemeCategory === 'all' ? UI_THEMES : UI_THEMES.filter((t) => t.category === activeThemeCategory);
      bodyHtml = `<div class="glass-card card-pad stack-md"><div class="chip-group">${['all', 'dark', 'light', 'minimal', 'trendy'].map((c) => `<button type="button" class="chip-btn ${activeThemeCategory === c ? 'active' : ''}" data-cat-flt="${c}">${c.toUpperCase()}</button>`).join('')}</div><div class="palette-grid">${list.map((pal) => `<button type="button" class="palette-swatch-card ${curPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}"><div class="palette-multi-strip"><span class="palette-strip-color" style="background:${pal.cream};"></span><span class="palette-strip-color" style="background:${pal.primary};"></span><span class="palette-strip-color" style="background:${pal.secondary};"></span><span class="palette-strip-color" style="background:${pal.tertiary};"></span></div><strong style="font-size:0.84rem;margin-top:0.2rem;">${esc(pal.name)}</strong><div class="tiny-note">${esc(pal.desc)}</div></button>`).join('')}</div></div>`;
    } else if (activeSubPage === 'layouts') {
      bodyHtml = `<div class="glass-card card-pad stack-md"><div class="grid-2">${HOME_COMPOSITIONS.map((hc) => `<button type="button" class="palette-swatch-card ${(s.homeComposition || 'bento-deck') === hc.id ? 'active' : ''}" data-hc-pick="${hc.id}"><strong>${esc(hc.name)}</strong><span class="tiny-note">${esc(hc.desc)}</span></button>`).join('')}</div><div class="chip-group">${SHELL_LAYOUTS.map((ly) => `<button type="button" class="chip-btn ${(s.layoutPreset || 'nebula-bento') === ly.id ? 'active' : ''}" data-ly-pick="${ly.id}">${esc(ly.name)}</button>`).join('')}</div></div>`;
    } else if (activeSubPage === 'glass') {
      bodyHtml = `<div class="glass-card card-pad stack-md"><div class="grid-3">${GLASS_STYLES.map((g) => `<button type="button" class="palette-swatch-card ${(s.glassStyle || 'crystal') === g.id ? 'active' : ''}" data-glass-key="${g.id}"><strong>${esc(g.name)}</strong><span class="tiny-note">${esc(g.desc)}</span></button>`).join('')}</div><div class="grid-3">${CORNER_STYLES.map((c) => `<button type="button" class="palette-swatch-card ${(s.cornerStyle || 'editorial') === c.id ? 'active' : ''}" data-corner-key="${c.id}"><strong>${esc(c.name)}</strong><span class="tiny-note">${esc(c.desc)}</span></button>`).join('')}</div><div class="grid-2">${Object.entries(FONT_PRESETS).map(([k, fp]) => `<button type="button" class="palette-swatch-card ${(s.fontPreset || 'editorial') === k ? 'active' : ''}" data-font-key="${k}"><div style="font-family:${fp.serif};font-size:1.1rem;color:var(--accent-primary);">Nexora</div><strong>${esc(fp.name)}</strong></button>`).join('')}</div><div class="grid-2"><label class="btn btn-primary btn-sm" style="cursor:pointer;" for="set-wp-inp">Wallpaper<input id="set-wp-inp" type="file" accept="image/*" class="hidden"></label><button type="button" class="btn btn-danger btn-sm" id="set-wp-clear">Clear</button></div></div>`;
    } else if (activeSubPage === 'animations') {
      const anims = s.animations || {};
      const perf = FF.Engines?.getPerfProfile?.() || { dpr: 1.5, fbmOctaves: 5, lowPower: false };
      bodyHtml = `<div class="glass-card card-pad stack-md"><div class="glass-subcard flex-between"><div><strong>Galaxy F23 5G Profile</strong><div class="tiny-note">DPR ≤ ${perf.maxDpr || 1.5} • ${perf.fbmOctaves} FBM Octaves</div></div><span class="badge accent">${perf.lowPower ? 'SAVER 30FPS' : 'LOCKED 60FPS'}</span></div><div class="grid-3">${SIGNATURE_ANIMATIONS.map((m) => `<button type="button" class="palette-swatch-card ${(s.motionSpeed || 'cinema') === m.id ? 'active' : ''}" data-motion-pick="${m.id}"><strong>${esc(m.name)}</strong><span class="tiny-note">${esc(m.desc)}</span></button>`).join('')}</div><div class="stack-sm">${(FF.Storage.ANIMATION_META || []).map((m) => `<label class="switch-row" style="border-bottom:1px solid var(--surface-border);"><div><strong style="font-size:0.82rem;">${esc(m.label)}</strong><div class="tiny-note">${esc(m.desc)}</div></div><span class="switch"><input type="checkbox" data-anim-key="${esc(m.key)}" ${anims[m.key] !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label>`).join('')}</div></div>`;
    } else if (activeSubPage === 'widgets') {
      const alpha = Number.isFinite(Number(s.widgetGlassAlpha)) ? Number(s.widgetGlassAlpha) : 12;
      bodyHtml = `<div class="glass-card card-pad stack-md"><label class="switch-row"><div><strong>Themed Widgets</strong><div class="tiny-note">On: theme art • Off: crystal glass</div></div><span class="switch"><input type="checkbox" id="wg-theme-tog" ${s.themeWidgets !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label><div class="chip-group">${[0, 12, 28, 45].map((pct) => `<button type="button" class="chip-btn ${alpha === pct ? 'active' : ''}" data-wg-alpha="${pct}">${pct}%</button>`).join('')}</div><button type="button" class="btn btn-primary btn-sm" id="wg-push-btn">Refresh Widgets</button></div>`;
    } else if (activeSubPage === 'notifications') {
      bodyHtml = `<div class="glass-card card-pad stack-sm"><label class="switch-row"><strong>Master Alerts</strong><span class="switch"><input type="checkbox" id="set-notif-master" ${s.notificationsMaster !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label><label class="switch-row"><strong>Haptics</strong><span class="switch"><input type="checkbox" id="set-haptics" ${s.hapticsEnabled !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label><div class="form-group"><label class="form-label" for="set-sound">Sound Profile</label><select id="set-sound" class="input-field"><option value="chimes" ${(s.soundProfile || 'chimes') === 'chimes' ? 'selected' : ''}>Short Tactile Ticks</option><option value="silent" ${s.soundProfile === 'silent' ? 'selected' : ''}>Silent</option></select></div><div class="form-group"><label class="form-label" for="set-lead">Reminder Lead (Mins)</label><input id="set-lead" type="number" min="0" max="60" class="input-field" value="${s.notifLeadMinutes ?? 10}"></div><button type="button" class="btn btn-primary btn-sm" id="set-notif-save">Save</button></div>`;
    } else if (activeSubPage === 'permissions') {
      bodyHtml = `<div class="glass-card card-pad stack-sm"><div class="glass-subcard flex-between"><strong>Accessibility</strong><button type="button" class="btn btn-primary btn-sm" id="p-grant-acc">Open</button></div><div class="glass-subcard flex-between"><strong>Overlay</strong><button type="button" class="btn btn-ghost btn-sm" id="p-grant-ov">Open</button></div><div class="glass-subcard flex-between"><strong>Usage Stats</strong><button type="button" class="btn btn-ghost btn-sm" id="p-grant-usg">Open</button></div><div class="glass-subcard flex-between"><strong>Steps</strong><button type="button" class="btn btn-sage btn-sm" id="p-grant-stp">Allow</button></div></div>`;
    } else if (activeSubPage === 'backup') {
      const backups = FF.Storage.getBackups?.() || [];
      bodyHtml = `<div class="glass-card card-pad stack-md"><div class="grid-2"><button type="button" class="btn btn-primary btn-sm" id="bk-export">Export .nexora</button><label class="btn btn-sage btn-sm" style="cursor:pointer;" for="bk-import">Restore<input id="bk-import" type="file" accept=".nexora,.zip" class="hidden"></label></div>${backups.map((b) => `<div class="glass-subcard flex-between"><span class="tiny-note">${esc(b.date)}</span><button type="button" class="btn btn-ghost btn-sm" data-bk-res="${esc(b.id)}">Restore</button></div>`).join('')}<button type="button" class="btn btn-danger btn-sm" id="bk-reset-all">Reset Data</button></div>`;
    } else if (activeSubPage === 'guide') {
      bodyHtml = renderGuideSection();
    } else {
      bodyHtml = `<div class="glass-card card-pad stack-sm"><div class="form-row"><div class="form-group"><label class="form-label" for="set-name">Name</label><input id="set-name" class="input-field" value="${esc(st.profile.name || '')}" placeholder="Name"></div><div class="form-group"><label class="form-label" for="set-alias">App Alias</label><input id="set-alias" class="input-field" value="${esc(st.profile.appAlias || 'NEXORA')}" placeholder="Alias"></div></div><div class="form-group"><label class="form-label" for="set-focus">Primary Focus</label><input id="set-focus" class="input-field" value="${esc(st.profile.primaryFocus || '')}" placeholder="e.g. JEE + Glow-up"></div><div class="form-group"><label class="form-label" for="set-persona">Header Display</label><select id="set-persona" class="input-field"><option value="greeting" ${(st.profile.headerPersona || 'greeting') === 'greeting' ? 'selected' : ''}>Greeting</option><option value="mantra" ${st.profile.headerPersona === 'mantra' ? 'selected' : ''}>Mantra</option></select></div><div class="form-group"><label class="form-label" for="set-mantra">Header Mantra</label><input id="set-mantra" class="input-field" value="${esc(st.profile.headerMantra || '')}" placeholder="Mantra"></div><div class="form-group"><label class="form-label" for="set-gemkey">Gemini API Key (Optional)</label><input id="set-gemkey" type="password" class="input-field" value="${esc(st.styleStudio?.geminiApiKey || '')}" placeholder="Optional Gemini API key"></div><button type="button" class="btn btn-primary" id="set-save-profile">Save</button></div>`;
    }

    const titles = { profile: 'Profile', nav_dock: 'Navigation Dock', worlds: '20 Worlds', palettes: 'Palettes', layouts: 'Layouts', glass: 'Glass & Fonts', animations: 'Motion & 24 Channels', widgets: 'Widgets', notifications: 'Sound & Alerts', permissions: 'Permissions', backup: 'Backup', guide: 'Field Guide' };
    root.innerHTML = `<div class="section-header"><div class="flex-center" style="gap:0.6rem;"><button type="button" class="icon-btn" id="set-back-btn">${FF.Icons.chevronLeft}</button><h2 class="section-title" style="font-size:1.35rem;">${esc(titles[activeSubPage] || 'Settings')}</h2></div></div>${bodyHtml}`;

    FF.Utils?.hydrateGlassPickers?.(root);
    if (activeSubPage === 'guide') FF.Guide?.bindEvents?.(root);

    root.querySelector('#set-back-btn').onclick = closeSubPage;
    root.querySelectorAll('[data-dock-slot]').forEach((sel) => {
      sel.onchange = () => {
        const slotKey = sel.dataset.dockSlot;
        const val = sel.value;
        FF.Storage.updateState((x) => {
          x.navigation = x.navigation || {};
          const cur = FF.Navigation.getExplicitSlots();
          cur[slotKey] = val;
          x.navigation.dockSlots = cur;
          x.navigation.mobileShortcuts = [cur.slot1, cur.slot2, cur.slot4];
        });
        FF.Navigation.syncMobileShortcuts();
      };
    });
    root.querySelector('#vb-slider')?.addEventListener('input', (e) => { const pct = Number(e.target.value); const dec = (pct / 100).toFixed(2); document.documentElement.style.setProperty('--video-opacity', dec); root.querySelector('#vb-readout').textContent = `${pct}%`; FF.Storage.updateState((x) => { x.settings.videoOpacity = Number(dec); }, true); });
    root.querySelectorAll('[data-concept-pick]').forEach((b) => { b.onclick = () => { const id = b.dataset.conceptPick; FF.Storage.updateState((x) => { x.settings.conceptTheme = id; }); T()?.applyTheme?.(id); T()?.playThemeSfx?.('check'); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-cat-flt]').forEach((b) => { b.onclick = () => { activeThemeCategory = b.dataset.catFlt; renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-palette-key]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.palettePreset = b.dataset.paletteKey; }); FF.App?.applyAllAppearance?.(); FF.Engines?.applyOklchPalette?.(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-hc-pick]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.homeComposition = b.dataset.hcPick; }); document.documentElement.setAttribute('data-home-comp', b.dataset.hcPick); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-ly-pick]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.layoutPreset = b.dataset.lyPick; }); document.documentElement.setAttribute('data-layout', b.dataset.lyPick); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-glass-key]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.glassStyle = b.dataset.glassKey; }); applyGlassAndCornerStyle(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-corner-key]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.cornerStyle = b.dataset.cornerKey; }); applyGlassAndCornerStyle(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-font-key]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.fontPreset = b.dataset.fontKey; }); applyFontPreset(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelector('#set-wp-inp')?.addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { await FF.Media.saveWallpaper(r.result); FF.Storage.updateState((x) => { x.settings.hasCustomWallpaper = true; }); FF.App?.applyAllAppearance?.(); }; r.readAsDataURL(f); });
    root.querySelector('#set-wp-clear')?.addEventListener('click', async () => { await FF.Media.deleteWallpaper(); FF.Storage.updateState((x) => { x.settings.hasCustomWallpaper = false; }); FF.App?.applyAllAppearance?.(); });
    root.querySelectorAll('[data-motion-pick]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.motionSpeed = b.dataset.motionPick; }); document.documentElement.setAttribute('data-motion', b.dataset.motionPick); T()?.mountEffects?.(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelectorAll('[data-anim-key]').forEach((chk) => { chk.onchange = () => { FF.Storage.updateState((x) => { x.settings.animations[chk.dataset.animKey] = chk.checked; }); T()?.mountEffects?.(); }; });
    root.querySelector('#wg-theme-tog')?.addEventListener('change', (e) => { FF.Storage.updateState((x) => { x.settings.themeWidgets = e.target.checked; }); FF.App?.syncNativeWidgets?.(); });
    root.querySelectorAll('[data-wg-alpha]').forEach((b) => { b.onclick = () => { FF.Storage.updateState((x) => { x.settings.widgetGlassAlpha = Number(b.dataset.wgAlpha); }); FF.App?.syncNativeWidgets?.(); renderSubPage(root, FF.Storage.getState()); }; });
    root.querySelector('#wg-push-btn')?.addEventListener('click', () => { FF.App?.syncNativeWidgets?.(); FF.Utils.showToast('Widgets updated'); });
    root.querySelector('#set-notif-save')?.addEventListener('click', () => {
      const hapticsOn = root.querySelector('#set-haptics').checked;
      FF.Storage.updateState((x) => {
        x.settings.notificationsMaster = root.querySelector('#set-notif-master').checked;
        x.settings.hapticsEnabled = hapticsOn;
        x.settings.soundProfile = root.querySelector('#set-sound').value;
        x.settings.notifLeadMinutes = Math.max(0, Number(root.querySelector('#set-lead').value) || 10);
        x.settings.features = x.settings.features || {};
        if (!hapticsOn) x.settings.features.hapticTier = 'off';
        else if ((x.settings.features.hapticTier || 'off') === 'off') x.settings.features.hapticTier = 'medium';
      });
      FF.Engines?.syncHowlerVolume?.();
      FF.Notifications?.requestBrowserPermission?.();
      FF.Notifications?.syncAllReminders?.();
      FF.Utils.showToast('Saved');
    });
    root.querySelector('#p-grant-acc')?.addEventListener('click', () => FF.Native?.openAccessibilitySettings?.());
    root.querySelector('#p-grant-ov')?.addEventListener('click', () => FF.Native?.openOverlaySettings?.());
    root.querySelector('#p-grant-usg')?.addEventListener('click', () => FF.Native?.openUsageStatsSettings?.());
    root.querySelector('#p-grant-stp')?.addEventListener('click', () => FF.Native?.requestStepPermission?.());
    root.querySelector('#bk-export')?.addEventListener('click', async () => { try { const blob = await FF.Backup.exportFullZip(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `nexora-${FF.Utils.todayStr()}.nexora`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000); } catch (err) { FF.Utils.showToast(err?.message || 'Export failed'); } });
    root.querySelector('#bk-import')?.addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (!f) return; try { await FF.Backup.importFullZip(f); await FF.App?.applyAllAppearance?.(); FF.App?.renderHeader?.(); FF.Navigation.renderNavigation(); closeSubPage(); } catch (err) { FF.Utils.showToast(err?.message || 'Restore failed'); } });
    root.querySelectorAll('[data-bk-res]').forEach((b) => { b.onclick = () => { if (FF.Storage.restoreBackup(b.dataset.bkRes)) { FF.App?.applyAllAppearance?.(); closeSubPage(); } }; });
    root.querySelector('#bk-reset-all')?.addEventListener('click', () => { FF.Utils.openModal({ title: 'Reset All Data?', bodyHtml: '<p class="muted-text">Clears all local data.</p>', footerHtml: '<button type="button" class="btn btn-danger btn-sm" id="ok-rst">Reset</button>', onOpen: (_, f) => { f.querySelector('#ok-rst').onclick = () => { FF.Storage.resetAllData(); location.reload(); }; } }); });
    root.querySelector('#set-save-profile')?.addEventListener('click', () => { FF.Storage.updateState((x) => { x.profile.name = root.querySelector('#set-name').value.trim() || 'Friend'; x.profile.appAlias = root.querySelector('#set-alias').value.trim() || 'NEXORA'; x.profile.primaryFocus = root.querySelector('#set-focus').value.trim(); x.profile.headerPersona = root.querySelector('#set-persona').value; x.profile.headerMantra = root.querySelector('#set-mantra').value.trim(); x.styleStudio.geminiApiKey = root.querySelector('#set-gemkey').value.trim(); }); FF.App?.syncHeaderPersona?.(); FF.Navigation.syncMobileShortcuts(); closeSubPage(); });
  }

  function openSubPage(pageId) {
    if (pageId === 'applock') { activeSubPage = null; render(); return; }
    activeSubPage = pageId || null;
    render();
    FF.Motion?.animateViewEnter?.(document.getElementById('view-settings'));
  }
  function closeSubPage() {
    activeSubPage = null;
    render();
    FF.Motion?.animateViewEnter?.(document.getElementById('view-settings'));
  }
  function isSubPageOpen() { return Boolean(activeSubPage); }
  function render() { const root = document.getElementById('view-settings'); if (!root) return; const st = FF.Storage.getState(); if (activeSubPage && activeSubPage !== 'applock') renderSubPage(root, st); else renderMainMenu(root, st); }

  FF.Settings = { UI_THEMES, HOME_COMPOSITIONS, SHELL_LAYOUTS, GLASS_STYLES, CORNER_STYLES, FONT_PRESETS, SIGNATURE_ANIMATIONS, openSubPage, closeSubPage, isSubPageOpen, applyPalettePreset, applyGlassAndCornerStyle, applyFontPreset, render };
})();
