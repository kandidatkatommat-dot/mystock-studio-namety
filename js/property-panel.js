// ===== PROPERTY PANEL =====

function selectDynCol(itemCode, colIdx) {
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = { itemCode, colIdx };
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item) return;
  const col = item.columns[colIdx];
  if (!col || col.type !== 'DynamicColumnsItem') return;
  document.querySelectorAll('.canvas-item,.mi-preview').forEach(el => el.classList.remove('selected'));
  showDynColPanel(item, colIdx, col);
}

function showDynColPanel(parentItem, colIdx, col) {
  document.getElementById('ph-type').textContent = 'DynamicColumns';
  document.getElementById('ph-code').textContent = col.fnName;
  document.getElementById('ph-delete').style.display = 'none';
  document.getElementById('prop-empty').style.display = 'none';
  const form = document.getElementById('prop-form');
  form.style.display = 'block';
  // Build form: fnName display + editable args
  const mapping = SQL_FUNCTION_MAP[col.fnName];
  const paramNames = mapping && mapping.params ? mapping.params : [];
  let html = `<div class="prop-section"><div class="prop-section-title">${escHtml(col.fnName)}</div>`;
  const args = col.args || [];
  for (let i = 0; i < Math.max(args.length, paramNames.length); i++) {
    const label = paramNames[i] || `arg${i}`;
    const val = args[i];
    const displayVal = val === null ? '' : (typeof val === 'object' && val._raw !== undefined ? val._raw : String(val));
    html += `<div class="prop-field"><label>${escHtml(label)}</label><input type="text" data-argidx="${i}" value="${escHtml(displayVal)}" placeholder="NULL"/></div>`;
  }
  html += `</div>`;
  form.innerHTML = html;
  form.querySelectorAll('input[data-argidx]').forEach(el => {
    el.addEventListener('input', () => {
      const idx = parseInt(el.dataset.argidx);
      const v = el.value === '' ? null : el.value;
      col.args[idx] = v;
      _syncActiveTab();
    });
  });
}

function selectItem(code) {
  APP.selectedCode = code;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = null;
  // Canvas selection is hidden via CSS (.screen200-upper:not(.selected) rules)
  document.querySelectorAll('.mi-preview').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.canvas-item').forEach(el => {
    const codes = el.dataset.codes ? el.dataset.codes.split(',') : [el.dataset.code];
    el.classList.toggle('selected', codes.includes(code));
  });
  const item = APP.model.uiItems.find(i => i.code === code);
  if (item) showPropertyPanel(item);
}

function selectMenuItem(code) {
  APP.selectedMenuCode = code;
  APP.selectedCode = null;
  APP.selectedDynCol = null;
  document.querySelectorAll('.canvas-item').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.mi-preview').forEach(el => {
    el.classList.toggle('selected', el.dataset.micode === code);
  });
  const mi = APP.model.menu.menuItems.find(m => m.code === code);
  if (mi) showMenuItemPanel(mi);
}

function showMenuItemPanel(mi) {
  document.getElementById('ph-type').textContent = 'MenuItem';
  document.getElementById('ph-code').textContent = mi.code;
  document.getElementById('prop-empty').style.display = 'none';
  const form = document.getElementById('prop-form');
  form.style.display = 'block';
  form.innerHTML = buildMenuItemPropertyForm(mi);
  const miCommentTA = document.getElementById('prop-mi-comment');
  if (miCommentTA) {
    miCommentTA.value = mi.comment ?? '';
    miCommentTA.addEventListener('input', () => {
      const val = miCommentTA.value;
      mi.comment = val.trim() ? val : null;
      _scheduleAutosave();
    });
  }
  if (document.getElementById('prop-cond-row-list')) initCondBuilder(mi);
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('change', () => applyMenuItemPropertyChange(mi, form));
    el.addEventListener('input',  () => applyMenuItemPropertyChange(mi, form));
  });
}

function buildMenuItemPropertyForm(mi) {
  let html = '';
  html += section('Základní', `
    ${field('Code *', 'text', 'mi_code', mi.code)}
    ${field('Text',   'text', 'mi_text', mi.text)}
  `);
  html += section('Zobrazení', `
    ${checks([
      { label: 'Enabled',     name: 'mi_enabled',     checked: mi.enabled },
      { label: 'Checked',     name: 'mi_checked',     checked: mi.checked },
      { label: 'IsSeparator', name: 'mi_isSeparator', checked: mi.isSeparator },
    ])}
    ${field('ImageCode',    'text',   'mi_imageCode',    mi.imageCode)}
    ${field('DisplayOrder', 'number', 'mi_displayOrder', mi.displayOrder)}
  `);
  html += section('Potvrzovací dialog',
    condBuilderSectionHtml('mi_confirmCondition', mi.confirmCondition,
                           'mi_confirmMessage', mi.confirmMessage));
  html += `
<div class="prop-field">
  <label>Komentář</label>
  <textarea id="prop-mi-comment" rows="3"
    placeholder="Poznámka k menu položce (uloží se jen v projektu)..."></textarea>
</div>
`;
  return html;
}

