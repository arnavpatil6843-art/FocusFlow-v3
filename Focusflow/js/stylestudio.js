(function () {
  const FF = (window.FF = window.FF || {});

  function openItemModal() {
    FF.Utils.openModal({
      title: 'Add Wardrobe Piece',
      bodyHtml: `
        <div class="stack-sm">
          <div class="form-group">
            <label class="form-label" for="ws-item-name">Piece Name *</label>
            <input id="ws-item-name" class="input-field" placeholder="e.g., Cashmere Knit Sweater" autocomplete="off" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ws-item-cat">Category</label>
              <select id="ws-item-cat" class="input-field">
                <option value="Tops">Tops</option>
                <option value="Bottoms">Bottoms</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Shoes">Shoes</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ws-item-color">Primary Tone</label>
              <input type="text" id="ws-item-color" class="input-field" value="#D4C4A8" placeholder="#D4C4A8">
            </div>
          </div>
        </div>
      `,
      footerHtml: '<button type="button" class="btn btn-primary" id="ws-save-btn">Save Piece</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#ws-save-btn')?.addEventListener('click', () => {
          const name = body.querySelector('#ws-item-name').value.trim();
          if (!name) { FF.Utils.showToast('Please enter an item name'); return; }

          FF.Storage.updateState((s) => {
            s.styleStudio.items = s.styleStudio.items || [];
            s.styleStudio.items.unshift({
              id: FF.Utils.uid('wardrobe'),
              name,
              category: body.querySelector('#ws-item-cat').value,
              colorHex: body.querySelector('#ws-item-color').value.trim() || '#D4C4A8',
              addedAt: new Date().toISOString()
            });
          });

          FF.Utils.closeModal();
          FF.Utils.haptic?.(8);
          FF.Utils.showToast('Wardrobe piece added.');
          render();
        });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-styleStudio');
    if (!root) return;
    const st = FF.Storage.getState();
    const items = st.styleStudio?.items || [];

    root.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">AI StyleStudio</h2>
        <button type="button" class="btn btn-primary btn-sm" id="ws-add-item-btn">+ Add Piece</button>
      </div>

      <div class="glass-card card-pad stack-sm" style="margin-bottom:0.95rem;">
        <div class="flex-between">
          <div>
            <strong style="font-size:1.1rem;">Wardrobe Capsule</strong>
            <div class="tiny-note">Cataloged pieces for aesthetic daily styling</div>
          </div>
          <span class="badge-pill">${items.length} items</span>
        </div>
      </div>

      <div class="grid-3">
        ${items.map((it) => `
          <div class="glass-card card-pad stack-sm" style="border-top:3px solid ${FF.Utils.escapeHtml(it.colorHex)};">
            <div class="flex-between">
              <strong style="font-size:0.95rem;">${FF.Utils.escapeHtml(it.name)}</strong>
              <span class="badge-pill">${FF.Utils.escapeHtml(it.category)}</span>
            </div>
            <div class="flex-center" style="gap:0.4rem;margin-top:0.25rem;">
              <span style="width:14px;height:14px;border-radius:50%;background:${FF.Utils.escapeHtml(it.colorHex)};display:inline-block;border:1px solid rgba(255,255,255,0.3);"></span>
              <span class="tiny-note">${FF.Utils.escapeHtml(it.colorHex)}</span>
            </div>
          </div>
        `).join('') || '<p class="muted-text" style="grid-column:span 3;padding:1.5rem 0;text-align:center;">No wardrobe pieces added yet. Tap "+ Add Piece" to curate your looks.</p>'}
      </div>
    `;

    root.querySelector('#ws-add-item-btn')?.addEventListener('click', openItemModal);
  }

  FF.StyleStudio = { render, openItemModal };
})();
