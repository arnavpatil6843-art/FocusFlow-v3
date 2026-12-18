(function () {
  const FF = (window.FF = window.FF || {});
  let activeSubPage = null;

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

  const COLOR_PALETTES = [
    { id: 'obsidian-champagne', mode: 'dark', name: '1. Obsidian & Champagne', primary: '#D4C4A8', secondary: '#55A88B', tertiary: '#8CE0C1', pRgb: '212, 196, 168', sRgb: '85, 168, 139', tRgb: '140, 224, 193', cream: '#0A0A0C', ink: '#F4F4F6', inkSoft: '#D1D1D6' },
    { id: 'champagne-gold', mode: 'dark', name: '2. Pure Champagne Gold', primary: '#E5C992', secondary: '#BFA063', tertiary: '#F3E3BC', pRgb: '229, 201, 146', sRgb: '191, 160, 99', tRgb: '243, 227, 188', cream: '#0B0A08', ink: '#FDFBF7', inkSoft: '#D8D0C2' },
    { id: 'emerald-velvet', mode: 'dark', name: '3. Emerald Velvet', primary: '#34D399', secondary: '#059669', tertiary: '#6EE7B7', pRgb: '52, 211, 153', sRgb: '5, 150, 105', tRgb: '110, 231, 183', cream: '#08140F', ink: '#EDF5F1', inkSoft: '#BDD1C7' },
    { id: 'amethyst', mode: 'dark', name: '4. Amethyst Twilight', primary: '#C084FC', secondary: '#818CF8', tertiary: '#E879F9', pRgb: '192, 132, 252', sRgb: '129, 140, 248', tRgb: '232, 121, 249', cream: '#0E0916', ink: '#F6F0FD', inkSoft: '#D3C3E5' },
    { id: 'cyber-neon', mode: 'dark', name: '5. Cyber Neon Cyan', primary: '#38BDF8', secondary: '#2DD4BF', tertiary: '#A5F3FC', pRgb: '56, 189, 248', sRgb: '45, 212, 191', tRgb: '165, 243, 252', cream: '#071017', ink: '#F0F9FF', inkSoft: '#BAE6FD' },
    { id: 'crimson-noir', mode: 'dark', name: '6. Crimson Noir', primary: '#FB7185', secondary: '#F43F5E', tertiary: '#FDA4AF', pRgb: '251, 113, 133', sRgb: '244, 63, 94', tRgb: '253, 164, 175', cream: '#140A0D', ink: '#FFF1F2', inkSoft: '#FECDD3' },
    { id: 'sapphire-dusk', mode: 'dark', name: '7. Sapphire Abyss', primary: '#60A5FA', secondary: '#2563EB', tertiary: '#93C5FD', pRgb: '96, 165, 250', sRgb: '37, 99, 235', tRgb: '147, 197, 253', cream: '#09101A', ink: '#EEF2FA', inkSoft: '#C0CCE0' },
    { id: 'sunset-copper', mode: 'dark', name: '8. Sunset Copper', primary: '#FB923C', secondary: '#EA580C', tertiary: '#FDBA74', pRgb: '251, 146, 60', sRgb: '234, 88, 12', tRgb: '253, 186, 116', cream: '#170E0C', ink: '#F7EDE9', inkSoft: '#D1BEB7' }
  ];

  const GLASS_STYLES = [
    { id: 'frosted', name: 'Frosted Glass', desc: 'Balanced signature frosted glass blur' },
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
    const pal = COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0];
    const root = document.documentElement;

    root.setAttribute('data-theme', pal.id);
    root.style.setProperty('--accent-primary', pal.primary);
    root.style.setProperty('--accent-secondary', pal.secondary);
    root.style.setProperty('--accent-tertiary', pal.tertiary);
    root.style.setProperty('--primary-rgb', pal.pRgb);
    root.style.setProperty('--secondary-rgb', pal.sRgb);
    root.style.setProperty('--tertiary-rgb', pal.tRgb);

    root.style.setProperty('--gold', pal.primary);
    root.style.setProperty('--olive', pal.secondary);
    root.style.setProperty('--sage', pal.tertiary);
    root.style.setProperty('--gold-rgb', pal.pRgb);
    root.style.setProperty('--olive-rgb', pal.sRgb);
    root.style.setProperty('--sage-rgb', pal.tRgb);

    root.style.setProperty('--cream', pal.cream);
    root.style.setProperty('--ink', pal.ink);
    root.style.setProperty('--ink-soft', pal.inkSoft);

    // Synchronize words and icons in More Dashboards sheet
    document.querySelectorAll('.more-sheet-grid button, .more-sheet-grid .nav-item-btn').forEach(btn => {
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

  function applyAccessibilityClasses() {
    applyPalettePreset();
    applyGlassAndCornerStyle();
    applyFontPreset();
  }

  function renderMainMenu(root, st) {
    const pal = COLOR_PALETTES.find((p) => p.id === (st.settings.palettePreset || 'obsidian-champagne')) || COLOR_PALETTES[0];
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
        <span class="settings-chevron">${FF.Icons.chevronRight}</span>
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
          ${row('palettes', FF.Icons.palette, 'Color Palettes & Shades', `${pal.name} (${pal.mode})`)}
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
    let bodyHtml = '';

    if (activeSubPage === 'palettes') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <strong style="font-size:1.05rem;">Curated Color Palettes</strong>
            <span class="tiny-note">Instantly applies across all dashboard components</span>
          </div>
          <div class="palette-grid">
            ${COLOR_PALETTES.map((pal) => `
              <button type="button" class="palette-swatch-card ${currentPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}">
                <div class="palette-multi-strip">
                  <span class="palette-strip-color" style="background:${pal.cream};"></span>
                  <span class="palette-strip-color" style="background:${pal.primary};"></span>
                  <span class="palette-strip-color" style="background:${pal.secondary};"></span>
                  <span class="palette-strip-color" style="background:${pal.tertiary};"></span>
                </div>
                <strong style="font-size:0.86rem;margin-top:0.4rem;">${FF.Utils.escapeHtml(pal.name)}</strong>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="set-name">Name</label><input id="set-name" class="input-field" value="${FF.Utils.escapeHtml(st.profile.name)}"></div>
            <div class="form-group"><label class="form-label" for="set-focus">Primary Focus</label><input id="set-focus" class="input-field" value="${FF.Utils.escapeHtml(st.profile.primaryFocus)}"></div>
          </div>
          <button type="button" class="btn btn-primary" id="set-save-profile">Save Profile</button>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="section-header">
        <div class="flex-center">
          <button type="button" class="icon-btn" id="set-back-btn" aria-label="Go back">
            ${FF.Icons.chevronLeft}
          </button>
          <h2 class="section-title" style="font-size:1.35rem;">Settings</h2>
        </div>
      </div>
      ${bodyHtml}
    `;

    root.querySelector('#set-back-btn')?.addEventListener('click', closeSubPage);

    root.querySelectorAll('[data-palette-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.palettePreset = btn.dataset.paletteKey; });
      applyPalettePreset();
      FF.Utils.haptic?.(8);
      render();
    }));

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
    COLOR_PALETTES,
    GLASS_STYLES,
    CORNER_STYLES,
    FONT_PRESETS,
    SIGNATURE_ANIMATIONS,
    openSubPage,
    closeSubPage,
    applyPalettePreset,
    applyGlassAndCornerStyle,
    applyFontPreset,
    applyAccessibilityClasses,
    render
  };
})();