function applyMenuItemPropertyChange(mi, form) {
  function fv(name) { const el = form.querySelector(`[name="${name}"]`); return el ? el.value : null; }
  // Parsuje text pole — "1"/"true" → true, "0"/"false" → false, "$A:..." → string.
  function fvBool(name, def) { const v = fv(name); if (v === null) return def; if (v.startsWith('$')) return v; return v === '1' || v === 'true' || v === 'True'; }
  const newCode = fv('mi_code') || mi.code;
  mi.code            = newCode;
  mi.text            = fv('mi_text') || null;
  mi.enabled         = fvBool('mi_enabled', true);
  mi.checked         = fvBool('mi_checked', false);
  mi.isSeparator     = fvBool('mi_isSeparator', false);
  mi.imageCode       = fv('mi_imageCode') || null;
  mi.displayOrder    = parseInt(fv('mi_displayOrder')) || 0;
  mi.confirmCondition = fv('mi_confirmCondition') || null;
  mi.confirmMessage   = fv('mi_confirmMessage') || null;
  APP.selectedMenuCode = newCode;
  document.getElementById('ph-code').textContent = newCode;
  renderCanvas(APP.model);
  document.querySelectorAll('.mi-preview').forEach(el => {
    el.classList.toggle('selected', el.dataset.micode === newCode);
  });
}

function showPropertyPanel(item) {
  APP.propBuilderItem = null;                                   // FIRST — always reset
  APP.condBuilderTarget = null; APP.condBuilderRows = []; APP.condBuilderRaw = false;
  APP.condBuilderSelectedIdx = null;
  document.getElementById('ph-type').textContent = ITEM_TYPE_LABELS[item.type] || item.type;
  document.getElementById('ph-code').textContent = item.code;
  document.getElementById('prop-empty').style.display = 'none';
  const isScreen200Structural = APP.model.screenType === '200'
      && item.type === 'LabelItem'
      && (item.code === 'Text_upper' || item.code === 'Text_middle');
  document.getElementById('ph-delete').style.display = isScreen200Structural ? 'none' : 'inline-block';
  APP.selectedDynCol = null;
  const form = document.getElementById('prop-form');
  form.style.display = 'block';
  form.innerHTML = buildPropertyForm(item);
  if (item.type === 'LabelItem' && item.code === 'Text_upper' && APP.model.screenType === '200') {
      if (item.canvasMode === 'canvas') {
          _buildCanvasModeToggle(item);
          _buildCanvasObjectProperties();
      } else {
          buildVisualSlotsEditor(item);
      }
  }
  const commentTA = document.getElementById('prop-comment');
  if (commentTA) {
    commentTA.value = item.comment ?? '';
    commentTA.addEventListener('input', () => {
      const val = commentTA.value;
      item.comment = val.trim() ? val : null;
      renderCommentIndicator(item.code);
      _scheduleAutosave();
    });
  }
  if (item.type === 'LabelItem' && (item.code === 'Text_title' || item.code === 'Text_middle')) {
    initPropBuilder(item);
  }
  if (document.getElementById('prop-cond-row-list')) initCondBuilder(item);
  form.querySelectorAll('input, select, textarea').forEach(el => {
    if (el.id === 'prop-comment') return;  // handled by dedicated listener above
    el.addEventListener('change', () => applyPropertyChange(item, form));
    el.addEventListener('input',  () => applyPropertyChange(item, form));
  });
  // D14: pole „hodnota" jen u operátorů, které ji potřebují
  form.querySelectorAll('select[data-sfield="op"]').forEach(sel => sel.addEventListener('change', () => {
    const v = sel.closest('.simval-row').querySelector('[data-sfield="value"]');
    if (v) v.style.display = (SIM_RULE_OPS.find(o => o.op === sel.value) || {}).needsValue ? '' : 'none';
  }));
}

function applyPropertyChange(item, form) {
  readFormIntoItem(item, form);
  // Plný re-render canvasu (zpracuje pairing, button area i ActionBar najednou)
  renderCanvas(APP.model);
  // Obnovíme výběr a prop header (kód se mohl změnit)
  document.getElementById('ph-code').textContent = item.code;
  // Zvýrazníme aktuální item (selectItem aktualizuje DOM)
  document.querySelectorAll('.canvas-item').forEach(el => {
    const codes = el.dataset.codes ? el.dataset.codes.split(',') : [el.dataset.code];
    el.classList.toggle('selected', codes.includes(item.code));
  });
}

