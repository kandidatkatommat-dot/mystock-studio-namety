// ===== APP =====

const APP = {
  projectName: null,
  _simMode: false,
  _diagReadOnly: false,    // true jen v exportované simulaci s grafem → zamkne editaci diagramu
  screens: [],
  currentScreenIdx: 0,
  diagram: {
    positions: {},           // { [screenIdx]: {x, y} }
    edges: [],               // unified format: { from:{type,id}, fromPort, to:{type,id}, toPort, label, condition, color }
                             //   toPort: logic cíl → n/s/e/w; screen/alias cíl → w/e (Vlevo/Vpravo) nebo null=Auto
    logicNodes: [],          // { id, type, label, notes, color, x, y }
    _logicNodeCounter: 0,    // monotonic counter for logic node IDs
    aliasNodes: [],          // { id, screenIdx, x, y }
    _aliasNodeCounter: 0,    // monotonic counter for alias node IDs (alias-1, alias-2…)
  },
  undoStacks: [[]], // per-screen undo stacks
  redoStacks: [[]], // per-screen redo stacks
  structUndoStack: [],
  structRedoStack: [],
  editorSeqStacks: [[]],
  editorRedoSeqStacks: [[]],
  diagSeqStack: [],
  diagRedoSeqStack: [],
  structSeqStack: [],
  structRedoSeqStack: [],
  _undoSeq: 0,
  selectedCode: null,
  selectedMenuCode: null,
  selectedDynCol: null,
  builderBlocks: [],
  builderSelectedIdx: null,
  propBuilderBlocks: [],
  propBuilderSelectedIdx: null,
  propBuilderItem: null,
  _screenFilter: '',
  _diagScreenFilter: '',
};

Object.defineProperty(APP, 'model', {
  get() { return this.screens[this.currentScreenIdx]; },
  set(v) { this.screens[this.currentScreenIdx] = v; },
});

function init() {
  APP.projectName = null;
  APP._listDetailMode = null;
  APP._listDetailRecordIdx = 0;
  APP._screenFilter = '';
  const slSearch = document.getElementById('sl-search');
  if (slSearch) slSearch.value = '';
  APP._diagScreenFilter = '';
  const diagSlSearch = document.getElementById('diag-sl-search');
  if (diagSlSearch) diagSlSearch.value = '';
  const firstScreen = JSON.parse(JSON.stringify(BUILTIN_TEMPLATES[0].model));
  firstScreen.origin = 'manual';
  APP.screens = [firstScreen];
  reviewEnsureUids(APP.screens);
  APP.review = { baseline: null };
  APP.currentScreenIdx = 0;
  APP.undoStacks = [[]]; // Task 2: per-screen undo stacks
  APP.redoStacks = [[]]; // Task 2: per-screen redo stacks
  APP.structUndoStack = [];
  APP.structRedoStack = [];
  APP.structSeqStack = [];
  APP.structRedoSeqStack = [];
  APP.editorSeqStacks = [[]];
  APP.editorRedoSeqStacks = [[]];
  APP.diagSeqStack = [];
  APP.diagRedoSeqStack = [];
  APP._undoSeq = 0;
  APP.diagUndoStack = [];
  APP.diagRedoStack = [];
  APP.diagram.positions = { 0: { x: 60, y: 60 } };
  APP.diagram.edges = [];
  APP.diagram.logicNodes = [];
  APP.diagram._logicNodeCounter = 0;
  APP.diagram.aliasNodes = [];
  APP.diagram._aliasNodeCounter = 0;
  _diagExpandedScreens = new Set();
  _diagEdgeHiddenPorts = new Set();
  _diagHideLogicEdges = false;
  document.getElementById('tb-projectname').value = APP.projectName || '';
  document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
  initScreenTypeBar();
  initScreenBackColorBar();
  renderCanvas(APP.model);
  renderScreenList();
  initDiagram();
  APP.diagUndoStack.push(JSON.stringify(APP.diagram)); // initial diagram snapshot
  pushStructUndo(); // baseline strukturního snímku
  _updateUndoButtons();
  runTests();
}

