// ===== DIAGRAM SELECTION (box-select, group-ops, nudge, help wiring) =====

let _diagSelection = [];        // [{type:'screen'|'alias'|'logic', id}] — jediný zdroj pravdy
const DIAG_NUDGE_STEP = 1;      // px (canvas-space) — jemný posun šipkou
const DIAG_NUDGE_STEP_COARSE = 10; // px — Shift+šipka

function _selKey(ref)  { return ref.type + ':' + ref.id; }
function _selHas(ref)  { return _diagSelection.some(r => _selKey(r) === _selKey(ref)); }
function _selSize()    { return _diagSelection.length; }
function _selClear()   { _diagSelection = []; _syncDerivedSelection(); }
function _selSet(refs) { _diagSelection = refs.slice(); _syncDerivedSelection(); }
function _selAdd(ref)  { if (!_selHas(ref)) { _diagSelection.push(ref); _syncDerivedSelection(); } }
function _selToggle(ref) {
  if (_selHas(ref)) _diagSelection = _diagSelection.filter(r => _selKey(r) !== _selKey(ref));
  else _diagSelection.push(ref);
  _syncDerivedSelection();
}
// Udržuj legacy single-select proměnné v diagram.js (čte je render/filter/cleanup kód).
function _syncDerivedSelection() {
  const only = _diagSelection.length === 1 ? _diagSelection[0] : null;
  _diagSelectedIdx     = (only && only.type === 'screen') ? only.id : null;
  _diagSelectedAliasId = (only && only.type === 'alias')  ? only.id : null;
}

