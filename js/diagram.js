// ===== DIAGRAM =====

const THUMBNAIL_SCALE = 0.5;
let _thumbUpdateTimer = null;

// Vizuální natural rozměry karty v diagramu — musí odpovídat renderThumbnail():
// portrait = pdaScreen 300x500, landscape = device 500px + pdaScreen 480x300 (+ rám, speaker, home).
const THUMB_NATURAL_PORTRAIT  = { w: 320, h: 580 };
const THUMB_NATURAL_LANDSCAPE = { w: 520, h: 360 };

// Jeden zdroj pravdy pro orientaci obrazovky: screen200 je landscape vždy,
// ostatní typy dle per-okno přepínače orientace.
function _isLandscapeScreen(screen) {
  if (!screen) return false;
  const layout = SCREEN_TYPE_LAYOUTS[screen.screenType] || 'formN';
  return layout === 'screen200' || screen.orientation === 'landscape';
}

let _diagPan  = { x: 0, y: 0 };
let _diagZoom = 1.0;
let _cardDrag = null;    // { idx, startX, startY, startPosX, startPosY, wrap }
let _cardDragged = false; // true pokud při drag došlo ke skutečnému pohybu
let _portDrag = null; // { fromScreen, fromButton, startClientX, startClientY, maxDist }
let _waypointDrag = null; // { edgeIdx, wpIdx, startClientX, startClientY, maxDist, created, routePts, handleEl }
const DIAG_SELF_LOOP_MIN_DRAG = 30; // px — minimální tah pro záměrné vytvoření self-loop hrany (drop zpět na zdrojovou kartu)
let _diagSelectedIdx = null;     // index vybrané karty v diagramu (single click = select, dblclick = editor)
let _diagSelectedAliasId = null; // id vybraného aliasu v diagramu
let _diagExpandedScreens = new Set(); // Set<screenIdx> — rozbalené obrazovky v diagram panelu
let _logicDrag   = null;  // { nodeId, el, startX, startY, startNodeX, startNodeY }
let _logicDragged = false;
let _logicEdgeDrag = null; // { nodeId, startClientX, startClientY }
let _armedConnect = null; // { fromRef, fromPort, lastX, lastY, downX, downY } — čekající spojení bez držené myši
const CONNECT_CLICK_THRESHOLD = 4; // px — pod tímto tahem je mouseup na portu „klik" → přejde do armed režimu
let _paletteDragInit = false;
const DIAG_ZOOM_MIN = 0.1;
const DIAG_ZOOM_MAX = 2.0;
const EDGE_AUTOPAN_ZONE = 40; // px od okraje plátna, kde se spouští auto-pan při tažení hrany
const EDGE_AUTOPAN_MAX  = 14; // px/frame maximální rychlost auto-panu
let _edgeAutoPan = null;      // { vx, vy, cx, cy, raf }
let _diagEdgeHiddenPorts = new Set(); // Set<portCode> — skryté šipky dle tlačítka
let _diagHideLogicEdges = false; // skrýt šipky z logických uzlů

// --- Default barva čáry dle zdrojového tlačítka (jeden zdroj pravdy) ---
// Čára z Button_Esc je defaultně červená, aby se odlišila od ostatních tlačítek.
// Uživatel může barvu přepsat přes swatch (edge.color); tento helper řeší jen edge.color === null.
const EDGE_COLOR_DEFAULT = '#3182ce'; // modrá
const EDGE_COLOR_ESC     = '#e53e3e'; // červená (Button_Esc)

// Přesná shoda kódu tlačítka Esc (case-insensitive, trim).
function _portCodeIsEsc(code) {
  return typeof code === 'string' && code.trim().toLowerCase() === 'button_esc';
}

// True, pokud zdrojem hrany je tlačítko Button_Esc.
// Pouze pro screen/alias zdroje — logic zdroj má fromPort = strana (n/s/e/w), ne kód tlačítka.
function _edgeSourceIsEsc(edge) {
  const fromType = edge.from?.type ?? 'screen'; // starý formát (fromScreen/fromButton) = screen
  if (fromType === 'logic') return false;
  return _portCodeIsEsc(edge.fromPort ?? edge.fromButton);
}

// Default barva hrany při edge.color === null.
function _edgeAutoColor(edge) {
  return _edgeSourceIsEsc(edge) ? EDGE_COLOR_ESC : EDGE_COLOR_DEFAULT;
}

// --- Vazba barvy hrany na logický uzel (edge.colorRef = 'from' | 'to') ---
// Barva uzlu na dané straně hrany ('from'/'to'), je-li to logický uzel; jinak null.
function _edgeSideNodeColor(edge, side) {
  const ref = side === 'from' ? edge.from : edge.to;
  if (!ref || ref.type !== 'logic') return null;
  const node = (APP.diagram.logicNodes || []).find(n => n.id === ref.id);
  return node ? (node.color || '#4caf50') : null;
}
// Barva navázaná přes edge.colorRef (živá vazba na uzel), nebo null
// (ref nenastaven / strana není logický uzel / uzel byl smazán → fallback na edge.color/auto).
function _edgeRefNodeColor(edge) {
  if (edge.colorRef !== 'from' && edge.colorRef !== 'to') return null;
  return _edgeSideNodeColor(edge, edge.colorRef);
}
// Explicitní barva hrany: navázaný uzel > edge.color (jinak null = auto Esc/default).
// Rozhoduje i o tom, zda se kreslí custom marker.
function _edgeExplicitColor(edge) {
  return _edgeRefNodeColor(edge) || edge.color || null;
}

// --- Edge filter (filtr šipek dle tlačítek) ---

function _diagRefreshEdgeFilter() {
  const list = document.getElementById('diagram-edge-filter-list');
  if (!list) return;
  // Sbírej unikátní portCode ze všech edges (jen ze screen/alias zdrojů — u logic je fromPort strana n/s/e/w, ne kód tlačítka)
  const portCodes = new Set();
  (APP.diagram.edges || []).forEach(edge => {
    const fromType = edge.from?.type ?? (edge.fromScreen != null ? 'screen' : null);
    if (fromType === 'logic') return;
    const pc = edge.fromPort ?? edge.fromButton ?? null;
    if (pc) portCodes.add(pc);
  });
  // Zjisti jestli existují šipky z logických uzlů
  let hasLogicEdges = false;
  (APP.diagram.edges || []).forEach(edge => {
    const fromType = edge.from?.type ?? 'screen';
    if (fromType === 'logic') hasLogicEdges = true;
  });
  const sorted = [...portCodes].sort((a, b) => a.localeCompare(b, 'cs'));
  list.innerHTML = '';
  if (sorted.length === 0 && !hasLogicEdges) {
    list.innerHTML = '<div style="font-size:9px;color:#555;padding:2px 4px;">žádné šipky</div>';
    return;
  }
  sorted.forEach(code => {
    const isVisible = !_diagEdgeHiddenPorts.has(code);
    const isRed = _portCodeIsEsc(code);
    const dotColor = isRed ? EDGE_COLOR_ESC : EDGE_COLOR_DEFAULT;
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:5px;padding:2px 4px;border-radius:3px;cursor:pointer;font-size:10px;color:#cbd5e0;';
    row.onmouseenter = () => row.style.background = 'rgba(255,255,255,0.05)';
    row.onmouseleave = () => row.style.background = '';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isVisible;
    cb.style.cssText = 'accent-color:' + dotColor + ';margin:0;cursor:pointer;';
    cb.onchange = () => {
      if (cb.checked) _diagEdgeHiddenPorts.delete(code);
      else _diagEdgeHiddenPorts.add(code);
      _renderDiagramEdges();
    };
    const dot = document.createElement('span');
    dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:${dotColor};flex-shrink:0;`;
    const lbl = document.createElement('span');
    lbl.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    lbl.textContent = code;
    lbl.title = code;
    row.appendChild(cb);
    row.appendChild(dot);
    row.appendChild(lbl);
    list.appendChild(row);
  });
  // Checkbox pro logické uzly
  if (hasLogicEdges) {
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:5px;padding:2px 4px;border-radius:3px;cursor:pointer;font-size:10px;color:#cbd5e0;border-top:1px solid #2a2a4a;margin-top:3px;padding-top:5px;';
    row.onmouseenter = () => row.style.background = 'rgba(255,255,255,0.05)';
    row.onmouseleave = () => row.style.background = '';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !_diagHideLogicEdges;
    cb.style.cssText = 'accent-color:#4caf50;margin:0;cursor:pointer;';
    cb.onchange = () => {
      _diagHideLogicEdges = !cb.checked;
      _renderDiagramEdges();
    };
    const dot = document.createElement('span');
    dot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#4caf50;flex-shrink:0;';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:italic;';
    lbl.textContent = 'Logické uzly';
    lbl.title = 'Šipky z logických uzlů (proces, podmínka)';
    row.appendChild(cb);
    row.appendChild(dot);
    row.appendChild(lbl);
    list.appendChild(row);
  }
}

function _diagToggleEdgeFilterAll() {
  const allPorts = new Set();
  (APP.diagram.edges || []).forEach(edge => {
    const fromType = edge.from?.type ?? (edge.fromScreen != null ? 'screen' : null);
    if (fromType === 'logic') return;
    const pc = edge.fromPort ?? edge.fromButton ?? null;
    if (pc) allPorts.add(pc);
  });
  if (_diagEdgeHiddenPorts.size === 0 && !_diagHideLogicEdges) {
    // Všechny jsou viditelné → skryj vše
    allPorts.forEach(p => _diagEdgeHiddenPorts.add(p));
    _diagHideLogicEdges = true;
  } else {
    // Něco je skryté → zobraz vše
    _diagEdgeHiddenPorts.clear();
    _diagHideLogicEdges = false;
  }
  _diagRefreshEdgeFilter();
  _renderDiagramEdges();
}

function _initAliasNodesMigration() {
  if (!Array.isArray(APP.diagram.aliasNodes)) {
    APP.diagram.aliasNodes = [];
  }
  if (typeof APP.diagram._aliasNodeCounter !== 'number') {
    APP.diagram._aliasNodeCounter = Math.max(
      0, ...APP.diagram.aliasNodes.map(n => parseInt(n.id.split('-')[1]) || 0)
    );
  }
  APP.diagram.aliasNodes.forEach(a => {
    if (a.label === undefined) a.label = null;
  });
}

function _createAliasNode(screenIdx, x, y) {
  const node = {
    id: 'alias-' + (++APP.diagram._aliasNodeCounter),
    screenIdx,
    x: x ?? 60,
    y: y ?? 60,
    label: null,
  };
  APP.diagram.aliasNodes.push(node);
  return node;
}

function _aliasAutoName(aliasNode) {
  const n = parseInt(aliasNode.id.replace('alias-', ''), 10);
  return `${_screenDisplayName(aliasNode.screenIdx)} (alias ${n})`;
}

function _setDiagAliasCardLabel(aliasId) {
  const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
  if (!aliasNode) return;
  const labelEl = document.querySelector(`#diagram-cards [data-alias-id="${aliasId}"] .diag-card-label`);
  if (!labelEl) return;
  labelEl.textContent = aliasNode.label ||
    (_screenDisplayName(aliasNode.screenIdx) + ' (alias)');
}

function _startAliasRename(aliasId, rowEl) {
  if (APP._diagReadOnly) return;
  const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
  if (!aliasNode) return;

  const originalLabel = aliasNode.label;
  const autoName = _aliasAutoName(aliasNode);

  const input = document.createElement('input');
  input.value = aliasNode.label || '';
  input.placeholder = autoName;
  input.style.cssText = 'flex:1;font-size:10px;background:#1a202c;color:#fff;border:none;' +
    'outline:none;min-width:0;font-style:normal;';

  // Schovat textový obsah, nahradit inputem
  const children = Array.from(rowEl.childNodes);
  const iconEl = children.find(c => c.nodeType === 1 && c.style && c.style.fontSize === '8px');
  children.forEach(n => { if (n !== iconEl) n.remove ? n.remove() : rowEl.removeChild(n); });
  if (!iconEl) rowEl.textContent = '';
  rowEl.appendChild(input);
  input.focus();
  input.select();

  let committed = false;
  let cancelled = false;

  const commit = () => {
    if (committed) return;
    committed = true;
    if (!cancelled) {
      aliasNode.label = input.value.trim() || null;
      pushDiagUndo(); // dedup ošetří případ, že uživatel ponechal hodnotu beze změny
      _scheduleAutosave();
      _setDiagAliasCardLabel(aliasId);
    } else {
      aliasNode.label = originalLabel;
    }
    _renderDiagramScreenList();
  };

  input.onblur = commit;
  input.onkeydown = (e) => {
    if (e.key === 'Enter')  { e.preventDefault(); input.blur(); }
    if (e.key === 'Escape') { cancelled = true; input.blur(); }
  };
}

function _addAliasForScreen(screenIdx, nearScreenIdx) {
  if (APP._diagReadOnly) return;
  // Pokud je zadána nearScreenIdx (jiná než zdrojová), umísti alias vedle ní;
  // jinak umísti +120px vpravo od původní karty nebo posledního aliasu dané obrazovky
  const existingAliases = (APP.diagram.aliasNodes || []).filter(a => a.screenIdx === screenIdx);
  const useNear = nearScreenIdx != null && nearScreenIdx !== screenIdx
    && APP.diagram.positions[nearScreenIdx] != null;
  let baseX, baseY;
  if (useNear) {
    baseX = (APP.diagram.positions[nearScreenIdx]?.x ?? 60) + 120;
    baseY = APP.diagram.positions[nearScreenIdx]?.y ?? 60;
  } else {
    baseX = existingAliases.length > 0
      ? existingAliases[existingAliases.length - 1].x + 120
      : (APP.diagram.positions[screenIdx]?.x ?? 60) + 120;
    baseY = existingAliases.length > 0
      ? existingAliases[existingAliases.length - 1].y
      : (APP.diagram.positions[screenIdx]?.y ?? 60);
  }
  _createAliasNode(screenIdx, baseX, baseY);
  pushDiagUndo();
  _scheduleAutosave();
  renderDiagram();
}

function _deleteAlias(aliasId) {
  if (APP._diagReadOnly) return;
  const deletedAlias = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
  APP.diagram.aliasNodes = (APP.diagram.aliasNodes || []).filter(a => a.id !== aliasId);
  APP.diagram.edges = (APP.diagram.edges || []).filter(e =>
    !(e.from?.id === aliasId || e.to?.id === aliasId)
  );
  // Cleanup expand state pokud toto byl poslední alias dané obrazovky
  if (deletedAlias) {
    const remaining = (APP.diagram.aliasNodes || []).filter(a => a.screenIdx === deletedAlias.screenIdx);
    if (remaining.length === 0) _diagExpandedScreens.delete(deletedAlias.screenIdx);
  }
  pushDiagUndo();
  _scheduleAutosave();
  renderDiagram();
}

function _deleteScreenAliasCleanup(idx) {
  // Sbírej ID aliasů smazané obrazovky (pro filtraci hran)
  const deletedAliasIds = (APP.diagram.aliasNodes || [])
    .filter(a => a.screenIdx === idx)
    .map(a => a.id);
  // Smaž aliasy + re-indexuj screenIdx u zbývajících
  APP.diagram.aliasNodes = (APP.diagram.aliasNodes || [])
    .filter(a => a.screenIdx !== idx)
    .map(a => ({ ...a, screenIdx: a.screenIdx > idx ? a.screenIdx - 1 : a.screenIdx }));
  // Odstraň hrany napojené na smazané aliasy NEBO přímo na smazanou obrazovku.
  // Hrany se MUSÍ mazat zde, v novém unified formátu (from/to {type,id}). deleteScreen
  // už nemaže přes legacy fromScreen/toScreen (po _migrateEdges neexistují) — jinak by
  // hrany napojené na smazanou obrazovku zůstaly „viset v prostoru".
  APP.diagram.edges = (APP.diagram.edges || []).filter(e =>
    !deletedAliasIds.includes(e.from?.id) &&
    !deletedAliasIds.includes(e.to?.id) &&
    !(e.from?.type === 'screen' && e.from.id === idx) &&
    !(e.to?.type   === 'screen' && e.to.id   === idx)
  );
  // Re-indexuj screen-typed edge endpointy (nový unified formát) — screeny za smazaným posuň o -1
  APP.diagram.edges = (APP.diagram.edges || []).map(e => {
    const newEdge = { ...e };
    if (newEdge.from?.type === 'screen' && newEdge.from.id > idx) {
      newEdge.from = { ...newEdge.from, id: newEdge.from.id - 1 };
    }
    if (newEdge.to?.type === 'screen' && newEdge.to.id > idx) {
      newEdge.to = { ...newEdge.to, id: newEdge.to.id - 1 };
    }
    return newEdge;
  });
  // Re-indexuj _diagExpandedScreens po smazání obrazovky
  const newExpanded = new Set();
  for (const expandedIdx of _diagExpandedScreens) {
    if (expandedIdx < idx) newExpanded.add(expandedIdx);
    else if (expandedIdx > idx) newExpanded.add(expandedIdx - 1);
    // expandedIdx === idx → zahodit (obrazovka smazána)
  }
  _diagExpandedScreens = newExpanded;

  // Re-indexuj výběr v diagramu — jinak po smazání zůstane zvýrazněná špatná (posunutá) karta
  if (_diagSelectedIdx === idx) _diagSelectedIdx = null;
  else if (_diagSelectedIdx != null && _diagSelectedIdx > idx) _diagSelectedIdx -= 1;
  // Vybraný alias smazané obrazovky už neexistuje → zruš výběr
  if (deletedAliasIds.includes(_diagSelectedAliasId)) _diagSelectedAliasId = null;
}

// Permutační přemapování stavu diagramu při změně pořadí obrazovek.
// remap[původníIdx] = nováPozice (bijekce přes všechny indexy).
function _reindexDiagramState(remap) {
  if (_diagSelectedIdx != null && remap[_diagSelectedIdx] != null) {
    _diagSelectedIdx = remap[_diagSelectedIdx];
  }
  const newExpanded = new Set();
  for (const oldIdx of _diagExpandedScreens) {
    if (remap[oldIdx] != null) newExpanded.add(remap[oldIdx]);
  }
  _diagExpandedScreens = newExpanded;
}

// Unified kontextové menu pro obrazovky — volá se z hamburger tlačítka i z pravého kliku.
// ctx: 'editor' | 'diagram-list' | 'diagram-card' | 'sim' — určuje sadu akcí.
function _showScreenMenu(clientX, clientY, idx, ctx) {
  if (APP._diagReadOnly) return;
  document.getElementById('diag-ctx-menu')?.remove();
  ctx = ctx || 'diagram-card';
  const menu = document.createElement('div');
  menu.id = 'diag-ctx-menu';
  menu.style.cssText = `position:fixed;left:${clientX}px;top:${clientY}px;z-index:9999;background:#2d3748;border:1px solid #4a5568;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.5);min-width:200px;overflow:hidden;font-size:12px;`;

  const makeItem = (icon, label, onAction, opts) => {
    opts = opts || {};
    const it = document.createElement('div');
    const color = opts.danger ? '#fc8181' : '#e2e8f0';
    const cursor = opts.disabled ? 'not-allowed' : 'pointer';
    const opacity = opts.disabled ? '0.45' : '1';
    it.style.cssText = `padding:7px 14px;color:${color};cursor:${cursor};opacity:${opacity};display:flex;align-items:center;gap:8px;`;
    it.innerHTML = `<span style="font-size:11px;opacity:0.8;width:14px;text-align:center;">${icon}</span> ${label}`;
    if (!opts.disabled) {
      it.onmouseenter = () => it.style.background = '#4a5568';
      it.onmouseleave = () => it.style.background = '';
      it.onclick = () => { menu.remove(); onAction(); };
    }
    return it;
  };
  const makeSep = () => {
    const sep = document.createElement('div');
    sep.style.cssText = 'height:1px;background:#4a5568;margin:2px 0;';
    return sep;
  };

  // Duplikace — dostupná ve všech kontextech
  menu.appendChild(makeItem('⧉', 'Duplikovat obrazovku', () => duplicateScreen(idx)));

  // Přidání aliasu — mimo sim režim
  if (ctx !== 'sim') {
    menu.appendChild(makeItem('↩', 'Přidat alias', () => {
      if (ctx === 'editor') setEditorMode('diagram');
      const ref = (ctx === 'diagram-list' || ctx === 'diagram-card')
        ? _diagSelectedIdx
        : APP.currentScreenIdx;
      _addAliasForScreen(idx, ref);
    }));
  }

  // Editor kontext: přejmenování (rename UI je vázané na editor panel #screen-list-items)
  if (ctx === 'editor') {
    menu.appendChild(makeItem('✎', 'Přejmenovat', () => {
      const itemEl = document.querySelector(`#screen-list-items .sl-item[data-idx="${idx}"]`);
      if (itemEl) startRenameScreen(idx, itemEl);
    }));
  }

  // Smazání obrazovky — editor i diagram (diagram-list/diagram-card). V sim režimu se
  // mazání během simulace nenabízí.
  if (ctx !== 'sim') {
    menu.appendChild(makeSep());
    const canDelete = APP.screens.length > 1;
    menu.appendChild(makeItem('×', 'Smazat obrazovku', () => deleteScreen(idx), { danger: true, disabled: !canDelete }));
  }

  document.body.appendChild(menu);
  const closeMenu = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('mousedown', closeMenu); } };
  setTimeout(() => document.addEventListener('mousedown', closeMenu), 0);
}

// Zpětná kompatibilita — pravý klik na diagram kartě
function _showDiagCardContextMenu(clientX, clientY, screenIdx) {
  _showScreenMenu(clientX, clientY, screenIdx, 'diagram-card');
}

function _showAliasContextMenu(clientX, clientY, aliasId) {
  if (APP._diagReadOnly) return;
  document.getElementById('diag-ctx-menu')?.remove();
  const menu = document.createElement('div');
  menu.id = 'diag-ctx-menu';
  menu.style.cssText = `position:fixed;left:${clientX}px;top:${clientY}px;z-index:9999;background:#2d3748;border:1px solid #4a5568;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.5);min-width:180px;overflow:hidden;font-size:12px;`;
  const delItem = document.createElement('div');
  delItem.style.cssText = 'padding:7px 14px;color:#fc8181;cursor:pointer;display:flex;align-items:center;gap:8px;';
  delItem.innerHTML = '<span style="font-size:11px;opacity:0.8;width:14px;text-align:center;">🗑</span> Smazat alias';
  delItem.onmouseenter = () => delItem.style.background = '#4a5568';
  delItem.onmouseleave = () => delItem.style.background = '';
  delItem.onclick = () => { menu.remove(); _deleteAlias(aliasId); };
  menu.appendChild(delItem);
  document.body.appendChild(menu);
  const closeMenu = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('mousedown', closeMenu); } };
  setTimeout(() => document.addEventListener('mousedown', closeMenu), 0);
}

function _showEdgeWaypointMenu(clientX, clientY, edgeIdx, wpIdx) {
  if (APP._diagReadOnly) return;
  document.getElementById('diag-ctx-menu')?.remove();
  const menu = document.createElement('div');
  menu.id = 'diag-ctx-menu';
  menu.style.cssText = `position:fixed;left:${clientX}px;top:${clientY}px;z-index:9999;background:#2d3748;border:1px solid #4a5568;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.5);min-width:180px;overflow:hidden;font-size:12px;`;
  const mkItem = (icon, text, fn) => {
    const it = document.createElement('div');
    it.style.cssText = 'padding:7px 14px;color:#e2e8f0;cursor:pointer;display:flex;align-items:center;gap:8px;';
    it.innerHTML = `<span style="font-size:11px;opacity:0.8;width:14px;text-align:center;">${icon}</span> ${text}`;
    it.onmouseenter = () => it.style.background = '#4a5568';
    it.onmouseleave = () => it.style.background = '';
    it.onclick = () => { menu.remove(); fn(); };
    return it;
  };
  menu.appendChild(mkItem('×', 'Smazat zlom', () => {
    const edge = APP.diagram.edges[edgeIdx];
    if (edge && Array.isArray(edge.waypoints)) {
      edge.waypoints.splice(wpIdx, 1);
      if (edge.waypoints.length === 0) delete edge.waypoints;
      pushDiagUndo(); _scheduleAutosave(); renderDiagram();
    }
  }));
  menu.appendChild(mkItem('⟋', 'Narovnat (smazat všechny zlomy)', () => _straightenEdge(edgeIdx)));
  document.body.appendChild(menu);
  const closeMenu = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('mousedown', closeMenu); } };
  setTimeout(() => document.addEventListener('mousedown', closeMenu), 0);
}

function _straightenEdge(edgeIdx) {
  const edge = APP.diagram.edges[edgeIdx];
  if (!edge || !Array.isArray(edge.waypoints) || edge.waypoints.length === 0) return;
  delete edge.waypoints;
  pushDiagUndo(); _scheduleAutosave(); renderDiagram();
}