async function _checkAutosaveOnInit() {
  if (window.SIM_ONLY) { _bootSimOnly(); return; }
  // File System Access API chybí (Firefox, Safari) → handly nejdou persistovat,
  // Recent seznam nedává smysl. Skryj celý wrapper (ne jen tlačítko, ať nezůstane mezera).
  if (!window.showOpenFilePicker) {
    const recentBtn = document.querySelector('.btn-proj-recent');
    // Položka je teď uvnitř menu Projekt (B8) — skrýt jen ji, ne celé menu.
    if (recentBtn) recentBtn.style.display = 'none';
  }
  // Načti persistovaný save handle z IndexedDB (přežívá reload). Permission
  // prompt přijde až při prvním Uložit projekt — vyžaduje user-gesture.
  try {
    const persisted = await _loadPersistedSaveHandle();
    if (persisted) {
      _saveFileHandle = persisted;
      _setSaveTooltip();
    }
  } catch (_) { /* silent — feature degraduje */ }

  const raw = localStorage.getItem('sde-autosave');
  if (!raw) { init(); return; }
  try {
    const project = JSON.parse(raw);
    if (!Array.isArray(project.screens) || project.screens.length === 0) {
      localStorage.removeItem('sde-autosave');
      init();
      return;
    }
    openModal('autosave-restore-modal');
  } catch (e) {
    localStorage.removeItem('sde-autosave');
    init();
  }
}

function _restoreAutosave() {
  const raw = localStorage.getItem('sde-autosave');
  if (!raw) {
    closeModal('autosave-restore-modal');
    init();
    return;
  }
  try {
    const project = JSON.parse(raw);
    // _restoring = true zabrání _scheduleAutosave() triggerovat auto-save
    // při render operacích uvnitř _applyProjectData (renderCanvas, renderDiagram atd.)
    _restoring = true;
    // _applyProjectData resetuje _saveFileHandle (nový projekt). Při restore autosave
    // jde o pokračování práce na stejném souboru → zachováme předchozí handle.
    const preservedHandle = _saveFileHandle;
    _applyProjectData(project);
    if (preservedHandle) {
      _saveFileHandle = preservedHandle;
      _persistSaveHandle(preservedHandle);   // fire-and-forget
      _setSaveTooltip();
    }
    _restoring = false;
    // Přepíšeme autosave aktuálním stavem — práce zůstane obnovitelná i po dalším
    // zavření bez uložení. Autosave se vymaže až při explicitním saveProject().
    try {
      localStorage.setItem('sde-autosave', JSON.stringify({ version: 1, projectName: APP.projectName, screens: APP.screens, diagram: APP.diagram, review: APP.review || null }));
    } catch(e) { /* ignore quota errors */ }
    _autosaveDirty = true;
    _projectDirty  = true;
    // initDiagram() je nutné — nastavuje drag/drop/resize listenery pro diagram panel.
    // Na normální cestě to dělá init(), při restore musíme zavolat explicitně.
    initDiagram();
    closeModal('autosave-restore-modal');
    showToast('Práce obnovena');
  } catch (e) {
    _restoring = false;
    showToast('Nepodařilo se obnovit: ' + e.message);
    localStorage.removeItem('sde-autosave');
    closeModal('autosave-restore-modal');
    init();
  }
}

function _discardAutosave() {
  localStorage.removeItem('sde-autosave');
  closeModal('autosave-restore-modal');
  APP.projectName = null;
  _saveFileHandle = null;
  _clearPersistedSaveHandle();   // fire-and-forget
  _setSaveTooltip();
  init();
}

// ----- SIM_ONLY (exportovaná simulace pro zákazníka) -----

// Přepíše hodnoty v imagesMap (klíč→cesta) na data URI z assets (cesta→dataURI).
function _applySimAssets(imagesMap, assets) {
  if (!imagesMap || !assets) return;
  Object.keys(imagesMap).forEach(key => {
    const path = imagesMap[key];
    if (assets[path]) imagesMap[key] = assets[path];
  });
}

// Bootstrap zamčené simulace. Volá se z _checkAutosaveOnInit() když window.SIM_ONLY.
function _bootSimOnly() {
  document.body.classList.add('sim-only');
  if (window.SIM_INCLUDE_DIAGRAM) {
    document.body.classList.add('sim-with-diagram');
    APP._diagReadOnly = true;
    const diagBtn = document.getElementById('btn-mode-diagram');
    if (diagBtn) diagBtn.textContent = '🗺 Graf';
  }
  if (window.__SIM_ASSETS__ && typeof AUTOSTORE_IMAGES === 'object') {
    _applySimAssets(AUTOSTORE_IMAGES, window.__SIM_ASSETS__);
  }
  const project = window.__SIM_PROJECT__;
  if (!project || !Array.isArray(project.screens) || project.screens.length === 0) {
    console.error('SIM_ONLY: chybí nebo neplatný __SIM_PROJECT__');
    return;
  }
  // _restoring potlačí autosave během render operací uvnitř _applyProjectData
  _restoring = true;
  try {
    _applyProjectData(project);
    // Připomínky, které zákazník napsal dříve v tomto souboru simulace (uložené v prohlížeči)
    const restored = (typeof reviewSimOnlyRestore === 'function') ? reviewSimOnlyRestore() : 0;
    if (restored) setTimeout(() => showToast('Obnoveno ' + restored + ' rozpracovaných připomínek'), 300);
  } catch (e) {
    // Chybu nepolykáme tiše (jinak by zákazník viděl půl-rozbitou prázdnou stránku
    // bez vysvětlení). Zalogujeme + toast, ale i tak vstoupíme do simulačního režimu,
    // aby UI bylo v definovaném stavu (shoda s chováním _restoreAutosave).
    console.error('SIM_ONLY: chyba při načítání projektu:', e);
    if (typeof showToast === 'function') showToast('Chyba při načítání simulace: ' + ((e && e.message) || e));
  } finally {
    _restoring = false;
  }
  // _applyProjectData volá renderDiagram(); initDiagram() (drag/zoom listenery) volá jinak init(),
  // tady ho doplníme explicitně (diagram je v sim-only skrytý, ale udrží konzistenci DOM/handlerů).
  initDiagram();
  setEditorMode('simulation');
}

