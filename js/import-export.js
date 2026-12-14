// ===== IMPORT / EXPORT =====

function _projectFileName() {
  if (!APP.projectName) return 'screen-flow-project.yaml';
  const safe = APP.projectName
    .replace(/[^a-z0-9áčďéěíňóřšťúůýž _-]/gi, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-');
  return (safe || 'screen-flow-project') + '.yaml';
}

function _buildProject() {
  reviewEnsureUids(APP.screens);
  const screensWithSQL = APP.screens.map(screen => {
    let sqlSyntax = null;
    try { sqlSyntax = serializeSQL(screen); } catch (e) { /* incomplete screen */ }
    return Object.assign({}, screen, { sqlSyntax });
  });
  return {
    version: 1,
    formatVersion: REVIEW_FORMAT_VERSION,
    exportedFrom: (typeof window !== 'undefined' && window.__SIM_RUNTIME_BUILT_AT__) || null,
    projectName: APP.projectName,
    screens: screensWithSQL,
    diagram: APP.diagram,
    review: APP.review || { baseline: null },
  };
}

// ----- Export simulace: čisté helpery -----

// Projde visualSlots (Screen 200) i canvasObjects (free-canvas LabelItem) všech obrazovek
// a vrátí seznam použitých AUTOSTORE obrázků jako { key, path }. Custom obrázky (data: URI
// base64 přímo v projektu) se neřeší — jsou už inline; sbíráme jen AUTOSTORE klíče.
function _collectUsedImages(screens) {
  const keys = new Set();
  const addKey = img => {
    if (typeof img === 'string' && img && img.indexOf('data:') !== 0) keys.add(img);
  };
  (screens || []).forEach(screen => {
    (screen.uiItems || []).forEach(item => {
      if (Array.isArray(item.visualSlots)) {
        item.visualSlots.forEach(slot => { if (slot) addKey(slot.image); });
      }
      // Free-canvas (canvasMode='canvas') — obrázkové objekty na LabelItem (viz canvas-free.js)
      if (Array.isArray(item.canvasObjects)) {
        item.canvasObjects.forEach(obj => { if (obj) addKey(obj.image); });
      }
      // HTML builder image bloky (Text_title / Text_middle) — klíče z file:///android_asset cest v item.text.
      // Lookup je dle filename (přes _autostoreKeyFromSrc → .split('/').pop()) — AUTOSTORE filenames jsou unikátní.
      if (typeof item.text === 'string' && item.text.indexOf('android_asset') !== -1) {
        const re = /android_asset\/[^"')]*?([A-Za-z0-9_\-]+\.png)/gi;
        let mm;
        while ((mm = re.exec(item.text)) !== null) {
          const k = _autostoreKeyFromSrc(mm[1]);
          if (k) addKey(k);
        }
      }
    });
  });
  const result = [];
  keys.forEach(key => {
    const path = (AUTOSTORE_IMAGES && AUTOSTORE_IMAGES[key]) || null;
    if (path) result.push({ key, path });
  });
  return result;
}

function _escapeRegExpSim(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Vytáhne všechny <script src="..."> v pořadí výskytu (lokální js/ i CDN).
function _extractScriptSrcs(indexText) {
  const srcs = [];
  const re = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi;
  let m;
  while ((m = re.exec(indexText)) !== null) srcs.push(m[1]);
  return srcs;
}

// Složí self-contained SIM_ONLY HTML.
// scripts = [{ src, source }] — source=null znamená "zahodit" (CDN, simulace ho nepotřebuje).
function _buildSimHtml(indexText, scripts, project, assets, builtAt, includeDiagram) {
  let html = indexText;

  // JSON pro vložení do inline skriptu: escapuj znak menšítko na <, aby sekvence
  // ukončující skript nebo HTML komentář ve vstupních datech (např. komentář k oknu)
  // inline blok nerozbily. JS engine < dekóduje zpět, data zůstanou nezměněná.
  // (Pozn.: tento komentář schválně neobsahuje znak menšítko — inlinuje se sám do exportu.)
  const jsonForScript = obj => JSON.stringify(obj).replace(/</g, '\\u003c');

  // 1) nahraď/zahoď každý script-src tag v pořadí.
  //    Náhrada MUSÍ být funkce, ne string — jinak by String.replace interpretoval $&, $`, $',
  //    $1… v inlinovaném JS zdroji (soubory obsahují $` i $' v regexech/template literálech)
  //    a vložil tam kusy okolního HTML → rozbitý a nafouklý výstup.
  scripts.forEach(s => {
    const tagRe = new RegExp('<script\\b[^>]*\\bsrc=["\']' + _escapeRegExpSim(s.src) + '["\'][^>]*>\\s*<\\/script>', 'i');
    if (s.source != null) {
      const safe = String(s.source).replace(/<\/script>/gi, '<\\/script>');
      html = html.replace(tagRe, () => '<script>\n' + safe + '\n</script>');
    } else {
      html = html.replace(tagRe, () => '');
    }
  });

  // 2) injektážní blok MUSÍ běžet před runtimem
  const injection =
    '<script>\n' +
    'window.SIM_ONLY = true;\n' +
    'window.SIM_INCLUDE_DIAGRAM = ' + jsonForScript(!!includeDiagram) + ';\n' +
    'window.__SIM_RUNTIME_BUILT_AT__ = ' + jsonForScript(builtAt || null) + ';\n' +
    'window.__SIM_ASSETS__ = ' + jsonForScript(assets || {}) + ';\n' +
    'window.__SIM_PROJECT__ = ' + jsonForScript(project) + ';\n' +
    '</script>\n';

  const firstScriptIdx = html.indexOf('<script>');
  if (firstScriptIdx !== -1) {
    html = html.slice(0, firstScriptIdx) + injection + html.slice(firstScriptIdx);
  } else {
    html = html.replace('</body>', injection + '</body>');
  }
  return html;
}

// ----- Export simulace: in-browser přes předpřipravený bundle -----
// File System Access dialogy (showDirectoryPicker apod.) na file:// Chrome/Edge blokují, takže
// runtime nečteme za běhu, ale z js/sim-bundle.js (window.__SIM_BUNDLE__ = { indexHtml, jsSources,
// images, builtAt }). Bundle se generuje `node tools/build-sim-bundle.mjs` a načítá se LÍNĚ až
// při prvním exportu (dynamický <script src> — funguje i na file://). Po změně kódu editoru je
// nutné bundle přegenerovat a stránku znovu načíst.

function _loadSimBundle() {
  return new Promise((resolve, reject) => {
    if (window.__SIM_BUNDLE__) { resolve(window.__SIM_BUNDLE__); return; }
    const s = document.createElement('script');
    s.src = 'js/sim-bundle.js';
    s.onload  = () => window.__SIM_BUNDLE__ ? resolve(window.__SIM_BUNDLE__) : reject(new Error('NO_BUNDLE'));
    s.onerror = () => reject(new Error('NO_BUNDLE'));
    document.head.appendChild(s);
  });
}

function exportSimulation(opts) {
  const includeDiagram = !!(opts && opts.includeDiagram);
  _loadSimBundle().then(B => {
    const missing = [];
    const scripts = _extractScriptSrcs(B.indexHtml).map(src => {
      if (src.indexOf('js/') !== 0) return { src, source: null };   // CDN — zahodit
      const source = B.jsSources[src];
      if (source == null) missing.push(src);
      return { src, source: source != null ? source : '' };
    });
    if (missing.length) {
      showToast('Bundle je zastaralý (chybí ' + missing[0] + ') — spusť node tools/build-sim-bundle.mjs a načti stránku znovu');
      return;
    }
    const assets = {};
    for (const img of _collectUsedImages(APP.screens)) {
      if (B.images && B.images[img.path]) assets[img.path] = B.images[img.path];
    }
    const html = _buildSimHtml(B.indexHtml, scripts, _buildProject(), assets, new Date().toISOString(), includeDiagram);

    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (_projectFileName().replace(/\.ya?ml$/i, '') || 'projekt') + '-simulace.html';
    a.click();
    URL.revokeObjectURL(a.href);
    const stamp = B.builtAt ? B.builtAt.slice(0, 10) : '?';
    showToast('Simulace vyexportována (bundle z ' + stamp + ')');
  }).catch(err => {
    if (err && err.message === 'NO_BUNDLE') {
      showToast('Chybí js/sim-bundle.js — spusť: node tools/build-sim-bundle.mjs');
    } else {
      showToast('Export selhal: ' + ((err && err.message) || err));
    }
  });
}

function openExportSimModal() {
  const cb = document.getElementById('export-sim-include-diagram');
  if (cb) cb.checked = false;   // výchozí: jen simulace (zpětně kompatibilní)
  openModal('export-sim-modal');
}

function _confirmExportSimulation() {
  const cb = document.getElementById('export-sim-include-diagram');
  const includeDiagram = !!(cb && cb.checked);
  closeModal('export-sim-modal');
  exportSimulation({ includeDiagram });
}

// ----- Import komentářů z vrácené simulace (merge dle stabilního klíče) -----

function _matchScreenForComment(currentScreens, retScreen) {
  const norm = v => (v == null ? '' : String(v)).trim().toLowerCase();
  const rp = norm(retScreen.procCode), rn = norm(retScreen.screenName);
  let idx = currentScreens.findIndex(s => (rp || rn) && norm(s.procCode) === rp && norm(s.screenName) === rn);
  if (idx !== -1) return idx;
  if (rn) { idx = currentScreens.findIndex(s => norm(s.screenName) === rn); if (idx !== -1) return idx; }
  if (rp) { idx = currentScreens.findIndex(s => norm(s.procCode) === rp);   if (idx !== -1) return idx; }
  return -1;
}

// Čistá merge logika (testovatelná bez DOM/FileReaderu): převezme JEN `comment` z vrácených
// obrazovek do aktuálních dle _matchScreenForComment. Jeden cílový slot nelze přepsat dvakrát
// (usedIdx) — chrání před tichým přepisem při duplicitních názvech. Vrací počet přenesených.
function _mergeCommentsInto(currentScreens, returnedScreens) {
  let count = 0;
  const usedIdx = new Set();
  (returnedScreens || []).forEach(rs => {
    if (!rs || !rs.comment || !String(rs.comment).trim()) return;
    const idx = _matchScreenForComment(currentScreens, rs);
    if (idx === -1 || usedIdx.has(idx)) return;   // nespárováno nebo slot už obsazen → přeskoč
    currentScreens[idx].comment = rs.comment;
    usedIdx.add(idx);
    count++;
  });
  return count;
}

function importCommentsFromProject() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.yaml,.yml';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => showToast('Chyba při čtení souboru');
    reader.onload = (ev) => {
      let project;
      try { project = _parseYaml(ev.target.result); }
      catch (_) { showToast('Soubor není platný projekt'); return; }
      if (!project || !Array.isArray(project.screens)) { showToast('Soubor není platný projekt'); return; }
      // Náměty A2/A5: diskuse se SLUČUJE (podle uid obrazovky + id komentáře), nic se nepřepisuje.
      // Starší simulace (bez comments[]) se převezmou jako komentář zákazníka.
      const res = reviewMergeComments(APP.screens, project.screens, _matchScreenForComment);
      if (res.added === 0 && res.updated === 0) {
        showToast(res.unmatched ? `Nic nového (${res.unmatched} obrazovek nespárováno)` : 'Žádné nové připomínky');
        return;
      }
      _projectDirty = true;
      if (typeof _scheduleAutosave === 'function') _scheduleAutosave();
      renderCanvas(APP.model);
      renderScreenList();
      if (_editorMode === 'editor' && !APP.selectedCode) showPropertyEmpty();
      if (_editorMode === 'diagram') renderDiagram();
      showToast(`Připomínky: ${res.added} nových, ${res.updated} změn stavu, ${res.screens} oken` +
        (res.unmatched ? `, ${res.unmatched} nespárováno` : ''));
    };
    reader.readAsText(file, 'utf-8');
  };
  input.click();
}

// ----- Save handle cache (FileSystemFileHandle) -----
// Cachuje cíl posledního Uložit/Načíst projekt, aby další Uložit šel silent
// (bez dialogu). Persistuje se do IndexedDB přes save-handle-store.js — po
// reloadu stránky se obnoví. Permission prompt přijde až při prvním Save
// (vyžaduje user-gesture).
let _saveFileHandle = null;

async function _verifyHandlePermission(handle, withWrite = true) {
  const opts = { mode: withWrite ? 'readwrite' : 'read' };
  if ((await handle.queryPermission(opts)) === 'granted') return true;
  if ((await handle.requestPermission(opts)) === 'granted') return true;
  return false;
}

async function _writeToHandle(handle, json) {
  const w = await handle.createWritable();
  try { await w.write(json); } finally { await w.close(); }
}

function _afterSuccessfulSave() {
  clearTimeout(_autosaveTimer);
  _autosaveDirty = false;
  _projectDirty  = false;
  const indicator = document.getElementById('autosave-indicator');
  if (indicator) indicator.textContent = '';
  localStorage.removeItem('sde-autosave');
}

// Relativní čas pro Recent seznam. `now` injektovatelný kvůli testům.
function _relTime(ts, now = Date.now()) {
  const diff = Math.max(0, now - ts);
  const min = 60 * 1000, hour = 60 * min, day = 24 * hour;
  if (diff < min)     return 'před chvílí';
  if (diff < hour)    return 'před ' + Math.floor(diff / min) + ' min';
  if (diff < day)     return 'před ' + Math.floor(diff / hour) + ' h';
  if (diff < 7 * day) {
    const d = Math.floor(diff / day);
    return 'před ' + d + (d === 1 ? ' dnem' : ' dny');
  }
  return new Date(ts).toLocaleDateString('cs-CZ');
}

let _recentMenuOpen = false;

async function toggleRecentMenu(ev) {
  if (ev) ev.stopPropagation();
  const menu = document.getElementById('recent-menu');
  if (!menu) return;
  if (_recentMenuOpen) { _closeRecentMenu(); return; }
  await _renderRecentMenu();
  menu.style.display = 'block';
  _recentMenuOpen = true;
  // Listenery navázat až po aktuálním kliku (jinak by ho outside-click hned zavřel).
  // Guard _recentMenuOpen: kdyby se mezitím menu zavřelo, listenery nenavazuj (jinak leak).
  setTimeout(() => {
    if (!_recentMenuOpen) return;
    document.addEventListener('click', _recentMenuOutsideClick);
    document.addEventListener('keydown', _recentMenuEsc);
  }, 0);
}

function _closeRecentMenu() {
  const menu = document.getElementById('recent-menu');
  if (menu) menu.style.display = 'none';
  _recentMenuOpen = false;
  document.removeEventListener('click', _recentMenuOutsideClick);
  document.removeEventListener('keydown', _recentMenuEsc);
}

function _recentMenuOutsideClick(ev) {
  if (!ev.target.closest('.recent-wrap')) _closeRecentMenu();
}

function _recentMenuEsc(ev) {
  if (ev.key === 'Escape') _closeRecentMenu();
}

async function _renderRecentMenu() {
  const menu = document.getElementById('recent-menu');
  if (!menu) return;
  const list = await _loadRecentProjects();
  if (!list.length) {
    menu.innerHTML = '<div class="recent-empty">Žádné poslední projekty</div>';
    return;
  }
  const rows = list.map((e, i) => {
    const name = _escHtml(e.projectName || e.fileName || 'projekt');
    const meta = _escHtml((e.projectName ? e.fileName + ' · ' : '') + _relTime(e.savedAt));
    return (
      '<div class="recent-item" onclick="openRecentProject(' + i + ')">' +
        '<span style="flex:0 0 auto;">📄</span>' +
        '<div class="recent-item-body">' +
          '<div class="recent-item-name">' + name + '</div>' +
          '<div class="recent-item-meta">' + meta + '</div>' +
        '</div>' +
        '<button class="recent-item-del" title="Odebrat ze seznamu" ' +
          'onclick="removeRecentProject(event,' + i + ')">×</button>' +
      '</div>'
    );
  }).join('');
  menu.innerHTML = rows +
    '<div class="recent-footer"><button class="recent-clear" onclick="clearRecentProjects()">🗑 Vymazat seznam</button></div>';
}

async function openRecentProject(idx) {
  // Dirty-guard: chraň neuložené změny aktuálního projektu.
  if (_projectDirty && !confirm('Máš neuložené změny — opravdu otevřít jiný projekt?')) return;

  const list = await _loadRecentProjects();
  const entry = list[idx];
  if (!entry || !entry.handle) { _closeRecentMenu(); showToast('Položka už není dostupná'); return; }

  // Permission (read) — user-gesture z kliku na položku.
  let allowed = false;
  try { allowed = await _verifyHandlePermission(entry.handle, false); }
  catch (_) { allowed = false; }
  if (!allowed) { _closeRecentMenu(); showToast('Přístup k souboru zamítnut'); return; }

  try {
    const file = await entry.handle.getFile();
    const text = await file.text();
    const project = _parseYaml(text);
    if (!Array.isArray(project.screens) || project.screens.length === 0) {
      showToast('Neplatný projekt — chybí screens');
      return;
    }
    if (project.version && project.version > 1) {
      showToast('Varování: projekt byl vytvořen novější verzí editoru');
    }
    _applyProjectData(project);                 // resetuje _saveFileHandle = null
    _saveFileHandle = entry.handle;             // až PO _applyProjectData
    await _persistSaveHandle(entry.handle);
    await _pushRecentProject(entry.handle, project.projectName);  // promote na začátek
    _setSaveTooltip();
    _closeRecentMenu();
    localStorage.removeItem('sde-autosave');
    showToast('Projekt načten');
  } catch (err) {
    if (err && err.name === 'NotFoundError') {
      await _removeRecentProject(idx);
      await _renderRecentMenu();
      showToast('Soubor nenalezen — odebráno ze seznamu');
      return;
    }
    if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
      _closeRecentMenu();
      showToast('Přístup k souboru zamítnut');
      return;
    }
    showToast('Chyba při načítání: ' + (err && err.name ? err.name : err));
  }
}

