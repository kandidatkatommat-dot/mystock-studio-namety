// ===== SCREEN_MANAGER =====

function _screenDisplayName(idx) {
  const s = APP.screens[idx];
  if (s && s.screenName) return s.screenName;
  return (s && s.procCode) ? s.procCode : `Obrazovka ${idx + 1}`;
}

function _screenMatchesFilter(s, filter) {
  if (!filter) return true;
  const name = (s.screenName || '').toLowerCase();
  const proc = (s.procCode || '').toLowerCase();
  return name.includes(filter) || proc.includes(filter);
}

const _screenSortCollator = (typeof Intl !== 'undefined' && Intl.Collator)
  ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
  : null;

function _screenSortKey(idx) {
  const name = _screenDisplayName(idx);
  const m = /^\s*(\d+)/.exec(name);
  return { hasNum: m != null, num: m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER, name };
}

function _screenSortCompare(a, b) {
  const ka = _screenSortKey(a), kb = _screenSortKey(b);
  if (ka.num !== kb.num) return ka.num - kb.num;
  return _screenSortCollator ? _screenSortCollator.compare(ka.name, kb.name) : ka.name.localeCompare(kb.name);
}

function renderScreenList() {
  const container = document.getElementById('screen-list-items');
  if (!container) return;
  container.innerHTML = '';
  const filter = (APP._screenFilter || '').toLowerCase();
  APP.screens.forEach((s, idx) => {
    if (filter && idx !== APP.currentScreenIdx && !_screenMatchesFilter(s, filter)) return;
    const item = document.createElement('div');
    item.className = 'sl-item' + (idx === APP.currentScreenIdx ? ' active' : '');
    item.dataset.idx = idx;

    if (s.screenName) {
      item.title = s.procCode ? `${s.screenName}\n${s.procCode}` : s.screenName;
      const nameEl = document.createElement('div');
      nameEl.className = 'sl-name';
      nameEl.textContent = s.screenName;
      item.appendChild(nameEl);
      if (s.procCode) {
        const procEl = document.createElement('div');
        procEl.className = 'sl-proc';
        procEl.textContent = s.procCode;
        item.appendChild(procEl);
      }
    } else {
      const displayName = _screenDisplayName(idx);
      item.title = displayName;
      item.textContent = displayName;
    }
    reviewDecorateListItem(item, s);   // C11 stav změny + A5 počet otevřených připomínek

    item.onclick = (e) => {
      if (e.target.classList.contains('sl-menu') || e.target.classList.contains('sl-pin')) return;
      switchScreen(idx);
    };
    item.ondblclick = (e) => {
      if (e.target.classList.contains('sl-menu') || e.target.classList.contains('sl-pin')) return;
      startRenameScreen(idx, item);
    };
    item.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      _showScreenMenu(e.clientX, e.clientY, idx, 'editor');
    });

    // 📌 vstupní obrazovka simulace — klikací toggle
    const pin = document.createElement('span');
    pin.className = 'sl-pin' + (s.isStartScreen ? ' active' : '');
    pin.textContent = '📌';
    pin.title = s.isStartScreen ? 'Vstupní obrazovka simulace (kliknutím zrušit)' : 'Nastavit jako vstupní obrazovku simulace';
    pin.onclick = (e) => { e.stopPropagation(); toggleStartScreen(idx); };
    item.appendChild(pin);

    // Hamburger tlačítko — otevře stejné menu jako pravý klik
    const menuBtn = document.createElement('span');
    menuBtn.className = 'sl-menu';
    menuBtn.textContent = '⋮';
    menuBtn.title = 'Nabídka akcí';
    menuBtn.onclick = (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      _showScreenMenu(rect.right, rect.bottom + 2, idx, 'editor');
    };
    item.appendChild(menuBtn);

    container.appendChild(item);
  });

  // Drag & drop pro změnu pořadí — jen při prázdném filtru a mimo simulaci
  if (APP._screenListSortable) { APP._screenListSortable.destroy(); APP._screenListSortable = null; }
  if (typeof Sortable !== 'undefined' && !APP._simMode && !filter) {
    APP._screenListSortable = Sortable.create(container, {
      animation: 150,
      filter: '.sl-menu, .sl-pin, input',
      preventOnFilter: false,
      ghostClass: 'sl-ghost',
      onEnd() {
        const newOrder = [...container.querySelectorAll('.sl-item')].map(el => +el.dataset.idx);
        _reorderScreens(newOrder);
      },
    });
  }
}