// Náměty B10: jeden dialog s výběrem, jak nový projekt založit (prázdný / šablona / import).
function newProject() {
  const warn = document.getElementById('np-dirty-warn');
  if (warn) warn.classList.toggle('visible', !!_projectDirty);
  const nameEl = document.getElementById('np-name');
  if (nameEl) nameEl.value = '';
  openModal('new-project-modal');
  setTimeout(() => nameEl && nameEl.focus(), 50);
}

function _npStart(kind) {
  const name = ((document.getElementById('np-name') || {}).value || '').trim();
  _confirmNewProject();                       // vyčistí projekt (+ zavře dialog)
  if (name) {
    APP.projectName = name;
    document.getElementById('tb-projectname').value = name;
  }
  if (kind === 'template') { _addScreenPending = false; openTemplatesModal(); }
  else if (kind === 'mermaid') importMermaid();
  else if (kind === 'talog')   importTaSqlLog();
  else if (kind === 'htmllog') importHtmlLog();
}

function _confirmNewProject() {
  if (typeof _selClear === 'function') _selClear();
  // Zrušíme případné armed spojení (i pokud jsme již v editor módu — setEditorMode by se nevolalo)
  if (typeof _cancelArmedConnect === 'function') _cancelArmedConnect();
  if (typeof _edgeAutoPanStop    === 'function') _edgeAutoPanStop();
  closeModal('new-project-modal');
  if (_editorMode !== 'editor') setEditorMode('editor');
  clearTimeout(_autosaveTimer);
  localStorage.removeItem('sde-autosave');
  document.getElementById('autosave-indicator').textContent = '';
  APP.projectName = null;
  _saveFileHandle = null;
  _clearPersistedSaveHandle();   // fire-and-forget
  _setSaveTooltip();
  APP.screens = [Object.assign(JSON.parse(JSON.stringify(BUILTIN_TEMPLATES[0].model)), { origin: 'manual' })];
  reviewEnsureUids(APP.screens);
  APP.review = { baseline: null };
  APP.currentScreenIdx = 0;
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = null;
  APP._listDetailMode = null;
  APP._listDetailRecordIdx = 0;
  APP._screenFilter = '';
  const slSearch = document.getElementById('sl-search');
  if (slSearch) slSearch.value = '';
  APP._diagScreenFilter = '';
  const diagSlSearch = document.getElementById('diag-sl-search');
  if (diagSlSearch) diagSlSearch.value = '';
  APP.undoStacks = [[]];
  APP.redoStacks = [[]];
  APP.diagram.positions = { 0: { x: 60, y: 60 } };
  APP.diagram.edges = [];
  APP.diagram.logicNodes = [];
  APP.diagram._logicNodeCounter = 0;
  APP.diagUndoStack = [];
  APP.diagRedoStack = [];
  APP.diagSeqStack = [];
  APP.diagRedoSeqStack = [];
  _autosaveDirty = false;
  _projectDirty  = false;
  document.getElementById('tb-projectname').value = '';
  document.getElementById('tb-proccode').value = '';
  document.getElementById('tb-screenname').value = '';
  initScreenTypeBar();
  initScreenBackColorBar();
  renderCanvas(APP.model);
  renderScreenList();
  initDiagram();
  APP.diagUndoStack.push(JSON.stringify(APP.diagram));
  _reseedStructBaseline();
  showPropertyEmpty();
  _updateUndoButtons();
  showToast('Nový projekt vytvořen');
  runTests();
}

let _editorMode = 'editor'; // 'editor' | 'diagram' | 'simulation'