// Renderuje PDA náhled do containerEl — věrná kopie struktury editoru (bez Sortable, bez klik handlerů)
// scale: volitelný, výchozí THUMBNAIL_SCALE
function renderThumbnail(screen, containerEl, scale) {
  containerEl.innerHTML = '';

  const uiItems = screen.uiItems ?? [];
  const titleItem = uiItems.find(i => i.type === 'LabelItem' && /title/i.test(i.code))
                 || uiItems.find(i => i.type === 'LabelItem');
  const firstP = (titleItem?.text || '').match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const firstPText = firstP ? firstP[1].replace(/<[^>]+>/g, '').trim() : '';
  const isPlaceholderProcCode = !screen.procCode || screen.procCode === '%PROCCODE%' || screen.procCode === 'dbo.%PROCCODE%';
  const effectiveProcCode = isPlaceholderProcCode ? null : screen.procCode;
  const abTitle = firstPText || effectiveProcCode || APP.projectName || '—';

  const inputItems = uiItems.filter(i => i !== titleItem && i.type !== 'ButtonItem');
  const uiButtons  = uiItems.filter(i => i.type === 'ButtonItem');
  const layout     = SCREEN_TYPE_LAYOUTS[screen.screenType] || 'formN';
  const isLandscape = _isLandscapeScreen(screen);
  const isV4Landscape = isLandscape && layout !== 'screen200';   // obecný landscape (ne screen200) → 70:30 mini-body
  const menuItems  = screen.menu?.menuItems ?? [];
  const rightCode  = screen.menu?.rightMenuButtonCode ?? null;

  // Hamburger viditelný jen pokud má hamburger položky (stejně jako buildCoreMenuOverlay)
  const visibleMenu = menuItems.filter(m => !m.isSeparator);
  const firstBtn    = visibleMenu[0] || null;
  const rightBtn    = rightCode ? visibleMenu.find(m => m.code === rightCode && m !== firstBtn) : null;
  const hasHamburger = visibleMenu.some(m => m !== firstBtn && m !== rightBtn);

  // === PDA Device ===
  const device = document.createElement('div');
  device.className = 'diag-pda-device';
  const speaker = document.createElement('div');
  speaker.style.cssText = 'display:flex;justify-content:center;margin-bottom:6px;';
  speaker.innerHTML = '<div style="width:30px;height:3px;background:#2d3748;border-radius:2px;"></div>';
  device.appendChild(speaker);

  if (isLandscape) {
      device.style.width = '500px';
  }

  const pdaScreen = document.createElement('div');
  pdaScreen.className = 'diag-pda-screen';
  if (isLandscape) {
      pdaScreen.style.width  = '480px';
      pdaScreen.style.height = '300px';
  } else {
      pdaScreen.style.width  = '300px';
      pdaScreen.style.height = '500px';
  }

  // === ActionBar: title | CZ | ☰  (stejné pořadí jako editor HTML) ===
  const ab = document.createElement('div');
  ab.style.cssText = 'background:#fff;padding:6px 10px;border-bottom:1px solid #E0E0E0;display:flex;align-items:center;gap:6px;flex-shrink:0;';
  const _thumbBc = resolveBackColor(screen.screenBackColor);
  if (_thumbBc) ab.style.background = _thumbBc.bar;
  const _thumbFg = _thumbBc ? _thumbBc.fg : '#F38F24';
  const abTitleEl = document.createElement('div');
  abTitleEl.style.cssText = 'color:#F38F24;font-size:11px;font-weight:bold;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
  abTitleEl.textContent = abTitle;
  abTitleEl.style.color = _thumbFg;
  ab.appendChild(abTitleEl);
  const abLang = document.createElement('div');
  abLang.style.cssText = 'color:#F38F24;font-size:9px;font-weight:600;';
  abLang.textContent = 'CZ';
  abLang.style.color = _thumbFg;
  ab.appendChild(abLang);
  if (hasHamburger) {
    const abHamb = document.createElement('span');
    abHamb.className = 'diag-ab-hamburger';
    abHamb.style.cssText = 'color:#F38F24;font-size:15px;font-weight:bold;';
    abHamb.textContent = '☰';
    abHamb.style.color = _thumbFg;
    ab.appendChild(abHamb);
  }
  pdaScreen.appendChild(ab);

  // === Content (#pda-content: flex:1, column) ===
  const contentEl = document.createElement('div');
  contentEl.style.cssText = 'flex:1;display:flex;flex-direction:column;overflow:hidden;';

  // Title webview area — přeskočit pro screen200 (nemá title area, má Text_middle v lower sekci)
  if (layout !== 'screen200') {
    const titleArea = document.createElement('div');
    titleArea.style.cssText = 'background:#fff;border-bottom:1px solid #ddd;min-height:32px;flex:1;overflow:hidden;padding:4px 8px;';
    if (titleItem) {
      const html = _labelCanvasHtml(titleItem) ?? titleItem.text ?? '';
      const withoutFirstP = html.replace(/<p[^>]*>[\s\S]*?<\/p>/i, '').trim();
      if (withoutFirstP) {
        const bodyEl = document.createElement('div');
        bodyEl.style.cssText = 'font-size:10px;color:#333;line-height:1.4;padding:2px 0;overflow:hidden;';
        bodyEl.innerHTML = withoutFirstP;
        titleArea.appendChild(bodyEl);
      }
    }
    contentEl.appendChild(titleArea);
  }

  if (layout === 'screen200') {
      // Upper area
      const upper = document.createElement('div');
      upper.style.cssText = 'flex:53;background:#ddd;display:flex;align-items:center;justify-content:center;overflow:hidden;';
      const upperItem = screen.uiItems.find(i => i.code === 'Text_upper');
      if (upperItem && upperItem.canvasMode === 'canvas' && upperItem.canvasObjects && upperItem.canvasObjects.length > 0) {
          // Canvas mode thumbnail — show images scaled down
          for (const obj of upperItem.canvasObjects) {
              if (obj.type === 'image') {
                  const src = obj.image.startsWith('data:') ? obj.image : AUTOSTORE_IMAGES[obj.image];
                  if (src) {
                      const img = document.createElement('img');
                      img.src = src;
                      img.style.cssText = 'max-height:30px;max-width:40px;margin:0 2px;';
                      upper.appendChild(img);
                  }
              }
          }
      } else if (upperItem && upperItem.visualSlots && upperItem.visualSlots.length > 0) {
          for (const slot of upperItem.visualSlots) {
              if (slot.image && AUTOSTORE_IMAGES[slot.image]) {
                  const img = document.createElement('img');
                  img.src = AUTOSTORE_IMAGES[slot.image];
                  img.style.cssText = 'max-height:30px;max-width:40px;margin:0 2px;';
                  upper.appendChild(img);
              }
          }
      }
      contentEl.appendChild(upper);

      const sep200 = document.createElement('div');
      sep200.style.cssText = 'height:1px;background:#99A0B1;flex-shrink:0;';
      contentEl.appendChild(sep200);

      const lower = document.createElement('div');
      lower.style.cssText = 'flex:47;display:flex;min-height:0;background:#fff;';
      const left = document.createElement('div');
      left.style.cssText = 'flex:0 0 20%;border-right:1px solid #e0e0e0;background:#fff;';
      const center = document.createElement('div');
      center.style.cssText = 'flex:1;background:#fff;overflow:hidden;padding:4px;display:flex;flex-direction:column;';

      // Text_middle obsah (WebView)
      const middleItem = screen.uiItems.find(i => i.type === 'LabelItem' && i.code === 'Text_middle');
      if (middleItem) {
          const mHtml = _labelCanvasHtml(middleItem) ?? middleItem.text ?? '';
          if (mHtml) {
              const mBody = document.createElement('div');
              mBody.style.cssText = 'font-size:9px;color:#333;line-height:1.3;overflow:hidden;flex:1;border-bottom:1px solid #eee;padding-bottom:2px;margin-bottom:2px;';
              mBody.innerHTML = mHtml;
              center.appendChild(mBody);
          }
      }

      // Content mode prvky (edit/grid/plusminus) — zjednodušený náhled
      const s200otherItems = inputItems.filter(i => i !== (screen.uiItems.find(x => x.code === 'Text_upper')) && i !== (screen.uiItems.find(x => x.code === 'Text_left')) && i !== middleItem);
      const s200lvItem = s200otherItems.find(i => i.type === 'ListViewItem');
      const s200editItems = s200otherItems.filter(i => i.type === 'TextBoxItem' && /edit_text_[12]/i.test(i.code));
      const s200pmItem = s200otherItems.find(i => i.type === 'TextBoxItem' && /edit_text_plusminus/i.test(i.code));

      if (s200lvItem) {
          // Grid tiles mini náhled
          const gridWrap = document.createElement('div');
          gridWrap.style.cssText = 'flex:1;display:grid;grid-template-columns:1fr 1fr;gap:3px;overflow:hidden;align-content:start;';
          for (let ti = 0; ti < 4; ti++) {
              const tile = document.createElement('div');
              tile.style.cssText = 'background:#E1E0E0;border-radius:3px;height:16px;';
              gridWrap.appendChild(tile);
          }
          center.appendChild(gridWrap);
      } else if (s200editItems.length > 0) {
          const editWrap = document.createElement('div');
          editWrap.style.cssText = 'display:flex;gap:3px;flex-shrink:0;padding-top:2px;';
          for (const ei of s200editItems) {
              const field = document.createElement('div');
              field.style.cssText = 'flex:1;border:1px solid #99A0B1;border-radius:2px;padding:2px 3px;font-size:7px;color:#a6a6a6;background:#fff;';
              field.textContent = ei.text || ei.code;
              editWrap.appendChild(field);
          }
          center.appendChild(editWrap);
      } else if (s200pmItem) {
          const pmWrap = document.createElement('div');
          pmWrap.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:3px;flex-shrink:0;padding-top:2px;';
          pmWrap.innerHTML = '<div style="font-size:9px;background:#f0f0f0;border-radius:2px;padding:1px 4px;">−</div><div style="border:1px solid #99A0B1;border-radius:2px;padding:1px 6px;font-size:8px;">0</div><div style="font-size:9px;background:#f0f0f0;border-radius:2px;padding:1px 4px;">+</div>';
          center.appendChild(pmWrap);
      }
      const right = document.createElement('div');
      right.style.cssText = 'flex:0 0 20%;display:flex;flex-direction:column;justify-content:flex-end;padding:4px;gap:2px;background:#fff;';
      // UIElement buttons
      for (const btn of uiButtons) {
          const b = document.createElement('div');
          b.className = 'diag-thumb-btn';
          b.dataset.code = btn.code;
          b.style.cssText = 'flex:1;background:' + (btn.backColor || '#000') + ';color:#fff;border:none;border-radius:2px;padding:2px;font-size:7px;text-align:center;cursor:default;position:relative;';
          b.textContent = btn.text || btn.code || '';
          right.appendChild(b);
      }
      // MenuItem buttons (Esc + OK)
      if (rightBtn) {
          const escBtn = document.createElement('div');
          escBtn.className = 'diag-thumb-btn';
          escBtn.dataset.code = rightBtn.code;
          escBtn.style.cssText = 'flex:1;background:#fff;color:#F38F24;border:1px solid #F38F24;border-radius:2px;padding:2px;font-size:7px;text-align:center;cursor:default;position:relative;';
          escBtn.textContent = rightBtn.text || 'ESC';
          right.appendChild(escBtn);
      }
      if (firstBtn) {
          const okBtn = document.createElement('div');
          okBtn.className = 'diag-thumb-btn';
          okBtn.dataset.code = firstBtn.code;
          okBtn.style.cssText = 'flex:2;background:#F38F24;color:#fff;border:none;border-radius:2px;padding:2px;font-size:7px;text-align:center;cursor:default;position:relative;';
          okBtn.textContent = firstBtn.text || 'OK';
          right.appendChild(okBtn);
      }
      lower.appendChild(left);
      lower.appendChild(center);
      lower.appendChild(right);
      contentEl.appendChild(lower);

      // ☰ Menu sekce — hamburger položky jako propojitelné řádky (stejně jako non-screen200)
      const _s200shownInBtnArea = new Set();
      if (firstBtn) _s200shownInBtnArea.add(firstBtn.code);
      if (rightBtn) _s200shownInBtnArea.add(rightBtn.code);
      for (const btn of uiButtons) _s200shownInBtnArea.add(btn.code);
      const s200nonSep = visibleMenu.filter(m => !_s200shownInBtnArea.has(m.code));
      if (s200nonSep.length > 0) {
          const sec = document.createElement('div');
          sec.className = 'diag-menu-section';
          const hdr = document.createElement('div');
          hdr.className = 'diag-menu-section-hdr';
          hdr.textContent = '☰ Menu';
          sec.appendChild(hdr);
          const sorted = [...s200nonSep].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
          sorted.forEach(mi => {
              const row = document.createElement('div');
              row.className = 'diag-thumb-btn diag-thumb-menu-item';
              row.dataset.code = mi.code;
              row.textContent = mi.text || mi.code || '';
              sec.appendChild(row);
          });
          contentEl.appendChild(sec);
      }
  } else {
    // Input / list / grid area (flex-shrink:0 pro form, flex:1 pro grid tiles — stejně jako editor)
    if (layout === 'grid2') {
      const lvItem    = inputItems.find(i => i.type === 'ListViewItem');
      const otherItems = inputItems.filter(i => i !== lvItem);
      if (otherItems.length > 0) {
        const inputArea = document.createElement('div');
        inputArea.style.cssText = 'background:#fff;flex-shrink:0;padding:8px 10px;display:flex;flex-direction:column;gap:6px;';
        _renderThumbnailInputItems(otherItems, inputArea, screen);
        contentEl.appendChild(inputArea);
      }
      contentEl.appendChild(_buildThumbTileGrid(lvItem));
    } else if (layout === 'listDetail') {
      // Pill toggle Seznam/Detail (vizuální preview — Seznam vždy aktivní)
      const toggleBar = document.createElement('div');
      toggleBar.className = 'diag-thumb-pill-toggle';
      toggleBar.style.cssText = 'display:flex;margin:6px 12px;background:#ebebeb;border-radius:14px;padding:2px;border:1px solid #d0d0d0;flex-shrink:0;';
      const segList = document.createElement('div');
      segList.style.cssText = 'flex:1;text-align:center;padding:3px 6px;font-size:10px;font-weight:bold;background:#F38F24;color:#fff;border-radius:12px;';
      segList.textContent = 'Seznam';
      const segDetail = document.createElement('div');
      segDetail.style.cssText = 'flex:1;text-align:center;padding:3px 6px;font-size:10px;font-weight:bold;color:#F38F24;border-radius:12px;';
      segDetail.textContent = 'Detail';
      toggleBar.appendChild(segList);
      toggleBar.appendChild(segDetail);
      contentEl.appendChild(toggleBar);

      // Detail-only slot codes (matches canvas.js listDetail filter)
      const DETAIL_SLOT_CODES = new Set(['edit_text_1', 'combo_1', 'text_1', 'edit_text_2', 'combo_2', 'text_2']);
      const isDetailSlot = (it) => it.code && DETAIL_SLOT_CODES.has(it.code.toLowerCase());
      const listModeItems = inputItems.filter(i => !isDetailSlot(i));
      if (listModeItems.length > 0) {
        const inputArea = document.createElement('div');
        inputArea.style.cssText = 'background:#fff;flex-shrink:0;padding:8px 10px;display:flex;flex-direction:column;gap:6px;border-top:1px solid #e0e0e0;';
        _renderThumbnailInputItems(listModeItems, inputArea, screen);
        contentEl.appendChild(inputArea);
      }
    } else if (layout === 'signature') {
      // Screen 160 — podpisová plocha (fixní součást layoutu), zmenšená statická varianta
      const pad = document.createElement('div');
      pad.className = 'diag-thumb-signature';
      pad.style.cssText = 'flex:1;position:relative;margin:6px 10px;min-height:80px;background:#fff;border:1px solid #d0d0d0;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;overflow:hidden;';
      const clear = document.createElement('div');
      clear.style.cssText = 'position:absolute;top:4px;right:4px;width:16px;height:16px;border-radius:50%;background:#f1f3f5;color:#a0aec0;font-size:9px;display:flex;align-items:center;justify-content:center;';
      clear.textContent = '✕';
      pad.appendChild(clear);
      const stroke = document.createElement('div');
      stroke.style.cssText = 'color:#d7dde5;';
      stroke.innerHTML = '<svg width="90" height="30" viewBox="0 0 130 44" aria-hidden="true"><path d="M6,32 C16,6 26,6 32,22 S48,38 58,22 S74,6 84,24 C92,36 104,32 124,12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      pad.appendChild(stroke);
      const lbl = document.createElement('div');
      lbl.style.cssText = 'font-size:8px;color:#a0aec0;font-style:italic;';
      lbl.textContent = '✍ Plocha pro podpis';
      pad.appendChild(lbl);
      contentEl.appendChild(pad);
    } else {
      // form* / list / empty — vše jde do flex-shrink:0 input area (stejně jako #pda-input-area)
      if (inputItems.length > 0) {
        const inputArea = document.createElement('div');
        inputArea.style.cssText = 'background:#fff;flex-shrink:0;padding:8px 10px;display:flex;flex-direction:column;gap:6px;' +
          (layout === 'list' ? 'border-top:1px solid #e0e0e0;' : '');
        _renderThumbnailInputItems(inputItems, inputArea, screen);
        contentEl.appendChild(inputArea);
      }
    }

    // Separator + spodní button area — jen portrait; v landscape jsou tlačítka v pravém sloupci
    if (!isV4Landscape) {
      const sep = document.createElement('div');
      sep.style.cssText = 'height:1px;background:#99A0B1;flex-shrink:0;';
      contentEl.appendChild(sep);

      const btnArea = document.createElement('div');
      btnArea.style.cssText = 'background:#EBEBEB;padding:6px 8px;flex-shrink:0;';
      _fillThumbnailButtonArea(btnArea, uiButtons, menuItems, rightCode);
      contentEl.appendChild(btnArea);
    }
  }

  if (isV4Landscape) {
    // 70:30 mini-body: contentEl = levý sloupec (title + obsah), tlačítka svisle v pravém sloupci
    const landRow = document.createElement('div');
    landRow.style.cssText = 'flex:1;display:flex;flex-direction:row;overflow:hidden;';
    contentEl.style.flex = '7';
    contentEl.style.borderRight = '1px solid #d0d0d0';
    const rightCol = document.createElement('div');
    rightCol.style.cssText = 'flex:3;background:#EBEBEB;display:flex;flex-direction:column;justify-content:flex-end;gap:3px;padding:4px;';
    _fillThumbLandscapeButtons(rightCol, uiButtons, menuItems, rightCode);
    landRow.appendChild(contentEl);
    landRow.appendChild(rightCol);
    pdaScreen.appendChild(landRow);
  } else {
    pdaScreen.appendChild(contentEl);
  }
  device.appendChild(pdaScreen);

  const home = document.createElement('div');
  home.style.cssText = 'display:flex;justify-content:center;margin-top:6px;';
  home.innerHTML = '<div style="width:20px;height:20px;border:2px solid #2d3748;border-radius:50%;"></div>';
  device.appendChild(home);

  // CSS scale wrap
  const effectiveScale = (scale !== undefined && scale !== null) ? scale : THUMBNAIL_SCALE;
  const scaleWrap = document.createElement('div');
  scaleWrap.className = 'diag-card-inner';
  scaleWrap.style.transform = `scale(${effectiveScale})`;
  scaleWrap.style.transformOrigin = 'top left';
  scaleWrap.style.display = 'inline-block';
  scaleWrap.appendChild(device);
  containerEl.appendChild(scaleWrap);
}

// Render input items pro thumbnail — páruje Label+TextBox/Combo stejně jako editor
// `screen` parametr je potřeba pro context-specific rendering (Screen 175 inline input v ListView kartách)
function _renderThumbnailInputItems(items, container, screen) {
  // Code-based pairing: Text_N → Edit_text_N nebo combo_N
  const pairMap = new Map();
  const pairedInputs = new Set();

  for (const label of items) {
    if (label.type !== 'LabelItem') continue;
    const m = label.code.match(/^Text_(\d+)$/i);
    if (!m) continue;
    const num = m[1];
    const re_edit  = new RegExp(`^Edit_text_${num}$`, 'i');
    const re_combo = new RegExp(`^combo_${num}$`, 'i');
    const match = items.find(i => !pairedInputs.has(i.code) && i.type === 'TextBoxItem' && re_edit.test(i.code))
               || items.find(i => !pairedInputs.has(i.code) && i.type === 'ComboBoxItem' && re_combo.test(i.code));
    if (match) {
      pairMap.set(label.code, match);
      pairedInputs.add(match.code);
    }
  }

  // Pokud code-based párování našlo shody, použij ho
  if (pairMap.size > 0) {
    for (const item of items) {
      if (pairedInputs.has(item.code)) continue;
      const matchedInput = pairMap.get(item.code);
      if (matchedInput) {
        container.appendChild(_buildThumbPairedItem(item, matchedInput));
      } else if (item.type === 'LabelItem') {
        const el = document.createElement('div');
        el.style.cssText = 'font-size:11px;color:#555;padding:3px 0;';
        el.textContent = item.text ? item.text.replace(/<[^>]+>/g, '').trim() : item.code;
        container.appendChild(el);
      } else if (item.type === 'TextBoxItem' || item.type === 'ComboBoxItem') {
        container.appendChild(_buildThumbInputItem(item));
      } else if (item.type === 'ListViewItem') {
        if (item.viewType === 0) {
          container.appendChild(_buildThumbTileGrid(item));
        } else {
          container.appendChild(_buildThumbListCards(item, screen));
        }
      } else if (item.type === 'MultiLineListItem') {
        const el = document.createElement('div');
        el.style.cssText = 'padding:6px 8px;background:#f0f4f8;border-radius:4px;font-size:9px;color:#718096;border:1px dashed #a0aec0;text-align:center;';
        el.textContent = `[MultiLineList: ${item.code || '—'}]`;
        container.appendChild(el);
      }
    }
    return;
  }

  // Fallback: poziční párování
  let i = 0;
  while (i < items.length) {
    const item = items[i];
    if (item.type === 'LabelItem') {
      // Spočítej blok sousedních LabelItems
      let j = i + 1;
      while (j < items.length && items[j].type === 'LabelItem') j++;
      const labelCount = j - i;
      // Spočítej blok TextBox/ComboBox hned za labely
      let k = j;
      while (k < items.length && (items[k].type === 'TextBoxItem' || items[k].type === 'ComboBoxItem')) k++;
      const inputCount = k - j;
      if (labelCount === inputCount && inputCount > 0) {
        // N Labels + N Inputs → páruj po indexu
        for (let n = 0; n < labelCount; n++) {
          container.appendChild(_buildThumbPairedItem(items[i + n], items[j + n]));
        }
        i = k;
      } else if (labelCount === 1 && inputCount > 0) {
        // 1 Label + ≥1 Input → páruj první, zbytek standalone
        container.appendChild(_buildThumbPairedItem(items[i], items[j]));
        i = j + 1;
      } else {
        // Labely bez inputů → plain text
        for (let n = 0; n < labelCount; n++) {
          const el = document.createElement('div');
          el.style.cssText = 'font-size:11px;color:#555;padding:3px 0;';
          el.textContent = items[i + n].text ? items[i + n].text.replace(/<[^>]+>/g, '').trim() : items[i + n].code;
          container.appendChild(el);
        }
        i = j;
      }
    } else if (item.type === 'TextBoxItem' || item.type === 'ComboBoxItem') {
      container.appendChild(_buildThumbInputItem(item));
      i++;
    } else if (item.type === 'ListViewItem') {
      // viewType 0 = tiles (grid2 layout), jinak karty — stejně jako buildItemVisual
      if (item.viewType === 0) {
        container.appendChild(_buildThumbTileGrid(item));
      } else {
        container.appendChild(_buildThumbListCards(item, screen));
      }
      i++;
    } else if (item.type === 'MultiLineListItem') {
      const el = document.createElement('div');
      el.style.cssText = 'padding:6px 8px;background:#f0f4f8;border-radius:4px;font-size:9px;color:#718096;border:1px dashed #a0aec0;text-align:center;';
      el.textContent = `[MultiLineList: ${item.code || '—'}]`;
      container.appendChild(el);
      i++;
    } else {
      i++;
    }
  }
}

// Párovaný Label+TextBox/Combo pro thumbnail (vizuálně odpovídá editoru)
function _buildThumbPairedItem(labelItem, inputItem) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'border:1px solid #99A0B1;border-radius:4px;padding:4px 8px;background:#fff;';
  const lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:9px;color:#a6a6a6;';
  lbl.textContent = labelItem.text ? labelItem.text.replace(/<[^>]+>/g, '').trim() : labelItem.code;
  wrap.appendChild(lbl);
  if (inputItem.type === 'ComboBoxItem') {
    const val = document.createElement('div');
    val.style.cssText = 'display:flex;align-items:center;';
    const txt = document.createElement('div');
    txt.style.cssText = 'font-size:12px;color:#aaa;min-height:14px;flex:1;';
    txt.textContent = (inputItem.sampleValue != null && inputItem.sampleValue !== '') ? inputItem.sampleValue : '—';
    val.appendChild(txt);
    const arrow = document.createElement('span');
    arrow.style.cssText = 'color:#aaa;font-size:10px;';
    arrow.textContent = '▼';
    val.appendChild(arrow);
    wrap.appendChild(val);
  } else {
    const val = document.createElement('div');
    val.style.cssText = 'font-size:12px;color:#aaa;min-height:14px;';
    val.textContent = (inputItem.sampleValue != null && inputItem.sampleValue !== '') ? inputItem.sampleValue : (inputItem.mask?.includes('Numeric') ? '0' : '___');
    wrap.appendChild(val);
  }
  return wrap;
}

// Standalone TextBox/Combo pro thumbnail (bez labelu)
function _buildThumbInputItem(item) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'border:1px solid #99A0B1;border-radius:4px;padding:4px 8px;background:#fff;';
  const lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:9px;color:#a6a6a6;';
  lbl.textContent = item.code;
  wrap.appendChild(lbl);
  const val = document.createElement('div');
  val.style.cssText = 'font-size:12px;color:#aaa;min-height:14px;';
  val.textContent = (item.sampleValue != null && item.sampleValue !== '') ? item.sampleValue : (item.mask?.includes('Numeric') ? '0' : '___');
  wrap.appendChild(val);
  return wrap;
}

// Vyplní button area thumbnailové karty — stejná logika jako fillButtonArea() (obě podmínky nezávislé)
// Vertikální button sloupec pro landscape v4 thumbnail (Vzor D) — .diag-thumb-btn + data-code
// (propojitelné šipkami v diagramu, stejně jako ostatní thumbnail tlačítka). Pořadí black -> ESC -> OK, dolů.
function _fillThumbLandscapeButtons(rightCol, uiButtons, menuItems, rightMenuButtonCode) {
  const visible  = (menuItems || []).filter(m => !m.isSeparator);
  const firstBtn = visible[0] || null;
  const rightBtn = rightMenuButtonCode ? visible.find(m => m.code === rightMenuButtonCode && m !== firstBtn) : null;
  const uiBtns   = uiButtons || [];
  const btnCount = uiBtns.length + (rightBtn ? 1 : 0) + (firstBtn ? 1 : 0);
  const spacerFlex = Math.max(0, 4 - btnCount);
  if (spacerFlex > 0) {
    const sp = document.createElement('div');
    sp.style.flex = String(spacerFlex);
    rightCol.appendChild(sp);
  }
  const mkBtn = (code, text, css) => {
    const b = document.createElement('div');
    b.className = 'diag-thumb-btn';
    b.dataset.code = code;
    b.style.cssText = 'flex:1;border-radius:3px;padding:3px;font-size:8px;font-weight:bold;text-align:center;display:flex;align-items:center;justify-content:center;cursor:default;position:relative;' + css;
    b.textContent = text;
    rightCol.appendChild(b);
  };
  for (const btn of uiBtns) mkBtn(btn.code, btn.text || btn.code || '', 'background:' + (btn.backColor || '#000') + ';color:#fff;border:none;');
  if (rightBtn) mkBtn(rightBtn.code, rightBtn.text || 'ESC', 'background:#fff;color:#F38F24;border:1px solid #F38F24;');
  if (firstBtn) mkBtn(firstBtn.code, firstBtn.text || 'OK', 'background:#F38F24;color:#fff;border:none;');
}