function buildPropertyForm(item) {
  let html = '';

  html += section('Základní', `
    ${field('Code *',    'text',   'code',    item.code)}
    ${item.type === 'LabelItem' && (item.code === 'Text_title' || item.code === 'Text_middle') ? labelHtmlField() : field('Text', 'text', 'text', item.text)}
  `);

  html += section('Zobrazení', `
    ${checks([
      { label: 'Enabled',  name: 'enabled',  checked: item.enabled },
      { label: 'Visible',  name: 'visible',  checked: item.visible },
      { label: 'Focus',    name: 'focus',    checked: item.focus },
    ])}
  `);

  if (item.type === 'LabelItem') {
    html += section('Label vlastnosti', `
      ${select('TextAlign', 'textAlign', item.textAlign, TEXT_ALIGN_LABEL_OPTIONS)}
    `);
  }

  // Visual slots editor for Screen 200 Text_upper
  if (item.type === 'LabelItem' && item.code === 'Text_upper' && APP.model.screenType === '200') {
      html += '<div class="prop-section-title" style="margin-top:12px;">Vizuální sloty</div>';
      html += '<div id="vs-editor-container"></div>';
  }

  if (item.type === 'TextBoxItem') {
    html += section('TextBox vlastnosti', `
      <div class="prop-field-row">
        ${field('MaxLength', 'number', 'maxLength', item.maxLength)}
        ${select('TextAlign', 'textAlign', item.textAlign, TEXT_ALIGN_TEXTBOX_OPTIONS)}
      </div>
      ${field('Mask (vstup)', 'text', 'mask', item.mask)}
      ${checks([
        { label: 'ReadOnly',      name: 'readOnly',         checked: item.readOnly },
        { label: 'Multiline',     name: 'multiline',        checked: item.multiline },
        { label: 'SelectOnFocus', name: 'selectTextOnFocus',checked: item.selectTextOnFocus },
        { label: 'ConfirmEAN',    name: 'confirmEAN',       checked: item.confirmEAN },
        { label: 'ShowInList',    name: 'showInList',       checked: item.showInList == null ? true : item.showInList },
      ])}
      ${field('PasswordChar', 'text', 'passwordChar', item.passwordChar)}
    `);
  }

  if (item.type === 'ListViewItem') {
    html += section('ListView vlastnosti', `
      <div class="prop-field-row">
        ${field('NumberOfVisibleColumns', 'number', 'numberOfVisibleColumns', item.numberOfVisibleColumns)}
        ${select('ViewType', 'viewType', item.viewType, [[1,'Details'],[0,'LargeIcon'],[2,'SmallIcon']])}
      </div>
      ${field('ReturnValueColumn', 'text', 'returnValueColumnName', item.returnValueColumnName)}
      ${checks([
        { label: 'FullRowSelect', name: 'fullRowSelect', checked: item.fullRowSelect },
        { label: 'CheckBoxes',    name: 'checkBoxes',    checked: item.checkBoxes },
        { label: 'MultiSelect',   name: 'multiSelect',   checked: item.multiSelect },
      ])}
      ${select('InitialMode (170/175)', 'initialMode', item.initialMode || '', [['',''],['LIST','LIST'],['DETAIL','DETAIL'],['AUTO','AUTO']])}
      <div style="margin-top:6px">
        <div class="prop-section-title">Sloupce</div>
        <div id="listview-cols-editor">${buildColumnsEditor(item)}</div>
        <button onclick="addListViewColumn('${escHtml(item.code)}')" style="font-size:10px;color:#3182ce;background:none;border:1px dashed #3182ce;border-radius:3px;padding:3px;cursor:pointer;width:100%;margin-top:4px">+ Přidat sloupec</button>
      </div>
    `);
  }

  if (item.type === 'ButtonItem') {
    html += section('Potvrzovací dialog', `
      ${condBuilderSectionHtml('confirmCondition', item.confirmCondition,
                               'confirmMessage', item.confirmMessage)}
    `);
  }

  if (item.type === 'MultiLineListItem') {
    html += section('MultiLineList vlastnosti', `
      <div class="prop-field-row">
        ${field('RowHeight', 'number', 'rowHeight', item.rowHeight || 0)}
      </div>
      ${field('ReturnValueColumn', 'text', 'returnValueColumnName', item.returnValueColumnName)}
      ${field('ImageColumnName',   'text', 'imageColumnName',       item.imageColumnName)}
      ${field('EvenItemColor',     'text', 'evenItemColor',         item.evenItemColor)}
      ${field('HeaderBackColor',   'text', 'headerBackColor',       item.headerBackColor)}
      ${field('HeaderFont',        'text', 'headerFont',            item.headerFont)}
      ${checks([{ label: 'AllowSendNotPresentValues', name: 'allowSendNotPresentValues', checked: item.allowSendNotPresentValues }])}
      <div style="margin-top:6px">
        <div class="prop-section-title">Sloupce</div>
        <div id="listview-cols-editor">${buildColumnsEditor(item)}</div>
        <button onclick="addListViewColumn('${escHtml(item.code)}')" style="font-size:10px;color:#3182ce;background:none;border:1px dashed #3182ce;border-radius:3px;padding:3px;cursor:pointer;width:100%;margin-top:4px">+ Přidat sloupec</button>
      </div>
    `);
  }

  if (item.type === 'TextBoxItem' || item.type === 'ComboBoxItem') {
    html += `
<div class="prop-section-sample">
  <div class="prop-section-title">🔎 Ukázková hodnota (náhled)</div>
  <div class="prop-sample-hint">Jen pro náhled a simulaci — neexportuje se do XML/SQL.</div>
  ${field('Hodnota', 'text', 'sampleValue', item.sampleValue)}
</div>`;
  }
  if (item.type === 'TextBoxItem') {
    html += `
<div class="prop-section-sample prop-section-simval">
  <div class="prop-section-title">🧪 Simulace – validace vstupu</div>
  <div class="prop-sample-hint">Kdy je hodnota platná. Při nesplnění simulace ukáže chybovou hlášku a zůstane na okně. Neexportuje se do XML/SQL.</div>
  <div id="simval-editor">${buildSimValidationEditor(item)}</div>
  <button onclick="addSimValidation('${escHtml(item.code)}')" style="font-size:10px;color:#3182ce;background:none;border:1px dashed #3182ce;border-radius:3px;padding:3px;cursor:pointer;width:100%;margin-top:4px">+ Přidat pravidlo</button>
</div>`;
  }
  if (item.type === 'ListViewItem') {
    html += `
<div class="prop-section-sample">
  <div class="prop-section-title">🔎 Ukázková data (náhled)</div>
  <div class="prop-sample-hint">Jen pro náhled a simulaci — neexportuje se do XML/SQL.</div>
  <div class="prop-field"><label>Počet záznamů</label><input type="number" min="1" max="50" name="sampleRowCount" value="${item.sampleRowCount != null ? item.sampleRowCount : ''}" placeholder="5"/></div>
  <div id="listview-samplerows-editor">${buildSampleRowsEditor(item)}</div>
  <button onclick="addSampleRow('${escHtml(item.code)}')" style="font-size:10px;color:#3182ce;background:none;border:1px dashed #3182ce;border-radius:3px;padding:3px;cursor:pointer;width:100%;margin-top:4px">+ Přidat řádek</button>
</div>`;
  }

  html += `
<div class="prop-field">
  <label>Komentář</label>
  <textarea id="prop-comment" rows="3"
    placeholder="Poznámka k prvku (uloží se jen v projektu)..."></textarea>
</div>
`;
  return html;
}