async function removeRecentProject(ev, idx) {
  if (ev) ev.stopPropagation();   // neotvírej projekt při kliku na ×
  await _removeRecentProject(idx);
  await _renderRecentMenu();
}

async function clearRecentProjects() {
  await _clearRecentProjects();
  await _renderRecentMenu();
}

function _setSaveTooltip() {
  const btn = document.querySelector('.btn-proj-save-file');
  if (!btn) return;
  btn.title = _saveFileHandle
    ? 'Uložit do: ' + _saveFileHandle.name
    : 'Uložit projekt (vybere soubor)';
}

async function _resetSaveHandle() {
  _saveFileHandle = null;
  await _clearPersistedSaveHandle();
  _setSaveTooltip();
}

async function _pickAndSave(json) {
  const opts = {
    suggestedName: _projectFileName(),
    types: [{ description: 'YAML projekt', accept: { 'application/x-yaml': ['.yaml'] } }],
  };
  // startIn akceptuje FileSystemHandle (otevře pickeru v adresáři toho souboru)
  // nebo well-known string ('documents', 'downloads', …). FSA API ho ignoruje, pokud nesedí.
  if (_saveFileHandle) opts.startIn = _saveFileHandle;
  const handle = await window.showSaveFilePicker(opts);
  await _writeToHandle(handle, json);
  _saveFileHandle = handle;
  await _persistSaveHandle(handle);
  await _pushRecentProject(handle, APP.projectName);
  _afterSuccessfulSave();
  _setSaveTooltip();
  showToast('Projekt uložen');
}

async function _handleSaveError(err, json) {
  if (err.name === 'AbortError') return;
  if (err.name === 'NotFoundError') {
    await _resetSaveHandle();
    showToast('Původní soubor nenalezen — vyber znovu');
    // Re-open pickeru jako čerstvý save-as
    try { await _pickAndSave(json); } catch (e2) { if (e2.name !== 'AbortError') showToast('Chyba: ' + e2.name); }
    return;
  }
  if (err.name === 'NotAllowedError' || err.name === 'SecurityError') {
    await _resetSaveHandle();
    showToast('Přístup k souboru zamítnut');
    return;
  }
  showToast('Chyba při ukládání: ' + err.name);
}