function _fillThumbnailButtonArea(btnArea, uiButtons, menuItems, rightMenuButtonCode) {
  // UIElement ButtonItems — stejně jako fillButtonArea: btn-area-uiitems řádek
  if (uiButtons && uiButtons.length > 0) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:5px;margin-bottom:4px;';
    uiButtons.forEach(btn => {
      const b = document.createElement('button');
      b.className = 'diag-thumb-btn';
      b.dataset.code = btn.code;
      b.style.cssText = `flex:1;background:${btn.backColor || '#000000'};color:#fff;border:none;border-radius:4px;padding:8px 4px;font-size:11px;font-weight:bold;cursor:default;position:relative;`;
      b.textContent = btn.text || btn.code || '';
      row.appendChild(b);
    });
    btnArea.appendChild(row);
  }

  // MenuItem tlačítka — nezávislá podmínka jako fillButtonArea (první + rightMenuButtonCode)
  const _shownInBtnArea = new Set();
  if (menuItems && menuItems.length > 0) {
    const visible = menuItems.filter(m => !m.isSeparator);
    const firstBtn = visible[0];
    const rightBtn = rightMenuButtonCode
      ? visible.find(m => m.code === rightMenuButtonCode && m !== firstBtn)
      : null;
    const toShow = [firstBtn, rightBtn].filter(Boolean);
    toShow.forEach(mi => _shownInBtnArea.add(mi.code));
    if (toShow.length > 0) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:5px;';
      toShow.forEach(mi => {
        const isOk    = /ok/i.test(mi.code);
        const isRight = mi === rightBtn;
        const b = document.createElement('button');
        b.className = 'diag-thumb-btn';
        b.dataset.code = mi.code;
        if (isRight) {
          b.style.cssText = 'flex:1;background:#fff;color:#F38F24;border:2px solid #F38F24;border-radius:4px;padding:8px 4px;font-size:11px;font-weight:bold;cursor:default;position:relative;';
        } else {
          b.style.cssText = `flex:1;background:${isOk ? '#F38F24' : '#000'};color:#fff;border:none;border-radius:4px;padding:8px 4px;font-size:11px;font-weight:bold;cursor:default;position:relative;`;
        }
        b.textContent = mi.text || mi.code || '';
        row.appendChild(b);
      });
      btnArea.appendChild(row);
    }
  } else if (!uiButtons || uiButtons.length === 0) {
    // Žádná tlačítka → defaultní ESC (stejně jako fillButtonArea)
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:5px;';
    const b = document.createElement('button');
    b.className = 'diag-thumb-btn';
    b.dataset.code = 'Button_Esc';
    b.style.cssText = 'flex:1;background:#000;color:#fff;border:none;border-radius:4px;padding:8px 4px;font-size:11px;cursor:default;position:relative;';
    b.textContent = 'ESC';
    row.appendChild(b);
    btnArea.appendChild(row);
  }

  // ☰ Menu sekce — všechny menuItems jako propojitelné řádky
  if (menuItems && menuItems.length > 0) {
    const nonSep = menuItems.filter(m => !m.isSeparator && !_shownInBtnArea.has(m.code));
    if (nonSep.length > 0) {
      const sec = document.createElement('div');
      sec.className = 'diag-menu-section';
      const hdr = document.createElement('div');
      hdr.className = 'diag-menu-section-hdr';
      hdr.textContent = '☰ Menu';
      sec.appendChild(hdr);
      const sorted = [...nonSep].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      sorted.forEach(mi => {
        const row = document.createElement('div');
        row.className = 'diag-thumb-btn diag-thumb-menu-item';
        row.dataset.code = mi.code;
        row.textContent = mi.text || mi.code || '';
        sec.appendChild(row);
      });
      btnArea.appendChild(sec);
    }
  }
}

// ListView karty pro thumbnail — vizuálně odpovídá buildItemVisual(ListViewItem) v editoru
// `screen` parametr je optional — slouží pro Screen 175 inline input cell (Edit_text_1 vpravo)
function _buildThumbListCards(item, screen) {
  const el = document.createElement('div');
  // Pevná výška listView jako v editoru (.ui-listview { height:240px } — ~6 karet, při 5 zůstane
  // dole prostor; víc → ořez). Thumbnail je statický náhled → místo scrollu ořezáváme
  // (overflow:hidden), aby vysoký sampleRowCount nezatlačil separator + button area mimo obrazovku.
  el.style.cssText = 'display:flex;flex-direction:column;gap:3px;height:240px;flex-shrink:0;overflow:hidden;';
  const numVisible = item.numberOfVisibleColumns || 2;
  const regularCols = (item.columns || []).filter(c => c.type !== 'DynamicColumnsItem');
  const allCols = regularCols.length > 0 ? regularCols : [{ text: 'Kód' }, { text: 'Název' }, { text: 'Množství' }];
  const visibleCols = allCols.slice(0, numVisible);
  const sampleVals = ['00000001', 'Ukázková hodnota', '12345', 'ABC-123', 'Text...', '99'];
  // MultiSelect mód (MultiSelect="1") — statický checkbox vlevo u každé karty + multi-select bar (MC2 parita).
  const isMulti = item.multiSelect === true || item.multiSelect === '1' || item.multiSelect === 'true' || item.multiSelect === 'True';

  // Screen 175 inline input gate (matches canvas.js logic):
  //   1. screenType === '175'
  //   2. edit_text_1 TextBoxItem exists (not Combo)
  //   3. edit_text_1.ShowInList not falsy ("0"/"false"/false)
  //   4. ListView.MultiSelect not truthy ("1"/"true"/true)
  const isScreen175 = screen && screen.screenType === '175';
  let inlineHint = null;
  if (isScreen175) {
    const uiItems = screen.uiItems || [];
    const edit1 = uiItems.find(it => it.type === 'TextBoxItem' && it.code && it.code.toLowerCase() === 'edit_text_1');
    const isFalsy = (v) => v === false || v === '0' || v === 'false' || v === 'False';
    const showInline = edit1 && !isFalsy(edit1.showInList) && !isMulti;
    if (showInline) {
      const text1Label = uiItems.find(it => it.type === 'LabelItem' && it.code && it.code.toLowerCase() === 'text_1');
      inlineHint = (text1Label && text1Label.text) ? text1Label.text.replace(/<[^>]+>/g, '').trim() : 'Text_1';
    }
  }

  if (isMulti) {
    const bar = document.createElement('div');
    bar.className = 'diag-thumb-multiselect-bar';
    bar.style.cssText = 'display:flex;align-items:center;gap:3px;padding:2px 4px 3px;border-bottom:1px solid #CDCAC5;';
    const icon = document.createElement('span');
    icon.style.cssText = 'width:9px;height:9px;flex:0 0 auto;border-radius:2px;background:#F38F24;';
    const counter = document.createElement('span');
    counter.style.cssText = 'font-size:7px;color:#333;';
    counter.innerHTML = 'Vybráno: <b style="color:#F38F24;">0</b> / 4';
    const btn = document.createElement('span');
    btn.style.cssText = 'margin-left:auto;border:1px solid #F38F24;color:#F38F24;border-radius:7px;padding:0 5px;font-size:6px;font-weight:bold;';
    btn.textContent = 'Vybrat vše';
    bar.appendChild(icon);
    bar.appendChild(counter);
    bar.appendChild(btn);
    el.appendChild(bar);
  }
  for (let i = 0; i < _sampleRowCount(item, 4); i++) {
    const card = document.createElement('div');
    // S inline inputem: víc paddingu vpravo pro input(48px) + chevron(~12px) + mezery
    const rightPad = inlineHint ? 68 : 22;
    const leftPad = isMulti ? 18 : 7;
    card.style.cssText = `border:1px solid ${(i === 0 && !isMulti) ? '#E8820C' : '#d0d0d0'};border-radius:6px;padding:4px ${rightPad}px 4px ${leftPad}px;background:#fff;position:relative;`;
    if (isMulti) {
      const cb = document.createElement('span');
      cb.className = 'diag-thumb-checkbox';
      cb.style.cssText = 'position:absolute;left:4px;top:50%;transform:translateY(-50%);width:10px;height:10px;box-sizing:border-box;border-radius:3px;border:1.5px solid #CDCAC5;background:#fff;';
      card.appendChild(cb);
    }
    const chevron = document.createElement('span');
    // S inline inputem: chevron vertikálně vycentrovaný na pravém okraji (napravo od inputu)
    if (inlineHint) {
      chevron.style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);right:5px;color:#a6a6a6;font-size:9px;';
    } else {
      chevron.style.cssText = 'position:absolute;top:4px;right:6px;color:#a6a6a6;font-size:9px;';
    }
    chevron.textContent = '∨';
    card.appendChild(chevron);
    visibleCols.forEach((col, j) => {
      const row = document.createElement('div');
      row.style.cssText = 'font-size:9px;color:#333;line-height:1.4;';
      const label = col.text || col.code || `Sl. ${j + 1}`;
      const val = _sampleCellValue(item, i, col.code, sampleVals[(i * allCols.length + j) % sampleVals.length]);
      row.innerHTML = `<span style="color:#333;">${escHtml(label)}: </span><span style="color:#777;font-style:italic;">${escHtml(val)}</span>`;
      card.appendChild(row);
    });
    if (inlineHint) {
      const inlineCell = document.createElement('div');
      inlineCell.className = 'diag-thumb-inline-input';
      // right:16px aby chevron (right:5px, š~10px) mohl být ještě napravo
      inlineCell.style.cssText = 'position:absolute;right:16px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:stretch;gap:1px;';
      const labelEl = document.createElement('div');
      labelEl.style.cssText = 'font-size:7px;color:#718096;line-height:1;text-align:right;font-weight:bold;letter-spacing:0.2px;';
      labelEl.textContent = inlineHint;
      const inputEl = document.createElement('div');
      inputEl.style.cssText = 'width:48px;padding:1px 3px;border:1px solid #99A0B1;border-radius:2px;background:#fff;font-size:8px;color:#aaa;text-align:right;box-sizing:border-box;';
      inputEl.textContent = '—';
      inlineCell.appendChild(labelEl);
      inlineCell.appendChild(inputEl);
      card.appendChild(inlineCell);
    }
    el.appendChild(card);
  }
  return el;
}

// Tile grid pro thumbnail — vizuálně odpovídá buildListViewTilesEl() v editoru
function _buildThumbTileGrid(item) {
  const grid = document.createElement('div');
  grid.style.cssText = 'flex:1;display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px;background:#EBEBEB;overflow:hidden;align-content:start;';
  const cols = item?.columns || [];
  const imgCol = item?.imageColumnName;
  const labelCol = cols.find(c => c.code !== imgCol && c.type !== 'DynamicColumnsItem') || cols[0];
  const sampleLabels = ['Položka A', 'Položka B', 'Položka C', 'Položka D', 'Položka E', 'Položka F'];
  // Počet dlaždic řídí sampleRowCount stejně jako editor (buildListViewTilesEl). Grid je flex:1
  // + overflow:hidden → pevná velikost zůstává, přebytečné dlaždice se ořežou.
  for (let i = 0; i < _sampleRowCount(item, 4); i++) {
    const tile = document.createElement('div');
    tile.style.cssText = `background:#fff;border-radius:6px;border:${i === 0 ? '2px solid #E8820C' : '1px solid #d0d0d0'};padding:7px 5px 5px;display:flex;flex-direction:column;align-items:center;gap:4px;`;
    const icon = document.createElement('div');
    icon.style.cssText = 'width:32px;height:32px;background:#c8c8c8;border-radius:4px;';
    const lbl = document.createElement('div');
    lbl.style.cssText = 'font-size:9px;color:#333;text-align:center;word-break:break-word;';
    const genericLabel = labelCol ? (labelCol.text || labelCol.code || sampleLabels[i % sampleLabels.length]) : sampleLabels[i % sampleLabels.length];
    lbl.textContent = _sampleCellValue(item, i, labelCol ? labelCol.code : null, genericLabel);
    tile.appendChild(icon);
    tile.appendChild(lbl);
    grid.appendChild(tile);
  }
  return grid;
}

// Vrací rozměry thumbnailové karty v canvas-px
// Portrait rozměr karty (nescalovaný). Orientace-neznalý default — pro konkrétní
// obrazovku použij _thumbSizeFor()/_cardSizeByIdx(), landscape karta je jinak velká.
function _thumbSize() {
  return { w: THUMB_NATURAL_PORTRAIT.w * THUMBNAIL_SCALE, h: THUMB_NATURAL_PORTRAIT.h * THUMBNAIL_SCALE };
}

// Natural (nescalované) rozměry karty dle orientace obrazovky
function _thumbNatural(screen) {
  return _isLandscapeScreen(screen) ? THUMB_NATURAL_LANDSCAPE : THUMB_NATURAL_PORTRAIT;
}

// Vizuální rozměry karty v canvas-space (po CSS scale) dle orientace obrazovky
function _thumbSizeFor(screen) {
  const nat = _thumbNatural(screen);
  return { w: nat.w * THUMBNAIL_SCALE, h: nat.h * THUMBNAIL_SCALE };
}

function _cardSizeByIdx(idx) {
  return _thumbSizeFor(APP.screens[idx]);
}

function _cardSizeByAlias(aliasNode) {
  return _thumbSizeFor(APP.screens[aliasNode?.screenIdx]);
}

function _cardSizeByAliasId(aliasId) {
  return _cardSizeByAlias((APP.diagram.aliasNodes || []).find(a => a.id === aliasId));
}

// Pozice levého horního rohu + vizuální rozměr karty pro screen/alias ref; null pro ostatní typy.
function _cardBoxForRef(ref) {
  if (!ref) return null;
  if (ref.type === 'screen') {
    const pos = APP.diagram.positions[ref.id] || { x: 0, y: 0 };
    const { w, h } = _cardSizeByIdx(ref.id);
    return { x: pos.x, y: pos.y, w, h };
  }
  if (ref.type === 'alias') {
    const an = (APP.diagram.aliasNodes || []).find(a => a.id === ref.id);
    const { w, h } = _cardSizeByAlias(an);
    return { x: an ? an.x : 0, y: an ? an.y : 0, w, h };
  }
  return null;
}

// Přepočet viewport souřadnic na canvas-space (zruší pan + zoom). null když plátno není v DOM.
function _clientToCanvasPoint(clientX, clientY) {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - _diagPan.x) / _diagZoom,
    y: (clientY - rect.top  - _diagPan.y) / _diagZoom,
  };
}

// Hit-test podle VIDITELNÝCH hranic karty (pozice + rozměr dle orientace v canvas-space),
// NE podle DOM rectu .diag-card-wrap: ten je nadměrný (.diag-card-inner má scale(0.5),
// ale layout box je plný ~580px), takže se boxy karet překrývají a DOM-rect detekce
// by vracela špatnou/zdrojovou kartu.
function _pointInCard(mx, my, pos, size) {
  return mx >= pos.x && mx <= pos.x + size.w && my >= pos.y && my <= pos.y + size.h;
}

// Index screen karty pod bodem (canvas-space), null když žádná.
// Poslední shoda vyhrává (z-order: později renderované jsou navrchu).
function _screenCardAtPoint(mx, my) {
  let found = null;
  APP.screens.forEach((_, idx) => {
    const pos = APP.diagram.positions[idx];
    if (pos && _pointInCard(mx, my, pos, _cardSizeByIdx(idx))) found = idx;
  });
  return found;
}

// Id alias karty pod bodem (canvas-space), null když žádná.
function _aliasCardAtPoint(mx, my) {
  let found = null;
  (APP.diagram.aliasNodes || []).forEach(a => {
    if (_pointInCard(mx, my, a, _cardSizeByAlias(a))) found = a.id;
  });
  return found;
}

function _setDiagSelected(idx) {
  _selSet([{ type:'screen', id: idx }]);
  _applySelectionHighlight();
  document.querySelectorAll('#diagram-screen-list [data-alias-id]').forEach(row => row.classList.remove('alias-active'));
  document.querySelectorAll('#diagram-screen-list .sl-item').forEach((item, i) => item.classList.toggle('active', i === idx));
}

function _setDiagAliasSelected(aliasId) {
  _selSet([{ type:'alias', id: aliasId }]);
  _applySelectionHighlight();
  document.querySelectorAll('#diagram-screen-list .sl-item').forEach(item => item.classList.remove('active'));
  document.querySelectorAll('#diagram-screen-list [data-alias-id]').forEach(row => row.classList.remove('alias-active'));
  const row = document.querySelector(`#diagram-screen-list [data-alias-id="${aliasId}"]`);
  if (row) row.classList.add('alias-active');
}

function _panToAliasCard(aliasId) {
  const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
  if (!aliasNode) return;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const { w, h } = _cardSizeByAlias(aliasNode);
  const cardCenterX = aliasNode.x + w / 2;
  const cardCenterY = aliasNode.y + h / 2;
  _diagPan.x = canvas.offsetWidth  / 2 - cardCenterX * _diagZoom;
  _diagPan.y = canvas.offsetHeight / 2 - cardCenterY * _diagZoom;
  _applyDiagramTransform();
  _renderDiagramEdges();
}

function _panToDiagCard(idx) {
  const pos = APP.diagram.positions[idx];
  if (!pos) return;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const { w, h } = _cardSizeByIdx(idx);
  const cardCenterX = pos.x + w / 2;
  const cardCenterY = pos.y + h / 2;
  _diagPan.x = canvas.offsetWidth  / 2 - cardCenterX * _diagZoom;
  _diagPan.y = canvas.offsetHeight / 2 - cardCenterY * _diagZoom;
  _applyDiagramTransform();
  _renderDiagramEdges();
}

let _diagCommentsPinned = false;   // session-only, neukládá se do projektu

function toggleDiagramComments() {
  _diagCommentsPinned = !_diagCommentsPinned;
  _applyDiagramCommentsPinned();
}

function _applyDiagramCommentsPinned() {
  const cards = document.getElementById('diagram-cards');
  if (cards) cards.classList.toggle('comments-pinned', _diagCommentsPinned);
  const btn = document.getElementById('diag-comments-toggle');
  if (btn) {
    btn.classList.toggle('active', _diagCommentsPinned);
    btn.classList.toggle('inactive', !_diagCommentsPinned);
  }
}

function renderDiagram() {
  if (document.getElementById('diagram-area').style.display === 'none') return;
  _renderDiagramCards();
  if (typeof renderReviewLegend === 'function') renderReviewLegend(document.getElementById('diag-review-legend'));
  _renderLogicNodes();
  _renderDiagramEdges();
  _renderDiagramScreenList();
  _diagRefreshEdgeFilter();
  _applyDiagramTransform();
  _applySelectionHighlight();
  _syncEdgeRoutingControl();
  _applyDiagramCommentsPinned();
}

function _applyDiagramTransform() {
  const cards = document.getElementById('diagram-cards');
  cards.style.transform = `translate(${_diagPan.x}px,${_diagPan.y}px) scale(${_diagZoom})`;
}

function _renderDiagramScreenList() {
  const list = document.getElementById('diagram-screen-list');
  if (!list) return;
  list.innerHTML = '';
  const diagFilter = (APP._diagScreenFilter || '').toLowerCase();
  APP.screens.forEach((s, idx) => {
    if (diagFilter && idx !== _diagSelectedIdx && !_screenMatchesFilter(s, diagFilter)) return;
    const aliases = (APP.diagram.aliasNodes || []).filter(a => a.screenIdx === idx);
    const hasAliases = aliases.length > 0;
    const isExpanded = _diagExpandedScreens.has(idx);

    const item = document.createElement('div');
    item.className = 'sl-item' + (idx === APP.currentScreenIdx ? ' active' : '');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '4px';

    // Šipka expand/collapse (jen pokud má aliasy)
    const arrow = document.createElement('span');
    arrow.style.cssText = 'font-size:9px;width:10px;flex-shrink:0;cursor:pointer;color:#a0aec0;';
    arrow.textContent = hasAliases ? (isExpanded ? '▼' : '▶') : '';
    if (hasAliases) {
      arrow.onclick = (e) => {
        e.stopPropagation();
        if (_diagExpandedScreens.has(idx)) _diagExpandedScreens.delete(idx);
        else _diagExpandedScreens.add(idx);
        _renderDiagramScreenList();
      };
    }
    item.appendChild(arrow);

    // Název + procCode  (s = screen objekt z forEach((s, idx)))
    const labelWrap = document.createElement('div');
    labelWrap.style.cssText = 'flex:1;overflow:hidden;min-width:0;';

    const displayName = s.screenName || s.procCode || ('Obrazovka ' + (idx + 1));
    const nameLine = document.createElement('div');
    nameLine.className = 'sl-name';
    nameLine.textContent = displayName;
    labelWrap.appendChild(nameLine);

    // Zobraz procCode jako druhý řádek jen pokud existuje a není totožný s displayName
    if (s.procCode && s.procCode !== displayName) {
      const procLine = document.createElement('div');
      procLine.className = 'sl-proc';
      procLine.textContent = s.procCode;
      labelWrap.appendChild(procLine);
    }

    // Badge počtu aliasů (vlevo od labelu, aby se nepřekrýval s hover tlačítkem)
    if (hasAliases) {
      const badge = document.createElement('span');
      badge.style.cssText = 'background:#4a5568;color:#a0aec0;font-size:7px;border-radius:2px;padding:1px 3px;flex-shrink:0;';
      badge.textContent = '↩' + aliases.length;
      item.appendChild(badge);
    }

    item.appendChild(labelWrap);

    // Hamburger tlačítko — otevře menu s akcemi (alias, duplicate)
    const menuBtn = document.createElement('span');
    menuBtn.className = 'sl-menu';
    menuBtn.textContent = '⋮';
    menuBtn.title = 'Nabídka akcí';
    menuBtn.onclick = (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      _showScreenMenu(rect.right, rect.bottom + 2, idx, 'diagram-list');
    };
    item.appendChild(menuBtn);

    item.title = s.procCode && s.procCode !== displayName
      ? displayName + '\n' + s.procCode
      : displayName;
    item.onclick = (e) => {
      if (e.target.classList.contains('sl-menu')) return;
      if (e.target === arrow) return;
      if (_diagSelectedIdx === idx && !APP._diagReadOnly) {
        setEditorMode('editor');
        switchScreen(idx);
      } else {
        _setDiagSelected(idx);
        _panToDiagCard(idx);
      }
    };
    item.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      _showScreenMenu(e.clientX, e.clientY, idx, 'diagram-list');
    });

    list.appendChild(item);

    // Alias sub-řádky (jen pokud rozbaleno)
    if (hasAliases && isExpanded) {
      aliases.forEach(aliasNode => {
        const row = document.createElement('div');
        row.dataset.aliasId = aliasNode.id;
        const isActive = _diagSelectedAliasId === aliasNode.id;
        row.className = isActive ? 'alias-active' : '';
        row.style.cssText = 'margin-left:10px;border-left:2px solid #4a5568;padding:3px 8px 3px 6px;' +
          'display:flex;align-items:center;gap:5px;cursor:pointer;font-size:10px;border-radius:0 3px 3px 0;';

        const icon = document.createElement('span');
        icon.style.cssText = 'color:#718096;font-size:8px;flex-shrink:0;';
        icon.textContent = '↩';
        row.appendChild(icon);

        const name = document.createElement('span');
        name.style.cssText = 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
        const displayLabel = aliasNode.label;
        if (displayLabel) {
          name.textContent = displayLabel;
          name.style.color = isActive ? '' : '#a0aec0';
        } else {
          name.textContent = _aliasAutoName(aliasNode);
          name.style.cssText += 'font-style:italic;';
          name.style.color = isActive ? '' : '#718096';
        }
        row.appendChild(name);

        const fullLabel = aliasNode.label || _aliasAutoName(aliasNode);
        row.title = fullLabel;

        row.onclick = () => {
          _setDiagAliasSelected(aliasNode.id);
          _panToAliasCard(aliasNode.id);
        };
        row.ondblclick = () => _startAliasRename(aliasNode.id, row);

        list.appendChild(row);
      });
    }
  });

  // Naplň seznam logických uzlů v paletě
  const logicList = document.getElementById('diagram-logic-list');
  if (logicList) {
    logicList.innerHTML = '';
    (APP.diagram.logicNodes || []).forEach(node => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:4px 10px;cursor:pointer;font-size:11px;color:#ccc;' +
        'border-left:3px solid ' + node.color + ';margin:0 0 3px 8px;border-radius:0 3px 3px 0;' +
        'background:rgba(0,0,0,0.15);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      const icon = node.type === 'process' ? '⚙' : '◇';
      item.textContent = icon + ' ' + (node.label || node.id);
      item.title = node.label || node.id;
      item.onclick = () => _centerOnLogicNode(node.id);
      logicList.appendChild(item);
    });
  }
}

function _centerOnLogicNode(nodeId) {
  const node = APP.diagram.logicNodes.find(n => n.id === nodeId);
  if (!node) return;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const cw = canvas.offsetWidth;
  const ch = canvas.offsetHeight;
  const center = _getLogicNodeCenter(nodeId);
  _diagPan.x = cw / 2 - center.x * _diagZoom;
  _diagPan.y = ch / 2 - center.y * _diagZoom;
  _applyDiagramTransform();
  _renderDiagramEdges();
}

function _renderDiagramCards() {
  const container = document.getElementById('diagram-cards');
  container.innerHTML = '';

  APP.screens.forEach((screen, idx) => {
    const pos = APP.diagram.positions[idx] || { x: 60 + idx * 120, y: 60 };
    const wrap = document.createElement('div');
    wrap.className = 'diag-card-wrap';
    wrap.dataset.idx = idx;
    wrap.style.left = pos.x + 'px';
    wrap.style.top  = pos.y + 'px';

    // Thumbnail
    renderThumbnail(screen, wrap);
    const inner = wrap.querySelector('.diag-card-inner');
    inner.style.position = 'relative'; // pro porty

    // Přidej porty na tlačítka
    _addPortsThumbnail(wrap, screen, idx);

    // Barevný rámeček karty z Mermaid importu
    if (screen.diagColor) {
      const pdaDevice = wrap.querySelector('.diag-pda-device');
      if (pdaDevice) pdaDevice.style.borderColor = screen.diagColor;
      const cardHeader = wrap.querySelector('.diag-card-header');
      if (cardHeader) cardHeader.style.color = screen.diagColor;
    }

    // Label pod kartou — margin-top kompenzuje prázdný DOM prostor po CSS scale()
    const nat = _thumbNatural(screen);
    const effectiveW = nat.w * THUMBNAIL_SCALE;
    const label = document.createElement('div');
    label.className = 'diag-card-label';
    label.style.width = effectiveW + 'px';
    label.style.marginTop = `${nat.h * (THUMBNAIL_SCALE - 1) + 18}px`;
    _setDiagCardLabel(label, idx);
    wrap.appendChild(label);

    // Komentář k obrazovce — ikona + hover box (Excel styl)
    if (screen.comment && screen.comment.trim()) {
      const cIcon = document.createElement('span');
      cIcon.className = 'diag-comment-icon';
      cIcon.textContent = '💬';
      cIcon.style.left = (effectiveW - 16) + 'px';

      const cBox = document.createElement('div');
      cBox.className = 'diag-comment-box';
      cBox.textContent = screen.comment;
      cBox.style.left = (effectiveW + 4) + 'px';

      cIcon.addEventListener('mouseenter', () => {
        // Vyruš zoom #diagram-cards → box zůstane čitelný při jakémkoli oddálení
        cBox.style.transform = 'scale(' + (1 / _diagZoom) + ')';
        cBox.classList.add('hover-show');
      });
      cIcon.addEventListener('mouseleave', () => {
        cBox.classList.remove('hover-show');
        cBox.style.transform = '';   // pinned (zobrazit vše) boxy škálují s plochou
      });
      cIcon.addEventListener('mousedown', (e) => e.stopPropagation());
      cIcon.addEventListener('click', (e) => e.stopPropagation());

      wrap.appendChild(cIcon);
      wrap.appendChild(cBox);
    }

    // Single click = vyber kartu; double click = přejdi do editoru
    wrap.addEventListener('click', (e) => {
      if (e.target.classList.contains('diag-port')) return;
      if (_cardDragged) return;
      const ref = { type:'screen', id: idx };
      if (e.shiftKey) { _selToggle(ref); _applySelectionHighlight(); }
      else _setDiagSelected(idx);
    });
    wrap.addEventListener('dblclick', (e) => {
      if (APP._diagReadOnly) return;
      if (e.target.classList.contains('diag-port')) return;
      setEditorMode('editor');
      switchScreen(idx);
    });

    // Drag karty
    _makeDiagCardDraggable(wrap, idx);

    wrap.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      _showDiagCardContextMenu(e.clientX, e.clientY, idx);
    });

    // Obnov selected stav po re-renderu
    if (_diagSelectedIdx === idx) {
      const pda = wrap.querySelector('.diag-pda-device');
      if (pda) pda.classList.add('selected');
    }

    container.appendChild(wrap);
  });
  _renderAliasCards();
}