// AABB průnik; a,b = {x,y,w,h}
function _rectsIntersect(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
// nodeRects = [{ref, x, y, w, h}] → refs protínající marqueeRect
function _nodesInMarquee(marqueeRect, nodeRects) {
  return nodeRects.filter(n => _rectsIntersect(marqueeRect, n)).map(n => n.ref);
}

// Element uzlu dle refu
function _nodeEl(ref) {
  const cards = document.getElementById('diagram-cards');
  if (!cards) return null;
  if (ref.type === 'screen') return cards.querySelector(`.diag-card-wrap[data-idx="${ref.id}"]`);
  if (ref.type === 'alias')  return cards.querySelector(`.diag-card-wrap[data-alias-id="${ref.id}"]`);
  if (ref.type === 'logic')  return cards.querySelector(`.diag-logic-node[data-logic-id="${ref.id}"]`);
  return null;
}
// Canvas-space rect každého uzlu (screen/alias = vizuální rozměr dle orientace, logic = offset box)
function _collectNodeRects() {
  const rects = [];
  document.querySelectorAll('#diagram-cards .diag-card-wrap').forEach(wrap => {
    let ref = null, size = null;
    if (wrap.dataset.idx !== undefined) {
      ref  = { type:'screen', id: parseInt(wrap.dataset.idx, 10) };
      size = _cardSizeByIdx(ref.id);
    } else if (wrap.dataset.aliasId !== undefined) {
      ref  = { type:'alias', id: wrap.dataset.aliasId };
      size = _cardSizeByAliasId(ref.id);
    }
    if (!ref) return;
    rects.push({ ref, x: parseFloat(wrap.style.left)||0, y: parseFloat(wrap.style.top)||0, w: size.w, h: size.h });
  });
  document.querySelectorAll('#diagram-cards .diag-logic-node').forEach(el => {
    if (el.dataset.logicId == null) return;
    rects.push({ ref:{ type:'logic', id: el.dataset.logicId },
      x: parseFloat(el.style.left)||0, y: parseFloat(el.style.top)||0,
      w: el.offsetWidth, h: el.offsetHeight });
  });
  return rects;
}
// Nasadí .selected na všechny uzly dle _diagSelection (volá se po renderDiagram)
function _applySelectionHighlight() {
  document.querySelectorAll('#diagram-cards .diag-card-wrap').forEach(wrap => {
    const pda = wrap.querySelector('.diag-pda-device');
    if (!pda) return;
    let ref = null;
    if (wrap.dataset.idx !== undefined)      ref = { type:'screen', id: parseInt(wrap.dataset.idx, 10) };
    else if (wrap.dataset.aliasId !== undefined) ref = { type:'alias', id: wrap.dataset.aliasId };
    pda.classList.toggle('selected', !!ref && _selHas(ref));
  });
  document.querySelectorAll('#diagram-cards .diag-logic-node').forEach(el => {
    el.classList.toggle('selected', el.dataset.logicId != null && _selHas({ type:'logic', id: el.dataset.logicId }));
  });
}

let _marquee = null;          // { startClientX, startClientY, el, moved }
let _marqueeJustEnded = false; // potlačí následný click-deselect

function _marqueeStart(e) {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return;
  const div = document.createElement('div');
  div.className = 'diag-marquee';
  canvas.appendChild(div);
  _marquee = { startClientX: e.clientX, startClientY: e.clientY, el: div, moved: false };
  _marqueeUpdate(e.clientX, e.clientY);
}
function _marqueeUpdate(curX, curY) {
  if (!_marquee) return;
  const rect = document.getElementById('diagram-canvas').getBoundingClientRect();
  _marquee.el.style.left   = (Math.min(_marquee.startClientX, curX) - rect.left) + 'px';
  _marquee.el.style.top    = (Math.min(_marquee.startClientY, curY) - rect.top)  + 'px';
  _marquee.el.style.width  = Math.abs(curX - _marquee.startClientX) + 'px';
  _marquee.el.style.height = Math.abs(curY - _marquee.startClientY) + 'px';
}
function _marqueeMove(e) {
  if (!_marquee) return;
  if (Math.abs(e.clientX - _marquee.startClientX) > 2 || Math.abs(e.clientY - _marquee.startClientY) > 2) _marquee.moved = true;
  _marqueeUpdate(e.clientX, e.clientY);
}
function _marqueeEnd(e) {
  if (!_marquee) return;
  const m = _marquee; _marquee = null;
  m.el.remove();
  if (!m.moved) return;
  const a = _clientToCanvas(m.startClientX, m.startClientY);
  const b = _clientToCanvas(e.clientX, e.clientY);
  const rect = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  _selSet(_nodesInMarquee(rect, _collectNodeRects()));
  _marqueeJustEnded = true;   // potlač click-deselect
  renderDiagram();
}

// Wiring (volá se jednou z initDiagram)
function _initDiagramSelection(canvas) {
  document.addEventListener('mousemove', _marqueeMove);
  document.addEventListener('mouseup',   _marqueeEnd);
  canvas.addEventListener('click', (e) => {
    if (e.target.closest('.diag-card-wrap') || e.target.closest('.diag-logic-node') || e.target.closest('.diag-port')) return;
    if (_selSize() > 0) { _selClear(); renderDiagram(); }
  });
}

let _groupDragExtra = null;  // [{ref, startX, startY}] — ostatní vybrané uzly při group-dragu

function _nodeRefPos(ref) {
  if (ref.type === 'screen') { const p = APP.diagram.positions[ref.id]; return p ? { x:p.x, y:p.y } : null; }
  if (ref.type === 'alias')  { const a = (APP.diagram.aliasNodes||[]).find(a => a.id === ref.id); return a ? { x:a.x, y:a.y } : null; }
  if (ref.type === 'logic')  { const n = (APP.diagram.logicNodes||[]).find(n => n.id === ref.id); return n ? { x:n.x, y:n.y } : null; }
  return null;
}
function _setNodePos(ref, x, y) {
  if (ref.type === 'screen') APP.diagram.positions[ref.id] = { x, y };
  else if (ref.type === 'alias') { const a = (APP.diagram.aliasNodes||[]).find(a => a.id === ref.id); if (a) { a.x = x; a.y = y; } }
  else if (ref.type === 'logic') { const n = (APP.diagram.logicNodes||[]).find(n => n.id === ref.id); if (n) { n.x = x; n.y = y; } }
  const el = _nodeEl(ref);
  if (el) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
}
// Zavolat z mousedown primárního taženého uzlu.
function _beginNodeDrag(primaryRef) {
  if (_selHas(primaryRef) && _selSize() > 1) {
    _groupDragExtra = _diagSelection
      .filter(r => _selKey(r) !== _selKey(primaryRef))
      .map(r => { const p = _nodeRefPos(r); return p ? { ref:r, startX:p.x, startY:p.y } : null; })
      .filter(Boolean);
  } else {
    if (!_selHas(primaryRef)) { _selSet([primaryRef]); _applySelectionHighlight(); }
    _groupDragExtra = null;
  }
}
function _applyGroupExtraDelta(dx, dy) {
  if (!_groupDragExtra) return;
  for (const g of _groupDragExtra) _setNodePos(g.ref, g.startX + dx, g.startY + dy);
}

function _deleteAliasCore(aliasId) {
  const deletedAlias = (APP.diagram.aliasNodes || []).find(a => a.id === aliasId);
  APP.diagram.aliasNodes = (APP.diagram.aliasNodes || []).filter(a => a.id !== aliasId);
  APP.diagram.edges = (APP.diagram.edges || []).filter(e => !(e.from?.id === aliasId || e.to?.id === aliasId));
  if (deletedAlias) {
    const remaining = (APP.diagram.aliasNodes || []).filter(a => a.screenIdx === deletedAlias.screenIdx);
    if (remaining.length === 0) _diagExpandedScreens.delete(deletedAlias.screenIdx);
  }
}
function _edgeTouchesNode(e, ref) {
  if (ref.type === 'screen') return (e.from?.type === 'screen' && e.from.id === ref.id) || (e.to?.type === 'screen' && e.to.id === ref.id);
  return e.from?.id === ref.id || e.to?.id === ref.id; // alias/logic id
}
function _deleteSelection() {
  if (_selSize() === 0) return;
  const sel = _diagSelection.slice();
  const screens = sel.filter(r => r.type === 'screen').map(r => r.id);
  const aliases = sel.filter(r => r.type === 'alias').map(r => r.id);
  const logics  = sel.filter(r => r.type === 'logic').map(r => r.id);
  if (screens.length >= APP.screens.length) { showToast('Nelze smazat všechny obrazovky'); return; }
  const edgeCount = (APP.diagram.edges || []).filter(e => sel.some(ref => _edgeTouchesNode(e, ref))).length;
  const msg = `Smazat ${sel.length} uzlů (${screens.length} obrazovek, ${aliases.length} aliasů, ${logics.length} logických) a ${edgeCount} napojených hran?`;
  if (!window.confirm(msg)) return;
  for (const id of logics) {
    APP.diagram.logicNodes = (APP.diagram.logicNodes || []).filter(n => n.id !== id);
    APP.diagram.edges = (APP.diagram.edges || []).filter(e => !(e.from?.id === id || e.to?.id === id));
  }
  for (const id of aliases) _deleteAliasCore(id);
  for (const idx of screens.slice().sort((a, b) => b - a)) _deleteScreenCore(idx);
  _selClear();
  pushDiagUndo();
  _scheduleAutosave();
  renderDiagram();
}

let _nudgeUndoTimer = null;
function _nudgeSelection(dx, dy) {
  if (_selSize() === 0) return;
  if (_nudgeUndoTimer === null) pushDiagUndo();   // první nudge série → snapshot
  else clearTimeout(_nudgeUndoTimer);
  _nudgeUndoTimer = setTimeout(() => { _nudgeUndoTimer = null; _scheduleAutosave(); }, 600);
  for (const ref of _diagSelection) {
    const p = _nodeRefPos(ref);
    if (p) _setNodePos(ref, p.x + dx, p.y + dy);
  }
  _renderDiagramEdges();
}