function _saveProjectDownload(json) {
  const blob = new Blob([json], { type: 'application/x-yaml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = _projectFileName();
  a.click();
  URL.revokeObjectURL(a.href);
  _afterSuccessfulSave();
  showToast('Projekt stažen');
}

function saveProject() {
  _saveProjectDownload(_projectToYaml(_buildProject()));
  if (window.SIM_ONLY) window._rvSimDirty = false;
}

async function saveProjectToFile() {
  const json = _projectToYaml(_buildProject());

  if (!window.showSaveFilePicker) { _saveProjectDownload(json); return; }

  try {
    if (_saveFileHandle) {
      // Silent přepis cacheovaného souboru. Permission ověření je rychlé, pokud
      // už bylo uděleno; jinak zobrazí Chrome prompt (povolen user-gestureem
      // tlačítka).
      if (!(await _verifyHandlePermission(_saveFileHandle, true))) {
        // Uživatel odmítl — fallback na čerstvý picker
        await _pickAndSave(json);
        return;
      }
      await _writeToHandle(_saveFileHandle, json);
      await _pushRecentProject(_saveFileHandle, APP.projectName);
      _afterSuccessfulSave();
      showToast('Projekt uložen (' + _saveFileHandle.name + ')');
    } else {
      await _pickAndSave(json);
    }
  } catch (err) {
    await _handleSaveError(err, json);
  }
}

async function saveProjectAs() {
  const json = _projectToYaml(_buildProject());

  if (!window.showSaveFilePicker) { _saveProjectDownload(json); return; }

  try {
    await _pickAndSave(json);
  } catch (err) {
    await _handleSaveError(err, json);
  }
}

function _applyProjectData(project) {
  if (typeof _selClear === 'function') _selClear();
  // Cíl posledního Uložit už nepatří k novému projektu — resetujeme. Pokud volající
  // (loadProject) získá nový handle, přiřadí ho hned po _applyProjectData.
  _saveFileHandle = null;
  _clearPersistedSaveHandle();   // fire-and-forget (Promise)
  _setSaveTooltip();
  APP._screenFilter = '';
  const slSearch = document.getElementById('sl-search');
  if (slSearch) slSearch.value = '';
  APP._diagScreenFilter = '';
  const diagSlSearch = document.getElementById('diag-sl-search');
  if (diagSlSearch) diagSlSearch.value = '';
  APP._listDetailMode = null;
  APP._listDetailRecordIdx = 0;
  APP.screens = project.screens;
  // Náměty KV-R16733: stabilní uid obrazovek + diskuse + přijatá verze (formatVersion 3).
  // Starší projekty (formatVersion ≤ 2) se doplní bez ztráty — screen.comment zůstává poznámkou analytika.
  reviewEnsureUids(APP.screens);
  APP.review = (project.review && typeof project.review === 'object') ? project.review : { baseline: null };
  APP.diagram = project.diagram || { positions: {}, edges: [] };
  // Migrate edges to new unified format
  if (Array.isArray(APP.diagram.edges)) {
    APP.diagram.edges = _migrateEdges(APP.diagram.edges);
  }
  // Initialize logicNodes if missing
  if (!Array.isArray(APP.diagram.logicNodes)) {
    APP.diagram.logicNodes = [];
  }
  // Restore counter (fallback for hand-edited JSON)
  if (typeof APP.diagram._logicNodeCounter !== 'number') {
    APP.diagram._logicNodeCounter = Math.max(
      0,
      ...APP.diagram.logicNodes.map(n => parseInt((n.id || '').split('-')[1]) || 0)
    );
  }
  // Initialize aliasNodes if missing
  _initAliasNodesMigration();
  _diagExpandedScreens = new Set();
  _diagEdgeHiddenPorts = new Set();
  _diagHideLogicEdges = false;
  // Normalizuj klíče positions na integers (JSON deserializuje jako strings)
  if (APP.diagram.positions) {
    const rawPos = APP.diagram.positions;
    APP.diagram.positions = {};
    Object.keys(rawPos).forEach(k => {
      APP.diagram.positions[parseInt(k, 10)] = rawPos[k];
    });
  }
  APP.undoStacks = APP.screens.map(() => []);
  APP.redoStacks = APP.screens.map(() => []);
  APP.editorSeqStacks = APP.screens.map(() => []);
  APP.editorRedoSeqStacks = APP.screens.map(() => []);
  APP.structUndoStack = [];
  APP.structRedoStack = [];
  APP.structSeqStack = [];
  APP.structRedoSeqStack = [];
  APP.diagSeqStack = [];
  APP.diagRedoSeqStack = [];
  APP._undoSeq = 0;
  APP.diagUndoStack = [];
  APP.diagRedoStack = [];
  APP.currentScreenIdx = 0;
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = null;
  // Doplň chybějící positions
  APP.screens.forEach((_, idx) => {
    if (!APP.diagram.positions[idx]) {
      APP.diagram.positions[idx] = { x: 60 + idx * 120, y: 60 };
    }
  });
  APP.projectName = project.projectName || null;
  document.getElementById('tb-projectname').value = APP.projectName || '';
  document.getElementById('tb-proccode').value = APP.model.procCode || '';
  document.getElementById('tb-screenname').value = APP.model.screenName || '';
  initScreenTypeBar();
  initScreenBackColorBar();
  renderCanvas(APP.model);
  showPropertyEmpty();
  renderScreenList();
  renderDiagram();
  APP.diagUndoStack.push(JSON.stringify(APP.diagram)); // initial diagram snapshot
  pushStructUndo(); // baseline strukturního snímku
  _updateUndoButtons();
}

async function loadProject() {
  if (!window.showOpenFilePicker) { _loadProjectFallback(); return; }
  let handle;
  try {
    [handle] = await window.showOpenFilePicker({
      types: [{ description: 'YAML projekt', accept: { 'application/x-yaml': ['.yaml', '.yml'] } }],
      multiple: false,
    });
  } catch (err) {
    if (err.name === 'AbortError') return;
    showToast('Chyba při výběru souboru: ' + err.name);
    return;
  }
  try {
    const file = await handle.getFile();
    const text = await file.text();
    const project = _parseYaml(text);
    if (!Array.isArray(project.screens) || project.screens.length === 0) {
      showToast('Neplatný projekt — chybí screens');
      return;
    }
    if (project.version && project.version > 1) {
      showToast('Varování: projekt byl vytvořen novější verzí editoru');
    }
    _applyProjectData(project);                  // resetuje _saveFileHandle
    _saveFileHandle = handle;                    // nastavíme nový handle z otevřeného souboru
    await _persistSaveHandle(handle);
    await _pushRecentProject(handle, project.projectName);
    _setSaveTooltip();
    localStorage.removeItem('sde-autosave');
    showToast('Projekt načten');
  } catch (err) {
    showToast('Chyba při načítání projektu: ' + err.message);
  }
}

function _loadProjectFallback() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.yaml,.yml';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const project = _parseYaml(ev.target.result);
        if (!Array.isArray(project.screens) || project.screens.length === 0) {
          showToast('Neplatný projekt — chybí screens');
          return;
        }
        if (project.version && project.version > 1) {
          showToast('Varování: projekt byl vytvořen novější verzí editoru');
        }
        _applyProjectData(project);
        localStorage.removeItem('sde-autosave');
        showToast('Projekt načten');
      } catch (err) {
        showToast('Chyba při načítání projektu: ' + err.message);
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

function openImportModal() {
  document.getElementById('import-textarea').value = '';
  openModal('import-modal');
}

function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('import-textarea').value = e.target.result;
  };
  reader.readAsText(file, 'utf-8');
}

function confirmImport() {
  const xml = document.getElementById('import-textarea').value.trim();
  if (!xml) { showToast('Vlož XML nebo vyber soubor'); return; }
  try {
    pushUndo();
    APP.model = reviewMarkOrigin(reviewCarryProjectFields(APP.model, parseXML(xml)), 'import');
    APP.selectedCode = null;
    closeModal('import-modal');
    document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
    initScreenTypeBar();
    initScreenBackColorBar();
    renderCanvas(APP.model);
    showPropertyEmpty();
    showToast('XML načteno');
  } catch (e) {
    showToast('Chyba parsování: ' + e.message);
    console.error(e);
  }
}

function exportCopy() {
  if (!APP.model) { showToast('Nejprve načti XML'); return; }
  const xml = serializeXML(APP.model);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(xml).then(() => {
      showToast('XML zkopírováno do schránky');
    }).catch(() => fallbackCopy(xml));
  } else {
    fallbackCopy(xml);
  }
}

function fallbackCopy(xml) {
  const ta = document.createElement('textarea');
  ta.value = xml;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('XML zkopírováno');
}

function exportDownload() {
  if (!APP.model) { showToast('Nejprve načti XML'); return; }
  const xml = serializeXML(APP.model);
  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `screen-${APP.model.screenType}-definition.xml`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Stahování spuštěno');
}

function openImportSQLModal() {
  document.getElementById('import-sql-textarea').value = '';
  openModal('import-sql-modal');
}

function confirmImportSQL() {
  const sql = document.getElementById('import-sql-textarea').value.trim();
  if (!sql) { showToast('Vlož SQL string'); return; }
  try {
    pushUndo();
    const { model, banners } = parseSQL(sql);
    APP.model = reviewMarkOrigin(reviewCarryProjectFields(APP.model, model), 'import');
    APP.selectedCode = null;
    closeModal('import-sql-modal');
    document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
    initScreenTypeBar();
    initScreenBackColorBar();
    renderCanvas(APP.model);
    showPropertyEmpty();
    showSqlBanners(banners);
    if (banners.length > 0) {
      // Switch to SQL tab to show banners
      switchPanelTab('sql', null);
      const panel = document.getElementById('xml-panel');
      if (!panel.classList.contains('open')) panel.classList.add('open');
      document.getElementById('xml-bar-arrow').textContent = '▲ XML / SQL';
    }
    showToast('SQL načteno' + (banners.length > 0 ? ` (${banners.length} varování)` : ''));
  } catch (e) {
    showToast('Chyba parsování SQL: ' + e.message);
    console.error(e);
  }
}

