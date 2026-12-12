(function () {
  const FF = (window.FF = window.FF || {});
  let activeSubPage = null;
  let searchQuery = '';
  let showTechDiagnostics = false;
  let cloudBackupsCache = null;

  const COLOR_PALETTES = [
    { id: 'pearl-glass', mode: 'light', name: '1. Pearl Glass', cream: '#F3EDE2', beige: '#E5D8C5', sage: '#B7C5AA', olive: '#8E9B80', taupe: '#76685A', gold: '#C5A46D', ink: '#352E28', inkSoft: '#64584C' },
    { id: 'matcha-cream', mode: 'light', name: '2. Matcha Cream', cream: '#F4F5EC', beige: '#E4E8D5', sage: '#C4D3B0', olive: '#7E9A68', taupe: '#5C6B4E', gold: '#8DA65E', ink: '#2F3329', inkSoft: '#545B49' },
    { id: 'rose-quartz', mode: 'light', name: '3. Rose Quartz Silk', cream: '#FBF1F1', beige: '#F0DDE0', sage: '#E8C5C8', olive: '#B5838D', taupe: '#7A5C61', gold: '#C4838A', ink: '#3B282C', inkSoft: '#6B4F55' },
    { id: 'sea-glass', mode: 'light', name: '4. Coastal Sea Glass', cream: '#EEF5F4', beige: '#DCE9E6', sage: '#B8D4CE', olive: '#5B8A87', taupe: '#5A706F', gold: '#689A94', ink: '#253738', inkSoft: '#4B6364' },
    { id: 'lavender-mist', mode: 'light', name: '5. Lavender Mist', cream: '#F4F1F8', beige: '#E5DEF0', sage: '#C7BBE0', olive: '#8C7BA8', taupe: '#6A6178', gold: '#957BB8', ink: '#2D2638', inkSoft: '#5A506B' },
    { id: 'terracotta-linen', mode: 'light', name: '6. Terracotta Linen', cream: '#F7EDE4', beige: '#EBD7C7', sage: '#E4B69F', olive: '#B27C66', taupe: '#7B5D4F', gold: '#C27457', ink: '#3B2A22', inkSoft: '#6B4E40' },
    { id: 'nordic-glacier', mode: 'light', name: '7. Nordic Glacier', cream: '#F0F5F9', beige: '#DCE7F0', sage: '#BDD1E2', olive: '#6B92B3', taupe: '#5D6E7E', gold: '#6B92B3', ink: '#222E3A', inkSoft: '#495A6B' },
    { id: 'honeyed-amber', mode: 'light', name: '8. Honeyed Amber', cream: '#FAF3E3', beige: '#F0E1C2', sage: '#E8CFA1', olive: '#A8824B', taupe: '#7C6041', gold: '#C48434', ink: '#3A2C1B', inkSoft: '#665035' },
    { id: 'eucalyptus-stone', mode: 'light', name: '9. Eucalyptus & Stone', cream: '#F1F2EE', beige: '#E1E4DD', sage: '#C2CBC4', olive: '#6B8E7E', taupe: '#666666', gold: '#6B8E7E', ink: '#2A2E2B', inkSoft: '#515753' },
    { id: 'cherry-tea', mode: 'light', name: '10. Cherry Blossom Tea', cream: '#FAF2F4', beige: '#F0DCE1', sage: '#ECC5CD', olive: '#AE7683', taupe: '#7A5C60', gold: '#C97E8D', ink: '#382529', inkSoft: '#66484E' },
    { id: 'obsidian-champagne', mode: 'dark', name: '11. Obsidian & Champagne', cream: '#141311', beige: '#201D1A', sage: '#6B7561', olive: '#8E9B80', taupe: '#B8AA99', gold: '#C5A46D', ink: '#F5EFE6', inkSoft: '#CFC5B8' },
    { id: 'midnight-espresso', mode: 'dark', name: '12. Midnight Espresso', cream: '#181310', beige: '#261E19', sage: '#8C735B', olive: '#A68466', taupe: '#C4B09D', gold: '#D19B62', ink: '#F6EDE4', inkSoft: '#D1C0B3' },
    { id: 'emerald-velvet', mode: 'dark', name: '13. Emerald Velvet', cream: '#0F1915', beige: '#192922', sage: '#527866', olive: '#6FA189', taupe: '#A6C2B6', gold: '#B8A26A', ink: '#EDF5F1', inkSoft: '#BDD1C7' },
    { id: 'sapphire-dusk', mode: 'dark', name: '14. Sapphire Dusk', cream: '#101520', beige: '#1B2436', sage: '#5D7499', olive: '#7693BF', taupe: '#A9B9D1', gold: '#8BA8D9', ink: '#EEF2FA', inkSoft: '#C0CCE0' },
    { id: 'plum-noir', mode: 'dark', name: '15. Plum Noir', cream: '#191218', beige: '#281C26', sage: '#8A637D', olive: '#A87B98', taupe: '#C7B0BF', gold: '#C98FA8', ink: '#F7EEF4', inkSoft: '#D1BDC9' },
    { id: 'matcha-charcoal', mode: 'dark', name: '16. Matcha Charcoal', cream: '#141712', beige: '#20261D', sage: '#6D825D', olive: '#8CA876', taupe: '#B2BFA8', gold: '#A6BE78', ink: '#F0F4EC', inkSoft: '#C2CDB9' },
    { id: 'nordic-slate', mode: 'dark', name: '17. Nordic Slate', cream: '#12161B', beige: '#1D242C', sage: '#647C8F', olive: '#7E9DB5', taupe: '#ACBCCA', gold: '#89ADC9', ink: '#EEF3F7', inkSoft: '#BECAD5' },
    { id: 'terracotta-night', mode: 'dark', name: '18. Terracotta Night', cream: '#1A1311', beige: '#291E1A', sage: '#9C6A58', olive: '#BF826C', taupe: '#CCB0A5', gold: '#D48B6A', ink: '#F7EDE9', inkSoft: '#D1BEB7' },
    { id: 'amethyst-mist', mode: 'dark', name: '19. Amethyst Mist', cream: '#15121D', beige: '#221D30', sage: '#7A6B99', olive: '#9A89BF', taupe: '#BFB6D4', gold: '#B09CE0', ink: '#F2EFF9', inkSoft: '#C9C1DC' },
    { id: 'oceanic-abyss', mode: 'dark', name: '20. Oceanic Abyss', cream: '#0E1719', beige: '#17262A', sage: '#4F8085', olive: '#67A1A6', taupe: '#A4C0C2', gold: '#73B3B0', ink: '#ECF5F5', inkSoft: '#B9D0D1' }
  ];

  const GLASS_STYLES = [
    { id: 'crystal', name: 'Crystal Clear', desc: 'Extra transparent so textures shine through' },
    { id: 'frosted', name: 'Frosted Pearl', desc: 'Balanced frosted glass blur' },
    { id: 'velvet', name: 'Velvet Matte', desc: 'Deep rich opacity with soft solid finish' }
  ];

  const CORNER_STYLES = [
    { id: 'pill', name: 'Soft Pill', desc: 'Extra rounded organic curves' },
    { id: 'editorial', name: 'Editorial Rounded', desc: 'Balanced classic curves' },
    { id: 'studio', name: 'Crisp Studio', desc: 'Minimal architectural corners' }
  ];

  const FONT_PRESETS = {
    editorial: { name: 'Editorial Pearl', sample: 'Calm structure for your day', serif: "'Cormorant Garamond', Georgia, serif", sans: "'Plus Jakarta Sans', -apple-system, sans-serif" },
    minimal: { name: 'Modern Minimal', sample: 'Crisp geometric clarity', serif: "'Outfit', -apple-system, sans-serif", sans: "'Outfit', -apple-system, sans-serif" },
    literary: { name: 'Warm Literary', sample: 'Soft bookish elegance', serif: "'Playfair Display', Georgia, serif", sans: "'Lora', Georgia, serif" },
    soft: { name: 'Soft Rounded', sample: 'Gentle & airy rhythm', serif: "'Quicksand', ui-rounded, sans-serif", sans: "'Quicksand', ui-rounded, sans-serif" },
    studio: { name: 'Crisp Studio', sample: 'Architectural precision', serif: "'Space Grotesk', sans-serif", sans: "'DM Sans', sans-serif" },
    mono: { name: 'Monospace Focus', sample: 'Structured study discipline', serif: "'JetBrains Mono', monospace", sans: "'Plus Jakarta Sans', sans-serif" }
  };

  const BACKDROP_PRESETS = [
    { id: 'pearl-silk', name: 'Pearl Silk', desc: 'Luminous smooth silk', preview: 'linear-gradient(135deg, #F7F2E9, #E5D8C5, #D5DFC8)' },
    { id: 'washi-paper', name: 'Washi Paper', desc: 'Tactile rice-paper grain', preview: 'radial-gradient(circle at 25% 25%, #EBD9BF, #F5EFE4 65%)' },
    { id: 'linen-weave', name: 'Pressed Linen', desc: 'Woven textile weave', preview: 'repeating-linear-gradient(0deg, #EFE6D6, #EFE6D6 6px, #E7DAC6 7px)' },
    { id: 'travertine-stone', name: 'Sunlit Travertine', desc: 'Mineral stone grain', preview: 'linear-gradient(125deg, #F6EFE2, #E4D6C1)' },
    { id: 'sage-abstract', name: 'Sage Mist Abstract', desc: 'Soft organic pebbles', preview: 'radial-gradient(circle at 70% 30%, #B7C5AA, #EEF3E8)' },
    { id: 'botanical-parchment', name: 'Botanical Parchment', desc: 'Soft leaf silhouettes', preview: 'linear-gradient(150deg, #F6EFE2, #D5DFCA)' },
    { id: 'blush-ribbons', name: 'Silk Ribbons', desc: 'Flowing abstract waves', preview: 'linear-gradient(145deg, #FAF1EC, #E9C7BE)' },
    { id: 'lavender-fog', name: 'Glass Bokeh Fog', desc: 'Dreamy light spheres', preview: 'radial-gradient(circle at 30% 30%, #D9D0E6, #F4F0F7)' },
    { id: 'seafoam-rings', name: 'Water Ripples', desc: 'Translucent concentric arcs', preview: 'linear-gradient(150deg, #EEF5F2, #C4DBD2)' },
    { id: 'terracotta-horizon', name: 'Horizon Arches', desc: 'Layered desert arches', preview: 'linear-gradient(170deg, #FBF1EA, #E4B89E)' },
    { id: 'champagne-prism', name: 'Champagne Prism', desc: 'Refracted light beams', preview: 'linear-gradient(115deg, #FFFDF9, #E7D5B4, #DDE5D3)' },
    { id: 'custom', name: 'Custom Photo', desc: 'Your uploaded wallpaper', preview: 'linear-gradient(135deg, #E5D8C5, #C5A46D)' }
  ];

  const SIGNATURE_ANIMATIONS = [
    { id: 'all', name: 'All 5 Signature Effects', desc: 'Light sweep + silk waves + 3D tilt + pearl motes + iris reveal' },
    { id: 'specular', name: '1. Specular Light-Sweep', desc: 'Champagne-gold touch glow across glass cards' },
    { id: 'silk-wave', name: '2. Flowing Wave-Silk', desc: 'Undulating silk waves echoing your FocusFlow logo' },
    { id: 'tilt-3d', name: '3. 3D Spatial Glass Tilt', desc: 'Subtle card tilt on touch & hover' },
    { id: 'motes', name: '4. Interactive Pearl Motes', desc: 'Floating warm gold bokeh particles' },
    { id: 'iris', name: '5. Liquid Nav + Iris Reveal', desc: 'Springy nav pills & tab bloom' },
    { id: 'none', name: 'Calm / Off', desc: 'Clean still interface with zero signature motion' }
  ];

  const SEARCH_CATALOG = [
    { id: 's_name', section: 'profile', category: 'Personal', title: 'Profile Name & Coaching Note', keywords: 'name greeting profile coaching wizard' },
    { id: 's_palette', section: 'palettes', category: 'Appearance', title: 'Colour Palettes (10 Light + 10 Dark)', keywords: 'color colour palette light dark theme night mode' },
    { id: 's_glass', section: 'glass', category: 'Appearance', title: 'Glass Material & Corner Style', keywords: 'glass crystal frosted velvet corners pill rounded' },
    { id: 's_backdrop', section: 'backdrops', category: 'Appearance', title: 'Backdrops, Textures & Wallpaper', keywords: 'backdrop background wallpaper texture paper linen stone photo' },
    { id: 's_font', section: 'fonts', category: 'Appearance', title: 'Fonts & Typography', keywords: 'font typography style serif sans minimal' },
    { id: 's_fx', section: 'animations', category: 'Appearance', title: 'Signature Visual Animations', keywords: 'animation wave specular motes 3d tilt iris motion' },
    { id: 's_layout', section: 'layout', category: 'Appearance', title: 'Home Layout, Navigation, Haptics & Accessibility', keywords: 'home layout navigation shortcuts haptics reduced motion contrast large text' },
    { id: 's_notif', section: 'notifications', category: 'Focus & Privacy', title: 'Notifications & Reminders', keywords: 'alerts reminders notifications browser permission missed task' },
    { id: 's_lock', section: 'applock', category: 'Focus & Privacy', title: 'App Lock, Biometrics & Privacy Screen', keywords: 'lock screen pin password biometric fingerprint recent apps privacy' },
    { id: 's_perm', section: 'permissions', category: 'Focus & Privacy', title: 'Android Permissions (Shield, Usage, Overlay, Spotify)', keywords: 'permissions android accessibility usage overlay notification listener' },
    { id: 's_sync', section: 'sync', category: 'Data & System', title: 'Firebase Cloud Sync & Google Link', keywords: 'firebase sync cloud google link conflict' },
    { id: 's_backup', section: 'backups', category: 'Data & System', title: 'Cloud & Local Backups', keywords: 'backup checkpoint restore snapshot' },
    { id: 's_export', section: 'export', category: 'Data & System', title: 'JSON Export, Import & Reset', keywords: 'export import json delete wipe deactivate reset' },
    { id: 's_diag', section: 'diagnostics', category: 'Data & System', title: 'Diagnostics & Updates', keywords: 'error diagnostic integrity service worker version update' }
  ];

  function hexToRgbStr(hex) {
    let c = (hex || '#C5A46D').replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const r = parseInt(c.slice(0, 2), 16) || 197;
    const g = parseInt(c.slice(2, 4), 16) || 164;
    const b = parseInt(c.slice(4, 6), 16) || 109;
    return `${r}, ${g}, ${b}`;
  }

  function applyPalettePreset() {
    const st = FF.Storage.getState();
    const id = st.settings.palettePreset || 'pearl-glass';
    const pal = COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0];
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--cream', pal.cream);
    rootStyle.setProperty('--beige', pal.beige);
    rootStyle.setProperty('--sage', pal.sage);
    rootStyle.setProperty('--olive', pal.olive);
    rootStyle.setProperty('--taupe', pal.taupe);
    rootStyle.setProperty('--gold', pal.gold);
    rootStyle.setProperty('--ink', pal.ink);
    rootStyle.setProperty('--ink-soft', pal.inkSoft);
    rootStyle.setProperty('--ink-muted', pal.taupe);
    rootStyle.setProperty('--cream-rgb', hexToRgbStr(pal.cream));
    rootStyle.setProperty('--beige-rgb', hexToRgbStr(pal.beige));
    rootStyle.setProperty('--gold-rgb', hexToRgbStr(pal.gold));
    rootStyle.setProperty('--olive-rgb', hexToRgbStr(pal.olive));
    rootStyle.setProperty('--taupe-rgb', hexToRgbStr(pal.taupe));
    const isDark = pal.mode === 'dark';
    document.body.classList.toggle('theme-dark', isDark);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', pal.cream);
    if (FF.Native?.isNativeAndroid()) {
      FF.Native.setStatusBarTheme(pal.cream, isDark);
    }
  }

  function applyGlassAndCornerStyle() {
    const st = FF.Storage.getState();
    const g = st.settings.glassStyle || 'frosted';
    const c = st.settings.cornerStyle || 'editorial';
    document.body.classList.toggle('glass-crystal', g === 'crystal');
    document.body.classList.toggle('glass-velvet', g === 'velvet');
    document.body.classList.toggle('corners-pill', c === 'pill');
    document.body.classList.toggle('corners-studio', c === 'studio');
  }

  async function hashSecret(secret) {
    if (window.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ff_salt_${secret}`));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return `fallback_${btoa(unescape(encodeURIComponent(secret)))}`;
  }

  function parseFirebaseConfigInput(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;
    try {
      const direct = JSON.parse(text);
      if (direct && direct.apiKey && direct.projectId) return direct;
    } catch (_) {}
    const extract = (key) => {
      const m = text.match(new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`));
      return m ? m[1].trim() : '';
    };
    const cfg = {
      apiKey: extract('apiKey'), authDomain: extract('authDomain'), projectId: extract('projectId'),
      storageBucket: extract('storageBucket'), messagingSenderId: extract('messagingSenderId'), appId: extract('appId')
    };
    return cfg.apiKey && cfg.projectId ? cfg : null;
  }

  function applyFontPreset() {
    const st = FF.Storage.getState();
    const key = st.settings.fontPreset || 'editorial';
    const preset = FONT_PRESETS[key] || FONT_PRESETS.editorial;
    document.documentElement.style.setProperty('--font-serif', preset.serif);
    document.documentElement.style.setProperty('--font-sans', preset.sans);
  }

  async function applyBackdropPreset() {
    const st = FF.Storage.getState();
    const bp = st.settings.backdropPreset || 'pearl-silk';
    document.body.setAttribute('data-backdrop', bp);
    if (bp === 'custom') {
      const customUrl = await FF.Storage.getMedia('custom_backdrop');
      if (customUrl) document.documentElement.style.setProperty('--custom-backdrop-url', `url("${customUrl}")`);
      else document.body.setAttribute('data-backdrop', 'pearl-silk');
    } else {
      document.documentElement.style.setProperty('--custom-backdrop-url', 'none');
    }
  }

  function applyAnimationClasses() {
    const st = FF.Storage.getState();
    const disabled = Boolean(st.settings.reducedMotion || !st.settings.animationsEnabled);
    const fx = disabled ? 'none' : (st.settings.signatureAnimation || 'all');
    document.body.classList.toggle('reduced-motion', disabled);
    document.body.classList.toggle('anim-ambient', !disabled && fx !== 'none');
    document.body.classList.toggle('fx-specular', !disabled && (fx === 'all' || fx === 'specular'));
    document.body.classList.toggle('fx-tilt', !disabled && (fx === 'all' || fx === 'tilt-3d'));
    document.body.classList.toggle('fx-iris', !disabled && (fx === 'all' || fx === 'iris'));
    FF.App?.syncAmbientCanvas?.();
  }

  function applyAccessibilityClasses() {
    const st = FF.Storage.getState();
    document.body.classList.toggle('high-contrast', Boolean(st.settings.highContrast));
    document.body.classList.toggle('font-large', Boolean(st.settings.largeFont));
    applyPalettePreset();
    applyGlassAndCornerStyle();
    applyFontPreset();
    applyBackdropPreset();
    applyAnimationClasses();
  }

  function resizeBackdropImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openSubPage(pageId) {
    activeSubPage = pageId || null;
    if (FF.Navigation?.getCurrentView() === 'settings') render();
  }

  function closeSubPage() {
    activeSubPage = null;
    if (FF.Navigation?.getCurrentView() === 'settings') render();
  }

  function isSubPageOpen() {
    return Boolean(activeSubPage);
  }

  function renderPaletteCards(list, currentPalette) {
    return list.map((pal) => `
      <button type="button" class="palette-swatch-card ${currentPalette === pal.id ? 'active' : ''}" data-palette-key="${pal.id}">
        <div class="palette-dots">
          <span class="palette-dot" style="background:${pal.cream};"></span>
          <span class="palette-dot" style="background:${pal.beige};"></span>
          <span class="palette-dot" style="background:${pal.olive};"></span>
          <span class="palette-dot" style="background:${pal.gold};"></span>
          <span class="palette-dot" style="background:${pal.ink};"></span>
        </div>
        <strong style="font-size:0.84rem;">${FF.Utils.escapeHtml(pal.name)}</strong>
      </button>
    `).join('');
  }

  async function hydrateNativePermissionsSlot(slot) {
    if (!slot) return;
    if (!FF.Native?.isNativeAndroid()) {
      slot.innerHTML = `<div class="glass-card card-pad"><p class="muted-text">Running in web browser. Native Android permissions activate inside your installed Android APK.</p></div>`;
      return;
    }
    const p = await FF.Native.getPermissionStatuses();
    slot.innerHTML = `
      <div class="glass-card card-pad stack-sm">
        <div class="glass-subcard flex-between">
          <div><strong>Instant Focus Shield (Accessibility)</strong><div class="tiny-note">${p.accessibility ? 'Active (<50ms App & YouTube block)' : 'Required for instant App & YouTube blocking'}</div></div>
          <button type="button" class="btn ${p.accessibility ? 'btn-ghost' : 'btn-primary'} btn-sm" id="perm-acc-btn">${p.accessibility ? 'Settings' : 'Enable'}</button>
        </div>
        <div class="glass-subcard flex-between">
          <div><strong>Display Over Other Apps (Overlay)</strong><div class="tiny-note">${p.overlay ? 'Granted' : 'Draws shield screen over blocked apps'}</div></div>
          <button type="button" class="btn ${p.overlay ? 'btn-ghost' : 'btn-primary'} btn-sm" id="perm-overlay-btn">${p.overlay ? 'Settings' : 'Grant'}</button>
        </div>
        <div class="glass-subcard flex-between">
          <div><strong>Usage Access (Screen Time)</strong><div class="tiny-note">${p.usageStats ? 'Granted' : 'Needed for daily device app usage'}</div></div>
          <button type="button" class="btn ${p.usageStats ? 'btn-ghost' : 'btn-primary'} btn-sm" id="perm-usage-btn">${p.usageStats ? 'Settings' : 'Grant'}</button>
        </div>
        <div class="glass-subcard flex-between">
          <div><strong>Notification Access (StandBy Spotify)</strong><div class="tiny-note">${p.notificationListener ? 'Granted' : 'Shows live track title & artist in StandBy'}</div></div>
          <button type="button" class="btn ${p.notificationListener ? 'btn-ghost' : 'btn-primary'} btn-sm" id="perm-nl-btn">${p.notificationListener ? 'Settings' : 'Grant'}</button>
        </div>
        <div class="glass-subcard flex-between">
          <div><strong>Android Notifications</strong><div class="tiny-note">${p.notifications ? 'Allowed' : 'Permission needed'}</div></div>
          <button type="button" class="btn ${p.notifications ? 'btn-ghost' : 'btn-primary'} btn-sm" id="perm-notif-btn">${p.notifications ? 'Allowed' : 'Allow'}</button>
        </div>
      </div>
    `;
    slot.querySelector('#perm-acc-btn')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
    slot.querySelector('#perm-overlay-btn')?.addEventListener('click', () => FF.Native.openOverlaySettings());
    slot.querySelector('#perm-usage-btn')?.addEventListener('click', () => FF.Native.openUsageStatsSettings());
    slot.querySelector('#perm-nl-btn')?.addEventListener('click', () => FF.Native.openNotificationListenerSettings());
    slot.querySelector('#perm-notif-btn')?.addEventListener('click', () => FF.Native.requestNotificationPermission().then(() => hydrateNativePermissionsSlot(slot)));
  }

  function renderMainMenu(root, st) {
    const pal = COLOR_PALETTES.find((p) => p.id === (st.settings.palettePreset || 'pearl-glass')) || COLOR_PALETTES[0];
    const font = FONT_PRESETS[st.settings.fontPreset || 'editorial'] || FONT_PRESETS.editorial;
    const bp = BACKDROP_PRESETS.find((b) => b.id === (st.settings.backdropPreset || 'pearl-silk')) || BACKDROP_PRESETS[0];
    const fx = SIGNATURE_ANIMATIONS.find((f) => f.id === (st.settings.signatureAnimation || 'all')) || SIGNATURE_ANIMATIONS[0];
    const backups = FF.Storage.getBackups();
    const sm = st.syncMetadata || {};
    const isNative = FF.Native?.isNativeAndroid();

    const row = (id, icon, title, sub) => `
      <button type="button" class="settings-row-btn" data-open-sub="${id}">
        <span class="settings-row-left">
          <span class="settings-icon-badge">${icon}</span>
          <span>
            <div class="settings-row-title">${FF.Utils.escapeHtml(title)}</div>
            <div class="settings-row-sub">${FF.Utils.escapeHtml(sub)}</div>
          </span>
        </span>
        <span class="settings-chevron">&#8250;</span>
      </button>
    `;

    const matches = searchQuery.trim()
      ? SEARCH_CATALOG.filter((item) => {
          const hay = `${item.title} ${item.category} ${item.keywords}`.toLowerCase();
          return searchQuery.trim().toLowerCase().split(/\s+/).some((tok) => hay.includes(tok));
        })
      : [];

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Settings</h2>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.85rem;">
        <input type="text" id="settings-search-inp" class="input-field" placeholder="Search settings..." value="${FF.Utils.escapeHtml(searchQuery)}">
        ${matches.length > 0 ? `
          <div class="stack-sm">
            ${matches.map((m) => `
              <button type="button" class="glass-subcard flex-between" style="cursor:pointer;text-align:left;" data-open-sub="${m.section}">
                <span><strong>${FF.Utils.escapeHtml(m.title)}</strong> <span class="tiny-note">(${FF.Utils.escapeHtml(m.category)})</span></span>
                <span>&rsaquo;</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="stack-md">
        <div class="glass-card settings-group-card">
          ${row('profile', FF.Icons.home, 'Profile & Setup', `${st.profile.name} • ${st.profile.primaryFocus}`)}
        </div>

        <div class="glass-card settings-group-card">
          ${row('palettes', FF.Icons.palette, 'Colour Palettes', pal.name)}
          ${row('glass', FF.Icons.sparkle, 'Glass & Corners', `${st.settings.glassStyle || 'frosted'} • ${st.settings.cornerStyle || 'editorial'}`)}
          ${row('backdrops', FF.Icons.backdrop, 'Backdrops & Wallpaper', bp.name)}
          ${row('fonts', FF.Icons.font, 'Fonts & Typography', font.name)}
          ${row('animations', FF.Icons.sparkle, 'Signature Animations', fx.name)}
          ${row('layout', FF.Icons.settings, 'Home, Navigation & Accessibility', `${st.homeLayout.mode === 'automatic' ? 'Auto' : 'Manual'} Layout`)}
        </div>

        <div class="glass-card settings-group-card">
          ${row('notifications', FF.Icons.bell, 'Notifications', st.settings.notificationsMaster ? 'Enabled' : 'Muted')}
          ${row('applock', FF.Icons.lock, 'App Lock & Privacy', st.settings.appLockEnabled ? 'PIN Protected' : 'Unlocked')}
          ${row('permissions', FF.Icons.shield, 'Android Permissions', isNative ? 'Shield, Usage, Overlay & Spotify' : 'Web Preview Mode')}
        </div>

        <div class="glass-card settings-group-card">
          ${row('sync', FF.Icons.cloud, 'Firebase Cloud Sync', sm.status || 'not_configured')}
          ${row('backups', FF.Icons.cloud, 'Cloud & Local Backups', `${backups.length} local snapshot(s)`)}
          ${row('export', FF.Icons.trash, 'Export, Import & Reset', 'JSON Backup + Media')}
          ${row('diagnostics', FF.Icons.info, 'Diagnostics & Updates', `Version ${st.appVersion || '3.1.0'}`)}
        </div>
      </div>
    `;

    const sInp = root.querySelector('#settings-search-inp');
    sInp?.addEventListener('input', () => {
      searchQuery = sInp.value;
      render();
      const next = root.querySelector('#settings-search-inp');
      if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
    });

    root.querySelectorAll('[data-open-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        FF.Utils.haptic?.(6);
        searchQuery = '';
        openSubPage(btn.dataset.openSub);
      });
    });
  }

  function renderSubPage(root, st) {
    const isNative = FF.Native?.isNativeAndroid();
    const backups = FF.Storage.getBackups();
    const sm = st.syncMetadata || {};
    const hasFbCfg = Boolean(FF.Sync?.getFirebaseConfig());
    const currentPalette = st.settings.palettePreset || 'pearl-glass';
    const currentGlass = st.settings.glassStyle || 'frosted';
    const currentCorners = st.settings.cornerStyle || 'editorial';
    const currentFont = st.settings.fontPreset || 'editorial';
    const currentBackdrop = st.settings.backdropPreset || 'pearl-silk';
    const currentFx = st.settings.signatureAnimation || 'all';

    const titles = {
      profile: 'Profile & Setup', palettes: 'Colour Palettes', glass: 'Glass & Corners',
      backdrops: 'Backdrops & Wallpaper', fonts: 'Fonts & Typography', animations: 'Signature Animations',
      layout: 'Home, Navigation & Accessibility', notifications: 'Notifications', applock: 'App Lock & Privacy',
      permissions: 'Android Permissions', sync: 'Firebase Cloud Sync', backups: 'Cloud & Local Backups',
      export: 'Export, Import & Reset', diagnostics: 'Diagnostics & Updates'
    };

    let bodyHtml = '';
    if (activeSubPage === 'profile') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="set-name">Your Name</label><input id="set-name" class="input-field" value="${FF.Utils.escapeHtml(st.profile.name)}"></div>
            <div class="form-group"><label class="form-label" for="set-focus">Primary Focus</label><input id="set-focus" class="input-field" value="${FF.Utils.escapeHtml(st.profile.primaryFocus)}"></div>
          </div>
          <div class="form-group"><label class="form-label" for="set-coach-note">Coaching Schedule Note</label><input id="set-coach-note" class="input-field" value="${FF.Utils.escapeHtml(st.profile.coachingScheduleNote || '')}"></div>
          <div class="flex-center">
            <button type="button" class="btn btn-primary" id="set-save-profile">Save Profile</button>
            <button type="button" class="btn btn-ghost" id="set-replay-wizard">Run Setup Wizard</button>
          </div>
        </div>
      `;
    } else if (activeSubPage === 'palettes') {
      const lightPalettes = COLOR_PALETTES.filter((p) => p.mode === 'light');
      const darkPalettes = COLOR_PALETTES.filter((p) => p.mode === 'dark');
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong>10 Light Palettes</strong>
          <div class="palette-grid">${renderPaletteCards(lightPalettes, currentPalette)}</div>
          <strong style="margin-top:0.3rem;">10 Dark Palettes</strong>
          <div class="palette-grid">${renderPaletteCards(darkPalettes, currentPalette)}</div>
        </div>
      `;
    } else if (activeSubPage === 'glass') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <strong>Glass Transparency</strong>
          <div class="grid-3">
            ${GLASS_STYLES.map((gs) => `
              <button type="button" class="font-option-card ${currentGlass === gs.id ? 'active' : ''}" data-glass-key="${gs.id}">
                <strong>${FF.Utils.escapeHtml(gs.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(gs.desc)}</div>
              </button>
            `).join('')}
          </div>
          <strong>Corner Shape</strong>
          <div class="grid-3">
            ${CORNER_STYLES.map((cs) => `
              <button type="button" class="font-option-card ${currentCorners === cs.id ? 'active' : ''}" data-corner-key="${cs.id}">
                <strong>${FF.Utils.escapeHtml(cs.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(cs.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'backdrops') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="flex-between">
            <strong>Choose Texture or Upload Photo</strong>
            <label class="btn btn-sage btn-sm" style="cursor:pointer;">+ Upload Wallpaper<input type="file" id="set-custom-backdrop-inp" accept="image/*" class="hidden"></label>
          </div>
          <div class="backdrop-grid">
            ${BACKDROP_PRESETS.map((bp) => `
              <button type="button" class="backdrop-swatch-card ${currentBackdrop === bp.id ? 'active' : ''}" data-backdrop-key="${bp.id}">
                <div class="backdrop-preview-box" style="background:${bp.preview};"></div>
                <strong style="font-size:0.86rem;">${FF.Utils.escapeHtml(bp.name)}</strong>
                <div class="tiny-note" style="margin-top:0.1rem;">${FF.Utils.escapeHtml(bp.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'fonts') {
      bodyHtml = `
        <div class="glass-card card-pad grid-2">
          ${Object.entries(FONT_PRESETS).map(([k, fp]) => `
            <button type="button" class="font-option-card ${currentFont === k ? 'active' : ''}" data-font-key="${k}">
              <div style="font-family:${fp.serif};font-size:1.2rem;font-weight:700;">${FF.Utils.escapeHtml(fp.name)}</div>
              <div class="tiny-note" style="font-family:${fp.sans};">${FF.Utils.escapeHtml(fp.sample)}</div>
            </button>
          `).join('')}
        </div>
      `;
    } else if (activeSubPage === 'animations') {
      bodyHtml = `
        <div class="glass-card card-pad grid-2">
          ${SIGNATURE_ANIMATIONS.map((fx) => `
            <button type="button" class="font-option-card ${currentFx === fx.id ? 'active' : ''}" data-fx-key="${fx.id}">
              <strong>${FF.Utils.escapeHtml(fx.name)}</strong>
              <div class="tiny-note">${FF.Utils.escapeHtml(fx.desc)}</div>
            </button>
          `).join('')}
        </div>
      `;
    } else if (activeSubPage === 'layout') {
      const dashIds = Object.keys(FF.Navigation.DASHBOARDS);
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="form-group">
            <label class="form-label" for="set-home-mode">Home Layout Mode</label>
            <select id="set-home-mode" class="input-field">
              <option value="manual" ${st.homeLayout.mode === 'manual' ? 'selected' : ''}>Manual Arrangement</option>
              <option value="automatic" ${st.homeLayout.mode === 'automatic' ? 'selected' : ''}>Automatic Suggestions</option>
            </select>
          </div>
          <label class="switch-row"><span>Tactile Micro-Haptics</span><span class="switch"><input type="checkbox" id="set-haptics" ${st.settings.hapticsEnabled !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <label class="switch-row"><span>Enable Subtle Animations</span><span class="switch"><input type="checkbox" id="set-anim" ${st.settings.animationsEnabled ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <label class="switch-row"><span>Reduced Motion Mode</span><span class="switch"><input type="checkbox" id="set-red-motion" ${st.settings.reducedMotion ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <label class="switch-row"><span>High Contrast Mode</span><span class="switch"><input type="checkbox" id="set-contrast" ${st.settings.highContrast ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <label class="switch-row"><span>Larger Text Size</span><span class="switch"><input type="checkbox" id="set-large-font" ${st.settings.largeFont ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.14);">
          <strong>Mobile Bottom Nav Shortcuts (4 Slots)</strong>
          <div class="chip-group">
            ${dashIds.map((id) => `
              <button type="button" class="chip-btn ${(st.navigation.mobileShortcuts || []).includes(id) ? 'active' : ''}" data-nav-shortcut="${id}">
                ${FF.Utils.escapeHtml(FF.Navigation.DASHBOARDS[id].label)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'notifications') {
      const dn = st.settings.dashboardNotifications || {};
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <label class="switch-row"><span>Master Notification Switch</span><span class="switch"><input type="checkbox" id="set-notif-master" ${st.settings.notificationsMaster ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <div class="flex-between" style="padding:0.4rem 0;">
            <span>${isNative ? 'Android Notification Permission' : `Browser Permission (${'Notification' in window ? Notification.permission : 'unsupported'})`}</span>
            <button type="button" class="btn btn-sage btn-sm" id="set-req-browser-notif">Allow</button>
          </div>
          <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.14);">
          ${['timetable', 'study', 'fitness', 'habits', 'system'].map((cat) => `
            <label class="switch-row"><span>${cat.charAt(0).toUpperCase() + cat.slice(1)} Alerts</span><span class="switch"><input type="checkbox" data-dn-cat="${cat}" ${dn[cat] !== false ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          `).join('')}
          <label class="switch-row"><span>Immediate Missed-Task Alerts</span><span class="switch"><input type="checkbox" id="set-missed-alert" ${st.settings.immediateMissedAlerts ? 'checked' : ''}><span class="switch-slider"></span></span></label>
        </div>
      `;
    } else if (activeSubPage === 'applock') {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <p class="muted-text">Status: <strong>${st.settings.appLockEnabled ? 'Enabled (Protected)' : 'Unlocked'}</strong></p>
          <div class="form-group">
            <label class="form-label" for="set-pin-inp">${st.settings.appLockEnabled ? 'Change PIN / Password' : 'Set New PIN / Password'}</label>
            <input type="password" id="set-pin-inp" class="input-field" placeholder="At least 4 characters">
          </div>
          ${isNative ? `
            <label class="switch-row"><span>Unlock with Fingerprint / Face</span><span class="switch"><input type="checkbox" id="set-bio-lock" ${st.settings.biometricLockEnabled ? 'checked' : ''}><span class="switch-slider"></span></span></label>
            <label class="switch-row"><span>Hide Preview in Recent Apps (Privacy Screen)</span><span class="switch"><input type="checkbox" id="set-recent-sec" ${st.settings.recentAppSecurity ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          ` : ''}
          <div class="flex-center" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="set-save-pin">${st.settings.appLockEnabled ? 'Update PIN' : 'Enable App Lock'}</button>
            ${st.settings.appLockEnabled ? '<button type="button" class="btn btn-ghost" id="set-lock-now">Lock Now</button><button type="button" class="btn btn-danger" id="set-disable-pin">Disable Lock</button>' : ''}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'permissions') {
      bodyHtml = `<div id="set-native-perms-slot" class="stack-sm"></div>`;
    } else if (activeSubPage === 'sync') {
      bodyHtml = `
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <span>Status: <strong>${FF.Utils.escapeHtml(sm.status || 'not_configured')}</strong></span>
            <span class="badge-pill">${sm.queuedMutations || 0} queued</span>
          </div>
          ${hasFbCfg ? `
            <div class="glass-subcard stack-sm">
              <div class="tiny-note" style="margin:0;">Account: <strong>${sm.linkedGoogleEmail ? FF.Utils.escapeHtml(sm.linkedGoogleEmail) : 'Anonymous Cloud Sync'}</strong></div>
              ${isNative ? `
                <div class="form-group" style="margin-bottom:0.25rem;">
                  <label class="form-label" for="fb-web-client-id">Google Web Client ID</label>
                  <div class="flex-center"><input id="fb-web-client-id" class="input-field" value="${FF.Utils.escapeHtml(sm.googleWebClientId || '')}"><button type="button" class="btn btn-ghost btn-sm" id="fb-save-wcid">Save</button></div>
                </div>
              ` : ''}
              <div class="flex-center" style="flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" id="fb-sync-now">Sync Now</button>
                ${!sm.linkedGoogleEmail ? '<button type="button" class="btn btn-sage btn-sm" id="fb-link-google">Link Google</button>' : ''}
                ${sm.pendingConflict ? '<button type="button" class="btn btn-danger btn-sm" id="fb-review-conflict">Review Conflict</button>' : ''}
                <button type="button" class="btn btn-ghost btn-sm" id="fb-disconnect-btn">Disconnect</button>
              </div>
              ${sm.lastError ? `<div class="error-text">${FF.Utils.escapeHtml(sm.lastError)}</div>` : ''}
            </div>
          ` : `
            <div class="glass-subcard stack-sm">
              <label class="form-label" for="fb-cfg-paste">Paste Firebase Config</label>
              <textarea id="fb-cfg-paste" class="input-field" rows="4" placeholder='{"apiKey":"...","projectId":"..."}'></textarea>
              <button type="button" class="btn btn-primary btn-sm" id="fb-save-cfg">Connect Firebase</button>
            </div>
          `}
        </div>
      `;
    } else if (activeSubPage === 'backups') {
      bodyHtml = `
        <div class="stack-md">
          ${hasFbCfg ? `
            <div class="glass-card card-pad stack-sm">
              <div class="flex-between"><strong>Cloud Backups</strong><div class="flex-center"><button type="button" class="btn btn-ghost btn-sm" id="fb-load-bkps">Load</button><button type="button" class="btn btn-sage btn-sm" id="fb-make-bkp">+ Save</button></div></div>
              <div id="fb-backups-slot" class="stack-sm">
                ${(cloudBackupsCache || []).map((cb, idx) => `
                  <div class="glass-subcard flex-between"><div><strong>${FF.Utils.escapeHtml(cb.label)}</strong><div class="tiny-note">${new Date(cb.createdAt).toLocaleString()}</div></div><button type="button" class="btn btn-ghost btn-sm" data-cbkp-idx="${idx}">Restore</button></div>
                `).join('') || '<p class="tiny-note">Tap Load to view cloud backups.</p>'}
              </div>
            </div>
          ` : ''}
          <div class="glass-card card-pad stack-sm">
            <div class="flex-between"><strong>Local Backups</strong><button type="button" class="btn btn-sage btn-sm" id="set-make-backup">+ Create Backup</button></div>
            <div class="form-group">
              <label class="form-label" for="set-autobackup">Auto Checkpoint</label>
              <select id="set-autobackup" class="input-field">
                <option value="daily" ${st.settings.autoBackupFrequency === 'daily' ? 'selected' : ''}>Daily</option>
                <option value="weekly" ${st.settings.autoBackupFrequency === 'weekly' ? 'selected' : ''}>Weekly</option>
                <option value="off" ${st.settings.autoBackupFrequency === 'off' ? 'selected' : ''}>Off</option>
              </select>
            </div>
            ${backups.map((b) => `
              <div class="glass-subcard flex-between"><div><strong>${FF.Utils.escapeHtml(b.label)}</strong><div class="tiny-note">${new Date(b.createdAt).toLocaleString()}</div></div><button type="button" class="btn btn-ghost btn-sm" data-preview-bkp="${b.id}">Restore</button></div>
            `).join('') || '<p class="tiny-note">No local backups yet.</p>'}
          </div>
        </div>
      `;
    } else if (activeSubPage === 'export') {
      bodyHtml = `
        <div class="stack-md">
          <div class="glass-card card-pad stack-sm">
            <strong>Complete JSON Backup (includes Wardrobe Photos)</strong>
            <div class="flex-center" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="set-export-json">Export JSON</button>
              <label class="btn btn-ghost" style="cursor:pointer;">Import JSON<input type="file" id="set-import-file" accept=".json,application/json" class="hidden"></label>
            </div>
          </div>
          <div class="glass-card card-pad stack-sm" style="border-color:rgba(184,93,83,0.35);">
            <strong>Deactivate or Reset</strong>
            <div class="flex-center" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-ghost" id="set-deactivate-btn">Temporarily Deactivate</button>
              <button type="button" class="btn btn-danger" id="set-wipe-btn">Delete All Data</button>
            </div>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="glass-card card-pad stack-md">
          <div class="glass-subcard">
            <strong>App Version:</strong> ${FF.Utils.escapeHtml(st.appVersion || '3.1.0')} (${isNative ? 'Android APK' : 'PWA / Web'})
            <div class="tiny-note">Last saved: ${new Date(st.lastSavedAt).toLocaleString()}</div>
          </div>
          <div class="flex-center" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="diag-integrity-btn">Run Integrity Check</button>
            <button type="button" class="btn btn-sage btn-sm" id="diag-update-btn">Check Updates</button>
            <button type="button" class="btn btn-ghost btn-sm" id="diag-toggle-tech">${showTechDiagnostics ? 'Hide' : 'Show'} Error Log (${(st.diagnostics.errors || []).length})</button>
          </div>
          ${showTechDiagnostics ? `<div class="glass-subcard stack-sm">${(st.diagnostics.errors || []).map((e) => `<div class="tiny-note">${FF.Utils.escapeHtml(e.time)} — ${FF.Utils.escapeHtml(e.message)}</div>`).join('') || '<p class="tiny-note">No errors recorded.</p>'}</div>` : ''}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="section-header">
        <div class="flex-center">
          <button type="button" class="btn btn-ghost btn-sm" id="set-back-btn">&larr; Back</button>
          <h2 class="section-title" style="font-size:1.38rem;">${FF.Utils.escapeHtml(titles[activeSubPage] || 'Settings')}</h2>
        </div>
      </div>
      ${bodyHtml}
    `;

    root.querySelector('#set-back-btn')?.addEventListener('click', closeSubPage);
    if (activeSubPage === 'permissions') hydrateNativePermissionsSlot(root.querySelector('#set-native-perms-slot'));

    root.querySelector('#set-save-profile')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => {
        s.profile.name = root.querySelector('#set-name').value.trim() || 'Friend';
        s.profile.primaryFocus = root.querySelector('#set-focus').value.trim();
        s.profile.coachingScheduleNote = root.querySelector('#set-coach-note').value.trim();
      });
      FF.Utils.showToast('Profile saved.');
      FF.App.renderHeader();
    });
    root.querySelector('#set-replay-wizard')?.addEventListener('click', () => FF.App.openSetupWizard());

    root.querySelectorAll('[data-palette-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.palettePreset = btn.dataset.paletteKey; });
      applyPalettePreset();
      FF.Utils.haptic?.(8);
      render();
    }));
    root.querySelectorAll('[data-glass-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.glassStyle = btn.dataset.glassKey; });
      applyGlassAndCornerStyle();
      render();
    }));
    root.querySelectorAll('[data-corner-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.cornerStyle = btn.dataset.cornerKey; });
      applyGlassAndCornerStyle();
      render();
    }));
    root.querySelectorAll('[data-backdrop-key]').forEach((btn) => btn.addEventListener('click', async () => {
      const key = btn.dataset.backdropKey;
      if (key === 'custom' && !(await FF.Storage.getMedia('custom_backdrop'))) {
        FF.Utils.showToast('Tap "+ Upload Wallpaper" first.'); return;
      }
      FF.Storage.updateState((s) => { s.settings.backdropPreset = key; });
      await applyBackdropPreset();
      render();
    }));
    root.querySelector('#set-custom-backdrop-inp')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      await FF.Storage.saveMedia('custom_backdrop', await resizeBackdropImage(f));
      FF.Storage.updateState((s) => { s.settings.backdropPreset = 'custom'; });
      await applyBackdropPreset();
      render();
    });
    root.querySelectorAll('[data-font-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.fontPreset = btn.dataset.fontKey; });
      applyFontPreset();
      render();
    }));
    root.querySelectorAll('[data-fx-key]').forEach((btn) => btn.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.signatureAnimation = btn.dataset.fxKey; });
      applyAnimationClasses();
      render();
    }));

    root.querySelector('#set-home-mode')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.homeLayout.mode = e.target.value; }));
    root.querySelector('#set-haptics')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.settings.hapticsEnabled = e.target.checked; }));
    root.querySelector('#set-anim')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.settings.animationsEnabled = e.target.checked; }); applyAnimationClasses(); });
    root.querySelector('#set-red-motion')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.settings.reducedMotion = e.target.checked; }); applyAnimationClasses(); });
    root.querySelector('#set-contrast')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.settings.highContrast = e.target.checked; }); applyAccessibilityClasses(); });
    root.querySelector('#set-large-font')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.settings.largeFont = e.target.checked; }); applyAccessibilityClasses(); });
    root.querySelectorAll('[data-nav-shortcut]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.navShortcut;
      FF.Storage.updateState((s) => {
        const cur = s.navigation.mobileShortcuts || [];
        if (cur.includes(id) && cur.length > 1) s.navigation.mobileShortcuts = cur.filter((x) => x !== id);
        else if (!cur.includes(id)) s.navigation.mobileShortcuts = cur.length < 4 ? [...cur, id] : [...cur.slice(1), id];
      });
      FF.Navigation.renderNavigation();
      render();
    }));

    root.querySelector('#set-notif-master')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.settings.notificationsMaster = e.target.checked; }));
    root.querySelector('#set-req-browser-notif')?.addEventListener('click', () => isNative ? FF.Native.requestNotificationPermission().then(render) : FF.Notifications.requestBrowserPermission().then(render));
    root.querySelectorAll('[data-dn-cat]').forEach((chk) => chk.addEventListener('change', () => FF.Storage.updateState((s) => { s.settings.dashboardNotifications[chk.dataset.dnCat] = chk.checked; })));
    root.querySelector('#set-missed-alert')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.settings.immediateMissedAlerts = e.target.checked; }));

    root.querySelector('#set-bio-lock')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.settings.biometricLockEnabled = e.target.checked; }));
    root.querySelector('#set-recent-sec')?.addEventListener('change', (e) => {
      const val = e.target.checked;
      const updated = FF.Storage.updateState((s) => { s.settings.recentAppSecurity = val; });
      if (isNative) FF.Native.setAppSwitcherPrivacy(Boolean(updated.settings.appLockEnabled && val));
    });
    root.querySelector('#set-save-pin')?.addEventListener('click', async () => {
      const raw = root.querySelector('#set-pin-inp').value;
      if (!raw || raw.length < 4) { FF.Utils.showToast('PIN must be at least 4 characters.'); return; }
      const hashed = await hashSecret(raw);
      const updated = FF.Storage.updateState((s) => { s.settings.appLockEnabled = true; s.settings.appLockHash = hashed; });
      if (isNative && updated.settings.recentAppSecurity) FF.Native.setAppSwitcherPrivacy(true);
      FF.Utils.showToast('App Lock saved.');
      render();
    });
    root.querySelector('#set-lock-now')?.addEventListener('click', () => FF.App.showLockOverlay());
    root.querySelector('#set-disable-pin')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.settings.appLockEnabled = false; s.settings.appLockHash = ''; s.settings.biometricLockEnabled = false; });
      if (isNative) FF.Native.setAppSwitcherPrivacy(false);
      render();
    });

    root.querySelector('#fb-save-wcid')?.addEventListener('click', () => { FF.Storage.updateState((s) => { s.syncMetadata.googleWebClientId = root.querySelector('#fb-web-client-id').value.trim(); }, true); FF.Utils.showToast('Saved.'); });
    root.querySelector('#fb-save-cfg')?.addEventListener('click', async () => {
      const parsed = parseFirebaseConfigInput(root.querySelector('#fb-cfg-paste').value);
      if (!parsed) { FF.Utils.showToast('Invalid Firebase config.'); return; }
      FF.Sync.saveFirebaseConfig(parsed);
      await FF.Sync.init();
      render();
    });
    root.querySelector('#fb-sync-now')?.addEventListener('click', () => FF.Sync.syncNow().then(render));
    root.querySelector('#fb-link-google')?.addEventListener('click', () => FF.Sync.linkGoogleAccount().then(render));
    root.querySelector('#fb-review-conflict')?.addEventListener('click', () => FF.Sync.openConflictModal());
    root.querySelector('#fb-disconnect-btn')?.addEventListener('click', () => { FF.Sync.clearFirebaseConfig(); cloudBackupsCache = null; render(); });

    root.querySelector('#fb-make-bkp')?.addEventListener('click', async () => {
      await FF.Sync.createCloudBackup(`Cloud (${new Date().toLocaleTimeString()})`);
      cloudBackupsCache = await FF.Sync.listCloudBackups();
      render();
    });
    root.querySelector('#fb-load-bkps')?.addEventListener('click', async () => { cloudBackupsCache = await FF.Sync.listCloudBackups(); render(); });
    root.querySelectorAll('[data-cbkp-idx]').forEach((b) => b.addEventListener('click', () => {
      const bkp = (cloudBackupsCache || [])[Number(b.dataset.cbkpIdx)];
      if (!bkp) return;
      FF.Sync.restoreCloudBackup(bkp, null);
      FF.Utils.showToast('Cloud backup restored.');
    }));

    root.querySelector('#set-make-backup')?.addEventListener('click', () => { FF.Storage.createBackup(`Manual (${new Date().toLocaleTimeString()})`); render(); });
    root.querySelector('#set-autobackup')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.settings.autoBackupFrequency = e.target.value; }));
    root.querySelectorAll('[data-preview-bkp]').forEach((b) => b.addEventListener('click', () => {
      FF.Storage.restoreBackup(b.dataset.previewBkp, null);
      applyAccessibilityClasses();
      FF.Utils.showToast('Local backup restored.');
      FF.Navigation.refreshActiveView();
    }));

    root.querySelector('#set-export-json')?.addEventListener('click', async () => {
      const state = FF.Storage.getState();
      const media = await FF.Storage.exportAllMediaMap();
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: 'FocusFlow', version: state.appVersion, state, media }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `focusflow-backup-${FF.Utils.todayStr()}.json`; a.click();
      URL.revokeObjectURL(url);
    });
    root.querySelector('#set-import-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(reader.result);
          const importedState = parsed.state || parsed;
          if (!importedState?.timetable) throw new Error('Invalid');
          FF.Storage.saveState(importedState);
          if (parsed.media) for (const [k, v] of Object.entries(parsed.media)) await FF.Storage.saveMedia(k, v);
          applyAccessibilityClasses();
          FF.Utils.showToast('Import complete.');
          FF.Navigation.refreshActiveView();
        } catch (_) { FF.Utils.showToast('Invalid backup file.'); }
      };
      reader.readAsText(file);
    });

    root.querySelector('#set-deactivate-btn')?.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.deactivated = true; });
      document.getElementById('deactivated-overlay')?.classList.remove('hidden');
    });
    root.querySelector('#set-wipe-btn')?.addEventListener('click', () => {
      FF.Utils.confirmDialog({
        title: 'Delete All Data', message: 'Permanently erase all local FocusFlow data and wardrobe photos?',
        confirmText: 'Delete Everything', danger: true,
        onConfirm: async () => { await FF.Storage.wipeAllData(); applyAccessibilityClasses(); FF.App.openSetupWizard(); }
      });
    });

    root.querySelector('#diag-integrity-btn')?.addEventListener('click', () => {
      const res = FF.Storage.runIntegrityCheck();
      FF.Utils.showToast(res.ok ? 'All stores healthy.' : `Repaired: ${res.issues.join(', ')}`);
      render();
    });
    root.querySelector('#diag-toggle-tech')?.addEventListener('click', () => { showTechDiagnostics = !showTechDiagnostics; render(); });
    root.querySelector('#diag-update-btn')?.addEventListener('click', async () => {
      if (isNative) { FF.Utils.showToast('Install newer APK release to update.'); return; }
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) { await reg.update(); FF.Utils.showToast(reg.waiting ? 'Update downloaded — reload to apply.' : 'Up to date.'); }
    });
  }

  function render() {
    const root = document.getElementById('view-settings');
    if (!root) return;
    const st = FF.Storage.getState();
    if (activeSubPage) renderSubPage(root, st);
    else renderMainMenu(root, st);
  }

  FF.Settings = {
    COLOR_PALETTES, GLASS_STYLES, CORNER_STYLES, FONT_PRESETS, BACKDROP_PRESETS, SIGNATURE_ANIMATIONS, SEARCH_CATALOG,
    setActiveTab: openSubPage, openSubPage, closeSubPage, isSubPageOpen,
    applyPalettePreset, applyGlassAndCornerStyle, applyFontPreset, applyBackdropPreset, applyAnimationClasses, applyAccessibilityClasses,
    hashSecret, render
  };
})();