// Označí obrazovku idx jako vstupní pro simulaci (📌). Single-selection: zruší flag
// na všech ostatních. Pokud už byla označená, jen ji zruší (žádná vstupní). Není v Ctrl+Z.
function toggleStartScreen(idx) {
  const wasStart = !!APP.screens[idx].isStartScreen;
  APP.screens.forEach(s => { s.isStartScreen = false; });
  if (!wasStart) APP.screens[idx].isStartScreen = true;
  renderScreenList();
  if (typeof _simRenderScreenList === 'function' && document.getElementById('sim-sl-items')) {
    _simRenderScreenList();
  }
  if (typeof _scheduleAutosave === 'function') _scheduleAutosave();
}

function filterScreenList(value) {
  APP._screenFilter = (value || '').trim();
  renderScreenList();
}

function _diagFilterScreenList(value) {
  APP._diagScreenFilter = (value || '').trim();
  _renderDiagramScreenList();
}

function switchScreen(idx) {
  if (typeof _selClear === 'function') _selClear();
  if (idx === APP.currentScreenIdx) return;
  APP.currentScreenIdx = idx;
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP._listDetailMode = null;  // Reset list/detail toggle preference — nová obrazovka začne dle InitialMode
  APP._listDetailRecordIdx = 0;  // Reset aktuálního detail záznamu — nová obrazovka začne na 1. záznamu
  document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
  initScreenTypeBar();
  renderCanvas(APP.model);
  showPropertyEmpty();
  _updateUndoButtons();
  renderScreenList();
  _refreshDiagramThumbnail(idx);  // no-op if diagram not visible
}

function addScreen() {
  if (APP._diagReadOnly) return;
  _addScreenPending = true;
  openTemplatesModal();
}

// Vytvoří hlubokou kopii obrazovky idx, přidá ji na konec APP.screens a přepne se na ni.
// V simulačním režimu pouze obnoví sim seznam (nenarušuje probíhající simulaci).
function duplicateScreen(idx) {
  const src = APP.screens[idx];
  if (!src) return;
  _flushEditorSnapshot();

  // Hluboká kopie obsahu obrazovky
  const clone = JSON.parse(JSON.stringify(src));
  clone.isStartScreen = false; // duplikát není vstupní obrazovka
  const baseName = src.screenName || src.procCode || `Obrazovka ${idx + 1}`;
  clone.screenName = baseName + ' (kopie)';
  clone.procCode = null; // nový ProcCode si musí uživatel nastavit
  delete clone.uid;      // nová identita (reviewEnsureUids níže)
  clone.comments = [];   // diskuse patří zdrojovému oknu
  clone.origin = 'manual';

  // Připojit k projektu
  APP.screens.push(clone);
  reviewEnsureUids(APP.screens);
  APP.undoStacks.push([]);
  APP.redoStacks.push([]);
  if (Array.isArray(APP.editorSeqStacks))     APP.editorSeqStacks.push([]);
  if (Array.isArray(APP.editorRedoSeqStacks)) APP.editorRedoSeqStacks.push([]);
  const newIdx = APP.screens.length - 1;

  // Pozice v diagramu — vedle zdroje, nebo fallback na konec
  const srcPos = APP.diagram.positions[idx];
  if (srcPos) {
    APP.diagram.positions[newIdx] = { x: srcPos.x + 40, y: srcPos.y + 40 };
  } else {
    const positions = APP.diagram.positions;
    const maxX = Object.keys(positions).length
      ? Math.max(...Object.values(positions).map(p => p.x))
      : -60;
    APP.diagram.positions[newIdx] = { x: maxX + 120, y: 60 };
  }

  // V simulačním režimu neměnit active screen — jen obnovit sim seznam
  const inSim = typeof _editorMode !== 'undefined' && _editorMode === 'simulation';
  if (!inSim) {
    APP.currentScreenIdx = newIdx;
    APP.selectedCode = null;
    APP.selectedMenuCode = null;
    const tbProc = document.getElementById('tb-proccode');
    const tbName = document.getElementById('tb-screenname');
    if (tbProc) tbProc.value = APP.model.procCode || '';
    if (tbName) tbName.value = APP.model.screenName || '';
    initScreenTypeBar();
    renderCanvas(APP.model);
    showPropertyEmpty();
    _updateUndoButtons();
  }

  renderScreenList();
  renderDiagram(); // no-op pokud diagram není viditelný

  if (typeof _simRenderScreenList === 'function' && document.getElementById('sim-sl-items')) {
    _simRenderScreenList();
  }

  if (typeof _scheduleAutosave === 'function') _scheduleAutosave();
  pushStructUndo();
  showToast('Obrazovka zduplikována');
}

