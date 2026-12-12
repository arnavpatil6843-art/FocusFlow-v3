(function () {
  const FF = (window.FF = window.FF || {});
  let activeCategory = 'All';
  let latestWeather = null;
  let lastGeneratedOutfits = [];
  let mobileNetModel = null;
  let chatHistory = [
    { role: 'ai', text: 'Ask me anything about styling your wardrobe, new clothes to buy, colour pairings, or occasion outfits!' }
  ];

  async function getAiModel() {
    if (mobileNetModel) return mobileNetModel;
    if (window.mobilenet && typeof window.mobilenet.load === 'function') {
      mobileNetModel = await window.mobilenet.load({ version: 2, alpha: 1.0 });
      return mobileNetModel;
    }
    return null;
  }

  function mapPredictionsToClothing(preds) {
    const joined = (preds || []).map((p) => (p.className || '').toLowerCase()).join(' ');
    if (/(shoe|sneaker|running shoe|loafer|sandal|boot|clog|slipper|oxford)/.test(joined)) return { category: 'Shoes', type: preds[0]?.className?.split(',')[0] || 'Sneakers' };
    if (/(jean|trouser|pant|denim|short|skirt|chino|legging|sweatpant|pajama)/.test(joined)) return { category: 'Bottoms', type: preds[0]?.className?.split(',')[0] || 'Trousers' };
    if (/(jacket|coat|blazer|cardigan|trench|parka|windbreaker|sweater|hoodie|pullover)/.test(joined)) return { category: 'Outerwear', type: preds[0]?.className?.split(',')[0] || 'Jacket' };
    if (/(watch|sunglass|glass|hat|cap|beanie|belt|tie|bow tie|backpack|bag|purse|scarf|necklace)/.test(joined)) return { category: 'Accessories', type: preds[0]?.className?.split(',')[0] || 'Accessory' };
    return { category: 'Tops', type: preds[0]?.className?.split(',')[0] || 'Shirt' };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function nameFromRgb(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 510;
    const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
    if (l < 0.16) return 'Charcoal Black';
    if (l > 0.88 && sat < 0.18) return 'Ivory White';
    if (sat < 0.14) return l > 0.55 ? 'Stone Beige' : 'Slate Grey';
    if (r >= g && r >= b) return g > 140 ? 'Camel Gold' : (b > 130 ? 'Rose Blush' : 'Terracotta');
    if (g >= r && g >= b) return b > 140 ? 'Sage Teal' : 'Olive Sage';
    return r > 140 ? 'Lavender' : 'Navy Blue';
  }

  function extractCenterGarmentColor(imgEl) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const ctx = c.getContext('2d'); ctx.drawImage(imgEl, 0, 0, 64, 64);
    const data = ctx.getImageData(16, 16, 32, 32).data;
    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 120 || (data[i] > 244 && data[i + 1] > 244 && data[i + 2] > 244)) continue;
      rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2]; count++;
    }
    if (!count) return { hex: '#E5D8C5', name: 'Cream' };
    return { hex: rgbToHex(rSum / count, gSum / count, bSum / count), name: nameFromRgb(rSum / count, gSum / count, bSum / count) };
  }

  async function classifyClothingDataUrl(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = async () => {
        const col = extractCenterGarmentColor(img);
        try {
          const model = await getAiModel();
          if (!model) { resolve({ category: 'Tops', type: 'Garment', colorHex: col.hex, colorName: col.name, aiUsed: false }); return; }
          const preds = await model.classify(img, 3), mapped = mapPredictionsToClothing(preds);
          resolve({ category: mapped.category, type: mapped.type.replace(/^\w/, (c) => c.toUpperCase()), colorHex: col.hex, colorName: col.name, aiUsed: true });
        } catch (_) {
          resolve({ category: 'Tops', type: 'Garment', colorHex: col.hex, colorName: col.name, aiUsed: false });
        }
      };
      img.onerror = () => resolve({ category: 'Tops', type: 'Garment', colorHex: '#E5D8C5', colorName: 'Cream', aiUsed: false });
      img.src = dataUrl;
    });
  }

  function hexToHsl(hex) {
    let clean = (hex || '#8E9B80').replace('#', '');
    if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
    const r = parseInt(clean.slice(0, 2), 16) / 255, g = parseInt(clean.slice(2, 4), 16) / 255, b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0); else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function colorHarmonyScore(hexA, hexB) {
    const a = hexToHsl(hexA), b = hexToHsl(hexB);
    if (a.s < 18 || b.s < 18 || a.l < 16 || b.l < 16 || a.l > 88 || b.l > 88) return 92;
    const diff = Math.abs(a.h - b.h), hueDist = Math.min(diff, 360 - diff);
    if (hueDist <= 35) return 85;
    if (Math.abs(hueDist - 180) <= 30) return 89;
    if (Math.abs(hueDist - 120) <= 25) return 81;
    return 64;
  }

  function fileToResizedDataUrl(file, autoSquareCrop = true) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 480, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
          if (autoSquareCrop) {
            const side = Math.min(img.width, img.height); canvas.width = maxDim; canvas.height = maxDim;
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, maxDim, maxDim);
          } else {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          }
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject; img.src = reader.result;
      };
      reader.onerror = reject; reader.readAsDataURL(file);
    });
  }

  function openBgEditorModal(mediaKey, currentDataUrl, onDone) {
    if (!currentDataUrl) { FF.Utils.showToast('Upload an image first.'); return; }
    FF.Utils.openModal({
      title: 'Background Correction',
      bodyHtml: `<div class="stack-sm"><div class="flex-between"><div class="chip-group"><button type="button" class="chip-btn active" id="bg-mode-key">Color Key Tap</button><button type="button" class="chip-btn" id="bg-mode-erase">Manual Eraser</button></div><button type="button" class="btn btn-ghost btn-sm" id="bg-undo-btn">Undo</button></div><div class="form-row"><div class="form-group"><label class="form-label" for="bg-tol">Tolerance</label><input type="range" id="bg-tol" min="10" max="90" value="32"></div><div class="form-group"><label class="form-label" for="bg-brush">Eraser Size</label><input type="range" id="bg-brush" min="6" max="42" value="18"></div></div><div style="text-align:center;"><div class="canvas-editor-wrap"><canvas id="wardrobe-edit-canvas" width="320" height="320"></canvas></div></div></div>`,
      footerHtml: '<button type="button" class="btn btn-ghost" id="bg-cancel">Cancel</button><button type="button" class="btn btn-primary" id="bg-save">Save</button>',
      onOpen: (body, footer) => {
        const canvas = body.querySelector('#wardrobe-edit-canvas'), ctx = canvas.getContext('2d'), history = [];
        let mode = 'key', drawing = false;
        const img = new Image();
        img.onload = () => { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); history.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); };
        img.src = currentDataUrl;
        body.querySelector('#bg-mode-key').addEventListener('click', (e) => { mode = 'key'; e.target.classList.add('active'); body.querySelector('#bg-mode-erase').classList.remove('active'); });
        body.querySelector('#bg-mode-erase').addEventListener('click', (e) => { mode = 'erase'; e.target.classList.add('active'); body.querySelector('#bg-mode-key').classList.remove('active'); });
        body.querySelector('#bg-undo-btn').addEventListener('click', () => { if (history.length > 1) { history.pop(); ctx.putImageData(history[history.length - 1], 0, 0); } });
        const getXY = (ev) => { const r = canvas.getBoundingClientRect(); return { x: Math.round(((ev.clientX - r.left) / r.width) * canvas.width), y: Math.round(((ev.clientY - r.top) / r.height) * canvas.height) }; };
        const eraseAt = (x, y) => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x, y, Number(body.querySelector('#bg-brush').value || 18), 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
        canvas.addEventListener('pointerdown', (ev) => {
          const { x, y } = getXY(ev);
          if (mode === 'key') {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height), d = imgData.data, idx = (y * canvas.width + x) * 4;
            const tr = d[idx], tg = d[idx + 1], tb = d[idx + 2], tol = Number(body.querySelector('#bg-tol').value || 32);
            for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) < tol * 3) d[i + 3] = 0;
            ctx.putImageData(imgData, 0, 0); history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
          } else { drawing = true; eraseAt(x, y); }
        });
        canvas.addEventListener('pointermove', (ev) => { if (drawing && mode === 'erase') { const { x, y } = getXY(ev); eraseAt(x, y); } });
        const stop = () => { if (drawing) { drawing = false; history.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); } };
        window.addEventListener('pointerup', stop);
        footer.querySelector('#bg-cancel').addEventListener('click', () => { window.removeEventListener('pointerup', stop); onDone?.(currentDataUrl); });
        footer.querySelector('#bg-save').addEventListener('click', async () => { window.removeEventListener('pointerup', stop); const edited = canvas.toDataURL('image/png'); await FF.Storage.saveMedia(mediaKey, edited); onDone?.(edited); });
      }
    });
  }

  function openItemModal(existing = null, draftOverride = null) {
    const st = FF.Storage.getState();
    const item = draftOverride || existing || { id: FF.Utils.uid('cloth'), name: '', category: st.styleStudio.categories[0] || 'Tops', colorName: 'Cream', colorHex: '#E5D8C5', type: 'Casual', notes: '', isCoachingShirt: false, hasFront: false, hasBack: false };
    let frontUrl = draftOverride?.frontUrl || null, backUrl = draftOverride?.backUrl || null;

    FF.Utils.openModal({
      title: existing ? 'Edit Wardrobe Item' : 'Add Clothing (AI Auto-Sort)',
      bodyHtml: `
        <div class="stack-sm">
          <div id="ss-ai-banner" class="glass-subcard hidden"><span class="badge-pill badge-sage">AI Classified</span> <span id="ss-ai-msg" class="tiny-note"></span></div>
          <div class="form-group"><label class="form-label" for="ss-name">Item Name *</label><input id="ss-name" class="input-field" value="${FF.Utils.escapeHtml(item.name)}" placeholder="Auto-filled when you pick a photo"></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="ss-cat">Category</label><select id="ss-cat" class="input-field">${st.styleStudio.categories.map((c) => `<option value="${FF.Utils.escapeHtml(c)}" ${item.category === c ? 'selected' : ''}>${FF.Utils.escapeHtml(c)}</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label" for="ss-type">Type</label><input id="ss-type" class="input-field" value="${FF.Utils.escapeHtml(item.type)}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label" for="ss-cname">Colour Name</label><input id="ss-cname" class="input-field" value="${FF.Utils.escapeHtml(item.colorName)}"></div>
            <div class="form-group"><label class="form-label" for="ss-chex">Swatch</label><input type="color" id="ss-chex" class="input-field" style="height:42px;padding:4px;" value="${FF.Utils.escapeHtml(item.colorHex || '#8E9B80')}"></div>
          </div>
          <label class="switch-row"><span>Designated Coaching T-Shirt</span><span class="switch"><input type="checkbox" id="ss-coaching-tee" ${item.isCoachingShirt ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <div class="grid-2">
            <div class="glass-subcard stack-sm"><strong>Front Photo</strong><div id="ss-front-preview" class="tiny-note">No photo</div><input type="file" id="ss-front-file" accept="image/*" class="input-field"><div class="flex-center"><button type="button" class="btn btn-ghost btn-sm" id="ss-edit-front">Edit BG</button><button type="button" class="btn btn-danger btn-sm" id="ss-del-front">Remove</button></div></div>
            <div class="glass-subcard stack-sm"><strong>Back Photo</strong><div id="ss-back-preview" class="tiny-note">No photo</div><input type="file" id="ss-back-file" accept="image/*" class="input-field"><div class="flex-center"><button type="button" class="btn btn-ghost btn-sm" id="ss-edit-back">Edit BG</button><button type="button" class="btn btn-danger btn-sm" id="ss-del-back">Remove</button></div></div>
          </div>
          <div class="form-group"><label class="form-label" for="ss-notes">Notes</label><textarea id="ss-notes" class="input-field">${FF.Utils.escapeHtml(item.notes || '')}</textarea></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="ss-cancel">Cancel</button><button type="button" class="btn btn-primary" id="ss-save">Save Item</button>',
      onOpen: async (body, footer) => {
        const frontPrev = body.querySelector('#ss-front-preview'), backPrev = body.querySelector('#ss-back-preview');
        const drawPreview = (el, url, lbl) => { el.innerHTML = url ? `<img src="${url}" alt="${lbl}" style="width:90px;height:90px;object-fit:cover;border-radius:10px;">` : `No ${lbl} photo`; };
        if (!frontUrl && existing?.hasFront) frontUrl = await FF.Storage.getMedia(`${item.id}_front`);
        if (!backUrl && existing?.hasBack) backUrl = await FF.Storage.getMedia(`${item.id}_back`);
        drawPreview(frontPrev, frontUrl, 'front'); drawPreview(backPrev, backUrl, 'back');

        body.querySelector('#ss-front-file').addEventListener('change', async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          frontUrl = await fileToResizedDataUrl(f, true); drawPreview(frontPrev, frontUrl, 'front');
          body.querySelector('#ss-ai-banner').classList.remove('hidden');
          body.querySelector('#ss-ai-msg').textContent = 'AI analyzing garment...';
          const ai = await classifyClothingDataUrl(frontUrl);
          body.querySelector('#ss-cat').value = ai.category; body.querySelector('#ss-cat').dispatchEvent(new Event('change'));
          body.querySelector('#ss-type').value = ai.type; body.querySelector('#ss-cname').value = ai.colorName;
          const hexInp = body.querySelector('#ss-chex'); hexInp.value = ai.colorHex;
          if (hexInp.nextElementSibling?.classList.contains('ff-picker-trigger')) {
            hexInp.nextElementSibling.querySelector('.color-dot').style.background = ai.colorHex;
            hexInp.nextElementSibling.querySelector('.ff-picker-val').textContent = ai.colorHex;
          }
          if (!body.querySelector('#ss-name').value.trim()) body.querySelector('#ss-name').value = `${ai.colorName} ${ai.type}`;
          body.querySelector('#ss-ai-msg').textContent = ai.aiUsed ? `Detected ${ai.category} (${ai.type}) • ${ai.colorName}` : `Detected colour ${ai.colorName}`;
        });
        body.querySelector('#ss-back-file').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (!f) return; backUrl = await fileToResizedDataUrl(f, true); drawPreview(backPrev, backUrl, 'back'); });
        body.querySelector('#ss-del-front').addEventListener('click', () => { frontUrl = null; drawPreview(frontPrev, null, 'front'); });
        body.querySelector('#ss-del-back').addEventListener('click', () => { backUrl = null; drawPreview(backPrev, null, 'back'); });
        const readDraft = () => ({ id: item.id, name: body.querySelector('#ss-name').value, category: body.querySelector('#ss-cat').value, type: body.querySelector('#ss-type').value, colorName: body.querySelector('#ss-cname').value, colorHex: body.querySelector('#ss-chex').value, isCoachingShirt: body.querySelector('#ss-coaching-tee').checked, notes: body.querySelector('#ss-notes').value, frontUrl, backUrl });
        body.querySelector('#ss-edit-front').addEventListener('click', () => { const d = readDraft(); openBgEditorModal(`${item.id}_front`, frontUrl, (ed) => { d.frontUrl = ed; openItemModal(existing, d); }); });
        body.querySelector('#ss-edit-back').addEventListener('click', () => { const d = readDraft(); openBgEditorModal(`${item.id}_back`, backUrl, (ed) => { d.backUrl = ed; openItemModal(existing, d); }); });
        footer.querySelector('#ss-cancel').addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#ss-save').addEventListener('click', async () => {
          const name = body.querySelector('#ss-name').value.trim(); if (!name) { FF.Utils.showToast('Enter an item name.'); return; }
          if (frontUrl) await FF.Storage.saveMedia(`${item.id}_front`, frontUrl); else await FF.Storage.deleteMedia(`${item.id}_front`);
          if (backUrl) await FF.Storage.saveMedia(`${item.id}_back`, backUrl); else await FF.Storage.deleteMedia(`${item.id}_back`);
          const saved = { id: item.id, name, category: body.querySelector('#ss-cat').value, type: body.querySelector('#ss-type').value.trim() || 'Casual', colorName: body.querySelector('#ss-cname').value.trim() || 'Neutral', colorHex: body.querySelector('#ss-chex').value || '#E5D8C5', isCoachingShirt: body.querySelector('#ss-coaching-tee').checked, notes: body.querySelector('#ss-notes').value.trim(), hasFront: Boolean(frontUrl), hasBack: Boolean(backUrl) };
          FF.Storage.updateState((s) => { const idx = s.styleStudio.items.findIndex((x) => x.id === saved.id); if (idx >= 0) s.styleStudio.items[idx] = saved; else s.styleStudio.items.unshift(saved); });
          FF.Utils.closeModal(); FF.Utils.haptic?.(10); FF.Utils.showToast(`Saved into ${saved.category}.`); render();
        });
      }
    });
  }

  async function quickAiAutoImport(files) {
    if (!files || !files.length) return;
    FF.Utils.showToast(`AI classifying ${files.length} photo(s)...`);
    let count = 0;
    for (const f of Array.from(files)) {
      const dataUrl = await fileToResizedDataUrl(f, true), ai = await classifyClothingDataUrl(dataUrl), id = FF.Utils.uid('cloth');
      await FF.Storage.saveMedia(`${id}_front`, dataUrl);
      FF.Storage.updateState((s) => {
        if (!s.styleStudio.categories.includes(ai.category)) s.styleStudio.categories.push(ai.category);
        s.styleStudio.items.unshift({ id, name: `${ai.colorName} ${ai.type}`, category: ai.category, type: ai.type, colorName: ai.colorName, colorHex: ai.colorHex, isCoachingShirt: false, notes: 'Auto-classified by FocusFlow AI', hasFront: true, hasBack: false });
      });
      count++;
    }
    FF.Utils.haptic?.(14); FF.Utils.showToast(`AI added ${count} item(s).`); render();
  }

  async function fetchWeatherForCity(cityName) {
    if (!navigator.onLine) { latestWeather = { available: false, reason: 'Offline — skipping weather.' }; return latestWeather; }
    try {
      let lat = null, lon = null, label = cityName || 'Current Area';
      if (cityName?.trim()) {
        const geo = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName.trim())}&count=1`)).json();
        if (geo.results?.[0]) { lat = geo.results[0].latitude; lon = geo.results[0].longitude; label = `${geo.results[0].name}, ${geo.results[0].country || ''}`; }
      }
      if (lat === null && navigator.geolocation) await new Promise((res) => navigator.geolocation.getCurrentPosition((p) => { lat = p.coords.latitude; lon = p.coords.longitude; res(); }, () => res(), { timeout: 5000 }));
      if (lat === null) { latestWeather = { available: false, reason: 'Enter city or allow location.' }; return latestWeather; }
      const wData = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)).json();
      if (wData.current_weather) { latestWeather = { available: true, tempC: wData.current_weather.temperature, wind: wData.current_weather.windspeed, label }; return latestWeather; }
      latestWeather = { available: false, reason: 'No weather data.' }; return latestWeather;
    } catch (_) { latestWeather = { available: false, reason: 'Weather unavailable.' }; return latestWeather; }
  }

  function generateThreeOutfits(occasionText) {
    const st = FF.Storage.getState(), items = st.styleStudio.items || [];
    const tops = items.filter((i) => i.category === 'Tops'), bottoms = items.filter((i) => i.category === 'Bottoms'), shoes = items.filter((i) => i.category === 'Shoes'), accessories = items.filter((i) => i.category === 'Accessories'), outerwear = items.filter((i) => i.category === 'Outerwear');
    if (!tops.length || !bottoms.length) { FF.Utils.showToast('Add at least 1 Top and 1 Bottom first.'); return []; }

    const occ = (occasionText || 'Casual').toLowerCase(), isCoaching = occ.includes('coach'), isFormal = /formal|meeting|interview/.test(occ);
    const coachingTee = tops.find((t) => t.isCoachingShirt);
    const recentIds = new Set((st.styleStudio.outfitHistory || []).slice(0, 3).flatMap((h) => h.itemIds || []));
    const recentSigs = new Set((st.styleStudio.outfitHistory || []).slice(0, 6).map((h) => (h.itemIds || []).slice().sort().join('|')));
    const candidates = [], topPool = isCoaching && st.styleStudio.enforceCoachingRule && coachingTee ? [coachingTee] : tops;

    topPool.forEach((top) => bottoms.forEach((bot) => (shoes.length ? shoes : [null]).forEach((shoe) => {
      const acc = st.styleStudio.includeAccessories && accessories.length ? accessories[(top.name.length + bot.name.length) % accessories.length] : null;
      const needsLayer = latestWeather?.available && latestWeather.tempC < 19, layer = needsLayer && outerwear.length ? outerwear[0] : null;
      const picked = [top, bot, shoe, acc, layer].filter(Boolean), sig = picked.map((x) => x.id).sort().join('|');
      const harmony = colorHarmonyScore(top.colorHex, bot.colorHex);
      let score = harmony;
      if (recentSigs.has(sig)) score -= 40;
      picked.forEach((p) => { if (recentIds.has(p.id) && !p.isCoachingShirt) score -= 8; });
      if (st.styleStudio.trendInfluence > 60 && acc) score += 8;
      if (isFormal && /shirt|blazer|trouser|chino|oxford/i.test(`${top.type} ${bot.type}`)) score += 14;
      if (latestWeather?.available && latestWeather.tempC > 27 && hexToHsl(top.colorHex).l > 65) score += 7;
      const reasons = [`${harmony}% colour harmony`];
      if (latestWeather?.available) reasons.push(`${latestWeather.tempC}°C weather fit`);
      if (isCoaching && top.isCoachingShirt) reasons.push('Coaching rule');
      if (!recentSigs.has(sig)) reasons.push('Fresh combo');
      candidates.push({ id: FF.Utils.uid('out'), occasion: occasionText || 'Everyday', items: picked, score, reason: reasons.join(' • ') });
    })));

    candidates.sort((a, b) => b.score - a.score);
    const chosen = [], used = new Set();
    for (const c of candidates) { const sig = c.items.map((x) => x.id).sort().join('|'); if (!used.has(sig)) { used.add(sig); chosen.push(c); } if (chosen.length === 3) break; }
    lastGeneratedOutfits = chosen;
    return chosen;
  }

  // Offline Smart Wardrobe Analyst (works even without Gemini API key!)
  function buildLocalStylistReply(question, st) {
    const items = st.styleStudio.items || [];
    const byCat = { Tops: 0, Bottoms: 0, Shoes: 0, Accessories: 0, Outerwear: 0 };
    items.forEach((i) => { byCat[i.category] = (byCat[i.category] || 0) + 1; });
    const q = question.toLowerCase();

    if (/buy|new|shop|gap|missing|recommend/.test(q)) {
      const gaps = [];
      if (byCat.Tops < 3) gaps.push('2–3 versatile neutral Tops (Crisp White Oxford, Sage Linen Shirt, Charcoal Tee)');
      if (byCat.Bottoms < 2) gaps.push('Tailored Stone Chinos + Dark Indigo Straight Jeans (pair with 90% of tops)');
      if (byCat.Shoes < 1) gaps.push('Clean Ivory/White Minimalist Sneakers + Brown Loafers');
      if (byCat.Outerwear < 1) gaps.push('Lightweight Olive Overshirt or Charcoal Bomber for evenings');
      if (byCat.Accessories < 1) gaps.push('Classic leather-strap Watch & minimalist Sunglasses');
      return `Based on your current wardrobe (${items.length} pieces: ${byCat.Tops} Tops, ${byCat.Bottoms} Bottoms, ${byCat.Shoes} Shoes, ${byCat.Outerwear} Outerwear):\n\nRecommended next additions:\n• ${gaps.length ? gaps.join('\n• ') : 'Your core staples are well covered! Add a textured knit polo or suede loafers for variety.'}`;
    }

    if (/pair|match|colour|color/.test(q) && items.length >= 2) {
      const tops = items.filter((i) => i.category === 'Tops'), bots = items.filter((i) => i.category === 'Bottoms');
      if (tops.length && bots.length) {
        let best = { score: 0, t: tops[0], b: bots[0] };
        tops.forEach((t) => bots.forEach((b) => { const s = colorHarmonyScore(t.colorHex, b.colorHex); if (s > best.score) best = { score: s, t, b }; }));
        return `Your strongest colour match right now is **${best.t.name}** (${best.t.colorName}) + **${best.b.name}** (${best.b.colorName}) at ${best.score}% harmony!`;
      }
    }

    const outfits = items.length ? generateThreeOutfits(question) : [];
    if (outfits.length > 0) {
      return `Here is a quick combo from your wardrobe:\n• ${outfits[0].items.map((x) => x.name).join(' + ')}\n(${outfits[0].reason})\n\nTip: Add a free Gemini API key above for full conversational AI styling & shopping advice!`;
    }
    return `You currently have ${items.length} wardrobe piece(s). Upload a few photos with "AI Auto-Add Photos" above, or paste a free Gemini API key to ask custom styling questions!`;
  }

  async function sendStylistChatMessage(question) {
    const cleanQ = String(question || '').trim();
    if (!cleanQ) return;
    chatHistory.push({ role: 'user', text: cleanQ });
    chatHistory.push({ role: 'ai', text: 'Thinking...' });
    render();

    const st = FF.Storage.getState();
    const key = (st.styleStudio.geminiApiKey || '').trim();

    let reply = '';
    if (!key || !navigator.onLine) {
      reply = buildLocalStylistReply(cleanQ, st);
    } else {
      const wardrobeSummary = (st.styleStudio.items || []).map((i) => `${i.name} (${i.category}, ${i.colorName}, ${i.type}${i.isCoachingShirt ? ', Coaching Tee' : ''})`).join('; ');
      const weatherNote = latestWeather?.available ? `${latestWeather.tempC}°C in ${latestWeather.label}` : 'Unknown weather';
      const prompt = `You are FocusFlow StyleStudio's expert personal fashion stylist. User wardrobe: [${wardrobeSummary || 'empty'}]. Current weather: ${weatherNote}. Recent chat: ${chatHistory.slice(-6, -1).map((m) => `${m.role}: ${m.text}`).join('\n')}\nUser asks: ${cleanQ}\nRespond concisely with specific styling advice, colour harmony tips, or new clothing recommendations that complement what they already own.`;
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const json = await res.json();
        reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || buildLocalStylistReply(cleanQ, st);
      } catch (_) {
        reply = buildLocalStylistReply(cleanQ, st);
      }
    }

    chatHistory[chatHistory.length - 1] = { role: 'ai', text: reply };
    chatHistory = chatHistory.slice(-16);
    render();
    const box = document.getElementById('ss-chat-box');
    if (box) box.scrollTop = box.scrollHeight;
  }

  async function render() {
    const root = document.getElementById('view-styleStudio');
    if (!root) return;
    const st = FF.Storage.getState();
    const cats = ['All', ...(st.styleStudio.categories || [])];
    const items = (st.styleStudio.items || []).filter((i) => activeCategory === 'All' || i.category === activeCategory);
    const trendInf = Number(st.styleStudio.trendInfluence ?? 40);

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">StyleStudio</h2>
        <div class="flex-center" style="flex-wrap:wrap;">
          <label class="btn btn-sage btn-sm" style="cursor:pointer;">${FF.Icons.sparkle} AI Auto-Add Photos<input type="file" id="ss-ai-batch-inp" accept="image/*" multiple class="hidden"></label>
          <button type="button" class="btn btn-ghost btn-sm" id="ss-cats-btn">Categories</button>
          <button type="button" class="btn btn-primary" id="ss-add-item-btn">+ Add Item</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:0.85rem;">
        <div class="glass-card card-pad stack-sm">
          <h3>Step-by-Step Outfit Planner</h3>
          <div class="form-group"><label class="form-label" for="ss-occasion-inp">Occasion</label><input id="ss-occasion-inp" class="input-field" placeholder="e.g., Coaching, Study, Dinner" value="Study / Campus"></div>
          <div class="chip-group">
            <button type="button" class="chip-btn" data-occ="Coaching">Coaching</button>
            <button type="button" class="chip-btn" data-occ="Study / Campus">Study</button>
            <button type="button" class="chip-btn" data-occ="Casual">Casual</button>
            <button type="button" class="chip-btn" data-occ="Formal">Formal</button>
          </div>
          <div class="form-group" style="margin-top:0.35rem;">
            <label class="form-label" for="ss-trend-slider">Balance: Classic (${100 - trendInf}%) / Trend (${trendInf}%)</label>
            <input type="range" id="ss-trend-slider" min="0" max="100" value="${trendInf}">
          </div>
          <label class="switch-row"><span>Include Accessories</span><span class="switch"><input type="checkbox" id="ss-inc-acc" ${st.styleStudio.includeAccessories ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <label class="switch-row"><span>Enforce Coaching T-Shirt Rule</span><span class="switch"><input type="checkbox" id="ss-coach-rule" ${st.styleStudio.enforceCoachingRule ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <div class="flex-center">
            <input id="ss-city-inp" class="input-field" placeholder="City for weather..." value="${FF.Utils.escapeHtml(st.styleStudio.locationName || '')}">
            <button type="button" class="btn btn-ghost btn-sm" id="ss-weather-btn">${latestWeather?.available ? `${latestWeather.tempC}°C` : 'Weather'}</button>
          </div>
          <button type="button" class="btn btn-primary" id="ss-generate-btn">${FF.Icons.sparkle} Analyze &amp; Suggest 3 Outfits</button>
        </div>

        <!-- Full AI Stylist Chat Panel -->
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between">
            <h3>AI Stylist Chat</h3>
            <button type="button" class="btn btn-ghost btn-sm" id="ss-clear-chat">Clear</button>
          </div>
          <div class="chip-group">
            <button type="button" class="chip-btn" data-quick-ask="Suggest new clothes I should buy to upgrade my wardrobe">New clothes to buy</button>
            <button type="button" class="chip-btn" data-quick-ask="Style a sharp outfit from my clothes for tonight">Style tonight</button>
            <button type="button" class="chip-btn" data-quick-ask="Check my wardrobe gaps and best colour pairings">Wardrobe gaps</button>
          </div>
          <div id="ss-chat-box" class="ss-chat-box">
            ${chatHistory.map((m) => `<div class="ss-chat-msg ${m.role === 'user' ? 'user' : 'ai'}">${FF.Utils.escapeHtml(m.text)}</div>`).join('')}
          </div>
          <div class="flex-center">
            <input id="ss-ai-chat-q" class="input-field" placeholder="Ask about styling, new outfits, colours...">
            <button type="button" class="btn btn-primary btn-sm" id="ss-ai-chat-ask">Send</button>
          </div>
          <details class="tiny-note">
            <summary style="cursor:pointer;">Optional Free Gemini API Key (${st.styleStudio.geminiApiKey ? 'Connected' : 'Built-in Offline Stylist Active'})</summary>
            <div class="flex-center" style="margin-top:0.4rem;">
              <input type="password" id="ss-gemini-key" class="input-field" placeholder="Paste Gemini key (AIza...)" value="${FF.Utils.escapeHtml(st.styleStudio.geminiApiKey || '')}">
              <button type="button" class="btn btn-sage btn-sm" id="ss-save-gkey">Save</button>
            </div>
          </details>
        </div>
      </div>

      ${lastGeneratedOutfits.length > 0 ? `
        <div class="glass-card card-pad" style="margin-bottom:0.85rem;">
          <h3 style="margin-bottom:0.65rem;">AI Recommended Outfits</h3>
          <div class="grid-3">
            ${lastGeneratedOutfits.map((out, i) => `
              <div class="glass-subcard stack-sm">
                <div class="flex-between"><strong>Option ${i + 1}</strong><span class="badge-pill">${FF.Utils.escapeHtml(out.occasion)}</span></div>
                <ul style="margin:0;padding-left:1.1rem;font-size:0.88rem;">${out.items.map((it) => `<li><span class="color-dot" style="background:${FF.Utils.escapeHtml(it.colorHex)};"></span> ${FF.Utils.escapeHtml(it.name)}</li>`).join('')}</ul>
                <div class="tiny-note">${FF.Utils.escapeHtml(out.reason)}</div>
                <div class="flex-center"><button type="button" class="btn btn-primary btn-sm" data-wear-outfit="${i}">Wear Today</button><button type="button" class="btn btn-ghost btn-sm" data-save-outfit="${i}">Save</button></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="glass-card card-pad">
        <div class="flex-between" style="margin-bottom:0.75rem;">
          <h3>Wardrobe (${items.length})</h3>
          <div class="chip-group">${cats.map((c) => `<button type="button" class="chip-btn ${activeCategory === c ? 'active' : ''}" data-ss-cat="${FF.Utils.escapeHtml(c)}">${FF.Utils.escapeHtml(c)}</button>`).join('')}</div>
        </div>
        ${items.length === 0
          ? `<div class="glass-subcard" style="text-align:center;"><p class="muted-text">No clothing in this category yet. Tap "AI Auto-Add Photos" to classify automatically.</p></div>`
          : `<div class="wardrobe-grid">${items.map((it) => `<div class="glass-subcard wardrobe-card"><div class="wardrobe-img-box" data-img-slot="${it.id}"><span class="tiny-note">${it.hasFront ? 'Loading...' : 'No Photo'}</span></div><div style="padding-top:0.55rem;" class="stack-sm"><div class="flex-between"><strong>${FF.Utils.escapeHtml(it.name)}</strong>${it.isCoachingShirt ? '<span class="badge-pill">Coaching</span>' : ''}</div><div class="tiny-note"><span class="color-dot" style="background:${FF.Utils.escapeHtml(it.colorHex)};"></span> ${FF.Utils.escapeHtml(it.colorName)} • ${FF.Utils.escapeHtml(it.category)}</div><div class="flex-center"><button type="button" class="btn btn-ghost btn-sm" data-ss-edit="${it.id}">Edit</button><button type="button" class="btn btn-danger btn-sm" data-ss-del="${it.id}">Delete</button></div></div></div>`).join('')}</div>`}
      </div>
    `;

    items.forEach(async (it) => {
      if (!it.hasFront) return;
      const url = await FF.Storage.getMedia(`${it.id}_front`), slot = root.querySelector(`[data-img-slot="${it.id}"]`);
      if (slot && url) slot.innerHTML = `<img src="${url}" alt="${FF.Utils.escapeHtml(it.name)}">`;
    });

    root.querySelector('#ss-ai-batch-inp')?.addEventListener('change', (e) => quickAiAutoImport(e.target.files));
    root.querySelector('#ss-add-item-btn')?.addEventListener('click', () => openItemModal(null));
    root.querySelector('#ss-cats-btn')?.addEventListener('click', () => {
      FF.Utils.openModal({
        title: 'Wardrobe Categories',
        bodyHtml: `<div class="stack-sm"><div class="flex-center"><input id="new-sscat" class="input-field" placeholder="New category"><button type="button" class="btn btn-primary btn-sm" id="add-sscat">Add</button></div>${st.styleStudio.categories.map((c) => `<div class="glass-subcard flex-between"><span>${FF.Utils.escapeHtml(c)}</span><button type="button" class="btn btn-danger btn-sm" data-rm-sscat="${FF.Utils.escapeHtml(c)}">&times;</button></div>`).join('')}</div>`,
        onOpen: (body) => {
          body.querySelector('#add-sscat').addEventListener('click', () => { const v = body.querySelector('#new-sscat').value.trim(); if (v) FF.Storage.updateState((s) => { if (!s.styleStudio.categories.includes(v)) s.styleStudio.categories.push(v); }); FF.Utils.closeModal(); render(); });
          body.querySelectorAll('[data-rm-sscat]').forEach((b) => b.addEventListener('click', () => { FF.Storage.updateState((s) => { if (s.styleStudio.categories.length > 1) s.styleStudio.categories = s.styleStudio.categories.filter((x) => x !== b.dataset.rmSscat); }); FF.Utils.closeModal(); render(); }));
        }
      });
    });

    root.querySelectorAll('[data-ss-cat]').forEach((chip) => chip.addEventListener('click', () => { activeCategory = chip.dataset.ssCat; render(); }));
    root.querySelectorAll('[data-occ]').forEach((chip) => chip.addEventListener('click', () => { root.querySelector('#ss-occasion-inp').value = chip.dataset.occ; }));
    root.querySelector('#ss-trend-slider')?.addEventListener('change', (e) => { FF.Storage.updateState((s) => { s.styleStudio.trendInfluence = Number(e.target.value); }); render(); });
    root.querySelector('#ss-inc-acc')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.styleStudio.includeAccessories = e.target.checked; }));
    root.querySelector('#ss-coach-rule')?.addEventListener('change', (e) => FF.Storage.updateState((s) => { s.styleStudio.enforceCoachingRule = e.target.checked; }));
    root.querySelector('#ss-weather-btn')?.addEventListener('click', async () => { const city = root.querySelector('#ss-city-inp').value; FF.Storage.updateState((s) => { s.styleStudio.locationName = city; }); await fetchWeatherForCity(city); render(); });
    root.querySelector('#ss-save-gkey')?.addEventListener('click', () => { FF.Storage.updateState((s) => { s.styleStudio.geminiApiKey = root.querySelector('#ss-gemini-key').value.trim(); }); FF.Utils.showToast('Gemini key saved.'); render(); });
    root.querySelector('#ss-clear-chat')?.addEventListener('click', () => { chatHistory = [{ role: 'ai', text: 'Chat cleared! Ask me for new clothing ideas, styling, or colour tips.' }]; render(); });
    root.querySelectorAll('[data-quick-ask]').forEach((b) => b.addEventListener('click', () => sendStylistChatMessage(b.dataset.quickAsk)));
    root.querySelector('#ss-ai-chat-ask')?.addEventListener('click', () => sendStylistChatMessage(root.querySelector('#ss-ai-chat-q').value));
    root.querySelector('#ss-ai-chat-q')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendStylistChatMessage(e.target.value); });
    root.querySelector('#ss-generate-btn')?.addEventListener('click', () => { generateThreeOutfits(root.querySelector('#ss-occasion-inp').value); render(); });
    root.querySelectorAll('[data-wear-outfit]').forEach((b) => b.addEventListener('click', () => {
      const out = lastGeneratedOutfits[Number(b.dataset.wearOutfit)]; if (!out) return;
      const entry = { id: out.id, date: FF.Utils.todayStr(), occasion: out.occasion, itemIds: out.items.map((x) => x.id), itemNames: out.items.map((x) => x.name) };
      FF.Storage.updateState((s) => { s.styleStudio.wornToday = entry; s.styleStudio.outfitHistory.unshift(entry); s.styleStudio.outfitHistory = s.styleStudio.outfitHistory.slice(0, 24); });
      FF.Utils.haptic?.(12); FF.Utils.showToast('Set as today’s outfit!');
    }));
    root.querySelectorAll('[data-save-outfit]').forEach((b) => b.addEventListener('click', () => {
      const out = lastGeneratedOutfits[Number(b.dataset.saveOutfit)]; if (!out) return;
      FF.Storage.updateState((s) => { s.styleStudio.savedOutfits.unshift({ id: FF.Utils.uid('sout'), occasion: out.occasion, itemIds: out.items.map((x) => x.id), itemNames: out.items.map((x) => x.name), savedAt: FF.Utils.todayStr() }); });
      FF.Utils.showToast('Outfit saved.');
    }));
    root.querySelectorAll('[data-ss-edit]').forEach((b) => b.addEventListener('click', () => { const it = st.styleStudio.items.find((x) => x.id === b.dataset.ssEdit); if (it) openItemModal(it); }));
    root.querySelectorAll('[data-ss-del]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.ssDel, index = st.styleStudio.items.findIndex((x) => x.id === id); if (index < 0) return;
      const backup = JSON.parse(JSON.stringify(st.styleStudio.items[index]));
      FF.Storage.updateState((s) => { s.styleStudio.items = s.styleStudio.items.filter((x) => x.id !== id); });
      render();
      FF.Utils.showUndoToast(`Removed "${backup.name}"`, () => { FF.Storage.updateState((s) => { s.styleStudio.items.splice(Math.min(index, s.styleStudio.items.length), 0, backup); }); render(); });
    }));
  }

  FF.StyleStudio = { render, openItemModal, generateThreeOutfits };
})();