function _renderAliasCards() {
  const container = document.getElementById('diagram-cards');
  (APP.diagram.aliasNodes || []).forEach(aliasNode => {
    const screen = APP.screens[aliasNode.screenIdx];
    if (!screen) return;

    const wrap = document.createElement('div');
    wrap.className = 'diag-card-wrap diag-card-alias';
    wrap.dataset.aliasId = aliasNode.id;
    wrap.style.left = aliasNode.x + 'px';
    wrap.style.top  = aliasNode.y + 'px';

    // Thumbnail — stejný jako originál
    renderThumbnail(screen, wrap);
    const inner = wrap.querySelector('.diag-card-inner');
    if (inner) inner.style.position = 'relative';

    // Přebarvení: šedý header, šedý border, opacity
    const pdaDevice = wrap.querySelector('.diag-pda-device');
    if (pdaDevice) {
      pdaDevice.style.borderColor = '#718096';
      pdaDevice.style.opacity = '0.8';
    }
    // Action bar = první child .diag-pda-screen → přebarvíme background
    const pdaScreen = pdaDevice ? pdaDevice.querySelector('.diag-pda-screen') : null;
    const actionBar = pdaScreen ? pdaScreen.firstElementChild : null;
    if (actionBar) {
      actionBar.style.background = '#4a5568';
      const aliasIcon = document.createElement('span');
      aliasIcon.textContent = ' ↩';
      aliasIcon.style.cssText = 'color:#a0aec0;font-size:9px;';
      actionBar.appendChild(aliasIcon);
    }

    // Porty na tlačítkách (stejně jako u originálních karet)
    _addAliasButtonPorts(wrap, aliasNode);

    // Label pod kartou — margin-top kompenzuje prázdný DOM prostor po CSS scale()
    const nat = _thumbNatural(screen);
    const label = document.createElement('div');
    label.className = 'diag-card-label';
    label.style.width = (nat.w * THUMBNAIL_SCALE) + 'px';
    label.style.marginTop = `${nat.h * (THUMBNAIL_SCALE - 1) + 18}px`;
    label.style.color = '#718096';
    const displayName = screen.screenName || screen.procCode || `Obrazovka ${aliasNode.screenIdx + 1}`;
    label.textContent = aliasNode.label ||
      (displayName + ' (alias)');
    wrap.appendChild(label);

    // Single click → vyber alias; double click → přejdi do editoru na originální obrazovku
    wrap.addEventListener('click', (e) => {
      if (e.target.classList.contains('diag-port')) return;
      if (e.target.classList.contains('diag-alias-delete')) return;
      if (_cardDragged) return;
      const ref = { type:'alias', id: aliasNode.id };
      if (e.shiftKey) { _selToggle(ref); _applySelectionHighlight(); }
      else { _setDiagAliasSelected(aliasNode.id); _panToAliasCard(aliasNode.id); }
    });
    wrap.addEventListener('dblclick', (e) => {
      if (APP._diagReadOnly) return;
      if (e.target.classList.contains('diag-port')) return;
      setEditorMode('editor');
      switchScreen(aliasNode.screenIdx);
    });

    // Hover × mazání
    _addAliasDeleteButton(wrap, aliasNode.id);

    wrap.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      _showAliasContextMenu(e.clientX, e.clientY, aliasNode.id);
    });

    // Drag karty
    _makeAliasDraggable(wrap, aliasNode);

    container.appendChild(wrap);
  });
}

function _addAliasPort(cardWrap, aliasNode) {
  const inner = cardWrap.querySelector('.diag-card-inner');
  if (!inner) return;
  const port = document.createElement('div');
  port.className = 'diag-port port-grey';
  port.dataset.aliasId   = aliasNode.id;
  port.dataset.screenIdx = aliasNode.screenIdx;
  port.title = `alias ${aliasNode.id} → táhni na cílovou obrazovku`;
  port.style.cssText = 'position:absolute;right:-5px;top:50%;transform:translateY(-50%);width:10px;height:10px;border-radius:50%;background:#718096;border:1px solid #fff;cursor:crosshair;z-index:10;';
  inner.style.position = 'relative';
  inner.appendChild(port);
  _makeAliasPortDraggable(port, aliasNode);
}

function _addAliasDeleteButton(cardWrap, aliasId) {
  // Umísti × přímo do action baru (headeru) aliasové karty — vždy viditelné, není daleko
  const actionBar = cardWrap.querySelector('.diag-pda-screen')?.firstElementChild;
  const container = actionBar || cardWrap;

  const btn = document.createElement('div');
  btn.className = 'diag-alias-delete';
  btn.textContent = '×';
  btn.title = 'Smazat alias';
  if (actionBar) {
    btn.style.cssText = 'position:absolute;top:2px;right:2px;width:16px;height:16px;background:#e53e3e;border-radius:50%;color:#fff;font-size:11px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:20;opacity:0;transition:opacity 0.15s;';
    cardWrap.addEventListener('mouseenter', () => { btn.style.opacity = '1'; });
    cardWrap.addEventListener('mouseleave', () => { btn.style.opacity = '0'; });
  } else {
    btn.style.cssText = 'display:none;position:absolute;top:-6px;right:-6px;width:16px;height:16px;background:#e53e3e;border-radius:50%;color:#fff;font-size:10px;font-weight:bold;cursor:pointer;border:1px solid #1a202c;align-items:center;justify-content:center;z-index:20;';
    cardWrap.addEventListener('mouseenter', () => { btn.style.display = 'flex'; });
    cardWrap.addEventListener('mouseleave', () => { btn.style.display = 'none'; });
  }
  btn.onclick = (e) => { e.stopPropagation(); _deleteAlias(aliasId); };
  container.appendChild(btn);
}

function _makeAliasDraggable(wrap, aliasNode) {
  wrap.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.target.classList.contains('diag-port')) return;
    if (e.target.classList.contains('diag-alias-delete')) return;
    if (e.button !== 0) return;
    if (!_isDragTarget(wrap, e.clientX, e.clientY)) return;
    _cardDrag = {
      aliasId:   aliasNode.id,     // alias drag — rozliší se od idx (screen drag)
      wrap,
      startX:    e.clientX,
      startY:    e.clientY,
      startPosX: aliasNode.x,
      startPosY: aliasNode.y,
    };
    _beginNodeDrag({ type:'alias', id: aliasNode.id });
    e.stopPropagation();
    e.preventDefault();
  });
}

function _makeAliasPortDraggable(portEl, aliasNode) {
  portEl.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    _portDrag = {
      fromRef:      { type: 'alias', id: aliasNode.id },
      fromButton:   null,
      startClientX: e.clientX,
      startClientY: e.clientY,
    };
    _setLogicPortDragActive(true);
    // Přidej dočasnou čáru do SVG
    const svg = document.getElementById('diagram-svg');
    let dragLine = document.getElementById('diag-drag-line');
    if (!dragLine) {
      dragLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      dragLine.id = 'diag-drag-line';
      dragLine.setAttribute('stroke', '#a0aec0');
      dragLine.setAttribute('stroke-width', '1.5');
      dragLine.setAttribute('stroke-dasharray', '6,3');
      dragLine.setAttribute('marker-end', 'url(#arr-gray)');
      svg.appendChild(dragLine);
    }
    dragLine.style.display = '';
  });
}

function _addPortsThumbnail(cardWrap, screen, screenIdx) {
  // Najdi tlačítka v button area — class diag-thumb-btn
  const btnEls = cardWrap.querySelectorAll('.diag-thumb-btn');
  btnEls.forEach(btnEl => {
    const code = btnEl.dataset?.code || btnEl.textContent?.trim() || '';
    const isRed = _portCodeIsEsc(code);
    const portClass = isRed ? 'port-red' : 'port-blue';

    const port = document.createElement('div');
    port.className = `diag-port ${portClass}`;
    port.dataset.screenIdx = screenIdx;
    port.dataset.buttonCode = code;
    port.title = `${code} → táhni na cílovou obrazovku`;

    // Port musí být relative parent
    btnEl.style.position = 'relative';
    btnEl.appendChild(port);

    _makePortDraggable(port, screenIdx, code);
  });
}

function _addAliasButtonPorts(cardWrap, aliasNode) {
  const btnEls = cardWrap.querySelectorAll('.diag-thumb-btn');
  btnEls.forEach(btnEl => {
    const code = btnEl.dataset?.code || btnEl.textContent?.trim() || '';
    const isRed = _portCodeIsEsc(code);
    const portClass = isRed ? 'port-red' : 'port-blue';

    const port = document.createElement('div');
    port.className = `diag-port ${portClass}`;
    port.dataset.aliasId    = aliasNode.id;
    port.dataset.screenIdx  = aliasNode.screenIdx;
    port.dataset.buttonCode = code;
    port.title = `${code} (alias) → táhni na cílovou obrazovku`;

    btnEl.style.position = 'relative';
    btnEl.appendChild(port);

    _makeAliasButtonPortDraggable(port, aliasNode, code);
  });
}

function _makeAliasButtonPortDraggable(portEl, aliasNode, buttonCode) {
  portEl.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    _portDrag = {
      fromRef:      { type: 'alias', id: aliasNode.id },
      fromButton:   buttonCode,
      startClientX: e.clientX,
      startClientY: e.clientY,
    };
    _setLogicPortDragActive(true);
    const svg = document.getElementById('diagram-svg');
    let dragLine = document.getElementById('diag-drag-line');
    if (!dragLine) {
      dragLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      dragLine.id = 'diag-drag-line';
      dragLine.setAttribute('stroke', '#a0aec0');
      dragLine.setAttribute('stroke-width', '1.5');
      dragLine.setAttribute('stroke-dasharray', '6,3');
      dragLine.setAttribute('marker-end', 'url(#arr-gray)');
      svg.appendChild(dragLine);
    }
    dragLine.style.display = '';
  });
}

function _isDragTarget(wrap, clientX, clientY) {
  const inner = wrap.querySelector('.diag-card-inner');
  const label = wrap.querySelector('.diag-card-label');
  const inBounds = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  };
  return inBounds(inner) || inBounds(label);
}

function _makeDiagCardDraggable(wrap, idx) {
  wrap.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.target.classList.contains('diag-port')) return;
    if (e.button !== 0) return;
    if (!_isDragTarget(wrap, e.clientX, e.clientY)) return;
    _cardDrag = {
      idx,
      wrap,
      startX:    e.clientX,
      startY:    e.clientY,
      startPosX: APP.diagram.positions[idx]?.x ?? 0,
      startPosY: APP.diagram.positions[idx]?.y ?? 0,
    };
    _beginNodeDrag({ type:'screen', id: idx });
    e.stopPropagation();
    e.preventDefault();
  });
}

function initDiagram() {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas || canvas._diagramInited) return;
  canvas._diagramInited = true;

  // Pan
  let panning = false, panStartX, panStartY, panOriginX, panOriginY;
  let _panMoved = false; // true pokud při panning došlo ke skutečnému pohybu
  // Zablokuj click na kartách po panning (capture fáze)
  canvas.addEventListener('click', (e) => {
    if (_panMoved) { _panMoved = false; e.stopPropagation(); }
    if (_marqueeJustEnded) { _marqueeJustEnded = false; e.stopPropagation(); }
  }, true);
  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('.diag-logic-node')) return;
    if (e.target.closest('.diag-port')) return;
    if (e.target.closest('.diag-card-label')) return;
    if (e.target.closest('.diag-card-wrap')) {
      // Zablokuj pan jen pokud je kurzor ve vizuálních hranicích karty.
      // .diag-card-inner má scale(0.5) ale layout box je plné (~580px) — neviditelná
      // spodní polovina by jinak blokovala pan i když tam karta vizuálně není.
      const pt = _clientToCanvasPoint(e.clientX, e.clientY);
      if (pt) {
        if (_screenCardAtPoint(pt.x, pt.y) !== null) return;
        if (_aliasCardAtPoint(pt.x, pt.y) !== null) return;
      }
      // Klik mimo vizuální plochu karty (neviditelný DOM overflow) → pan
    }
    if (e.ctrlKey || e.metaKey) { _marqueeStart(e); e.stopPropagation(); e.preventDefault(); return; }
    panning = true;
    _panMoved = false;
    panStartX  = e.clientX;
    panStartY  = e.clientY;
    panOriginX = _diagPan.x;
    panOriginY = _diagPan.y;
    canvas.style.cursor = 'grabbing';
  });
  document.addEventListener('mousemove', (e) => {
    if (!panning) return;
    if (Math.abs(e.clientX - panStartX) > 2 || Math.abs(e.clientY - panStartY) > 2) _panMoved = true;
    _diagPan.x = panOriginX + (e.clientX - panStartX);
    _diagPan.y = panOriginY + (e.clientY - panStartY);
    _applyDiagramTransform();
    _renderDiagramEdges();
    if (_armedConnect) _redrawConnectionLine(_armedConnect.lastX, _armedConnect.lastY);
  });
  document.addEventListener('mouseup', () => {
    if (panning) { panning = false; canvas.style.cursor = 'default'; }
  });

  // Zoom
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    const newZoom = Math.min(DIAG_ZOOM_MAX, Math.max(DIAG_ZOOM_MIN, _diagZoom * factor));
    // Zoom centrovaný na kurzor
    _diagPan.x = mouseX - (mouseX - _diagPan.x) * (newZoom / _diagZoom);
    _diagPan.y = mouseY - (mouseY - _diagPan.y) * (newZoom / _diagZoom);
    _diagZoom  = newZoom;
    _applyDiagramTransform();
    _renderDiagramEdges();
    if (_armedConnect) _redrawConnectionLine(_armedConnect.lastX, _armedConnect.lastY);
  }, { passive: false });

  // Card drag — centralizovaný listener (mimo _makeDiagCardDraggable aby se nenásobil)
  document.addEventListener('mousemove', (e) => {
    if (!_cardDrag) return;
    const dx = (e.clientX - _cardDrag.startX) / _diagZoom;
    const dy = (e.clientY - _cardDrag.startY) / _diagZoom;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) _cardDragged = true;
    if (_cardDrag.aliasId !== undefined) {
      // Alias drag
      const node = (APP.diagram.aliasNodes || []).find(a => a.id === _cardDrag.aliasId);
      if (node) {
        node.x = _cardDrag.startPosX + dx;
        node.y = _cardDrag.startPosY + dy;
        _cardDrag.wrap.style.left = node.x + 'px';
        _cardDrag.wrap.style.top  = node.y + 'px';
      }
    } else {
      // Screen drag (původní kód)
      APP.diagram.positions[_cardDrag.idx] = { x: _cardDrag.startPosX + dx, y: _cardDrag.startPosY + dy };
      _cardDrag.wrap.style.left = APP.diagram.positions[_cardDrag.idx].x + 'px';
      _cardDrag.wrap.style.top  = APP.diagram.positions[_cardDrag.idx].y + 'px';
    }
    _applyGroupExtraDelta(dx, dy);
    _renderDiagramEdges();
  });
  document.addEventListener('mouseup', () => {
    if (_cardDrag && _cardDragged) { pushDiagUndo(); _scheduleAutosave(); }
    _cardDrag = null;
    _groupDragExtra = null;
    setTimeout(() => { _cardDragged = false; }, 0);
  });
  // Logic node drag — centralizovaný listener
  document.addEventListener('mousemove', (e) => {
    if (_logicDrag) {
      const dx = (e.clientX - _logicDrag.startX) / _diagZoom;
      const dy = (e.clientY - _logicDrag.startY) / _diagZoom;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) _logicDragged = true;
      const node = (APP.diagram.logicNodes || []).find(n => n.id === _logicDrag.nodeId);
      if (node) {
        node.x = _logicDrag.startNodeX + dx;
        node.y = _logicDrag.startNodeY + dy;
        _logicDrag.el.style.left = node.x + 'px';
        _logicDrag.el.style.top  = node.y + 'px';
        _applyGroupExtraDelta(dx, dy);
        _renderDiagramEdges();
      }
    }
    if (_logicEdgeDrag) {
      _updateLogicPortDropHover(e.clientX, e.clientY);
      _redrawConnectionLine(e.clientX, e.clientY);
      _edgeAutoPanUpdate(e.clientX, e.clientY);
    }
  });
  document.addEventListener('mouseup', (e) => {
    if (_logicDrag && _logicDragged) { pushDiagUndo(); _scheduleAutosave(); }
    _logicDrag = null;
    _groupDragExtra = null;
    setTimeout(() => { _logicDragged = false; }, 0);
    if (_logicEdgeDrag) {
      const drag = _logicEdgeDrag;
      _logicEdgeDrag = null;
      _edgeAutoPanStop();
      _setLogicPortDragActive(false);
      _onLogicEdgeDragEnd(e, drag.nodeId, drag.fromSide, drag.startClientX, drag.startClientY);
    }
  });

  // Port drag listeners — přidáme v Task 9
  document.addEventListener('mousemove', _onPortDragMove);
  document.addEventListener('mouseup',   _onPortDragEnd);

  // Armed režim: čára sleduje kurzor bez držené myši
  document.addEventListener('mousemove', (e) => {
    if (!_armedConnect) return;
    if (document.getElementById('diagram-area').style.display === 'none') return;
    _armedConnect.lastX = e.clientX;
    _armedConnect.lastY = e.clientY;
    _redrawConnectionLine(e.clientX, e.clientY);
  });
  // Armed režim: čistý klik = dokončení/zrušení; tah (pan/zoom) armed nezruší.
  // CAPTURE fáze: karty (_makeDiagCardDraggable) i porty volají na mousedown stopPropagation,
  // takže bubble listener by downX nezaznamenal při kliku na cílovou kartu. Capture běží první.
  document.addEventListener('mousedown', (e) => {
    if (!_armedConnect || e.button !== 0) return;
    if (document.getElementById('diagram-area').style.display === 'none') return;
    if (e.target.closest('.diag-port') || e.target.closest('.diag-logic-port')) return; // re-anchor řeší port mousedown
    _armedConnect.downX = e.clientX; _armedConnect.downY = e.clientY;
  }, true);
  document.addEventListener('mouseup', (e) => {
    if (!_armedConnect || e.button !== 0 || _armedConnect.downX == null) return;
    if (document.getElementById('diagram-area').style.display === 'none') return;
    const moved = Math.abs(e.clientX - _armedConnect.downX) > 3 || Math.abs(e.clientY - _armedConnect.downY) > 3;
    _armedConnect.downX = _armedConnect.downY = null;
    if (moved) return; // byl to pan → zůstaň v armed
    let toRef = _resolveDropTarget(e.clientX, e.clientY);
    if (toRef && toRef.type === 'logic' && _armedConnect.fromRef.type === 'logic' && toRef.id === _armedConnect.fromRef.id) toRef = null;
    if (toRef) _completeArmedConnect(toRef);
    else _cancelArmedConnect();
  });

  const hintList = document.getElementById('diag-connect-hint-list');
  if (hintList) hintList.addEventListener('click', () => { if (_armedConnect) _openConnectPicker(); });

  _initDiagramSelection(canvas);
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('diagram-area').style.display === 'none') return; // jen v režimu Diagram
    if (APP._diagReadOnly) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && _selSize() > 0) {
      e.preventDefault();
      _deleteSelection();
    }
    const arrows = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
    if (arrows[e.key] && _selSize() > 0) {
      e.preventDefault();
      const step = e.shiftKey ? DIAG_NUDGE_STEP_COARSE : DIAG_NUDGE_STEP;
      _nudgeSelection(arrows[e.key][0] * step, arrows[e.key][1] * step);
    }
    if (e.key === 'Escape' && _armedConnect && !document.querySelector('.modal-overlay.open')) {
      e.preventDefault(); _cancelArmedConnect(); return;
    }
    if ((e.key === 'l' || e.key === 'L') && _armedConnect && !document.querySelector('.modal-overlay.open')) {
      e.preventDefault(); _openConnectPicker(); return;
    }
    if (e.key === 'Escape' && _selSize() > 0 && !document.querySelector('.modal-overlay.open')) {
      _selClear();
      renderDiagram();
    }
  });
}

function diagramZoom(factor) {
  _diagZoom = Math.min(DIAG_ZOOM_MAX, Math.max(DIAG_ZOOM_MIN, _diagZoom * factor));
  _applyDiagramTransform();
  _renderDiagramEdges();
}

function diagramFit() {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  // Bounding box z VIZUÁLNÍCH rozměrů každé karty — landscape karta je jinak velká než portrait
  const boxes = [
    ...APP.screens.flatMap((_, idx) =>
      APP.diagram.positions[idx] ? [_cardBoxForRef({ type: 'screen', id: idx })] : []),
    ...(APP.diagram.aliasNodes || []).map(a => _cardBoxForRef({ type: 'alias', id: a.id })),
  ];
  if (boxes.length === 0) return;
  const minX = Math.min(...boxes.map(b => b.x));
  const minY = Math.min(...boxes.map(b => b.y));
  const maxX = Math.max(...boxes.map(b => b.x + b.w));
  const maxY = Math.max(...boxes.map(b => b.y + b.h));
  const bbW  = maxX - minX;
  const bbH  = maxY - minY;
  const canvasW = canvas.offsetWidth;
  const canvasH = canvas.offsetHeight;
  _diagZoom = Math.min(canvasW / (bbW + 80), canvasH / (bbH + 80), DIAG_ZOOM_MAX);
  _diagPan.x = (canvasW - bbW * _diagZoom) / 2 - minX * _diagZoom;
  _diagPan.y = (canvasH - bbH * _diagZoom) / 2 - minY * _diagZoom;
  _applyDiagramTransform();
  _renderDiagramEdges();
}

function setEdgeRouting(mode) {
  APP.diagram.edgeRouting = (mode === 'orthogonal') ? 'orthogonal' : 'curved';
  _syncEdgeRoutingControl();
  _renderDiagramEdges();
  _scheduleAutosave();
}
function _syncEdgeRoutingControl() {
  const ortho = APP.diagram.edgeRouting === 'orthogonal';
  const c = document.getElementById('diag-routing-curved');
  const o = document.getElementById('diag-routing-ortho');
  if (c) { c.classList.toggle('active', !ortho); c.classList.toggle('inactive', ortho); }
  if (o) { o.classList.toggle('active', ortho);  o.classList.toggle('inactive', !ortho); }
}

// ── Resize handle pro levý panel diagramu ──────────────────────────────────
(function() {
  const MIN_W = 54, MAX_W = 400;
  let _dragging = false, _startX = 0, _startW = 0;

  function _applyPanelWidth(w) {
    w = Math.min(MAX_W, Math.max(MIN_W, w));
    const panel   = document.getElementById('diagram-screen-panel');
    const resizer = document.getElementById('diagram-panel-resizer');
    const canvas  = document.getElementById('diagram-canvas');
    if (!panel || !resizer || !canvas) return;
    panel.style.width  = w + 'px';
    resizer.style.left = w + 'px';
    canvas.style.left  = w + 'px';
  }

  document.addEventListener('DOMContentLoaded', function() {
    const resizer = document.getElementById('diagram-panel-resizer');
    if (!resizer) return;

    resizer.addEventListener('mousedown', function(e) {
      e.preventDefault();
      _dragging = true;
      _startX = e.clientX;
      const panel = document.getElementById('diagram-screen-panel');
      _startW = panel ? panel.offsetWidth : MIN_W;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
    });

    document.addEventListener('mousemove', function(e) {
      if (!_dragging) return;
      _applyPanelWidth(_startW + (e.clientX - _startX));
    });

    document.addEventListener('mouseup', function() {
      if (!_dragging) return;
      _dragging = false;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    });
  });
})();
// ───────────────────────────────────────────────────────────────────────────

// Evaluate cubic bezier at parameter t: B(t) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
function _bezierPoint(t, p0x, p0y, cp1x, cp1y, cp2x, cp2y, p3x, p3y) {
  const u = 1 - t;
  const uu = u * u, uuu = uu * u;
  const tt = t * t, ttt = tt * t;
  return {
    x: uuu * p0x + 3 * uu * t * cp1x + 3 * u * tt * cp2x + ttt * p3x,
    y: uuu * p0y + 3 * uu * t * cp1y + 3 * u * tt * cp2y + ttt * p3y
  };
}

// Postaví hladkou cestu (SVG path "d") procházející VŠEMI body pomocí
// clamped Catmull-Rom spline převedeného na kubické Béziery (tension 1/6).
// points: pole {x,y} (≥1). Endpointové tangenty míří k sousednímu bodu
// (clamp duplikací krajního bodu) → linka opouští zdroj směrem k 1. waypointu
// a vstupuje do cíle od posledního waypointu.
function _catmullRomPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  const pt = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = pt(i - 1), p1 = pt(i), p2 = pt(i + 1), p3 = pt(i + 2);
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

function _orthoDir(side) {
  if (side === 'e') return { x: 1, y: 0 };
  if (side === 'w') return { x: -1, y: 0 };
  if (side === 's') return { x: 0, y: 1 };
  return { x: 0, y: -1 }; // 'n'
}
function _orthoIsHoriz(side) { return side === 'e' || side === 'w'; }

// Vrátí pole SVG-space bodů pravoúhlé trasy z portu zdroje do portu cíle.
function _orthogonalRoute(from, to, exitSide, entrySide, waypointsSvg) {
  const STUB = Math.max(18 * _diagZoom, 10);
  const ed = _orthoDir(exitSide), nd = _orthoDir(entrySide);
  const exitPt  = { x: from.x + ed.x * STUB, y: from.y + ed.y * STUB };
  const entryPt = { x: to.x   + nd.x * STUB, y: to.y   + nd.y * STUB };
  const wps = Array.isArray(waypointsSvg) ? waypointsSvg : [];
  const inner = [];

  if (wps.length === 0) {
    if (_orthoIsHoriz(exitSide) && _orthoIsHoriz(entrySide)) {
      const mx = (exitPt.x + entryPt.x) / 2;
      inner.push({ x: mx, y: exitPt.y }, { x: mx, y: entryPt.y });
    } else if (!_orthoIsHoriz(exitSide) && !_orthoIsHoriz(entrySide)) {
      const my = (exitPt.y + entryPt.y) / 2;
      inner.push({ x: exitPt.x, y: my }, { x: entryPt.x, y: my });
    } else {
      inner.push(_orthoIsHoriz(exitSide) ? { x: entryPt.x, y: exitPt.y } : { x: exitPt.x, y: entryPt.y });
    }
  } else {
    // se zlomy: každý zlom = čistý roh; elbow se otáčí KOLMO na příchozí osu (žádné výběžky/překryvy)
    const chain = [exitPt, ...wps, entryPt];
    let lastAxis = _orthoIsHoriz(exitSide) ? 'h' : 'v';   // osa stubu from→exitPt
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1], b = chain[i];
      if (i > 1) inner.push(a);   // waypoint (exitPt pro i=1 přidává raw níže)
      const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
      if (dx < 0.5 || dy < 0.5) {
        if (dx >= 0.5) lastAxis = 'h'; else if (dy >= 0.5) lastAxis = 'v';
      } else if (lastAxis === 'h') {
        inner.push({ x: a.x, y: b.y });   // svisle, pak vodorovně → k b přijíždí vodorovně
        lastAxis = 'h';
      } else {
        inner.push({ x: b.x, y: a.y });   // vodorovně, pak svisle → k b přijíždí svisle
        lastAxis = 'v';
      }
    }
  }

  const raw = [from, exitPt, ...inner, entryPt, to];
  const out = [];
  for (const p of raw) {
    const last = out[out.length - 1];
    if (!last || Math.abs(last.x - p.x) > 0.5 || Math.abs(last.y - p.y) > 0.5) out.push(p);
  }
  return out;
}