function setEditorMode(mode) {
  if (typeof _selClear === 'function') _selClear();
  // Při odchodu z Diagram módu zrušíme případné armed spojení a auto-pan
  if (mode !== 'diagram') {
    if (typeof _cancelArmedConnect === 'function') _cancelArmedConnect();
    if (typeof _edgeAutoPanStop    === 'function') _edgeAutoPanStop();
  }
  _editorMode = mode;
  const editorEl     = document.getElementById('main');
  const diagramEl    = document.getElementById('diagram-area');
  const simulationEl = document.getElementById('simulation-area');
  const btnE = document.getElementById('btn-mode-editor');
  const btnD = document.getElementById('btn-mode-diagram');
  const btnS = document.getElementById('btn-mode-simulation');

  const xmlBarEl  = document.getElementById('xml-bar');
  const xmlPanelEl = document.getElementById('xml-panel');

  // Pokud opouštíme simulaci, vrátíme #pda-device zpět do #canvas-area
  // Poznámka: APP._simMode je jen dočasný guard flag (true jen během renderCanvas),
  // takže kontrolujeme DOM stav přímo — zda #pda-device NENÍ v #canvas-area.
  if (mode !== 'simulation') {
    const pdaDev = document.getElementById('pda-device');
    const canvasArea = document.getElementById('canvas-area');
    // Restore vždy, když #pda-device NENÍ v #canvas-area — simulace ho přesunula buď do
    // #sim-pda-wrap (sim obrazovky), nebo do #sim-pda-stash (sim logického uzlu — viz
    // _simRenderLogicNode). Dřívější kontrola jen `simWrap.contains(pdaDev)` minula stash →
    // přepnutí z logického uzlu do editoru nechalo pda-device skrytý ve stashi a canvas
    // zůstal prázdný (bez chyby v konzoli). V editor/diagram režimu je pda-device vždy
    // v canvas-area, takže tahle podmínka nepřidá zbytečný re-render.
    if (pdaDev && canvasArea && !canvasArea.contains(pdaDev)) {
      pdaDev.classList.remove('sim-active');
      const screenTypeBar = document.getElementById('screen-type-bar');
      canvasArea.insertBefore(pdaDev, screenTypeBar ? screenTypeBar.nextSibling : canvasArea.firstChild);
      renderCanvas(APP.model); // Obnovíme editor stav
    }
  }

  // Skrýt vše
  if (editorEl)     editorEl.style.display     = 'none';
  if (diagramEl)    diagramEl.style.display    = 'none';
  if (simulationEl) simulationEl.style.display = 'none';
  // Per-okno editační pole (Název okna, ProcCode, ScreenType, Barva okna) dávají smysl jen
  // v editoru. V diagramu i simulaci necháme z toolbaru jen "Projekt:" (kontext projektu).
  const screenFieldsEl = document.getElementById('tb-screen-fields');
  if (screenFieldsEl) screenFieldsEl.style.display = (mode === 'editor') ? 'contents' : 'none';
  // "Projekt:" zůstává viditelný i v simulaci, ale tam jen ke čtení (prohlížení, ne editace).
  const projNameEl = document.getElementById('tb-projectname');
  if (projNameEl) projNameEl.readOnly = (mode === 'simulation');
  btnE.className = 'mode-toggle-btn inactive';
  btnD.className = 'mode-toggle-btn inactive';
  if (btnS) btnS.className = 'mode-toggle-btn inactive';

  if (mode === 'editor') {
    if (editorEl) editorEl.style.display = '';
    if (xmlBarEl)   xmlBarEl.style.display   = '';
    if (xmlPanelEl) xmlPanelEl.style.display = '';
    btnE.className = 'mode-toggle-btn active';
  } else if (mode === 'diagram') {
    if (xmlBarEl)   xmlBarEl.style.display   = '';
    if (xmlPanelEl) xmlPanelEl.style.display = '';
    if (diagramEl) diagramEl.style.display = 'flex';
    btnD.className = 'mode-toggle-btn active';
    // Synchronní re-render všech thumbnailů při vstupu do Diagram mode
    APP.screens.forEach((_, idx) => {
      const card = document.querySelector(`.diag-card-wrap[data-idx="${idx}"]`);
      if (card) {
        const label = card.querySelector('.diag-card-label');
        renderThumbnail(APP.screens[idx], card);
        if (label) card.appendChild(label);
        _addPortsThumbnail(card, APP.screens[idx], idx);
      }
    });
    _renderDiagramEdges();
    renderDiagram();
    if (!_paletteDragInit) {
      _initPaletteDrag();
      _paletteDragInit = true;
    }
  } else if (mode === 'simulation') {
    if (simulationEl) simulationEl.style.display = 'flex';
    if (xmlBarEl)   xmlBarEl.style.display   = 'none';
    if (xmlPanelEl) xmlPanelEl.style.display = 'none';
    if (btnS) btnS.className = 'mode-toggle-btn active';
    _simInit();
  }
  _updateUndoButtons();
}