function exportCopySQL() {
  if (!APP.model) { showToast('Nejprve načti definici'); return; }
  const sql = serializeSQL(APP.model);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(sql).then(() => showToast('SQL zkopírováno do schránky')).catch(() => _fallbackCopyText(sql, 'SQL'));
  } else { _fallbackCopyText(sql, 'SQL'); }
}

function exportDownloadSQL() {
  if (!APP.model) { showToast('Nejprve načti definici'); return; }
  const sql = serializeSQL(APP.model);
  const blob = new Blob([sql], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `screen-${APP.model.screenType}-definition.sql`; a.click();
  URL.revokeObjectURL(url);
  showToast('Stahování SQL spuštěno');
}

// Formát kompatibilní s ExportOknoYamlAndCreateMermaid PowerShell skriptem
// a `Import YAML` (klíče: proc_code, okno_typ, popis, syntaxe). Syntaxe obsahuje SQL.
function _buildScreenYAML(model) {
  const procCode = (model.procCode || '').replace(/^dbo\./i, '').trim();
  return {
    proc_code: procCode || (model.screenName || ''),
    okno_typ: model.screenType ? parseInt(model.screenType, 10) || model.screenType : '',
    popis: '',
    syntaxe: serializeSQL(model),
  };
}

function _screenYamlFileName(model) {
  const base = (model.procCode || model.screenName || `screen-${model.screenType || 'unknown'}`)
    .replace(/^dbo\./i, '')
    .replace(/[^a-z0-9áčďéěíňóřšťúůýž_-]/gi, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
  return (base || 'screen') + '.yaml';
}

function exportCopyYAML() {
  if (!APP.model) { showToast('Nejprve načti definici'); return; }
  let yaml;
  try { yaml = _projectToYaml(_buildScreenYAML(APP.model)); }
  catch (e) { showToast('Chyba serializace: ' + e.message); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(yaml).then(() => showToast('YAML zkopírováno do schránky')).catch(() => _fallbackCopyText(yaml, 'YAML'));
  } else { _fallbackCopyText(yaml, 'YAML'); }
}

function exportDownloadYAML() {
  if (!APP.model) { showToast('Nejprve načti definici'); return; }
  let yaml;
  try { yaml = _projectToYaml(_buildScreenYAML(APP.model)); }
  catch (e) { showToast('Chyba serializace: ' + e.message); return; }
  const blob = new Blob([yaml], { type: 'application/x-yaml;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = _screenYamlFileName(APP.model); a.click();
  URL.revokeObjectURL(url);
  showToast('Stahování YAML spuštěno');
}

function _readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = e => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Chyba čtení souboru: ' + (reader.error?.message ?? '')));
    reader.readAsText(file, 'utf-8');
  });
}

function _extractYamlSyntaxe(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^syntaxe:\s*\|[-]?\s*$/.test(lines[i])) { startIdx = i; break; }
  }
  if (startIdx === -1) throw new Error('Blok syntaxe nenalezen');
  const firstContentLine = lines[startIdx + 1];
  if (firstContentLine === undefined) throw new Error('Blok syntaxe je prázdný');
  const indent = firstContentLine.match(/^(\s*)/)[1].length;
  if (indent === 0) throw new Error('Blok syntaxe nemá odsazení');
  const result = [];
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') { result.push(''); continue; }
    if (line.match(/^\s*/)[0].length < indent) break;
    result.push(line.slice(indent));
  }
  if (result.length === 0) throw new Error('Blok syntaxe je prázdný');
  return result.join('\n');
}

function _parseMermaid(text) {
  // Normalize line endings
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  // 1. Strip frontmatter
  text = text.replace(/^---[\s\S]*?---\s*\n/, '');

  // 2. classDef mapa (ignoruj built-in 'str')
  const classDefs = {};
  const cdRe = /^\s*classDef\s+(\S+)\s+stroke:([^,;\s]+)/mg;
  let m;
  while ((m = cdRe.exec(text)) !== null) {
    if (m[1] !== 'str') classDefs[m[1]] = m[2];
  }

  // 3. Edges + nodes
  const nodes = [];
  const nodeSet = {};   // id → index v nodes
  const edges = [];

  // 3a. Standalone node declarations: id["label"]:::class or id:::class
  const standaloneRe = /^\s*([\w-]+)(?:\["([^"]+)"\])?(?::::([\w-]+))?\s*$/mg;
  while ((m = standaloneRe.exec(text)) !== null) {
    const [, nId, nLabel, nClass] = m;
    // Skip lines that are Mermaid directives or empty
    if (!nClass && !nLabel) continue;
    if (nodeSet[nId] === undefined) {
      nodeSet[nId] = nodes.length;
      nodes.push({ id: nId });
    }
    const node = nodes[nodeSet[nId]];
    if (nLabel && node.label === undefined) node.label = nLabel;
    if (nClass && node.class === undefined) node.class = nClass;
  }

  // 3b. Edges (also registers nodes found in edge lines)
  const edgeRe = /^\s*([\w-]+)(?::::([\w-]+))?\s*-->\s*\|"(.*?)"\|\s*([\w-]+)(?::::([\w-]+))?/mg;
  while ((m = edgeRe.exec(text)) !== null) {
    const [, fromId, fromClass, rawLabel, toId, toClass] = m;
    // from node
    if (nodeSet[fromId] === undefined) {
      nodeSet[fromId] = nodes.length;
      nodes.push({ id: fromId });
    }
    if (fromClass && nodes[nodeSet[fromId]].class === undefined) {
      nodes[nodeSet[fromId]].class = fromClass;
    }
    // to node
    if (nodeSet[toId] === undefined) {
      nodeSet[toId] = nodes.length;
      nodes.push({ id: toId });
    }
    if (toClass && nodes[nodeSet[toId]].class === undefined) {
      nodes[nodeSet[toId]].class = toClass;
    }
    // edge
    edges.push({ from: fromId, to: toId, mmdLabel: rawLabel.trim() });
  }

  // 4. linkStyle mapa
  const linkStyles = {};
  const lsRe = /^\s*linkStyle\s+([\d,\s]+)\s+stroke:([^,;\s]+)/mg;
  while ((m = lsRe.exec(text)) !== null) {
    const color = m[2];
    m[1].split(',').forEach(idx => {
      const i = parseInt(idx.trim(), 10);
      if (!isNaN(i)) linkStyles[i] = color;
    });
  }

  return { nodes, edges, classDefs, linkStyles };
}

function _mermaidNodeRef(mmdId, nodeScreenIdx, nodeLogicIdx) {
  // Alias uzel?
  if (nodeLogicIdx['__alias__' + mmdId] !== undefined) {
    return nodeLogicIdx['__alias__' + mmdId];
  }
  if (nodeScreenIdx[mmdId] !== undefined) return { type: 'screen', id: nodeScreenIdx[mmdId] };
  if (nodeLogicIdx[mmdId] !== undefined)  return { type: 'logic',  id: nodeLogicIdx[mmdId] };
  return null;
}

// When opts.autoAlias is true, this function mutates nodes[], edges[],
// and APP.diagram.aliasNodes (creates new alias nodes). Returns aliasRedirects map.
function _dagreLayout(nodes, edges, nodeScreenIdx, nodeLogicIdx, opts) {
  opts = opts || {};

  // Fallback when dagre CDN is unavailable
  if (typeof dagre === 'undefined') {
    showToast('Knihovna dagre není dostupná — layout přeskočen');
    const OX = 60, OY = 60, COL_W = 220, ROW_H = 200, COLS = 4;
    nodes.forEach((n, i) => {
      const col = i % COLS, row = Math.floor(i / COLS);
      const pos = { x: OX + col * COL_W, y: OY + row * ROW_H };
      if (nodeScreenIdx[n.id] !== undefined) {
        APP.diagram.positions[nodeScreenIdx[n.id]] = pos;
      } else if (nodeLogicIdx['__alias__' + n.id] !== undefined) {
        const aliasRef  = nodeLogicIdx['__alias__' + n.id];
        const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === aliasRef.id);
        if (aliasNode) { aliasNode.x = pos.x; aliasNode.y = pos.y; }
      } else if (nodeLogicIdx[n.id] !== undefined) {
        const ln = APP.diagram.logicNodes.find(l => l.id === nodeLogicIdx[n.id]);
        if (ln) { ln.x = pos.x; ln.y = pos.y; }
      }
    });
    return {};
  }

  // Node size constants
  const PROCESS_W = 160, PROCESS_H = 75;
  const CONDITION_W = 130, CONDITION_H = 130;

  // Karta obrazovky/aliasu — rozměr dle ORIENTACE konkrétní obrazovky (+ rezerva na label)
  function _screenNodeSize(screenIdx) {
    const { w, h } = _thumbSizeFor(APP.screens[screenIdx]);
    return { width: w + 20, height: h + 40 };
  }

  function _nodeSize(nId) {
    if (nodeScreenIdx[nId] !== undefined) return _screenNodeSize(nodeScreenIdx[nId]);
    const aliasRef = nodeLogicIdx['__alias__' + nId];
    if (aliasRef !== undefined) {
      const an = (APP.diagram.aliasNodes || []).find(a => a.id === aliasRef.id);
      return _screenNodeSize(an ? an.screenIdx : undefined);
    }
    const lnId = nodeLogicIdx[nId];
    const ln   = lnId ? APP.diagram.logicNodes.find(l => l.id === lnId) : null;
    const isCondition = ln && ln.type === 'condition';
    return {
      width:  isCondition ? CONDITION_W : PROCESS_W,
      height: isCondition ? CONDITION_H : PROCESS_H
    };
  }

  function _buildGraph(nodeList, edgeList) {
    const g = new dagre.graphlib.Graph({ multigraph: true });
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: DAGRE_RANKSEP, marginx: 60, marginy: 60 });
    nodeList.forEach(n => g.setNode(n.id, _nodeSize(n.id)));
    edgeList.forEach((e, i) => g.setEdge(e.from, e.to, {}, 'e' + i));
    return g;
  }

  function _applyPositions(g, nodeList) {
    nodeList.forEach(n => {
      const gNode = g.node(n.id);
      if (!gNode) return;
      const pos = { x: gNode.x - gNode.width / 2, y: gNode.y - gNode.height / 2 };
      if (nodeScreenIdx[n.id] !== undefined) {
        APP.diagram.positions[nodeScreenIdx[n.id]] = pos;
      } else if (nodeLogicIdx['__alias__' + n.id] !== undefined) {
        const aliasRef  = nodeLogicIdx['__alias__' + n.id];
        const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === aliasRef.id);
        if (aliasNode) { aliasNode.x = pos.x; aliasNode.y = pos.y; }
      } else if (nodeLogicIdx[n.id] !== undefined) {
        const ln = APP.diagram.logicNodes.find(l => l.id === nodeLogicIdx[n.id]);
        if (ln) { ln.x = pos.x; ln.y = pos.y; }
      }
    });
  }

  // --- Pass 1 ---
  const g1 = _buildGraph(nodes, edges);
  dagre.layout(g1);

  // --- Auto-alias ---
  const aliasRedirects = {};

  if (opts.autoAlias) {
    const candidates = _autoCreateAliases(g1, nodes, edges, nodeScreenIdx, nodeLogicIdx);

    if (candidates.length > 0) {
      for (const cand of candidates) {
        const aliasNode = _createAliasNode(cand.screenIdx, 0, 0);
        aliasNode.autoCreated = true;
        const aliasLayoutId = aliasNode.id;

        // Register in lookup tables
        nodes.push({ id: aliasLayoutId });
        nodeLogicIdx['__alias__' + aliasLayoutId] = { type: 'alias', id: aliasNode.id };

        // Redirect edges and record
        cand.edgeIndices.forEach(ei => {
          edges[ei].to = aliasLayoutId;
          aliasRedirects[ei] = { aliasNodeId: aliasNode.id, aliasLayoutId };
        });
      }

      // --- Pass 2 (new graph) ---
      const g2 = _buildGraph(nodes, edges);
      dagre.layout(g2);
      _applyPositions(g2, nodes);
      return aliasRedirects;
    }
  }

  // No auto-alias or no candidates — apply pass 1 positions
  _applyPositions(g1, nodes);
  return aliasRedirects;
}