function _orthogonalPathD(points) {
  if (!points.length) return '';
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length; i++) d += ` L${points[i].x},${points[i].y}`;
  return d;
}

// Vzdálenost bodu (px,py) od úsečky (ax,ay)-(bx,by).
function _pointSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// Index segmentu trasy points[] (= [zdroj, ...waypoints, cíl]) nejbližšího bodu
// (px,py). Vrací k v 0..points.length-2. Nový waypoint vložený "do segmentu k"
// patří do edge.waypoints na index k.
function _nearestSegmentIndex(points, px, py) {
  let best = 0, bestD = Infinity;
  for (let k = 0; k < points.length - 1; k++) {
    const d = _pointSegDist(px, py, points[k].x, points[k].y, points[k+1].x, points[k+1].y);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}

const DIAG_WP_DRAG_THRESHOLD = 4; // px — pod práh = klik, ne tvorba zlomu

function _clientToCanvas(clientX, clientY) {
  const canvas = document.getElementById('diagram-canvas');
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - _diagPan.x) / _diagZoom,
    y: (clientY - rect.top  - _diagPan.y) / _diagZoom,
  };
}

function _onWaypointDragMove(e) {
  if (!_waypointDrag) return;
  const ddx = e.clientX - _waypointDrag.startClientX;
  const ddy = e.clientY - _waypointDrag.startClientY;
  const dist = Math.hypot(ddx, ddy);
  if (dist > _waypointDrag.maxDist) _waypointDrag.maxDist = dist;

  const edge = APP.diagram.edges[_waypointDrag.edgeIdx];
  if (!edge) return;
  const c = _clientToCanvas(e.clientX, e.clientY);

  // Lazy vytvoření zlomu po překročení prahu
  if (!_waypointDrag.created && _waypointDrag.wpIdx === null) {
    if (dist < DIAG_WP_DRAG_THRESHOLD) return;
    if (!Array.isArray(edge.waypoints)) edge.waypoints = [];
    const insertAt = _nearestSegmentIndex(_waypointDrag.routePts, c.x, c.y);
    edge.waypoints.splice(insertAt, 0, { x: c.x, y: c.y });
    _waypointDrag.wpIdx = insertAt;
    _waypointDrag.created = true;
  }
  if (_waypointDrag.wpIdx === null) return;
  edge.waypoints[_waypointDrag.wpIdx] = { x: c.x, y: c.y };
  _renderDiagramEdges();
}

function _onWaypointDragEnd(e) {
  if (!_waypointDrag) return;
  const drag = _waypointDrag;
  if (drag.handleEl) drag.handleEl.classList.remove('dragging');
  _waypointDrag = null;
  if (drag.created || drag.wpIdx !== null) {
    pushDiagUndo();
    _scheduleAutosave();
    renderDiagram();
  } else if (drag.maxDist < DIAG_WP_DRAG_THRESHOLD) {
    // Čistý klik na linku → původní chování: editace hrany
    _openEdgeEditModal(drag.edgeIdx);
  }
}

document.addEventListener('mousemove', _onWaypointDragMove);
document.addEventListener('mouseup',   _onWaypointDragEnd);

// Check if two rectangles overlap (with padding)
function _rectsOverlap(a, b, pad) {
  return !(a.x + a.w + pad < b.x || b.x + b.w + pad < a.x ||
           a.y + a.h + pad < b.y || b.y + b.h + pad < a.y);
}

function _renderDiagramEdges() {
  const svg = document.getElementById('diagram-svg');
  if (!svg) return;
  // Odstraň staré edges (zachovej markers a drag line)
  svg.querySelectorAll('.diag-edge').forEach(el => el.remove());
  svg.querySelectorAll('defs [id^="arr-custom-"]').forEach(el => el.remove());

  // --- Pass 1a: vyřeš zdrojové souřadnice a refy (cíl se dopočítá až v 1c) ---
  const edgeInfos = [];
  const pre = [];

  (APP.diagram.edges || []).forEach((edge, edgeIdx) => {
    const fromRef  = edge.from  ?? { type: 'screen', id: edge.fromScreen };
    const toRef    = edge.to    ?? (edge.toScreen != null ? { type: 'screen', id: edge.toScreen } : null);
    const portCode = (fromRef.type === 'logic') ? null : (edge.fromPort ?? edge.fromButton ?? null);

    if (!toRef) return;
    if (portCode && _diagEdgeHiddenPorts.has(portCode)) return;
    if (_diagHideLogicEdges && fromRef.type === 'logic') return;

    // Zdrojové souřadnice (canvas-space)
    let fromX, fromY, srcExitSide = null;
    if (fromRef.type === 'screen') {
      const coords = _getPortCanvasCoords(fromRef.id, portCode);
      fromX = coords.fromX; fromY = coords.fromY;
    } else if (fromRef.type === 'alias') {
      const coords = _getAliasPortCanvasCoords(fromRef.id, portCode);
      fromX = coords.fromX; fromY = coords.fromY;
    } else {
      // Logický uzel jako zdroj. edge.fromPort explicitně → ten port; jinak auto dle středu cíle.
      const sourceCenter = _getLogicNodeCenter(fromRef.id);
      let fromSide = edge.fromPort;
      if (fromSide !== 'n' && fromSide !== 's' && fromSide !== 'e' && fromSide !== 'w') {
        let targetCx, targetCy;
        const tbox = _cardBoxForRef(toRef);
        if (tbox) {
          targetCx = tbox.x + tbox.w / 2; targetCy = tbox.y + tbox.h / 2;
        } else {
          const tc = _getLogicNodeCenter(toRef.id);
          targetCx = tc.x; targetCy = tc.y;
        }
        // Se zlomy míří výstup k PRVNÍMU waypointu, ne k cíli.
        const _fw = edge.waypoints;
        const refX = (_fw && _fw.length) ? _fw[0].x : targetCx;
        const refY = (_fw && _fw.length) ? _fw[0].y : targetCy;
        fromSide = _autoLogicPortSide(refX, refY, sourceCenter.x, sourceCenter.y);
      }
      const fp = _getLogicNodePortCoords(fromRef.id, fromSide);
      fromX = fp.x; fromY = fp.y;
      srcExitSide = fromSide;
    }

    pre.push({ edgeIdx, edge, fromRef, toRef, portCode, fromX, fromY, exitSide: srcExitSide, entrySide: null, entryIdx: 0, entrySize: 1 });
  });

  // --- Pass 1b: seskup příchozí šipky do screen/alias karet podle strany a rozprostři je ---
  const entryGroups = new Map();
  pre.forEach(p => {
    const tbox = _cardBoxForRef(p.toRef);
    if (!tbox) return;
    const targetCx = tbox.x + tbox.w / 2;
    const _wps = p.edge.waypoints;
    const _entryRefX = (_wps && _wps.length) ? _wps[_wps.length - 1].x : p.fromX;
    p.entrySide = _screenEntrySide(_entryRefX, targetCx, p.edge.toPort);
    const key = `${p.toRef.type}:${p.toRef.id}:${p.entrySide}`;
    if (!entryGroups.has(key)) entryGroups.set(key, []);
    entryGroups.get(key).push(p);
  });
  entryGroups.forEach(group => {
    group.sort((a, b) => a.fromY - b.fromY);   // shora dolů dle Y zdroje → minimum křížení
    group.forEach((p, i) => { p.entryIdx = i; p.entrySize = group.length; });
  });

  // --- Pass 1c: dopočítej cíl, křivku, barvy a labely ---
  pre.forEach(p => {
    const { edgeIdx, edge, fromRef, toRef, portCode, fromX, fromY } = p;

    let toX, toY;
    let toEntrySide = 'w';
    const toBox = _cardBoxForRef(toRef);
    if (toBox) {
      toEntrySide = p.entrySide;
      toX = (toEntrySide === 'e') ? toBox.x + toBox.w : toBox.x;
      toY = _distributeEntryY(toBox.y, toBox.h, p.entryIdx, p.entrySize);
    } else {
      // Logický uzel jako cíl. Se zlomy vstup přichází od POSLEDNÍHO waypointu, ne od zdroje.
      const c = _getLogicNodeCenter(toRef.id);
      const _lw = edge.waypoints;
      const inRefX = (_lw && _lw.length) ? _lw[_lw.length - 1].x : fromX;
      const inRefY = (_lw && _lw.length) ? _lw[_lw.length - 1].y : fromY;
      toEntrySide = edge.toPort || _autoLogicPortSide(inRefX, inRefY, c.x, c.y);
      const tp = _getLogicNodePortCoords(toRef.id, toEntrySide);
      toX = tp.x; toY = tp.y;
    }

    // Převod do SVG viewport souřadnic
    const svgFromX = fromX * _diagZoom + _diagPan.x;
    const svgFromY = fromY * _diagZoom + _diagPan.y;
    const svgToX   = toX   * _diagZoom + _diagPan.x;
    const svgToY   = toY   * _diagZoom + _diagPan.y;

    // Barva: navázaný uzel (colorRef) > edge.color > auto (červená pro Esc, jinak modrá).
    const explicitColor = _edgeExplicitColor(edge);
    const color  = explicitColor || _edgeAutoColor(edge);
    let marker;
    if (explicitColor) {
      const markerId = `arr-custom-${edgeIdx}`;
      const defs = svg.querySelector('defs') || svg.insertBefore(
        document.createElementNS('http://www.w3.org/2000/svg', 'defs'), svg.firstChild
      );
      const mk = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      mk.setAttribute('id', markerId);
      mk.setAttribute('markerWidth', '8');
      mk.setAttribute('markerHeight', '6');
      mk.setAttribute('refX', '8');
      mk.setAttribute('refY', '3');
      mk.setAttribute('orient', 'auto');
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', '0 0, 8 3, 0 6');
      poly.setAttribute('fill', explicitColor);
      mk.appendChild(poly);
      defs.appendChild(mk);
      marker = `url(#${markerId})`;
    } else {
      marker = _edgeSourceIsEsc(edge) ? 'url(#arr-red)' : 'url(#arr-blue)';
    }

    // Strana výstupu zdroje pro ortho routing (screen/alias dle X cíle; logic z Pass 1a)
    const exitSide = (p.exitSide != null) ? p.exitSide : _screenExitSide(svgFromX, svgToX);

    // Bezier offset v SVG viewport space
    const offset = Math.max(80 * _diagZoom, 20);
    // cp1: výstupní strana zdroje — screen/alias se přizpůsobí, logic zůstává východ (beze změny).
    let cp1x;
    if (fromRef.type === 'logic') {
      cp1x = svgFromX + offset;
    } else {
      cp1x = (_screenExitSide(svgFromX, svgToX) === 'e') ? svgFromX + offset : svgFromX - offset;
    }
    const cp1y = svgFromY;
    // cp2: tangenta dle vstupní strany cíle (umí e/n/s/w).
    let cp2x, cp2y;
    switch (toEntrySide) {
      case 'e': cp2x = svgToX + offset; cp2y = svgToY;          break;
      case 'n': cp2x = svgToX;          cp2y = svgToY - offset; break;
      case 's': cp2x = svgToX;          cp2y = svgToY + offset; break;
      case 'w':
      default:  cp2x = svgToX - offset; cp2y = svgToY;          break;
    }

    // Label tlačítka
    const _btnText = (() => {
      if (fromRef.type !== 'screen' || portCode == null) return portCode;
      const scr = APP.screens[fromRef.id];
      if (!scr) return portCode;
      const found = [...(scr.uiItems || []), ...(scr.menu?.menuItems || [])]
        .find(i => i.code === portCode);
      return (found && found.text && found.text.trim()) ? found.text.trim() : portCode;
    })();
    const autoLabel = (edge.label != null) ? edge.label : _btnText;
    const _ruleTxt = (edge.simRule && edge.simRule.op && typeof simRuleSummary === 'function') ? '🧪 ' + simRuleSummary(edge.simRule) : null;
    const hasCondition = (edge.condition && edge.condition.trim().length > 0) || !!_ruleTxt;
    const condText = hasCondition ? [edge.condition && edge.condition.trim(), _ruleTxt].filter(Boolean).join(' · ') : null;

    // Waypointy: canvas-space trasa (pro hit-test) + svg-space (pro render)
    const _wpList = Array.isArray(edge.waypoints) ? edge.waypoints : [];
    const routeCanvasPts = [{ x: fromX, y: fromY }, ..._wpList, { x: toX, y: toY }];
    const waypointsSvg = _wpList.map(w => ({
      x: w.x * _diagZoom + _diagPan.x,
      y: w.y * _diagZoom + _diagPan.y,
    }));
    // Kotva labelu: u hran se zlomy = střed prostřední úsečky polyčáry
    let labelAnchor = null;
    if (waypointsSvg.length || APP.diagram.edgeRouting === 'orthogonal') {
      const poly = [{ x: svgFromX, y: svgFromY }, ...waypointsSvg, { x: svgToX, y: svgToY }];
      const mid = Math.floor((poly.length - 1) / 2);
      labelAnchor = { x: (poly[mid].x + poly[mid+1].x) / 2, y: (poly[mid].y + poly[mid+1].y) / 2 };
    }

    edgeInfos.push({
      edgeIdx, edge, fromRef, toRef, portCode, exitSide, toEntrySide,
      svgFromX, svgFromY, svgToX, svgToY,
      cp1x, cp1y, cp2x, cp2y,
      color, marker,
      autoLabel, condText,
      waypointsSvg, routeCanvasPts, labelAnchor,
      t: 0.5
    });
  });

  // --- Pass 2: collision avoidance for labels ---
  const z = _diagZoom;
  const labelFontPx = 9 * z;
  const labelCharW  = 6.5 * z;
  const labelPadX   = 6 * z;
  const labelH      = 14 * z;
  const condCharW   = 5.2 * z;
  const condPadX    = 8 * z;
  const condH       = 13 * z;
  const condGap     = 4 * z;
  const MAX_COND    = 32;
  const LABEL_PAD   = 4 * z; // collision padding between labels

  // Compute bounding box for each edge's label group at given t
  function _labelBBox(info, t) {
    if (!info.autoLabel && !info.condText) return null;
    const pt = info.labelAnchor || _bezierPoint(t, info.svgFromX, info.svgFromY, info.cp1x, info.cp1y, info.cp2x, info.cp2y, info.svgToX, info.svgToY);
    let totalW = 0, totalH = 0;
    if (info.autoLabel) {
      const lw = info.autoLabel.length * labelCharW + labelPadX;
      totalW = Math.max(totalW, lw);
      totalH += labelH;
    }
    if (info.condText) {
      const condDisplay = info.condText.length > MAX_COND ? info.condText.slice(0, MAX_COND) + '…' : info.condText;
      const cw = condDisplay.length * condCharW + condPadX;
      totalW = Math.max(totalW, cw);
      totalH += condH + (info.autoLabel ? condGap : 0);
    }
    return {
      x: pt.x - totalW / 2,
      y: pt.y - totalH / 2,
      w: totalW,
      h: totalH
    };
  }

  // Greedy collision resolution: shift overlapping labels along curve
  const tValues = [0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85];
  const placedBoxes = [];

  for (const info of edgeInfos) {
    const initBox = _labelBBox(info, 0.5);
    if (!initBox) { placedBoxes.push(null); continue; }

    let bestT = 0.5;
    let bestBox = initBox;
    let hasCollision = placedBoxes.some(b => b && _rectsOverlap(initBox, b, LABEL_PAD));

    if (hasCollision) {
      for (const candidateT of tValues) {
        if (candidateT === 0.5) continue;
        const box = _labelBBox(info, candidateT);
        if (!placedBoxes.some(b => b && _rectsOverlap(box, b, LABEL_PAD))) {
          bestT = candidateT;
          bestBox = box;
          hasCollision = false;
          break;
        }
      }
      // If still colliding after all candidates, use perpendicular offset
      if (hasCollision) {
        bestT = 0.5;
        bestBox = initBox;
        // Try vertical offsets at t=0.5
        const offsets = [-(30 * z), (30 * z), -(60 * z), (60 * z)];
        for (const dy of offsets) {
          const shifted = { ...initBox, y: initBox.y + dy };
          if (!placedBoxes.some(b => b && _rectsOverlap(shifted, b, LABEL_PAD))) {
            bestBox = shifted;
            info._verticalOffset = dy;
            break;
          }
        }
      }
    }

    info.t = bestT;
    placedBoxes.push(bestBox);
  }

  // --- Pass 3: render edges with resolved label positions ---
  for (const info of edgeInfos) {
    const { edgeIdx, svgFromX, svgFromY, svgToX, svgToY, cp1x, cp1y, cp2x, cp2y,
            color, marker, autoLabel, condText, waypointsSvg } = info;

    let d;
    if (APP.diagram.edgeRouting === 'orthogonal') {
      d = _orthogonalPathD(_orthogonalRoute(
        { x: svgFromX, y: svgFromY }, { x: svgToX, y: svgToY },
        info.exitSide, info.toEntrySide, waypointsSvg));
    } else if (waypointsSvg && waypointsSvg.length) {
      d = _catmullRomPath([{ x: svgFromX, y: svgFromY }, ...waypointsSvg, { x: svgToX, y: svgToY }]);
    } else {
      d = `M${svgFromX},${svgFromY} C${cp1x},${cp1y} ${cp2x},${cp2y} ${svgToX},${svgToY}`;
    }

    // Group pro edge (visible path + invisible hitbox)
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.classList.add('diag-edge');
    g.dataset.edgeIdx = edgeIdx;
    g.__routePts = info.routeCanvasPts;   // canvas-space [zdroj, ...wp, cíl] pro hit-test

    // Visible path
    const pathVis = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathVis.setAttribute('d', d);
    pathVis.setAttribute('stroke', color);
    pathVis.setAttribute('stroke-width', '2');
    pathVis.setAttribute('fill', 'none');
    pathVis.setAttribute('marker-end', marker);
    pathVis.style.pointerEvents = 'none';
    g.appendChild(pathVis);

    // Invisible hitbox (wider, for click detection)
    const pathHit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathHit.setAttribute('d', d);
    pathHit.setAttribute('stroke', 'transparent');
    pathHit.setAttribute('stroke-width', '10');
    pathHit.setAttribute('fill', 'none');
    pathHit.style.pointerEvents = 'stroke';
    g.appendChild(pathHit);

    // Label + podmínka — positioned on curve at resolved t
    if (autoLabel || condText) {
      const pt = info.labelAnchor || _bezierPoint(info.t, svgFromX, svgFromY, cp1x, cp1y, cp2x, cp2y, svgToX, svgToY);
      let midX = pt.x;
      let midY = pt.y + (info._verticalOffset || 0);

      if (autoLabel) {
        // Shift up if condition text follows
        const adjustY = midY - (condText ? 13 : 8) * z;

        const lW = autoLabel.length * labelCharW + labelPadX;
        const lRx = 3 * z;
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', midX - lW / 2);
        rect.setAttribute('y', adjustY - labelH * 0.65);
        rect.setAttribute('width',  lW);
        rect.setAttribute('height', labelH);
        rect.setAttribute('rx', lRx);
        rect.setAttribute('fill', color);
        rect.classList.add('diag-edge-label-bg');
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', midX);
        text.setAttribute('y', adjustY + labelH * 0.1);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('font-size', labelFontPx);
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', 'white');
        text.classList.add('diag-edge-label');
        text.textContent = autoLabel;
        g.appendChild(rect);
        g.appendChild(text);

        // Podmínka badge (druhý řádek)
        if (condText) {
          const condDisplay = condText.length > MAX_COND ? condText.slice(0, MAX_COND) + '…' : condText;
          const condFontPx = 8 * z;
          const cRx = 3 * z;
          const cW = condDisplay.length * condCharW + condPadX;
          const condY = adjustY + labelH * 0.5 + condGap + condH * 0.5;
          const condRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          condRect.setAttribute('x', midX - cW / 2);
          condRect.setAttribute('y', condY - condH * 0.65);
          condRect.setAttribute('width',  cW);
          condRect.setAttribute('height', condH);
          condRect.setAttribute('rx', cRx);
          condRect.setAttribute('fill', '#374151');
          condRect.classList.add('diag-edge-condition-bg');
          const condTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          condTxt.setAttribute('x', midX);
          condTxt.setAttribute('y', condY + condH * 0.1);
          condTxt.setAttribute('text-anchor', 'middle');
          condTxt.setAttribute('dominant-baseline', 'middle');
          condTxt.setAttribute('font-size', condFontPx);
          condTxt.setAttribute('font-style', 'italic');
          condTxt.setAttribute('fill', '#f9fafb');
          condTxt.classList.add('diag-edge-condition');
          condTxt.textContent = condDisplay;
          g.appendChild(condRect);
          g.appendChild(condTxt);
        }
      } else if (condText) {
        // No label but condition exists — render condition badge
        const condDisplay = condText.length > MAX_COND ? condText.slice(0, MAX_COND) + '…' : condText;
        const condFontPx = 8 * z;
        const cRx = 3 * z;
        const cW = condDisplay.length * condCharW + condPadX;
        const condRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        condRect.setAttribute('x', midX - cW / 2);
        condRect.setAttribute('y', midY - condH * 0.65);
        condRect.setAttribute('width',  cW);
        condRect.setAttribute('height', condH);
        condRect.setAttribute('rx', cRx);
        condRect.setAttribute('fill', '#374151');
        condRect.classList.add('diag-edge-condition-bg');
        const condTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        condTxt.setAttribute('x', midX);
        condTxt.setAttribute('y', midY + condH * 0.1);
        condTxt.setAttribute('text-anchor', 'middle');
        condTxt.setAttribute('dominant-baseline', 'middle');
        condTxt.setAttribute('font-size', condFontPx);
        condTxt.setAttribute('font-style', 'italic');
        condTxt.setAttribute('fill', '#f9fafb');
        condTxt.classList.add('diag-edge-condition');
        condTxt.textContent = condDisplay;
        g.appendChild(condRect);
        g.appendChild(condTxt);
      }
    }

    // mousedown na lince: malý pohyb = klik (editace), tažení = nový zlom.
    g.style.cursor = 'pointer';
    g.addEventListener('mousedown', (e) => {
      if (APP._diagReadOnly) return;
      if (e.button !== 0) return;
      // Úchyt zlomu má vlastní handler — sem nepatří
      if (e.target.classList && e.target.classList.contains('diag-wp-handle')) return;
      e.stopPropagation();   // ať nezačne pan plátna
      _waypointDrag = {
        edgeIdx, wpIdx: null, created: false,
        startClientX: e.clientX, startClientY: e.clientY, maxDist: 0,
        routePts: g.__routePts,
      };
    });

    // Úchyty zlomů (viditelné jen na hover přes CSS) — kruhy na svg-space pozicích
    if (waypointsSvg && waypointsSvg.length) {
      waypointsSvg.forEach((wp, wpIdx) => {
        const h = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        h.setAttribute('cx', wp.x);
        h.setAttribute('cy', wp.y);
        h.setAttribute('r', 5);
        h.setAttribute('fill', '#fff');
        h.setAttribute('stroke', color);
        h.setAttribute('stroke-width', '2');
        h.classList.add('diag-wp-handle');
        h.dataset.edgeIdx = edgeIdx;
        h.dataset.wpIdx   = wpIdx;
        h.addEventListener('mousedown', (ev) => {
          if (APP._diagReadOnly) return;
          if (ev.button !== 0) return;
          ev.stopPropagation();
          ev.preventDefault();
          h.classList.add('dragging');
          _waypointDrag = {
            edgeIdx, wpIdx, created: false,
            startClientX: ev.clientX, startClientY: ev.clientY, maxDist: 0,
            routePts: g.__routePts, handleEl: h,
          };
        });
        h.addEventListener('contextmenu', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          _showEdgeWaypointMenu(ev.clientX, ev.clientY, edgeIdx, wpIdx);
        });
        g.appendChild(h);
      });
    }

    svg.appendChild(g);
  }
}

let _editingEdgeIdx = null;
let _editingLogicNodeId = null;