// ===== CANVAS MODE TOGGLE =====

function _buildCanvasModeToggle(item) {
    const container = document.getElementById('vs-editor-container');
    if (!container) return;

    const toggle = document.createElement('div');
    toggle.className = 'cvs-mode-toggle';
    toggle.style.cssText = 'display:flex;gap:0;margin-bottom:10px;';

    const btnSlots = document.createElement('div');
    btnSlots.style.cssText = 'flex:1;padding:6px 10px;text-align:center;font-size:12px;cursor:pointer;'
        + 'border:1px solid #4a5568;border-radius:6px 0 0 6px;'
        + (item.canvasMode !== 'canvas'
            ? 'background:#3182ce;border-color:#3182ce;color:#fff;font-weight:600;'
            : 'background:#2d3748;color:#a0aec0;');
    btnSlots.textContent = 'Sloty';
    btnSlots.addEventListener('click', function() {
        if (item.canvasMode === 'canvas') {
            item.canvasMode = 'slots';
            _cvsDetach();
            renderCanvas(APP.model);
            showPropertyPanel(item);
        }
    });

    const btnCanvas = document.createElement('div');
    btnCanvas.style.cssText = 'flex:1;padding:6px 10px;text-align:center;font-size:12px;cursor:pointer;'
        + 'border:1px solid #4a5568;border-radius:0 6px 6px 0;'
        + (item.canvasMode === 'canvas'
            ? 'background:#3182ce;border-color:#3182ce;color:#fff;font-weight:600;'
            : 'background:#2d3748;color:#a0aec0;');
    btnCanvas.textContent = 'Plátno';
    btnCanvas.addEventListener('click', function() {
        if (item.canvasMode !== 'canvas') {
            item.canvasMode = 'canvas';
            if (!item.canvasObjects) item.canvasObjects = [];
            renderCanvas(APP.model);
            showPropertyPanel(item);
        }
    });

    toggle.appendChild(btnSlots);
    toggle.appendChild(btnCanvas);
    container.appendChild(toggle);
}

// ===== CANVAS OBJECT PROPERTIES =====