// Mutace smazání obrazovky bez confirmu/undo/renderu — sdílí single-delete i hromadné mazání.
function _deleteScreenCore(idx) {
  APP.screens.splice(idx, 1);
  APP.undoStacks.splice(idx, 1);
  APP.redoStacks.splice(idx, 1);
  if (Array.isArray(APP.editorSeqStacks))     APP.editorSeqStacks.splice(idx, 1);
  if (Array.isArray(APP.editorRedoSeqStacks)) APP.editorRedoSeqStacks.splice(idx, 1);
  const newPositions = {};
  Object.keys(APP.diagram.positions).forEach(k => {
    const ki = parseInt(k, 10);
    if (ki === idx) return;
    newPositions[ki < idx ? ki : ki - 1] = APP.diagram.positions[k];
  });
  APP.diagram.positions = newPositions;
  _deleteScreenAliasCleanup(idx);
  APP.currentScreenIdx = Math.min(idx, APP.screens.length - 1);
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
}

function deleteScreen(idx) {
  if (APP.screens.length <= 1) {
    showToast('Nelze smazat poslední obrazovku');
    return;
  }
  const aliasIdsForScreen = (APP.diagram.aliasNodes || [])
    .filter(a => a.screenIdx === idx).map(a => a.id);
  const edgeCount = APP.diagram.edges.filter(e =>
    (e.fromScreen === idx || e.toScreen === idx) ||
    (e.from?.type === 'screen' && e.from.id === idx) ||
    (e.to?.type === 'screen'   && e.to.id   === idx) ||
    aliasIdsForScreen.includes(e.from?.id) ||
    aliasIdsForScreen.includes(e.to?.id)
  ).length;
  const confirmed = edgeCount === 0
    || confirm(`Obrazovka má ${edgeCount} šipek. Smazat vše?`);
  if (!confirmed) return;

  _flushEditorSnapshot();
  _deleteScreenCore(idx);
  pushStructUndo();

  document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
  initScreenTypeBar();
  renderCanvas(APP.model);
  showPropertyEmpty();
  _updateUndoButtons();
  renderScreenList();
  renderDiagram();  // no-op if diagram not visible
  showToast('Obrazovka smazána');
}

function startRenameScreen(idx, itemEl) {
  const input = document.createElement('input');
  input.value = APP.screens[idx].screenName || '';
  input.placeholder = APP.screens[idx].procCode || `Obrazovka ${idx + 1}`;
  input.style.cssText = 'width:100%;font-size:6px;background:#1a202c;color:#fff;border:none;outline:none;text-align:center;';
  itemEl.textContent = '';
  itemEl.appendChild(input);
  input.focus();
  input.select();
  const originalScreenName = APP.screens[idx].screenName;
  let cancelled = false;
  let committed = false;
  const commit = () => {
    if (committed) return;
    committed = true;
    if (cancelled) {
      APP.screens[idx].screenName = originalScreenName;
    } else {
      APP.screens[idx].screenName = input.value.trim() || null;
    }
    renderScreenList();
    _refreshDiagramThumbnail(idx);
  };
  input.onblur = commit;
  input.onkeydown = (e) => {
    if (e.key === 'Enter')  { e.preventDefault(); input.blur(); }
    if (e.key === 'Escape') { cancelled = true; input.blur(); }
  };
}

// Změna pořadí obrazovek. newOrder[nováPozice] = původníIdx (permutace všech indexů).
// Přemapuje VŠECHNY index-reference konzistentně. Nesnímkuje undo — to dělá volající.
function _reindexScreens(newOrder) {
  const n = newOrder.length;
  const remap = new Array(n);              // remap[původníIdx] = nováPozice
  newOrder.forEach((oldIdx, newPos) => { remap[oldIdx] = newPos; });

  APP.screens    = newOrder.map(i => APP.screens[i]);
  APP.undoStacks = newOrder.map(i => APP.undoStacks[i]);
  APP.redoStacks = newOrder.map(i => APP.redoStacks[i]);
  // paralelní seq stacky (existují až po Task 2; do té doby undefined → přeskoč)
  if (Array.isArray(APP.editorSeqStacks)) {
    APP.editorSeqStacks = newOrder.map(i => APP.editorSeqStacks[i]);
  }
  if (Array.isArray(APP.editorRedoSeqStacks)) {
    APP.editorRedoSeqStacks = newOrder.map(i => APP.editorRedoSeqStacks[i]);
  }

  // positions — objekt klíčovaný indexem
  const oldPos = APP.diagram.positions || {};
  const newPos = {};
  Object.keys(oldPos).forEach(k => {
    const ki = parseInt(k, 10);
    if (remap[ki] != null) newPos[remap[ki]] = oldPos[k];
  });
  APP.diagram.positions = newPos;

  // aliasNodes
  (APP.diagram.aliasNodes || []).forEach(a => {
    if (remap[a.screenIdx] != null) a.screenIdx = remap[a.screenIdx];
  });

  // edges — jen reference typu 'screen' (logic/alias se nechávají)
  const remapRef = (ref) => {
    if (ref && ref.type === 'screen' && remap[ref.id] != null) ref.id = remap[ref.id];
  };
  (APP.diagram.edges || []).forEach(e => {
    remapRef(e.from); remapRef(e.to);
    // defenzivně legacy formát (po _migrateEdges by neměl existovat)
    if (typeof e.fromScreen === 'number' && remap[e.fromScreen] != null) e.fromScreen = remap[e.fromScreen];
    if (typeof e.toScreen === 'number' && remap[e.toScreen] != null) e.toScreen = remap[e.toScreen];
  });

  APP.currentScreenIdx = remap[APP.currentScreenIdx];

  _reindexDiagramState(remap);
}