function _openEdgeEditModal(edgeIdx) {
  if (APP._diagReadOnly) return;
  _editingEdgeIdx = edgeIdx;
  const edge = APP.diagram.edges[edgeIdx];
  const straightenBtn = document.getElementById('dee-straighten-btn');
  if (straightenBtn) {
    straightenBtn.style.display = (Array.isArray(edge.waypoints) && edge.waypoints.length) ? '' : 'none';
  }
  document.getElementById('dee-label').value     = edge.label     ?? '';
  document.getElementById('dee-condition').value = edge.condition ?? '';
  _deeRuleFill(edge);
  // Typ zdroje/cíle (sdíleno preselectem barvy i řádky portů níže).
  const fromType = (edge.from && edge.from.type) || (edge.fromScreen != null ? 'screen' : null);
  const toType   = (edge.to   && edge.to.type)   || (edge.toScreen   != null ? 'screen' : null);
  const customColorInput = document.getElementById('dee-color-custom');

  // Tlačítka „barva dle uzlu" — viditelná jen když je daná strana logický uzel; pozadí = barva uzlu.
  const fromRefBtn = document.getElementById('dee-color-from-node');
  const toRefBtn   = document.getElementById('dee-color-to-node');
  const fromNodeColor = (fromType === 'logic') ? _edgeSideNodeColor(edge, 'from') : null;
  const toNodeColor   = (toType   === 'logic') ? _edgeSideNodeColor(edge, 'to')   : null;
  if (fromRefBtn) {
    fromRefBtn.style.display = (fromType === 'logic') ? '' : 'none';
    fromRefBtn.classList.remove('active');
    if (fromNodeColor) fromRefBtn.style.background = fromNodeColor;
  }
  if (toRefBtn) {
    toRefBtn.style.display = (toType === 'logic') ? '' : 'none';
    toRefBtn.classList.remove('active');
    if (toNodeColor) toRefBtn.style.background = toNodeColor;
  }

  // Preselect barvy: živá vazba na uzel (colorRef) má přednost; jinak předdefinovaný/vlastní/auto.
  const refActive = (edge.colorRef === 'from' && fromType === 'logic') ? 'from'
                  : (edge.colorRef === 'to'   && toType   === 'logic') ? 'to'   : null;
  if (refActive) {
    document.querySelectorAll('#dee-color-swatches .dee-swatch').forEach(b => b.classList.remove('active'));
    const btn = refActive === 'from' ? fromRefBtn : toRefBtn;
    if (btn) btn.classList.add('active');
    if (customColorInput) { customColorInput.classList.remove('active'); customColorInput.removeAttribute('data-color'); }
  } else {
    const wantColor = edge.color || '';
    let matchedPredefined = false;
    document.querySelectorAll('#dee-color-swatches .dee-swatch').forEach(b => {
      if (b === customColorInput) return; // vlastní barvu řešíme zvlášť níže
      const isMatch = b.dataset.color === wantColor;
      b.classList.toggle('active', isMatch);
      if (isMatch) matchedPredefined = true;
    });
    if (customColorInput) {
      if (wantColor && !matchedPredefined) {
        // vlastní (nepředdefinovaná) barva → aktivní color picker
        customColorInput.value = wantColor;
        customColorInput.dataset.color = wantColor;
        customColorInput.classList.add('active');
      } else {
        customColorInput.classList.remove('active');
        customColorInput.removeAttribute('data-color');
        if (wantColor && matchedPredefined) customColorInput.value = wantColor;
      }
    }
  }
  // „Auto" swatch (data-color="") ukazuje skutečný default: červená pro Button_Esc, jinak modrá.
  const autoSwatch = document.querySelector('#dee-color-swatches .dee-swatch[data-color=""]');
  if (autoSwatch) {
    const isEsc = _edgeSourceIsEsc(edge);
    autoSwatch.style.background = isEsc ? EDGE_COLOR_ESC : EDGE_COLOR_DEFAULT;
    autoSwatch.title = isEsc ? 'Auto (default červená — Button_Esc)' : 'Auto (default modrá)';
  }
  // fromPort row: viditelný pro všechny zdroje, obsah se liší dle typu
  const fromPortRow = document.getElementById('dee-from-port-row');
  if (fromPortRow) {
    const labelEl    = document.getElementById('dee-from-port-label');
    const displayEl  = document.getElementById('dee-from-port-display');
    const selectEl   = document.getElementById('dee-from-port-logic');

    if (fromType === 'screen' || fromType === 'alias') {
      // Read-only zobrazení kódu tlačítka
      fromPortRow.style.display = '';
      if (labelEl)   labelEl.textContent   = 'Zdrojové tlačítko';
      if (displayEl) {
        displayEl.style.display = '';
        displayEl.textContent   = edge.fromPort ?? edge.fromButton ?? '';
      }
      if (selectEl) selectEl.style.display = 'none';
    } else if (fromType === 'logic') {
      // Volitelný select se 4 stranami + Auto
      fromPortRow.style.display = '';
      if (labelEl)   labelEl.textContent   = 'Zdrojový port';
      if (displayEl) displayEl.style.display = 'none';
      if (selectEl) {
        selectEl.style.display = '';
        const v = edge.fromPort;
        selectEl.value = (v === 'n' || v === 's' || v === 'e' || v === 'w') ? v : '';
      }
    } else {
      fromPortRow.style.display = 'none';
    }
  }
  // toPort row: logic cíl → 4 strany; screen/alias cíl → jen Vlevo/Vpravo
  const toPortRow = document.getElementById('dee-to-port-row');
  if (toPortRow) {
    const sel     = document.getElementById('dee-to-port');
    const labelEl = toPortRow.querySelector('label');
    const optN    = sel ? sel.querySelector('option[value="n"]') : null;
    const optS    = sel ? sel.querySelector('option[value="s"]') : null;
    if (toType === 'logic') {
      toPortRow.style.display = '';
      if (labelEl) labelEl.textContent = 'Cílový port (logický uzel)';
      if (optN) optN.style.display = '';
      if (optS) optS.style.display = '';
      if (sel)  sel.value = edge.toPort || '';
    } else if (toType === 'screen' || toType === 'alias') {
      toPortRow.style.display = '';
      if (labelEl) labelEl.textContent = 'Vstupní strana';
      if (optN) optN.style.display = 'none';   // obrazovky: jen Vlevo/Vpravo
      if (optS) optS.style.display = 'none';
      if (sel)  sel.value = (edge.toPort === 'w' || edge.toPort === 'e') ? edge.toPort : '';
    } else {
      toPortRow.style.display = 'none';
    }
  }
  openModal('diag-edge-edit-modal');
  setTimeout(() => document.getElementById('dee-condition').focus(), 50);
  // Subprojekt A: bind swatch click handler (idempotent — replace listeners by reassigning onclick)
  // Vlastní barva (#dee-color-custom) má vlastní oninput, proto ji z generického handleru vynecháme.
  document.querySelectorAll('#dee-color-swatches .dee-swatch:not(#dee-color-custom)').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('#dee-color-swatches .dee-swatch')
        .forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    };
  });
}

// ---- Náměty D13/D15: podmínka pro simulaci v editaci šipky ----
// Zdroj podmínky: pole (TextBox) nebo sloupec vybraného řádku (ListView). Okno zdroje hrany je v nabídce
// první; u šipek z logického uzlu jsou na výběr pole ze všech oken (rozhodovací uzel vyhodnotí hodnoty
// zadané dříve v průchodu simulací).
function _deeRuleSourceScreens(edge) {
  const fromType = edge.from?.type ?? 'screen';
  let first = null;
  if (fromType === 'screen') first = edge.from.id;
  else if (fromType === 'alias') { const a = (APP.diagram.aliasNodes || []).find(x => x.id === edge.from.id); if (a) first = a.screenIdx; }
  const order = APP.screens.map((_, i) => i).filter(i => i !== first);
  return (first != null && APP.screens[first]) ? [first, ...order] : order;
}
function _deeRuleFill(edge) {
  const srcSel = document.getElementById('dee-rule-src');
  const opSel  = document.getElementById('dee-rule-op');
  if (!srcSel || !opSel) return;
  reviewEnsureUids(APP.screens);
  let opts = '<option value="">— bez podmínky (výchozí cesta) —</option>';
  _deeRuleSourceScreens(edge).forEach(i => {
    const s = APP.screens[i];
    const items = (s.uiItems || []).filter(it => it.type === 'TextBoxItem' || it.type === 'ListViewItem');
    if (!items.length) return;
    opts += `<optgroup label="${_escHtml(_screenDisplayName(i))}">`;
    items.forEach(it => {
      if (it.type === 'TextBoxItem') {
        opts += `<option value="${_escHtml(['input', s.uid, it.code].join('|'))}">Pole ${_escHtml(it.code)}${it.text ? ' – ' + _escHtml(String(it.text).slice(0, 30)) : ''}</option>`;
      } else {
        (it.columns || []).filter(c => c.type !== 'DynamicColumnsItem').forEach(c => {
          opts += `<option value="${_escHtml(['row', s.uid, it.code, c.code].join('|'))}">Vybraný řádek ${_escHtml(it.code)}.${_escHtml(c.code)}${c.text ? ' – ' + _escHtml(c.text) : ''}</option>`;
        });
      }
    });
    opts += '</optgroup>';
  });
  srcSel.innerHTML = opts;
  opSel.innerHTML = SIM_RULE_OPS.map(o => `<option value="${o.op}">${_escHtml(o.label)}</option>`).join('');
  const r = edge.simRule;
  if (r && r.op) {
    const key = r.kind === 'row' ? ['row', r.screenUid || '', r.itemCode, r.column].join('|') : ['input', r.screenUid || '', r.itemCode].join('|');
    // Starší pravidlo bez screenUid → najdi podle kódu
    const match = [...srcSel.options].find(o => o.value === key) ||
                  [...srcSel.options].find(o => o.value && o.value.split('|')[0] === r.kind && o.value.split('|')[2] === r.itemCode && (r.kind !== 'row' || o.value.split('|')[3] === r.column));
    srcSel.value = match ? match.value : '';
    opSel.value = r.op;
    document.getElementById('dee-rule-val').value = r.value ?? '';
  } else {
    srcSel.value = '';
    opSel.value = 'eq';
    document.getElementById('dee-rule-val').value = '';
  }
  _deeRuleSync();
}
function _deeRuleSync() {
  const src = document.getElementById('dee-rule-src').value;
  const op  = document.getElementById('dee-rule-op').value;
  document.getElementById('dee-rule-opwrap').style.display = src ? 'flex' : 'none';
  const needs = (SIM_RULE_OPS.find(o => o.op === op) || {}).needsValue;
  document.getElementById('dee-rule-val').style.display = needs ? '' : 'none';
}
function _deeRuleSave(edge) {
  const src = document.getElementById('dee-rule-src').value;
  if (!src) { delete edge.simRule; return; }
  const [kind, screenUid, itemCode, column] = src.split('|');
  const op = document.getElementById('dee-rule-op').value;
  const needs = (SIM_RULE_OPS.find(o => o.op === op) || {}).needsValue;
  const value = needs ? (document.getElementById('dee-rule-val').value || '') : null;
  edge.simRule = kind === 'row'
    ? { kind: 'row', screenUid: screenUid || null, itemCode, column, op, value }
    : { kind: 'input', screenUid: screenUid || null, itemCode, op, value };
}

// Vlastní barva šipky (color picker) — chová se jako další swatch: nastaví dataset.color
// (čte ho _saveEdgeEdit) a označí se jako jediný aktivní.
function _deeSetCustomColor(color) {
  const customInput = document.getElementById('dee-color-custom');
  if (customInput) {
    customInput.value = color;
    customInput.dataset.color = color;
  }
  document.querySelectorAll('#dee-color-swatches .dee-swatch').forEach(x => {
    x.classList.toggle('active', x === customInput);
  });
}

function _saveEdgeEdit() {
  if (_editingEdgeIdx === null) return;
  const edge = APP.diagram.edges[_editingEdgeIdx];
  const labelVal     = document.getElementById('dee-label').value.trim();
  const conditionVal = document.getElementById('dee-condition').value.trim();
  edge.label     = labelVal     || null;
  edge.condition = conditionVal || null;
  _deeRuleSave(edge);
  // Persist barvy: ref-tlačítko (živá vazba na uzel) → edge.colorRef; jinak edge.color (hex/null).
  const activeSwatch = document.querySelector('#dee-color-swatches .dee-swatch.active');
  if (activeSwatch && activeSwatch.dataset.ref) {
    edge.colorRef = activeSwatch.dataset.ref; // 'from' | 'to'
    edge.color = null;
  } else {
    edge.colorRef = null;
    edge.color = (activeSwatch && activeSwatch.dataset.color) || null;
  }
  // toPort: logic cíle (n/s/e/w) i screen/alias cíle (w/e = Vlevo/Vpravo)
  {
    const toType = (edge.to && edge.to.type) || (edge.toScreen != null ? 'screen' : null);
    const sel = document.getElementById('dee-to-port');
    const v = sel ? sel.value : '';
    if (toType === 'logic') {
      edge.toPort = (v === 'n' || v === 's' || v === 'e' || v === 'w') ? v : null;
    } else if (toType === 'screen' || toType === 'alias') {
      edge.toPort = (v === 'w' || v === 'e') ? v : null;
    }
  }
  // fromPort: pro logic zdroje editovatelné, pro screen/alias se nemění (drží kód tlačítka)
  if (edge.from && edge.from.type === 'logic') {
    const sel = document.getElementById('dee-from-port-logic');
    const v = sel ? sel.value : '';
    edge.fromPort = (v === 'n' || v === 's' || v === 'e' || v === 'w') ? v : null;
  }
  closeModal('diag-edge-edit-modal');
  _editingEdgeIdx = null;
  _renderDiagramEdges();
  pushDiagUndo();
  _scheduleAutosave();
}

// Vrátí lidsky čitelný popis hrany pro potvrzovací dialog (např. "Button_OK → Příjem zboží").
// Funguje pro screen/logic/alias na obou koncích a pro starý formát (fromButton/toScreen).
function _edgeDescription(edge) {
  if (!edge) return '';
  const fromPort = edge.fromPort ?? edge.fromButton;
  let fromLabel;
  const fromType = edge.from?.type ?? (edge.fromScreen != null ? 'screen' : null);
  const fromId   = edge.from?.id   ?? edge.fromScreen;
  if (fromType === 'screen') {
    const scrName = _screenDisplayName?.(fromId) ?? `screen ${fromId}`;
    fromLabel = fromPort
      ? `z obrazovky "${scrName}" (tlačítko "${fromPort}")`
      : `z obrazovky "${scrName}"`;
  } else if (fromType === 'logic') {
    const n = (APP.diagram.logicNodes || []).find(x => x.id === fromId);
    fromLabel = n ? `z uzlu "${n.label}"` : `z uzlu ${fromId}`;
  } else if (fromType === 'alias') {
    const a = (APP.diagram.aliasNodes || []).find(x => x.id === fromId);
    const scrName = a ? (_screenDisplayName?.(a.screenIdx) ?? `screen ${a.screenIdx}`) : fromId;
    fromLabel = fromPort
      ? `z aliasu "${scrName}" (tlačítko "${fromPort}")`
      : `z aliasu "${scrName}"`;
  } else {
    fromLabel = '?';
  }

  let toLabel;
  const toType = edge.to?.type ?? (edge.toScreen != null ? 'screen' : null);
  const toId   = edge.to?.id   ?? edge.toScreen;
  if (toType === 'screen') {
    toLabel = `do obrazovky "${_screenDisplayName?.(toId) ?? toId}"`;
  } else if (toType === 'logic') {
    const n = (APP.diagram.logicNodes || []).find(x => x.id === toId);
    toLabel = n ? `do uzlu "${n.label}"` : `do uzlu ${toId}`;
  } else if (toType === 'alias') {
    const a = (APP.diagram.aliasNodes || []).find(x => x.id === toId);
    const scrName = a ? (_screenDisplayName?.(a.screenIdx) ?? `screen ${a.screenIdx}`) : toId;
    toLabel = `do aliasu "${scrName}"`;
  } else {
    toLabel = 'do (konec)';
  }

  return `${fromLabel} ${toLabel}`;
}

function _deleteEdgeFromModal() {
  if (_editingEdgeIdx === null) return;
  const edge = APP.diagram.edges[_editingEdgeIdx];
  if (confirm(`Smazat šipku ${_edgeDescription(edge)}?`)) {
    APP.diagram.edges.splice(_editingEdgeIdx, 1);
    closeModal('diag-edge-edit-modal');
    _editingEdgeIdx = null;
    _renderDiagramEdges();
    _diagRefreshEdgeFilter();
    pushDiagUndo();
    _scheduleAutosave();
  }
}

function openLogicNodeModal(nodeId) {
  const node = (APP.diagram.logicNodes || []).find(n => n.id === nodeId);
  if (!node) return;
  _editingLogicNodeId = nodeId;

  // Set field values
  const labelEl = document.getElementById('dlm-label');
  const notesEl = document.getElementById('dlm-notes');
  const colorEl = document.getElementById('dlm-color-custom');
  if (labelEl) labelEl.value = node.label || '';
  if (notesEl) notesEl.value = node.notes || '';
  if (colorEl) colorEl.value = node.color || '#4caf50';

  // Set type toggle (pass true to skip live-update during init)
  _dlmSetType(node.type, true);

  // Mark active color swatch
  document.querySelectorAll('.dlm-swatch').forEach(s => {
    s.style.border = s.dataset.color === node.color
      ? '2px solid #fff'
      : '2px solid transparent';
  });

  openModal('diag-logic-edit-modal');
}

function _dlmSetType(type, skipLiveUpdate) {
  const btnProcess   = document.getElementById('dlm-type-process');
  const btnCondition = document.getElementById('dlm-type-condition');
  if (!btnProcess || !btnCondition) return;
  const isProcess = type === 'process';

  btnProcess.style.border     = isProcess ? '2px solid #4caf50' : '1px solid #333';
  btnProcess.style.background = isProcess ? '#0d1f0d' : '#1a1a2e';
  btnProcess.style.color      = isProcess ? '#e8f5e9' : '#888';

  btnCondition.style.border     = !isProcess ? '2px solid #f0a500' : '1px solid #333';
  btnCondition.style.background = !isProcess ? '#1f1400' : '#1a1a2e';
  btnCondition.style.color      = !isProcess ? '#fff3cd' : '#888';

  if (!skipLiveUpdate) {
    const node = (APP.diagram.logicNodes || []).find(n => n.id === _editingLogicNodeId);
    if (node) {
      node.type = type;
      renderDiagram();
    }
  }
}

function _dlmSetColor(color) {
  const colorEl = document.getElementById('dlm-color-custom');
  if (colorEl) colorEl.value = color;
  document.querySelectorAll('.dlm-swatch').forEach(s => {
    s.style.border = s.dataset.color === color
      ? '2px solid #fff'
      : '2px solid transparent';
  });
  // Live preview
  const node = (APP.diagram.logicNodes || []).find(n => n.id === _editingLogicNodeId);
  if (node) { node.color = color; renderDiagram(); }
}

function _saveLogicNodeEdit() {
  const node = (APP.diagram.logicNodes || []).find(n => n.id === _editingLogicNodeId);
  if (!node) { closeModal('diag-logic-edit-modal'); return; }

  const labelEl = document.getElementById('dlm-label');
  const notesEl = document.getElementById('dlm-notes');
  const colorEl = document.getElementById('dlm-color-custom');
  node.label = (labelEl ? labelEl.value.trim() : '') || node.label;
  node.notes = notesEl ? notesEl.value : '';
  node.color = colorEl ? colorEl.value : node.color;

  pushDiagUndo();
  _scheduleAutosave();
  closeModal('diag-logic-edit-modal');
  renderDiagram();
}

function _deleteLogicNodeFromModal() {
  const nodeId = _editingLogicNodeId;
  if (!nodeId) return;

  const node = (APP.diagram.logicNodes || []).find(n => n.id === nodeId);
  const nodeLabel = (node && node.label) || nodeId;
  const linkedCount = (APP.diagram.edges || []).filter(e =>
    e.from?.id === nodeId || e.to?.id === nodeId
  ).length;
  const tail = linkedCount > 0
    ? ` a ${linkedCount} napojen${linkedCount === 1 ? 'ou šipku' : (linkedCount < 5 ? 'é šipky' : 'ých šipek')}`
    : '';
  if (!confirm(`Smazat logický uzel "${nodeLabel}"${tail}?`)) return;

  // Remove all edges connected to this node (from OR to)
  APP.diagram.edges = (APP.diagram.edges || []).filter(e =>
    !(e.from?.id === nodeId || e.to?.id === nodeId)
  );

  // Remove the node
  APP.diagram.logicNodes = (APP.diagram.logicNodes || []).filter(n => n.id !== nodeId);

  // Undo snapshot (atomic: node + cascade edges) — captured po mutaci, stack top = aktuální stav
  pushDiagUndo();
  _scheduleAutosave();
  closeModal('diag-logic-edit-modal');
  renderDiagram();
}

function _makePortDraggable(port, screenIdx, buttonCode) {
  port.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    e.stopPropagation();
    e.preventDefault();
    if (_armedConnect) _cancelArmedConnect();
    _portDrag = {
      fromScreen:   screenIdx,
      fromButton:   buttonCode,
      startClientX: e.clientX,
      startClientY: e.clientY,
    };
    _setLogicPortDragActive(true);
    // Přidej dočasnou čáru do SVG
    const svg = document.getElementById('diagram-svg');
    let dragLine = document.getElementById('diag-drag-line');
    if (!dragLine) {
      dragLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      dragLine.id = 'diag-drag-line';
      dragLine.setAttribute('stroke', '#a0aec0');
      dragLine.setAttribute('stroke-width', '1.5');
      dragLine.setAttribute('stroke-dasharray', '6,3');
      dragLine.setAttribute('marker-end', 'url(#arr-gray)');
      svg.appendChild(dragLine);
    }
    dragLine.style.display = '';
  });
}

function _autoPanVelocity(dist, zone) {
  if (dist >= zone) return 0;
  const d = Math.max(0, dist); // clamp záporné (kurzor za okrajem) na max
  return EDGE_AUTOPAN_MAX * (1 - d / zone);
}

function _edgeAutoPanUpdate(clientX, clientY) {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const r = canvas.getBoundingClientRect();
  // Kladné vx = posun obsahu doprava (kurzor u levého okraje), atd.
  let vx = 0, vy = 0;
  const leftD  = clientX - r.left,  rightD  = r.right  - clientX;
  const topD   = clientY - r.top,   bottomD = r.bottom - clientY;
  if (leftD  < EDGE_AUTOPAN_ZONE) vx =  _autoPanVelocity(leftD,  EDGE_AUTOPAN_ZONE);
  else if (rightD < EDGE_AUTOPAN_ZONE) vx = -_autoPanVelocity(rightD, EDGE_AUTOPAN_ZONE);
  if (topD   < EDGE_AUTOPAN_ZONE) vy =  _autoPanVelocity(topD,   EDGE_AUTOPAN_ZONE);
  else if (bottomD < EDGE_AUTOPAN_ZONE) vy = -_autoPanVelocity(bottomD, EDGE_AUTOPAN_ZONE);

  if (vx === 0 && vy === 0) { _edgeAutoPanStop(); return; }
  if (!_edgeAutoPan) {
    _edgeAutoPan = { vx, vy, cx: clientX, cy: clientY, raf: requestAnimationFrame(_edgeAutoPanTick) };
  } else {
    _edgeAutoPan.vx = vx; _edgeAutoPan.vy = vy; _edgeAutoPan.cx = clientX; _edgeAutoPan.cy = clientY;
  }
}

function _edgeAutoPanTick() {
  if (!_edgeAutoPan) return;
  _diagPan.x += _edgeAutoPan.vx;
  _diagPan.y += _edgeAutoPan.vy;
  _applyDiagramTransform();
  _renderDiagramEdges();
  _redrawConnectionLine(_edgeAutoPan.cx, _edgeAutoPan.cy);
  _edgeAutoPan.raf = requestAnimationFrame(_edgeAutoPanTick);
}

function _edgeAutoPanStop() {
  if (_edgeAutoPan && _edgeAutoPan.raf) cancelAnimationFrame(_edgeAutoPan.raf);
  _edgeAutoPan = null;
}

function _onPortDragMove(e) {
  if (!_portDrag) return;
  const ddx = e.clientX - _portDrag.startClientX;
  const ddy = e.clientY - _portDrag.startClientY;
  const dist = Math.sqrt(ddx * ddx + ddy * ddy);
  if (dist > (_portDrag.maxDist || 0)) _portDrag.maxDist = dist;
  _updateLogicPortDropHover(e.clientX, e.clientY);
  _redrawConnectionLine(e.clientX, e.clientY);
  _edgeAutoPanUpdate(e.clientX, e.clientY);
}

// Rozhodne, zda screen karta pod kurzorem může být cílem tažené hrany.
// - jiná obrazovka než zdroj → vždy true
// - stejná obrazovka (self-loop) → jen pokud tah překročil práh (brání náhodné smyčce při pouhém kliku na port)
// - NaN (alias karta nemá data-idx) → false; alias se řeší samostatnou detekcí níže
function _portDropAcceptsScreen(cidx, fromScreen, maxDist) {
  if (Number.isNaN(cidx)) return false;
  if (cidx !== fromScreen) return true;
  return (maxDist || 0) >= DIAG_SELF_LOOP_MIN_DRAG;
}

function _buildEdge(fromRef, fromPort, toRef, toPort) {
  return {
    from:      fromRef,
    fromPort:  fromPort,
    to:        toRef,
    toPort:    (toRef.type === 'logic') ? (toPort ?? null) : null,
    label:     null,
    condition: null,
  };
}

function _findDuplicateEdgeIdx(edges, fromRef, fromPort, toRef) {
  return (edges || []).findIndex(ex => {
    const fromId   = ex.from?.id   ?? ex.fromScreen;
    const fromType = ex.from?.type ?? 'screen';
    if (fromId !== fromRef.id || fromType !== fromRef.type) return false;
    if (ex.to?.id !== toRef.id || ex.to?.type !== toRef.type) return false;
    // Port porovnáváme jen u screen/alias zdrojů; u logic zdroje (port = strana) ho ignorujeme.
    if (fromRef.type === 'logic') return true;
    const port = ex.fromPort ?? ex.fromButton;
    return port === fromPort;
  });
}

function _commitConnection(fromRef, fromPort, toRef, toPort) {
  const dupIdx = _findDuplicateEdgeIdx(APP.diagram.edges || [], fromRef, fromPort, toRef);
  if (dupIdx >= 0) { _openEdgeEditModal(dupIdx); return; }
  APP.diagram.edges.push(_buildEdge(fromRef, fromPort, toRef, toPort));
  pushDiagUndo();
  _scheduleAutosave();
  renderDiagram();
}

function _resolveDropTarget(clientX, clientY) {
  const pt = _clientToCanvasPoint(clientX, clientY);
  if (!pt) return null;
  const cards = document.getElementById('diagram-cards');

  // 1) screen karta — vizuální hranice dle orientace, poslední shoda vyhrává (z-order)
  const screenIdx = _screenCardAtPoint(pt.x, pt.y);
  if (screenIdx !== null) return { type: 'screen', id: screenIdx };

  // 2) logic port (přesnější), pak celý logic uzel — logic uzly nemají scale quirk, DOM rect je přesný
  const portEl = _logicPortFromPoint(clientX, clientY);
  if (portEl) return { type: 'logic', id: portEl.dataset.nodeId, toPort: portEl.dataset.side };
  if (cards) {
    for (const el of cards.querySelectorAll('.diag-logic-node')) {
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return { type: 'logic', id: el.dataset.logicId };
      }
    }
  }
  // 3) alias karta — viditelné hranice
  const aliasId = _aliasCardAtPoint(pt.x, pt.y);
  if (aliasId) return { type: 'alias', id: aliasId };
  return null;
}

function _classifyPortMouseup({ maxDist, hasTarget }) {
  if (hasTarget) return 'commit';
  return (maxDist || 0) < CONNECT_CLICK_THRESHOLD ? 'arm' : 'cancel';
}

function _showConnectHint(show) {
  const el = document.getElementById('diag-connect-hint');
  if (el) el.style.display = show ? '' : 'none';
}

function _enterArmedConnect(fromRef, fromPort, clientX, clientY) {
  _armedConnect = { fromRef, fromPort, lastX: clientX, lastY: clientY, downX: null, downY: null };
  _setLogicPortDragActive(true); // ponech porty zvýrazněné jako drop cíle
  _redrawConnectionLine(clientX, clientY);
  _showConnectHint(true);
}

function _cancelArmedConnect() {
  if (!_armedConnect) return;
  _armedConnect = null;
  _setLogicPortDragActive(false);
  const line = document.getElementById('diag-drag-line');
  if (line) line.style.display = 'none';
  _showConnectHint(false);
  closeModal('connect-picker-modal');
}

function _completeArmedConnect(toRef) {
  if (!_armedConnect) return;
  const { fromRef, fromPort } = _armedConnect;
  _cancelArmedConnect();
  _commitConnection(fromRef, fromPort, toRef, toRef.toPort ?? null);
}

