// ===== TEMPLATES UI =====

function renderTemplateCards(templates, containerId, isUser) {
  const container = document.getElementById(containerId);
  if (!templates.length) {
    container.innerHTML = isUser
      ? '<div class="tpl-empty">Žádné vlastní šablony.<br>Použij "Uložit aktuální jako šablonu".</div>'
      : '<div class="tpl-empty">Žádné šablony.</div>';
    return;
  }
  container.innerHTML = templates.map((t, idx) => `
    <div class="tpl-card" onclick="onTplCardClick(${idx}, ${isUser})">
      <div class="tpl-card-name">${escHtml(t.name)}</div>
      <div class="tpl-card-desc">${escHtml(t.description || '')}</div>
      <div class="tpl-card-footer">
        <span class="tpl-badge">ST: ${escHtml(t.model.screenType || '?')}</span>
      </div>
    </div>
  `).join('');
}

let _selectedTplIdx = null;
let _selectedTplIsUser = false;

function onTplCardClick(idx, isUser) {
  _selectedTplIdx = idx;
  _selectedTplIsUser = isUser;
  // Zvýrazni vybranou kartu
  document.querySelectorAll('.tpl-card').forEach(c => c.classList.remove('selected'));
  const gridId = isUser ? 'tpl-grid-user' : 'tpl-grid-builtin';
  const cards = document.querySelectorAll(`#${gridId} .tpl-card`);
  if (cards[idx]) cards[idx].classList.add('selected');
  // Zobraz náhled
  const template = isUser ? userTemplates[idx] : BUILTIN_TEMPLATES[idx];
  _showTplPreview(template);
}

function _showTplPreview(template) {
  const PREVIEW_SCALE = 0.78;
  const DEVICE_W = 315;  // 300px screen + 6px padding * 2 + ~3px border
  const DEVICE_H = 551;  // 500px screen + speaker (9px) + home (26px) + padding (8+8)
  document.getElementById('tpl-preview-empty').style.display = 'none';
  const wrap = document.getElementById('tpl-preview-pda-wrap');
  wrap.style.display = '';
  wrap.style.width  = Math.round(DEVICE_W * PREVIEW_SCALE) + 'px';
  wrap.style.height = Math.round(DEVICE_H * PREVIEW_SCALE) + 'px';
  renderThumbnail(template.model, wrap, PREVIEW_SCALE);
  const nameEl = document.getElementById('tpl-preview-name');
  nameEl.textContent = template.name;
  nameEl.style.display = '';
  document.getElementById('tpl-preview-use-btn').style.display = '';
}

function _resetTplPreview() {
  _selectedTplIdx = null;
  _selectedTplIsUser = false;
  document.getElementById('tpl-preview-empty').style.display = '';
  const wrap = document.getElementById('tpl-preview-pda-wrap');
  wrap.style.display = 'none';
  wrap.innerHTML = '';
  document.getElementById('tpl-preview-name').style.display = 'none';
  document.getElementById('tpl-preview-use-btn').style.display = 'none';
}

function useTplSelected() {
  if (_selectedTplIdx === null) return;
  const template = _selectedTplIsUser ? userTemplates[_selectedTplIdx] : BUILTIN_TEMPLATES[_selectedTplIdx];
  applyTemplate(template);
}

function openTemplatesModal() {
  _resetTplPreview();
  renderTemplateCards(BUILTIN_TEMPLATES, 'tpl-grid-builtin', false);
  renderTemplateCards(userTemplates, 'tpl-grid-user', true);
  updateExportBtn();
  switchTemplateTab('builtin');
  document.getElementById('templates-modal-title').textContent =
    _addScreenPending ? '➕ Nová obrazovka — vyberte šablonu' : '📄 Šablony obrazovek';
  openModal('templates-modal');
}

function switchTemplateTab(tab) {
  _resetTplPreview();
  document.getElementById('tpl-panel-builtin').style.display = tab === 'builtin' ? '' : 'none';
  document.getElementById('tpl-panel-user').style.display    = tab === 'user'    ? '' : 'none';
  document.getElementById('tpl-tab-builtin').classList.toggle('active', tab === 'builtin');
  document.getElementById('tpl-tab-user').classList.toggle('active',    tab === 'user');
}

function applyBuiltinTemplate(idx) { applyTemplate(BUILTIN_TEMPLATES[idx]); }
function applyUserTemplate(idx)    { applyTemplate(userTemplates[idx]); }

function updateExportBtn() {
  document.getElementById('btn-tpl-export').disabled = userTemplates.length === 0;
}

function openSaveAsTemplateDialog() {
  document.getElementById('tpl-save-name').value = '';
  document.getElementById('tpl-save-desc').value = '';
  document.getElementById('tpl-save-name-error').classList.remove('visible');
  const warn = document.getElementById('tpl-save-empty-warn');
  warn.classList.toggle('visible', APP.model && APP.model.uiItems.length === 0);
  openModal('save-template-modal');
}

function confirmSaveAsTemplate() {
  const name = document.getElementById('tpl-save-name').value.trim();
  const errEl = document.getElementById('tpl-save-name-error');
  if (!name) { errEl.classList.add('visible'); return; }
  errEl.classList.remove('visible');
  const desc = document.getElementById('tpl-save-desc').value.trim();
  userTemplates.push({
    id: String(Date.now()),
    name,
    description: desc,
    model: JSON.parse(JSON.stringify(APP.model)),
  });
  closeModal('save-template-modal');
  renderTemplateCards(userTemplates, 'tpl-grid-user', true);
  updateExportBtn();
  showToast('Šablona "' + name + '" uložena');
}

function exportUserTemplates() {
  if (!userTemplates.length) return;
  const json = JSON.stringify(userTemplates, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'templates.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Šablony exportovány');
}

function importUserTemplates(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    let arr;
    try { arr = JSON.parse(e.target.result); } catch (_) {
      showToast('Neplatný formát šablon');
      return;
    }
    if (!validateTemplateList(arr)) { showToast('Neplatný formát šablon'); return; }
    const doImport = () => {
      userTemplates = arr;
      renderTemplateCards(userTemplates, 'tpl-grid-user', true);
      updateExportBtn();
      showToast(arr.length + ' šablon importováno');
    };
    if (userTemplates.length > 0) {
      if (confirm('Nahradit stávající ' + userTemplates.length + ' šablon?')) doImport();
    } else {
      doImport();
    }
  };
  reader.readAsText(file);
}
