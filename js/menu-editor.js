// ===== MENU EDITOR =====
//
// Modal pracuje na lokálním DRAFTu (`_menuEditorDraft`) — všechny in-modal změny
// (add/remove/sort/edit/comment) mění draft, ne živý APP.model.menu. Teprve
// `confirmMenuEditor()` aplikuje draft do modelu, pushne undo snapshot a zavolá
// renderCanvas. Cancel/overlay-click jen zahodí draft → model zůstane beze změny.
//
// DOM inputy (code/text/enabled) jsou ne-bound — synchronizují se do draftu
// těsně před každou operací, která re-renderuje seznam (add/remove/sort/confirm).
// Komentář se zapisuje do draftu live přes `_onMenuCommentInput`, protože textarea
// vidí menší rozsah re-renderů.

let _menuEditorDraft = null;

function _onMenuCommentInput(e) {
  if (!_menuEditorDraft) return;
  const area = e.target.closest('.mi-comment-area');
  if (!area) return;
  const idx = parseInt(area.dataset.idx, 10);
  const val = e.target.value;
  if (!_menuEditorDraft.menuItems[idx]) return;
  _menuEditorDraft.menuItems[idx].comment = val.trim() ? val : null;
  const btn = area.closest('.menu-item-row').querySelector('.mi-comment-btn');
  btn.classList.toggle('has-comment', !!val.trim());
  btn.title = val;
}

function _syncMenuDraftFromForm() {
  // Sebere rozeditované hodnoty z DOM rows zpět do draftu, aby je následující
  // re-render (po add/remove/sort) nezahodil.
  if (!_menuEditorDraft) return;
  const rows = document.querySelectorAll('#menu-items-list .menu-item-row');
  rows.forEach(row => {
    const idx = parseInt(row.dataset.idx, 10);
    const item = _menuEditorDraft.menuItems[idx];
    if (!item) return;
    const codeEl = row.querySelector('[data-f=code]');
    const textEl = row.querySelector('[data-f=text]');
    const enEl   = row.querySelector('[data-f=enabled]');
    if (codeEl) item.code = codeEl.value;
    if (textEl) item.text = textEl.value;
    if (enEl) {
      const enVal = enEl.value;
      item.enabled = enVal.startsWith('$') ? enVal : (enVal === '1' || enVal === 'true');
    }
  });
}

function openMenuEditor() {
  const m = APP.model.menu;
  // Deep clone aktuálního stavu — všechny in-modal mutace půjdou do draftu.
  _menuEditorDraft = {
    showSWKeyboard:      m.showSWKeyboard,
    rightMenuButtonCode: m.rightMenuButtonCode || '',
    menuItems:           JSON.parse(JSON.stringify(m.menuItems || [])),
  };
  document.getElementById('me-swkb').checked = _menuEditorDraft.showSWKeyboard;
  document.getElementById('me-rmbc').value   = _menuEditorDraft.rightMenuButtonCode || '';
  renderMenuItemsList(_menuEditorDraft.menuItems);
  openModal('menu-modal');

  const menuList = document.getElementById('menu-items-list');
  menuList.removeEventListener('input', _onMenuCommentInput);
  menuList.addEventListener('input', _onMenuCommentInput);

  if (typeof Sortable !== 'undefined') {
    Sortable.create(menuList, {
      animation: 150,
      handle: '.mi-handle',
      onEnd() {
        if (!_menuEditorDraft) return;
        _syncMenuDraftFromForm();
        const rows = [...menuList.querySelectorAll('.menu-item-row')];
        const oldItems = _menuEditorDraft.menuItems;
        _menuEditorDraft.menuItems = rows.map(r => oldItems[parseInt(r.dataset.idx, 10)]);
        renderMenuItemsList(_menuEditorDraft.menuItems);
      }
    });
  }
}

function renderMenuItemsList(menuItems) {
  const list = document.getElementById('menu-items-list');
  list.innerHTML = menuItems.map((mi, idx) => `
    <div class="menu-item-row" data-idx="${idx}">
      <span class="mi-handle">&#8801;</span>
      <input class="mi-code" value="${escHtml(mi.code)}"     placeholder="Code"  data-idx="${idx}" data-f="code"/>
      <input class="mi-text" value="${escHtml(mi.text||'')}" placeholder="Text"  data-idx="${idx}" data-f="text"/>
      <input type="text" style="width:70px;font-size:9px;font-family:monospace;border:1px solid #cbd5e0;border-radius:2px;padding:1px 3px;" data-idx="${idx}" data-f="enabled" value="${escHtml(typeof mi.enabled === 'string' ? mi.enabled : (mi.enabled ? '1' : '0'))}" placeholder="1/0/$A:NAME" title="Enabled: 1, 0 nebo $A:NAME"/>
      <span class="mi-del" onclick="removeMenuItemAt(${idx})">&#10005;</span>
      <span class="mi-comment-btn ${mi.comment?.trim() ? 'has-comment' : ''}"
            data-idx="${idx}"
            title="${escHtml(mi.comment || '')}"
            onclick="toggleMenuItemComment(${idx})"><svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg></span>
      <div class="mi-comment-area" style="display:none;" data-idx="${idx}">
        <textarea rows="2" placeholder="Poznámka k menu položce...">${escHtml(mi.comment || '')}</textarea>
      </div>
    </div>
  `).join('');
}

function toggleMenuItemComment(idx) {
  const row = document.querySelector(`.menu-item-row[data-idx="${idx}"]`);
  if (!row) return;
  const area = row.querySelector('.mi-comment-area');
  const isOpen = area.style.display !== 'none';
  area.style.display = isOpen ? 'none' : 'block';
  if (!isOpen) area.querySelector('textarea').focus();
}

function addMenuItem() {
  if (!_menuEditorDraft) return;
  _syncMenuDraftFromForm();
  // Číslování Button_Cust_N musí brát v úvahu draft, ne živý model
  _menuEditorDraft.menuItems.push(createMenuItem(_menuEditorDraft.menuItems));
  renderMenuItemsList(_menuEditorDraft.menuItems);
}

function removeMenuItemAt(idx) {
  if (!_menuEditorDraft) return;
  _syncMenuDraftFromForm();
  _menuEditorDraft.menuItems.splice(idx, 1);
  renderMenuItemsList(_menuEditorDraft.menuItems);
}

function confirmMenuEditor() {
  if (!_menuEditorDraft) { closeModal('menu-modal'); return; }
  _syncMenuDraftFromForm();

  // Pre-state snapshot pro undo (debouncovaný _scheduleSnapshot z následujícího
  // renderCanvas pak zachytí post-state).
  pushUndo();

  const m = APP.model.menu;
  m.showSWKeyboard      = document.getElementById('me-swkb').checked;
  m.rightMenuButtonCode = document.getElementById('me-rmbc').value || null;
  m.menuItems           = _menuEditorDraft.menuItems;

  _menuEditorDraft = null;
  closeModal('menu-modal');
  renderCanvas(APP.model);
}

function cancelMenuEditor() {
  // Cancel / overlay-click → draft se zahodí, model zůstane beze změny.
  _menuEditorDraft = null;
  closeModal('menu-modal');
}