const DAGRE_RANKSEP = 200;

function _autoCreateAliases(g, nodes, edges, nodeScreenIdx, nodeLogicIdx) {
  const MIN_IN_DEGREE = 3;
  const MIN_X_GAP = DAGRE_RANKSEP;
  const MIN_GROUP_SIZE = 2;
  const MAX_ALIASES = 8;

  // 1. Collect incoming edges per target
  const incoming = {};
  nodes.forEach(n => incoming[n.id] = []);
  edges.forEach((e, i) => {
    if (incoming[e.to]) incoming[e.to].push({ sourceId: e.from, edgeIdx: i });
  });

  // 2. Build candidate list, sorted by in-degree descending (most impactful first)
  const candidateEntries = Object.entries(incoming)
    .filter(([targetId, sources]) =>
      sources.length >= MIN_IN_DEGREE && nodeScreenIdx[targetId] !== undefined
    )
    .sort((a, b) => b[1].length - a[1].length);

  const results = [];

  for (const [targetId, sources] of candidateEntries) {
    // 3. Get x-coordinates of sources from dagre
    const sourceXs = sources.map(s => ({
      ...s,
      x: g.node(s.sourceId)?.x ?? 0
    }));

    // 4. Median split
    const sorted = [...sourceXs].sort((a, b) => a.x - b.x);
    const medianX = sorted[Math.floor(sorted.length / 2)].x;
    let groupLow  = sorted.filter(s => s.x < medianX);
    let groupHigh = sorted.filter(s => s.x >= medianX);

    // Forced half-split if one group empty
    if (!groupLow.length || !groupHigh.length) {
      const mid = Math.floor(sorted.length / 2);
      groupLow  = sorted.slice(0, mid);
      groupHigh = sorted.slice(mid);
    }
    if (!groupLow.length || !groupHigh.length) continue;

    // 5. Check x-distance gap
    const maxLowX  = Math.max(...groupLow.map(s => s.x));
    const minHighX = Math.min(...groupHigh.map(s => s.x));
    if (minHighX - maxLowX < MIN_X_GAP) continue;

    // 6. Smaller group gets the alias
    const aliasGroup = groupLow.length <= groupHigh.length ? groupLow : groupHigh;
    if (aliasGroup.length < MIN_GROUP_SIZE) continue;

    results.push({
      targetId,
      screenIdx: nodeScreenIdx[targetId],
      edgeIndices: aliasGroup.map(s => s.edgeIdx)
    });

    if (results.length >= MAX_ALIASES) break;
  }

  return results;
}

function _refToLayoutId(ref) {
  if (!ref) return null;
  if (ref.type === 'screen') return 'screen-' + ref.id;
  if (ref.type === 'logic')  return ref.id;
  if (ref.type === 'alias')  return ref.id;
  return null;
}

function autoLayoutDiagram() {
  if (APP._diagReadOnly) return;
  const nodes = [];
  const nodeScreenIdx = {};
  const nodeLogicIdx  = {};

  // Screen nodes
  Object.keys(APP.diagram.positions).forEach(k => {
    const idx = parseInt(k, 10);
    if (isNaN(idx) || idx >= APP.screens.length) return;
    const id = 'screen-' + idx;
    nodes.push({ id });
    nodeScreenIdx[id] = idx;
  });

  // Logic nodes
  (APP.diagram.logicNodes || []).forEach(ln => {
    nodes.push({ id: ln.id });
    nodeLogicIdx[ln.id] = ln.id;
  });

  // Alias nodes — keep all existing aliases as-is, just reposition them
  (APP.diagram.aliasNodes || []).forEach(an => {
    nodes.push({ id: an.id });
    nodeLogicIdx['__alias__' + an.id] = { type: 'alias', id: an.id };
  });

  // Edges — pass all existing edges to dagre for layout (no alias recreation)
  const edges = [];
  (APP.diagram.edges || []).forEach((e) => {
    const from = _refToLayoutId(e.from);
    const to   = _refToLayoutId(e.to);
    if (from && to) {
      edges.push({ from, to });
    }
  });

  if (!nodes.length) return;

  // autoAlias: false — respect existing aliases, only recompute positions
  _dagreLayout(nodes, edges, nodeScreenIdx, nodeLogicIdx, { autoAlias: false });

  // Ruční zlomy po přerovnání nedávají smysl → smaž je (vratné přes Undo)
  (APP.diagram.edges || []).forEach(e => { if (e.waypoints) delete e.waypoints; });

  pushDiagUndo();
  renderDiagram();
  showToast('Auto-layout dokončen');
}

function _createAsLogicNode(mmdId, color, nodeLogicIdx) {
  const ln = _createLogicNode('process', 0, 0);
  ln.label = mmdId;
  ln.color = color || '#4caf50';
  APP.diagram.logicNodes.push(ln);
  nodeLogicIdx[mmdId] = ln.id;
}

// Mapování @tlacitko hodnot z Mermaid/TA SQL logu (krátké aliasy)
// + full title aliasy z HTML logu (title="Button_*"). Lookup je case-insensitive
// (klíče uppercase), takže Button_cust_1 ↔ Button_Cust_1 namapují na canonical.
const _TLACITKO_MAP = {
  // Krátké aliasy (TA SQL log @menuCode/@button)
  'OK':            'Button_OK',
  'ESC':           'Button_Esc',
  'BUTTON_1':      'Button_1',
  'BUTTON_2':      'Button_2',
  'BUTTON_3':      'Button_3',
  'BUTTON_4':      'Button_4',
  'CUST1':         'Button_Cust_1',
  'CUST2':         'Button_Cust_2',
  'CUST3':         'Button_Cust_3',
  'CUST4':         'Button_Cust_4',
  // Full titles (HTML log z title atributu) — identity mapping na canonical kód
  'BUTTON_OK':     'Button_OK',
  'BUTTON_ESC':    'Button_Esc',
  'BUTTON_CUST_1': 'Button_Cust_1',
  'BUTTON_CUST_2': 'Button_Cust_2',
  'BUTTON_CUST_3': 'Button_Cust_3',
  'BUTTON_CUST_4': 'Button_Cust_4',
  'BUTTON_END':    'Button_End',
};

function _mermaidExtractFromPort(mmdLabel, fromMmdId, nodeScreenIdx) {
  if (!mmdLabel) return null;
  // Najdi @tlacitko='XXX', @menuCode=XXX, nebo @button=XXX
  const m = mmdLabel.match(/@tlacitko\s*=\s*'([^']+)'/i)
         || mmdLabel.match(/@menuCode\s*=\s*'?([^',]+)'?/i)
         || mmdLabel.match(/@button\s*=\s*'?([^',]+)'?/i);
  if (!m) return null;
  const raw = m[1].trim().toUpperCase();
  const mapped = _TLACITKO_MAP[raw] || null;
  if (!mapped) return null;
  // Ověř že zdrojová obrazovka má toto tlačítko (pokud je to screen)
  const screenIdx = nodeScreenIdx[fromMmdId];
  if (screenIdx === undefined) return mapped; // logic node — vrať mapovaný kód bez ověření
  const screen = APP.screens[screenIdx];
  if (!screen) return mapped;
  // Case-insensitive hledání — vrať skutečný kód z obrazovky
  const mappedLc = mapped.toLowerCase();
  const mi = (screen.menu?.menuItems || []).find(m => m.code.toLowerCase() === mappedLc);
  if (mi) return mi.code;
  const btn = (screen.uiItems || []).find(u => u.type === 'ButtonItem' && u.code.toLowerCase() === mappedLc);
  if (btn) return btn.code;
  return mapped; // tlačítko na obrazovce neexistuje — vrať mapovaný kód i tak
}

function importMermaid() {
  if (_projectDirty) {
    openModal('mermaid-import-modal');
  } else {
    _doImportMermaid();
  }
}

function _confirmMermaidImport() {
  closeModal('mermaid-import-modal');
  _doImportMermaid();
}

let _mermaidYamlResolve = null;