function _connectPickerTargets(screens, aliasNodes, fromRef, filter) {
  const f = (filter || '').toLowerCase();
  const out = [];
  (screens || []).forEach((s, idx) => {
    if (fromRef && fromRef.type === 'screen' && fromRef.id === idx) return;
    if (f && !_screenMatchesFilter(s, f)) return;
    out.push({ type: 'screen', id: idx, label: _screenDisplayName(idx) });
  });
  (aliasNodes || []).forEach(a => {
    if (fromRef && fromRef.type === 'alias' && fromRef.id === a.id) return;
    const label = a.label || _aliasAutoName(a);
    if (f && !label.toLowerCase().includes(f)) return;
    out.push({ type: 'alias', id: a.id, label: '↪ ' + label });
  });
  return out;
}

function _renderConnectPicker() {
  const list = document.getElementById('connect-picker-list');
  if (!list || !_armedConnect) return;
  const filter = document.getElementById('connect-picker-search')?.value || '';
  list.innerHTML = '';
  const targets = _connectPickerTargets(APP.screens, APP.diagram.aliasNodes || [], _armedConnect.fromRef, filter);
  if (!targets.length) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:8px;color:#718096;font-size:12px;';
    empty.textContent = 'Nic nenalezeno';
    list.appendChild(empty);
    return;
  }
  targets.forEach(t => {
    const item = document.createElement('div');
    item.className = 'sl-item';
    item.textContent = t.label;
    item.onclick = () => { closeModal('connect-picker-modal'); _completeArmedConnect({ type: t.type, id: t.id }); };
    list.appendChild(item);
  });
}

function _openConnectPicker() {
  if (!_armedConnect) return;
  const search = document.getElementById('connect-picker-search');
  if (search) search.value = '';
  _renderConnectPicker();
  openModal('connect-picker-modal');
  if (search) search.focus();
}

function _currentConnectionSource() {
  if (_armedConnect) return { fromRef: _armedConnect.fromRef, fromPort: _armedConnect.fromPort };
  if (_portDrag) {
    return {
      fromRef:  _portDrag.fromRef || { type: 'screen', id: _portDrag.fromScreen },
      fromPort: _portDrag.fromButton,
    };
  }
  if (_logicEdgeDrag) {
    return { fromRef: { type: 'logic', id: _logicEdgeDrag.nodeId }, fromPort: _logicEdgeDrag.fromSide };
  }
  return null;
}

function _pendingSourceCanvasCoords(fromRef, fromPort) {
  if (fromRef.type === 'alias') return _getAliasPortCanvasCoords(fromRef.id, fromPort);
  if (fromRef.type === 'logic') {
    const side = (fromPort === 'n' || fromPort === 's' || fromPort === 'e' || fromPort === 'w') ? fromPort : null;
    const c = side ? _getLogicNodePortCoords(fromRef.id, side) : _getLogicNodeCenter(fromRef.id);
    return { fromX: c.x, fromY: c.y };
  }
  return _getPortCanvasCoords(fromRef.id, fromPort);
}

function _ensureDragLine() {
  const svg = document.getElementById('diagram-svg');
  let line = document.getElementById('diag-drag-line');
  if (!line) {
    line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.id = 'diag-drag-line';
    line.setAttribute('stroke', '#a0aec0');
    line.setAttribute('stroke-width', '1.5');
    line.setAttribute('stroke-dasharray', '6,3');
    line.setAttribute('marker-end', 'url(#arr-gray)');
    svg.appendChild(line);
  }
  return line;
}

function _redrawConnectionLine(clientX, clientY) {
  const src = _currentConnectionSource();
  if (!src) return;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const { fromX, fromY } = _pendingSourceCanvasCoords(src.fromRef, src.fromPort);
  const line = _ensureDragLine();
  line.style.display = '';
  line.setAttribute('x1', fromX * _diagZoom + _diagPan.x);
  line.setAttribute('y1', fromY * _diagZoom + _diagPan.y);
  line.setAttribute('x2', clientX - rect.left);
  line.setAttribute('y2', clientY - rect.top);
}

function _onPortDragEnd(e) {
  if (!_portDrag) return;
  const drag = _portDrag;
  _portDrag  = null;
  _edgeAutoPanStop();
  _setLogicPortDragActive(false);
  const dragLine = document.getElementById('diag-drag-line');
  if (dragLine) dragLine.style.display = 'none';

  const edgeFromRef = drag.fromRef || { type: 'screen', id: drag.fromScreen };
  let toRef = _resolveDropTarget(e.clientX, e.clientY);
  // self-loop guard: drop zpět na zdrojovou screen kartu jen při dostatečném tahu
  if (toRef && toRef.type === 'screen' && edgeFromRef.type === 'screen' &&
      !_portDropAcceptsScreen(toRef.id, drag.fromScreen, drag.maxDist)) {
    toRef = null;
  }
  if (!toRef) {
    const dragLine = document.getElementById('diag-drag-line');
    if (_classifyPortMouseup({ maxDist: drag.maxDist, hasTarget: false }) === 'arm') {
      _enterArmedConnect(edgeFromRef, drag.fromButton, e.clientX, e.clientY);
    } else if (dragLine) {
      dragLine.style.display = 'none';
    }
    return;
  }
  _commitConnection(edgeFromRef, drag.fromButton, toRef, toRef.toPort ?? null);
}

function _getPortCanvasCoords(screenIdx, buttonCode) {
  const canvas = document.getElementById('diagram-canvas');
  const card   = document.querySelector(`.diag-card-wrap[data-idx="${screenIdx}"]`);
  if (!card || !canvas) return { fromX: 0, fromY: 0 };
  const port = card.querySelector(`.diag-port[data-button-code="${CSS.escape(buttonCode)}"]`);
  if (port) {
    // getBoundingClientRect vrací viewport px po aplikaci CSS scale — přepočítáme do canvas-space
    const portRect   = port.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const portViewX  = portRect.left + portRect.width  / 2;
    const portViewY  = portRect.top  + portRect.height / 2;
    return {
      fromX: (portViewX - canvasRect.left - _diagPan.x) / _diagZoom,
      fromY: (portViewY - canvasRect.top  - _diagPan.y) / _diagZoom,
    };
  }
  // Fallback: pravý okraj karty, střed výšky
  const { w, h } = _cardSizeByIdx(screenIdx);
  const pos = APP.diagram.positions[screenIdx] || { x: 0, y: 0 };
  return { fromX: pos.x + w, fromY: pos.y + h / 2 };
}

function _getAliasPortCanvasCoords(aliasId, buttonCode) {
  const canvas = document.getElementById('diagram-canvas');
  const card   = document.querySelector(`.diag-card-wrap[data-alias-id="${aliasId}"]`);
  if (!card || !canvas) {
    const node = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
    const { w, h } = _cardSizeByAlias(node);
    const x = node?.x ?? 0;
    const y = node?.y ?? 0;
    return { fromX: x + w, fromY: y + h / 2 };
  }
  // Hledej button-specifický port, fallback na obecný alias port, pak na kartu
  let targetEl = buttonCode
    ? card.querySelector(`.diag-port[data-alias-id="${aliasId}"][data-button-code="${CSS.escape(buttonCode)}"]`)
    : null;
  if (!targetEl) targetEl = card.querySelector(`.diag-port[data-alias-id="${aliasId}"]`);
  if (!targetEl) targetEl = card;
  const rect       = targetEl.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  return {
    fromX: (rect.left + rect.width  / 2 - canvasRect.left - _diagPan.x) / _diagZoom,
    fromY: (rect.top  + rect.height / 2 - canvasRect.top  - _diagPan.y) / _diagZoom,
  };
}

function _logicColorVars(hexColor) {
  const r = parseInt(hexColor.slice(1,3), 16);
  const g = parseInt(hexColor.slice(3,5), 16);
  const b = parseInt(hexColor.slice(5,7), 16);
  return '--logic-color:' + hexColor + ';' +
         '--logic-bg:rgba(' + r + ',' + g + ',' + b + ',0.12);' +
         '--logic-glow:rgba(' + r + ',' + g + ',' + b + ',0.20)';
}

function _escHtml(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function _getLogicNodeCenter(nodeId) {
  const node = (APP.diagram.logicNodes || []).find(n => n.id === nodeId);
  if (!node) return { x: 0, y: 0 };
  if (node.type === 'process')   return { x: node.x + 75,  y: node.y + 32.5 };
  if (node.type === 'condition') return { x: node.x + 42,  y: node.y + 42   };
  return { x: node.x, y: node.y };
}

// Half-width uzlu po horizontální ose (canvas-space). Šipky vstupují/vystupují
// horizontálně (cp1 = source + offset, cp2 = target − offset), takže klipnutí
// na levou/pravou hranu uzlu přesně odpovídá tečně křivky v koncovém bodě.
//   process   = 150 × 65 obdélník → 75
//   condition = 84 × 84 čtverec rotovaný 45° → vrchol rhombu na 42·√2 ≈ 59.4
function _logicNodeHalfWidth(nodeOrId) {
  const node = (typeof nodeOrId === 'string')
    ? (APP.diagram.logicNodes || []).find(n => n.id === nodeOrId)
    : nodeOrId;
  if (!node) return 0;
  if (node.type === 'process')   return 75;
  if (node.type === 'condition') return 42 * Math.SQRT2;
  return 0;
}

// Canvas-space souřadnice portu (n/s/e/w) na logickém uzlu.
//   process   = 150 × 65 obdélník
//   condition = 84 × 84 čtverec rotovaný 45° → vrchol na 42·√2 od středu
function _getLogicNodePortCoords(nodeId, side) {
  const c = _getLogicNodeCenter(nodeId);
  const node = (APP.diagram.logicNodes || []).find(n => n.id === nodeId);
  if (!node) return { x: c.x, y: c.y };
  const isProc = node.type === 'process';
  const hw = isProc ? 75 : 42 * Math.SQRT2;
  const hh = isProc ? 32.5 : 42 * Math.SQRT2;
  switch (side) {
    case 'n': return { x: c.x,      y: c.y - hh };
    case 's': return { x: c.x,      y: c.y + hh };
    case 'e': return { x: c.x + hw, y: c.y      };
    case 'w': return { x: c.x - hw, y: c.y      };
    default:  return { x: c.x,      y: c.y      };
  }
}

// Aktivuje/deaktivuje vizuální drop-zone hint (zviditelní všechny logic porty)
function _setLogicPortDragActive(active) {
  document.body.classList.toggle('diag-port-dragging', !!active);
  if (!active) _clearLogicPortDropHover();
}

// Při drag-move zvýrazni port pod kurzorem (jeden najednou)
let _currentDropHoverPort = null;
function _updateLogicPortDropHover(clientX, clientY) {
  const portEl = _logicPortFromPoint(clientX, clientY);
  if (portEl === _currentDropHoverPort) return;
  if (_currentDropHoverPort) _currentDropHoverPort.classList.remove('port-drop-hover');
  if (portEl) portEl.classList.add('port-drop-hover');
  _currentDropHoverPort = portEl;
}
function _clearLogicPortDropHover() {
  if (_currentDropHoverPort) {
    _currentDropHoverPort.classList.remove('port-drop-hover');
    _currentDropHoverPort = null;
  }
}

// Najde .diag-logic-port pod kurzorem (s tolerancí). Vrací element nebo null.
// Tolerance ~12px vyhladí cílení malých kruhových portů během dragu.
function _logicPortFromPoint(clientX, clientY) {
  // Nejdřív přímý elementFromPoint
  const direct = document.elementFromPoint(clientX, clientY);
  if (direct && direct.classList && direct.classList.contains('diag-logic-port')) {
    return direct;
  }
  // Fallback: bounding-box test s 8px tolerancí (pro snazší cílení)
  const TOL = 8;
  const ports = document.querySelectorAll('#diagram-cards .diag-logic-port');
  for (const p of ports) {
    const r = p.getBoundingClientRect();
    if (clientX >= r.left - TOL && clientX <= r.right  + TOL &&
        clientY >= r.top  - TOL && clientY <= r.bottom + TOL) {
      return p;
    }
  }
  return null;
}

// Automatický výběr strany logického uzlu podle směru přicházející šipky.
// Vrací 'n' | 's' | 'e' | 'w'. fromX/fromY a centerX/centerY jsou canvas-space.
function _autoLogicPortSide(fromX, fromY, centerX, centerY) {
  const dx = centerX - fromX;
  const dy = centerY - fromY;
  // Horizontální vs vertikální dominance — uzly jsou +/- čtvercové, jednoduchý test stačí.
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'w' : 'e'; // šipka přichází zleva → vstup západní; zprava → východní
  } else {
    return dy >= 0 ? 'n' : 's'; // shora → severní; zdola → jižní
  }
}

// Strana vstupu šipky do screen/alias karty: 'w' (vlevo) | 'e' (vpravo).
// override = edge.toPort: 'w'/'e' vynutí ručně, cokoli jiného → auto dle X
// (zdroj vpravo od středu cíle → vstup zprava).
function _screenEntrySide(fromX, targetCx, override) {
  if (override === 'w' || override === 'e') return override;
  return (fromX >= targetCx) ? 'e' : 'w';
}

// Strana výstupu z portu zdroje: 'e' když cíl leží vpravo nebo na stejném X (toX >= fromX), jinak 'w'.
function _screenExitSide(fromX, toX) {
  return (toX >= fromX) ? 'e' : 'w';
}

// Y souřadnice vstupu pro idx-tou z groupSize šipek na téže straně karty.
// Jediná (groupSize < 1 jako ochrana) → svislý střed; více → rovnoměrně v pásu 15–85 % výšky (rohy zůstanou volné).
function _distributeEntryY(tposY, h, idx, groupSize) {
  if (groupSize <= 1) return tposY + h / 2;
  const top  = tposY + h * 0.15;
  const span = h * 0.70;
  return top + span * (idx / (groupSize - 1));
}

function _makeLogicNodeDraggable(el, nodeId) {
  el.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.button !== 0) return;
    const node = (APP.diagram.logicNodes || []).find(n => n.id === nodeId);
    if (!node) return;

    // Edge drag zone = within 12px of bounding box edge
    const rect = el.getBoundingClientRect();
    const distFromEdge = Math.min(
      e.clientX - rect.left,
      rect.right  - e.clientX,
      e.clientY - rect.top,
      rect.bottom - e.clientY
    );
    if (distFromEdge <= 12) return; // let _addLogicNodeEdgeDragListener handle it

    e.stopPropagation();
    e.preventDefault();

    _logicDrag = {
      nodeId,
      el,
      startX:     e.clientX,
      startY:     e.clientY,
      startNodeX: node.x,
      startNodeY: node.y,
    };
    _logicDragged = false;
    _beginNodeDrag({ type:'logic', id: nodeId });
  });
}

function _addLogicNodeEdgeDragListener(el, nodeId) {
  el.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.button !== 0) return;

    // Edge drag zone: within 12px of bounding box edge
    const rect = el.getBoundingClientRect();
    const distFromEdge = Math.min(
      e.clientX - rect.left,
      rect.right  - e.clientX,
      e.clientY - rect.top,
      rect.bottom - e.clientY
    );
    if (distFromEdge > 12) return; // inner area → let _makeLogicNodeDraggable handle it

    e.stopPropagation();
    e.preventDefault();
    if (_armedConnect) _cancelArmedConnect();
    _logicEdgeDrag = { nodeId, startClientX: e.clientX, startClientY: e.clientY };
    _setLogicPortDragActive(true);

    // Reuse the existing drag line element from the SVG
    const svg = document.getElementById('diagram-svg');
    let dragLine = document.getElementById('diag-drag-line');
    if (!dragLine) {
      dragLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      dragLine.id = 'diag-drag-line';
      dragLine.setAttribute('stroke', '#a0aec0');
      dragLine.setAttribute('stroke-width', '1.5');
      dragLine.setAttribute('stroke-dasharray', '6,3');
      dragLine.setAttribute('marker-end', 'url(#arr-gray)');
      svg.appendChild(dragLine);
    }
    // Start at node center in SVG coords
    const center = _getLogicNodeCenter(nodeId);
    const sx = center.x * _diagZoom + _diagPan.x;
    const sy = center.y * _diagZoom + _diagPan.y;
    dragLine.setAttribute('x1', sx); dragLine.setAttribute('y1', sy);
    dragLine.setAttribute('x2', sx); dragLine.setAttribute('y2', sy);
    dragLine.style.display = '';
  });
}

function _addLogicNodePorts(nodeEl, node) {
  const colorClass = (node.type === 'condition') ? 'port-condition' : 'port-process';
  ['n', 's', 'e', 'w'].forEach(side => {
    const port = document.createElement('div');
    port.className = `diag-logic-port ${colorClass} pos-${side}`;
    port.dataset.nodeId = node.id;
    port.dataset.side = side;
    port.title = 'Táhni pro vytvoření šipky';
    nodeEl.appendChild(port);
    _makeLogicNodePortDraggable(port, node.id);
  });
}

function _makeLogicNodePortDraggable(portEl, nodeId) {
  portEl.addEventListener('mousedown', (e) => {
    if (APP._diagReadOnly) return;
    if (e.button !== 0) return;
    e.stopPropagation();  // potlač drag uzlu i 12px edge zone
    e.preventDefault();
    if (_armedConnect) _cancelArmedConnect();
    _logicEdgeDrag = { nodeId, fromSide: portEl.dataset.side, startClientX: e.clientX, startClientY: e.clientY };
    _setLogicPortDragActive(true);

    const svg = document.getElementById('diagram-svg');
    let dragLine = document.getElementById('diag-drag-line');
    if (!dragLine) {
      dragLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      dragLine.id = 'diag-drag-line';
      dragLine.setAttribute('stroke', '#a0aec0');
      dragLine.setAttribute('stroke-width', '1.5');
      dragLine.setAttribute('stroke-dasharray', '6,3');
      dragLine.setAttribute('marker-end', 'url(#arr-gray)');
      svg.appendChild(dragLine);
    }
    const canvas = document.getElementById('diagram-canvas');
    const canvasRect = canvas.getBoundingClientRect();
    const portRect = portEl.getBoundingClientRect();
    const startX = portRect.left + portRect.width  / 2 - canvasRect.left;
    const startY = portRect.top  + portRect.height / 2 - canvasRect.top;
    dragLine.setAttribute('x1', startX); dragLine.setAttribute('y1', startY);
    dragLine.setAttribute('x2', startX); dragLine.setAttribute('y2', startY);
    dragLine.style.display = '';
  });
}

function _onLogicEdgeDragEnd(e, fromNodeId, fromSide, fromStartX, fromStartY) {
  let toRef = _resolveDropTarget(e.clientX, e.clientY);
  if (toRef && toRef.type === 'logic' && toRef.id === fromNodeId) toRef = null; // self-loop logic → zruš
  const fromRef  = { type: 'logic', id: fromNodeId };
  const fromPort = (fromSide === 'n' || fromSide === 's' || fromSide === 'e' || fromSide === 'w') ? fromSide : null;
  if (!toRef) {
    const dragLine = document.getElementById('diag-drag-line');
    const maxDist = Math.hypot(e.clientX - fromStartX, e.clientY - fromStartY);
    if (maxDist < CONNECT_CLICK_THRESHOLD) {
      _enterArmedConnect(fromRef, fromPort, e.clientX, e.clientY);
    } else if (dragLine) {
      dragLine.style.display = 'none';
    }
    return;
  }
  const dragLine = document.getElementById('diag-drag-line');
  if (dragLine) dragLine.style.display = 'none';
  _commitConnection(fromRef, fromPort, toRef, toRef.toPort ?? null);
}

function _renderLogicNodes() {
  const container = document.getElementById('diagram-cards');
  if (!container) return;

  // Remove old logic node divs
  container.querySelectorAll('.diag-logic-node').forEach(el => el.remove());

  (APP.diagram.logicNodes || []).forEach(node => {
    const el = document.createElement('div');
    el.className = 'diag-logic-node ' + node.type;
    el.dataset.logicId = node.id;
    el.style.cssText = _logicColorVars(node.color || '#4caf50') + ';' +
      'left:' + node.x + 'px;' +
      'top:'  + node.y + 'px;';

    if (node.type === 'process') {
      el.innerHTML =
        '<span class="logic-icon">⚙</span>' +
        '<span class="logic-label">' + _escHtml(node.label) + '</span>';
    } else {
      el.innerHTML =
        '<div class="logic-inner">' +
          '<span class="logic-label">' + _escHtml(node.label) + '</span>' +
        '</div>';
    }

    // Drag and interaction listeners
    _makeLogicNodeDraggable(el, node.id);
    _addLogicNodeEdgeDragListener(el, node.id);
    _addLogicNodePorts(el, node);
    el.addEventListener('click', (e) => {
      if (e.target.closest('.diag-logic-port')) return; // klik na port = spojení, ne výběr uzlu
      if (_logicDragged) return;
      const ref = { type:'logic', id: node.id };
      if (e.shiftKey) { _selToggle(ref); _applySelectionHighlight(); }
      else { _selSet([ref]); _applySelectionHighlight(); }
    });
    el.addEventListener('dblclick', (e) => {
      if (APP._diagReadOnly) return;
      if (e.target.closest('.diag-logic-port')) return; // dvojklik na port nesmí otevřít editor uzlu
      openLogicNodeModal(node.id);
    });

    container.appendChild(el);
  });
}

function _setDiagCardLabel(labelEl, idx) {
  const s = APP.screens[idx];
  if (s && s.screenName) {
    labelEl.innerHTML = escHtml(s.screenName) +
      (s.procCode ? `<div style="font-size:6px;color:#a0aec0;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(s.procCode)}</div>` : '');
  } else {
    labelEl.textContent = _screenDisplayName(idx);
  }
  // Náměty C11 + A5: stav změny a počet otevřených připomínek pod názvem karty
  if (s && typeof reviewStatusBadgeEl === 'function') {
    const row = document.createElement('div');
    row.className = 'rv-diag-row';
    const b = reviewStatusBadgeEl(s);
    if (b) row.appendChild(b);
    const open = reviewOpenCount(s);
    if (open > 0) {
      const cb = document.createElement('span');
      cb.className = 'rv-count-badge';
      cb.textContent = '💬' + open;
      row.appendChild(cb);
    }
    if (row.childNodes.length) labelEl.appendChild(row);
    const wrap = labelEl.closest ? labelEl.closest('.diag-card-wrap') : null;
    const st = _rvHighlightChanges ? reviewScreenStatus(s, APP.review) : null;
    const applyWrap = w => { w.classList.toggle('rv-chg-new', st === 'new'); w.classList.toggle('rv-chg-changed', st === 'changed'); };
    if (wrap) applyWrap(wrap); else setTimeout(() => { const w = labelEl.closest && labelEl.closest('.diag-card-wrap'); if (w) applyWrap(w); }, 0);
  }
}

function _refreshDiagramThumbnail(idx) {
  if (document.getElementById('diagram-area').style.display === 'none') return;
  const card = document.querySelector(`.diag-card-wrap[data-idx="${idx}"]`);
  if (!card) return;
  // Znovu renderuj thumbnail — zachovej event listenery na wrap, přepiš jen obsah
  const label = card.querySelector('.diag-card-label');
  renderThumbnail(APP.screens[idx], card);
  // Obnov label (renderThumbnail přepsal innerHTML) a aktualizuj text
  if (label) {
    _setDiagCardLabel(label, idx);
    card.appendChild(label);
  }
  _addPortsThumbnail(card, APP.screens[idx], idx);
  _renderDiagramEdges();
}

const MAX_BUTTONS = 2;
const MAX_TEXTBOXES = 4;

function _nextEditTextNumber() {
  let max = 0;
  for (const item of APP.model.uiItems) {
    const m = item.code && item.code.match(/^Edit_text_(\d+)$/i);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return max + 1;
}

function updatePaletteButtonState() {
  const palBtn = document.getElementById('pal-btn-button');
  if (!palBtn) return;
  const count = APP.model.uiItems.filter(i => i.type === 'ButtonItem').length;
  palBtn.classList.toggle('disabled', count >= MAX_BUTTONS);
  palBtn.title = count >= MAX_BUTTONS ? `Button (max ${MAX_BUTTONS} na obrazovce)` : 'Button';
}

function updatePaletteTextBoxState() {
  const palBtn = document.getElementById('pal-btn-textbox');
  if (!palBtn) return;
  const count = APP.model.uiItems.filter(i => i.type === 'TextBoxItem').length;
  palBtn.classList.toggle('disabled', count >= MAX_TEXTBOXES);
  palBtn.title = count >= MAX_TEXTBOXES ? `TextBox (max ${MAX_TEXTBOXES} na obrazovce)` : 'TextBox';
}

function addItem(type) {
  if (type === 'ButtonItem') {
    const count = APP.model.uiItems.filter(i => i.type === 'ButtonItem').length;
    if (count >= MAX_BUTTONS) {
      showToast(`Max ${MAX_BUTTONS} tlačítka na obrazovce`);
      return;
    }
    pushUndo();
    const n = count + 1;
    const btn = { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem, type: 'ButtonItem', code: `Button_${n}`, text: `Tlačítko ${n}` };
    APP.model.uiItems.push(btn);
    renderCanvas(APP.model);
    selectItem(btn.code);
    showToast(`+ Button přidán (Button_${n})`);
    return;
  }
  if (type === 'TextBoxItem') {
    const count = APP.model.uiItems.filter(i => i.type === 'TextBoxItem').length;
    if (count >= MAX_TEXTBOXES) {
      showToast(`Max ${MAX_TEXTBOXES} edit texty na obrazovce`);
      return;
    }
    pushUndo();
    const n = _nextEditTextNumber();
    const label = { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: `Text_${n}`, text: `Text_${n}` };
    const editText = { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: `Edit_text_${n}`, text: '' };
    APP.model.uiItems.push(label, editText);
    renderCanvas(APP.model);
    selectItem(editText.code);
    showToast(`+ TextBox přidán (Text_${n} + Edit_text_${n})`);
    return;
  }
  pushUndo();
  const item = createUIItem(type);
  APP.model.uiItems.push(item);
  renderCanvas(APP.model);
  selectItem(item.code);
  showToast('+ ' + (ITEM_TYPE_LABELS[type] || type) + ' přidán');
}

function deleteItem(code) {
  pushUndo();
  APP.model.uiItems = APP.model.uiItems.filter(i => i.code !== code);
  if (APP.selectedCode === code) {
    APP.selectedCode = null;
    showPropertyEmpty();
  }
  renderCanvas(APP.model);
  showToast('Prvek smazán');
}

// Pravý panel a HTML builder panel nepřebírají focus při kliknutí na ne-input prvky
// (tlačítka, labely, položky v listu bloků, …) — focus zůstane v editovaném inputu
function _panelMousedown(e) {
  const tag = e.target.tagName;
  // Drag handle HTML builderu (⠿) vynech — SortableJS jede přes nativní HTML5 DnD a
  // preventDefault na mousedownu by zrušil zahájení tažení (dragstart by se nespustil).
  const onDragHandle = e.target.closest && e.target.closest('.builder-block-handle');
  if (!onDragHandle && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !e.target.isContentEditable) {
    e.preventDefault();
  }
  _lastMousedownInPanel = true;
}
document.getElementById('prop-panel').addEventListener('mousedown', _panelMousedown);
document.getElementById('builder-panel').addEventListener('mousedown', _panelMousedown);
// Drag z property panelu ven (text selection přes hranici panelu) nesmí zrušit výběr prvku.
// _lastMousedownInPanel se nastaví při mousedown v panelu a resetuje se v click handleru.
let _lastMousedownInPanel = false;

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('open', 'picking-color'); }