function _buildCanvasObjectProperties() {
    const container = document.getElementById('vs-editor-container');
    if (!container) return;

    // Remove everything after the toggle (preserve toggle at top)
    const toggle = container.querySelector('.cvs-mode-toggle');
    while (toggle && toggle.nextSibling) {
        container.removeChild(toggle.nextSibling);
    }
    // If no toggle present, just clear all
    if (!toggle) container.innerHTML = '';

    const obj = typeof _cvsGetSelected === 'function' ? _cvsGetSelected() : null;
    if (!obj) {
        const hint = document.createElement('div');
        hint.style.cssText = 'color:#a0aec0;font-size:10px;padding:8px 0;font-style:italic;';
        hint.textContent = 'Vyberte objekt na plátně pro editaci vlastností.';
        container.appendChild(hint);
        return;
    }

    const heading = document.createElement('div');
    heading.style.cssText = 'color:#2d3748;font-size:11px;font-weight:600;margin-bottom:6px;';
    heading.textContent = obj.type === 'image' ? 'Obrázek' : obj.type === 'arrow' ? (obj.headless ? 'Čára' : 'Šipka') : 'Text';
    container.appendChild(heading);

    if (obj.type === 'image') {
        // Image preview
        const src = obj.image.startsWith('data:') ? obj.image : AUTOSTORE_IMAGES[obj.image];
        if (src) {
            const preview = document.createElement('img');
            preview.src = src;
            preview.style.cssText = 'max-width:60px;max-height:40px;object-fit:contain;margin-bottom:6px;border:1px solid #4a5568;border-radius:3px;';
            container.appendChild(preview);
        }
        _ppField(container, 'Label', obj.label || '', function(v) { obj.label = v; _cvsChange(); });
        _ppNumberRow(container, 'Pozice', 'x', obj.x, 'y', obj.y, function(x, y) { obj.x = x; obj.y = y; _cvsChange(); });
        _ppNumberRow(container, 'Rozměr', 'w', obj.w, 'h', obj.h, function(w, h) { obj.w = Math.max(20, w); obj.h = Math.max(20, h); _cvsChange(); });
        const changeBtn = document.createElement('div');
        changeBtn.style.cssText = 'padding:4px 8px;background:#4a5568;color:#cbd5e0;border-radius:4px;cursor:pointer;font-size:11px;text-align:center;margin-top:6px;';
        changeBtn.textContent = 'Změnit obrázek...';
        changeBtn.addEventListener('click', function() {
            _cvsShowImagePicker(function(key) {
                obj.image = key;
                _cvsChange();
            });
        });
        container.appendChild(changeBtn);
    }

    if (obj.type === 'arrow') {
        _ppField(container, 'Popisek', obj.label || '', function(v) { obj.label = v; _cvsChange(); });
        _ppColorField(container, 'Barva', obj.color || CANVAS_DEFAULTS.arrow.color, function(v) { obj.color = v; _cvsChange(); });
        _ppNumberRow(container, 'Od', 'x1', obj.x1, 'y1', obj.y1, function(x1, y1) { obj.x1 = x1; obj.y1 = y1; _cvsChange(); });
        _ppNumberRow(container, 'Do', 'x2', obj.x2, 'y2', obj.y2, function(x2, y2) { obj.x2 = x2; obj.y2 = y2; _cvsChange(); });
    }

    if (obj.type === 'text') {
        _ppField(container, 'Text', obj.text || '', function(v) { obj.text = v; _cvsChange(); });
        _ppField(container, 'Velikost', String(obj.fontSize || CANVAS_DEFAULTS.text.fontSize), function(v) {
            const n = parseInt(v, 10);
            if (n > 0) { obj.fontSize = n; _cvsChange(); }
        });
        _ppColorField(container, 'Barva', obj.color || CANVAS_DEFAULTS.text.color, function(v) { obj.color = v; _cvsChange(); });
        _ppNumberRow(container, 'Pozice', 'x', obj.x, 'y', obj.y, function(x, y) { obj.x = x; obj.y = y; _cvsChange(); });
    }
}

// Helper: text input field
function _ppField(container, label, value, onChange) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:5px;';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'color:#718096;font-size:9px;width:50px;flex-shrink:0;text-transform:uppercase;';
    lbl.textContent = label + ':';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = value;
    inp.style.cssText = 'flex:1;border:1px solid #e2e8f0;border-radius:4px;'
        + 'padding:5px 8px;font-size:11px;box-sizing:border-box;font-family:inherit;';
    inp.addEventListener('change', function() { onChange(inp.value); });
    inp.addEventListener('keydown', function(e) { e.stopPropagation(); });
    row.appendChild(lbl);
    row.appendChild(inp);
    container.appendChild(row);
}

// Helper: two-number row
function _ppNumberRow(container, label, name1, val1, name2, val2, onChange) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:4px;margin-bottom:5px;';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'color:#718096;font-size:9px;width:50px;flex-shrink:0;text-transform:uppercase;';
    lbl.textContent = label + ':';
    row.appendChild(lbl);

    function makeInput(name, val) {
        const wrap = document.createElement('span');
        wrap.style.cssText = 'display:flex;align-items:center;gap:2px;';
        const n = document.createElement('span');
        n.style.cssText = 'color:#718096;font-size:9px;';
        n.textContent = name;
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.value = val;
        inp.style.cssText = 'width:50px;border:1px solid #e2e8f0;border-radius:4px;'
            + 'padding:5px 6px;font-size:11px;box-sizing:border-box;font-family:inherit;';
        inp.addEventListener('keydown', function(e) { e.stopPropagation(); });
        wrap.appendChild(n);
        wrap.appendChild(inp);
        return { wrap, inp };
    }

    const f1 = makeInput(name1, val1);
    const f2 = makeInput(name2, val2);
    row.appendChild(f1.wrap);
    row.appendChild(f2.wrap);
    container.appendChild(row);

    function fire() { onChange(parseInt(f1.inp.value, 10) || 0, parseInt(f2.inp.value, 10) || 0); }
    f1.inp.addEventListener('change', fire);
    f2.inp.addEventListener('change', fire);
}

// Helper: color picker field
function _ppColorField(container, label, value, onChange) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:5px;';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'color:#718096;font-size:9px;width:50px;flex-shrink:0;text-transform:uppercase;';
    lbl.textContent = label + ':';
    const inp = document.createElement('input');
    inp.type = 'color';
    inp.value = value;
    inp.style.cssText = 'width:100%;height:28px;border:1px solid #e2e8f0;border-radius:4px;'
        + 'padding:2px;cursor:pointer;box-sizing:border-box;';
    inp.addEventListener('change', function() { onChange(inp.value); });
    row.appendChild(lbl);
    row.appendChild(inp);
    container.appendChild(row);
}

