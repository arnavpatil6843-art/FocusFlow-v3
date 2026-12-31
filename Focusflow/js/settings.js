/**
 * Focusflow/js/settings.js — Nexora Organised 5-Tier Settings & Complete Quick Guide (V10.4)
 * • Topic → Subtopic → Content architecture across 5 clear tiers
 * • Theme Showcase Cards (right-fading briefing/wallpaper background + SVG crest + title + desc)
 * • Theme Voice (Immersive / Standard), Live Video Brightness (30%–100%), 4 Home Compositions,
 *   10 Shell Layouts, 24 Animation Channels, Custom Wallpaper, Widget Glass Opacity (0/12/28/45%)
 * • Full .nexora ZIP Backup/Restore (JSON + IndexedDB media) & Complete Quick Guide
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const T = () => window.NexoraThemes;
  const esc = (s) => FF.Utils.escapeHtml(s);

  let activeSubPage = null;
  let activeThemeCategory = 'all';

  const ALL_TABS = [
    { id: 'home', label: 'Home' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'study', label: 'Study' },
    { id: 'fitness', label: 'Fitness' },
    { id: 'habits', label: 'Habits' },
    { id: 'styleStudio', label: 'Style Studio' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' }
  ];

  const UI_THEMES = [
    { id: 'obsidian-champagne', category: 'dark', mode: 'dark', name: '1. Obsidian Glass', desc: 'Signature frosted glass & champagne silk', primary: '#D4C4A8', secondary: '#55A88B', tertiary: '#8CE0C1', cream: '#08090C' },
    { id: 'cyber-matrix', category: 'dark', mode: 'dark', name: '2. Cyber Matrix', desc: 'Tactical HUD carbon grid & cyan glow', primary: '#00F2FF', secondary: '#00FF88', tertiary: '#70FFFF', cream: '#03070D' },
    { id: 'crimson-noir', category: 'dark', mode: 'dark', name: '3. Crimson Noir', desc: 'Deep ruby velvet & noir wine', primary: '#FB7185', secondary: '#F43F5E', tertiary: '#FDA4AF', cream: '#120508' },
    { id: 'sapphire-abyss', category: 'dark', mode: 'dark', name: '4. Sapphire Abyss', desc: 'Midnight ocean & cobalt accent', primary: '#60A5FA', secondary: '#2563EB', tertiary: '#93C5FD', cream: '#080E18' },
    { id: 'amethyst-twilight', category: 'dark', mode: 'dark', name: '5. Amethyst Twilight', desc: 'Prismatic royal violet', primary: '#C084FC', secondary: '#818CF8', tertiary: '#E879F9', cream: '#0D0716' },
    { id: 'pearl-ivory', category: 'light', mode: 'light', name: '6. Vogue Pearl Ivory', desc: 'Editorial luxury cream & gold', primary: '#8C6D3B', secondary: '#586F51', tertiary: '#C5A46D', cream: '#F5EFE6' },
    { id: 'matcha-zen', category: 'light', mode: 'light', name: '7. Matcha Zen', desc: 'Organic tea green & parchment', primary: '#5A7D4E', secondary: '#7FA06E', tertiary: '#A6C495', cream: '#F2F5EB' },
    { id: 'nordic-porcelain', category: 'light', mode: 'light', name: '8. Nordic Porcelain', desc: 'Crisp white & glacial blue', primary: '#2563EB', secondary: '#0EA5E9', tertiary: '#60A5FA', cream: '#F5F7FA' },
    { id: 'rose-silk', category: 'light', mode: 'light', name: '9. Rose Quartz Silk', desc: 'Cashmere blush & ruby wine', primary: '#BE185D', secondary: '#DB2777', tertiary: '#F472B6', cream: '#FAF0F2' },
    { id: 'coastal-glass', category: 'light', mode: 'light', name: '10. Coastal Lagoon', desc: 'Sunlit aqua & seafoam mint', primary: '#0F766E', secondary: '#0D9488', tertiary: '#2DD4BF', cream: '#EDF7F6' },
    { id: 'bauhaus-graphite', category: 'minimal', mode: 'dark', name: '11. Bauhaus Graphite', desc: 'Matte graphite & vermilion', primary: '#FF4400', secondary: '#E4E4E7', tertiary: '#A1A1AA', cream: '#121316' },
    { id: 'swiss-monolith', category: 'minimal', mode: 'dark', name: '12. Swiss Monolith', desc: 'Pure high-contrast B&W', primary: '#FFFFFF', secondary: '#A3A3A3', tertiary: '#D4D4D8', cream: '#050505' },
    { id: 'retro-terminal', category: 'minimal', mode: 'dark', name: '13. Amber Phosphor CRT', desc: 'Monochrome command terminal', primary: '#FFB000', secondary: '#FFCC00', tertiary: '#FFE066', cream: '#0C0D0E' },
    { id: 'solarized-slate', category: 'minimal', mode: 'dark', name: '14. Solarized Slate', desc: 'Developer slate & deep cyan', primary: '#2AA198', secondary: '#268BD2', tertiary: '#859900', cream: '#002B36' },
    { id: 'blueprint-studio', category: 'minimal', mode: 'dark', name: '15. Blueprint Studio', desc: 'Architectural blueprint cyan', primary: '#60A5FA', secondary: '#93C5FD', tertiary: '#FFFFFF', cream: '#0E1E38' },
    { id: 'neo-brutalism', category: 'trendy', mode: 'light', name: '16. Neo-Brutalist Pop', desc: 'Bold outlines & pop contrast', primary: '#FF0055', secondary: '#00A8B5', tertiary: '#FFB700', cream: '#FFE5EC' },
    { id: 'liquid-aurora', category: 'trendy', mode: 'dark', name: '17. Liquid Aurora', desc: 'Iridescent hyper-glass', primary: '#FF2E93', secondary: '#00F5D4', tertiary: '#7B2CBF', cream: '#070614' },
    { id: 'y2k-cyber', category: 'trendy', mode: 'dark', name: '18. Y2K Cyber Chrome', desc: 'Chrome silver & neon lime', primary: '#A3E635', secondary: '#E879F9', tertiary: '#38BDF8', cream: '#090B10' },
    { id: 'sunset-mirage', category: 'trendy', mode: 'dark', name: '19. Sunset Mirage', desc: 'Espresso & coral glow', primary: '#FB923C', secondary: '#F43F5E', tertiary: '#FBBF24', cream: '#140808' },
    { id: 'bioluminescent-forest', category: 'trendy', mode: 'dark', name: '20. Bioluminescent Forest', desc: 'Dark moss & emerald glow', primary: '#10B981', secondary: '#06B6D4', tertiary: '#A7F3D0', cream: '#030D08' }
  ];

  const HOME_COMPOSITIONS = [
    { id: 'bento-deck', name: 'Crystal Bento Deck', desc: 'Balanced 12-col refractive cards' },
    { id: 'cockpit-split', name: 'Telemetry Split Cockpit', desc: 'Compact high-density instrument grid' },
    { id: 'hero-dial', name: 'Hero-Dial Centerpiece', desc: 'Centered Daily Score focal gauge' },
    { id: 'diagonal-action', name: 'Diagonal-Cut Action', desc: 'Chamfered tactical card geometry' }
  ];

  const SHELL_LAYOUTS = [
    { id: 'nebula-bento', name: 'Nebula Bento' },
    { id: 'pill-nano', name: 'Nano Pill Dock' },
    { id: 'dock-minimal', name: 'Icon-Only Dock' },
    { id: 'zen-edge', name: 'Edge-to-Edge Bar' },
    { id: 'top-bar', name: 'Top Command Bar' },
    { id: 'monolith-stack', name: 'Monolith Flat' },
    { id: 'orbit-float', name: 'Orbit Float Dock' },
    { id: 'studio-grid', name: 'Studio Crisp Grid' },
    { id: 'obsidian-rail', name: 'Obsidian Rail' },
    { id: 'horizon-deck', name: 'Horizon Deck' }
  ];

  const GLASS_STYLES = [
    { id: 'crystal', name: 'Crystal Clear (1A)', desc: 'Ultra-clear refractive glass over video' },
    { id: 'frosted', name: 'Frosted Glass', desc: 'Balanced mid-density blur' },
    { id: 'velvet', name: 'Velvet Matte', desc: 'Deeper privacy & subtle sheen' }
  ];

  const CORNER_STYLES = [
    { id: 'editorial', name: 'Editorial Rounded', desc: 'Balanced organic curves' },
    { id: 'pill', name: 'Soft Pill', desc: 'Flowing rounded radii' },
    { id: 'studio', name: 'Crisp Studio', desc: 'Architectural tight corners' }
  ];

  const FONT_PRESETS = {
    editorial: { name: 'Editorial Pearl', sample: 'Luxury serif structure', serif: "'Cormorant Garamond', Georgia, serif", sans: "'Plus Jakarta Sans', sans-serif" },
    minimal: { name: 'Modern Minimal', sample: 'Crisp geometric clarity', serif: "'Plus Jakarta Sans', sans-serif", sans: "'Plus Jakarta Sans', sans-serif" },
    literary: { name: 'Warm Literary', sample: 'Classic bookish display', serif: "'Cinzel', Georgia, serif", sans: "'Plus Jakarta Sans', sans-serif" },
    mono: { name: 'Monospace Discipline', sample: 'Tactical telemetry focus', serif: "'JetBrains Mono', monospace", sans: "'Space Grotesk', sans-serif" }
  };

  const SIGNATURE_ANIMATIONS = [
    { id: 'cinema', name: 'Cinema (120Hz)', desc: 'Full particle canvas, launches & transitions' },
    { id: 'calm', name: 'Calm Motion', desc: 'Reduced particles, smooth fades' },
    { id: 'zero', name: 'Static / Zero', desc: 'Instant switches, maximum battery saving' }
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
    document.documentElement.setAttribute('data-corners', st.settings.cornerStyle || 'editorial');
  }

  function applyFontPreset() {
    const st = FF.Storage.getState();
    document.documentElement.setAttribute('data-font', st.settings.fontPreset || 'editorial');
  }

  function renderMainMenu(root, st) {
    const s = st.settings || {};
    const concept = s.conceptTheme || 'none';
    const themeObj = T()?.getTheme?.(concept) || { name: 'Palette Pure' };
    const pal = UI_THEMES.find((p) => p.id === (s.palettePreset || 'obsidian-champagne')) || UI_THEMES[0];
    const font = FONT_PRESETS[s.fontPreset || 'editorial'] || FONT_PRESETS.editorial;
    const isNative = FF.Native?.isNativeAndroid?.();

    const row = (id, icon, title, sub) => `
      <button type="button" class="settings-row-btn" data-open-sub="${id}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${icon}</span>
          <span>
            <div class="settings-row-title">${esc(title)}</div>
            <div class="settings-row-sub">${esc(sub)}</div>
          </span>
        </span>
        <span class="settings-chevron">${FF.Icons.chevronRight}</span>
      </button>`;

    root.innerHTML = `
      <div class="section-header">
        <div class="section-title-row">
          <h2 class="section-title">Settings</h2>
          <div class="section-theme-stripe"></div>
        </div>
      </div>

      <div class="stack-md">
        <!-- TIER 1: Profile & Workspace -->
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">1. Profile &amp; Workspace</div>
          <div class="glass-card settings-group-card">
            ${row('profile', FF.Icons.home, 'Profile, Persona & Goals', `${st.profile.name} • ${st.profile.examGoal?.name || 'Exam Goal'}`)}
            ${row('nav_dock', FF.Icons.more, 'Navigation Dock & Shell', `Center Orb: Study • ${s.layoutPreset || 'nebula-bento'}`)}
          </div>
        </div>

        <!-- TIER 2: Appearance & 20 Worlds -->
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">2. Appearance &amp; 20 Worlds</div>
          <div class="glass-card settings-group-card">
            ${row('worlds', FF.Icons.sparkle, '20 Flagship Theme Worlds', `${themeObj.name} • ${Math.round((s.videoOpacity ?? 0.9) * 100)}% video clarity`)}
            ${row('palettes', FF.Icons.palette, '20 Whole-App Palettes', `${pal.name} (${pal.category.toUpperCase()})`)}
            ${row('layouts', FF.Icons.layers, 'Home Compositions & Layouts', `${s.homeComposition || 'bento-deck'} • ${s.layoutPreset || 'nebula-bento'}`)}
            ${row('glass', FF.Icons.font, 'Glass, Corners, Fonts & Wallpapers', `${s.glassStyle || 'crystal'} • ${font.name}`)}
            ${row('animations', FF.Icons.zap, 'Motion Physics & 24 FX Channels', `${s.motionSpeed || 'cinema'} • ${(s.themeVoice || 'immersive').toUpperCase()} voice`)}
          </div>
        </div>

        <!-- TIER 3: Widgets, Study & Android -->
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">3. Widgets, Study &amp; Android</div>
          <div class="glass-card settings-group-card">
            ${row('widgets', FF.Icons.layers, 'Android Home Widgets', `${s.themeWidgets !== false ? 'Themed artwork' : `Crystal glass (${s.widgetGlassAlpha ?? 12}%)`}`)}
            ${row('notifications', FF.Icons.bell, 'Notifications, Sound & Haptics', `${s.notificationsMaster ? 'Active' : 'Muted'} • ${s.notifLeadMinutes || 10}m lead`)}
            ${row('permissions', FF.Icons.shield, 'Shield & Android Permissions', isNative ? 'Accessibility, Overlay, Usage & Steps' : 'Available inside Android APK')}
          </div>
        </div>

        <!-- TIER 4: Security & Data -->
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">4. Security &amp; Data</div>
          <div class="glass-card settings-group-card">
            ${row('applock', FF.Icons.lock, 'App Passcode Lock', s.appLockEnabled && s.userManuallyEnabledLock ? 'Protected with 4-digit PIN' : 'Unlocked')}
            ${row('backup', FF.Icons.database, 'Full .nexora ZIP Backup & Diagnostics', 'State + Wardrobe + Wallpapers + PDFs')}
          </div>
        </div>

        <!-- TIER 5: Quick Guide -->
        <div>
          <div class="form-label" style="margin:0 0 0.35rem 0.25rem;">5. Quick Guide</div>
          <div class="glass-card settings-group-card">
            ${row('guide', FF.Icons.book, 'Nexora Feature & Theme Manual', '20 Themes, Guided Player, Style Studio 5D, OCR/PDF & Widgets')}
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-open-sub]').forEach((btn) => {
      btn.onclick = () => {
        FF.Utils.haptic?.(6);
        openSubPage(btn.dataset.openSub);
      };
    });
  }

  function renderSubPage(root, st) {
    const s = st.settings || {};
    const curConcept = s.conceptTheme || 'none';
    const curPalette = s.palettePreset || 'obsidian-champagne';
    let bodyHtml = '';

    if (activeSubPage === 'worlds') {
      const catalog = T()?.getCatalog?.() || [];
      const brightPct = Math.round((s.videoOpacity ?? 0.90) * 100);
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="stack-sm">
            <div class="flex-between">
              <strong style="font-size:0.94rem;">Video &amp; Background Clarity</strong>
              <span id="vb-readout" class="badge-pill tabular-nums">${brightPct}%</span>
            </div>
            <input type="range" id="vb-slider" min="30" max="100" step="2" value="${brightPct}" style="width:100%;accent-color:var(--accent-primary);">
          </div>

          <div class="stack-sm">
            <div class="form-label">Theme Voice (App-Wide Copy)</div>
            <div class="segmented-pill-row" style="margin:0;">
              <button type="button" class="segmented-pill-item ${(s.themeVoice || 'immersive') === 'immersive' ? 'active' : ''}" data-voice="immersive">Immersive</button>
              <button type="button" class="segmented-pill-item ${s.themeVoice === 'standard' ? 'active' : ''}" data-voice="standard">Standard</button>
            </div>
          </div>

          <div class="nx-theme-showcase-grid">
            ${catalog.map((th) => {
              const bgImg = th.briefing || th.wallpaper || '';
              return `
                <button type="button" class="nx-theme-showcase ${curConcept === th.id ? 'active' : ''}" data-concept-pick="${esc(th.id)}">
                  ${bgImg ? `<div class="nx-theme-showcase-bg" style="background-image:url('${bgImg}');"></div>` : ''}
                  <span class="nx-theme-crest">${T()?.renderCrest?.(th.id, 22) || ''}</span>
                  <div class="nx-theme-info">
                    <div class="nx-theme-name">${esc(th.name)}</div>
                    <div class="nx-theme-sub">${esc(th.sub)}</div>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </div>`;
    } else if (activeSubPage === 'palettes') {
      const list = activeThemeCategory === 'all' ? UI_THEMES : UI_THEMES.filter((t) => t.category === activeThemeCategory);
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="chip-group">
            ${['all', 'dark', 'light', 'minimal', 'trendy'].map((c) => `
              <button type="button" class="chip-btn ${activeThemeCategory === c ? 'active' : ''}" data-cat-flt="${c}">${c.toUpperCase()}</button>
            `).join('')}
          </div>
          <div class="palette-grid">
            ${list.map((pal) => `
              <button type="button" class="palette-swatch-card ${curPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}">
                <div class="palette-multi-strip">
                  <span class="palette-strip-color" style="background:${pal.cream};"></span>
                  <span class="palette-strip-color" style="background:${pal.primary};"></span>
                  <span class="palette-strip-color" style="background:${pal.secondary};"></span>
                  <span class="palette-strip-color" style="background:${pal.tertiary};"></span>
                </div>
                <strong style="font-size:0.84rem;margin-top:0.2rem;">${esc(pal.name)}</strong>
                <div class="tiny-note">${esc(pal.desc)}</div>
              </button>`).join('')}
          </div>
        </div>`;
    } else if (activeSubPage === 'layouts') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div>
            <strong style="font-size:1rem;">4 Home Layout Compositions</strong>
            <div class="grid-2" style="margin-top:0.5rem;">
              ${HOME_COMPOSITIONS.map((hc) => `
                <button type="button" class="palette-swatch-card ${(s.homeComposition || 'bento-deck') === hc.id ? 'active' : ''}" data-hc-pick="${hc.id}">
                  <strong style="font-size:0.84rem;">${esc(hc.name)}</strong>
                  <div class="tiny-note">${esc(hc.desc)}</div>
                </button>`).join('')}
            </div>
          </div>
          <div>
            <strong style="font-size:1rem;">10 App Shell Layouts</strong>
            <div class="chip-group" style="margin-top:0.5rem;">
              ${SHELL_LAYOUTS.map((ly) => `
                <button type="button" class="chip-btn ${(s.layoutPreset || 'nebula-bento') === ly.id ? 'active' : ''}" data-ly-pick="${ly.id}">${esc(ly.name)}</button>
              `).join('')}
            </div>
          </div>
        </div>`;
    } else if (activeSubPage === 'glass') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div>
            <strong style="font-size:0.98rem;">Glass Material</strong>
            <div class="grid-3" style="margin-top:0.45rem;">
              ${GLASS_STYLES.map((g) => `<button type="button" class="palette-swatch-card ${(s.glassStyle || 'crystal') === g.id ? 'active' : ''}" data-glass-key="${g.id}"><strong style="font-size:0.82rem;">${esc(g.name)}</strong><div class="tiny-note">${esc(g.desc)}</div></button>`).join('')}
            </div>
          </div>
          <div>
            <strong style="font-size:0.98rem;">Corner Geometry</strong>
            <div class="grid-3" style="margin-top:0.45rem;">
              ${CORNER_STYLES.map((c) => `<button type="button" class="palette-swatch-card ${(s.cornerStyle || 'editorial') === c.id ? 'active' : ''}" data-corner-key="${c.id}"><strong style="font-size:0.82rem;">${esc(c.name)}</strong><div class="tiny-note">${esc(c.desc)}</div></button>`).join('')}
            </div>
          </div>
          <div>
            <strong style="font-size:0.98rem;">Typography</strong>
            <div class="grid-2" style="margin-top:0.45rem;">
              ${Object.entries(FONT_PRESETS).map(([k, fp]) => `<button type="button" class="palette-swatch-card ${(s.fontPreset || 'editorial') === k ? 'active' : ''}" data-font-key="${k}"><div style="font-family:${fp.serif};font-size:1.15rem;color:var(--accent-primary);font-weight:700;">Stay Sharp</div><strong>${esc(fp.name)}</strong><div class="tiny-note">${esc(fp.sample)}</div></button>`).join('')}
            </div>
          </div>
          <div class="glass-subcard stack-sm">
            <strong style="font-size:0.9rem;">Custom Background Wallpaper</strong>
            <div class="grid-2">
              <label class="btn btn-primary btn-sm" style="cursor:pointer;" for="set-wp-inp">Upload Photo</label>
              <input id="set-wp-inp" type="file" accept="image/*" class="hidden">
              <button type="button" class="btn btn-danger btn-sm" id="set-wp-clear">Clear Wallpaper</button>
            </div>
          </div>
        </div>`;
    } else if (activeSubPage === 'animations') {
      const anims = s.animations || {};
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="grid-3">
            ${SIGNATURE_ANIMATIONS.map((m) => `<button type="button" class="palette-swatch-card ${(s.motionSpeed || 'cinema') === m.id ? 'active' : ''}" data-motion-pick="${m.id}"><strong style="font-size:0.82rem;">${esc(m.name)}</strong><div class="tiny-note">${esc(m.desc)}</div></button>`).join('')}
          </div>
          <div class="stack-sm">
            <div class="form-label">24 Individual Animation Channels</div>
            ${(FF.Storage.ANIMATION_META || []).map((m) => `
              <label class="switch-row" style="border-bottom:1px solid var(--surface-border);">
                <div><strong style="font-size:0.84rem;">${esc(m.label)}</strong><div class="tiny-note">${esc(m.desc)}</div></div>
                <span class="switch"><input type="checkbox" data-anim-key="${esc(m.key)}" ${anims[m.key] !== false ? 'checked' : ''}><span class="switch-slider"></span></span>
              </label>`).join('')}
          </div>
        </div>`;
    } else if (activeSubPage === 'widgets') {
      const alpha = Number.isFinite(Number(s.widgetGlassAlpha)) ? Number(s.widgetGlassAlpha) : 12;
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <label class="switch-row">
            <div>
              <strong>Theme-Synced Widget Artwork</strong>
              <div class="tiny-note">On: full 20-theme artwork • Off: crystal smoked glass</div>
            </div>
            <span class="switch"><input type="checkbox" id="wg-theme-tog" ${s.themeWidgets !== false ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <div class="stack-sm">
            <div class="form-label">Glass Widget Tint (When Theme Off)</div>
            <div class="chip-group">
              ${[0, 12, 28, 45].map((pct) => `<button type="button" class="chip-btn ${alpha === pct ? 'active' : ''}" data-wg-alpha="${pct}">${pct}%</button>`).join('')}
            </div>
            <div class="tiny-note">Default 12% preserves wallpaper clarity without milky haze.</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="wg-push-btn">Refresh Android Home Widgets</button>
        </div>`;
    } else if (activeSubPage === 'nav_dock') {
      const cur = s.navigation?.mobileShortcuts || st.navigation?.mobileShortcuts || ['home', 'timetable', 'fitness'];
      const sideTabs = ALL_TABS.filter((t) => t.id !== 'study');
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="tiny-note">The raised center orb is locked permanently to <strong>Study</strong> (Open Study Book emblem). Pick up to 3 flanking shortcuts:</div>
          <div class="grid-2">
            ${sideTabs.map((tab) => {
              const on = cur.includes(tab.id);
              return `
                <button type="button" class="glass-subcard flex-between" style="cursor:pointer;border-color:${on ? 'var(--accent-primary)' : 'var(--surface-border)'};" data-dock-toggle="${tab.id}">
                  <strong>${esc(tab.label)}</strong>
                  <span style="color:var(--accent-primary);font-weight:800;">${on ? '✓' : '+'}</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;
    } else if (activeSubPage === 'notifications') {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <label class="switch-row">
            <div><strong>Master Notifications</strong><div class="tiny-note">Task, habit &amp; study session reminders</div></div>
            <span class="switch"><input type="checkbox" id="set-notif-master" ${s.notificationsMaster !== false ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <label class="switch-row">
            <div><strong>Haptics</strong><div class="tiny-note">Tactile feedback on taps, sets &amp; checks</div></div>
            <span class="switch"><input type="checkbox" id="set-haptics" ${s.hapticsEnabled !== false ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
          <div class="form-group">
            <label class="form-label" for="set-sound">Sound Profile</label>
            <select id="set-sound" class="input-field">
              <option value="chimes" ${(s.soundProfile || 'chimes') === 'chimes' ? 'selected' : ''}>Theme Micro-SFX &amp; Chimes</option>
              <option value="silent" ${s.soundProfile === 'silent' ? 'selected' : ''}>Silent</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="set-lead">Reminder Lead Time (Minutes)</label>
            <input id="set-lead" type="number" min="0" max="60" class="input-field" value="${s.notifLeadMinutes ?? 10}">
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="set-notif-save">Save &amp; Sync Reminders</button>
        </div>`;
    } else if (activeSubPage === 'applock') {
      const enabled = Boolean(s.appLockEnabled && s.userManuallyEnabledLock);
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <p class="muted-text">Status: <strong>${enabled ? 'Protected with 4-digit PIN' : 'Unlocked'}</strong></p>
          <div class="form-group">
            <label class="form-label" for="set-pin-inp">${enabled ? 'Change 4-Digit PIN' : 'Set 4-Digit PIN'}</label>
            <input type="password" inputmode="numeric" maxlength="4" id="set-pin-inp" class="input-field" placeholder="Enter 4 digits">
          </div>
          <div class="grid-2">
            <button type="button" class="btn btn-primary" id="set-save-pin">Save PIN</button>
            ${enabled ? '<button type="button" class="btn btn-danger" id="set-clear-pin">Disable Lock</button>' : ''}
          </div>
        </div>`;
    } else if (activeSubPage === 'permissions') {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <div class="glass-subcard flex-between"><div><strong>Accessibility Service</strong><div class="tiny-note">Foreground app &amp; browser URL Shield</div></div><button type="button" class="btn btn-primary btn-sm" id="p-grant-acc">Open</button></div>
          <div class="glass-subcard flex-between"><div><strong>Display Over Apps</strong><div class="tiny-note">Themed Shield overlay dialog</div></div><button type="button" class="btn btn-ghost btn-sm" id="p-grant-ov">Open</button></div>
          <div class="glass-subcard flex-between"><div><strong>Usage Access</strong><div class="tiny-note">Live screen-time &amp; app budgets</div></div><button type="button" class="btn btn-ghost btn-sm" id="p-grant-usg">Open</button></div>
          <div class="glass-subcard flex-between"><div><strong>Activity Recognition</strong><div class="tiny-note">Hardware Step Counter sensor</div></div><button type="button" class="btn btn-sage btn-sm" id="p-grant-stp">Allow</button></div>
        </div>`;
    } else if (activeSubPage === 'backup') {
      const backups = FF.Storage.getBackups?.() || [];
      const errors = st.diagnostics?.errors || [];
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="stack-sm">
            <strong>Full .nexora ZIP Backup</strong>
            <div class="tiny-note">Exports workspace JSON, Wardrobe media, custom wallpaper &amp; offline PDFs into one archive.</div>
            <div class="grid-2">
              <button type="button" class="btn btn-primary btn-sm" id="bk-export">Export .nexora</button>
              <label class="btn btn-sage btn-sm" style="cursor:pointer;" for="bk-import">Restore .nexora</label>
              <input id="bk-import" type="file" accept=".nexora,.zip" class="hidden">
            </div>
          </div>
          <div class="stack-sm">
            <strong>Daily Snapshots (${backups.length})</strong>
            ${backups.map((b) => `<div class="glass-subcard flex-between"><span class="tiny-note">${esc(b.date)}</span><button type="button" class="btn btn-ghost btn-sm" data-bk-res="${esc(b.id)}">Restore</button></div>`).join('') || '<div class="tiny-note">Auto-snapshots generate daily.</div>'}
          </div>
          <div class="stack-sm">
            <strong>Diagnostics (${errors.length})</strong>
            ${errors.slice(0, 4).map((e) => `<div class="glass-subcard tiny-note">${esc(e.context)}: ${esc(e.message)}</div>`).join('') || '<div class="tiny-note">No runtime errors logged.</div>'}
          </div>
          <button type="button" class="btn btn-danger btn-sm" id="bk-reset-all">Reset All Local Data</button>
        </div>`;
    } else if (activeSubPage === 'guide') {
      bodyHtml = `
        <div class="stack-md">
          <div class="glass-card card-pad stack-sm">
            <span class="badge-pill">20 FLAGSHIP WORLDS &amp; CRYSTAL 1A</span>
            <p class="muted-text" style="font-size:0.84rem;">Open <strong>Settings → 20 Flagship Theme Worlds</strong> to switch between Apex F1 Pitwall (5-light gantry car launch &amp; 24-LED RPM wheel), Spider-Man Stealth Web (randomized procedural corner webs), Iron Man Stark Alloy (Mark 85 Arc Reactor), Deadpool Merc Tactical (machined ammo-clip magazine progress bars), Shadow Monarch (true diamond perimeter gauge), and 15 more worlds — with live video clarity (30%–100%) and <strong>Immersive / Standard</strong> copy modes.</p>
          </div>
          <div class="glass-card card-pad stack-sm">
            <span class="badge-pill">GUIDED FITNESS PLAYER</span>
            <p class="muted-text" style="font-size:0.84rem;">Launch any workout split to enter the <strong>1-exercise-per-page player</strong> powered by 876 offline exercises. Rep-based lifts show strictly Set / Weight / Reps; timed holds show strictly MM:SS countdown. Complete a set to enter the themed Rest Dial, save a PNG Proof Card trophy at the end, and track PRs, 1RM, Muscle Radar &amp; hardware steps.</p>
          </div>
          <div class="glass-card card-pad stack-sm">
            <span class="badge-pill">STYLE STUDIO 5D &amp; FIT FOCUS</span>
            <p class="muted-text" style="font-size:0.84rem;">Configure your Personal Style Profile, add wardrobe pieces with dual photos &amp; 1-tap offline AI background cutout, and use <strong>Fit Focus</strong> on mirror photos to spotlight your exact Shirt, Pants, Layer, Footwear, or Full Outfit before scoring or cropping. Browse <strong>Discover &amp; Buy</strong> photo-first cards and tap <em>Get Buy Links ↗</em> only when you want store search links.</p>
          </div>
          <div class="glass-card card-pad stack-sm">
            <span class="badge-pill">SLEEP, OCR, PDF &amp; WIDGETS</span>
            <p class="muted-text" style="font-size:0.84rem;">Log sleep for cross-domain <strong>Readiness</strong>, scan printed schedules with offline <strong>OCR (Tesseract.js)</strong> in Timetable, read textbooks offline via <strong>PDF.js</strong> in Study Mode, jot quick ideas in the header <strong>✦ Brain-Dump Hub</strong>, and add 10 dark-glass <strong>Android Home Widgets</strong> (customizable 0/12/28/45% smoked-glass tint).</p>
          </div>
        </div>`;
    } else {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="set-name">Your Name</label><input id="set-name" class="input-field" value="${esc(st.profile.name || '')}"></div>
            <div class="form-group"><label class="form-label" for="set-alias">Workspace Alias</label><input id="set-alias" class="input-field" value="${esc(st.profile.appAlias || 'NEXORA')}"></div>
          </div>
          <div class="form-group"><label class="form-label" for="set-focus">Primary Focus</label><input id="set-focus" class="input-field" value="${esc(st.profile.primaryFocus || '')}"></div>
          <div class="form-group">
            <label class="form-label" for="set-persona">Header Greeting Style</label>
            <select id="set-persona" class="input-field">
              <option value="greeting" ${(st.profile.headerPersona || 'greeting') === 'greeting' ? 'selected' : ''}>Time-based Greeting</option>
              <option value="mantra" ${st.profile.headerPersona === 'mantra' ? 'selected' : ''}>Custom Mantra</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label" for="set-mantra">Custom Mantra (optional)</label><input id="set-mantra" class="input-field" value="${esc(st.profile.headerMantra || '')}" placeholder="Execute quietly."></div>
          <div class="form-group"><label class="form-label" for="set-gemkey">Gemini API Key (optional for AI exam lookup)</label><input id="set-gemkey" type="password" class="input-field" value="${esc(st.styleStudio?.geminiApiKey || '')}" placeholder="Optional free key"></div>
          <button type="button" class="btn btn-primary" id="set-save-profile">Save Profile</button>
        </div>`;
    }

    const titles = {
      profile: 'Profile & Persona', nav_dock: 'Navigation Dock', worlds: '20 Flagship Theme Worlds',
      palettes: '20 Color Palettes', layouts: 'Compositions & Layouts', glass: 'Glass, Fonts & Wallpaper',
      animations: 'Motion & 24 FX Channels', widgets: 'Android Home Widgets', notifications: 'Alerts, Sound & Haptics',
      permissions: 'Shield & Permissions', applock: 'App Passcode Lock', backup: 'Backup & Diagnostics', guide: 'Quick Guide'
    };

    root.innerHTML = `
      <div class="section-header">
        <div class="flex-center" style="gap:0.65rem;">
          <button type="button" class="icon-btn" id="set-back-btn" aria-label="Back">${FF.Icons.chevronLeft}</button>
          <h2 class="section-title" style="font-size:1.35rem;">${esc(titles[activeSubPage] || 'Settings')}</h2>
        </div>
      </div>
      ${bodyHtml}`;

    root.querySelector('#set-back-btn').onclick = closeSubPage;

    // Worlds handlers
    root.querySelector('#vb-slider')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      const dec = (pct / 100).toFixed(2);
      document.documentElement.style.setProperty('--video-opacity', dec);
      localStorage.setItem('nexora_video_bright', dec);
      root.querySelector('#vb-readout').textContent = `${pct}%`;
      FF.Storage.updateState((x) => { x.settings.videoOpacity = Number(dec); }, true);
    });
    root.querySelectorAll('[data-voice]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.themeVoice = b.dataset.voice; });
        document.documentElement.setAttribute('data-voice', b.dataset.voice);
        FF.App?.syncHeaderPersona?.();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-concept-pick]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.conceptPick;
        FF.Storage.updateState((x) => { x.settings.conceptTheme = id; });
        T()?.applyTheme?.(id);
        T()?.playThemeSfx?.('check');
        FF.Utils.haptic?.(10);
        renderSubPage(root, FF.Storage.getState());
      };
    });

    // Palettes
    root.querySelectorAll('[data-cat-flt]').forEach((b) => {
      b.onclick = () => { activeThemeCategory = b.dataset.catFlt; renderSubPage(root, FF.Storage.getState()); };
    });
    root.querySelectorAll('[data-palette-key]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.palettePreset = b.dataset.paletteKey; });
        FF.App?.applyAllAppearance?.();
        FF.Utils.haptic?.(8);
        renderSubPage(root, FF.Storage.getState());
      };
    });

    // Layouts
    root.querySelectorAll('[data-hc-pick]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.homeComposition = b.dataset.hcPick; });
        document.documentElement.setAttribute('data-home-comp', b.dataset.hcPick);
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-ly-pick]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.layoutPreset = b.dataset.lyPick; });
        document.documentElement.setAttribute('data-layout', b.dataset.lyPick);
        renderSubPage(root, FF.Storage.getState());
      };
    });

    // Glass, Corners, Fonts, Wallpaper
    root.querySelectorAll('[data-glass-key]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.glassStyle = b.dataset.glassKey; });
        applyGlassAndCornerStyle();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-corner-key]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.cornerStyle = b.dataset.cornerKey; });
        applyGlassAndCornerStyle();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-font-key]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.fontPreset = b.dataset.fontKey; });
        applyFontPreset();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelector('#set-wp-inp')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        await FF.Media.saveWallpaper(r.result);
        FF.Storage.updateState((x) => { x.settings.hasCustomWallpaper = true; });
        FF.App?.applyAllAppearance?.();
        FF.Utils.showToast('Custom wallpaper applied');
      };
      r.readAsDataURL(f);
    });
    root.querySelector('#set-wp-clear')?.addEventListener('click', async () => {
      await FF.Media.deleteWallpaper();
      FF.Storage.updateState((x) => { x.settings.hasCustomWallpaper = false; });
      FF.App?.applyAllAppearance?.();
      FF.Utils.showToast('Wallpaper cleared');
    });

    // Animations
    root.querySelectorAll('[data-motion-pick]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.motionSpeed = b.dataset.motionPick; });
        document.documentElement.setAttribute('data-motion', b.dataset.motionPick);
        T()?.mountEffects?.();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelectorAll('[data-anim-key]').forEach((chk) => {
      chk.onchange = () => {
        FF.Storage.updateState((x) => { x.settings.animations[chk.dataset.animKey] = chk.checked; });
        T()?.mountEffects?.();
      };
    });

    // Widgets
    root.querySelector('#wg-theme-tog')?.addEventListener('change', (e) => {
      FF.Storage.updateState((x) => { x.settings.themeWidgets = e.target.checked; });
      FF.App?.syncNativeWidgets?.();
    });
    root.querySelectorAll('[data-wg-alpha]').forEach((b) => {
      b.onclick = () => {
        FF.Storage.updateState((x) => { x.settings.widgetGlassAlpha = Number(b.dataset.wgAlpha); });
        FF.App?.syncNativeWidgets?.();
        renderSubPage(root, FF.Storage.getState());
      };
    });
    root.querySelector('#wg-push-btn')?.addEventListener('click', () => {
      FF.App?.syncNativeWidgets?.();
      FF.Utils.showToast('Home widgets refreshed');
    });

    // Nav Dock
    root.querySelectorAll('[data-dock-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.dockToggle;
        FF.Storage.updateState((x) => {
          let list = (x.navigation.mobileShortcuts || ['home', 'timetable', 'fitness']).filter((k) => k !== 'study');
          if (list.includes(id)) {
            if (list.length > 3) list = list.filter((k) => k !== id);
            else return;
          } else {
            list = [...list.slice(-2), id];
          }
          x.navigation.mobileShortcuts = list;
        });
        FF.Navigation.syncMobileShortcuts();
        renderSubPage(root, FF.Storage.getState());
      };
    });

    // Notifications
    root.querySelector('#set-notif-save')?.addEventListener('click', () => {
      FF.Storage.updateState((x) => {
        x.settings.notificationsMaster = root.querySelector('#set-notif-master').checked;
        x.settings.hapticsEnabled = root.querySelector('#set-haptics').checked;
        x.settings.soundProfile = root.querySelector('#set-sound').value;
        x.settings.notifLeadMinutes = Math.max(0, Number(root.querySelector('#set-lead').value) || 10);
      });
      FF.Notifications?.requestBrowserPermission?.();
      FF.Notifications?.syncAllReminders?.();
      FF.Utils.showToast('Notification settings saved');
    });

    // Permissions
    root.querySelector('#p-grant-acc')?.addEventListener('click', () => FF.Native?.openAccessibilitySettings?.());
    root.querySelector('#p-grant-ov')?.addEventListener('click', () => FF.Native?.openOverlaySettings?.());
    root.querySelector('#p-grant-usg')?.addEventListener('click', () => FF.Native?.openUsageStatsSettings?.());
    root.querySelector('#p-grant-stp')?.addEventListener('click', () => FF.Native?.requestStepPermission?.());

    // App Lock PIN
    root.querySelector('#set-save-pin')?.addEventListener('click', () => {
      const pin = root.querySelector('#set-pin-inp').value.trim();
      if (!/^\d{4}$/.test(pin)) {
        FF.Utils.showToast('Enter exactly 4 digits');
        return;
      }
      FF.Storage.updateState((x) => {
        x.settings.appLockEnabled = true;
        x.settings.userManuallyEnabledLock = true;
        x.settings.appLockHash = FF.Utils.hashPin(pin);
      });
      FF.Utils.showToast('App Lock PIN enabled');
      renderSubPage(root, FF.Storage.getState());
    });
    root.querySelector('#set-clear-pin')?.addEventListener('click', () => {
      FF.Storage.updateState((x) => {
        x.settings.appLockEnabled = false;
        x.settings.userManuallyEnabledLock = false;
        x.settings.appLockHash = '';
      });
      FF.Utils.showToast('App Lock disabled');
      renderSubPage(root, FF.Storage.getState());
    });

    // Backup & Diagnostics
    root.querySelector('#bk-export')?.addEventListener('click', async () => {
      try {
        const blob = await FF.Backup.exportFullZip();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nexora-backup-${FF.Utils.todayStr()}.nexora`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        FF.Utils.showToast('Full .nexora backup exported!');
      } catch (err) {
        FF.Utils.showToast(`Backup failed: ${err?.message || 'JSZip unavailable'}`);
      }
    });
    root.querySelector('#bk-import')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await FF.Backup.importFullZip(file);
        await FF.App?.applyAllAppearance?.();
        FF.App?.renderHeader?.();
        FF.Navigation.renderNavigation();
        FF.Utils.showToast('Backup restored cleanly!');
        closeSubPage();
      } catch (err) {
        FF.Utils.showToast(`Restore failed: ${err?.message || err}`);
      }
    });
    root.querySelectorAll('[data-bk-res]').forEach((b) => {
      b.onclick = () => {
        if (FF.Storage.restoreBackup(b.dataset.bkRes)) {
          FF.App?.applyAllAppearance?.();
          FF.App?.renderHeader?.();
          FF.Utils.showToast('Snapshot restored');
          closeSubPage();
        }
      };
    });
    root.querySelector('#bk-reset-all')?.addEventListener('click', () => {
      FF.Utils.openModal({
        title: 'Reset All Data?',
        bodyHtml: '<p class="muted-text">This clears local tasks, workouts, habits, and settings. Export a .nexora backup first if needed.</p>',
        footerHtml: '<button type="button" class="btn btn-danger btn-sm" id="confirm-reset-btn">Confirm Reset</button>',
        onOpen: (_, footer) => {
          footer.querySelector('#confirm-reset-btn').onclick = () => {
            FF.Storage.resetAllData();
            location.reload();
          };
        }
      });
    });

    // Profile Save
    root.querySelector('#set-save-profile')?.addEventListener('click', () => {
      FF.Storage.updateState((x) => {
        x.profile.name = root.querySelector('#set-name').value.trim() || 'Friend';
        x.profile.appAlias = root.querySelector('#set-alias').value.trim() || 'NEXORA';
        x.profile.primaryFocus = root.querySelector('#set-focus').value.trim();
        x.profile.headerPersona = root.querySelector('#set-persona').value;
        x.profile.headerMantra = root.querySelector('#set-mantra').value.trim();
        x.styleStudio.geminiApiKey = root.querySelector('#set-gemkey').value.trim();
      });
      FF.App?.syncHeaderPersona?.();
      FF.Navigation.syncMobileShortcuts();
      FF.Utils.showToast('Profile saved');
      closeSubPage();
    });
  }

  function openSubPage(pageId) {
    activeSubPage = pageId || null;
    render();
  }

  function closeSubPage() {
    activeSubPage = null;
    render();
  }

  function isSubPageOpen() {
    return Boolean(activeSubPage);
  }

  function render() {
    const root = document.getElementById('view-settings');
    if (!root) return;
    const st = FF.Storage.getState();
    if (activeSubPage) renderSubPage(root, st);
    else renderMainMenu(root, st);
  }

  FF.Settings = {
    UI_THEMES,
    HOME_COMPOSITIONS,
    SHELL_LAYOUTS,
    GLASS_STYLES,
    CORNER_STYLES,
    FONT_PRESETS,
    SIGNATURE_ANIMATIONS,
    openSubPage,
    closeSubPage,
    isSubPageOpen,
    applyPalettePreset,
    applyGlassAndCornerStyle,
    applyFontPreset,
    render
  };
})();
