(function () {
  const FF = (window.FF = window.FF || {});
  let activeSubPage = null;

  const ALL_TABS = [
    { id: 'home', label: 'Home', icon: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>' },
    { id: 'timetable', label: 'Timetable', icon: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line></svg>' },
    { id: 'study', label: 'Study', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' },
    { id: 'fitness', label: 'Fitness', icon: '<svg viewBox="0 0 24 24"><path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4M6 12h12"></path></svg>' },
    { id: 'habits', label: 'Habits', icon: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>' },
    { id: 'styleStudio', label: 'StyleStudio', icon: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"></path></svg>' },
    { id: 'analytics', label: 'Analytics', icon: '<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>' },
    { id: 'settings', label: 'Settings', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>' }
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

    document.querySelectorAll('.more-sheet-grid button, .more-sheet-grid .nav-item-btn').forEach(btn => {
      btn.style.color = pal.primary;
      const svg = btn.querySelector('svg');
      if (svg) svg.style.stroke = pal.primary;
    });

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pal.cream);
  }

  function renderMainMenu(root, st) {
    const pal = COLOR_PALETTES.find((p) => p.id === (st.settings.palettePreset || 'obsidian-champagne')) || COLOR_PALETTES[0];
    const isNative = FF.Native?.isNativeAndroid();
    const navCount = (st.navigation?.mobileShortcuts || []).length;

    const chevronSvg = '<svg viewBox="0 0 24 24" width="18" height="18"><polyline points="9 18 15 12 9 6"></polyline></svg>';

    const row = (id, iconSvg, title, sub) => `
      <button type="button" class="settings-row-btn" data-open-sub="${id}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${iconSvg}</span>
          <span>
            <div class="settings-row-title">${FF.Utils.escapeHtml(title)}</div>
            <div class="settings-row-sub">${FF.Utils.escapeHtml(sub)}</div>
          </span>
        </span>
        <span class="settings-chevron">${chevronSvg}</span>
      </button>
    `;

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Settings &amp; Preferences</h2>
      </div>

      <div class="stack-md">
        <div class="glass-card settings-group-card">
          ${row('profile', ALL_TABS[0].icon, 'Profile & Workspace', `${st.profile.name} • ${st.profile.primaryFocus}`)}
        </div>

        <div class="glass-card settings-group-card">
          ${row('nav_dock', ALL_TABS[7].icon, 'Bottom Navigation & Dock', `${navCount} Tabs Active in Dock`)}
          ${row('palettes', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a10 10 0 0 1 10 10c0 3-2 5-5 5h-1a2 2 0 0 0-2 2c0 1.1-.9 2-2 2a10 10 0 0 1-10-10"></path></svg>', 'Color Palettes & Shades', `${pal.name}`)}
        </div>

        <div class="glass-card settings-group-card">
          ${row('notifications', '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>', 'Notifications & Alerts', st.settings.notificationsMaster ? 'Active' : 'Muted')}
          ${row('applock', '<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>', 'App Lock & Security', st.settings.appLockEnabled ? 'Protected with PIN' : 'Unlocked')}
          ${row('permissions', '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>', 'Shield & Android Permissions', isNative ? 'Accessibility, Overlay & Usage' : 'Web Preview')}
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
            <span class="tiny-note">Instant system-wide color sync</span>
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
            <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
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
    openSubPage,
    closeSubPage,
    applyPalettePreset,
    render
  };
})();
