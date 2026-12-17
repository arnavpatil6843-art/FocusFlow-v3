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
    { id: 'obsidian-champagne', mode: 'dark', name: '1. Obsidian & Champagne', cream: '#0A0A0C', beige: '#141416', sage: '#8CE0C1', olive: '#55A88B', taupe: '#A89F91', gold: '#D4C4A8', ink: '#F2F2F2', inkSoft: '#D4D4D8' },
    { id: 'pearl-glass', mode: 'light', name: '2. Pearl Glass', cream: '#F5EFE6', beige: '#E8DFD1', sage: '#9EB894', olive: '#738C69', taupe: '#76685A', gold: '#C5A46D', ink: '#24201D', inkSoft: '#5A5048' },
    { id: 'emerald-velvet', mode: 'dark', name: '3. Emerald Velvet', cream: '#08140F', beige: '#10221A', sage: '#79B89A', olive: '#529474', taupe: '#A6C2B6', gold: '#D4C4A8', ink: '#EDF5F1', inkSoft: '#BDD1C7' },
    { id: 'matcha-cream', mode: 'light', name: '4. Matcha Cream', cream: '#F3F5EA', beige: '#E3E8D3', sage: '#8FA87B', olive: '#678252', taupe: '#5C6B4E', gold: '#8DA65E', ink: '#1F241A', inkSoft: '#4F5744' },
    { id: 'sapphire-dusk', mode: 'dark', name: '5. Sapphire Dusk', cream: '#09101A', beige: '#121D2E', sage: '#82A3D9', olive: '#567AB5', taupe: '#A9B9D1', gold: '#D4C4A8', ink: '#EEF2FA', inkSoft: '#C0CCE0' },
    { id: 'rose-quartz', mode: 'light', name: '6. Rose Quartz Silk', cream: '#FAF0F0', beige: '#EEDCDC', sage: '#C97D87', olive: '#A85A65', taupe: '#7A5C61', gold: '#C4838A', ink: '#2B1B1E', inkSoft: '#61474B' },
    { id: 'plum-noir', mode: 'dark', name: '7. Plum Noir', cream: '#150D14', beige: '#241522', sage: '#B87A9F', olive: '#8C4F75', taupe: '#C7B0BF', gold: '#D4C4A8', ink: '#F7EEF4', inkSoft: '#D1BDC9' },
    { id: 'sea-glass', mode: 'light', name: '8. Coastal Sea Glass', cream: '#ECF4F3', beige: '#D8E8E5', sage: '#6A9E9A', olive: '#4D7D79', taupe: '#5A706F', gold: '#689A94', ink: '#182626', inkSoft: '#425756' },
    { id: 'nordic-slate', mode: 'dark', name: '9. Nordic Slate', cream: '#0D1318', beige: '#16212B', sage: '#779BB3', olive: '#4F758F', taupe: '#ACBCCA', gold: '#D4C4A8', ink: '#EEF3F7', inkSoft: '#BECAD5' },
    { id: 'terracotta-night', mode: 'dark', name: '10. Terracotta Night', cream: '#170E0C', beige: '#261613', sage: '#C97255', olive: '#9E4E35', taupe: '#CCB0A5', gold: '#D4C4A8', ink: '#F7EDE9', inkSoft: '#D1BEB7' }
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
    minimal: { name: 'Modern Minimal', sample: 'Crisp geometric clarity', serif: "'Outfit', -apple-system, sans-serif", sans: "'Outfit', -apple-system, sans-serif" },
    literary: { name: 'Warm Literary', sample: 'Soft bookish elegance', serif: "'Playfair Display', Georgia, serif", sans: "'Lora', Georgia, serif" },
    mono: { name: 'Monospace Discipline', sample: 'Structured focus rhythm', serif: "'JetBrains Mono', monospace", sans: "'Plus Jakarta Sans', sans-serif" }
  };

  const SIGNATURE_ANIMATIONS = [
    { id: 'all', name: 'All Signature Effects', desc: 'Genie warp + SF bounce + liquid mint aura' },
    { id: 'genie', name: '1. macOS Genie Effect', desc: 'Parabolic warping on sheet & modal openings' },
    { id: 'bounce', name: '2. SF Symbols Spring Bounce', desc: 'Tactile icon spring physics on tap' },
    { id: 'none', name: 'Calm Stillness', desc: 'Static interface with zero extra animations' }
  ];

  function hexToRgbStr(hex) {
    let c = (hex || '#D4C4A8').replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const r = parseInt(c.slice(0, 2), 16) || 212;
    const g = parseInt(c.slice(2, 4), 16) || 196;
    const b = parseInt(c.slice(4, 6), 16) || 168;
    return `${r}, ${g}, ${b}`;
  }

  function applyPalettePreset() {
    const st = FF.Storage.getState();
    const id = st.settings.palettePreset || 'obsidian-champagne';
    const pal = COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0];
    const b = document.body;
    const isDark = pal.mode === 'dark';

    b.classList.toggle('theme-dark', isDark);

    // Update ALL dynamic variables across root and body
    [document.documentElement.style, b.style].forEach((s) => {
      s.setProperty('--cream', pal.cream);
      s.setProperty('--beige', pal.beige);
      s.setProperty('--sage', pal.sage);
      s.setProperty('--olive', pal.olive);
      s.setProperty('--taupe', pal.taupe);
      s.setProperty('--gold', pal.gold);
      s.setProperty('--ink', pal.ink);
      s.setProperty('--ink-soft', pal.inkSoft);
      s.setProperty('--cream-rgb', hexToRgbStr(pal.cream));
      s.setProperty('--gold-rgb', hexToRgbStr(pal.gold));
      s.setProperty('--olive-rgb', hexToRgbStr(pal.olive));
      s.setProperty('--taupe-rgb', hexToRgbStr(pal.taupe));

      if (isDark) {
        s.setProperty('--glass-bg', 'rgba(18, 18, 22, 0.85)');
        s.setProperty('--glass-bg-strong', 'rgba(12, 12, 14, 0.97)');
        s.setProperty('--glass-border', `rgba(${hexToRgbStr(pal.gold)}, 0.22)`);
        s.setProperty('--glass-shadow', '0 14px 40px rgba(0, 0, 0, 0.70)');
        s.setProperty('--surface-sub', 'rgba(28, 28, 34, 0.72)');
        s.setProperty('--surface-sub-hover', 'rgba(42, 42, 50, 0.90)');
        s.setProperty('--surface-active', `rgba(${hexToRgbStr(pal.gold)}, 0.20)`);
        s.setProperty('--surface-input', 'rgba(22, 22, 26, 0.94)');
        s.setProperty('--surface-border', `rgba(${hexToRgbStr(pal.gold)}, 0.18)`);
      } else {
        s.setProperty('--glass-bg', 'rgba(255, 252, 246, 0.86)');
        s.setProperty('--glass-bg-strong', 'rgba(255, 253, 249, 0.97)');
        s.setProperty('--glass-border', `rgba(${hexToRgbStr(pal.gold)}, 0.32)`);
        s.setProperty('--glass-shadow', `0 10px 30px rgba(${hexToRgbStr(pal.taupe)}, 0.12)`);
        s.setProperty('--surface-sub', 'rgba(255, 253, 249, 0.72)');
        s.setProperty('--surface-sub-hover', 'rgba(242, 236, 225, 0.94)');
        s.setProperty('--surface-active', `rgba(${hexToRgbStr(pal.gold)}, 0.22)`);
        s.setProperty('--surface-input', 'rgba(255, 255, 255, 0.95)');
        s.setProperty('--surface-border', `rgba(${hexToRgbStr(pal.taupe)}, 0.22)`);
      }
    });

    b.style.backgroundColor = pal.cream;

    // Reapply glass blur & corner settings over new palette
    applyGlassAndCornerStyle();

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pal.cream);
    if (FF.Native?.isNativeAndroid()) FF.Native.setStatusBarTheme(pal.cream, isDark);
  }

  function applyGlassAndCornerStyle() {
    const st = FF.Storage.getState();
    const g = st.settings.glassStyle || 'frosted';
    const c = st.settings.cornerStyle || 'editorial';
    const b = document.body;
    const isDark = b.classList.contains('theme-dark');

    // Dynamic Glass Blur & Transparency.
    // Keep enough transparency for the backdrop to remain visible in Android WebView.
    let blur = '20px';
    let darkGlass = 0.48;
    let lightGlass = 0.52;
    let darkStrong = 0.78;
    let lightStrong = 0.82;
    let darkSub = 0.38;
    let lightSub = 0.44;
    let darkInput = 0.58;
    let lightInput = 0.64;

    if (g === 'crystal') {
      blur = '10px';
      darkGlass = 0.28; lightGlass = 0.32;
      darkStrong = 0.62; lightStrong = 0.68;
      darkSub = 0.22; lightSub = 0.28;
      darkInput = 0.42; lightInput = 0.48;
    } else if (g === 'velvet') {
      blur = '30px';
      darkGlass = 0.68; lightGlass = 0.72;
      darkStrong = 0.88; lightStrong = 0.90;
      darkSub = 0.58; lightSub = 0.62;
      darkInput = 0.76; lightInput = 0.80;
    }

    const creamRgb = hexToRgbStr(getComputedStyle(b).getPropertyValue('--cream').trim() || '#141416');
    const goldRgb = hexToRgbStr(getComputedStyle(b).getPropertyValue('--gold').trim() || '#D4C4A8');
    const taupeRgb = hexToRgbStr(getComputedStyle(b).getPropertyValue('--taupe').trim() || '#A89F91');

    [document.documentElement.style, b.style].forEach((s) => {
      s.setProperty('--glass-blur', blur);
      s.setProperty('--glass-bg', isDark ? `rgba(${creamRgb}, ${darkGlass})` : `rgba(${creamRgb}, ${lightGlass})`);
      s.setProperty('--glass-bg-strong', isDark ? `rgba(${creamRgb}, ${darkStrong})` : `rgba(${creamRgb}, ${lightStrong})`);
      s.setProperty('--surface-sub', isDark ? `rgba(${creamRgb}, ${darkSub})` : `rgba(${creamRgb}, ${lightSub})`);
      s.setProperty('--surface-input', isDark ? `rgba(${creamRgb}, ${darkInput})` : `rgba(${creamRgb}, ${lightInput})`);
      s.setProperty('--glass-border', `rgba(${goldRgb}, ${isDark ? 0.28 : 0.38})`);
      s.setProperty('--surface-border', `rgba(${isDark ? goldRgb : taupeRgb}, ${isDark ? 0.20 : 0.26})`);
    });

    // Dynamic Corner Radii
    let rSm = '12px', rMd = '18px', rLg = '26px', rPill = '999px';
    if (c === 'pill') {
      rSm = '18px'; rMd = '28px'; rLg = '38px'; rPill = '999px';
    } else if (c === 'studio') {
      rSm = '4px'; rMd = '8px'; rLg = '12px'; rPill = '6px';
    }

    [document.documentElement.style, b.style].forEach((s) => {
      s.setProperty('--radius-sm', rSm);
      s.setProperty('--radius-md', rMd);
      s.setProperty('--radius-lg', rLg);
      s.setProperty('--radius-pill', rPill);
    });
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

  async function hashSecret(secret) {
    if (window.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`nx_salt_${secret}`));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return `fallback_${btoa(unescape(encodeURIComponent(secret)))}`;
  }

  function renderPaletteCards(list, currentPalette) {
    return list.map((pal) => `
      <button type="button" class="palette-swatch-card ${currentPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}">
        <div class="palette-multi-strip">
          <span class="palette-strip-color" style="background:${pal.cream};" title="Background"></span>
          <span class="palette-strip-color" style="background:${pal.beige};" title="Card Glass"></span>
          <span class="palette-strip-color" style="background:${pal.sage};" title="Accent 1"></span>
          <span class="palette-strip-color" style="background:${pal.gold};" title="Gold Accent"></span>
          <span class="palette-strip-color" style="background:${pal.ink};" title="Text Ink"></span>
        </div>
        <div class="flex-between">
          <strong style="font-size:0.86rem;">${FF.Utils.escapeHtml(pal.name)}</strong>
          <span class="badge-pill" style="font-size:0.68rem;">${pal.mode.toUpperCase()}</span>
        </div>
      </button>
    `).join('');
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
    const currentGlass = st.settings.glassStyle || 'frosted';
    const currentCorners = st.settings.cornerStyle || 'editorial';
    const currentFont = st.settings.fontPreset || 'editorial';
    const currentFx = st.settings.signatureAnimation || 'all';
    const currentShortcuts = st.navigation?.mobileShortcuts || ['home', 'study', 'fitness', 'habits'];
    const isNative = FF.Native?.isNativeAndroid();

    let bodyHtml = '';

    if (activeSubPage === 'nav_dock') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <div>
              <strong style="font-size:1.05rem;">Bottom Navigation Dock</strong>
              <div class="tiny-note">Choose 4 or 5 primary tabs to anchor in your bottom taskbar</div>
            </div>
            <span class="badge-pill">${currentShortcuts.length} / 5 Slots</span>
          </div>

          <div class="ss-nav-preview-box" style="padding:0.85rem;border-radius:var(--radius-md);background:var(--surface-sub);border:1px solid var(--surface-border);">
            <span class="tiny-note" style="margin-bottom:0.4rem;display:block;">Live Dock Preview:</span>
            <div class="ss-nav-preview-bar" style="display:flex;align-items:center;justify-content:space-around;padding:0.5rem;border-radius:var(--radius-pill);background:var(--glass-bg-strong);border:1px solid var(--glass-border);">
              ${currentShortcuts.map((id) => {
                const t = ALL_TABS.find((x) => x.id === id) || ALL_TABS[0];
                return `<div style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;font-size:0.65rem;font-weight:700;color:var(--gold);">${t.icon}<span>${t.label}</span></div>`;
              }).join('')}
              <div style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;font-size:0.65rem;font-weight:700;color:var(--gold);opacity:0.6;">${FF.Icons.more}<span>More</span></div>
            </div>
          </div>

          <strong style="margin-top:0.4rem;font-size:0.88rem;">Select Active Shortcuts:</strong>
          <div class="grid-2">
            ${ALL_TABS.map((tab) => {
              const isActive = currentShortcuts.includes(tab.id);
              return `
                <div class="glass-subcard flex-between" style="padding:0.75rem 0.9rem;cursor:pointer;border-color:${isActive ? 'var(--gold)' : 'var(--surface-border)'};" data-dock-toggle="${tab.id}">
                  <div class="flex-center" style="gap:0.6rem;">
                    <span style="color:${isActive ? 'var(--gold)' : 'var(--taupe)'};">${tab.icon}</span>
                    <strong style="font-size:0.9rem;">${tab.label}</strong>
                  </div>
                  <span class="check-circle ${isActive ? 'checked' : ''}" style="margin:0;">
                    ${isActive ? FF.Icons.check : ''}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'palettes') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <div>
              <strong style="font-size:1.05rem;">Curated Color Palettes</strong>
              <div class="tiny-note">Each palette instantly updates backgrounds, cards, glass finish &amp; text</div>
            </div>
          </div>
          <div class="palette-grid">${renderPaletteCards(COLOR_PALETTES, currentPalette)}</div>
        </div>
      `;
    } else if (activeSubPage === 'glass') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <strong>Glass Material Finish</strong>
            <span class="badge-pill badge-sage">Active: ${currentGlass.toUpperCase()}</span>
          </div>
          <div class="grid-3">
            ${GLASS_STYLES.map((gs) => `
              <button type="button" class="palette-swatch-card ${currentGlass === gs.id ? 'active' : ''}" data-glass-key="${gs.id}">
                <div class="glass-subcard" style="padding:0.85rem 0.5rem;text-align:center;font-weight:700;border-color:var(--gold);">
                  ${gs.name}
                </div>
                <strong style="font-size:0.86rem;margin-top:0.25rem;">${FF.Utils.escapeHtml(gs.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(gs.desc)}</div>
              </button>
            `).join('')}
          </div>

          <div class="flex-between" style="margin-top:0.8rem;">
            <strong>Corner Architecture</strong>
            <span class="badge-pill badge-sage">Active: ${currentCorners.toUpperCase()}</span>
          </div>
          <div class="grid-3">
            ${CORNER_STYLES.map((cs) => `
              <button type="button" class="palette-swatch-card ${currentCorners === cs.id ? 'active' : ''}" data-corner-key="${cs.id}">
                <div class="glass-subcard" style="padding:0.85rem 0.5rem;text-align:center;font-weight:700;border-radius:${cs.id === 'pill' ? '28px' : cs.id === 'studio' ? '4px' : '14px'};border-color:var(--gold);">
                  ${cs.name}
                </div>
                <strong style="font-size:0.86rem;margin-top:0.25rem;">${FF.Utils.escapeHtml(cs.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(cs.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'fonts') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong>Typography &amp; Reading Hierarchy</strong>
          <div class="grid-2">
            ${Object.entries(FONT_PRESETS).map(([k, fp]) => `
              <button type="button" class="palette-swatch-card ${currentFont === k ? 'active' : ''}" data-font-key="${k}">
                <div style="font-family:${fp.serif};font-size:1.3rem;font-weight:700;color:var(--gold);">Stay Aligned</div>
                <div class="tiny-note" style="font-family:${fp.sans};font-size:0.84rem;margin:0.2rem 0 0.4rem;">${FF.Utils.escapeHtml(fp.sample)}</div>
                <div class="flex-between">
                  <strong style="font-size:0.86rem;">${FF.Utils.escapeHtml(fp.name)}</strong>
                  ${currentFont === k ? '<span class="badge-pill badge-sage">Active</span>' : ''}
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'animations') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong>Interactive Motion Physics</strong>
          <div class="grid-2">
            ${SIGNATURE_ANIMATIONS.map((fx) => `
              <button type="button" class="palette-swatch-card ${currentFx === fx.id ? 'active' : ''}" data-fx-key="${fx.id}">
                <div class="flex-between">
                  <strong style="font-size:0.9rem;">${FF.Utils.escapeHtml(fx.name)}</strong>
                  ${currentFx === fx.id ? '<span class="badge-pill badge-sage">Active</span>' : ''}
                </div>
                <div class="tiny-note">${FF.Utils.escapeHtml(fx.desc)}</div>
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
              <strong>Master Notification Switch</strong>
              <div class="tiny-note">Toggles task, study, and habit notifications</div>
            </div>
            <span class="switch"><input type="checkbox" id="set-notif-master" ${st.settings.notificationsMaster ? 'checked' : ''}><span class="switch-slider"></span></span>
          </label>
        </div>
      `;
    } else if (activeSubPage === 'applock') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <p class="muted-text">Status: <strong>${st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? 'Protected with PIN' : 'Unlocked (Opt-in only)'}</strong></p>
          <div class="form-group">
            <label class="form-label" for="set-pin-inp">${st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? 'Change PIN' : 'Set New PIN'}</label>
            <input type="password" id="set-pin-inp" class="input-field" placeholder="Enter at least 4 digits">
          </div>
          <div class="flex-center" style="flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-primary" id="set-save-pin">${st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? 'Update PIN' : 'Enable App Lock'}</button>
            ${st.settings.appLockEnabled && st.settings.userManuallyEnabledLock ? '<button type="button" class="btn btn-danger" id="set-disable-pin">Disable Lock</button>' : ''}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'permissions') {
      let p = { accessibility: false, overlay: false, usageStats: false };
      if (isNative) p = await FF.Native.getPermissionStatuses();
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between" style="margin-bottom:0.4rem;">
            <div>
              <strong>Android Native Permissions</strong>
              <div class="tiny-note">Required for automated background app-blocking and screen time</div>
            </div>
          </div>
          <div class="glass-subcard flex-between">
            <div>
              <strong>1. Accessibility Service</strong>
              <div class="tiny-note">${p.accessibility ? '✓ Granted' : 'Required for instant app kicking'}</div>
            </div>
            <button type="button" class="btn ${p.accessibility ? 'btn-ghost' : 'btn-primary'} btn-sm" id="p-grant-acc">${p.accessibility ? 'Settings' : 'Grant'}</button>
          </div>
          <div class="glass-subcard flex-between">
            <div>
              <strong>2. Display Over Apps (Overlay)</strong>
              <div class="tiny-note">${p.overlay ? '✓ Granted' : 'Required to show Obsidian Shield'}</div>
            </div>
            <button type="button" class="btn ${p.overlay ? 'btn-ghost' : 'btn-primary'} btn-sm" id="p-grant-ov">${p.overlay ? 'Settings' : 'Grant'}</button>
          </div>
          <div class="glass-subcard flex-between">
            <div>
              <strong>3. Usage Access</strong>
              <div class="tiny-note">${p.usageStats ? '✓ Granted' : 'Required for daily screen time meter'}</div>
            </div>
            <button type="button" class="btn ${p.usageStats ? 'btn-ghost' : 'btn-primary'} btn-sm" id="p-grant-usg">${p.usageStats ? 'Settings' : 'Grant'}</button>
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

    // Permission handlers
    root.querySelector('#p-grant-acc')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
    root.querySelector('#p-grant-ov')?.addEventListener('click', () => FF.Native.openOverlaySettings());
    root.querySelector('#p-grant-usg')?.addEventListener('click', () => FF.Native.openUsageStatsSettings());

    // Master notification
    root.querySelector('#set-notif-master')?.addEventListener('change', (e) => {
      FF.Storage.updateState((s) => { s.settings.notificationsMaster = e.target.checked; });
    });

    // Dock Customizer listeners
    root.querySelectorAll('[data-dock-toggle]').forEach((item) => {
      item.addEventListener('click', () => {
        const id = item.dataset.dockToggle;
        FF.Storage.updateState((s) => {
          let list = s.navigation.mobileShortcuts || ['home', 'study', 'fitness', 'habits'];
          if (list.includes(id)) {
            if (list.length > 2) list = list.filter((x) => x !== id);
            else FF.Utils.showToast('Keep at least 2 primary tabs.');
          } else {
            if (list.length < 5) list.push(id);
            else {
              list.shift();
              list.push(id);
            }
          }
          s.navigation.mobileShortcuts = list;
        });
        FF.Utils.haptic?.(8);
        FF.Navigation.renderNavigation();
        render();
      });
    });

    // Palette listeners
    root.querySelectorAll('[data-palette-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.palettePreset = btn.dataset.paletteKey; });
      applyPalettePreset();
      FF.Utils.haptic?.(8);
      render();
    }));

    // Glass Style Listener
    root.querySelectorAll('[data-glass-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.glassStyle = btn.dataset.glassKey; });
      applyGlassAndCornerStyle();
      FF.Utils.haptic?.(8);
      render();
    }));

    // Corner Style Listener
    root.querySelectorAll('[data-corner-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.cornerStyle = btn.dataset.cornerKey; });
      applyGlassAndCornerStyle();
      FF.Utils.haptic?.(8);
      render();
    }));

    // Font Listener
    root.querySelectorAll('[data-font-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.fontPreset = btn.dataset.fontKey; });
      applyFontPreset();
      FF.Utils.haptic?.(8);
      render();
    }));

    // Animation Listener
    root.querySelectorAll('[data-fx-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.signatureAnimation = btn.dataset.fxKey; });
      FF.Utils.haptic?.(8);
      render();
    }));

    root.querySelector('#set-save-pin')?.addEventListener('click', async () => {
      const raw = root.querySelector('#set-pin-inp').value.trim();
      if (!raw || raw.length < 4) { FF.Utils.showToast('PIN must be at least 4 digits.'); return; }
      const hashed = await hashSecret(raw);
      FF.Storage.updateState((s) => {
        s.settings.appLockEnabled = true;
        s.settings.appLockHash = hashed;
        s.settings.userManuallyEnabledLock = true;
      });
      FF.Utils.showToast('App Lock enabled.');
      render();
    });

    root.querySelector('#set-disable-pin')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.settings.appLockEnabled = false;
        s.settings.appLockHash = '';
        s.settings.userManuallyEnabledLock = false;
      });
      FF.Utils.showToast('App Lock disabled.');
      render();
    });

    root.querySelector('#set-save-profile')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.profile.name = root.querySelector('#set-name').value.trim() || 'Friend';
        s.profile.primaryFocus = root.querySelector('#set-focus').value.trim();
      });
      FF.Utils.showToast('Profile saved.');
      FF.App.renderHeader();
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
    COLOR_PALETTES,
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
    applyAccessibilityClasses,
    hashSecret,
    render
  };
})();
