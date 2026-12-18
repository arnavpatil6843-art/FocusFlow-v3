(function () {
  const FF = (window.FF = window.FF || {});
  let activeSubPage = null;
  let activeThemeCategory = 'all';

  const ALL_TABS = [
    { id: 'home', label: 'Home', icon: FF.Icons.home },
    { id: 'timetable', label: 'Timetable', icon: FF.Icons.timetable },
    { id: 'study', label: 'Study', icon: FF.Icons.study },
    { id: 'fitness', label: 'Fitness', icon: FF.Icons.fitness },
    { id: 'habits', label: 'Habits', icon: FF.Icons.habits },
    { id: 'styleStudio', label: 'StyleStudio', icon: FF.Icons.styleStudio },
    { id: 'analytics', label: 'Analytics', icon: FF.Icons.analytics },
    { id: 'settings', label: 'Settings', icon: FF.Icons.settings }
  ];

  // 20 CURATED SYSTEM-WIDE ARCHITECTURAL UI AESTHETICS
  const UI_THEMES = [
    // 5 DARK AESTHETICS
    { id: 'obsidian-champagne', category: 'dark', mode: 'dark', name: '1. Obsidian Glass', desc: 'Signature frosted glass & champagne silk', primary: '#D4C4A8', secondary: '#55A88B', tertiary: '#8CE0C1', cream: '#0A0A0C' },
    { id: 'cyber-matrix', category: 'dark', mode: 'dark', name: '2. Cyber Matrix', desc: 'Tactical HUD carbon grid & cyan glow', primary: '#00F2FF', secondary: '#00FF88', tertiary: '#70FFFF', cream: '#03070D' },
    { id: 'crimson-noir', category: 'dark', mode: 'dark', name: '3. Crimson Noir', desc: 'Vampiric ruby velvet & noir wine', primary: '#FB7185', secondary: '#F43F5E', tertiary: '#FDA4AF', cream: '#120508' },
    { id: 'sapphire-abyss', category: 'dark', mode: 'dark', name: '4. Sapphire Abyss', desc: 'Oceanic deep midnight & cobalt neon', primary: '#60A5FA', secondary: '#2563EB', tertiary: '#93C5FD', cream: '#080E18' },
    { id: 'amethyst-twilight', category: 'dark', mode: 'dark', name: '5. Amethyst Twilight', desc: 'Prismatic crystal royal violet', primary: '#C084FC', secondary: '#818CF8', tertiary: '#E879F9', cream: '#0D0716' },

    // 5 LIGHT AESTHETICS
    { id: 'pearl-ivory', category: 'light', mode: 'light', name: '6. Vogue Pearl Ivory', desc: 'Editorial Italian luxury cream & gold', primary: '#8C6D3B', secondary: '#586F51', tertiary: '#C5A46D', cream: '#F5EFE6' },
    { id: 'matcha-zen', category: 'light', mode: 'light', name: '7. Matcha Zen', desc: 'Organic Japanese tea green & parchment', primary: '#5A7D4E', secondary: '#7FA06E', tertiary: '#A6C495', cream: '#F2F5EB' },
    { id: 'nordic-porcelain', category: 'light', mode: 'light', name: '8. Nordic Porcelain', desc: 'Scandinavian clean white & glacial blue', primary: '#3B82F6', secondary: '#0EA5E9', tertiary: '#60A5FA', cream: '#F5F7FA' },
    { id: 'rose-silk', category: 'light', mode: 'light', name: '9. Rose Quartz Silk', desc: 'Cashmere blush & deep ruby wine', primary: '#BE185D', secondary: '#DB2777', tertiary: '#F472B6', cream: '#FAF0F2' },
    { id: 'coastal-glass', category: 'light', mode: 'light', name: '10. Coastal Lagoon Glass', desc: 'Sunlit aqua lagoon & seafoam mint', primary: '#0F766E', secondary: '#0D9488', tertiary: '#2DD4BF', cream: '#EDF7F6' },

    // 5 MINIMAL AESTHETICS
    { id: 'bauhaus-graphite', category: 'minimal', mode: 'dark', name: '11. Bauhaus Graphite', desc: 'Matte graphite & safety vermilion', primary: '#FF4400', secondary: '#E4E4E7', tertiary: '#A1A1AA', cream: '#121316' },
    { id: 'swiss-monolith', category: 'minimal', mode: 'dark', name: '12. Swiss Monolith', desc: 'Pure brutalist high-contrast B&W', primary: '#FFFFFF', secondary: '#A3A3A3', tertiary: '#525252', cream: '#050505' },
    { id: 'retro-terminal', category: 'minimal', mode: 'dark', name: '13. Amber Phosphor CRT', desc: '1980s monochrome command terminal', primary: '#FFB000', secondary: '#FFCC00', tertiary: '#FFE066', cream: '#0C0D0E' },
    { id: 'solarized-slate', category: 'minimal', mode: 'dark', name: '14. Solarized Slate', desc: 'Ethical hacker slate & deep cyan', primary: '#2AA198', secondary: '#268BD2', tertiary: '#859900', cream: '#002B36' },
    { id: 'blueprint-studio', category: 'minimal', mode: 'dark', name: '15. Blueprint Studio', desc: 'Architectural blueprint cyan & grid lines', primary: '#60A5FA', secondary: '#93C5FD', tertiary: '#FFFFFF', cream: '#0E1E38' },

    // 5 TRENDY AESTHETICS
    { id: 'neo-brutalism', category: 'trendy', mode: 'light', name: '16. Neo-Brutalist Pop', desc: 'Thick black outlines & pop shadow', primary: '#FF0055', secondary: '#00F0FF', tertiary: '#FFE600', cream: '#FFE5EC' },
    { id: 'liquid-aurora', category: 'trendy', mode: 'dark', name: '17. Liquid Aurora', desc: 'Holographic iridescent hyper-glass', primary: '#FF2E93', secondary: '#00F5D4', tertiary: '#7B2CBF', cream: '#070614' },
    { id: 'y2k-cyber', category: 'trendy', mode: 'dark', name: '18. Y2K Cyber Chrome', desc: 'Chrome silver, neon lime & lavender', primary: '#A3E635', secondary: '#E879F9', tertiary: '#38BDF8', cream: '#090B10' },
    { id: 'sunset-mirage', category: 'trendy', mode: 'dark', name: '19. Sunset Mirage', desc: 'Roasted espresso & gradient coral glow', primary: '#FB923C', secondary: '#F43F5E', tertiary: '#FBBF24', cream: '#140808' },
    { id: 'bioluminescent-forest', category: 'trendy', mode: 'dark', name: '20. Bioluminescent Forest', desc: 'Dark jungle moss & emerald firefly glow', primary: '#10B981', secondary: '#06B6D4', tertiary: '#A7F3D0', cream: '#030D08' }
  ];

  const GLASS_STYLES = [
    { id: 'frosted', name: 'Frosted Glass', desc: 'Signature balanced frosted glass blur' },
    { id: 'crystal', name: 'Crystal Clear', desc: 'High transparency for luminous backdrops' },
    { id: 'velvet', name: 'Velvet Matte', desc: 'Deeper opacity with soft luxury sheen' }
  ];

  const CORNER_STYLES = [
    { id: 'editorial', name: 'Editorial Rounded', desc: 'Balanced organic curves' },
    { id: 'pill', name: 'Soft Pill', desc: 'Continuous flowing curves' },
    { id: 'studio', name: 'Crisp Studio', desc: 'Architectural modern lines' }
  ];

  const FONT_PRESETS = {
    editorial: { name: 'Editorial Pearl', sample: 'Luxury serif structure', serif: "'Cormorant Garamond', Georgia, serif", sans: "'Plus Jakarta Sans', -apple-system, sans-serif" },
    minimal: { name: 'Modern Minimal', sample: 'Crisp geometric clarity', serif: "'Plus Jakarta Sans', -apple-system, sans-serif", sans: "'Plus Jakarta Sans', -apple-system, sans-serif" },
    literary: { name: 'Warm Literary', sample: 'Soft bookish elegance', serif: "'Playfair Display', Georgia, serif", sans: "'Lora', Georgia, serif" },
    mono: { name: 'Monospace Discipline', sample: 'Structured focus rhythm', serif: "'JetBrains Mono', monospace", sans: "'Plus Jakarta Sans', sans-serif" }
  };

  const SIGNATURE_ANIMATIONS = [
    { id: 'all', name: 'All Signature Effects', desc: 'Genie warp + SF bounce + liquid mint aura' },
    { id: 'none', name: 'Calm Stillness', desc: 'Static interface with zero extra animations' }
  ];

  function applyPalettePreset() {
    const st = FF.Storage.getState();
    const id = st.settings.palettePreset || 'obsidian-champagne';
    const pal = UI_THEMES.find((p) => p.id === id) || UI_THEMES[0];
    const root = document.documentElement;
    const body = document.body;

    root.setAttribute('data-ui', pal.id);
    body.className = `theme-${pal.id} ${pal.mode === 'dark' ? 'theme-dark' : 'theme-light'}`;
    body.style.backgroundColor = pal.cream;

    root.style.setProperty('--accent-primary', pal.primary);
    root.style.setProperty('--accent-secondary', pal.secondary);
    root.style.setProperty('--accent-tertiary', pal.tertiary);

    document.querySelectorAll('.more-sheet-grid button, .more-sheet-grid .nav-item-btn').forEach((btn) => {
      btn.style.color = pal.primary;
      const svg = btn.querySelector('svg');
      if (svg) svg.style.stroke = pal.primary;
    });

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pal.cream);
  }

  function applyGlassAndCornerStyle() {
    const st = FF.Storage.getState();
    const g = st.settings.glassStyle || 'frosted';
    const c = st.settings.cornerStyle || 'editorial';
    const root = document.documentElement;

    let blur = g === 'crystal' ? '12px' : g === 'velvet' ? '30px' : '24px';
    let rSm = c === 'pill' ? '18px' : c === 'studio' ? '6px' : '14px';
    let rMd = c === 'pill' ? '28px' : c === 'studio' ? '10px' : '20px';
    let rLg = c === 'pill' ? '38px' : c === 'studio' ? '14px' : '28px';

    root.style.setProperty('--glass-blur', blur);
    root.style.setProperty('--radius-sm', rSm);
    root.style.setProperty('--radius-md', rMd);
    root.style.setProperty('--radius-lg', rLg);
  }

  function applyFontPreset() {
    const st = FF.Storage.getState();
    const key = st.settings.fontPreset || 'editorial';
    const preset = FONT_PRESETS[key] || FONT_PRESETS.editorial;
    document.documentElement.style.setProperty('--font-serif', preset.serif);
    document.documentElement.style.setProperty('--font-sans', preset.sans);
  }

  function renderMainMenu(root, st) {
    const pal = UI_THEMES.find((p) => p.id === (st.settings.palettePreset || 'obsidian-champagne')) || UI_THEMES[0];
    const font = FONT_PRESETS[st.settings.fontPreset || 'editorial'] || FONT_PRESETS.editorial;
    const isNative = FF.Native?.isNativeAndroid();
    const navCount = (st.navigation.mobileShortcuts || []).length;

    const row = (id, icon, title, sub) => `
      <button type="button" class="settings-row-btn" data-open-sub="${id}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${icon}</span>
          <span>
            <div class="settings-row-title">${FF.Utils.escapeHtml(title)}</div>
            <div class="settings-row-sub">${FF.Utils.escapeHtml(sub)}</div>
          </span>
        </span>
        <span class="settings-chevron"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg></span>
      </button>
    `;

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Settings &amp; Preferences</h2>
      </div>

      <div class="stack-md">
        <div class="glass-card settings-group-card">
          ${row('profile', FF.Icons.home, 'Profile & Workspace', `${st.profile.name} • ${st.profile.primaryFocus}`)}
        </div>

        <div class="glass-card settings-group-card">
          ${row('nav_dock', FF.Icons.more, 'Bottom Navigation & Dock', `${navCount} Tabs Active in Dock`)}
          ${row('palettes', FF.Icons.palette, '20 Whole-App UI Aesthetics', `${pal.name} (${pal.category.toUpperCase()})`)}
          ${row('glass', FF.Icons.sparkle, 'Glass Material & Corners', `${st.settings.glassStyle || 'frosted'} • ${st.settings.cornerStyle || 'editorial'}`)}
          ${row('fonts', FF.Icons.font, 'Typography & Reading Style', font.name)}
          ${row('animations', FF.Icons.sparkle, 'Interactive Motion Physics', st.settings.signatureAnimation || 'All Effects')}
        </div>

        <div class="glass-card settings-group-card">
          ${row('notifications', FF.Icons.bell, 'Notifications & Alerts', st.settings.notificationsMaster ? 'Active' : 'Muted')}
          ${row('applock', FF.Icons.lock, 'App Lock & Security', st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? 'Protected with PIN' : 'Unlocked')}
          ${row('permissions', FF.Icons.shield, 'Shield & Android Permissions', isNative ? 'Accessibility, Overlay & Usage' : 'Web Preview')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-open-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        FF.Utils.haptic?.(6);
        openSubPage(btn.dataset.openSub);
      });
    });
  }

  async function renderSubPage(root, st) {
    const currentPalette = st.settings.palettePreset || 'obsidian-champagne';
    const currentGlass = st.settings.glassStyle || 'frosted';
    const currentCorners = st.settings.cornerStyle || 'editorial';
    const currentFont = st.settings.fontPreset || 'editorial';
    const currentShortcuts = st.navigation?.mobileShortcuts || ['home', 'study', 'fitness', 'habits'];
    const isNative = FF.Native?.isNativeAndroid();

    let bodyHtml = '';

    if (activeSubPage === 'palettes') {
      const filteredThemes = activeThemeCategory === 'all'
        ? UI_THEMES
        : UI_THEMES.filter((t) => t.category === activeThemeCategory);

      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <div>
              <strong style="font-size:1.15rem;">20 Whole-App UI Aesthetics</strong>
              <div class="tiny-note">Transforms canvas background, glass blur, cards &amp; accents</div>
            </div>
          </div>

          <!-- Category Filter Bar -->
          <div class="chip-group" style="margin-bottom:0.4rem;">
            <button type="button" class="chip-btn ${activeThemeCategory === 'all' ? 'active' : ''}" data-cat-flt="all">All (20)</button>
            <button type="button" class="chip-btn ${activeThemeCategory === 'dark' ? 'active' : ''}" data-cat-flt="dark">Dark (5)</button>
            <button type="button" class="chip-btn ${activeThemeCategory === 'light' ? 'active' : ''}" data-cat-flt="light">Light (5)</button>
            <button type="button" class="chip-btn ${activeThemeCategory === 'minimal' ? 'active' : ''}" data-cat-flt="minimal">Minimal (5)</button>
            <button type="button" class="chip-btn ${activeThemeCategory === 'trendy' ? 'active' : ''}" data-cat-flt="trendy">Trendy (5)</button>
          </div>

          <div class="palette-grid">
            ${filteredThemes.map((pal) => `
              <button type="button" class="palette-swatch-card ${currentPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}">
                <div class="palette-multi-strip">
                  <span class="palette-strip-color" style="background:${pal.cream};" title="Canvas Background"></span>
                  <span class="palette-strip-color" style="background:${pal.primary};" title="Primary Accent"></span>
                  <span class="palette-strip-color" style="background:${pal.secondary};" title="Secondary"></span>
                  <span class="palette-strip-color" style="background:${pal.tertiary};" title="Tertiary"></span>
                </div>
                <div class="flex-between" style="margin-top:0.35rem;">
                  <strong style="font-size:0.86rem;">${FF.Utils.escapeHtml(pal.name)}</strong>
                  <span class="badge-pill" style="font-size:0.65rem;">${pal.category.toUpperCase()}</span>
                </div>
                <div class="tiny-note" style="font-size:0.72rem;line-height:1.2;">${pal.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'nav_dock') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <div>
              <strong style="font-size:1.05rem;">Bottom Navigation Dock</strong>
              <div class="tiny-note">Select 4 or 5 primary tabs to anchor in bottom bar</div>
            </div>
            <span class="badge-pill">${currentShortcuts.length} / 5 Slots</span>
          </div>
          <div class="grid-2">
            ${ALL_TABS.map((tab) => {
              const isActive = currentShortcuts.includes(tab.id);
              return `
                <div class="glass-subcard flex-between" style="cursor:pointer;border-color:${isActive ? 'var(--accent-primary)' : 'var(--surface-border)'};" data-dock-toggle="${tab.id}">
                  <span style="font-size:0.92rem;font-weight:700;">${tab.label}</span>
                  <span class="check-circle ${isActive ? 'checked' : ''}">${isActive ? '✓' : ''}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'glass') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong style="font-size:1.05rem;">Glass Material Finish</strong>
          <div class="grid-3">
            ${GLASS_STYLES.map((gs) => `
              <button type="button" class="palette-swatch-card ${currentGlass === gs.id ? 'active' : ''}" data-glass-key="${gs.id}">
                <strong style="font-size:0.9rem;">${gs.name}</strong>
                <div class="tiny-note">${gs.desc}</div>
              </button>
            `).join('')}
          </div>
          <strong style="font-size:1.05rem;margin-top:0.75rem;">Corner Architecture</strong>
          <div class="grid-3">
            ${CORNER_STYLES.map((cs) => `
              <button type="button" class="palette-swatch-card ${currentCorners === cs.id ? 'active' : ''}" data-corner-key="${cs.id}">
                <strong style="font-size:0.9rem;">${cs.name}</strong>
                <div class="tiny-note">${cs.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'fonts') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong style="font-size:1.05rem;">Typography &amp; Reading Style</strong>
          <div class="grid-2">
            ${Object.entries(FONT_PRESETS).map(([k, fp]) => `
              <button type="button" class="palette-swatch-card ${currentFont === k ? 'active' : ''}" data-font-key="${k}">
                <div style="font-family:${fp.serif};font-size:1.2rem;font-weight:700;color:var(--accent-primary);">Stay Aligned</div>
                <div class="tiny-note" style="margin:0.25rem 0;">${fp.sample}</div>
                <strong>${fp.name}</strong>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'notifications') {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <label class="switch-row">
            <div>
              <strong>Master Notifications</strong>
              <div class="tiny-note">Toggles task, study, and habit reminder notifications</div>
            </div>
            <span class="switch"><input type="checkbox" id="set-notif-master" ${st.settings.notificationsMaster ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
        </div>
      `;
    } else if (activeSubPage === 'applock') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <p class="muted-text">Status: <strong>${st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? 'Protected with PIN' : 'Unlocked'}</strong></p>
          <div class="form-group">
            <label class="form-label" for="set-pin-inp">Set / Change PIN</label>
            <input type="password" id="set-pin-inp" class="input-field" placeholder="Enter at least 4 digits">
          </div>
          <button type="button" class="btn btn-primary" id="set-save-pin">Update PIN</button>
        </div>
      `;
    } else if (activeSubPage === 'permissions') {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <strong style="font-size:1.05rem;">Android Native Permissions</strong>
          <div class="glass-subcard flex-between">
            <div><strong>Accessibility Service</strong><div class="tiny-note">For distraction app shielding</div></div>
            <button type="button" class="btn btn-primary btn-sm" id="p-grant-acc">Settings</button>
          </div>
          <div class="glass-subcard flex-between">
            <div><strong>Display Over Apps</strong><div class="tiny-note">For shield warning overlay</div></div>
            <button type="button" class="btn btn-primary btn-sm" id="p-grant-ov">Settings</button>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="set-name">Your Name</label><input id="set-name" class="input-field" value="${FF.Utils.escapeHtml(st.profile.name)}"></div>
            <div class="form-group"><label class="form-label" for="set-focus">Primary Focus</label><input id="set-focus" class="input-field" value="${FF.Utils.escapeHtml(st.profile.primaryFocus)}"></div>
          </div>
          <button type="button" class="btn btn-primary" id="set-save-profile">Save Profile</button>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="section-header">
        <div class="flex-center" style="gap:0.75rem;">
          <button type="button" class="icon-btn" id="set-back-btn" aria-label="Go back">
            <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <h2 class="section-title" style="font-size:1.45rem;">Settings</h2>
        </div>
      </div>
      ${bodyHtml}
    `;

    root.querySelector('#set-back-btn')?.addEventListener('click', closeSubPage);

    root.querySelectorAll('[data-cat-flt]').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeThemeCategory = chip.dataset.catFlt;
        renderSubPage(root, st);
      });
    });

    root.querySelectorAll('[data-palette-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.palettePreset = btn.dataset.paletteKey; });
      applyPalettePreset();
      FF.Utils.haptic?.(8);
      renderSubPage(root, st);
    }));

    root.querySelectorAll('[data-dock-toggle]').forEach((item) => {
      item.addEventListener('click', () => {
        const id = item.dataset.dockToggle;
        FF.Storage.updateState((s) => {
          let list = s.navigation.mobileShortcuts || ['home', 'study', 'fitness', 'habits'];
          list = list.includes(id) ? (list.length > 2 ? list.filter((x) => x !== id) : list) : (list.length < 5 ? [...list, id] : [...list.slice(1), id]);
          s.navigation.mobileShortcuts = list;
        });
        FF.Utils.haptic?.(8);
        FF.Navigation.renderNavigation();
        renderSubPage(root, st);
      });
    });

    root.querySelectorAll('[data-glass-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.glassStyle = btn.dataset.glassKey; });
      applyGlassAndCornerStyle();
      renderSubPage(root, st);
    }));

    root.querySelectorAll('[data-corner-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.cornerStyle = btn.dataset.cornerKey; });
      applyGlassAndCornerStyle();
      renderSubPage(root, st);
    }));

    root.querySelectorAll('[data-font-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.fontPreset = btn.dataset.fontKey; });
      applyFontPreset();
      renderSubPage(root, st);
    }));

    root.querySelector('#p-grant-acc')?.addEventListener('click', () => FF.Native?.openAccessibilitySettings?.());
    root.querySelector('#p-grant-ov')?.addEventListener('click', () => FF.Native?.openOverlaySettings?.());

    root.querySelector('#set-save-profile')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.profile.name = root.querySelector('#set-name').value.trim() || 'Friend';
        s.profile.primaryFocus = root.querySelector('#set-focus').value.trim();
      });
      FF.Utils.showToast('Profile saved.');
      FF.App.renderHeader();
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

  function render() {
    const root = document.getElementById('view-settings');
    if (!root) return;
    const st = FF.Storage.getState();
    if (activeSubPage) renderSubPage(root, st);
    else renderMainMenu(root, st);
  }

  FF.Settings = {
    UI_THEMES,
    GLASS_STYLES,
    CORNER_STYLES,
    FONT_PRESETS,
    SIGNATURE_ANIMATIONS,
    openSubPage,
    closeSubPage,
    applyPalettePreset,
    applyGlassAndCornerStyle,
    applyFontPreset,
    render
  };
})();