function _askImportYaml() {
  return new Promise(resolve => {
    _mermaidYamlResolve = (answer) => {
      _mermaidYamlResolve = null;
      closeModal('mermaid-yaml-modal');
      resolve(answer);
    };
    openModal('mermaid-yaml-modal');
  });
}

function _openFilePicker(accept, multiple) {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    if (multiple) input.multiple = true;
    let resolved = false;
    input.onchange = (e) => {
      resolved = true;
      resolve(Array.from(e.target.files));
    };
    const onFocus = () => {
      window.removeEventListener('focus', onFocus);
      setTimeout(() => { if (!resolved) resolve([]); }, 300);
    };
    window.addEventListener('focus', onFocus);
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  });
}

async function _doImportMermaid() {
  // Krok 1: výběr Mermaid souboru
  const mmdFiles = await _openFilePicker('.mmd,.md', false);
  if (!mmdFiles.length) return;
  const mmdFile = mmdFiles[0];

  // Parsování Mermaid
  const mmdText = await _readFileAsText(mmdFile);
  const { nodes, edges, classDefs, linkStyles } = _parseMermaid(mmdText);
  if (!edges.length) { showToast('Mermaid: žádné hrany nenalezeny'); return; }

  // Krok 2: otázka + výběr YAML souborů (volitelný)
  const wantYaml = await _askImportYaml();
  const yamlFiles = wantYaml ? await _openFilePicker('.yaml,.yml', true) : [];

  // YAML mapa: id → File
  const yamlMap = {};
  yamlFiles.forEach(f => {
    const key = f.name.replace(/\.ya?ml$/i, '');
    yamlMap[key] = f;
  });

  // Reset projektu
  init();
  // Post-init cleanup — smaž phantom stav který init() vytvoří
  APP.screens          = [];
  APP.undoStacks       = [];
  APP.redoStacks       = [];
  APP.diagram.positions       = {};
  APP.diagram.edges           = [];
  APP.diagram.logicNodes      = [];
  APP.diagram._logicNodeCounter = 0;
  APP.diagram.aliasNodes = [];
  APP.diagram._aliasNodeCounter = 0;
  APP.diagUndoStack    = [];
  APP.diagRedoStack    = [];
  APP.currentScreenIdx = -1;

  // Název projektu
  APP.projectName = mmdFile.name.replace(/\.(mmd|md)$/i, '');
  const pnInput = document.getElementById('tb-projectname');
  if (pnInput) pnInput.value = APP.projectName;

  // Zpracuj uzly
  const nodeScreenIdx = {};
  const nodeLogicIdx  = {};
  let screenCount = 0, logicCount = 0;

  for (const pNode of nodes) {
    const nodeColor = classDefs[pNode.class] || null;

    // Alias uzel: třída 'alias' + label odpovídá existující obrazovce
    if (pNode.class === 'alias') {
      const labelLower = (pNode.label || pNode.id).toLowerCase().replace(/['"]/g, '');
      const matchIdx = APP.screens.findIndex(s =>
        (s.screenName || '').toLowerCase() === labelLower ||
        (s.procCode   || '').toLowerCase() === labelLower
      );
      if (matchIdx !== -1) {
        const aliasNode = _createAliasNode(matchIdx, 0, 0);
        nodeLogicIdx['__alias__' + pNode.id] = { type: 'alias', id: aliasNode.id };
      } else {
        showToast(`Alias '${pNode.id}': nenalezena odpovídající obrazovka, vytvořen jako logický uzel`);
        // Fallback: create as logic node (use pNode.id as key for edge resolution)
        const ln = _createLogicNode('process', 0, 0);
        ln.label = pNode.label || pNode.id;
        ln.color = '#718096';
        APP.diagram.logicNodes.push(ln);
        nodeLogicIdx[pNode.id] = ln.id;
      }
      continue; // skip normal yaml/logic processing
    }

    if (yamlMap[pNode.id]) {
      try {
        const text = await _readFileAsText(yamlMap[pNode.id]);
        const syntaxe = _extractYamlSyntaxe(text);
        const model = syntaxe.trimStart().startsWith('<')
          ? parseXML(syntaxe)
          : parseSQL(syntaxe).model;
        model.screenName = pNode.id;
        model.diagColor  = nodeColor;
        nodeScreenIdx[pNode.id] = APP.screens.length;
        APP.screens.push(reviewMarkOrigin(model, 'import'));
        APP.undoStacks.push([]);
        APP.redoStacks.push([]);
        screenCount++;
      } catch (err) {
        showToast(`${pNode.id}: ${err.message}`);
        _createAsLogicNode(pNode.id, nodeColor, nodeLogicIdx);
        logicCount++;
      }
    } else {
      _createAsLogicNode(pNode.id, nodeColor, nodeLogicIdx);
      logicCount++;
    }
  }

  // Layout (with auto-alias)
  const aliasRedirects = _dagreLayout(nodes, edges, nodeScreenIdx, nodeLogicIdx, { autoAlias: true });

  // Hrany — parsování @tlacitko z podmínky na fromPort
  // Note: edges[i].to may have been mutated by auto-alias to alias layout ID
  // _mermaidNodeRef resolves via nodeLogicIdx['__alias__' + aliasId] registered by _dagreLayout
  edges.forEach((pe, i) => {
    const fromRef = _mermaidNodeRef(pe.from, nodeScreenIdx, nodeLogicIdx);
    const toRef   = _mermaidNodeRef(pe.to,   nodeScreenIdx, nodeLogicIdx);
    if (!fromRef || !toRef) return;
    APP.diagram.edges.push({
      from:      fromRef,
      fromPort:  _mermaidExtractFromPort(pe.mmdLabel, pe.from, nodeScreenIdx),
      to:        toRef,
      label:     '',
      condition: pe.mmdLabel,
      color:     linkStyles[i] || null
    });
  });

  // Baseline undo snapshot + render
  pushDiagUndo();
  if (APP.screens.length > 0) switchScreen(0);
  _reseedStructBaseline();
  renderScreenList();
  renderDiagram();
  _scheduleAutosave();
  const autoAliasCount = new Set(Object.values(aliasRedirects).map(r => r.aliasNodeId)).size;
  const aliasPart = autoAliasCount ? `, ${autoAliasCount} auto-aliasů` : '';
  showToast(`Importováno: ${screenCount} obrazovek, ${logicCount} logických uzlů, ${APP.diagram.edges.length} hran${aliasPart}`);
}

// ===== Import TA SQL log =====
// Vytvoří nový projekt z PROC EXEC log souboru (viz tools/ProcExecLogToMermaid.ps1).
// Parsování je pure-text (žádná DB) — implementace v js/ta-sql-log-parser.js.

// Povolí/zakáže skupinu „Úroveň porovnání" podle stavu merge checkboxu.
// prefix = 'ta-sql-log' | 'html-log'
function _toggleCmpLevel(prefix, enabled) {
  const group = document.getElementById(prefix + '-cmp-group');
  if (!group) return;
  group.style.opacity = enabled ? '1' : '0.45';
  group.style.pointerEvents = enabled ? '' : 'none';
  group.querySelectorAll('input[type=radio]').forEach(r => { r.disabled = !enabled; });
}

// Lidský popisek mergeMode pro toast.
function _cmpModeLabel(mode) {
  if (mode === 'struct') return 'struktura';
  if (mode === 'xml') return 'celé XML';
  return 'jen ProcCode';
}

// Sestaví „ [merge: <mód>, N variant navíc]" část toastu po importu logu.
// Počítá obrazovky-varianty navíc (screenName končící „(var. N)", tj. 2. a další
// výskyt téhož ProcCode rozdělený dle úrovně porovnání) s českým skloňováním.
function _mergeToastPart(opts) {
  if (!opts.merge) return '';
  const n = APP.screens.filter(s => /\(var\. \d+\)$/.test(s.screenName || '')).length;
  let variantPart = '';
  if (n > 0) {
    const word = n === 1 ? 'varianta' : (n <= 4 ? 'varianty' : 'variant');
    variantPart = `, ${n} ${word} navíc`;
  }
  return ` [merge: ${_cmpModeLabel(opts.mergeMode)}${variantPart}]`;
}

function importTaSqlLog() {
  // Dirty warning se zobrazí jen pokud projekt obsahuje neuložené změny
  const dirtyWarn = document.getElementById('ta-sql-log-dirty-warn');
  if (dirtyWarn) dirtyWarn.style.display = _projectDirty ? 'block' : 'none';
  openModal('ta-sql-log-modal');
}

async function _confirmTaSqlLogImport() {
  const merge = document.getElementById('ta-sql-log-merge')?.checked ?? true;
  const mergeMode = document.querySelector('input[name="ta-sql-log-cmp"]:checked')?.value || 'proc';
  closeModal('ta-sql-log-modal');
  const files = await _openFilePicker('.sql,.log,.txt', false);
  if (!files.length) return;
  await _doImportTaSqlLog(files[0], { merge, mergeMode });
}

async function _doImportTaSqlLog(file, opts) {
  let parsed;
  try {
    const text = await _readFileAsText(file);
    parsed = parseTaSqlLog(text);
  } catch (err) {
    showToast('Chyba čtení logu: ' + err.message);
    return;
  }
  if (!parsed.steps.length) {
    showToast('V logu nebyl nalezen žádný step');
    return;
  }

  const { screens: screenSpecs, stepNodeId } = buildTaSqlScreenList(parsed.steps, opts);
  const edgeSpecs = buildTaSqlEdgeList(parsed.steps, stepNodeId, opts);

  // Reset projektu (stejně jako _doImportMermaid)
  init();
  APP.screens          = [];
  APP.undoStacks       = [];
  APP.redoStacks       = [];
  APP.diagram.positions       = {};
  APP.diagram.edges           = [];
  APP.diagram.logicNodes      = [];
  APP.diagram._logicNodeCounter = 0;
  APP.diagram.aliasNodes = [];
  APP.diagram._aliasNodeCounter = 0;
  APP.diagUndoStack    = [];
  APP.diagRedoStack    = [];
  APP.currentScreenIdx = -1;

  // Název projektu — z názvu logu (bez přípony)
  APP.projectName = file.name.replace(/\.(sql|log|txt)$/i, '');
  const pnInput = document.getElementById('tb-projectname');
  if (pnInput) pnInput.value = APP.projectName;

  // Vytvoř obrazovky
  const nodeScreenIdx = {};
  const nodeLogicIdx  = {};
  let screenCount = 0, placeholderCount = 0;

  for (const spec of screenSpecs) {
    let model = null;
    if (spec.xml) {
      try {
        model = parseXML(spec.xml);
      } catch (err) {
        console.warn(`Step ${spec.stepIdx + 1} (${spec.procName}): chyba parsování XML — ` + err.message);
        model = null;
      }
    }
    if (!model) {
      // Placeholder screen — bez UI items, ale s metadaty
      model = createDefaultModel();
      model.uiItems = [];
      placeholderCount++;
    }
    model.screenName = spec.nodeId;
    model.procCode   = 'dbo.' + spec.procName;
    // Volitelný okno_typ override z params
    if (spec.params.okno_typ) model.screenType = String(spec.params.okno_typ);
    model.diagColor  = '#4299e1'; // modrá — odliš od ručně vytvořených obrazovek

    nodeScreenIdx[spec.nodeId] = APP.screens.length;
    APP.screens.push(reviewMarkOrigin(model, 'import'));
    APP.undoStacks.push([]);
    APP.redoStacks.push([]);
    screenCount++;
  }

  // Vytvoř hrany
  for (const e of edgeSpecs) {
    const fromIdx = nodeScreenIdx[e.from];
    const toIdx   = nodeScreenIdx[e.to];
    if (fromIdx === undefined || toIdx === undefined) continue;
    APP.diagram.edges.push({
      from:      { type: 'screen', id: fromIdx },
      fromPort:  _mermaidExtractFromPort(e.label, e.from, nodeScreenIdx),
      to:        { type: 'screen', id: toIdx },
      label:     '',
      condition: e.label,
      color:     null,
    });
  }

  // Layout přes existující dagre helper
  const layoutNodes = screenSpecs.map(s => ({ id: s.nodeId }));
  const layoutEdges = edgeSpecs.map(e => ({ from: e.from, to: e.to }));
  _dagreLayout(layoutNodes, layoutEdges, nodeScreenIdx, nodeLogicIdx, { autoAlias: true });

  pushDiagUndo();
  if (APP.screens.length > 0) switchScreen(0);
  _reseedStructBaseline();
  renderScreenList();
  renderDiagram();
  _scheduleAutosave();

  const phPart = placeholderCount ? `, ${placeholderCount} placeholderů (chybí XML)` : '';
  const mergePart = _mergeToastPart(opts);
  showToast(`TA log: ${screenCount} obrazovek, ${APP.diagram.edges.length} hran${phPart}${mergePart}`);
}

// ===== Import HTML log =====
// Vytvoří nový projekt z HTML log souboru (výstup `dbo.yat_fn_lgs_wmsc_pda_log2html`).
// Parsování je čistě DOM-based (žádná DB) — implementace v js/html-log-parser.js.
// Okna s UIDefinition XML (".detail_section" toggle "Definice okna") se převedou na plný model
// přes parseXML(); okna bez XML zůstanou placeholderem (žlutá barva v diagramu).

function importHtmlLog() {
  const dirtyWarn = document.getElementById('html-log-dirty-warn');
  if (dirtyWarn) dirtyWarn.style.display = _projectDirty ? 'block' : 'none';
  openModal('html-log-modal');
}

async function _confirmHtmlLogImport() {
  const merge = document.getElementById('html-log-merge')?.checked ?? true;
  const mergeMode = document.querySelector('input[name="html-log-cmp"]:checked')?.value || 'proc';
  closeModal('html-log-modal');
  const files = await _openFilePicker('.html,.htm', false);
  if (!files.length) return;
  await _doImportHtmlLog(files[0], { merge, mergeMode });
}

async function _doImportHtmlLog(file, opts) {
  let parsed;
  try {
    const text = await _readFileAsText(file);
    parsed = parseHtmlLog(text);
  } catch (err) {
    showToast('Chyba čtení HTML logu: ' + err.message);
    return;
  }
  if (!parsed.windows.length) {
    showToast('V HTML logu nebylo nalezeno žádné okno');
    return;
  }

  const { screens: screenSpecs, stepNodeId } = buildHtmlLogScreenList(parsed.windows, opts);
  const edgeSpecs = buildHtmlLogEdgeList(parsed.windows, stepNodeId, opts);

  // Reset projektu (stejně jako _doImportTaSqlLog)
  init();
  APP.screens          = [];
  APP.undoStacks       = [];
  APP.redoStacks       = [];
  APP.diagram.positions       = {};
  APP.diagram.edges           = [];
  APP.diagram.logicNodes      = [];
  APP.diagram._logicNodeCounter = 0;
  APP.diagram.aliasNodes = [];
  APP.diagram._aliasNodeCounter = 0;
  APP.diagUndoStack    = [];
  APP.diagRedoStack    = [];
  APP.currentScreenIdx = -1;

  // Název projektu — z názvu souboru (bez přípony)
  APP.projectName = file.name.replace(/\.(html|htm)$/i, '');
  const pnInput = document.getElementById('tb-projectname');
  if (pnInput) pnInput.value = APP.projectName;

  // Vytvoř obrazovky
  const nodeScreenIdx = {};
  const nodeLogicIdx  = {};
  let screenCount = 0, placeholderCount = 0;

  for (const spec of screenSpecs) {
    let model = null;
    if (spec.xml) {
      try {
        model = parseXML(spec.xml);
      } catch (err) {
        console.warn(`Window ${spec.windowIdx + 1} (${spec.procName}): chyba parsování UIDefinition XML — ` + err.message);
        model = null;
      }
    }
    if (!model) {
      model = createDefaultModel();
      model.uiItems = [];
      placeholderCount++;
    }
    model.screenName = spec.nodeId;
    model.procCode   = 'dbo.' + spec.procName;
    if (spec.oknoTyp) model.screenType = String(spec.oknoTyp);
    // Modrá = úspěšně načteno z XML, žlutá = placeholder (chybí XML)
    model.diagColor  = spec.xml ? '#4299e1' : '#fbbf24';

    nodeScreenIdx[spec.nodeId] = APP.screens.length;
    APP.screens.push(reviewMarkOrigin(model, 'import'));
    APP.undoStacks.push([]);
    APP.redoStacks.push([]);
    screenCount++;
  }

  // Vytvoř hrany
  for (const e of edgeSpecs) {
    const fromIdx = nodeScreenIdx[e.from];
    const toIdx   = nodeScreenIdx[e.to];
    if (fromIdx === undefined || toIdx === undefined) continue;
    APP.diagram.edges.push({
      from:      { type: 'screen', id: fromIdx },
      fromPort:  _mermaidExtractFromPort(e.label, e.from, nodeScreenIdx),
      to:        { type: 'screen', id: toIdx },
      label:     '',
      condition: e.label,
      color:     null,
    });
  }

  // Layout přes existující dagre helper
  const layoutNodes = screenSpecs.map(s => ({ id: s.nodeId }));
  const layoutEdges = edgeSpecs.map(e => ({ from: e.from, to: e.to }));
  _dagreLayout(layoutNodes, layoutEdges, nodeScreenIdx, nodeLogicIdx, { autoAlias: true });

  pushDiagUndo();
  if (APP.screens.length > 0) switchScreen(0);
  _reseedStructBaseline();
  renderScreenList();
  renderDiagram();
  _scheduleAutosave();

  const phPart = placeholderCount ? `, ${placeholderCount} placeholderů (chybí XML)` : '';
  const mergePart = _mergeToastPart(opts);
  showToast(`HTML log: ${screenCount} obrazovek, ${APP.diagram.edges.length} hran${phPart}${mergePart}`);
}

async function importMultiXML() {
  const files = await _openFilePicker('.xml', true);
  if (!files.length) return;
  let imported = 0;
  for (const file of files) {
    try {
      const text = await _readFileAsText(file);
      const model = parseXML(text);
      if (!model.screenName) model.screenName = file.name.replace(/\.xml$/i, '');
      const newIdx = APP.screens.length;
      APP.screens.push(reviewMarkOrigin(model, 'import'));
      APP.undoStacks.push([]);
      APP.redoStacks.push([]);
      const maxX = Object.keys(APP.diagram.positions).length
        ? Math.max(...Object.values(APP.diagram.positions).map(p => p.x))
        : -60;
      APP.diagram.positions[newIdx] = { x: maxX + 120, y: 60 };
      imported++;
    } catch (err) {
      showToast(`${file.name}: ${err.message}`);
    }
  }
  if (imported === 0) { showToast('Žádný soubor nelze importovat'); return; }
  switchScreen(APP.screens.length - 1);
  _reseedStructBaseline();
  renderScreenList();
  renderDiagram();
  _scheduleAutosave();
  showToast(`Importováno ${imported} obrazovek z XML`);
}

async function importMultiSQL() {
  const files = await _openFilePicker('.sql', true);
  if (!files.length) return;
  let imported = 0;
  for (const file of files) {
    try {
      const text = await _readFileAsText(file);
      const { model } = parseSQL(text);
      if (!model.screenName) model.screenName = file.name.replace(/\.sql$/i, '');
      const newIdx = APP.screens.length;
      APP.screens.push(reviewMarkOrigin(model, 'import'));
      APP.undoStacks.push([]);
      APP.redoStacks.push([]);
      const maxX = Object.keys(APP.diagram.positions).length
        ? Math.max(...Object.values(APP.diagram.positions).map(p => p.x))
        : -60;
      APP.diagram.positions[newIdx] = { x: maxX + 120, y: 60 };
      imported++;
    } catch (err) {
      showToast(`${file.name}: ${err.message}`);
    }
  }
  if (imported === 0) { showToast('Žádný soubor nelze importovat'); return; }
  switchScreen(APP.screens.length - 1);
  _reseedStructBaseline();
  renderScreenList();
  renderDiagram();
  _scheduleAutosave();
  showToast(`Importováno ${imported} obrazovek z SQL`);
}

async function importYAML() {
  const input = document.createElement('input');
  input.type = 'file';
  input.multiple = true;
  input.accept = '.yaml,.yml';
  input.onchange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    let imported = 0;
    for (const file of files) {
      try {
        const text = await _readFileAsText(file);
        const syntaxe = _extractYamlSyntaxe(text);
        const model = syntaxe.trimStart().startsWith('<')
          ? parseXML(syntaxe)
          : parseSQL(syntaxe).model;
        model.screenName = file.name.replace(/\.ya?ml$/i, '');
        const newIdx = APP.screens.length;
        APP.screens.push(reviewMarkOrigin(model, 'import'));
        APP.undoStacks.push([]);
        APP.redoStacks.push([]);
        const maxX = Object.keys(APP.diagram.positions).length
          ? Math.max(...Object.values(APP.diagram.positions).map(p => p.x))
          : -60;
        APP.diagram.positions[newIdx] = { x: maxX + 120, y: 60 };
        imported++;
      } catch (err) {
        showToast(`${file.name}: ${err.message}`);
      }
    }
    if (imported === 0) { showToast('Žádný soubor nelze importovat'); return; }
    switchScreen(APP.screens.length - 1);
    _reseedStructBaseline();
    renderScreenList();
    renderDiagram();
    _scheduleAutosave();
    showToast(`Importováno ${imported} obrazovek`);
  };
  document.body.appendChild(input);
  input.click();
  document.body.removeChild(input);
}

function _fallbackCopyText(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
  showToast(label + ' zkopírováno');
}

function showSqlBanners(banners) {
  const el = document.getElementById('sql-banners');
  if (!el) return;
  el.innerHTML = banners.map(b => `<div class="banner-${b.type}">${escHtml(b.msg)}</div>`).join('');
  el.style.display = banners.length > 0 ? 'block' : 'none';
}

function clearSelection() {
  document.querySelectorAll('.canvas-item').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.mi-preview').forEach(el => el.classList.remove('selected'));
  // Clear canvas object selection and remove blue outlines
  if (typeof _cvsSelectedId !== 'undefined') {
      _cvsSelectedId = null;
      document.querySelectorAll('.cvs-obj').forEach(function(el) { el.style.outline = ''; el.style.outlineOffset = ''; });
      document.querySelectorAll('.cvs-resize-handle').forEach(function(el) { el.remove(); });
  }
  showPropertyEmpty();
}

function showPropertyEmpty() {
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = null;
  document.getElementById('prop-empty').style.display = 'flex';
  document.getElementById('prop-form').style.display  = 'none';
  document.getElementById('ph-type').textContent = '—';
  document.getElementById('ph-code').textContent = 'Vyber prvek';
  document.getElementById('ph-delete').style.display = 'none';

  const propEmpty = document.getElementById('prop-empty');

  // Cleanup dynamických sekcí — re-renderujeme při každém volání
  propEmpty.querySelectorAll('.prop-field[data-comment-section]').forEach(el => el.remove());
  propEmpty.querySelectorAll('[data-tts-section]').forEach(el => el.remove());
  propEmpty.querySelectorAll('[data-element-comments]').forEach(el => el.remove());

  const commentDiv = document.createElement('div');
  commentDiv.className = 'prop-field';
  commentDiv.dataset.commentSection = 'true';
  commentDiv.style.cssText = 'padding:10px 12px 0;';
  commentDiv.innerHTML = `
    <label>Poznámka analytika k oknu</label>
    <textarea id="prop-screen-comment" rows="3"
      placeholder="Popis okna pro zákazníka a programátora (v simulaci jen ke čtení, jde do PDF)..."></textarea>
  `;
  propEmpty.appendChild(commentDiv);

  const ta = document.getElementById('prop-screen-comment');
  ta.value = APP.model.comment ?? '';
  ta.addEventListener('input', () => {
    const val = ta.value;
    APP.model.comment = val.trim() ? val : null;
    _scheduleAutosave();
  });

  // --- Sekce: Text k přečtení (TTS) ---
  // Návrhová vlastnost okna. Do XML ani SQL se nezapisuje — server posílá jen "$S:TTS"
  // a skutečný text žije v K_VMC_TEXTY.ZH9_TEXT_TTS (viz mySTOCK-Studio.md).
  const ttsDiv = document.createElement('div');
  ttsDiv.className = 'prop-field';
  ttsDiv.dataset.ttsSection = 'true';
  ttsDiv.style.cssText = 'padding:10px 12px 0;';
  ttsDiv.innerHTML = `
    <label>Text k přečtení</label>
    <textarea id="prop-screen-tts" rows="2"
      placeholder="Co se má k obrazovce přečíst (uloží se jen v projektu)..."></textarea>
  `;
  propEmpty.appendChild(ttsDiv);

  const ttsTa = document.getElementById('prop-screen-tts');
  ttsTa.value = APP.model.ttsText ?? '';
  ttsTa.addEventListener('input', () => {
    const val = ttsTa.value;
    APP.model.ttsText = val.trim() ? val : null;
    // Na rozdíl od komentáře jde o obsah návrhu — patří do Ctrl+Z, ne jen do autosave.
    _scheduleSnapshot();
  });

  // --- Sekce: Diskuse k oknu (náměty A1–A6) ---
  propEmpty.querySelectorAll('[data-review-section]').forEach(el => el.remove());
  const rvDiv = document.createElement('div');
  rvDiv.dataset.reviewSection = 'true';
  rvDiv.style.cssText = 'padding:10px 12px 0;';
  propEmpty.appendChild(rvDiv);
  renderReviewThread(rvDiv, APP.model, { theme: 'light' });

  // --- Sekce: Komentáře k prvkům ---
  _renderElementCommentsList(propEmpty);
}

// Vykreslí pod komentář obrazovky výpis všech UI prvků a menu položek, které mají
// neprázdný `comment`. Kliknutí na řádek vybere prvek (přepne na detail).
function _renderElementCommentsList(propEmpty) {
  const uiItems   = (APP.model && APP.model.uiItems)        || [];
  const menuItems = (APP.model && APP.model.menu && APP.model.menu.menuItems) || [];

  const uiWithComment   = uiItems.filter(it   => it.comment   && it.comment.trim());
  const menuWithComment = menuItems.filter(mi => mi.comment && mi.comment.trim());
  const total = uiWithComment.length + menuWithComment.length;

  const section = document.createElement('div');
  section.dataset.elementComments = 'true';
  section.style.cssText = 'padding:10px 12px 12px;border-top:1px solid #2d3748;margin-top:8px;';

  if (total === 0) {
    section.innerHTML = `
      <label style="font-size:9px;color:#718096;text-transform:uppercase;letter-spacing:0.5px;display:block;margin-bottom:4px;">Komentáře k prvkům</label>
      <div style="font-size:11px;color:#718096;font-style:italic;">Žádný prvek nemá komentář.</div>
    `;
    propEmpty.appendChild(section);
    return;
  }

  // Type label mapping — krátší jména pro úzký panel
  const typeLabel = {
    LabelItem:    'Label',
    EditItem:     'Edit',
    ButtonItem:   'Button',
    ListViewItem: 'ListView',
    ImageItem:    'Image',
    CheckBoxItem: 'CheckBox',
  };

  const rowsHtml = [
    ...uiWithComment.map(it => {
      const label = typeLabel[it.type] || (it.type || '?').replace(/Item$/, '');
      const text  = (it.text && String(it.text).trim()) || null;
      return _renderCommentRow('ui', label, it.code || '—', text, it.comment);
    }),
    ...menuWithComment.map(mi => {
      const text = (mi.text && String(mi.text).trim()) || null;
      return _renderCommentRow('menu', 'Menu', mi.code || '—', text, mi.comment);
    }),
  ].join('');

  section.innerHTML = `
    <label style="font-size:9px;color:#718096;text-transform:uppercase;letter-spacing:0.5px;display:block;margin-bottom:6px;">Komentáře k prvkům (${total})</label>
    <div class="element-comments-list" style="display:flex;flex-direction:column;gap:4px;">${rowsHtml}</div>
  `;
  propEmpty.appendChild(section);

  // Wire-up click handlery
  section.querySelectorAll('.ec-row').forEach(row => {
    row.addEventListener('click', () => {
      const code  = row.dataset.code;
      const scope = row.dataset.scope;
      if (!code) return;
      if (scope === 'menu') selectMenuItem(code);
      else                  selectItem(code);
    });
  });
}

function _renderCommentRow(scope, typeLabel, code, text, comment) {
  const textHtml = text
    ? `<span style="font-size:10px;color:#90cdf4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:italic;">„${escHtml(text)}"</span>`
    : '';
  return `
    <div class="ec-row" data-scope="${scope}" data-code="${escHtml(code)}"
         style="background:#2d3748;border:1px solid #4a5568;border-radius:4px;padding:5px 7px;cursor:pointer;transition:background 0.12s;"
         onmouseover="this.style.background='#3a4d63'"
         onmouseout="this.style.background='#2d3748'">
      <div style="display:flex;align-items:baseline;gap:6px;margin-bottom:2px;flex-wrap:wrap;">
        <span style="font-size:8px;color:#a0aec0;text-transform:uppercase;letter-spacing:0.5px;background:#1a202c;padding:1px 5px;border-radius:2px;flex-shrink:0;">${escHtml(typeLabel)}</span>
        <span style="font-size:11px;color:#e2e8f0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(code)}</span>
        ${textHtml}
      </div>
      <div style="font-size:10px;color:#cbd5e0;line-height:1.35;word-break:break-word;">${escHtml(comment)}</div>
    </div>
  `;
}

function deleteSelectedItem() {
  if (APP.selectedCode) {
    deleteItem(APP.selectedCode);
  }
}

window.addEventListener('beforeunload', e => {
  // Exportovaná simulace (SIM_ONLY): varuj jen pokud zákazník napsal připomínky a ještě je neodeslal
  // (připomínky jsou navíc průběžně v localStorage, viz review-ui.js — po znovuotevření se obnoví).
  if (window.SIM_ONLY) {
    if (window._rvSimDirty) { e.preventDefault(); e.returnValue = ''; }
    return;
  }
  if (_autosaveDirty || _projectDirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});