function buildVisualSlotsEditor(item) {
  const container = document.getElementById('vs-editor-container');
  if (!container) return;
  container.innerHTML = '';
  // Always prepend toggle when on Screen 200 Text_upper
  if (APP.model.screenType === '200') _buildCanvasModeToggle(item);

  const slots = item.visualSlots || [];

  for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const row = document.createElement('div');
      row.className = 'vs-slot-row';

      const remove = document.createElement('span');
      remove.className = 'vs-remove';
      remove.textContent = '\u00d7';
      remove.onclick = () => {
          pushUndo();
          item.visualSlots.splice(i, 1);
          buildVisualSlotsEditor(item);
          renderCanvas(APP.model);
      };
      row.appendChild(remove);

      row.appendChild(_vsLabel('Obrázek'));
      const sel = document.createElement('select');
      const emptyLabel = (slot.image && slot.image.startsWith('data:')) ? '(Vlastní obrázek)' : '(vyberte)';
      sel.innerHTML = '<option value="">' + emptyLabel + '</option>';
      for (const cat of AUTOSTORE_IMAGE_CATEGORIES) {
          const og = document.createElement('optgroup');
          og.label = cat.label;
          for (const key of cat.keys) {
              if (!AUTOSTORE_IMAGES[key]) continue;
              const opt = document.createElement('option');
              opt.value = key;
              opt.textContent = AUTOSTORE_IMAGE_LABELS[key] || key;
              if (key === slot.image) opt.selected = true;
              og.appendChild(opt);
          }
          sel.appendChild(og);
      }
      sel.onchange = () => {
          pushUndo();
          slot.image = sel.value;
          if (sel.value.startsWith('bin_')) slot.type = 'bin';
          else if (sel.value.startsWith('klt_')) slot.type = 'klt';
          else if (sel.value === 'pallet') slot.type = 'pallet';
          else if (sel.value === 'shelf') slot.type = 'shelf';
          else slot.type = 'other';
          buildVisualSlotsEditor(item);
          renderCanvas(APP.model);
      };
      row.appendChild(sel);
      if (slot.image && slot.image.startsWith('data:')) {
          sel.value = '';
      }

      const customBtn = document.createElement('button');
      customBtn.textContent = '\uD83D\uDCC2 Vlastní…';
      customBtn.className = 'vs-custom-btn';
      customBtn.onclick = () => {
          const fileInput = document.createElement('input');
          fileInput.type = 'file';
          fileInput.accept = 'image/*';
          fileInput.onchange = (ev) => {
              const file = ev.target.files[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (e) => {
                  slot.image = e.target.result;
                  pushUndo();
                  renderCanvas(APP.model);
                  buildVisualSlotsEditor(item);
                  _scheduleSnapshot();
              };
              reader.readAsDataURL(file);
          };
          fileInput.click();
      };
      row.appendChild(customBtn);

      const imgSrc = slot.image
          ? (slot.image.startsWith('data:') ? slot.image : AUTOSTORE_IMAGES[slot.image])
          : null;
      if (imgSrc) {
          const img = document.createElement('img');
          img.className = 'vs-img-preview';
          img.src = imgSrc;
          row.appendChild(img);
      }

      row.appendChild(_vsLabel('Popisek'));
      const lblInput = _vsInput(slot.label || '', (val) => {
          pushUndo(); slot.label = val; renderCanvas(APP.model);
      });
      row.appendChild(lblInput);

      row.appendChild(_vsLabel('Šipka k:'));
      const arrowSel = document.createElement('select');
      arrowSel.innerHTML = '<option value="">(žádná)</option>';
      for (let si = 0; si < slots.length; si++) {
          if (si === i) continue;
          const opt = document.createElement('option');
          opt.value = String(si);
          const targetSlot = slots[si];
          opt.textContent = 'Slot ' + (si + 1) + ': ' + (AUTOSTORE_IMAGE_LABELS[targetSlot.image] || targetSlot.image || '(prázdný)');
          if (slot.arrowTo === si) opt.selected = true;
          arrowSel.appendChild(opt);
      }
      arrowSel.onchange = () => {
          pushUndo();
          slot.arrowTo = arrowSel.value !== '' ? parseInt(arrowSel.value) : null;
          // Vyčisti starý arrow formát
          delete slot.arrow;
          buildVisualSlotsEditor(item);
          renderCanvas(APP.model);
      };
      row.appendChild(arrowSel);

      if (slot.arrowTo !== null && slot.arrowTo !== undefined) {
          row.appendChild(_vsLabel('Množství'));
          const qtyInput = _vsInput(slot.quantity || '', (val) => {
              pushUndo(); slot.quantity = val; renderCanvas(APP.model);
          });
          row.appendChild(qtyInput);
      }

      container.appendChild(row);
  }

  const addBtn = document.createElement('button');
  addBtn.className = 'vs-add-btn';
  addBtn.textContent = '+ Přidat slot';
  addBtn.onclick = () => {
      pushUndo();
      if (!item.visualSlots) item.visualSlots = [];
      item.visualSlots.push({ type: 'bin', image: '', label: '', arrow: null, quantity: '' });
      buildVisualSlotsEditor(item);
      renderCanvas(APP.model);
  };
  container.appendChild(addBtn);
}

function _vsLabel(text) {
  const lbl = document.createElement('label');
  lbl.textContent = text;
  return lbl;
}

function _vsInput(value, onChange) {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  input.onchange = () => onChange(input.value);
  return input;
}