// Společný wrapper pro drag-sort i abecední řazení. newOrder = permutace indexů.
function _reorderScreens(newOrder) {
  if (newOrder.length !== APP.screens.length) return false;
  if (newOrder.every((v, i) => v === i)) return false;   // no-op

  _flushEditorSnapshot();        // commit čekajícího editor snímku PŘED mutací
  _reindexScreens(newOrder);
  pushStructUndo();              // snímek nového stavu

  renderScreenList();
  const tbP = document.getElementById('tb-proccode');
  const tbN = document.getElementById('tb-screenname');
  if (tbP) tbP.value = APP.model.procCode || '';
  if (tbN) tbN.value = APP.model.screenName || '';
  renderDiagram();               // no-op když diagram není viditelný
  _updateUndoButtons();
  _scheduleAutosave();
  return true;
}

function sortScreensByName() {
  const newOrder = [...APP.screens.keys()].sort(_screenSortCompare);
  if (_reorderScreens(newOrder)) showToast('Obrazovky seřazeny');
}

// ── Resize handle pro levý panel obrazovek (editor + simulace) ──────────────
// Sdílená + persistovaná šířka (localStorage). Diagram má vlastní (absolutní) mechanismus.
const SCREEN_PANEL_MIN_W = 90, SCREEN_PANEL_MAX_W = 420, SCREEN_PANEL_DEFAULT_W = 140;
const SCREEN_PANEL_WIDTH_KEY = 'sde-screen-panel-width';

function _clampScreenPanelWidth(w) {
  const n = parseInt(w, 10);
  if (!Number.isFinite(n)) return SCREEN_PANEL_DEFAULT_W;
  return Math.min(SCREEN_PANEL_MAX_W, Math.max(SCREEN_PANEL_MIN_W, n));
}

function _loadScreenPanelWidth() {
  let raw = null;
  try { raw = localStorage.getItem(SCREEN_PANEL_WIDTH_KEY); } catch (e) {}
  return _clampScreenPanelWidth(raw);
}

(function() {
  let _currentWidth = SCREEN_PANEL_DEFAULT_W;
  let _dragging = false, _startX = 0, _startW = SCREEN_PANEL_DEFAULT_W;

  function _applyScreenPanelWidth(w) {
    _currentWidth = _clampScreenPanelWidth(w);
    const editor = document.getElementById('screen-list-panel');
    const sim    = document.getElementById('sim-screen-list');
    if (editor) editor.style.width = _currentWidth + 'px';
    if (sim)    sim.style.width    = _currentWidth + 'px';
    try { localStorage.setItem(SCREEN_PANEL_WIDTH_KEY, String(_currentWidth)); } catch (e) {}
  }

  function _startDrag(e) {
    e.preventDefault();
    _dragging = true;
    _startX = e.clientX;
    _startW = _currentWidth;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  }

  document.addEventListener('DOMContentLoaded', function() {
    _currentWidth = _loadScreenPanelWidth();
    _applyScreenPanelWidth(_currentWidth);
    ['screen-list-resizer', 'sim-screen-list-resizer'].forEach(function(id) {
      const r = document.getElementById(id);
      if (r) r.addEventListener('mousedown', _startDrag);
    });
  });

  document.addEventListener('mousemove', function(e) {
    if (!_dragging) return;
    _applyScreenPanelWidth(_startW + (e.clientX - _startX));
  });

  document.addEventListener('mouseup', function() {
    if (!_dragging) return;
    _dragging = false;
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
  });
})();
// ───────────────────────────────────────────────────────────────────────────
