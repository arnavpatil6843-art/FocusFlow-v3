/**
 * Focusflow/js/stylestudio.js — Nexora Style Studio 5D + Aesthetic Garment Focus Selector
 * • Personal Style Profile (Undertone, Depth, Build, Fit, Vibe)
 * • Lookbook Tab: clean text Inventory when locked, full visual grid + IndexedDB photos when unlocked
 * • Add Piece: Dual photo upload + checkerboard preview + 1-tap offline Neural AI Cutout (@imgly/background-removal)
 * • Aesthetic Fit-Photo Garment Focus Selector: frosted focus sheet asks "Which piece is this fit check for?"
 *   with Top/Shirt, Bottom/Pants, Layer/Jacket, Footwear, Full Outfit zone pills + draggable corner-bracket frame!
 * • Outfits Tab (hidden when locked): Occasion generator honoring Coaching T-Shirt priority + Weather Guard
 * • Discover & Buy Tab: Photo-first recommendations; NO shopping links until user taps "Get Buy Links ↗"
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const S = () => FF.Storage;
  const M = () => FF.Media;
  const U = () => FF.Utils;
  const T = () => window.NexoraThemes;
  const esc = (s) => (U()?.escapeHtml ? U().escapeHtml(s) : String(s ?? ''));

  const CATEGORIES = ['Shirts', 'Pants', 'Jeans', 'Cargos', 'Hoodies', 'Footwear', 'Accessories'];
  const FITS = ['Regular', 'Relaxed', 'Oversized', 'Boxy', 'Straight', 'Tapered', 'Slim'];
  const OCCASIONS = ['Coaching', 'Campus', 'Casual', 'Gym', 'Party'];

  let activeTab = 'lookbook'; // 'lookbook' | 'outfits' | 'discover'
  let activeCategory = 'All';
  let activeDiscoverTag = 'All';

  // Garment Focus Zones for Fit-Photo Selector
  const FOCUS_ZONES = [
    { id: 'shirt', label: 'Top / Shirt', cat: 'Shirts', top: 14, height: 34, left: 14, width: 72, tag: 'TOP / SHIRT FOCUS' },
    { id: 'pants', label: 'Bottom / Pants', cat: 'Pants', top: 46, height: 38, left: 18, width: 64, tag: 'BOTTOM / PANTS FOCUS' },
    { id: 'layer', label: 'Layer / Jacket', cat: 'Hoodies', top: 12, height: 42, left: 10, width: 80, tag: 'LAYER / OUTERWEAR' },
    { id: 'footwear', label: 'Footwear', cat: 'Footwear', top: 76, height: 20, left: 16, width: 68, tag: 'FOOTWEAR FOCUS' },
    { id: 'full', label: 'Full Outfit', cat: 'Shirts', top: 6, height: 88, left: 8, width: 84, tag: 'FULL SILHOUETTE' }
  ];

  // Curated Discover Catalog tailored dynamically to Style Profile (NO buy links shown by default!)
  const DISCOVER_CATALOG = [
    { id: 'dc_1', title: 'Heavyweight Relaxed Oxford Shirt', cat: 'Shirts', tag: 'Smart Casual', color: '#E8E2D6', accent: '#1F2937', undertones: ['Warm', 'Neutral', 'Cool'], fits: ['Relaxed', 'Regular'], priceEst: '₹899–₹1,499', note: 'Crisp matte weave ideal for clean curtain hair & minimal layering.' },
    { id: 'dc_2', title: 'Washed Charcoal Straight Jeans', cat: 'Jeans', tag: 'Pants & Cargos', color: '#27272A', accent: '#71717A', undertones: ['Warm', 'Cool', 'Neutral', 'Olive'], fits: ['Straight', 'Relaxed', 'Oversized'], priceEst: '₹1,199–₹1,999', note: 'Matte slate wash elevates white, sage, and beige tops effortlessly.' },
    { id: 'dc_3', title: 'Drop-Shoulder Sage Tee (240 GSM)', cat: 'Shirts', tag: 'Oversized', color: '#6E8875', accent: '#D4C4A8', undertones: ['Warm', 'Olive', 'Neutral'], fits: ['Oversized', 'Boxy', 'Relaxed'], priceEst: '₹499–₹899', note: 'Breathable daily coaching staple with structured collar ribbing.' },
    { id: 'dc_4', title: 'Sandstone Pleated Wide Trousers', cat: 'Pants', tag: 'Smart Casual', color: '#C4B39A', accent: '#3F3A32', undertones: ['Warm', 'Neutral', 'Olive'], fits: ['Relaxed', 'Straight'], priceEst: '₹1,099–₹1,799', note: 'Clean drape from hip to ankle; pairs cleanly with dark polos or tees.' },
    { id: 'dc_5', title: 'Obsidian Utility Ripstop Cargos', cat: 'Cargos', tag: 'Pants & Cargos', color: '#14161A', accent: '#52525B', undertones: ['Cool', 'Neutral', 'Warm'], fits: ['Relaxed', 'Oversized', 'Tapered'], priceEst: '₹999–₹1,699', note: 'Tapered clean pockets without bulky flaps — sharp stealth silhouette.' },
    { id: 'dc_6', title: 'Minimalist White Leather Sneakers', cat: 'Footwear', tag: 'Footwear', color: '#F4F4F5', accent: '#A8A29E', undertones: ['Warm', 'Cool', 'Neutral', 'Olive'], fits: ['Regular', 'Relaxed', 'Oversized', 'Slim'], priceEst: '₹1,499–₹2,999', note: 'Low-profile cupsole anchors every outfit cleanly.' },
    { id: 'dc_7', title: 'Matte Black Compression Gym Tee', cat: 'Shirts', tag: 'Gym', color: '#0F1115', accent: '#38BDF8', undertones: ['Cool', 'Neutral', 'Warm', 'Olive'], fits: ['Slim', 'Regular'], priceEst: '₹399–₹799', note: 'Highlights forearm & shoulder taper cleanly during training.' },
    { id: 'dc_8', title: 'Warm Espresso Overshirt Jacket', cat: 'Hoodies', tag: 'Oversized', color: '#3E2F28', accent: '#D4C4A8', undertones: ['Warm', 'Olive', 'Neutral'], fits: ['Relaxed', 'Boxy', 'Oversized'], priceEst: '₹1,299–₹2,199', note: 'Structured matte twill over a fitted white or black inner tee.' }
  ];

  const isUnlocked = () => Boolean(FF.App?.isStealthUnlocked?.());

  function isValidHex(h) {
    return /^#[0-9A-Fa-f]{6}$/.test(String(h || ''));
  }

  function hexToRgb(hex) {
    const clean = isValidHex(hex) ? hex.slice(1) : '808080';
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function colorNameFromRgb(r, g, b) {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 42) return 'Obsidian Black';
    if (lum > 218) return 'Pure White';
    if (Math.abs(r - g) < 18 && Math.abs(g - b) < 18) return lum > 135 ? 'Stone Grey' : 'Charcoal';
    if (b > r + 26 && b > g + 14) return 'Deep Indigo';
    if (g > r + 14 && g > b + 12) return 'Sage Green';
    if (r > g + 26 && r > b + 28) return 'Terracotta';
    if (r > 145 && g > 125 && b < 115) return 'Sandstone Beige';
    if (r > 95 && g > 65 && b < 60) return 'Espresso Brown';
    return 'Muted Neutral';
  }

  // Extract dominant color & crop strictly from the selected Garment Focus Zone
  function analyzeCroppedRegion(img, zoneBox) {
    const natW = img.naturalWidth || img.width || 600;
    const natH = img.naturalHeight || img.height || 800;
    const sx = Math.max(0, Math.round((zoneBox.left / 100) * natW));
    const sy = Math.max(0, Math.round((zoneBox.top / 100) * natH));
    const sw = Math.max(20, Math.min(natW - sx, Math.round((zoneBox.width / 100) * natW)));
    const sh = Math.max(20, Math.min(natH - sy, Math.round((zoneBox.height / 100) * natH)));

    const cropCanvas = document.createElement('canvas');
    const outW = Math.min(640, sw);
    const outH = Math.min(760, Math.round((outW / sw) * sh));
    cropCanvas.width = outW;
    cropCanvas.height = outH;
    const cCtx = cropCanvas.getContext('2d');
    cCtx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    // Sample center 60% of the cropped garment to avoid background edges
    const data = cCtx.getImageData(
      Math.floor(outW * 0.2),
      Math.floor(outH * 0.2),
      Math.max(1, Math.floor(outW * 0.6)),
      Math.max(1, Math.floor(outH * 0.6))
    ).data;

    let r = 0; let g = 0; let b = 0; let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 120) {
        r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
      }
    }
    if (!count) return { hex: '#D4C4A8', colorName: 'Sandstone Beige', cropDataUrl: cropCanvas.toDataURL('image/jpeg', 0.86) };
    r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
    const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    return {
      hex,
      colorName: colorNameFromRgb(r, g, b),
      cropDataUrl: cropCanvas.toDataURL('image/jpeg', 0.86)
    };
  }

  function computeHarmony(hexA, hexB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const dist = Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
    // Neutral contrast scores high (clean minimal monochrome or crisp contrast)
    const lumA = 0.299 * a.r + 0.587 * a.g + 0.114 * a.b;
    const lumB = 0.299 * b.r + 0.587 * b.g + 0.114 * b.b;
    const contrast = Math.abs(lumA - lumB);
    if (contrast > 95) return Math.min(98, Math.round(86 + contrast / 22));
    if (dist < 65) return 90; // tonal monochrome
    return Math.max(70, Math.min(94, Math.round(78 + (contrast / 140) * 16)));
  }

  /* -------------------- Offline Neural AI Background Cutout -------------------- */
  async function runOfflineBgRemoval(dataUrl, statusEl) {
    try {
      if (statusEl) statusEl.textContent = 'Loading offline AI cutout engine...';
      const modUrl = new URL('./assets/ai-bg/index.mjs', window.location.href).href;
      const fallbackUrl = new URL('./assets/ai-bg/index.js', window.location.href).href;
      let mod = null;
      try {
        mod = await import(/* @vite-ignore */ modUrl);
      } catch (_) {
        mod = await import(/* @vite-ignore */ fallbackUrl);
      }
      const removeBg = mod.removeBackground || mod.default;
      if (typeof removeBg !== 'function') throw new Error('Cutout function unavailable.');

      const blobIn = await (await fetch(dataUrl)).blob();
      const publicPath = new URL('./assets/ai-bg/', window.location.href).href;
      const blobOut = await removeBg(blobIn, { publicPath });

      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blobOut);
      });
    } catch (err) {
      if (statusEl) statusEl.textContent = `Offline AI cutout runs inside the bundled APK (${err?.message || 'model missing'}).`;
      return null;
    }
  }

  /* -------------------- Personal Style Profile Modal -------------------- */
  function openStyleProfileModal() {
    const p = S().getState().styleStudio?.profile || { undertone: 'Warm', depth: 'Wheatish', build: 'Athletic', fit: 'Relaxed', vibe: 'Smart Casual' };
    U().openModal({
      title: 'Personal Style Profile',
      bodyHtml: `
        <form id="ssp-form" class="stack-sm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ssp-ut">Skin Undertone</label>
              <select id="ssp-ut" class="input-field">
                ${['Warm', 'Cool', 'Neutral', 'Olive'].map((v) => `<option value="${v}" ${p.undertone === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ssp-dp">Tone Depth</label>
              <select id="ssp-dp" class="input-field">
                ${['Fair', 'Wheatish', 'Medium Tan', 'Deep'].map((v) => `<option value="${v}" ${p.depth === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ssp-bd">Body Build</label>
              <select id="ssp-bd" class="input-field">
                ${['Lean', 'Athletic', 'Broad', 'Average'].map((v) => `<option value="${v}" ${p.build === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ssp-ft">Preferred Fit</label>
              <select id="ssp-ft" class="input-field">
                ${FITS.map((v) => `<option value="${v}" ${p.fit === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="ssp-vb">Aesthetic Vibe</label>
            <select id="ssp-vb" class="input-field">
              ${['Smart Casual', 'Old Money Minimal', 'Dark Monochrome', 'Streetwear', 'Athleisure'].map((v) => `<option value="${v}" ${p.vibe === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Save Style Profile</button>
        </form>`,
      onOpen: (body) => {
        body.querySelector('#ssp-form').onsubmit = (e) => {
          e.preventDefault();
          S().updateState((s) => {
            s.styleStudio.profile = {
              undertone: body.querySelector('#ssp-ut').value,
              depth: body.querySelector('#ssp-dp').value,
              build: body.querySelector('#ssp-bd').value,
              fit: body.querySelector('#ssp-ft').value,
              vibe: body.querySelector('#ssp-vb').value
            };
          });
          U().closeModal();
          U().showToast('Style Profile updated');
          render();
        };
      }
    });
  }

  /* -------------------- Aesthetic Fit-Photo Garment Focus Selector -------------------- */
  function openFitPhotoFocusModal() {
    let rawPhoto = '';
    let selectedZone = { ...FOCUS_ZONES[0] };
    let loadedImg = null;

    U().openModal({
      title: 'Fit Check & Piece Focus',
      bodyHtml: `
        <div class="stack-sm">
          <p class="muted-text" style="font-size:0.82rem;">Upload a mirror or outfit photo, then highlight exactly which garment you want Nexora to evaluate or save.</p>
          <label class="btn btn-ghost btn-block" style="cursor:pointer;padding:1.1rem;border:1px dashed rgba(var(--primary-rgb),0.5);" for="ss-fit-upload">
            <span>${FF.Icons.camera} Choose Fit / Mirror Photo</span>
            <input type="file" id="ss-fit-upload" accept="image/*" class="hidden">
          </label>
          <div id="ss-focus-workspace" class="stack-sm hidden"></div>
        </div>`,
      onOpen: (body) => {
        const fileInp = body.querySelector('#ss-fit-upload');
        const ws = body.querySelector('#ss-focus-workspace');

        const drawWorkspace = () => {
          ws.classList.remove('hidden');
          ws.innerHTML = `
            <div class="ss-focus-stage" id="ss-focus-stage">
              <img src="${rawPhoto}" alt="Fit photo" id="ss-focus-img">
              <div class="ss-focus-frame" id="ss-focus-frame" style="top:${selectedZone.top}%;height:${selectedZone.height}%;left:${selectedZone.left}%;width:${selectedZone.width}%;">
                <span class="ss-focus-tag" id="ss-focus-tag">${esc(selectedZone.tag)}</span>
              </div>
            </div>

            <div class="ss-focus-sheet">
              <div class="flex-between">
                <strong style="font-size:0.9rem;">Which piece is this fit check for?</strong>
                <span class="tiny-note">Drag frame to adjust</span>
              </div>
              <div class="ss-zone-pills">
                ${FOCUS_ZONES.map((z) => `
                  <button type="button" class="ss-zone-pill ${selectedZone.id === z.id ? 'active' : ''}" data-fz="${z.id}">${esc(z.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="grid-2">
              <button type="button" class="btn btn-primary" id="ss-run-focus-check">Check Selected Piece</button>
              <button type="button" class="btn btn-sage" id="ss-crop-to-lookbook">Save Piece to Lookbook</button>
            </div>
            <div id="ss-focus-result" class="stack-sm hidden"></div>`;

          const stage = ws.querySelector('#ss-focus-stage');
          const frame = ws.querySelector('#ss-focus-frame');

          // Smooth zone switching
          ws.querySelectorAll('[data-fz]').forEach((btn) => {
            btn.onclick = () => {
              const found = FOCUS_ZONES.find((z) => z.id === btn.dataset.fz);
              if (!found) return;
              selectedZone = { ...found };
              ws.querySelectorAll('[data-fz]').forEach((x) => x.classList.toggle('active', x.dataset.fz === found.id));
              frame.style.top = `${selectedZone.top}%`;
              frame.style.height = `${selectedZone.height}%`;
              frame.style.left = `${selectedZone.left}%`;
              frame.style.width = `${selectedZone.width}%`;
              ws.querySelector('#ss-focus-tag').textContent = selectedZone.tag;
              U()?.haptic?.(6);
              T()?.playThemeSfx?.('tap');
            };
          });

          // Touch/pointer drag vertically on the photo to fine-tune the spotlight frame
          let dragging = false;
          let startY = 0;
          let startTop = selectedZone.top;
          stage.onpointerdown = (e) => {
            dragging = true;
            startY = e.clientY;
            startTop = selectedZone.top;
            stage.setPointerCapture?.(e.pointerId);
          };
          stage.onpointermove = (e) => {
            if (!dragging) return;
            const rect = stage.getBoundingClientRect();
            const dyPct = ((e.clientY - startY) / Math.max(1, rect.height)) * 100;
            selectedZone.top = Math.max(0, Math.min(100 - selectedZone.height, startTop + dyPct));
            frame.style.top = `${selectedZone.top.toFixed(1)}%`;
          };
          stage.onpointerup = () => { dragging = false; };
          stage.onpointercancel = () => { dragging = false; };

          // Evaluate ONLY the chosen garment zone
          ws.querySelector('#ss-run-focus-check').onclick = () => {
            if (!loadedImg) return;
            const prof = S().getState().styleStudio?.profile || { undertone: 'Warm', fit: 'Relaxed', vibe: 'Smart Casual' };
            const analysis = analyzeCroppedRegion(loadedImg, selectedZone);
            const resBox = ws.querySelector('#ss-focus-result');
            resBox.classList.remove('hidden');

            const tipsByZone = {
              shirt: [
                `Shoulder seam & sleeve break should sit cleanly for your ${prof.fit} preference.`,
                `${analysis.colorName} pairs best with matte charcoal, off-white, or sandstone bottoms.`
              ],
              pants: [
                `Focus on clean hem stacking over footwear — avoid excessive bunching at the ankle.`,
                `${analysis.colorName} bottoms anchor lighter ${prof.undertone.toLowerCase()}-undertone tops cleanly.`
              ],
              layer: [
                'Keep the outer layer slightly boxier than the inner tee for balanced proportion.',
                'Leaving the top button or zip open creates a sharper vertical frame.'
              ],
              footwear: [
                'Low-contrast sole and clean toe box preserve a refined silhouette.',
                'Match shoe tone subtly with watch strap or belt for cohesion.'
              ],
              full: [
                `Overall drape fits your ${prof.vibe} vibe with strong upper-to-lower separation.`,
                'Limit outfit palette to 2 core tones + 1 subtle accent for timeless balance.'
              ]
            };

            const score = selectedZone.id === 'full' ? '9.1' : '8.9';
            const tips = tipsByZone[selectedZone.id] || tipsByZone.full;

            resBox.innerHTML = `
              <div class="glass-card card-pad stack-sm" style="border-left:3px solid var(--accent-primary);">
                <div class="flex-between">
                  <strong style="color:var(--accent-primary);">${esc(selectedZone.label)} Score: ${score} / 10</strong>
                  <span class="badge-pill" style="border-color:${analysis.hex};">
                    <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${analysis.hex};"></span>
                    ${esc(analysis.colorName)}
                  </span>
                </div>
                <div class="flex-center" style="gap:0.7rem;">
                  <img src="${analysis.cropDataUrl}" alt="Focused region" style="width:62px;height:62px;object-fit:cover;border-radius:10px;border:1px solid var(--surface-border);">
                  <div class="tiny-note" style="flex:1;line-height:1.4;">
                    Scoped exclusively to your <strong>${esc(selectedZone.label)}</strong> crop (no mixing with other garments).
                  </div>
                </div>
                ${tips.map((t) => `<div class="tiny-note">• ${esc(t)}</div>`).join('')}
              </div>`;

            S().updateState((s) => {
              s.styleStudio.fitChecks = s.styleStudio.fitChecks || [];
              s.styleStudio.fitChecks.unshift({
                id: U().uid('fc'),
                zone: selectedZone.id,
                label: selectedZone.label,
                colorHex: analysis.hex,
                colorName: analysis.colorName,
                score,
                date: U().todayStr()
              });
              s.styleStudio.fitChecks = s.styleStudio.fitChecks.slice(0, 20);
            });
            S().addXP(20);
            T()?.playThemeSfx?.('check');
          };

          // Save cropped focus zone directly into Lookbook modal
          ws.querySelector('#ss-crop-to-lookbook').onclick = () => {
            if (!loadedImg) return;
            const analysis = analyzeCroppedRegion(loadedImg, selectedZone);
            openAddPieceModal({
              prefillPhoto: analysis.cropDataUrl,
              prefillCategory: selectedZone.cat,
              prefillColorHex: analysis.hex,
              prefillColorName: analysis.colorName,
              prefillName: `${analysis.colorName} ${selectedZone.cat.replace(/s$/, '')}`
            });
          };
        };

        fileInp.onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            rawPhoto = reader.result;
            const img = new Image();
            img.onload = () => {
              loadedImg = img;
              drawWorkspace();
            };
            img.src = rawPhoto;
          };
          reader.readAsDataURL(file);
        };
      }
    });
  }

  /* -------------------- Add / Edit Piece Modal (Dual Photo + Cutout) -------------------- */
  function openAddPieceModal(opts = {}) {
    let frontPhoto = opts.prefillPhoto || '';
    let backPhoto = '';
    let colorHex = opts.prefillColorHex || '#D4C4A8';
    let colorName = opts.prefillColorName || 'Sandstone Beige';

    U().openModal({
      title: 'Add Piece to Lookbook',
      bodyHtml: `
        <form id="ss-add-form" class="stack-sm">
          <div class="glass-subcard stack-sm" style="text-align:center;">
            <img id="ss-preview-img" class="ss-checker-canvas ${frontPhoto ? '' : 'hidden'}" src="${frontPhoto}" alt="Garment preview">
            <div class="grid-2">
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;" for="ss-f-photo">Front Photo</label>
              <input id="ss-f-photo" type="file" accept="image/*" class="hidden">
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;" for="ss-b-photo">Back / Detail</label>
              <input id="ss-b-photo" type="file" accept="image/*" class="hidden">
            </div>
            <button type="button" class="btn btn-sage btn-sm" id="ss-ai-cutout-btn">✦ 1-Tap AI Cutout (Offline)</button>
            <div id="ss-cutout-status" class="tiny-note"></div>
          </div>

          <input id="ss-p-name" class="input-field" value="${esc(opts.prefillName || '')}" placeholder="Piece Name *" required>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ss-p-cat">Category</label>
              <select id="ss-p-cat" class="input-field">
                ${CATEGORIES.map((c) => `<option value="${c}" ${c === (opts.prefillCategory || 'Shirts') ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ss-p-fit">Fit</label>
              <select id="ss-p-fit" class="input-field">
                ${FITS.map((f) => `<option value="${f}" ${f === 'Relaxed' ? 'selected' : ''}>${f}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ss-p-price">Cost (₹)</label>
              <input id="ss-p-price" type="number" min="0" class="input-field" value="999">
            </div>
            <div class="form-group">
              <label class="form-label" for="ss-p-color">Tone</label>
              <input id="ss-p-color" type="color" class="input-field" value="${colorHex}" style="padding:0.2rem;height:40px;">
            </div>
          </div>

          <label class="switch-row">
            <div>
              <strong>Coaching T-Shirt Priority</strong>
              <div class="tiny-note">Prioritized automatically for Coaching outfits</div>
            </div>
            <span class="switch"><input type="checkbox" id="ss-p-coach"><span class="switch-slider"></span></span>
          </label>

          <button type="submit" class="btn btn-primary">Save Piece</button>
        </form>`,
      onOpen: (body) => {
        const prev = body.querySelector('#ss-preview-img');
        const stEl = body.querySelector('#ss-cutout-status');
        const colorInp = body.querySelector('#ss-p-color');

        body.querySelector('#ss-f-photo').onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const r = new FileReader();
          r.onload = () => {
            frontPhoto = r.result;
            prev.src = frontPhoto;
            prev.classList.remove('hidden');
            const img = new Image();
            img.onload = () => {
              const res = analyzeCroppedRegion(img, { left: 10, top: 10, width: 80, height: 80 });
              colorHex = res.hex;
              colorName = res.colorName;
              colorInp.value = colorHex;
            };
            img.src = frontPhoto;
          };
          r.readAsDataURL(file);
        };

        body.querySelector('#ss-b-photo').onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const r = new FileReader();
          r.onload = () => {
            backPhoto = r.result;
            stEl.textContent = 'Back/detail photo attached.';
          };
          r.readAsDataURL(file);
        };

        body.querySelector('#ss-ai-cutout-btn').onclick = async () => {
          if (!frontPhoto) {
            stEl.textContent = 'Upload a Front Photo first.';
            return;
          }
          const cutout = await runOfflineBgRemoval(frontPhoto, stEl);
          if (cutout) {
            frontPhoto = cutout;
            prev.src = cutout;
            stEl.textContent = 'Background removed cleanly!';
          }
        };

        body.querySelector('#ss-add-form').onsubmit = async (e) => {
          e.preventDefault();
          const id = U().uid('cloth');
          let imgKey = '';
          let backKey = '';
          if (frontPhoto) {
            imgKey = `ss_${id}_f`;
            await M().saveImage(imgKey, frontPhoto);
          }
          if (backPhoto) {
            backKey = `ss_${id}_b`;
            await M().saveImage(backKey, backPhoto);
          }

          S().updateState((s) => {
            s.styleStudio.items = s.styleStudio.items || [];
            s.styleStudio.items.unshift({
              id,
              name: body.querySelector('#ss-p-name').value.trim() || 'Garment',
              category: body.querySelector('#ss-p-cat').value,
              fit: body.querySelector('#ss-p-fit').value,
              price: Math.max(0, Number(body.querySelector('#ss-p-price').value) || 0),
              colorHex: colorInp.value || colorHex,
              colorName,
              coachingPriority: body.querySelector('#ss-p-coach').checked,
              imgKey,
              backKey,
              wears: 0,
              inLaundry: false,
              addedAt: Date.now()
            });
          });
          S().addXP(25);
          U().closeModal();
          U().showToast('Piece saved to Lookbook!');
          render();
        };
      }
    });
  }

  /* -------------------- Weather Guard & Outfits Generator -------------------- */
  async function refreshWeatherIfOnline() {
    if (!navigator.onLine) return;
    const st = S().getState();
    const coords = st.styleStudio?.weatherCoords || { lat: 20.0, lon: 73.78 };
    const last = st.styleStudio?.cachedWeather?.fetchedAt || 0;
    if (Date.now() - last < 3600000) return;
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,precipitation`);
      if (!res.ok) return;
      const json = await res.json();
      const temp = Math.round(json?.current?.temperature_2m ?? 26);
      const rain = Number(json?.current?.precipitation ?? 0) > 0;
      S().updateState((s) => {
        s.styleStudio.cachedWeather = { tempC: temp, rain, fetchedAt: Date.now() };
      }, true);
    } catch (_) {}
  }

  function generateOutfitForOccasion(occasion) {
    const items = (S().getState().styleStudio?.items || []).filter((i) => !i.inLaundry);
    const tops = items.filter((i) => i.category === 'Shirts' || i.category === 'Hoodies');
    const bottoms = items.filter((i) => i.category === 'Pants' || i.category === 'Jeans' || i.category === 'Cargos');
    const shoes = items.filter((i) => i.category === 'Footwear');

    if (!tops.length || !bottoms.length) return null;

    let top = tops[0];
    if (occasion === 'Coaching') {
      top = tops.find((t) => t.coachingPriority) || tops[0];
    } else if (occasion === 'Party') {
      top = tops.find((t) => /obsidian|black|indigo|beige/i.test(t.colorName || '')) || tops[0];
    } else if (occasion === 'Gym') {
      top = tops.find((t) => !t.coachingPriority) || tops[0];
    } else {
      top = tops.find((t) => !t.coachingPriority) || tops[Math.floor(Math.random() * tops.length)];
    }

    const bottom = bottoms[Math.floor(Math.random() * bottoms.length)];
    const shoe = shoes.length ? shoes[0] : null;
    const harmony = computeHarmony(top.colorHex, bottom.colorHex);
    return { occasion, top, bottom, shoe, harmony };
  }

  /* -------------------- Discover Buy Links Sheet (Strictly On-Demand!) -------------------- */
  function openBuyLinksModal(itemTitle) {
    const q = encodeURIComponent(itemTitle);
    const stores = [
      { name: 'Myntra', note: 'Curated fit & easy returns', url: `https://www.myntra.com/${encodeURIComponent(itemTitle.toLowerCase().replace(/\s+/g, '-'))}` },
      { name: 'Ajio', note: 'Streetwear & minimal drops', url: `https://www.ajio.com/search/?text=${q}` },
      { name: 'Amazon.in', note: 'Fast delivery & reviews', url: `https://www.amazon.in/s?k=${q}` },
      { name: 'Flipkart', note: 'Budget alternatives', url: `https://www.flipkart.com/search?q=${q}` },
      { name: 'Meesho', note: 'Value essentials', url: `https://www.meesho.com/search?q=${q}` }
    ];

    U().openModal({
      title: 'Shop Options',
      bodyHtml: `
        <p class="tiny-note" style="margin:0;">Direct searches for <strong>${esc(itemTitle)}</strong>:</p>
        <div class="stack-sm">
          ${stores.map((s) => `
            <a class="ss-deal-row" href="${s.url}" target="_blank" rel="noopener noreferrer">
              <div>
                <strong>${esc(s.name)}</strong>
                <div class="tiny-note">${esc(s.note)}</div>
              </div>
              <span style="color:var(--accent-primary);font-weight:800;">Open ↗</span>
            </a>`).join('')}
        </div>`
    });
  }

  /* -------------------- Main Render -------------------- */
  async function render() {
    const root = document.getElementById('view-styleStudio');
    if (!root) return;

    const unlocked = isUnlocked();
    if (!unlocked && activeTab === 'outfits') activeTab = 'lookbook';

    const st = S().getState();
    const prof = st.styleStudio?.profile || { undertone: 'Warm', depth: 'Wheatish', build: 'Athletic', fit: 'Relaxed', vibe: 'Smart Casual' };
    const items = st.styleStudio?.items || [];
    const weather = st.styleStudio?.cachedWeather || null;

    root.innerHTML = `
      <div class="section-header">
        <div class="section-title-row">
          <h2 class="section-title">Style Studio</h2>
          <div class="section-theme-stripe"></div>
        </div>
        <div class="stylestudio-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="ss-fit-focus-btn">${FF.Icons.camera} Fit Focus</button>
          <button type="button" class="btn btn-primary btn-sm" id="ss-add-btn">+ Add Piece</button>
        </div>
      </div>

      <!-- Personal Style Profile Card -->
      <div class="glass-card card-pad flex-between" style="margin-bottom:0.85rem;flex-wrap:wrap;">
        <div style="min-width:180px;flex:1;">
          <div class="badge-pill">STYLE PROFILE</div>
          <div style="font-weight:700;font-size:0.95rem;margin-top:0.35rem;">${esc(prof.undertone)} • ${esc(prof.depth)} • ${esc(prof.build)}</div>
          <div class="tiny-note">Fit: ${esc(prof.fit)} • Vibe: ${esc(prof.vibe)}${weather ? ` • ${weather.tempC}°C${weather.rain ? ' (Rain)' : ''}` : ''}</div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="ss-edit-prof">Edit Profile</button>
      </div>

      <!-- Tabs (Outfits strictly omitted when locked) -->
      <div class="segmented-pill-row">
        <button type="button" class="segmented-pill-item ${activeTab === 'lookbook' ? 'active' : ''}" data-ss-tab="lookbook">${unlocked ? 'Lookbook' : 'Inventory'}</button>
        ${unlocked ? `<button type="button" class="segmented-pill-item ${activeTab === 'outfits' ? 'active' : ''}" data-ss-tab="outfits">Outfits</button>` : ''}
        <button type="button" class="segmented-pill-item ${activeTab === 'discover' ? 'active' : ''}" data-ss-tab="discover">Discover &amp; Buy</button>
      </div>

      <div id="ss-tab-content"></div>`;

    root.querySelector('#ss-edit-prof').onclick = openStyleProfileModal;
    root.querySelector('#ss-fit-focus-btn').onclick = openFitPhotoFocusModal;
    root.querySelector('#ss-add-btn').onclick = () => openAddPieceModal();
    root.querySelectorAll('[data-ss-tab]').forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.ssTab;
        render();
      };
    });

    const content = root.querySelector('#ss-tab-content');

    if (activeTab === 'lookbook') {
      const filtered = activeCategory === 'All' ? items : items.filter((i) => i.category === activeCategory);

      content.innerHTML = `
        <div class="chip-group" style="margin-bottom:0.85rem;">
          ${['All', ...CATEGORIES].map((cat) => `<button type="button" class="chip-btn ${activeCategory === cat ? 'active' : ''}" data-ss-cat="${cat}">${cat}</button>`).join('')}
        </div>
        ${!unlocked ? `
          <!-- Clean Text Inventory Mode -->
          <div class="glass-card card-pad stack-sm">
            <div class="flex-between">
              <strong style="font-size:0.9rem;">Wardrobe Inventory (${filtered.length})</strong>
              <span class="tiny-note">${items.filter((i) => i.inLaundry).length} in laundry</span>
            </div>
            ${filtered.length ? filtered.map((it) => {
              const cpw = it.price ? Math.round(it.price / Math.max(1, it.wears || 1)) : 0;
              return `
                <div class="glass-subcard flex-between" style="padding:0.6rem 0.75rem;">
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:0.86rem;">
                      <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${it.colorHex || '#888'};margin-right:5px;"></span>
                      ${esc(it.name)}
                    </div>
                    <div class="tiny-note">${esc(it.category)} • ${esc(it.fit)}${it.coachingPriority ? ' • Coaching Priority' : ''} • ${it.wears || 0} wears${cpw ? ` (₹${cpw}/w)` : ''}</div>
                  </div>
                  <div style="display:flex;gap:0.3rem;">
                    <button type="button" class="btn btn-ghost btn-sm" data-ss-wear="${esc(it.id)}">+1</button>
                    <button type="button" class="btn ${it.inLaundry ? 'btn-danger' : 'btn-sage'} btn-sm" data-ss-laund="${esc(it.id)}">${it.inLaundry ? 'Wash' : 'Clean'}</button>
                  </div>
                </div>`;
            }).join('') : '<p class="tiny-note">No items cataloged yet. Tap "+ Add Piece" or "Fit Focus".</p>'}
          </div>` : `
          <!-- Full Visual Lookbook Grid -->
          <div class="ss-lookbook-grid">
            ${filtered.length ? filtered.map((it) => {
              const cpw = it.price ? Math.round(it.price / Math.max(1, it.wears || 1)) : 0;
              return `
                <article class="glass-card" style="padding:0.65rem;">
                  <div class="ss-card-media" data-ss-img-slot="${esc(it.imgKey || '')}" style="background:${it.colorHex || 'rgba(255,255,255,0.05)'}22;">
                    ${it.coachingPriority ? '<span class="ss-coaching-badge">COACHING</span>' : ''}
                    ${it.photo ? `<img src="${it.photo}" alt="${esc(it.name)}">` : `<span style="color:var(--accent-primary);">${FF.Icons.hanger}</span>`}
                  </div>
                  <div class="stack-sm" style="margin-top:0.55rem;gap:0.3rem;">
                    <strong style="font-size:0.86rem;line-height:1.2;">${esc(it.name)}</strong>
                    <div class="tiny-note">${esc(it.fit)} • ${it.wears || 0} wears${cpw ? ` • ₹${cpw}/w` : ''}</div>
                    <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                      <button type="button" class="btn btn-ghost btn-sm" style="flex:1;" data-ss-wear="${esc(it.id)}">+1 Wear</button>
                      <button type="button" class="btn ${it.inLaundry ? 'btn-danger' : 'btn-sage'} btn-sm" data-ss-laund="${esc(it.id)}">${it.inLaundry ? 'Wash' : 'Clean'}</button>
                      <button type="button" class="icon-btn" style="min-width:30px;height:30px;" data-ss-del="${esc(it.id)}" aria-label="Delete">${FF.Icons.close}</button>
                    </div>
                  </div>
                </article>`;
            }).join('') : `<div class="glass-card card-pad" style="grid-column:1/-1;text-align:center;"><p class="tiny-note">No ${esc(activeCategory)} pieces yet.</p></div>`}
          </div>`}`;

      content.querySelectorAll('[data-ss-cat]').forEach((b) => {
        b.onclick = () => { activeCategory = b.dataset.ssCat; render(); };
      });
      content.querySelectorAll('[data-ss-wear]').forEach((b) => {
        b.onclick = () => {
          S().updateState((s) => {
            const hit = s.styleStudio.items.find((x) => x.id === b.dataset.ssWear);
            if (hit) hit.wears = Number(hit.wears || 0) + 1;
          });
          U()?.haptic?.(8);
          render();
        };
      });
      content.querySelectorAll('[data-ss-laund]').forEach((b) => {
        b.onclick = () => {
          S().updateState((s) => {
            const hit = s.styleStudio.items.find((x) => x.id === b.dataset.ssLaund);
            if (hit) hit.inLaundry = !hit.inLaundry;
          });
          render();
        };
      });
      content.querySelectorAll('[data-ss-del]').forEach((b) => {
        b.onclick = async () => {
          const hit = items.find((x) => x.id === b.dataset.ssDel);
          if (hit?.imgKey) await M().deleteImage(hit.imgKey);
          if (hit?.backKey) await M().deleteImage(hit.backKey);
          S().updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== b.dataset.ssDel); });
          render();
        };
      });

      if (unlocked) {
        content.querySelectorAll('[data-ss-img-slot]').forEach(async (slot) => {
          const key = slot.dataset.ssImgSlot;
          if (!key) return;
          const data = await M().getImage(key);
          if (data) {
            const badge = slot.querySelector('.ss-coaching-badge')?.outerHTML || '';
            slot.innerHTML = `${badge}<img src="${data}" alt="">`;
          }
        });
      }
      return;
    }

    if (activeTab === 'outfits' && unlocked) {
      refreshWeatherIfOnline();
      content.innerHTML = `
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <strong>Occasion Outfit Generator</strong>
            ${weather ? `<span class="badge-pill">${weather.tempC}°C${weather.rain ? ' • Rain' : ''}</span>` : ''}
          </div>
          <div class="chip-group">
            ${OCCASIONS.map((occ) => `<button type="button" class="chip-btn" data-ss-occ="${occ}">${occ}</button>`).join('')}
          </div>
          <div id="ss-outfit-out" class="stack-sm">
            <p class="tiny-note">Select an occasion to build a harmony-checked outfit (honors Coaching T-Shirt priority &amp; skips laundry).</p>
          </div>
        </div>`;

      content.querySelectorAll('[data-ss-occ]').forEach((btn) => {
        btn.onclick = () => {
          const occ = btn.dataset.ssOcc;
          const pick = generateOutfitForOccasion(occ);
          const out = content.querySelector('#ss-outfit-out');
          if (!pick) {
            out.innerHTML = '<div class="glass-subcard tiny-note">Add at least 1 clean Shirt/Top and 1 clean Bottom to generate outfits.</div>';
            return;
          }
          const rainTip = weather?.rain && pick.shoe ? 'Rain Guard: consider dark water-resistant footwear.' : '';
          out.innerHTML = `
            <div class="glass-subcard stack-sm">
              <div class="flex-between">
                <strong>${esc(occ)} Pairing</strong>
                <span class="badge-pill badge-sage">Harmony ${pick.harmony}%</span>
              </div>
              <div class="tiny-note">Top: <strong>${esc(pick.top.name)}</strong>${pick.top.coachingPriority ? ' ★' : ''}</div>
              <div class="tiny-note">Bottom: <strong>${esc(pick.bottom.name)}</strong></div>
              ${pick.shoe ? `<div class="tiny-note">Footwear: <strong>${esc(pick.shoe.name)}</strong></div>` : ''}
              ${rainTip ? `<div class="tiny-note" style="color:var(--accent-primary);">☔ ${esc(rainTip)}</div>` : ''}
            </div>`;
          T()?.playThemeSfx?.('check');
        };
      });
      return;
    }

    // Discover & Buy Tab (Photo-first cards; NO buy links shown by default!)
    const tags = ['All', 'Smart Casual', 'Oversized', 'Pants & Cargos', 'Gym', 'Footwear'];
    const scored = DISCOVER_CATALOG.filter((d) => activeDiscoverTag === 'All' || d.tag === activeDiscoverTag)
      .map((d) => ({
        ...d,
        match: (d.undertones.includes(prof.undertone) ? 1 : 0) + (d.fits.includes(prof.fit) ? 1 : 0)
      }))
      .sort((a, b) => b.match - a.match);

    content.innerHTML = `
      <div class="chip-group" style="margin-bottom:0.85rem;">
        ${tags.map((tg) => `<button type="button" class="chip-btn ${activeDiscoverTag === tg ? 'active' : ''}" data-dc-tag="${tg}">${tg}</button>`).join('')}
      </div>
      <div class="ss-discover-grid">
        ${scored.map((item) => `
          <article class="glass-card" style="padding:0.65rem;">
            <div class="ss-card-media" style="aspect-ratio:4/5;background:linear-gradient(155deg,${item.color} 0%,${item.accent} 100%);border:1px solid rgba(255,255,255,0.14);flex-direction:column;padding:0.75rem;text-align:center;color:${item.color === '#F4F4F5' || item.color === '#E8E2D6' || item.color === '#C4B39A' ? '#111827' : '#F8FAFC'};">
              <span style="font-family:var(--font-mono);font-size:0.58rem;font-weight:800;letter-spacing:0.12em;opacity:0.75;">${esc(item.cat.toUpperCase())}</span>
              <div style="margin:0.45rem 0;">${FF.Icons.hanger}</div>
              <strong style="font-size:0.78rem;line-height:1.25;">${esc(item.priceEst)}</strong>
            </div>
            <div class="stack-sm" style="margin-top:0.55rem;gap:0.32rem;">
              <strong style="font-size:0.82rem;line-height:1.25;">${esc(item.title)}</strong>
              <div class="tiny-note" style="font-size:0.68rem;">${esc(item.note)}</div>
              <button type="button" class="btn btn-primary btn-sm" data-dc-buy="${esc(item.title)}">Get Buy Links ↗</button>
            </div>
          </article>`).join('')}
      </div>`;

    content.querySelectorAll('[data-dc-tag]').forEach((b) => {
      b.onclick = () => { activeDiscoverTag = b.dataset.dcTag; render(); };
    });
    content.querySelectorAll('[data-dc-buy]').forEach((b) => {
      b.onclick = () => openBuyLinksModal(b.dataset.dcBuy);
    });
  }

  FF.StyleStudio = {
    render,
    openFitPhotoFocusModal,
    openAddPieceModal,
    openStyleProfileModal
  };
})();