function section(title, content) {
  return `<div class="prop-section">${title ? `<div class="prop-section-title">${title}</div>` : ''}${content}</div>`;
}
function field(label, type, name, value) {
  const v = value === null || value === undefined ? '' : value;
  return `<div class="prop-field"><label>${label}</label><input type="${type}" name="${name}" value="${escHtml(String(v))}"/></div>`;
}
function colorField(label, name, value) {
  return `<div class="prop-field"><label>${label}</label><input type="color" name="${name}" value="${value || '#ffffff'}"/></div>`;
}
function select(label, name, value, options) {
  const opts = options.map(([v, l]) => `<option value="${v}"${String(value) === String(v) ? ' selected' : ''}>${l}</option>`).join('');
  return `<div class="prop-field"><label>${label}</label><select name="${name}">${opts}</select></div>`;
}
function checks(items) {
  // Vždy text input — umožňuje zadat 1, 0 nebo $A:NAME / $M:NAME template proměnné.
  const html = items.map(({label, name, checked}) => {
    const displayVal = typeof checked === 'string' ? checked : (checked ? '1' : '0');
    return `<label style="display:flex;align-items:center;gap:4px;">${label}<input type="text" name="${name}" value="${escHtml(displayVal)}" style="font-family:monospace;font-size:9px;width:90px;border:1px solid #cbd5e0;border-radius:2px;padding:1px 4px;" placeholder="1/0/$A:NAME"/></label>`;
  }).join('');
  return `<div class="prop-checks">${html}</div>`;
}
function labelHtmlField() {
  return `
  <div class="prop-field">
    <label>Obsah (HTML Builder)</label>
    <div class="prop-builder-palette">
      <button class="builder-pal-btn bpb-heading" onclick="addPropBuilderBlock('heading')">+Nadpis</button>
      <button class="builder-pal-btn bpb-table"   onclick="addPropBuilderBlock('table2')">+Tabulka</button>
      <button class="builder-pal-btn bpb-error"   onclick="addPropBuilderBlock('error')">+Chyba</button>
      <button class="builder-pal-btn bpb-success" onclick="addPropBuilderBlock('success')">+OK</button>
      <button class="builder-pal-btn bpb-html"    onclick="addPropBuilderBlock('html')">+HTML</button>
      <button class="builder-pal-btn bpb-image"   onclick="addPropBuilderBlock('image')">+Obr</button>
    </div>
    <div id="prop-builder-block-list"></div>
    <div id="prop-builder-edit-form"></div>
  </div>`;
}
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function buildColumnsEditor(item) {
  if (!item.columns || item.columns.length === 0) return '<div style="font-size:10px;color:#a0aec0;text-align:center;padding:6px;">žádné sloupce</div>';
  return item.columns.map((col, idx) => `
    <div style="display:flex;gap:4px;margin-bottom:4px;align-items:center;font-size:10px;">
      <input style="flex:1;border:1px solid #e2e8f0;border-radius:3px;padding:3px;" value="${escHtml(col.code)}" placeholder="Code" data-col="${idx}" data-field="code"/>
      <input style="flex:1;border:1px solid #e2e8f0;border-radius:3px;padding:3px;" value="${escHtml(col.text||'')}" placeholder="Text" data-col="${idx}" data-field="text"/>
      <input type="number" style="width:42px;border:1px solid #e2e8f0;border-radius:3px;padding:3px;" value="${col.width != null ? col.width : ''}" data-col="${idx}" data-field="width"/>
      <label title="ShowInList" style="display:flex;align-items:center;gap:2px;font-size:9px;color:#4a5568;cursor:pointer;">
        <input type="checkbox" ${col.showInList !== false ? 'checked' : ''} data-col="${idx}" data-field="showInList" style="margin:0;"/>L
      </label>
      <label title="ShowInDetail" style="display:flex;align-items:center;gap:2px;font-size:9px;color:#4a5568;cursor:pointer;">
        <input type="checkbox" ${col.showInDetail !== false ? 'checked' : ''} data-col="${idx}" data-field="showInDetail" style="margin:0;"/>D
      </label>
      <span style="cursor:pointer;color:#fc8181;" onclick="removeListViewColumn('${escHtml(item.code)}',${idx})">&#10005;</span>
    </div>
  `).join('');
}

function readFormIntoItem(item, form) {
  form.querySelectorAll('input[type=text], input[type=number], textarea').forEach(el => {
    if (!el.name) return;
    const val = el.value === '' ? null : el.value;
    if (el.type === 'number') item[el.name] = val === null ? null : parseInt(val);
    else item[el.name] = val;
  });
  form.querySelectorAll('input[type=color]').forEach(el => {
    if (el.name) item[el.name] = el.value;
  });
  form.querySelectorAll('input[type=checkbox]').forEach(el => {
    if (el.name) item[el.name] = el.checked;
  });
  form.querySelectorAll('select').forEach(el => {
    if (!el.name) return;
    const v = el.value;
    if (el.name === 'viewType' || el.name === 'columnHeaderStyle') item[el.name] = parseInt(v);
    else item[el.name] = v === '' ? null : v;
  });
  form.querySelectorAll('[data-col]').forEach(el => {
    const idx = parseInt(el.dataset.col);
    const fld = el.dataset.field;
    if (idx >= 0 && fld && item.columns) {
      if (el.type === 'checkbox') {
        item.columns[idx][fld] = el.checked;
      } else {
        item.columns[idx][fld] = fld === 'width' ? parseInt(el.value)||100 : el.value;
      }
    }
  });
  form.querySelectorAll('[data-sval]').forEach(el => {
    const r = parseInt(el.dataset.sval);
    const fld = el.dataset.sfield;
    if (r >= 0 && fld && Array.isArray(item.simValidation) && item.simValidation[r]) {
      item.simValidation[r][fld] = el.value === '' ? null : el.value;
    }
  });
  form.querySelectorAll('[data-srow]').forEach(el => {
    const r = parseInt(el.dataset.srow);
    const colCode = el.dataset.scol;
    if (r >= 0 && colCode && item.sampleRows && item.sampleRows[r]) {
      const v = el.value;
      if (v === '') delete item.sampleRows[r][colCode];
      else item.sampleRows[r][colCode] = v;
    }
  });
}

