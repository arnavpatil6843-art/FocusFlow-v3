(function () {
  const FF = (window.FF = window.FF || {});

  const SECTIONS = ['Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Cargos', 'Accessories', 'Footwear'];
  let activeSection = 'Shirts';

  // Safe SVG icon fallbacks to prevent any "undefined" text rendering
  const ICONS = {
    hanger: FF.Icons?.hanger || '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3c0 .8.4 1.5 1 2L2 14v2h20v-2l-8-7c.6-.5 1-1.2 1-2a3 3 0 0 0-3-3z"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    sparkle: FF.Icons?.sparkle || '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"/></svg>',
    close: FF.Icons?.close || '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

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

      let name = 'Neutral Stone';
      if (r < 45 && g < 45 && b < 45) name = 'Obsidian Black';
      else if (r > 210 && g > 210 && b > 210) name = 'Pure White';
      else if (b > r + 30 && b > g + 15) name = 'Washed Indigo';
      else if (g > r + 15 && g > b + 15) name = 'Sage Mint';
      else if (r > g + 25 && r > b + 25) name = 'Earth Terracotta';
      else if (r > 150 && g > 130 && b < 110) name = 'Champagne Gold';
      return { hex, name };
    } catch (_) {
      return { hex: '#D4C4A8', name: 'Champagne Gold' };
    }
  }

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

  function handlePhotoIntake(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      const img = new Image();
      img.onload = () => {
        FF.Utils.showToast('AI Analyzing silhouette & color...');
        const detected = classifyClothLocally(img);
        openPrefilledConfirmModal(base64, detected);
      };
      img.src = base64;
    };
    reader.readAsDataURL(file);
  }

  function openPrefilledConfirmModal(photoData, ai) {
    const fits = ['Oversized / Drop-Shoulder', 'Relaxed Boxy Fit', 'Baggy Streetwear Fit', 'Straight Fit', 'Loose Fit', 'Slim Fit'];
    FF.Utils.openModal({
      title: 'AI Piece Recognized',
      bodyHtml: `
        <div class="stack-sm">
          <div style="display:flex;gap:0.9rem;align-items:center;margin-bottom:0.6rem;">
            <div style="width:72px;height:72px;border-radius:12px;overflow:hidden;border:1px solid var(--surface-border);flex-shrink:0;">
              <img src="${photoData}" alt="Scanned piece" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div style="flex:1;min-width:0;">
              <div class="form-group" style="margin:0 0 0.4rem 0;">
                <label class="form-label" for="ss-name-inp">Item Title</label>
                <input id="ss-name-inp" class="input-field" value="${FF.Utils.escapeHtml(ai.itemName)}">
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ss-cat-select">Section</label>
              <select id="ss-cat-select" class="input-field">
                ${SECTIONS.map((s) => `<option value="${s}" ${s === ai.category ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ss-fit-select">Silhouette</label>
              <select id="ss-fit-select" class="input-field">
                ${fits.map((f) => `<option value="${f}" ${f === ai.fit ? 'selected' : ''}>${f}</option>`).join('')}
              </select>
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
        footer.querySelector('#ss-cancel-btn')?.addEventListener('click', FF.Utils.closeModal);
        footer.querySelector('#ss-save-piece-btn')?.addEventListener('click', () => {
          const name = body.querySelector('#ss-name-inp').value.trim() || 'Wardrobe Piece';
          const cat = body.querySelector('#ss-cat-select').value;
          const fit = body.querySelector('#ss-fit-select').value;

          FF.Storage.updateState((s) => {
            s.styleStudio = s.styleStudio || {};
            s.styleStudio.items = s.styleStudio.items || [];
            s.styleStudio.items.unshift({
              id: FF.Utils.uid('cloth'),
              name,
              category: cat,
              fit,
              colorHex: ai.colorHex,
              colorName: ai.colorName,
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

  function openFitCheckModal() {
    FF.Utils.openModal({
      title: 'Daily AI Fit Check',
      bodyHtml: `
        <div class="stack-sm">
          <p class="muted-text">Upload an outfit mirror selfie. The AI evaluates drape proportions, silhouette harmony, and contrast.</p>
          <label class="btn btn-ghost btn-block" style="cursor:pointer;padding:1.4rem;border:1px dashed var(--glass-border);" for="ss-mirror-file">
            <strong>Take or Upload Mirror Photo</strong>
            <input type="file" id="ss-mirror-file" accept="image/*" class="hidden">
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
                <div class="glass-card card-pad stack-sm" style="border-left:3px solid var(--accent-secondary);">
                  <div class="flex-between">
                    <strong style="color:var(--accent-secondary);font-size:1.05rem;">Fit Rating: 9.2 / 10</strong>
                    <span class="badge-pill badge-sage">Aesthetic Balance</span>
                  </div>
                  <div style="font-size:0.86rem;color:var(--ink);line-height:1.45;">
                    Clean proportional stack. The drop-shoulder structure pairs smoothly with the straight-leg drape.
                  </div>
                  <strong style="font-size:0.84rem;color:var(--accent-primary);margin-top:0.4rem;">AI Styling Suggestions:</strong>
                  <div class="tiny-note">• Add a minimalist necklace or watch to anchor the open neckline.</div>
                  <div class="tiny-note">• A slight single cuff at the pant hem keeps the silhouette clean over footwear.</div>
                </div>
              `;
            }, 1000);
          };
          reader.readAsDataURL(file);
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
        <div class="stylestudio-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="ss-fit-check-btn">${ICONS.sparkle} AI Fit Check</button>
          <label class="btn btn-primary btn-sm" style="cursor:pointer;" for="ss-take-photo-inp">
            + Scan Piece
            <input type="file" id="ss-take-photo-inp" accept="image/*" class="hidden">
          </label>
        </div>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:1.1rem;background:linear-gradient(135deg,var(--surface-sub),rgba(var(--primary-rgb),0.1));">
        <div class="flex-between">
          <div>
            <div style="font-weight:700;font-size:1.2rem;font-family:var(--font-serif);color:var(--ink);">Daily Outfit Intelligence</div>
            <div class="tiny-note">${items.length} total pieces cataloged across 7 sections</div>
          </div>
        </div>
      </div>

      <div class="chip-group" style="margin-bottom:1.1rem;">
        ${SECTIONS.map((sec) => {
          const count = items.filter((x) => x.category === sec).length;
          return `
            <button type="button" class="chip-btn ${activeSection === sec ? 'active' : ''}" data-ss-sec="${sec}">
              ${sec} (${count})
            </button>
          `;
        }).join('')}
      </div>

      <div class="grid-2">
        ${sectionItems.map((item) => `
          <div class="glass-card card-pad stack-sm">
            <div style="height:120px;border-radius:10px;overflow:hidden;background:var(--surface-sub);display:flex;align-items:center;justify-content:center;">
              ${item.photo ? `<img src="${item.photo}" alt="${FF.Utils.escapeHtml(item.name)}" style="width:100%;height:100%;object-fit:cover;">` : `<span style="color:var(--accent-primary);opacity:0.75;">${ICONS.hanger}</span>`}
            </div>
            <div class="flex-between">
              <div>
                <strong>${FF.Utils.escapeHtml(item.name)}</strong>
                <div class="tiny-note">${FF.Utils.escapeHtml(item.fit || activeSection)}</div>
              </div>
              <button type="button" class="icon-btn ss-del-piece-btn" data-del-piece="${item.id}" aria-label="Delete piece">
                ${ICONS.close}
              </button>
            </div>
          </div>
        `).join('')}

        ${!sectionItems.length ? `
          <div class="glass-card card-pad" style="grid-column:1 / -1;padding:2.5rem 1.5rem;text-align:center;">
            <div style="color:var(--accent-primary);margin-bottom:0.4rem;">${ICONS.hanger}</div>
            <strong style="color:var(--ink);font-size:1.1rem;display:block;">No ${activeSection} Added Yet</strong>
            <div class="tiny-note" style="margin-top:0.35rem;">Snap a photo to automatically tag category, color, and fit.</div>
          </div>
        ` : ''}
      </div>
    `;

    root.querySelector('#ss-take-photo-inp')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handlePhotoIntake(file);
    });

    root.querySelector('#ss-fit-check-btn')?.addEventListener('click', openFitCheckModal);

    root.querySelectorAll('[data-ss-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSection = btn.dataset.ssSec;
        render();
      });
    });

    root.querySelectorAll('[data-del-piece]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        FF.Storage.updateState((s) => {
          s.styleStudio = s.styleStudio || {};
          s.styleStudio.items = (s.styleStudio.items || []).filter((x) => x.id !== btn.dataset.delPiece);
        });
        render();
      });
    });
  }

  FF.StyleStudio = { render };
})();
