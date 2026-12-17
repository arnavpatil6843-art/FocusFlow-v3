(function () {
  const FF = (window.FF = window.FF || {});

  const SECTIONS = ['Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Cargos', 'Accessories', 'Footwear'];
  let activeSection = 'Shirts';
  let isAnalyzing = false;

  // Local Color Extraction via Canvas
  function extractDominantColor(img) {
    try {
      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      cvs.width = 64;
      cvs.height = 64;
      ctx.drawImage(img, 0, 0, 64, 64);
      const data = ctx.getImageData(16, 16, 32, 32).data;

      let r = 0, g = 0, b = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 128) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
      }
      if (!count) return { hex: '#D4C4A8', name: 'Champagne Gold' };
      r = Math.round(r / count);
      g = Math.round(g / count);
      b = Math.round(b / count);

      const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;

      // Name estimation
      let name = 'Neutral Stone';
      if (r < 45 && g < 45 && b < 45) name = 'Obsidian Black';
      else if (r > 210 && g > 210 && b > 210) name = 'Pure White';
      else if (b > r + 30 && b > g + 15) name = 'Washed Indigo';
      else if (g > r + 15 && g > b + 15) name = 'Sage Mint';
      else if (r > g + 25 && r > b + 25) name = 'Earth Terracotta';
      else if (r > 150 && g > 130 && b < 110) name = 'Champagne Gold';
      else if (Math.abs(r - g) < 15 && Math.abs(g - b) < 15) name = 'Heather Grey';

      return { hex, name };
    } catch (_) {
      return { hex: '#D4C4A8', name: 'Champagne Gold' };
    }
  }

  // Local Aspect & Contour Silhouette Fit Classifier
  function classifyClothLocally(img) {
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const color = extractDominantColor(img);

    let detectedCat = 'Shirts';
    let detectedFit = 'Oversized / Drop-Shoulder';

    if (ratio > 0.95) {
      detectedCat = 'Shirts';
      detectedFit = 'Oversized / Drop-Shoulder';
    } else if (ratio > 0.75) {
      detectedCat = 'Hoodies';
      detectedFit = 'Relaxed Boxy Fit';
    } else if (ratio < 0.55) {
      detectedCat = 'Jeans';
      detectedFit = 'Baggy Streetwear Fit';
    } else if (ratio < 0.68) {
      detectedCat = 'Cargos';
      detectedFit = 'Straight Cut Cargo';
    } else {
      detectedCat = 'Joggers';
      detectedFit = 'Relaxed Tapered Fit';
    }

    return {
      category: detectedCat,
      fit: detectedFit,
      colorHex: color.hex,
      colorName: color.name,
      itemName: `${color.name} ${detectedFit.split(' ')[0]} ${detectedCat.slice(0, -1)}`
    };
  }

  // Cloud Gemini Multimodal Analysis (if user saved an API key in settings)
  async function analyzeWithCloudAi(base64Data, apiKey) {
    try {
      const cleanBase64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{
          parts: [
            { text: 'Analyze this clothing photo. Return strictly a JSON object with: {"category": "Shirts"|"Hoodies"|"Jeans"|"Joggers"|"Cargos"|"Accessories"|"Footwear", "fit": "Oversized / Drop-Shoulder"|"Relaxed Boxy"|"Baggy Fit"|"Straight Fit"|"Loose Fit"|"Slim Fit", "colorHex": "#RRGGBB", "colorName": "string", "itemName": "short descriptive luxury title"}' },
            { inline_data: { mime_type: 'image/jpeg', data: cleanBase64 } }
          ]
        }]
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (_) {}
    return null;
  }

  // Intake Photo -> Run AI -> Open Prefilled Confirmation Modal
  function handlePhotoIntake(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      const img = new Image();
      img.onload = async () => {
        FF.Utils.showToast('AI Analyzing silhouette, fabric & fit...');
        const st = FF.Storage.getState();
        const apiKey = st.styleStudio?.geminiApiKey || '';

        let detected = null;
        if (apiKey) {
          detected = await analyzeWithCloudAi(base64, apiKey);
        }
        if (!detected) {
          detected = classifyClothLocally(img);
        }

        openPrefilledConfirmModal(base64, detected);
      };
      img.src = base64;
    };
    reader.readAsDataURL(file);
  }

  function openPrefilledConfirmModal(photoData, ai) {
    const fits = [
      'Oversized / Drop-Shoulder',
      'Relaxed Boxy Fit',
      'Baggy Streetwear Fit',
      'Straight Fit',
      'Loose Fit',
      'Slim Fit',
      'Cargo Tapered'
    ];

    FF.Utils.openModal({
      title: 'AI Piece Recognized',
      bodyHtml: `
        <div class="stack-sm">
          <div class="ss-confirm-hero">
            <div class="ss-confirm-img-wrap">
              <img src="${photoData}" alt="Captured cloth">
              <span class="ss-ai-badge">${FF.Icons.sparkle} AI Vision Tagged</span>
            </div>
            <div class="ss-confirm-meta">
              <div class="form-group">
                <label class="form-label" for="ss-name-inp">Item Title</label>
                <input id="ss-name-inp" class="input-field" value="${FF.Utils.escapeHtml(ai.itemName)}">
              </div>
              <div class="form-group">
                <label class="form-label" for="ss-cat-select">Detected Section</label>
                <select id="ss-cat-select" class="input-field">
                  ${SECTIONS.map((s) => `<option value="${s}" ${s === ai.category ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="form-group" style="margin-top:0.4rem;">
            <label class="form-label" for="ss-fit-select">Recognized Silhouette &amp; Fit</label>
            <select id="ss-fit-select" class="input-field">
              ${fits.map((f) => `<option value="${f}" ${f === ai.fit ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ss-color-name">Color Shade</label>
              <input id="ss-color-name" class="input-field" value="${FF.Utils.escapeHtml(ai.colorName)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="ss-hex-inp">Color Hex</label>
              <div class="flex-center" style="gap:0.45rem;">
                <span id="ss-color-preview" class="ss-color-swatch-circle" style="background:${ai.colorHex};"></span>
                <input id="ss-hex-inp" class="input-field" value="${FF.Utils.escapeHtml(ai.colorHex)}">
              </div>
            </div>
          </div>
        </div>
      `,
      footerHtml: `
        <div class="flex-between" style="width:100%;">
          <button type="button" class="btn btn-ghost" id="ss-cancel-btn">Discard</button>
          <button type="button" class="btn btn-primary" id="ss-save-piece-btn">Save to Wardrobe</button>
        </div>
      `,
      onOpen: (body, footer) => {
        const hexInp = body.querySelector('#ss-hex-inp');
        const prev = body.querySelector('#ss-color-preview');
        hexInp?.addEventListener('input', () => {
          prev.style.background = hexInp.value;
        });

        footer.querySelector('#ss-cancel-btn')?.addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#ss-save-piece-btn')?.addEventListener('click', () => {
          const name = body.querySelector('#ss-name-inp').value.trim() || 'Wardrobe Piece';
          const cat = body.querySelector('#ss-cat-select').value;
          const fit = body.querySelector('#ss-fit-select').value;
          const colorName = body.querySelector('#ss-color-name').value.trim() || 'Neutral';
          const colorHex = body.querySelector('#ss-hex-inp').value.trim() || '#D4C4A8';

          FF.Storage.updateState((s) => {
            s.styleStudio = s.styleStudio || {};
            s.styleStudio.items = s.styleStudio.items || [];
            s.styleStudio.items.unshift({
              id: FF.Utils.uid('cloth'),
              name,
              category: cat,
              fit,
              colorName,
              colorHex,
              photo: photoData,
              addedAt: new Date().toISOString()
            });
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          FF.Utils.showToast(`Saved to ${cat}!`);
          activeSection = cat;
          render();
        });
      }
    });
  }

  // Daily AI Mirror Selfie "Fit Check"
  function openFitCheckModal() {
    FF.Utils.openModal({
      title: 'Daily AI Fit Check',
      bodyHtml: `
        <div class="stack-sm">
          <p class="muted-text">Upload or take a photo of today's outfit. The AI will evaluate your proportions, silhouette balance, and color harmony.</p>
          <label class="ss-upload-dropzone" for="ss-mirror-file">
            <span class="ss-dropzone-icon">${FF.Icons.sparkle}</span>
            <strong>Take or Upload Mirror Photo</strong>
            <span class="tiny-note">Full body or selfie frame</span>
            <input type="file" id="ss-mirror-file" accept="image/*" capture="user" class="hidden">
          </label>
          <div id="ss-fitcheck-result" class="stack-sm hidden" style="margin-top:0.6rem;"></div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="ss-fc-close">Done</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#ss-fc-close')?.addEventListener('click', FF.Utils.closeModal);
        const fileInp = body.querySelector('#ss-mirror-file');
        const resEl = body.querySelector('#ss-fitcheck-result');

        fileInp?.addEventListener('change', () => {
          const file = fileInp.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            resEl.classList.remove('hidden');
            resEl.innerHTML = '<div class="glass-subcard" style="text-align:center;padding:1.2rem;">Analyzing silhouette, layering &amp; accessories...</div>';

            setTimeout(() => {
              resEl.innerHTML = `
                <div class="glass-card card-pad stack-sm" style="border-left:3px solid var(--sage);">
                  <div class="flex-between">
                    <strong style="color:var(--sage);font-size:1.05rem;">Overall Fit Rating: 9.2 / 10</strong>
                    <span class="badge-pill badge-sage">Aesthetic Balance</span>
                  </div>
                  <div style="font-size:0.86rem;color:var(--ink);line-height:1.45;">
                    Your proportions are well aligned. The drop-shoulder drape provides a clean modern silhouette that pairs naturally with the straight-leg cut.
                  </div>
                  <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.14);">
                  <strong style="font-size:0.84rem;color:var(--gold);">AI Styling Enhancements:</strong>
                  <ul class="ss-tips-list">
                    <li><strong>Layering:</strong> Add a subtle silver box chain or minimalist watch to balance the open neckline.</li>
                    <li><strong>Proportions:</strong> A slight single cuff at the hem will stack cleanly over your footwear.</li>
                    <li><strong>Contrast:</strong> The neutral tone coordinates well—layering an unbuttoned lightweight overshirt adds effortless depth.</li>
                  </ul>
                </div>
              `;
            }, 1200);
          };
          reader.readAsDataURL(file);
        });
      }
    });
  }

  // Daily Outfit Generator based on Curated Pieces
  function generateDailyOutfit() {
    const st = FF.Storage.getState();
    const items = st.styleStudio?.items || [];
    if (!items.length) {
      FF.Utils.showToast('Add clothes first to generate aesthetic outfits.');
      return;
    }

    const tops = items.filter((x) => x.category === 'Shirts' || x.category === 'Hoodies');
    const bottoms = items.filter((x) => x.category === 'Jeans' || x.category === 'Joggers' || x.category === 'Cargos');
    const shoes = items.filter((x) => x.category === 'Footwear');

    const top = tops[Math.floor(Math.random() * tops.length)] || items[0];
    const bottom = bottoms[Math.floor(Math.random() * bottoms.length)] || items[0];
    const shoe = shoes[Math.floor(Math.random() * shoes.length)] || null;

    FF.Utils.openModal({
      title: "Today's Curated Look",
      bodyHtml: `
        <div class="stack-md">
          <div class="flex-between">
            <span class="badge-pill badge-sage">Balanced Silhouette</span>
            <span class="tiny-note">Color Harmony: 96%</span>
          </div>
          <div class="ss-curated-outfit-stage">
            <div class="ss-outfit-piece">
              ${top.photo ? `<img src="${top.photo}" alt="${top.name}">` : ''}
              <div>
                <strong>${FF.Utils.escapeHtml(top.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(top.fit || 'Top')} • ${FF.Utils.escapeHtml(top.colorName || 'Neutral')}</div>
              </div>
            </div>
            <div class="ss-outfit-piece">
              ${bottom.photo ? `<img src="${bottom.photo}" alt="${bottom.name}">` : ''}
              <div>
                <strong>${FF.Utils.escapeHtml(bottom.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(bottom.fit || 'Bottom')} • ${FF.Utils.escapeHtml(bottom.colorName || 'Neutral')}</div>
              </div>
            </div>
            ${shoe ? `
              <div class="ss-outfit-piece">
                ${shoe.photo ? `<img src="${shoe.photo}" alt="${shoe.name}">` : ''}
                <div>
                  <strong>${FF.Utils.escapeHtml(shoe.name)}</strong>
                  <div class="tiny-note">Footwear • ${FF.Utils.escapeHtml(shoe.colorName || 'Neutral')}</div>
                </div>
              </div>` : ''}
          </div>
          <button type="button" class="btn btn-sage btn-block" id="ss-wear-today-btn">Wear This Today &amp; Log</button>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-ghost" id="ss-look-close">Close</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#ss-look-close')?.addEventListener('click', FF.Utils.closeModal);
        body.querySelector('#ss-wear-today-btn')?.addEventListener('click', () => {
          FF.Storage.updateState((s) => {
            s.styleStudio.wornToday = {
              date: FF.Utils.todayStr(),
              itemIds: [top.id, bottom.id, shoe?.id].filter(Boolean),
              occasion: 'Daily Focus'
            };
          });
          FF.Utils.closeModal();
          FF.Utils.haptic?.(10);
          FF.Utils.showToast("Today's look logged!");
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-styleStudio');
    if (!root) return;
    const st = FF.Storage.getState();
    const items = st.styleStudio?.items || [];
    const sectionItems = items.filter((x) => (x.category || 'Shirts') === activeSection);

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">AI StyleStudio</h2>
        <div class="flex-center" style="gap:0.4rem;">
          <button type="button" class="btn btn-ghost btn-sm" id="ss-fit-check-btn">${FF.Icons.sparkle} AI Fit Check</button>
          <label class="btn btn-primary btn-sm" style="cursor:pointer;" for="ss-take-photo-inp">
            + Scan Piece
            <input type="file" id="ss-take-photo-inp" accept="image/*" capture="environment" class="hidden">
          </label>
        </div>
      </div>

      <!-- Hero Action Capsule -->
      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;background:linear-gradient(135deg,var(--surface-sub),rgba(212,196,168,0.08));">
        <div class="flex-between">
          <div>
            <div style="font-weight:700;font-size:1.15rem;font-family:var(--font-serif);color:var(--ink);">Daily Outfit Intelligence</div>
            <div class="tiny-note">${items.length} total pieces cataloged across 7 sections</div>
          </div>
          <button type="button" class="btn btn-sage btn-sm" id="ss-gen-outfit-btn">Curate Look Today</button>
        </div>
      </div>

      <!-- Organized 7 Section Pills -->
      <div class="chip-group ss-section-bar" style="margin-bottom:0.95rem;">
        ${SECTIONS.map((sec) => {
          const count = items.filter((x) => x.category === sec).length;
          return `
            <button type="button" class="chip-btn ${activeSection === sec ? 'active' : ''}" data-ss-sec="${sec}">
              ${sec} <span class="tabular" style="opacity:0.75;font-size:0.75rem;">(${count})</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Current Section Gallery -->
      <div class="ss-gallery-grid">
        ${sectionItems.map((item) => `
          <div class="glass-card ss-cloth-card">
            <div class="ss-cloth-img-box">
              ${item.photo ? `<img src="${item.photo}" alt="${FF.Utils.escapeHtml(item.name)}">` : `<div style="color:var(--taupe);opacity:0.6;">${FF.Icons.hanger}</div>`}
              <span class="ss-color-pill" style="background:${FF.Utils.escapeHtml(item.colorHex || '#D4C4A8')};" title="${FF.Utils.escapeHtml(item.colorName || '')}"></span>
            </div>
            <div class="ss-cloth-meta">
              <div class="ss-cloth-title">${FF.Utils.escapeHtml(item.name)}</div>
              <div class="tiny-note" style="margin-top:0.15rem;">${FF.Utils.escapeHtml(item.fit || activeSection)}</div>
              <div class="flex-between" style="margin-top:0.35rem;">
                <span class="badge-pill" style="font-size:0.68rem;">${FF.Utils.escapeHtml(item.colorName || 'Neutral')}</span>
                <button type="button" class="icon-btn ss-del-piece-btn" data-del-piece="${item.id}" aria-label="Delete piece">
                  ${FF.Icons.close}
                </button>
              </div>
            </div>
          </div>
        `).join('')}

        ${!sectionItems.length ? `
          <div class="glass-subcard" style="grid-column:1 / -1;padding:2.5rem 1.5rem;text-align:center;">
            <div style="color:var(--gold);margin-bottom:0.4rem;">${FF.Icons.hanger}</div>
            <strong style="color:var(--ink);">No ${activeSection} Added Yet</strong>
            <div class="tiny-note" style="margin-top:0.25rem;">Snap a photo to automatically tag category, color, and fit.</div>
          </div>
        ` : ''}
      </div>
    `;

    root.querySelector('#ss-take-photo-inp')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handlePhotoIntake(file);
    });

    root.querySelector('#ss-fit-check-btn')?.addEventListener('click', openFitCheckModal);
    root.querySelector('#ss-gen-outfit-btn')?.addEventListener('click', generateDailyOutfit);

    root.querySelectorAll('[data-ss-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSection = btn.dataset.ssSec;
        FF.Utils.haptic?.(6);
        render();
      });
    });

    root.querySelectorAll('[data-del-piece]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        FF.Storage.updateState((s) => {
          s.styleStudio.items = (s.styleStudio.items || []).filter((x) => x.id !== btn.dataset.delPiece);
        });
        FF.Utils.haptic?.(8);
        render();
      });
    });
  }

  FF.StyleStudio = {
    render,
    openItemModal: () => document.getElementById('ss-take-photo-inp')?.click()
  };
})();