function addListViewColumn(itemCode) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item) return;
  item.columns = item.columns || [];
  item.columns.push({ code: 'Col' + (item.columns.length + 1), text: '', width: 100, confirmEAN: false, textAlign: 'Left', showInList: true, showInDetail: true });
  showPropertyPanel(item);
}

function removeListViewColumn(itemCode, idx) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item || !item.columns) return;
  item.columns.splice(idx, 1);
  showPropertyPanel(item);
}

function buildSampleRowsEditor(item) {
  const cols = (item.columns || []).filter(c => c.type !== 'DynamicColumnsItem');
  if (cols.length === 0) return '<div style="font-size:10px;color:#a0aec0;text-align:center;padding:6px;">Nejdřív přidej sloupce</div>';
  const rows = item.sampleRows || [];
  if (rows.length === 0) return '<div style="font-size:10px;color:#a0aec0;text-align:center;padding:6px;">žádné ukázkové řádky</div>';
  return rows.map((row, r) => `
    <div style="display:flex;gap:4px;margin-bottom:4px;align-items:center;font-size:10px;">
      ${cols.map(col => `<input style="flex:1;border:1px solid #e2e8f0;border-radius:3px;padding:3px;" value="${escHtml(row[col.code] != null ? row[col.code] : '')}" placeholder="${escHtml(col.text || col.code || '')}" data-srow="${r}" data-scol="${escHtml(col.code || '')}"/>`).join('')}
      <span style="cursor:pointer;color:#fc8181;" onclick="removeSampleRow('${escHtml(item.code)}',${r})">&#10005;</span>
    </div>
  `).join('');
}
// Náměty D13/D14: pravidla validace TextBoxu pro simulaci
function buildSimValidationEditor(item) {
  const rows = Array.isArray(item.simValidation) ? item.simValidation : [];
  if (!rows.length) return '<div style="font-size:10px;color:#a0aec0;text-align:center;padding:6px;">bez pravidel — v simulaci projde jakákoli hodnota</div>';
  const opOpts = (sel) => SIM_RULE_OPS.map(o => `<option value="${o.op}"${o.op === sel ? ' selected' : ''}>${escHtml(o.label)}</option>`).join('');
  return rows.map((r, i) => {
    const needs = (SIM_RULE_OPS.find(o => o.op === r.op) || {}).needsValue;
    return `
    <div class="simval-row">
      <div style="display:flex;gap:4px;align-items:center;">
        <span style="font-size:10px;color:#718096;white-space:nowrap;">Platné, když hodnota</span>
        <select data-sval="${i}" data-sfield="op" style="flex:1 1 0;min-width:0;width:0;font-size:10px;">${opOpts(r.op)}</select>
        <span style="cursor:pointer;color:#fc8181;" title="Odebrat" onclick="removeSimValidation('${escHtml(item.code)}',${i})">&#10005;</span>
      </div>
      <input data-sval="${i}" data-sfield="value" value="${escHtml(r.value ?? '')}" placeholder="hodnota / regulární výraz" style="${needs ? '' : 'display:none;'}"/>
      <input data-sval="${i}" data-sfield="message" value="${escHtml(r.message ?? '')}" placeholder="Chybová hláška, např. Zadali jste špatný EAN"/>
    </div>`;
  }).join('');
}
function addSimValidation(itemCode) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item) return;
  item.simValidation = Array.isArray(item.simValidation) ? item.simValidation : [];
  item.simValidation.push({ op: 'notEmpty', value: null, message: null });
  showPropertyPanel(item);
  _scheduleSnapshot();
}
function removeSimValidation(itemCode, idx) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item || !Array.isArray(item.simValidation)) return;
  item.simValidation.splice(idx, 1);
  if (!item.simValidation.length) delete item.simValidation;
  showPropertyPanel(item);
  _scheduleSnapshot();
}

function addSampleRow(itemCode) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item) return;
  item.sampleRows = item.sampleRows || [];
  item.sampleRows.push({});
  showPropertyPanel(item);
  _scheduleAutosave();
}
function removeSampleRow(itemCode, r) {
  const item = APP.model.uiItems.find(i => i.code === itemCode);
  if (!item || !item.sampleRows) return;
  item.sampleRows.splice(r, 1);
  if (item.sampleRows.length === 0) item.sampleRows = null;
  showPropertyPanel(item);
  renderCanvas(APP.model);
  _scheduleAutosave();
}