// Jediné místo s pravidly zavírání modálu (sdílí overlay-click i ESC).
function _dismissModalOverlay(el) {
  if (!el) return;
  if (el.id === 'templates-modal') _addScreenPending = false;
  if (el.id === 'menu-modal') { cancelMenuEditor(); return; } // cancelMenuEditor() už volá closeModal → proto return
  el.classList.remove('open', 'picking-color');
}

// Kapátko v color pickeru (logické uzly i šipky): nativní <input type=color> vzorkuje pixely
// obrazovky, ale .modal-overlay přes diagram kreslí tmavý závoj → kapátko by trefilo posunutý
// odstín. Proto po dobu otevřeného systémového dialogu barvy závoj daného modalu zprůhledníme.
// Un-dim při kliknutí na color input (otevírá dialog), re-dim při 'change' (dialog zavřen
// s výběrem). Zrušení dialogu bez výběru (Esc) řeší úklid v closeModal/_dismissModalOverlay.
document.addEventListener('click', e => {
  const inp = e.target;
  if (inp && inp.matches && inp.matches('input[type="color"]')) {
    const overlay = inp.closest('.modal-overlay');
    if (overlay) overlay.classList.add('picking-color');
  }
});
document.addEventListener('change', e => {
  const inp = e.target;
  if (inp && inp.matches && inp.matches('input[type="color"]')) {
    const overlay = inp.closest('.modal-overlay');
    if (overlay) overlay.classList.remove('picking-color');
  }
});

// Drag výběru textu, který začne uvnitř modalu (např. označování labelu uzlu) a skončí
// mouseupem na .modal-overlay backdropu, vygeneruje 'click' cílený na overlay (společný
// předek mousedown+mouseup). Bez rozlišení by se bral jako klik na pozadí a modal by se
// zavřel. Proto si držíme, zda mousedown začal přímo na backdropu.
let _modalMousedownOnOverlay = false;
document.addEventListener('mousedown', e => {
  _modalMousedownOnOverlay = !!(e.target.classList && e.target.classList.contains('modal-overlay'));
}, true);

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    // Zavíráme jen skutečný klik na pozadí — mousedown i click na overlay. Drag výběru textu
    // zevnitř modalu ukončený na backdropu (mousedown mimo overlay) modal nechá otevřený.
    if (!_modalMousedownOnOverlay) return;
    const wasMenu = e.target.id === 'menu-modal';
    _dismissModalOverlay(e.target);
    if (wasMenu) return; // menu-modal klik historicky přeskakoval clearSelection
  }
  // composedPath() zachytí cestu přes DOM v okamžiku dispatche — funguje i pokud onclick
  // handler přerenderuje DOM a kliknutý element je odstraněn před bubblováním na document
  const path = e.composedPath();
  const inExcluded = path.some(el => el.classList?.contains('canvas-item') || el.classList?.contains('mi-preview')
    || el.id === 'prop-panel' || el.id === 'menu-editor' || el.id === 'builder-panel');
  const dragFromPanel = _lastMousedownInPanel;
  _lastMousedownInPanel = false;
  if (!inExcluded && !dragFromPanel && (APP.selectedCode || APP.selectedMenuCode)) clearSelection();
});
document.addEventListener('keydown', e => {
  if (APP._diagReadOnly) return;
  if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
    e.preventDefault();
    undo();
    return;
  }
  if (e.ctrlKey && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
    e.preventDefault();
    redo();
    return;
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && APP.selectedCode) {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) return;
    // Block delete of structural Screen 200 items
    if (APP.model.screenType === '200' && (APP.selectedCode === 'Text_upper' || APP.selectedCode === 'Text_middle')) return;
    e.preventDefault();
    deleteSelectedItem();
  }
});

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    saveProjectToFile();
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'o' || e.key === 'O') && !window.SIM_ONLY) {   // B8: Otevřít projekt
    e.preventDefault();
    loadProject();
  }
});

// ESC zavře nejvrchnější otevřený modál (capture fáze → priorita před ostatními keydown handlery).
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = Array.from(document.querySelectorAll('.modal-overlay.open'))
    .filter(el => el.id !== 'pdf-export-progress');
  if (!open.length) return;             // nic otevřeno → propustit dál (např. recent-menu ESC)
  const top = open[open.length - 1];    // poslední v DOM = nejvrchnější (všechny z-index:1000)
  _dismissModalOverlay(top);
  e.preventDefault();
  e.stopImmediatePropagation();         // ESC nepropadne do _cvsKeyDown ani dalších
}, true);

// ── XML / SQL Editor Panel ──

let _xmlDebounceTimer = null;
let _sqlDebounceTimer = null;
let _activePanelTab = 'xml'; // 'xml' | 'sql'

function toggleXmlPanel() {
  const panel = document.getElementById('xml-panel');
  const arrow = document.getElementById('xml-bar-arrow');
  const isOpen = panel.classList.toggle('open');
  arrow.textContent = (isOpen ? '▲' : '▼') + ' XML / SQL';
  if (isOpen) _syncActiveTab();
}

function switchPanelTab(tab, e) {
  if (e) e.stopPropagation();
  _activePanelTab = tab;
  document.getElementById('tab-xml').classList.toggle('active', tab === 'xml');
  document.getElementById('tab-sql').classList.toggle('active', tab === 'sql');
  document.getElementById('tab-builder').classList.toggle('active', tab === 'builder');
  const xmlTa = document.getElementById('xml-textarea');
  const sqlTa = document.getElementById('sql-textarea');
  const banners = document.getElementById('sql-banners');
  const builderPanel = document.getElementById('builder-panel');
  xmlTa.style.display = tab === 'xml' ? 'block' : 'none';
  sqlTa.style.display = tab === 'sql' ? 'block' : 'none';
  if (banners) banners.style.display = tab === 'sql' ? (banners.children.length > 0 ? 'block' : 'none') : 'none';
  builderPanel.classList.toggle('open', tab === 'builder');
  // Open panel if closed
  const panel = document.getElementById('xml-panel');
  if (!panel.classList.contains('open')) {
    panel.classList.add('open');
    document.getElementById('xml-bar-arrow').textContent = '▲ XML / SQL';
  }
  if (tab !== 'builder') _syncActiveTab();
  if (tab === 'builder') renderBuilderTab();
}

function _syncActiveTab() {
  if (_activePanelTab === 'xml') syncXmlFromModel();
  else syncSqlFromModel();
}

function syncXmlFromModel() {
  if (!APP.model) return;
  const ta = document.getElementById('xml-textarea');
  if (document.activeElement === ta) return;
  ta.value = serializeXML(APP.model);
  setXmlStatus(true, '');
}

function syncSqlFromModel() {
  if (!APP.model) return;
  const ta = document.getElementById('sql-textarea');
  if (document.activeElement === ta) return;
  ta.value = serializeSQL(APP.model);
}

function setXmlStatus(ok, msg) {
  const status = document.getElementById('xml-status');
  const errMsg = document.getElementById('xml-error-msg');
  const ta = document.getElementById('xml-textarea');
  if (ok) {
    status.textContent = '✓ OK';
    status.className = 'xb-status ok';
    ta.classList.remove('xml-error');
    errMsg.textContent = '';
    errMsg.classList.remove('visible');
  } else {
    status.textContent = '✗ Chyba';
    status.className = 'xb-status err';
    ta.classList.add('xml-error');
    errMsg.textContent = msg;
    errMsg.classList.add('visible');
  }
}

function onXmlInput() {
  clearTimeout(_xmlDebounceTimer);
  _xmlDebounceTimer = setTimeout(() => {
    const text = document.getElementById('xml-textarea').value.trim();
    if (!text) { setXmlStatus(true, ''); return; }
    try {
      const parsed = parseXML(text);
      pushUndo();
      APP.model = reviewCarryProjectFields(APP.model, parsed);
      renderCanvas(APP.model);
      setXmlStatus(true, '');
    } catch (e) {
      setXmlStatus(false, e.message || 'Neplatné XML');
    }
  }, 300);
}

function onSqlInput() {
  clearTimeout(_sqlDebounceTimer);
  _sqlDebounceTimer = setTimeout(() => {
    const text = document.getElementById('sql-textarea').value.trim();
    if (!text) { setXmlStatus(true, ''); showSqlBanners([]); return; }
    try {
      const { model, banners } = parseSQL(text);
      pushUndo();
      APP.model = reviewCarryProjectFields(APP.model, model);
      document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
      initScreenTypeBar();
      renderCanvas(APP.model);
      showSqlBanners(banners);
      setXmlStatus(true, '');
    } catch (e) {
      setXmlStatus(false, e.message || 'Neplatné SQL');
    }
  }, 400);
}

// ── Undo / Redo ──

const HISTORY_MAX = 50;
let _restoring = false;
let _snapshotDebounceTimer = null;

let _autosaveTimer = null;
let _autosaveDirty = false;
let _projectDirty  = false;   // true = projekt má změny neuložené do souboru

function _currentStack() { return APP.undoStacks[APP.currentScreenIdx]; }
function _currentRedo()  { return APP.redoStacks[APP.currentScreenIdx]; }

function _currentJson() {
  return JSON.stringify(APP.model);
}

function _updateUndoButtons() {
  if (_editorMode === 'diagram') {
    document.getElementById('btn-undo').disabled = (APP.diagUndoStack || []).length <= 1;
    document.getElementById('btn-redo').disabled = (APP.diagRedoStack || []).length === 0;
  } else {
    const stack = _currentStack() || [];
    document.getElementById('btn-undo').disabled = stack.length <= 1;
    document.getElementById('btn-redo').disabled = (_currentRedo() || []).length === 0;
  }
}

function _topSeq(seqStack, dataStack) {
  if (!dataStack || dataStack.length <= 1) return -1;
  return (seqStack && seqStack.length) ? seqStack[seqStack.length - 1] : -1;
}

function _flushEditorSnapshot() {
  if (_snapshotDebounceTimer) {
    clearTimeout(_snapshotDebounceTimer);
    _snapshotDebounceTimer = null;
    pushUndo();
  }
}

function _structJson() {
  return JSON.stringify({
    screens: APP.screens,
    undoStacks: APP.undoStacks,
    redoStacks: APP.redoStacks,
    diagram: APP.diagram,
    review: APP.review || null,
    currentScreenIdx: APP.currentScreenIdx,
    diagSelectedIdx: _diagSelectedIdx,
    diagExpanded: [..._diagExpandedScreens],
  });
}

function pushStructUndo() {
  if (_restoring) return;
  const json = _structJson();
  const stack = APP.structUndoStack;
  if (stack.length > 0 && stack[stack.length - 1] === json) return; // dedup
  stack.push(json);
  APP.structSeqStack.push(++APP._undoSeq);
  if (stack.length > HISTORY_MAX) { stack.shift(); APP.structSeqStack.shift(); }
  APP.structRedoStack.length = 0;
  APP.structRedoSeqStack.length = 0;
  _scheduleAutosave();
  _updateUndoButtons();
}

// Po wholesale resetu/náhradě projektu (Nový projekt, import) srovná seq stacky
// s aktuálními data stacky a nasadí ČERSTVÝ strukturní baseline. Jinak by stará
// strukturní historie/seq zůstaly stale a první Ctrl+Z by obnovil zahozený projekt.
// _undoSeq se neresetuje (monotónní čítač je vždy bezpečný). diagSeqStack se zde
// nemění (řeší ho volající podle toho, zda resetuje diagUndoStack).
function _reseedStructBaseline() {
  APP.structUndoStack = [];
  APP.structRedoStack = [];
  APP.structSeqStack = [];
  APP.structRedoSeqStack = [];
  APP.editorSeqStacks     = APP.undoStacks.map(s => s.map(() => 0));
  APP.editorRedoSeqStacks = APP.redoStacks.map(s => s.map(() => 0));
  pushStructUndo(); // čerstvý baseline = aktuální stav projektu
}

function _restoreStructSnapshot(json) {
  _restoring = true;
  const data = JSON.parse(json);
  // Diskuse není součástí undo: obrazovkám, které existují i teď, ponecháme aktuální komentáře.
  const _curComments = new Map((APP.screens || []).filter(s => s && s.uid).map(s => [s.uid, s.comments]));
  (data.screens || []).forEach(s => { if (s && s.uid && _curComments.has(s.uid)) s.comments = _curComments.get(s.uid); });
  APP.screens = data.screens;
  if (data.review !== undefined) APP.review = data.review || { baseline: null };
  APP.undoStacks = data.undoStacks;
  APP.redoStacks = data.redoStacks;
  APP.diagram = data.diagram;
  APP.currentScreenIdx = data.currentScreenIdx;
  _diagSelectedIdx = (data.diagSelectedIdx != null) ? data.diagSelectedIdx : null;
  _diagExpandedScreens = new Set(data.diagExpanded || []);
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  // Srovnej délky editor seq stacků s obnovenými undo/redo stacky (seq se nesnímkuje;
  // po strukturním undo se historická razítka vyplní nulami — relativní pořadí k struct
  // seq tím necháváme nižší, takže další struct undo má přednost, dokud se struct stack
  // nevyčerpá; pak nastoupí editor. To je přijatelné chování po strukturní obnově).
  APP.editorSeqStacks = APP.undoStacks.map((s, i) =>
    (APP.editorSeqStacks[i] && APP.editorSeqStacks[i].length === s.length)
      ? APP.editorSeqStacks[i] : s.map(() => 0));
  APP.editorRedoSeqStacks = APP.redoStacks.map((s, i) =>
    (APP.editorRedoSeqStacks[i] && APP.editorRedoSeqStacks[i].length === s.length)
      ? APP.editorRedoSeqStacks[i] : s.map(() => 0));
  if (_editorMode === 'diagram') {
    renderDiagram();
    if (typeof _renderDiagramScreenList === 'function') _renderDiagramScreenList();
  } else {
    const tbP = document.getElementById('tb-proccode');
    const tbN = document.getElementById('tb-screenname');
    if (tbP) tbP.value = APP.model.procCode || '';
    if (tbN) tbN.value = APP.model.screenName || '';
    initScreenTypeBar();
    renderCanvas(APP.model);
    showPropertyEmpty();
    renderScreenList();
  }
  _restoring = false;
  _updateUndoButtons();
}

function pushUndo() {
  if (_restoring) return;
  const json  = _currentJson();
  const stack = _currentStack();
  const redo  = _currentRedo();
  if (!stack || !redo) return;
  if (stack.length > 0 && stack[stack.length - 1] === json) return; // deduplikace
  const idx = APP.currentScreenIdx;
  // Self-heal: zajisti, že seq stack je paralelní s data stackem PŘED pushem
  // (kryje add/import místa, která nepřidala seq sloty). stack === undoStacks[idx].
  let seqStack = APP.editorSeqStacks[idx];
  if (!seqStack || seqStack.length !== stack.length) {
    seqStack = APP.editorSeqStacks[idx] = stack.map(() => 0);
  }
  if (!APP.editorRedoSeqStacks[idx]) APP.editorRedoSeqStacks[idx] = [];
  stack.push(json);
  seqStack.push(++APP._undoSeq);
  if (stack.length > HISTORY_MAX) { stack.shift(); seqStack.shift(); }
  redo.length = 0;
  APP.editorRedoSeqStacks[idx].length = 0;
  _updateUndoButtons();
}

function pushDiagUndo() {
  if (_restoring) return;
  const json = JSON.stringify(APP.diagram);
  const stack = APP.diagUndoStack;
  const redo  = APP.diagRedoStack;
  if (stack.length > 0 && stack[stack.length - 1] === json) return; // deduplikace
  stack.push(json);
  APP.diagSeqStack.push(++APP._undoSeq);
  if (stack.length > HISTORY_MAX) { stack.shift(); APP.diagSeqStack.shift(); }
  redo.length = 0;
  APP.diagRedoSeqStack.length = 0;
  _scheduleAutosave();
  _updateUndoButtons();
}

function _migrateEdges(edges) {
  // Detekce starého formátu: přítomnost pole `fromScreen`
  return edges.map(e => {
    let edge;
    if ('fromScreen' in e) {
      edge = {
        from:      { type: 'screen', id: e.fromScreen },
        fromPort:  e.fromButton ?? null,
        to:        e.toScreen != null ? { type: 'screen', id: e.toScreen } : null,
        label:     e.label     ?? null,
        condition: e.condition ?? null,
      };
      if (Array.isArray(e.waypoints)) edge.waypoints = e.waypoints;
    } else {
      edge = e; // already new format
    }
    // Defenzivní normalizace waypointů na čísla
    if (Array.isArray(edge.waypoints)) {
      edge.waypoints = edge.waypoints
        .map(w => ({ x: Number(w.x), y: Number(w.y) }))
        .filter(w => Number.isFinite(w.x) && Number.isFinite(w.y));
    }
    return edge;
  });
}

function _createLogicNode(type, x, y) {
  const DEFAULTS = { process: '#4caf50', condition: '#f0a500' };
  return {
    id:    'logic-' + (++APP.diagram._logicNodeCounter),
    type:  type,   // 'process' | 'condition'
    label: type === 'process' ? 'Proces' : 'Podmínka',
    notes: '',
    color: DEFAULTS[type] ?? '#4caf50',
    x:     x,
    y:     y,
  };
}

function addLogicNodeAtCenter(type) {
  if (APP._diagReadOnly) return;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  // Center of viewport in canvas coords
  const cx = (rect.width  / 2 - _diagPan.x) / _diagZoom;
  const cy = (rect.height / 2 - _diagPan.y) / _diagZoom;

  const node = _createLogicNode(type, cx - 75, cy - 32);
  APP.diagram.logicNodes.push(node);
  pushDiagUndo();
  _scheduleAutosave();
  renderDiagram();

  // Open modal to name the new node
  openLogicNodeModal(node.id);
}

function _initPaletteDrag() {
  ['palette-process', 'palette-condition'].forEach(paletteId => {
    const el = document.getElementById(paletteId);
    if (!el) return;
    // Use mousedown to avoid conflicts with existing HTML5 drag events
    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const type = el.dataset.logicType;
      let dropped = false;

      function onMove() {
        el.style.cursor = 'grabbing';
      }

      function onUp(ev) {
        el.style.cursor = 'grab';
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup',  onUp);
        if (dropped) return;

        // Only create node if dropped on diagram-canvas
        const canvas = document.getElementById('diagram-canvas');
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (ev.clientX < rect.left || ev.clientX > rect.right ||
            ev.clientY < rect.top  || ev.clientY > rect.bottom) return;

        // Mark as handled only after confirming a valid in-canvas drop
        dropped = true;

        // Convert drop position to canvas coords
        // TODO MVP: no drag ghost/preview — node materialises on drop
        const cx = (ev.clientX - rect.left - _diagPan.x) / _diagZoom;
        const cy = (ev.clientY - rect.top  - _diagPan.y) / _diagZoom;

        const node = _createLogicNode(type, cx - 75, cy - 32);
        APP.diagram.logicNodes.push(node);
        pushDiagUndo();
        _scheduleAutosave();
        renderDiagram();
        openLogicNodeModal(node.id);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',  onUp);
    });
  });
}

function _restoreDiagSnapshot(json) {
  _restoring = true;
  APP.diagram = JSON.parse(json);
  // Plný re-render: musí proběhnout v pořadí karty/aliasy/logic-nodes → edges,
  // protože _renderDiagramEdges čte pozice portů z DOM přes getBoundingClientRect.
  // Pokrývá i přidané/smazané aliasy a logic nody, které snapshot může obsahovat.
  renderDiagram();
  _restoring = false;
  _updateUndoButtons();
}

function _scheduleSnapshot() {
  if (_restoring || APP._simMode) return;
  clearTimeout(_snapshotDebounceTimer);
  _snapshotDebounceTimer = setTimeout(pushUndo, 600);
  _scheduleAutosave();
}

function _scheduleAutosave() {
  // SIM_ONLY = exportovaná read-only simulace: nemá projektový soubor ani editor session
  // (boot bere z __SIM_PROJECT__, ne z localStorage). Autosave do localStorage je tu
  // bezúčelný/znečišťuje a hlavně by nastavil dirty flag → beforeunload by varoval i bez
  // reálné změny. Komentáře se z exportu vrací přes „Stáhnout projekt", ne přes autosave.
  if (_restoring || APP._simMode || window.SIM_ONLY) return;
  _autosaveDirty = true;
  _projectDirty  = true;
  const indicator = document.getElementById('autosave-indicator');
  if (indicator) indicator.textContent = 'Autosave: ukládám...';
  clearTimeout(_autosaveTimer);
  _autosaveTimer = setTimeout(_doAutosave, 1500);
}

function _doAutosave() {
  _autosaveDirty = false;
  const indicator = document.getElementById('autosave-indicator');
  const project = JSON.stringify({ version: 1, projectName: APP.projectName, screens: APP.screens, diagram: APP.diagram, review: APP.review || null });
  try {
    localStorage.setItem('sde-autosave', project);
    if (indicator) {
      indicator.textContent = 'Autosave: uloženo';
      setTimeout(() => { if (indicator) indicator.textContent = ''; }, 3000);
    }
  } catch (e) {
    // Při QuotaExceededError data nebyla uložena — nastavit dirty zpět,
    // aby beforeunload warning stále fungoval a uživatel viděl varování
    _autosaveDirty = true;
    if (indicator) indicator.textContent = 'Autosave: chyba (plná paměť)';
    console.warn('Autosave failed:', e);
  }
}

function _restoreSnapshot(json) {
  _restoring = true;
  const _curModel = APP.model;
  APP.model = JSON.parse(json);
  // Diskuse není součástí undo (jinak by Ctrl+Z smazal komentář přidaný po editaci).
  if (_curModel && Array.isArray(_curModel.comments)) APP.model.comments = _curModel.comments;
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  document.getElementById('tb-proccode').value = APP.model.procCode || '';
        document.getElementById('tb-screenname').value = APP.model.screenName || '';
  initScreenTypeBar();
  renderCanvas(APP.model);
  showPropertyEmpty();
  _restoring = false;
  _updateUndoButtons();
}

function undo() {
  if (typeof _menuEditorDraft !== 'undefined' && _menuEditorDraft) cancelMenuEditor();

  const structSeq = _topSeq(APP.structSeqStack, APP.structUndoStack);

  if (_editorMode === 'diagram') {
    const diagSeq = _topSeq(APP.diagSeqStack, APP.diagUndoStack);
    if (structSeq > diagSeq && structSeq >= 0) {
      APP.structRedoStack.push(APP.structUndoStack.pop());
      APP.structRedoSeqStack.push(APP.structSeqStack.pop());
      _restoreStructSnapshot(APP.structUndoStack[APP.structUndoStack.length - 1]);
      _updateUndoButtons(); showToast('Undo'); return;
    }
    const stack = APP.diagUndoStack;
    if (stack.length <= 1) return;
    APP.diagRedoStack.push(stack.pop());
    APP.diagRedoSeqStack.push(APP.diagSeqStack.pop());
    _restoreDiagSnapshot(stack[stack.length - 1]);
    _updateUndoButtons(); showToast('Undo'); return;
  }

  // editor mód
  const idx = APP.currentScreenIdx;
  const stack = _currentStack();
  const editorSeq = _topSeq(APP.editorSeqStacks[idx], stack);
  if (structSeq > editorSeq && structSeq >= 0) {
    APP.structRedoStack.push(APP.structUndoStack.pop());
    APP.structRedoSeqStack.push(APP.structSeqStack.pop());
    _restoreStructSnapshot(APP.structUndoStack[APP.structUndoStack.length - 1]);
    _updateUndoButtons(); showToast('Undo'); return;
  }
  const redo = _currentRedo();
  if (stack.length <= 1) return;
  redo.push(stack.pop());
  (APP.editorRedoSeqStacks[idx] = APP.editorRedoSeqStacks[idx] || [])
    .push(APP.editorSeqStacks[idx].pop());
  _restoreSnapshot(stack[stack.length - 1]);
  _updateUndoButtons(); showToast('Undo');
}

function redo() {
  if (typeof _menuEditorDraft !== 'undefined' && _menuEditorDraft) cancelMenuEditor();

  // Prázdný redo stack = +Infinity (nikdy nevyhraje min). Vybíráme NEJMENŠÍ redo-top-seq
  // = operaci vrácenou jako poslední → přesné zrcadlo undo.
  const structTop = APP.structRedoStack.length
    ? APP.structRedoSeqStack[APP.structRedoSeqStack.length - 1] : Infinity;

  if (_editorMode === 'diagram') {
    const diagTop = APP.diagRedoStack.length
      ? APP.diagRedoSeqStack[APP.diagRedoSeqStack.length - 1] : Infinity;
    if (structTop === Infinity && diagTop === Infinity) return;
    if (structTop <= diagTop) {
      const json = APP.structRedoStack.pop();
      APP.structUndoStack.push(json);
      APP.structSeqStack.push(APP.structRedoSeqStack.pop());
      _restoreStructSnapshot(json);
    } else {
      const json = APP.diagRedoStack.pop();
      APP.diagUndoStack.push(json);
      APP.diagSeqStack.push(APP.diagRedoSeqStack.pop());
      _restoreDiagSnapshot(json);
    }
    _updateUndoButtons(); showToast('Redo'); return;
  }

  // editor mód
  const idx = APP.currentScreenIdx;
  const eRedo = _currentRedo();
  const eRedoSeq = APP.editorRedoSeqStacks[idx] || [];
  const editorTop = eRedo.length ? eRedoSeq[eRedoSeq.length - 1] : Infinity;
  if (structTop === Infinity && editorTop === Infinity) return;
  if (structTop <= editorTop) {
    const json = APP.structRedoStack.pop();
    APP.structUndoStack.push(json);
    APP.structSeqStack.push(APP.structRedoSeqStack.pop());
    _restoreStructSnapshot(json);
  } else {
    const json = eRedo.pop();
    _currentStack().push(json);
    APP.editorSeqStacks[idx].push(eRedoSeq.pop());
    _restoreSnapshot(json);
  }
  _updateUndoButtons(); showToast('Redo');
}

function _resetUndoForScreen(idx) {
  // Stacks jsou per-screen, jen aktualizujeme tlačítka
  _updateUndoButtons();
}

function toggleBtnGroup(id) {
  const g = document.getElementById(id);
  const wasOpen = g.classList.contains('open');
  // zavři všechny
  document.querySelectorAll('.btn-group.open').forEach(el => el.classList.remove('open'));
  if (!wasOpen) g.classList.add('open');
}
function closeBtnGroup(id) {
  document.getElementById(id).classList.remove('open');
}
// Klik mimo dropdown ho zavře
document.addEventListener('click', function(e) {
  if (!e.target.closest('.btn-group')) {
    document.querySelectorAll('.btn-group.open').forEach(el => el.classList.remove('open'));
  }
});

function showToast(msg, ms = 2200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), ms);
}
